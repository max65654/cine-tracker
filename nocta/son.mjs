/* ▶ Mon Netflix · le son des films (21/12/2026)
   Chrome sait afficher la 4K mais pas lire les sons de cinéma (Dolby AC3 / E-AC3 / Atmos, DTS) : le film était muet.
   Ici : on lit le fichier petit à petit, l'image est recopiée telle quelle (aucune perte, la 4K reste la 4K)
   et seul le son est converti en direct, dans la page. Pas besoin de Stremio, marche aussi avec un film gardé hors ligne. */
import * as MB from './mediabunny.min.mjs';

const MS = window.ManagedMediaSource || window.MediaSource;
const NATIFS = { aac: 'mp4a.40.2', opus: 'opus', mp3: 'mp3', vorbis: 'vorbis', flac: 'flac' };
const attendre = ms => new Promise(ok => setTimeout(ok, ms));
const avecDelai = (p, ms) => { let t; return Promise.race([p, new Promise((_, ko) => { t = setTimeout(() => ko(new Error('delai')), ms); })]).finally(() => clearTimeout(t)); };

let decodeurs = {};
function decodeur(codec) {
  if (codec === 'ac3' || codec === 'eac3') return decodeurs.ac3 ||= import('./mediabunny-ac3.min.mjs').then(m => m.registerAc3Decoder());
  if (codec === 'dts') return decodeurs.dts ||= import('./mediabunny-dts.min.mjs').then(m => m.registerDtsDecoder());
  return Promise.resolve();
}
/* ce que ce navigateur ouvre tout seul : MP4 et WebM partout, MKV seulement dans Chrome et ses cousins */
const CHROMIUM = !!window.chrome || /\bChrom(e|ium)\//.test(navigator.userAgent);
const conteneurOk = n => /^(mp4|quicktime|webm)/i.test(n) || (/matroska/i.test(n) && CHROMIUM);
const lisible = codec => NATIFS[codec] ? !!document.createElement('video').canPlayType(`audio/mp4; codecs="${NATIFS[codec]}"`) : /^pcm/.test(codec || '');

/* ouvre un film (adresse web ou fichier gardé sur l'appareil) et dit ce qu'il contient */
export async function ouvrir(src, delai = 12000) {
  /* « lu » : le site accepte d'être lu. Avant, un refus se voit tout de suite ; après, une coupure de Wi-Fi se retente toute seule.
     « final » : les add-ons renvoient vers le vrai fichier, on garde son adresse au lieu de redemander à chaque morceau. */
  let lu = false, final = null;
  const lire = async (u, init) => {
    if (final) { try { const r = await fetch(final, init); if (r.ok || r.status === 416) return r; } catch (e) { if ((init && init.signal && init.signal.aborted) || navigator.onLine === false) throw e; } final = null; }
    const r = await fetch(u, init); if (r.ok && r.redirected) final = r.url; return r;
  };
  const source = typeof src === 'string'
    ? new MB.UrlSource(src, {
      requestInit: { credentials: 'omit', referrerPolicy: 'no-referrer' }, maxCacheSize: 48 * 2 ** 20, fetchFn: lire, handleUnhandledError: () => { },
      getRetryDelay: n => lu ? Math.min(8, .5 * 2 ** n) : navigator.onLine === false && n < 5 ? 1 : null
    })
    : new MB.BlobSource(src);
  const input = new MB.Input({ source, formats: MB.ALL_FORMATS });
  try {
    return await avecDelai((async () => {
      const video = await input.getPrimaryVideoTrack();
      if (!video) throw new Error('pas de vidéo');
      const pistes = await input.getAudioTracks();
      const audio = [];
      for (const t of pistes) audio.push({ t, codec: await t.codec, langue: (await t.languageCode) || '', nom: (await t.name) || '', ch: await t.numberOfChannels, lisible: lisible(await t.codec) });
      const duree = (await input.getDurationFromMetadata()) || (await input.computeDuration([video]));
      lu = true;
      return { input, video, audio, duree, natif: conteneurOk((await input.getFormat()).name), codecVideo: await video.getCodecParameterString(), largeur: await video.displayWidth, hauteur: await video.displayHeight };
    })(), delai);
  } catch (e) { try { input.dispose(); } catch { } throw e; }
}
export function fermer(f) { try { f && f.input.dispose(); } catch { } }

/* la piste à écouter : celle choisie, sinon ta langue (jamais l'audiodescription, ni un son qu'on ne sait pas convertir comme le TrueHD) */
export const estFr = a => /^fr/.test(a.langue) || (!/^(?!und)[a-z]{2,3}/.test(a.langue) && /\b(vf[fqi2]?|french|fran[cç]ais)\b/i.test(a.nom));
const peut = a => a.lisible || /^(ac3|eac3|dts)$/.test(a.codec || '');
export function choisirPiste(f, voulue, pref = 'fr') {
  if (voulue != null && f.audio[voulue]) return voulue;
  const L = f.audio.filter(a => peut(a) && !/descri|\bAD\b|comment/i.test(a.nom)), qc = a => /vfq|qu[ée]b|canad/i.test(a.nom);
  const mieux = L.filter(a => estFr(a) === (pref === 'fr')).sort((a, b) => qc(a) - qc(b));
  return Math.max(0, f.audio.indexOf(mieux[0] || L[0] || f.audio[0]));
}
/* faut-il passer par le convertisseur ? (son illisible, bonne langue pas en première position, ou fichier que ce navigateur n'ouvre pas) */
export const besoin = (f, i) => f.audio.length > 0 && (i !== 0 || !f.audio[i].lisible || !f.natif);

/* branche le film sur le <video>, son converti. Renvoie { fin() } */
export async function brancher(el, f, { piste = 0, depart = 0, erreur = () => { } } = {}) {
  if (!MS) throw new Error('navigateur trop ancien');
  const a = f.audio[piste];
  if (!a) throw new Error('pas de son dans ce fichier');
  await decodeur(a.codec);
  if (!(await a.t.canDecode())) throw new Error('son non pris en charge : ' + a.codec);
  const sortie = await MB.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000, bitrate: 192000 });
  if (!sortie) throw new Error('ce navigateur ne sait pas convertir le son');
  const mime = `video/mp4; codecs="${f.codecVideo}, ${NATIFS[sortie]}"`;
  if (!MS.isTypeSupported(mime)) throw new Error('image non prise en charge : ' + f.codecVideo);

  const ms = new MS(), url = URL.createObjectURL(ms);
  let vivant = true, tour = 0, sb = null, courant = null, chaine = Promise.resolve(), debit = 1e6, sk = 0;
  if (window.ManagedMediaSource) el.disableRemotePlayback = true;
  el.src = url;
  await avecDelai(new Promise(ok => ms.addEventListener('sourceopen', ok, { once: true })), 8000);
  ms.duration = f.duree;
  sb = ms.addSourceBuffer(mime);
  const pret = () => sb.updating ? new Promise(ok => sb.addEventListener('updateend', ok, { once: true })) : Promise.resolve();
  const avance = () => { const b = el.buffered, t = el.currentTime; for (let i = 0; i < b.length; i++) if (b.start(i) <= t + .3 && b.end(i) > t) return b.end(i) - t; return 0; };
  const libere = async garde => { await pret(); const b = sb.buffered, z = el.currentTime - garde; if (b.length && b.start(0) < z - 1) { sb.remove(0, z); await pret(); } };
  async function ajoute(data, n) {
    for (; ;) {
      if (!vivant || n !== tour) return;
      await pret();
      if (!vivant || n !== tour) return;
      try { sb.appendBuffer(data); await pret(); return; }
      catch (e) { if (e.name !== 'QuotaExceededError') throw e; await libere(4); await attendre(500); }
    }
  }

  /* lit le film à partir de t et l'envoie au lecteur, avec assez d'avance pour encaisser une Wi-Fi faible */
  async function pompe(t) {
    const n = ++tour, ok = () => vivant && n === tour;
    if (courant) { const c = courant; courant = null; c.cancel().catch(() => { }); }
    await chaine.catch(() => { });
    if (!ok()) return;
    await pret(); if (ms.readyState === 'open') sb.abort();
    const vs = new MB.EncodedPacketSink(f.video), as = new MB.AudioSampleSink(a.t);
    const cle = (await vs.getKeyPacket(t, { verifyKeyPackets: true })) || (await vs.getFirstPacket());
    if (!ok()) return;
    if (!cle) throw new Error('film vide');
    const t0 = Math.max(0, cle.timestamp);
    const sv = new MB.EncodedVideoPacketSource(await f.video.codec);
    const sa = new MB.AudioSampleSource({ codec: sortie, bitrate: 192000, transform: { numberOfChannels: 2, sampleRate: 48000 } });
    const out = new MB.Output({
      format: new MB.Mp4OutputFormat({ fastStart: 'fragmented', minimumFragmentDuration: .5 }),
      target: new MB.StreamTarget(new WritableStream({ write(c) { const d = c.data; chaine = chaine.then(() => ajoute(d, n)); return chaine; } }))
    });
    out.addVideoTrack(sv); out.addAudioTrack(sa);
    await out.start(); courant = out;
    const meta = { decoderConfig: await f.video.getDecoderConfig() };
    const vi = vs.packets(cle, undefined, { verifyKeyPackets: true }), ai = as.samples(t0);
    let v = (await vi.next()).value, s = (await ai.next()).value, octets = 0, premier = true;
    try {
      while (ok() && (v || s)) {
        if (v && (!s || v.timestamp <= s.timestamp)) {
          await sv.add(v, premier ? meta : undefined); premier = false;
          octets += v.byteLength; const d = v.timestamp - t0; if (d > 2) debit = octets / d;
          v = (await vi.next()).value;
        } else { if (s.timestamp >= 0) await sa.add(s); s.close(); s = null; s = (await ai.next()).value; }
        /* assez d'avance : on attend (60 s, ou moins si l'image est très lourde) */
        const max = Math.min(60, Math.max(8, 80e6 / debit));
        while (ok() && avance() > max) { await libere(15); await attendre(400); }
      }
      if (ok()) { await out.finalize(); await chaine; await pret(); if (ok() && ms.readyState === 'open') ms.endOfStream(); }
    } finally { if (s) try { s.close(); } catch { } vi.return && vi.return().catch(() => { }); ai.return && ai.return().catch(() => { }); }
  }
  const lance = t => pompe(t).catch(e => { if (vivant && !/cancel|dispos/i.test(e && e.message || '')) erreur(e); });
  const cherche = () => { clearTimeout(sk); sk = setTimeout(() => { if (vivant && avance() < .2) lance(el.currentTime); }, 120); };
  el.addEventListener('seeking', cherche);
  if (depart > 0) el.currentTime = depart;
  lance(depart);
  return { fin() { if (!vivant) return; vivant = false; tour++; clearTimeout(sk); el.removeEventListener('seeking', cherche); if (courant) courant.cancel().catch(() => { }); URL.revokeObjectURL(url); fermer(f); } };
}
