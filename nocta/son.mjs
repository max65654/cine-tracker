/* ▶ Streamly · le son des films (21/12/2026) et leur avance (22/12/2026)
   Chrome sait afficher la 4K mais pas lire les sons de cinéma (Dolby AC3 / E-AC3 / Atmos, DTS) : le film était muet.
   Ici : on lit le fichier petit à petit, l'image est recopiée telle quelle (aucune perte, la 4K reste la 4K)
   et seul le son est converti en direct, dans la page. Pas besoin de Stremio, marche aussi avec un film gardé hors ligne. */
import * as MB from './mediabunny.min.mjs';

const MS = window.ManagedMediaSource || window.MediaSource;
const NATIFS = { aac: 'mp4a.40.2', opus: 'Opus', mp3: 'mp3', vorbis: 'vorbis', flac: 'flac' };
const APPLE = /apple/i.test(navigator.vendor || '');
const attendre = ms => new Promise(ok => setTimeout(ok, ms));

/* ---------- 📦 l'avance ----------
   Avant, le film était demandé au fur et à mesure : à la moindre baisse de la Wi-Fi, il s'arrêtait.
   Ici il arrive au plus vite, dans l'ordre, et se range : d'abord en mémoire, puis dans le rangement privé du navigateur (effacé à la fin du film).
   Une Wi-Fi qui faiblit ou coupe une minute ne se voit plus, et on connaît sa vraie vitesse. */
const KO = 1024, MO = KO * KO, BLOC = 4 * MO;
const MOBILE = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900;
const avecDelai = (p, ms) => { let t; return Promise.race([p, new Promise((_, ko) => { t = setTimeout(() => ko(new Error('delai')), ms); })]).finally(() => clearTimeout(t)); };
const signal = () => { let ok; const p = new Promise(r => { ok = r; }); return { p, ok }; };
const http = n => Object.assign(new Error('http ' + n), { http: n });

/* 🗄️ le coffre : la réserve sur le disque tient dans un seul fichier, tenu par un petit programme à part (23/12/2026). Ranger ou relire 4 Mo prend quelques millièmes de seconde et ne gêne ni la page ni le téléchargement.
   Avant : un fichier par morceau. Après un saut, 200 Mo à ranger d'un coup étouffaient tout pendant plusieurs secondes */
const COFFRE = `let h,f=Promise.resolve();const fais=async([n,q,a,b])=>{try{
if(q==='o'){let d=await navigator.storage.getDirectory();for(const k of['avance',a])d=await d.getDirectoryHandle(k,{create:true});h=await(await d.getFileHandle('film',{create:true})).createSyncAccessHandle();postMessage([n,1]);}
else if(q==='e'){const u=new Uint8Array(b);if(h.write(u,{at:a})<u.length)throw new Error('plein');postMessage([n,1]);}
else if(q==='l'){const u=new Uint8Array(b);if(h.read(u,{at:a})<b)throw new Error('court');postMessage([n,u.buffer],[u.buffer]);}
else{if(h)h.close();h=null;postMessage([n,1]);}}catch(e){postMessage([n,0,String(e)]);}};onmessage=e=>{f=f.then(()=>fais(e.data));};`;
class Coffre {
  constructor(id) {
    Object.assign(this, { n: 0, att: new Map(), libres: [], haut: 0 }); const u = URL.createObjectURL(new Blob([COFFRE], { type: 'text/javascript' })), w = this.w = new Worker(u);
    w.onmessage = e => { const [n, r, x] = e.data, p = this.att.get(n); this.att.delete(n); if (p) r ? p.ok(r) : p.ko(new Error(x)); }; w.onerror = () => { for (const p of this.att.values()) p.ko(new Error('coffre')); this.att.clear(); };
    this.pret = this.dis('o', id); this.pret.catch(() => { }).then(() => URL.revokeObjectURL(u));
  }
  dis(q, a, b, t) { return new Promise((ok, ko) => { const n = ++this.n; this.att.set(n, { ok, ko }); this.w.postMessage([n, q, a, b], t || []); }); }
  /* le morceau part (la mémoire est libérée tout de suite) ; rend de quoi le relire et l'oublier */
  range(d, rate) { const p = this.libres.length ? this.libres.pop() : this.haut++, l = d.length; this.dis('e', p * BLOC, d.buffer, [d.buffer]).catch(rate); return { lire: () => this.dis('l', p * BLOC, l).then(b => new Uint8Array(b)), oter: () => this.libres.push(p) }; }
  ferme() { return Promise.race([this.dis('f'), attendre(1500)]).catch(() => { }).then(() => this.w.terminate()); }
}

export class Avance {
  /* demande(adresse, options) → la réponse du site */
  constructor(url, demande) {
    Object.assign(this, { url, demande, blocs: new Map(), sondes: [], petits: new Set(), taille: 0, pos: 0, lu: 0, max: 8 * MO, mem: 0, tour: 0, saut: 0, fini: false, panne: null, mes: [], vitesse: 0, fen: 0, chauffe: 0, saute: false, luA: 0, dernier: Date.now(), recu: 0, disque: !MOBILE, besoin: 0, depart: false, rates: 0, relance: 0, regA: 0, renforts: 0, actifs: 0, trous: false, pris: new Set(), aides: new Set(), doigt: null, rec: null, sur: 0, seul: /^https?:\/\/(127\.|localhost|\[::1\]|192\.168\.|10\.)/i.test(url) ? Infinity : 0, juger: 14000, juge: 0, file: Promise.resolve(), bride: 0, doux: 0, jeton: 0, jetA: 0, bouge: signal(), id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
  }
  init(plage, sg) { return { headers: { Range: plage }, signal: sg, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }; }
  annonce() { const b = this.bouge; this.bouge = signal(); b.ok(); }

  /* premier contact : la taille du film, et ça commence à arriver. « entier » : ce site ne sait pas donner un morceau de fichier */
  async ouvre() {
    for (let k = 0; ; k++) {
      const c = this.ctl = new AbortController(); let r;
      try { r = await this.demande(this.url, this.init('bytes=0-', c.signal)); }
      catch (e) { if (this.fini || k >= (navigator.onLine === false ? 5 : 1)) throw e; await this.reseau(400); continue; }   /* un refus se voit tout de suite ; une petite coupure se retente */
      if (r.status !== 206) { c.abort(); throw Object.assign(http(r.status), { entier: r.ok }); }
      const m = /\/(\d+)\s*$/.exec(r.headers.get('content-range') || ''); this.taille = m ? +m[1] : +r.headers.get('content-length') || 0;
      if (!this.taille) { c.abort(); throw Object.assign(new Error('taille inconnue'), { entier: true }); }
      this.dernier = Date.now(); this.tire(r, c); return this.taille;
    }
  }
  /* le film est lancé : on peut prendre beaucoup d'avance (jamais plus du quart de la place libre, peu sur un forfait mobile) */
  async large() {
    let m = 3072 * MO; const n = navigator.connection || {};
    try { const e = await navigator.storage.estimate(); if (e.quota) m = Math.min(m, (e.quota - e.usage) / 4); } catch { }
    if (n.type === 'cellular' || n.saveData) m = Math.min(m, 100 * MO);
    if (m < 200 * MO || !(navigator.storage && navigator.storage.getDirectory)) this.disque = false;
    if (this.disque && !this.coffre && typeof Worker === 'function') try { this.dossier().catch(() => { }); const C = this.coffre = new Coffre(this.id); C.pret.catch(() => { if (this.coffre === C) this.coffre = null; }); } catch { this.coffre = null; }
    this.max = this.disque ? m : Math.min(m, (MOBILE ? 40 : 140) * MO); this.annonce();
  }
  reseau(ms) { return navigator.onLine === false ? new Promise(ok => { const f = () => { removeEventListener('online', f); clearInterval(t); ok(); }, t = setInterval(() => { if (this.fini || navigator.onLine !== false) f(); }, 1500); addEventListener('online', f); }) : attendre(ms); }
  /* frein : une autre version se prépare, elle a besoin de la connexion */
  plein() { const d = this.pos - this.lu; return d > this.max || (this.frein && d > this.frein) || (this.marge && this.doigt && !this.doigt.fait && d > this.marge) || (d > 16 * MO && this.mem > (MOBILE ? 48 : 230) * MO); }

  /* 🤝 plusieurs films sur la même connexion (23/12/2026, demandé par Max : « au moins 3 4K en même temps »).
     Avant, chaque lecteur prenait tout ce qui passait jusqu'à 3 Go d'avance, même quand un autre n'avait presque rien. Maintenant : à fond tant qu'il a moins de 25 s de réserve, puis de plus en plus doucement, toujours plus vite que le film.
     2,5 fois d'abord, 1,6 fois passé 1 min, 1,3 fois passé 2 min 30. Ce qui n'est pas pris reste aux autres */
  secondes() { return this.marge ? this.devant() * 8 / this.marge : 0; }
  allure() { const s = this.secondes(); return !this.marge || this.frein || s < 25 ? Infinity : this.marge / 8 * (s < 60 ? 2.5 : s < 150 ? 1.6 : 1.3); }
  /* combien de temps attendre avant le prochain morceau (0 : tout de suite) */
  patience(n) {
    const v = this.allure(), t = Date.now(); if (v === Infinity) { this.jetA = 0; return 0; }
    if (!this.jetA) { this.jetA = t; this.jeton = v * .5; } this.jeton = Math.min(v * .5, this.jeton + (t - this.jetA) / 1000 * v) - n; this.jetA = t; return this.jeton >= 0 ? 0 : Math.min(1000, -this.jeton / v * 1000);
  }

  /* le gros téléchargement : un seul à la fois, toujours vers l'avant. Une demande coincée est relancée au bout de 10 s */
  async tire(r, c) {
    const n = ++this.tour, ok = () => !this.fini && n === this.tour; let essais = 0;
    while (ok()) {
      try {
        if (!r) {
          const a2 = this.renforts || this.pris.size; let p = this.pos;
          if (a2 || this.trous) { p = this.trou(); this.trous = !!a2; } else while (p < this.taille && this.la(p, p + 1)) { const i = Math.floor(p / BLOC); p = i * BLOC + this.blocs.get(i).a; }
          if (p < this.taille || !a2) this.pos = p;
          if (p >= this.taille || this.plein()) { this.mes = []; await Promise.race([this.bouge.p, attendre(1000)]); continue; }
          c = this.ctl = new AbortController(); r = await avecDelai(this.demande(this.url, this.init(`bytes=${p}-${a2 ? Math.min(this.taille, (Math.floor(p / BLOC) + 1) * BLOC) - 1 : ''}`, c.signal)), 12000);
          if (!ok()) break; if (r.status !== 206) throw http(r.status);
        }
        const rd = r.body.getReader(); r = null;
        for (; ;) {
          if (this.plein()) { const t = Date.now(); this.mes = []; while (ok() && this.plein()) { if (Date.now() - t > 25000) throw { calme: 1 }; await Promise.race([this.bouge.p, attendre(1000)]); } }
          const x = await avecDelai(rd.read(), 10000); if (!ok()) break; if (x.done) { if (this.pos < this.taille && !this.renforts) await attendre(150); break; }
          essais = 0; if (this.recoit(x.value)) { c.abort(); break; }
          for (let w = this.patience(x.value.length); w > 4 && ok(); w = this.patience(0)) { this.bride = Date.now(); await attendre(Math.min(w, 250)); }   /* poli : les autres passent */
        }
      } catch (e) {
        r = null; if (c) c.abort(); if (!ok()) break; this.mes = []; if (e && e.http && this.renforts) { this.renforts = 0; this.doux = 0; this.seul = Infinity; this.aides.forEach(x => x.abort()); essais = 0; } if (e && e.calme) continue;   /* assez d'avance : on raccroche, on rappellera */
        if (++essais > (e && e.http ? (e.http === 429 || e.http >= 500 ? 6 : 2) : 1e9)) { this.panne = e; this.annonce(); return; }
        await this.reseau(Math.min(6000, 300 * 2 ** essais));
      }
    }
    if (c) c.abort();
  }
  recoit(v) {
    this.compte(v.length); let bord = false;
    for (let o = 0; o < v.length && this.pos < this.taille;) {
      const i = Math.floor(this.pos / BLOC), d = this.pos - i * BLOC; let b = this.blocs.get(i); if (this.pris.has(i) || (!d && b && !b.de && b.a)) { bord = true; break; }
      if (!b || !b.d || b.a !== d) { if (b) this.jette(i); b = { de: d, a: d, d: new Uint8Array(Math.min(BLOC, this.taille - i * BLOC)), f: null }; this.blocs.set(i, b); this.mem += b.d.length; }
      const k = Math.min(v.length - o, b.d.length - d); b.d.set(v.subarray(o, o + k), d); b.a = d + k; this.pos += k; o += k; if (b.a === b.d.length) this.range(i, b);
    }
    this.annonce(); return bord || (this.pos < this.taille && (this.pris.has(Math.floor(this.pos / BLOC)) || this.la(this.pos, this.pos + 1)));
  }
  /* tout ce qui arrive compte dans la vitesse, d'où que ça vienne */
  compte(n) {
    const t = Date.now(), M = this.mes; this.dernier = t; this.recu += n; if (this.renforts && this.secondes() > 90) { this.relance = this.renforts; this.renforts = 0; this.remesure(); return; }   /* bonne avance : une seule demande, les autres films ont besoin de place */
    if (t - this.bride < 1500) { M.length = 0; return; }   /* on se retient : ce n'est pas la vraie vitesse */
    if (!M.length) this.chauffe = t + 500; if (t < this.chauffe) M.length = 0;   /* le tout début (démarrage, morceaux déjà reçus) fausserait la mesure */
    M.push([t, n]); while (M.length > 2 && t - M[0][0] > 12000) M.shift();
    if (this.besoin && t > this.regA) { this.regA = t + 700; this.regle(t); }
  }

  /* 🧵 les renforts (23/12/2026) : sur une Wi-Fi faible, quatre demandes à la fois ramènent bien plus qu'une seule (mesuré : 1,8 Mo/s au lieu de 1,1).
     Chacune remplit un morceau de 4 Mo, toujours le premier qui manque devant la lecture. Bonne connexion : il n'y en a aucun.
     Un site qui n'en veut pas, ou des renforts qui n'apportent rien : on revient à une seule demande. besoin = ce que le film consomme (octets par seconde) */
  regle(t) {
    if (this.fini || this.frein || (t < this.seul && !(this.doux && t > this.doux && this.secondes() < 22)) || this.secondes() > 50) return;   /* les renforts n'apportaient rien, mais un autre film nous prend la place et la réserve fond : on y retourne */
    const v = this.vite(), R = MOBILE ? 2 : 3, juste = v < 1.15 * this.besoin; if (!v) return;
    if (this.relance) { this.renforts = this.relance; this.relance = 0; this.renT = t; if (this.renA) this.renA = t; this.remesure(); }   /* tu viens de sauter dans le film : on sait déjà qu'ils servent */
    if (!this.renforts) { if (this.fen < (this.depart && juste ? 1300 : 2200) || v > 1.8 * this.besoin || this.plein()) return; this.renforts = juste ? (this.depart ? R : 2) : 1; this.v0 = v; this.renA = this.renT = t; this.remesure(); }
    else if (this.renA && t - this.renA > this.juger && this.fen > 2200) { this.renA = 0; if (v < 1.12 * this.v0 && !(this.marge && this.secondes() < 22 && juste)) { this.renforts = 0; this.juge = t; this.seul = t + 180000; this.doux = t + 15000; this.remesure(); return; } }
    else if (this.renforts < R && t - this.renT > (juste ? 1000 : 2500) && v < 2.5 * this.besoin) { this.renforts++; this.renT = t; this.remesure(); }   /* un de plus à la fois : la suite immédiate du film ne doit pas ralentir */
    while (this.actifs < this.renforts) this.renfort(this.tour);
  }
  /* le nombre de demandes vient de changer : la vitesse se mesure à neuf */
  remesure() { this.mes = []; this.fen = 0; }
  /* la vitesse connue n'est pas encore la vraie : des renforts vont partir, ou viennent de partir. On ne juge pas le film là-dessus */
  essaie() { return !!this.besoin && !this.frein && (this.renforts || this.relance ? this.fen < 1300 : Date.now() >= this.seul && this.vitesse > 0 && this.vitesse <= 1.8 * this.besoin && this.secondes() <= 50 && !this.plein()); }
  /* 📶 cette vitesse est-elle tout ce que la connexion donne ? (26/12/2026) 2 : oui, toutes les demandes sont parties, ou en ajouter ne changeait rien. 1 : ce site n'en accepte qu'une. 0 : non, un film léger n'a pas besoin de plus */
  fond() { const t = Date.now(); return this.frein || this.fen < 1300 ? 0 : this.renforts >= (MOBILE ? 2 : 3) || t - this.juge < 180000 ? 2 : t < this.seul ? 1 : 0; }
  /* le premier octet qui manque devant la lecture et que personne ne va chercher */
  trou(sauf = -1) {
    const k = Math.floor(this.lu / BLOC);
    for (let i = k; i * BLOC < this.taille; i++) { if (i === sauf || this.pris.has(i)) continue; const b = this.blocs.get(i), l = Math.min(BLOC, this.taille - i * BLOC); const d = i === k ? Math.max(0, this.lu - i * BLOC) : 0; if (!b || d < b.de || d > b.a) return i * BLOC + d; if (b.a < l) return i * BLOC + b.a; }
    return this.taille;
  }
  /* cet octet est déjà en route : pas la peine de le redemander */
  vient(p) { return this.pris.has(Math.floor(p / BLOC)); }
  async renfort(n) {
    this.actifs++; const P = this.pris, D = this.aides, ok = () => !this.fini && n === this.tour && this.renforts > 0 && !this.frein; let ko = 0;
    while (ok()) {
      const q = this.plein() ? this.taille : this.trou(Math.floor(this.pos / BLOC)); if (q >= this.taille) { await Promise.race([this.bouge.p, attendre(1000)]); continue; }
      const i = Math.floor(q / BLOC), z = i * BLOC, l = Math.min(BLOC, this.taille - z), c = new AbortController(); let b = this.blocs.get(i); if (b && (!b.d || q - z !== b.a)) { this.jette(i); b = null; } if (!b) { b = { de: q - z, a: q - z, d: new Uint8Array(l), f: null }; this.blocs.set(i, b); this.mem += l; }
      P.add(i); D.add(c);
      try {
        const r = await avecDelai(this.demande(this.url, this.init(`bytes=${z + b.a}-${z + l - 1}`, c.signal)), 9000); if (r.status !== 206) throw http(r.status); const rd = r.body.getReader();
        while (b.a < l) {
          let x = null; const lit = rd.read(); lit.catch(() => { }); for (let k = 0; !x; k++) try { x = await avecDelai(lit, 3000); } catch (e) { if (k > 2 || !e || e.message !== 'delai' || Date.now() - this.dernier < 2000) throw e; }   /* muet alors que les autres avancent : on en rouvre un. Muet partout : c'est la Wi-Fi, on patiente */
          if (x.done) throw new Error('coupé'); if (this.blocs.get(i) !== b || !b.d || !ok()) break; const v = x.value.length > l - b.a ? x.value.subarray(0, l - b.a) : x.value; b.d.set(v, b.a); b.a += v.length; this.compte(v.length); this.annonce(); }
        if (b.a === l) { ko = 0; this.range(i, b); } else c.abort();
      } catch (e) {
        c.abort(); if (ok() && ((e && e.http) || ++ko > 3)) { this.renforts = 0; this.doux = 0; this.seul = e && e.http && e.http < 500 ? Infinity : Date.now() + 60000 * 5 ** Math.min(2, this.rates++); }
      }
      P.delete(i); D.delete(c); this.annonce(); if (ko && ok()) await attendre(250 * 2 ** ko);
    }
    if (n === this.tour) this.actifs--;
  }
  /* ce qui est là d'affilée devant la lecture */
  devant() { return this.renforts || this.pris.size || this.trous ? this.suite(this.lu) : Math.max(0, this.pos - this.lu); }
  /* la vraie vitesse de la connexion, en octets par seconde (0 = pas encore connue) */
  /* la vitesse de la dernière seconde et demie (-1 = pas assez de recul) : une Wi-Fi qui s'écroule se voit tout de suite, la moyenne met cinq secondes à le dire */
  vif() { const M = this.mes, t = Date.now(); if (M.length < 4 || t - M[0][0] < 1500 || this.essaie()) return -1; let o = 0; for (let k = M.length - 1; k >= 0 && t - M[k][0] < 1500; k--) o += M[k][1]; return o / 1.5; }
  vite() { const M = this.mes, n = M.length; if (n > 5 && M[n - 1][0] - M[0][0] > 1300) { let o = 0; for (let k = 1; k < n; k++) o += M[k][1]; this.fen = M[n - 1][0] - M[0][0]; this.vitesse = o / this.fen * 1000; } return this.vitesse; }

  /* loin devant : le morceau passe sur le disque, la mémoire se libère */
  dossier() { return this.dos ||= (async () => { if (navigator.locks) navigator.locks.request('nf22-avance-' + this.id, () => new Promise(ok => { this.lache = ok; })).catch(() => { }); return (await (await navigator.storage.getDirectory()).getDirectoryHandle('avance', { create: true })).getDirectoryHandle(this.id, { create: true }); })(); }
  range(i, b, loin) {
    if (!this.disque || b.q || !b.d || (loin ? this.pres(i) : i * BLOC - this.lu < 40 * MO)) return;
    if (this.coffre) {
      const n = b.d.length, d = b.d; b.d = null; b.n = n; this.mem -= n; this.sur += n;
      const f = b.f = this.coffre.range(d, () => { this.disque = false; this.coffre = null; if (this.blocs.get(i) === b && b.f === f) { this.jette(i); this.annonce(); } }); this.menage(); return;
    }
    if (loin) { this.jette(i); return; }   /* pas de coffre ici : loin de la lecture, on oublie, comme avant */
    b.q = 1; this.file = this.file.then(async () => {
      if (this.fini || this.blocs.get(i) !== b || !b.d) return; const l = b.d.length, de = b.de, D = await this.dossier();
      const h = await D.getFileHandle(String(i), { create: true }), w = await h.createWritable(); await w.write(b.d.subarray(b.de, b.a)); await w.close();
      if (this.blocs.get(i) === b && b.d) { const t = b.a - de; this.mem -= l; b.n = l; this.sur += l; b.d = null; b.f = { lire: async () => { const x = await (await h.getFile()).arrayBuffer(); if (x.byteLength !== t) throw new Error('coupé'); const d = new Uint8Array(l); d.set(new Uint8Array(x), de); return d; }, oter: () => D.removeEntry(String(i)).catch(() => { }) }; this.menage(); this.annonce(); }
    }).catch(() => { this.disque = false; }).then(() => { b.q = 0; });
  }
  jette(i) { const b = this.blocs.get(i); if (!b) return; this.blocs.delete(i); if (b.d) this.mem -= b.d.length; if (b.f) { this.sur -= b.n; b.f.oter(); } }
  pres(i) { const z = i * BLOC; return z + BLOC >= this.lu - 28 * MO && z <= this.lu + 60 * MO; }
  /* 🔁 tout ce qui a déjà été chargé reste (23/12/2026) : loin de la lecture, ça va sur le disque. Y revenir ne redemande rien au réseau. Sans disque : oublié, comme avant */
  ecarte(tout) {
    let k = 0; const P = Math.floor(this.pos / BLOC);
    for (const [i, b] of [...this.blocs]) {
      if (this.pres(i) || !b.d || (!tout && i * BLOC > this.lu)) continue; const bas = this.base ? this.base() : Infinity; if (!tout && (i + 1) * BLOC >= bas - 28 * MO) continue;
      if (this.disque && b.a === b.d.length) this.range(i, b, true); else if (!this.disque || (i !== P && ++k > 6)) this.jette(i);
    }
  }
  /* trop sur le disque : le plus loin de la lecture s'en va */
  menage() { if (this.sur <= this.max) return; const L = [...this.blocs].filter(([i, b]) => b.f && (i * BLOC < this.lu - 28 * MO || i * BLOC > this.pos)).sort((x, y) => Math.abs(y[0] * BLOC - this.lu) - Math.abs(x[0] * BLOC - this.lu)); for (const [i] of L) { if (this.sur <= this.max) return; this.jette(i); } }

  la(a, b) { for (let i = Math.floor(a / BLOC); i * BLOC < b; i++) { const x = this.blocs.get(i), z = i * BLOC; if (!x || z + x.de > Math.max(a, z) || z + x.a < Math.min(b, z + BLOC)) return false; } return true; }
  async prends(a, b) {
    const r = new Uint8Array(b - a);
    for (let i = Math.floor(a / BLOC); i * BLOC < b; i++) {
      const x = this.blocs.get(i), z = i * BLOC; if (!x) return null;
      if (!x.d) { const f = x.f; if (!f) return null; await (x.lit ||= f.lire().then(d => { if (x.f === f) { x.d = d; x.f = null; this.mem += x.n; this.sur -= x.n; f.oter(); } }).finally(() => { x.lit = null; })); if (!x.d) return null; }
      r.set(x.d.subarray(Math.max(a, z) - z, Math.min(b, z + BLOC) - z), Math.max(a, z) - a);
    }
    return r;
  }
  /* combien d'octets d'affilée sont déjà là à partir de a */
  suite(a, max = Infinity) { let m = a; while (m - a < max) { const i = Math.floor(m / BLOC), x = this.blocs.get(i), z = i * BLOC; if (!x || z + x.de > m || z + x.a <= m) break; m = z + x.a; } return m - a; }
  /* le lecteur demande les octets a → b (utile() faux : il est passé à autre chose) */
  async lis(a, b, utile) {
    for (; ;) {
      if (this.fini || (utile && !utile())) throw new Error('fermé');
      const s = this.sondes.find(s => a >= s.a && b <= s.a + s.d.length); if (s) return s.d.slice(a - s.a, b - s.a);
      if (this.la(a, b)) { let d = null; try { d = await this.prends(a, b); } catch { for (let i = Math.floor(a / BLOC); i * BLOC < b; i++) this.jette(i); } if (d) { this.luA = Date.now(); this.avancee(a); return d; } continue; }
      if (this.panne) throw this.panne;
      let m = a; while (m < b && this.la(m, m + 1)) { const i = Math.floor(m / BLOC); m = i * BLOC + this.blocs.get(i).a; }
      if (this.vient(m)) this.saute = false;
      if (this.vient(m) || (this.renforts && !this.saute && m >= this.lu && m - this.lu < 24 * MO)) { this.avancee(a); await this.bouge.p; continue; }
      if (m < this.pos || m - this.pos > 6 * MO) {
        if (this.saute) { this.saute = false; this.va(m); continue; }   /* tu viens de sauter dans le film : on y va tout de suite */
        /* ailleurs dans le fichier : une petite lecture (l'index du film, un son rangé loin) se fait à part ; une grosse, ou qui continue alors que plus rien ne se lit ici, c'est un saut dans le film */
        const suite = this.sondes.some(s => s.a < a && s.a + s.d.length >= a - 64 * KO);
        if ((b - a <= 600 * KO && !(suite && Date.now() - this.luA > 1500)) || Date.now() - this.saut < 1200) { await this.sonde(a, b, suite); continue; }
        this.va(m);
      }
      this.avancee(a); await this.bouge.p;
    }
  }
  va(m) {
    const D = this.doigt && m >= this.doigt.a && m <= this.doigt.a + this.doigt.n && !this.la(m, m + 1) ? this.doigt : null; if (this.doigt && !D) this.doigt.c.abort(); this.doigt = null; if (this.rec) this.rec.abort(); this.rec = null;
    if (this.ctl) this.ctl.abort(); this.aides.forEach(c => c.abort()); this.aides = new Set(); this.pris = new Set(); this.relance = this.renforts || this.relance; this.regA = Date.now() + 1200; this.fen = 0; this.actifs = this.renforts = 0; this.lu = this.pos = m;
    this.ecarte(true); this.saut = Date.now(); this.mes = []; this.annonce(); if (D) { this.ctl = D.c; this.tire(this.adopte(D, m - D.a), D.c); } else this.tire();
  }
  /* 👆 tu montres un endroit du film (la souris s'arrête sur la barre, ou tu tires dessus) : son début arrive déjà. Tu lâches : ce téléchargement-là devient celui du film, sans rien redemander */
  async pointe(p, n) {
    const x = this.doigt; if (this.fini || (x && x.a === p && !x.err) || this.la(p, Math.min(this.taille, p + 256 * KO)) || (p >= this.lu && p <= this.pos + 2 * MO)) return; if (x) x.c.abort();
    const c = new AbortController(), d = this.doigt = { a: p, c, L: [], n: 0, rd: null, va: null, err: null }, pas = f => d.va = f().catch(e => { d.err = e; }).then(() => { d.va = null; });
    await pas(async () => { const r = await avecDelai(this.demande(this.url, this.init(`bytes=${p}-`, c.signal)), 12000); if (r.status !== 206) throw http(r.status); d.rd = r.body.getReader(); });
    while (this.doigt === d && !d.err && !d.fin && d.n < n) await pas(async () => { const y = await avecDelai(d.rd.read(), 10000); if (y.done) d.fin = 1; else { d.L.push(y.value); d.n += y.value.length; } });
    d.fait = 1; this.annonce();   /* pendant ce temps, l'avance du film (s'il en a assez) lui a laissé toute la connexion */
    if (this.doigt === d && !d.err) d.fr = setTimeout(() => { if (this.doigt === d) { c.abort(); this.doigt = null; } }, 20000);   /* tu n'y vas pas : on raccroche */
  }
  adopte(d, saute) {
    clearTimeout(d.fr); const lit = async () => {
      while (d.va && !d.L.length) await d.va; if (!d.L.length) { if (d.err) throw d.err; return d.rd.read(); }
      const v = d.L.shift(); if (saute >= v.length) { saute -= v.length; return lit(); } const w = saute ? v.subarray(saute) : v; saute = 0; return { value: w, done: false };
    };
    return { status: 206, body: { getReader: () => ({ read: lit }) } };
  }
  /* ⏪ ce qui précède l'endroit où tu as sauté, une fois qu'il y a de l'avance : reculer un peu ne charge plus rien */
  async recule(a, z) {
    a += this.suite(a); if (a >= z || this.fini || this.rec) return; const c = this.rec = new AbortController(), ok = () => !this.fini && this.rec === c; let p = a;
    try {
      const r = await avecDelai(this.demande(this.url, this.init(`bytes=${a}-${z - 1}`, c.signal)), 12000); if (r.status !== 206) throw http(r.status); const rd = r.body.getReader();
      while (ok() && p < z) {
        const x = await avecDelai(rd.read(), 10000); if (!ok() || x.done) break; const v = x.value; this.compte(v.length);
        for (let o = 0; o < v.length;) {
          const i = Math.floor(p / BLOC), d = p - i * BLOC; let b = this.blocs.get(i); if (this.pris.has(i) || (b && !b.d)) return;
          if (!b) { b = { de: d, a: d, d: new Uint8Array(Math.min(BLOC, this.taille - i * BLOC)), f: null }; this.blocs.set(i, b); this.mem += b.d.length; }
          let k = v.length - o; if (d >= b.de && d < b.a) k = Math.min(k, b.a - d); else if (d === b.a) { k = Math.min(k, b.d.length - d); b.d.set(v.subarray(o, o + k), d); b.a += k; } else if (d < b.de) { k = Math.min(k, b.de - d); b.d.set(v.subarray(o, o + k), d); if (b.av === undefined) b.av = d; if (d + k === b.de) { b.de = b.av; b.av = undefined; } } else return;
          p += k; o += k;
        }
        this.annonce();
      }
    } catch { } finally { c.abort(); if (this.rec === c) this.rec = null; }
  }
  /* base() : où en est la lecture dans le fichier. Tout ce qui est après reste là : changer de langue ne redemande rien au réseau */
  avancee(a) { this.lu = a; const k = Math.floor(a / BLOC); if (k !== this.luK) { this.luK = k; this.ecarte(); } }
  async sonde(a, b, suite) {
    const z = Math.min(this.taille, Math.max(b, a + (suite ? 1024 : 256) * KO));
    for (let k = 0; ;) {
      const c = new AbortController(); this.petits.add(c);
      try { const r = await avecDelai(this.demande(this.url, this.init(`bytes=${a}-${z - 1}`, c.signal)), 12000); if (r.status !== 206) throw http(r.status); const d = new Uint8Array(await avecDelai(r.arrayBuffer(), 15000)); if (d.length < b - a) throw new Error('coupé'); this.dernier = Date.now(); this.sondes.push({ a, d }); if (this.sondes.length > 12) this.sondes.shift(); return; }
      catch (e) { c.abort(); if (this.fini || ++k > (e.http ? 2 : 6)) throw e; await this.reseau(300 * 2 ** k); }
      finally { this.petits.delete(c); }
    }
  }
  ferme() {
    if (this.fini) return; this.fini = true; this.tour++; if (this.ctl) this.ctl.abort(); this.petits.forEach(c => c.abort()); this.aides.forEach(c => c.abort()); if (this.doigt) { clearTimeout(this.doigt.fr); this.doigt.c.abort(); this.doigt = null; } if (this.rec) this.rec.abort(); this.annonce(); this.blocs.clear(); this.sondes = []; this.mem = 0;
    (this.coffre ? this.coffre.ferme() : this.file).then(() => { if (this.dos) return navigator.storage.getDirectory().then(d => d.getDirectoryHandle('avance')).then(d => d.removeEntry(this.id, { recursive: true })); }).catch(() => { }).then(() => { if (this.lache) this.lache(); });
  }
}

/* une page fermée en plein film laisse son avance sur le disque : on l'efface (sauf si un autre onglet s'en sert) */
export async function menage() {
  try {
    if (!navigator.locks) return; const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('avance'), L = []; for await (const n of d.keys()) L.push(n);
    for (const n of L) await navigator.locks.request('nf22-avance-' + n, { ifAvailable: true }, v => v && d.removeEntry(n, { recursive: true }));
  } catch { }
}
menage();

/* ---------- 🧵 le fil ----------
   La bibliothèque lit un MKV par gros blocs (plusieurs secondes de film) et cherche le son à part : après un saut, il fallait télécharger deux blocs entiers avant la première image.
   Ici, image et son sortent dans l'ordre du fichier, dès que leurs octets sont là ; et l'index du film dit d'avance combien pèse la suite. */
const nombre = (d, p, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 256 + d[p + k]; return v; };
const vint = (d, p) => { const n = Math.clz32(d[p]) - 23; if (n > 8 || p + n > d.length) return null; let v = d[p] & (255 >> n), plein = v === (255 >> n); for (let k = 1; k < n; k++) { v = v * 256 + d[p + k]; plein = plein && d[p + k] === 255; } return { n, v: plein ? -1 : v }; };   /* -1 : taille inconnue */
const element = (d, p) => { const n = Math.clz32(d[p]) - 23, t = n < 5 ? vint(d, p + n) : null; return t && { id: nombre(d, p, n), n: n + t.n, t: t.v }; };
/* tout ce qu'on peut croiser au milieu d'un film : bloc, heure, images et sons, bourrage, index, étiquettes… Autre chose = morceau abîmé */
const CONNUS = new Set([0x1F43B675, 0xE7, 0xA3, 0xA0, 0xAB, 0xA7, 0xEC, 0xBF, 0x5854, 0xAF, 0x1C53BB6B, 0x1254C367, 0x114D9B74, 0x1549A966, 0x1654AE6B, 0x1941A469, 0x1043A770, 0x18538067, 0x1A45DFA3]);

/* ---------- 💬 les sous-titres (demandé le 22/12/2026) ----------
   La bibliothèque ne connaît pas ceux qui sont rangés dans un MKV : on lit nous-mêmes la liste des pistes, puis leurs textes passent dans le fil, mêlés à l'image et au son. Ils ne coûtent rien de plus à charger.
   Un texte = { a : début, z : fin, h : ce qui s'affiche (seulement i, b, u et des retours à la ligne), haut : à mettre en haut de l'image }. */
const TEXTES = { 'S_TEXT/UTF8': 'srt', 'S_TEXT/ASCII': 'srt', 'S_TEXT/ASS': 'ass', 'S_TEXT/SSA': 'ass', S_ASS: 'ass', S_SSA: 'ass', 'S_TEXT/WEBVTT': 'srt', 'D_WEBVTT/SUBTITLES': 'webm', 'D_WEBVTT/CAPTIONS': 'webm', 'S_HDMV/PGS': 'pgs' };
const dedans = (d, f) => { for (let p = 0, x; p < d.length && (x = element(d, p)) && x.t >= 0; p += x.n + x.t) f(x.id, d.subarray(p + x.n, p + x.n + x.t)); };
const mot = d => new TextDecoder().decode(d).replace(/\0+$/, '');
const degonfle = async (d, f = 'deflate') => new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream(f))).arrayBuffer());
const PUB = /opensubtitles|addic7ed|osdb\.link|subscene|sous-titres\.eu|yts\.|yify|vip member|subtitles? by|(?:sous-titres?|traduction|synchro\w*) (?:par|:)|support us|www\.\S+\.\w{2,}/i;
/* du texte des autres : tout est neutralisé, puis on remet seulement l'italique, le gras et le souligné */
function propre(s) {
  let r = '', O = [], p = 0; const X = /<(\/?)([a-z]*)[^<>]*>/gi, dit = t => t.replace(/&nbsp;/gi, ' ').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&(?:quot|#34);/gi, '"').replace(/&(?:apos|#39);/gi, "'").replace(/&amp;/gi, '&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  s = s.replace(/^\s+|\s+$/g, '').replace(/[ \t]*\n\s*/g, '\n');
  for (let m; (m = X.exec(s)); p = X.lastIndex) {
    r += dit(s.slice(p, m.index)); const b = m[2].toLowerCase(); if (!/^[ibu]$/.test(b)) continue;
    if (!m[1]) { O.push(b); r += `<${b}>`; } else if (O.includes(b)) for (let x; (x = O.pop());) { r += `</${x}>`; if (x === b) break; }
  }
  r += dit(s.slice(p)); while (O.length) r += `</${O.pop()}>`; return r.replace(/<([ibu])><\/\1>/g, '').replace(/\n/g, '<br>').trim();
}
/* un texte ASS : ses réglages entre accolades. an 7 à 9 = en haut ; un dessin n'est pas un texte */
function texteAss(s, haut) {
  if (/\{[^}]*\\p[1-9]/.test(s)) return null; const m = /\{[^}]*\\an?(\d+)/.exec(s); if (m) haut = /\\an\d/.test(m[0]) ? +m[1] > 6 : +m[1] > 4 && +m[1] < 8;
  const h = propre(s.replace(/[<>]/g, c => c === '<' ? '&lt;' : '&gt;').replace(/\{([^}]*)\}/g, (_, x) => (x.match(/\\[ibu][01](?!\d)/g) || []).map(y => `<${y[2] === '0' ? '/' : ''}${y[1]}>`).join('')).replace(/\\[Nn]/g, '\n').replace(/\\h/g, ' '));
  return h && { h, haut: !!haut };
}
const texteSrt = s => { const haut = /\{\\an[7-9]\}/.test(s), h = propre(s.replace(/\{\\[^}]*\}/g, '')); return h && { h, haut }; };
const stylesHaut = s => { const F = /^Format:\s*(Name.*)$/im.exec(s), k = F ? F[1].split(',').map(x => x.trim().toLowerCase()).indexOf('alignment') : -1, H = new Set(); if (k > 0) for (const m of s.matchAll(/^Style:\s*(.*)$/gim)) { const T = m[1].split(','); if (/v4\+/i.test(s) ? +T[k] > 6 : +T[k] > 4 && +T[k] < 8) H.add(T[0].trim()); } return H; };
function range(L, c) { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m].a < c.a) a = m + 1; else b = m; } for (let i = a; i < L.length && L[i].a - c.a < .01; i++) if (L[i].h === c.h) return; L.splice(a, 0, c); }

/* les pistes de sous-titres d'un MKV. Celles des Blu-ray sont des images : on ne garde que les françaises, et une image n'est dessinée qu'au moment de la montrer */
async function pistesTexte(video, acces) {
  const G = video._backing.internalTrack.segment; if (!acces || !G || !(G.timestampFactor > 0) || !(G.dataStartPos >= 0)) return [];
  const s = (G.seekEntries || []).find(e => e.id === 0x1654AE6B), L = []; let p = G.dataStartPos + (s ? s.segmentPosition : 0);
  for (let k = 0; k < 40 && p < acces.taille; k++) {
    const e = element(await acces.lire(p, Math.min(acces.taille, p + 12)), 0); if (!e || e.t < 0 || e.id === 0x1F43B675) break;
    if (e.id !== 0x1654AE6B) { p += e.n + e.t; continue; }
    dedans(await acces.lire(p + e.n, p + e.n + Math.min(e.t, 4 * MO)), (id, d) => {
      if (id !== 0xAE) return; const t = { id: 0, type: 0, codec: '', langue: 'eng', nom: '', force: false, sourd: false, zip: null, L: [] }; let priv = '', bcp = '';
      dedans(d, (i, x) => {
        if (i === 0xD7) t.id = nombre(x, 0, x.length); else if (i === 0x83) t.type = nombre(x, 0, x.length); else if (i === 0x86) t.codec = mot(x); else if (i === 0x22B59C) t.langue = mot(x); else if (i === 0x22B59D) bcp = mot(x); else if (i === 0x536E) t.nom = mot(x);
        else if (i === 0x55AA) t.force = nombre(x, 0, x.length) === 1; else if (i === 0x55AB) t.sourd = nombre(x, 0, x.length) === 1; else if (i === 0x63A2) priv = x;
        else if (i === 0x6D80) dedans(x, (_, y) => dedans(y, (j, w) => { if (j === 0x5034) { t.zip = { a: 0, s: null }; dedans(w, (n, v) => { if (n === 0x4254) t.zip.a = nombre(v, 0, v.length); else if (n === 0x4255) t.zip.s = v.slice(); }); } else if (j === 0x5035) t.zip = { a: 99 }; }));
      });
      if (t.type !== 17 || !TEXTES[t.codec]) return; t.codec = TEXTES[t.codec]; if (bcp) t.langue = bcp; if (t.codec === 'pgs' && !/^fr|^vf/i.test(t.langue) && !/fran[cç]|french|\bvf/i.test(t.nom)) return;
      if (/forc|foreign|partiel|partial|[ée]trang|passages/i.test(t.nom)) t.force = true; if (/\bsdh\b|\bcc\b|malentendant|sourds/i.test(t.nom)) t.sourd = true; if (t.codec === 'ass' && priv) t.hauts = stylesHaut(mot(priv)); L.push(t);
    });
    break;
  }
  return L;
}
/* un texte arrive du film */
export async function recoitTexte(p, a, dur, d) {
  if (p.zip) { if (p.zip.a === 3) { const x = new Uint8Array(p.zip.s.length + d.length); x.set(p.zip.s); x.set(d, p.zip.s.length); d = x; } else if (p.zip.a === 0) { const x = degonfle(d.slice()); if (p.codec === 'pgs') p.suite = (p.suite || Promise.resolve()).catch(() => { }).then(() => x).then(y => recoitImage(p, a, y)); d = await x; } else return; }
  if (p.codec === 'pgs') { if (!(p.zip && p.zip.a === 0)) recoitImage(p, a, d.slice()); return p.suite; }
  let s = mot(d).replace(/\r\n?/g, '\n'), x; if (p.codec === 'webm') s = s.split('\n').slice(2).join('\n');
  if (p.codec === 'ass') { const T = s.split(','); x = texteAss(T.slice(8).join(','), p.hauts && p.hauts.has((T[2] || '').trim())); } else x = texteSrt(s);
  if (x) range(p.L, { a, z: a + (dur > 0 ? dur : 4), ...x });
}
/* 🖼️ un sous-titre en image (PGS) : une palette, des dessins compressés, et où les poser. « f » : le disque dit lui-même que c'est un passage en langue étrangère */
export function recoitImage(p, a, d) {
  const n = (i, k) => nombre(d, i, k), L = p.L; p.pal ||= new Map(); p.obs ||= new Map(); let c = null;
  for (let i = 0; i + 3 <= d.length;) {
    const t = d[i], l = n(i + 1, 2), q = i + 3; i = q + l; if (i > d.length) break;
    if (t === 0x16) { if (d[q + 7] & 0x80) { p.pal = new Map(); p.obs = new Map(); } c = { W: n(q, 2), H: n(q + 2, 2), pal: d[q + 9], O: [] }; for (let k = 0, o = q + 11; k < d[q + 10] && o + 8 <= i; k++) { const F = d[o + 3]; c.O.push({ id: n(o, 2), f: !!(F & 0x40), x: n(o + 4, 2), y: n(o + 6, 2) }); o += F & 0x80 ? 16 : 8; } }
    else if (t === 0x14) { const P = new Map(p.pal.get(d[q])); for (let k = q + 2; k + 5 <= i; k += 5) P.set(d[k], [d[k + 1], d[k + 2], d[k + 3], d[k + 4]]); p.pal.set(d[q], P); }
    else if (t === 0x15) { const id = n(q, 2), s = d[q + 3]; if (s & 0x80) p.obs.set(id, { w: n(q + 7, 2), h: n(q + 9, 2), D: [d.slice(q + 11, i)] }); else if (p.obs.get(id)) p.obs.get(id).D.push(d.slice(q + 4, i)); }
  }
  if (!c) return; let k = L.length; while (k && L[k - 1].a > a + .01) k--; const v = L[k - 1];   /* chaque image dure jusqu'à la suivante, ou jusqu'à « plus rien » */
  if (v && v.a < a - .01 && v.z > a) v.z = a; if (!c.O.length || (v && Math.abs(v.a - a) <= .01)) return;
  c.O = c.O.map(o => ({ ...o, o: p.obs.get(o.id) })).filter(o => o.o && o.o.w && o.o.h); c.pal = p.pal.get(c.pal); if (!c.O.length || !c.pal) return;
  L.splice(k, 0, { a, z: Math.min(a + 12, L[k] ? L[k].a : 1e9), h: '', f: c.O.some(o => o.f), im: c, haut: Math.max(...c.O.map(o => o.y + o.o.h)) < c.H * .45 });
  if (L.length > 260) { const e = k > 130 ? L.shift() : L.pop(); if (e.u) URL.revokeObjectURL(e.u); }
}
/* le dessin, en couleurs. seuls : seulement ce qui est marqué « langue étrangère » */
export function dessinImage(c, seuls) {
  const O = c.O.filter(o => !seuls || o.f); if (!O.length) return null; const x0 = Math.min(...O.map(o => o.x)), y0 = Math.min(...O.map(o => o.y)), w = Math.max(...O.map(o => o.x + o.o.w)) - x0, h = Math.max(...O.map(o => o.y + o.o.h)) - y0; if (!(w > 0 && h > 0 && w * h < 9e6)) return null;
  const px = new Uint8ClampedArray(w * h * 4), T = new Uint32Array(256), t8 = new Uint8Array(T.buffer), b = v => Math.max(0, Math.min(255, Math.round(v)));
  c.pal.forEach(([Y, r, u, A], k) => { const y = 1.164 * (Y - 16); t8[k * 4] = b(y + 1.793 * (r - 128)); t8[k * 4 + 1] = b(y - .213 * (u - 128) - .533 * (r - 128)); t8[k * 4 + 2] = b(y + 2.112 * (u - 128)); t8[k * 4 + 3] = A; });
  const X = new Uint32Array(px.buffer);
  for (const o of O) {
    let n = 0; for (const s of o.o.D) n += s.length; const d = new Uint8Array(n); n = 0; for (const s of o.o.D) { d.set(s, n); n += s.length; } let x = 0, y = 0; const W = o.o.w, dx = o.x - x0, dy = o.y - y0;
    for (let i = 0; i < d.length && y < o.o.h;) { let k = d[i++], l = 1; if (!k) { const f = d[i++]; if (!f) { x = 0; y++; continue; } l = f & 63; if (f & 64) l = l << 8 | d[i++]; k = f & 128 ? d[i++] : 0; } if (k && T[k]) { const de = (y + dy) * w + dx + x; X.fill(T[k], de, de + Math.min(l, W - x)); } x += l; }
  }
  return { px, w, h, p: w / c.W };
}
export async function htmlImage(c, seuls) {
  const r = dessinImage(c.im, seuls); if (!r) return ''; const k = document.createElement('canvas'); k.width = r.w; k.height = r.h; k.getContext('2d').putImageData(new ImageData(r.px, r.w, r.h), 0, 0);
  const b = await new Promise(ok => k.toBlob(ok)); if (c.u) URL.revokeObjectURL(c.u); c.u = URL.createObjectURL(b); return `<img class="im" alt="" src="${c.u}" style="width:calc(var(--rw,100vw)*${r.p.toFixed(4)})">`;
}
/* un fichier de sous-titres : les accents (vieux fichiers compris), puis SRT, VTT, ASS ou MicroDVD */
const VIEUX = { ru: 'windows-1251', uk: 'windows-1251', bg: 'windows-1251', sr: 'windows-1251', el: 'windows-1253', tr: 'windows-1254', he: 'windows-1255', ar: 'windows-1256', fa: 'windows-1256', pl: 'windows-1250', cs: 'windows-1250', sk: 'windows-1250', hu: 'windows-1250', ro: 'windows-1250', hr: 'windows-1250', sl: 'windows-1250', ja: 'shift_jis', ko: 'euc-kr', zh: 'gb18030', th: 'windows-874', vi: 'windows-1258' };
export async function lisTexte(d, langue = 'fr') {
  d = new Uint8Array(d); if (d[0] === 0x1F && d[1] === 0x8B) d = await degonfle(d, 'gzip'); let s;
  if ((d[0] === 0xFF && d[1] === 0xFE) || (d[0] === 0xFE && d[1] === 0xFF)) s = new TextDecoder(d[0] === 0xFF ? 'utf-16le' : 'utf-16be').decode(d);
  else try { s = new TextDecoder('utf-8', { fatal: true }).decode(d); } catch { s = new TextDecoder(VIEUX[String(langue).slice(0, 2)] || 'windows-1252').decode(d); }
  s = s.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); const L = [], met = (a, z, x) => { if (x && z > a && !PUB.test(x.h)) range(L, { a, z, ...x }); }, heure = (h, m, x) => (+h || 0) * 3600 + +m * 60 + parseFloat(x.replace(',', '.'));
  if (/^Dialogue:/m.test(s)) {
    const E = s.slice(Math.max(0, s.search(/^\[Events\]/im))), F = (/^Format:\s*(.*)$/im.exec(E) || [0, 'Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'])[1].split(',').map(x => x.trim().toLowerCase()), H = stylesHaut(s), q = x => { const m = /(\d+):(\d+):(\d+(?:[.,]\d+)?)/.exec(x || ''); return m ? heure(m[1], m[2], m[3]) : NaN; };
    for (const m of E.matchAll(/^Dialogue:\s*(.*)$/gm)) { const T = m[1].split(','), g = n => T[F.indexOf(n)]; met(q(g('start')), q(g('end')), texteAss(T.slice(F.length - 1).join(','), H.has((g('style') || '').trim()))); }
  } else if (/^\{\d+\}\{\d+\}/m.test(s)) {
    let ips = 23.976; for (const m of s.matchAll(/^\{(\d+)\}\{(\d+)\}(.*)$/gm)) { if (+m[1] < 2 && /^\d+([.,]\d+)?$/.test(m[3].trim())) { ips = parseFloat(m[3].replace(',', '.')); continue; } met(m[1] / ips, m[2] / ips, texteSrt(m[3].replace(/\{[^}]*\}/g, '').replace(/\|/g, '\n'))); }
  } else {
    const V = /^\s*WEBVTT/.test(s), T = s.split('\n'), I = []; T.forEach((x, i) => { const m = /(?:(\d+):)?(\d{1,2}):(\d{1,2}[.,]\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{1,2}[.,]\d{1,3})(.*)/.exec(x); if (m) I.push([i, m]); });
    I.forEach(([i, m], k) => {
      let j = k + 1 < I.length ? I[k + 1][0] : T.length, B; if (k + 1 < I.length && T[j - 1].trim() && (!V || !T[j - 2].trim())) j--;   /* le numéro (ou le nom) du texte suivant */
      B = T.slice(i + 1, j); if (V) { const v = B.findIndex(x => !x.trim()); if (v >= 0) B = B.slice(0, v); }
      const x = texteSrt(B.join('\n')), l = /line:(\d+)(%?)/.exec(m[7]); if (x && l && (l[2] ? +l[1] < 40 : +l[1] < 6)) x.haut = true; met(heure(m[1], m[2], m[3]), heure(m[4], m[5], m[6]), x);
    });
  }
  return L;
}
/* l'empreinte d'un film (celle qu'utilisent les sites de sous-titres) : elle retrouve des sous-titres faits pour CE fichier, donc bien calés */
export async function empreinte(f) {
  const A = f && f.acces, n = 65536; if (!A || !(A.taille > 4 * n)) return ''; let h = BigInt(A.taille);
  for (const a of [0, A.taille - n]) {
    let d; if (!f.av) d = await A.lire(a, a + n); else { const v = () => f.av.sondes.find(s => a >= s.a && a + n <= s.a + s.d.length); if (!v()) await f.av.sonde(a, a + n); const s = v(); d = s.d.subarray(a - s.a, a - s.a + n); }
    const V = new DataView(d.buffer, d.byteOffset, n); for (let i = 0; i < n; i += 8) h += V.getBigUint64(i, true);
  }
  return (h & 0xFFFFFFFFFFFFFFFFn).toString(16).padStart(16, '0');
}

export class Fil {
  static peut(video) { try { const T = video._backing.internalTrack, C = T.cuePoints; return C.length > 0 && T.segment.timestampFactor > 0 && C.every(c => c.clusterPosition > 0 && c.time >= 0) && typeof T.demuxer.decodeBlockData === 'function'; } catch { return false; } }
  /* lire(a, b) → les octets ; dispo(a) → combien sont déjà là ; aller(p) : prévient qu'on va lire à partir de p */
  constructor({ lire, dispo, taille, video, son, textes, aller }) {
    const T = video._backing.internalTrack;
    Object.assign(this, { lire, dispo, video, aller, T, S: son._backing.internalTrack, F: T.segment.timestampFactor, C: T.cuePoints, fin: Math.min(taille, T.segment.elementEndPos || taille), de: 0, buf: null, p: 0, tc: 0, n: 0, file: [], garde: null, fini: false, X: new Map((textes || []).map(p => [p.id, p])) });
  }
  async lis(a, n) {
    const b = this.buf; if (b && a >= this.de && a + n <= this.de + b.length) return b.subarray(a - this.de, a - this.de + n);
    const d = await this.lire(a, Math.min(this.fin, a + Math.max(n, Math.min(512 * KO, this.dispo(a)))), () => !this.fini); this.buf = d; this.de = a; return d.subarray(0, n);
  }
  repere(t) { const C = this.C, u = t * this.F + this.T.codecDelay + .5; let k = 0, b = C.length - 1; while (k < b) { const m = (k + b + 1) >> 1; if (C[m].time <= u) k = m; else b = m - 1; } return k; }
  /* le poids du film (octets par seconde) sur les s secondes à partir de t */
  octets(t, s) { const C = this.C, i = this.repere(t), j = Math.min(C.length - 1, Math.max(i + 1, this.repere(t + s))), d = (C[j].time - C[i].time) / this.F; return d > 0 ? Math.max(0, C[j].clusterPosition - C[i].clusterPosition) / d : 0; }

  /* se place sur la dernière image complète avant t, et la rend (suivant() la redonnera) */
  async va(t) {
    for (let k = this.repere(t); ; k--) {
      this.file = []; this.garde = null; this.tc = 0; this.p = this.C[k].clusterPosition; if (this.aller) this.aller(this.p);
      const avant = []; let x; while ((x = await this.suivant()) && !(x.v && x.v.type === 'key')) if (x.s) avant.push(x);
      if (!k && !x) return null;
      if (x && (!k || (x.v.timestamp <= t + .01 && (await this.video.determinePacketType(x.v)) !== 'delta'))) { this.file = [...avant, x, ...this.file]; return x.v; }
    }
  }
  /* le morceau suivant : { v } une image, { s } du son, null à la fin */
  async suivant() {
    while (!this.file.length) {
      if (this.p >= this.fin) { const g = this.garde; if (!g) return null; this.garde = null; this.sonPret(g, null); continue; }
      const h = await this.lis(this.p, Math.min(24, this.fin - this.p)), e = element(h, 0), z = this.p + (e ? e.n : 0);
      if (!e || !CONNUS.has(e.id) || (e.id !== 0x1F43B675 && e.id !== 0x18538067 && (e.t < 0 || z + e.t > this.fin))) { const c = this.C.find(c => c.clusterPosition > this.p); this.p = c ? c.clusterPosition : this.fin; continue; }   /* abîmé : on reprend au repère suivant */
      if (e.id === 0x1F43B675 || e.id === 0x18538067) { this.p = z; continue; }   /* on entre dedans */
      this.p = z + e.t;
      if (e.id === 0xE7) this.tc = nombre(await this.lis(z, e.t), 0, e.t);
      else if (e.id === 0xA3) { const k = vint(h, e.n); if (k && this.mienne(k.v)) { const d = await this.lis(z, e.t); if (d.length === e.t) this.bloc(d, null, 0); } else if (k && this.X.has(k.v)) { const d = await this.lis(z, e.t); if (d.length === e.t) this.texte(d, 0); } }
      else if (e.id === 0xA0) {
        const g = await this.lis(z, Math.min(32, e.t)), a = element(g, 0), k = a && a.id === 0xA1 ? vint(g, a.n) : null; if (k && !this.mienne(k.v) && !this.X.has(k.v)) continue;
        const d = await this.lis(z, e.t); let B = null, cle = true, dur = 0; if (d.length < e.t) continue;
        for (let p = 0, x; p < d.length && (x = element(d, p)) && x.t >= 0; p += x.n + x.t) { const q = p + x.n; if (x.id === 0xA1) B = d.subarray(q, q + x.t); else if (x.id === 0xFB) cle = false; else if (x.id === 0x9B) dur = nombre(d, q, x.t); }
        const m = B && vint(B, 0); if (m && this.mienne(m.v)) this.bloc(B, cle, dur); else if (m && this.X.has(m.v)) this.texte(B, dur);
      }
    }
    return this.file.shift();
  }
  mienne(id) { return id === this.T.id || id === this.S.id; }
  texte(d, dur) { const k = vint(d, 0), q = k.n; recoitTexte(this.X.get(k.v), (this.tc + (((d[q] << 8 | d[q + 1]) << 16) >> 16)) / this.F, dur / this.F, d.subarray(q + 3)).catch(() => { }); }
  paquet(x, cle, ts, dur, X) { return new MB.EncodedPacket(x, cle ? 'key' : 'delta', (ts - X.codecDelay) / this.F, dur / this.F, this.n++, x.length); }
  bloc(d, cle, dur) {
    const k = vint(d, 0), q = k.n, X = k.v === this.T.id ? this.T : this.S, ts = this.tc + (((d[q] << 8 | d[q + 1]) << 16) >> 16), fl = d[q + 2]; let L = [d.subarray(q + 3)];
    if (fl & 6) L = this.separe(L[0], (fl >> 1) & 3); if (!L.length) return;
    if (X.decodingInstructions.length) L = L.map(x => X.demuxer.decodeBlockData(X, x));
    if (cle === null) cle = !!(fl & 128);
    if (X === this.T) { const u = dur || X.defaultDuration || this.F / 24; L.forEach((x, i) => this.file.push({ v: this.paquet(x, cle, ts + i * u, u, X) })); return; }
    const g = this.garde; this.garde = { ts, L, dur }; if (g) this.sonPret(g, ts);   /* la durée d'un son se connaît à l'heure du suivant */
  }
  sonPret(g, apres) {
    const X = this.S, n = g.L.length, normal = g.dur || Math.round(n * (X.defaultDuration || 0)); let d = apres === null ? 0 : apres - g.ts;
    if (!(d > 0) || (normal && d > normal + .06 * this.F)) d = normal || (this.dern || .032 * this.F) * n; else this.dern = d / n;
    const h = k => g.ts + Math.floor(d * k / n); g.L.forEach((x, k) => this.file.push({ s: this.paquet(x, true, h(k), h(k + 1) - h(k), X) }));
  }
  /* plusieurs sons rangés dans un même bloc : 1 = tailles à la suite, 2 = tailles égales, 3 = différences de tailles */
  separe(d, mode) {
    const n = d[0] + 1, T = []; let p = 1;
    if (mode === 2) { const t = Math.floor((d.length - 1) / n); for (let i = 0; i < n; i++) T.push(t); }
    else {
      let s = 0, t = 0;
      for (let i = 0; i < n - 1; i++) {
        if (mode === 1) { t = 0; for (let x = 255; x === 255 && p < d.length;) { x = d[p++]; t += x; } }
        else { const v = vint(d, p); if (!v) return []; p += v.n; t = i ? t + v.v - (2 ** (7 * v.n - 1) - 1) : v.v; }
        T.push(t); s += t;
      }
      T.push(d.length - p - s);
    }
    if (T.some(t => !(t > 0))) return []; return T.map(t => d.subarray(p, p += t));
  }
  ferme() { this.fini = true; this.buf = null; }
}
/* les autres fichiers (MP4…) : la bibliothèque donne l'image et le son, remis ici dans l'ordre des heures */
class Paires {
  constructor(video, son, av) { Object.assign(this, { vs: new MB.EncodedPacketSink(video), as: new MB.EncodedPacketSink(son), av }); }
  async va(t) {
    if (this.av) this.av.saute = true;
    const cle = (await this.vs.getKeyPacket(t, { verifyKeyPackets: true })) || (await this.vs.getFirstPacket()); if (!cle) return null;
    const ps = (await this.as.getPacket(Math.max(0, cle.timestamp))) || (await this.as.getFirstPacket()); if (!ps) throw new Error('son vide');
    this.V = { i: this.vs.packets(cle, undefined, { verifyKeyPackets: true }) }; this.A = { i: this.as.packets(ps) }; return cle;
  }
  async tete(X) { if (!X.x && !X.fin) { const r = await X.i.next(); X.x = r.value; X.fin = !!r.done; } return X.x; }
  async suivant() { const v = await this.tete(this.V), s = await this.tete(this.A); if (v && (!s || v.timestamp <= s.timestamp)) { this.V.x = null; return { v }; } this.A.x = null; return s ? { s } : null; }
  octets() { return 0; }
  ferme() { for (const X of [this.V, this.A]) if (X) X.i.return().catch(() => { }); }
}

/* ---------- 🔊 le son ---------- */
const HZ = 48000, R2 = Math.SQRT1_2, SERRE = 64, TROU = 2400;   /* en échantillons : 1,3 ms et 50 ms */
/* ce que chaque oreille reçoit de chaque voie (ordre du cinéma : gauche, droite, centre, grave, arrières). Les voix des acteurs sont au centre */
const MELANGE = [null, [[1], [1]], [[1, 0], [0, 1]], [[1, 0, R2], [0, 1, R2]], [[1, 0, R2, .5], [0, 1, R2, .5]], [[1, 0, R2, R2, 0], [0, 1, R2, 0, R2]], [[1, 0, R2, 0, R2, 0], [0, 1, R2, 0, 0, R2]], [[1, 0, R2, 0, .5, R2, 0], [0, 1, R2, 0, .5, 0, R2]], [[1, 0, R2, 0, .5, 0, .5, 0], [0, 1, R2, 0, 0, .5, 0, .5]]];
/* Tout son converti devient du stéréo à 48 000 Hz, posé exactement à son heure. La bibliothèque perdait les voix des sons 3.0, 5.0 et 7.1, s'arrêtait quand un film passe
   du 5.1 au stéréo, et gardait 5 secondes de son avant d'en donner. Ici un retard ou un trou devient du silence, et un son qui avance (ou retarde) sur ses propres heures
   est étiré d'un rien : il ne se décale jamais de l'image. */
export class Stereo {
  constructor(t0) { Object.assign(this, { f: t0 * HZ, n: Math.round(t0 * HZ), exact: true, x: new Float32Array(0) }); }   /* f : où on en est ; n : arrondi, ce qui est déjà écrit */
  morceau(data) { const timestamp = this.n / HZ; this.n += data.length / 2; return { timestamp, data, format: 'f32', numberOfChannels: 2, sampleRate: HZ }; }
  silence(k) { const L = []; for (k = Math.round(k); k > 0; k -= HZ) L.push(this.morceau(new Float32Array(Math.min(k, HZ) * 2))); this.f = this.n; this.exact = true; return L; }
  /* le film avance sans son : du silence jusqu'à t, sinon l'image attendrait */
  comble(t) { return this.silence(t * HZ - this.n); }
  pose(s) {
    const c = s.numberOfChannels, n = s.numberOfFrames, [G, D] = MELANGE[Math.min(c, 8)], e = s.timestamp * HZ - this.f; let L = [], long = n * HZ / s.sampleRate, saute = 0;
    if (e > (this.exact ? .5 : TROU)) L = this.silence(e);
    else if (e < (this.exact ? -.5 : -TROU)) saute = Math.round(-e);
    else if (Math.abs(e) > SERRE) long += Math.max(-.05 * long, Math.min(.05 * long, (e - Math.sign(e) * SERRE) / 4));
    if (saute >= long) { this.exact = true; return L; }   /* déjà entendu */
    this.exact = false; this.f += long - saute;
    const m = Math.round(this.f) - this.n, tout = m + saute, pas = tout === Math.round(long) && long === n ? 1 : n / tout, x = this.x.length < n * c ? this.x = new Float32Array(n * c) : this.x, y = new Float32Array(m * 2);
    s.copyTo(x.subarray(0, n * c), { planeIndex: 0, format: 'f32' });
    for (let o = 0; o < 2; o++) {
      const g = o ? D : G, lit = i => { let v = 0; for (let k = 0; k < g.length; k++) if (g[k]) v += g[k] * x[i * c + k]; return v; };
      for (let j = saute, q = o; j < tout; j++, q += 2) {
        let v; if (pas === 1) v = lit(j); else { const p = j * pas, i = Math.min(n - 1, p | 0); v = lit(i); if (i + 1 < n) v += (p - i) * (lit(i + 1) - v); }
        if (c > 2) { const a = Math.abs(v); if (a > .8) v = Math.sign(v) * (.8 + .2 * Math.tanh((a - .8) / .2)); }   /* plusieurs voies fortes ensemble : arrondi au lieu de grésiller */
        y[q] = v;
      }
    }
    L.push(this.morceau(y)); return L;
  }
}
/* Un son recopié tel quel est joué d'affilée par le navigateur, sans regarder ses heures : en retard au départ, troué ou qui dérive, il se décale de l'image pour tout le reste du film.
   Rend vrai dès que ça arrive (il faut alors le convertir). hz : sa fréquence */
const TAILLES = [120, 240, 480, 512, 576, 960, 1024, 1152, 1536, 1920, 2048, 2304, 2880, 4096, 4608, 8192];
export class Heures {
  constructor(t0, hz) { Object.assign(this, { t0, hz, a: null, k: 0, fin: t0 }); }
  mal(s) {
    const t = s.timestamp, trou = t - this.fin; this.fin = t + s.duration; if (this.a === null) { this.a = t; return trou > .25; }
    this.k++; if (trou > .1) return true; if (this.k < 40) return false;
    const moy = (t - this.a) / this.k * this.hz, n = TAILLES.reduce((a, b) => Math.abs(b - moy) < Math.abs(a - moy) ? b : a); return Math.abs(moy / n - 1) < .06 && Math.abs(t - this.a - this.k * n / this.hz) > .045;
  }
}
/* 🍎 du son sans l'outil du navigateur (24/12/2026). Pour convertir, il faut que le navigateur sache aussi REfabriquer du son : Safari ne sait le faire que depuis sa version 26. Avant, tous les films en Dolby ou DTS échouaient, donc presque toutes les versions françaises :
   « aucune de tes sources ne répond », alors qu'elles répondaient très bien. Ici le son est rangé en FLAC, sans perte, par la page elle-même (moins d'un centième du temps) */
const CRC8 = new Uint8Array(256), CRC16 = new Uint16Array(256);
for (let i = 0; i < 256; i++) { let a = i, b = i << 8; for (let k = 0; k < 8; k++) { a = a & 128 ? a << 1 ^ 7 : a << 1; b = b & 32768 ? b << 1 ^ 0x8005 : b << 1; } CRC8[i] = a; CRC16[i] = b; }
const LOT = 4096;
export function flacEntete(hz, voies) {
  const d = new Uint8Array(42), u = new DataView(d.buffer); d.set([0x66, 0x4C, 0x61, 0x43, 0x80, 0, 0, 34]); u.setUint16(8, LOT); u.setUint16(10, LOT);
  u.setUint32(18, (hz << 12 | (voies - 1) << 9 | 15 << 4) >>> 0); return d;
}
/* un lot de sons (un Int32Array de n valeurs sur 16 bits par voie) → un morceau FLAC */
export function flacLot(X, n, num) {
  let B = new Uint8Array(X.length * n * 2 + 64), p = 0, acc = 0, nb = 0;
  const met = (v, k) => { while (k > 0) { const q = Math.min(k, 8 - nb); acc = acc << q | v >>> k - q & (1 << q) - 1; nb += q; k -= q; if (nb === 8) { B[p++] = acc; acc = nb = 0; } } };
  met(0xFFF8, 16); met(n === LOT ? 12 : 7, 4); met(0, 4); met(X.length - 1, 4); met(4, 3); met(0, 1);
  if (num < 128) met(num, 8); else { let k = num < 2048 ? 2 : num < 65536 ? 3 : num < 2097152 ? 4 : 5; met((0xFF00 >> k & 0xFF) | num >>> 6 * (k - 1), 8); while (--k > 0) met(128 | num >>> 6 * (k - 1) & 63, 8); }
  if (n !== LOT) met(n - 1, 16);
  let c = 0; for (let i = 0; i < p; i++) c = CRC8[c ^ B[i]]; met(c, 8);
  const R = new Int32Array(n);
  for (const x of X) {
    /* chaque valeur devinée d'après les deux d'avant : il ne reste que l'écart, bien plus petit */
    const PA = n >= 256 && !(n & 7) ? 3 : 0, T = n >> PA, K = []; let bits = 6;
    if (n > 2) for (let i = 2; i < n; i++) { const e = x[i] - 2 * x[i - 1] + x[i - 2]; R[i] = e < 0 ? -2 * e - 1 : 2 * e; }
    for (let j = 0; j < 1 << PA; j++) { const a = j ? j * T : 2, z = (j + 1) * T; let s = 0; for (let i = a; i < z; i++) s += R[i]; let k = 0; while (k < 14 && s > (z - a) << k) k++; let b = 0; for (let i = a; i < z; i++) b += (R[i] >>> k) + 1 + k; K.push(k); bits += 4 + b; }
    if (n <= 2 || bits >= n * 16) { met(2, 8); for (let i = 0; i < n; i++) met(x[i] & 0xFFFF, 16); continue; }
    met(10 << 1, 8); met(x[0] & 0xFFFF, 16); met(x[1] & 0xFFFF, 16); met(0, 2); met(PA, 4);
    for (let j = 0; j < 1 << PA; j++) { const k = K[j]; met(k, 4); for (let i = j ? j * T : 2, z = (j + 1) * T; i < z; i++) { let q = R[i] >>> k; while (q > 24) { met(0, 24); q -= 24; } met(1, q + 1); if (k) met(R[i] & (1 << k) - 1, k); } }
  }
  if (nb) met(0, 8 - nb); let g = 0; for (let i = 0; i < p; i++) g = (g << 8 ^ CRC16[g >> 8 ^ B[i]]) & 0xFFFF; met(g, 16); return B.slice(0, p);
}
let flacPose = false;
function poseFlac() {
  if (flacPose) return; flacPose = true;
  MB.registerEncoder(class extends MB.CustomAudioEncoder {
    static supports(codec, c) { return codec === 'flac' && c.numberOfChannels <= 2; }
    init() { this.voies = this.config.numberOfChannels; this.hz = this.config.sampleRate; this.X = Array.from({ length: this.voies }, () => new Int32Array(LOT)); this.n = this.num = 0; this.t = null; this.f = null; }
    encode(s) {
      if (this.t === null) this.t = s.timestamp; const F = s.numberOfFrames, L = this.X.map((_, i) => { const a = new Float32Array(F); s.copyTo(a, { planeIndex: i, format: 'f32-planar' }); return a; });
      for (let i = 0; i < F;) { const m = Math.min(F - i, LOT - this.n); for (let v = 0; v < this.voies; v++) { const a = L[v], x = this.X[v]; for (let j = 0; j < m; j++) { const y = a[i + j] * 32767; x[this.n + j] = y > 32767 ? 32767 : y < -32768 ? -32768 : Math.round(y); } } this.n += m; i += m; if (this.n === LOT) this.sort(); }
    }
    sort() {
      if (!this.n) return; const n = this.n, d = flacLot(this.X.map(x => x.subarray(0, n)), n, this.num);
      this.onPacket(new MB.EncodedPacket(d, 'key', this.t + this.num * LOT / this.hz, n / this.hz), this.num ? undefined : { decoderConfig: { codec: 'flac', numberOfChannels: this.voies, sampleRate: this.hz, description: flacEntete(this.hz, this.voies) } });
      this.num++; this.n = 0;
    }
    flush() { this.sort(); }
    close() { this.X = null; }
  });
}
let decodeurs = {};
function decodeur(codec) {
  if (codec === 'ac3' || codec === 'eac3') return decodeurs.ac3 ||= import('./mediabunny-ac3.min.mjs').then(m => m.registerAc3Decoder());
  if (codec === 'dts') return decodeurs.dts ||= import('./mediabunny-dts.min.mjs').then(m => m.registerDtsDecoder());
  return Promise.resolve();
}
/* le convertisseur Dolby se prépare avant le premier film : une demi-seconde de gagnée au lancement (23/12/2026) */
let chaud = null;
export const prepare = () => chaud ||= decodeur('eac3').then(() => MB.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: HZ, bitrate: 192000 })).catch(() => { chaud = null; });
/* ce que ce navigateur ouvre tout seul : MP4 et WebM partout, MKV seulement dans Chrome et ses cousins */
const lisible = codec => NATIFS[codec] ? !!document.createElement('video').canPlayType(`audio/mp4; codecs="${NATIFS[codec]}"`) : /^pcm/.test(codec || '');

/* ouvre un film (adresse web ou fichier gardé sur l'appareil) et dit ce qu'il contient. delai : temps sans RIEN recevoir avant d'abandonner (une Wi-Fi lente n'est pas une source morte) */
export async function ouvrir(src, delai = 12000) {
  /* « final » : les add-ons renvoient vers le vrai fichier, on garde son adresse au lieu de redemander à chaque morceau ; si elle expire, on repasse par la première */
  let final = null, lu = false, av = null, source;
  const lire = async (u, init) => {
    if (final) { try { const r = await fetch(final, init); if (r.ok || r.status === 416) return r; } catch (e) { if ((init && init.signal && init.signal.aborted) || navigator.onLine === false) throw e; } final = null; }
    const r = await fetch(u, init); if (r.ok && r.redirected) final = r.url; return r;
  };
  const patient = async p => { let fini = false; const q = p.finally(() => { fini = true; }); q.catch(() => { }); return av ? Promise.race([q, (async () => { while (!fini) { await attendre(500); if (!fini && Date.now() - av.dernier > delai) throw new Error('delai'); } return q; })()]) : avecDelai(q, delai); };
  if (typeof src !== 'string') source = new MB.BlobSource(src);
  else {
    av = new Avance(src, lire);
    try { await patient(av.ouvre()); } catch (e) { av.ferme(); if (!e.entier) throw e; av = null; }
    source = av
      ? new MB.StreamSource({ getSize: () => av.taille, read: (a, b) => av.lis(a, b), dispose: () => av.ferme(), maxCacheSize: 24 * MO, prefetchProfile: 'fileSystem', handleUnhandledError: () => { } })
      : new MB.UrlSource(src, { requestInit: { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }, maxCacheSize: 48 * MO, fetchFn: lire, handleUnhandledError: () => { }, getRetryDelay: n => lu ? Math.min(8, .5 * 2 ** n) : navigator.onLine === false && n < 5 ? 1 : null });
  }
  const input = new MB.Input({ source, formats: MB.ALL_FORMATS });
  try {
    return await patient((async () => {
      const video = await input.getPrimaryVideoTrack();
      if (!video) throw new Error('pas de vidéo');
      const pistes = await input.getAudioTracks();
      const audio = [];
      for (const t of pistes) audio.push({ t, codec: await t.codec, langue: (await t.languageCode) || '', nom: (await t.name) || '', ch: await t.numberOfChannels, lisible: lisible(await t.codec) });
      const duree = (await input.getDurationFromMetadata()) || (await input.computeDuration([video]));
      lu = true;
      const acces = av ? { lire: (a, b, utile) => av.lis(a, b, utile), dispo: a => av.suite(a, 512 * KO), taille: av.taille } : typeof src !== 'string' ? { lire: async (a, b) => new Uint8Array(await src.slice(a, b).arrayBuffer()), dispo: () => MO, taille: src.size } : null;
      const fil = !!acces && Fil.peut(video), textes = fil ? await avecDelai(pistesTexte(video, acces), 4000).catch(() => []) : [];
      return { hote: () => { try { return typeof src === 'string' ? new URL(final || src).hostname : ''; } catch { return ''; } }, input, av, acces, fil, textes, video, audio, duree, codecVideo: await video.getCodecParameterString(), largeur: await video.displayWidth, hauteur: await video.displayHeight };
    })());
  } catch (e) { try { input.dispose(); } catch { } if (av) av.ferme(); throw e; }
}
/* juste les langues d'un fichier : on lit son début, puis on raccroche (23/12/2026) */
export async function langues(src, delai = 9000) {
  const input = new MB.Input({ source: new MB.UrlSource(src, { requestInit: { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }, maxCacheSize: 6 * MO, handleUnhandledError: () => { }, getRetryDelay: () => null }), formats: MB.ALL_FORMATS });
  try {
    return await avecDelai((async () => { const audio = []; for (const t of await input.getAudioTracks()) audio.push({ codec: await t.codec, langue: (await t.languageCode) || '', nom: (await t.name) || '', ch: await t.numberOfChannels, lisible: lisible(await t.codec) }); return { audio }; })(), delai);
  } finally { try { input.dispose(); } catch { } }
}
/* ---------- ⏭ les chapitres du fichier (24/12/2026) ----------
   Beaucoup d'épisodes disent eux-mêmes où commence et finit le générique : c'est le plus juste, et rien n'est demandé à personne. Matroska seulement (presque tous les fichiers). */
export function litChapitres(d) {
  const L = [], va = (p, z, c) => {
    while (p < z) {
      const e = element(d, p); if (!e || e.t < 0) return; const a = p + e.n, b = Math.min(z, a + e.t); p = b;
      if (e.id === 0x45B9) va(a, b, null); else if (e.id === 0xB6) { const x = { a: 0, z: 0, n: '' }; L.push(x); va(a, b, x); }
      else if (c && e.id === 0x91) c.a = nombre(d, a, b - a) / 1e9; else if (c && e.id === 0x92) c.z = nombre(d, a, b - a) / 1e9; else if (c && e.id === 0x80) va(a, b, c); else if (c && e.id === 0x85 && !c.n) c.n = new TextDecoder().decode(d.subarray(a, b));
    }
  };
  const e = element(d, 0); if (!e || e.id !== 0x1043A770 || e.t < 0) return L; va(e.n, Math.min(d.length, e.n + e.t), null); return L.sort((x, y) => x.a - y.a);
}
export async function chapitres(f) {
  try {
    const S = f.video._backing.internalTrack.segment, s = S.seekEntries.find(x => x.id === 0x1043A770), A = f.acces; if (!s || !A) return []; const a = S.dataStartPos + s.segmentPosition, z = Math.min(A.taille, a + 65536); if (!(z > a + 8)) return [];
    let d; if (!f.av) d = await A.lire(a, z); else { const v = () => f.av.sondes.find(q => a >= q.a && z <= q.a + q.d.length); if (!v()) await f.av.sonde(a, z); const q = v(); d = q.d.subarray(a - q.a, z - q.a); } return litChapitres(d);
  } catch { return []; }
}
/* ---------- 🎬 le générique et les scènes qui le suivent (23/12/2026) ----------
   Rien à télécharger : l'index du film dit déjà à quelle seconde tombe chaque réplique (de chaque piste de sous-titres) et ce que pèse l'image. Un générique, c'est un long moment sans réplique où l'image ne pèse presque rien ; une scène, ce sont des répliques qui reviennent après. */
export function reperes(f) {
  try {
    const T = f.video._backing.internalTrack, G = T.segment, F = G.timestampFactor, son = new Set(f.audio.map(a => { try { return a.t._backing.internalTrack.id; } catch { return -1; } })), P = new Map(), C = T.cuePoints; if (!(F > 0) || !C.length) return null;
    for (const c of G.cuePoints) if (c.trackId !== T.id && !son.has(c.trackId)) { let L = P.get(c.trackId); if (!L) P.set(c.trackId, L = []); L.push(c.time / F); }
    const images = C.map(c => [c.time / F, c.clusterPosition]).sort((a, b) => a[0] - b[0]), der = images[images.length - 1], fin = G.elementEndPos || (f.acces && f.acces.taille) || 0; if (fin > der[1] && f.duree > der[0]) images.push([f.duree, fin]);
    return { D: f.duree, pistes: [...P.values()].map(L => L.sort((a, b) => a - b)), images };
  } catch { return null; }
}
/* pendant / apres : ce que dit TMDB (scène pendant, après le générique) ; base : le début du générique s'il est connu. Rend gen (début du générique), sur (on peut s'y fier), sc (les scènes, dans l'ordre) */
export function scenes({ D, pistes = [], images = [], pendant = false, apres = false, base = 0 }) {
  const R = { gen: 0, sur: false, sc: [] }; if (!(D > 60)) return R;
  const N = Math.ceil(D / 2), W = new Float64Array(N), I = images.length > 20 ? images : null;
  if (I) for (let i = 0, k = 0; i < N; i++) { const t = i * 2 + 1; while (k < I.length - 2 && I[k + 1][0] <= t) k++; const d = I[k + 1][0] - I[k][0]; W[i] = d > 0 ? Math.max(0, (I[k + 1][1] - I[k][1]) / d) : 0; }
  const rang = (L, p) => { const T = [...L].sort((a, b) => a - b); return T[Math.floor((T.length - 1) * p)]; }, bas = Math.min(rang(W, .04), rang(W.slice(-300), .12)) /* le générique : au moins un huitième des dix dernières minutes */, seuil = bas + .35 * (rang(W, .5) - bas), leger = i => !!I && W[i] < seuil, pas = t => Math.max(0, Math.min(N - 1, Math.floor(t / 2)));
  const calme = (a, z) => { if (!I) return .5; const i = pas(a), j = Math.max(i + 1, pas(z)); let n = 0; for (let k = i; k < j; k++) n += leger(k); return n / (j - i); };
  const Q = D - Math.min(1800, D * .3), max = Math.max(0, ...pistes.map(p => p.length)), P = pistes.filter(p => p.length > 3 && p.length >= max * .6), U = P.flatMap((p, i) => p.filter(t => t >= Q && t < D).map(t => [t, i])).sort((a, b) => a[0] - b[0]);
  let G = []; for (const [t, i] of U) { const g = G[G.length - 1]; if (!g || t - g.z > 40) G.push({ a: t, z: t, n: 1, p: new Set([i]) }); else { g.z = t; g.n++; g.p.add(i); } }
  G = G.filter((g, k) => !k || (g.p.size >= P.length / 2 && g.n / g.p.size >= 2));   /* une ligne seule (« Sous-titres : … ») n'est pas une scène */
  if (base > D * .6 && base < D && !G.some(g => g.a < base - 10 && g.z > base + 45)) { R.gen = base; R.sur = true; }
  else {
    let b = null; const V = G.map((g, k) => { const z = k + 1 < G.length ? G[k + 1].a : D, L = z - g.z, c = calme(g.z + 2, z - 2); return { k, a: g.z, z, L, c, s: L * (.2 + c) }; }); for (const v of V) if (v.L >= 45 && (!b || v.s > b.s)) b = v;
    /* une scène courte, et déjà un générique juste avant elle : c'est celui-là, le début */
    for (let k = b ? b.k - 1 : -1, x = 0; k >= 0; k--) { const v = V[k], n = x + G[k + 1].z - G[k + 1].a; if (n > 260) break; if (v.L >= 60 && (pendant || (v.c >= .6 && v.L >= 75))) { b = { ...v, c: Math.max(v.c, b.c), L: Math.max(v.L, b.L) }; x = 0; } else if (v.L >= 60) break; else x = n; }
    if (b) { let t = b.a + 3; for (let i = pas(b.a) + 1; i < pas(b.z) - 8; i++) if (calme(i * 2, i * 2 + 12) >= .8) { t = Math.max(t, i * 2); break; } R.gen = t; R.sur = b.c >= .6 && b.L >= 75 || (pendant || apres) && b.c >= .3; }
    else if (!G.length && I) { let s = 0, m = 0, x = 0; for (let i = N - 1; i >= pas(D * .75); i--) { s += leger(i) ? .4 : -.6; if (s > m) { m = s; x = i; } } if (x && D - x * 2 >= 45) { R.gen = x * 2; R.sur = pendant || apres; } }
  }
  if (!R.gen) return R;
  /* les répliques qui reviennent après le début du générique ; une chanson traduite sur le défilé des noms n'en est pas une */
  const S = []; for (const g of G) if (g.a > R.gen + 8 && !(I && calme(g.a - 2, g.z + 2) >= .6)) { const p = S[S.length - 1]; if (p && g.a - p.z < 100 && I && calme(p.z, g.a) < .35) p.z = g.z; else S.push({ a: g.a, z: g.z }); }
  /* une scène sans un mot : une image qui repèse lourd, tard dans le générique (seulement si TMDB dit qu'il y en a une) */
  if (I && (apres && !S.some(s => s.a > R.gen + (D - R.gen) * .5) || pendant && !S.length)) {
    const de = (S.length ? S[S.length - 1].z : R.gen) + 60; let r = null, x = null, trou = 0;
    for (let i = pas(de); i < N; i++) { if (!leger(i)) { if (!x) x = { a: i, z: i }; x.z = i; trou = 0; } else if (x && ++trou > 2) { if (x.z - x.a >= 5) r = x; x = null; trou = 0; } } if (x && x.z - x.a >= 5) r = x;
    if (r) S.push({ a: r.a * 2, z: r.z * 2 + 2, muet: true });
  }
  for (const s of S) {
    let a = s.muet ? s.a : s.a - 12, z = s.muet ? s.z : s.z + 8;
    if (I && !s.muet) { for (let i = pas(s.a) - 1, n = 0; i > 0 && i * 2 > s.a - 75 && i * 2 > R.gen; i--) if (leger(i)) { if (++n === 2) { a = i * 2 + 4; break; } } else n = 0; for (let i = pas(s.z) + 1, n = 0; i < N && i * 2 < s.z + 90; i++) if (leger(i)) { if (++n === 3) { z = i * 2 - 4; break; } } else n = 0; }
    if (I) { let c = 0; for (const [t] of I) if (t <= a + 1) c = t; if (a - c < 12) a = c; }   /* pile sur une image entière : le saut est immédiat */
    a = Math.max(R.gen + 4, a); z = Math.min(D, Math.max(z, a + 4)); const p = R.sc[R.sc.length - 1]; if (!p || a > p.z + 5) R.sc.push({ a, z }); else p.z = Math.max(p.z, z);
  }
  return R;
}
export function fermer(f) { if (!f) return; try { f.input.dispose(); } catch { } if (f.av) f.av.ferme(); }

/* la piste à écouter : celle choisie, sinon ta langue (jamais l'audiodescription, ni un son qu'on ne sait pas convertir comme le TrueHD) */
export const estFr = a => /^fr/.test(a.langue) || (!/^(?!und)[a-z]{2,3}/.test(a.langue) && /\b(vf[fqi2]?|french|fran[cç]ais)\b/i.test(a.nom));
const peut = a => a.lisible || /^(ac3|eac3|dts)$/.test(a.codec || '');
export function choisirPiste(f, voulue, pref = 'fr') {
  if (voulue != null && f.audio[voulue]) return voulue;
  const L = f.audio.filter(a => peut(a) && !/descri|\bAD\b|comment/i.test(a.nom)), qc = a => /vfq|qu[ée]b|canad/i.test(a.nom);
  const meme = /^(fr|vo)$/.test(pref) ? [] : L.filter(a => a.langue === pref), mieux = meme.length ? meme : L.filter(a => estFr(a) === (pref === 'fr')).sort((a, b) => qc(a) - qc(b));
  return Math.max(0, f.audio.indexOf(mieux[0] || L[0] || f.audio[0]));
}
/* 🍎 des étiquettes vraies (23/12/2026). Pour partir vite, le film est coupé en petits morceaux d'une demi-seconde, et l'outil qui les fabrique ne sait couper que sur une image « complète » : on lui en déclarait des fausses.
   Chrome regarde l'image et corrige tout seul ; Safari (Mac, iPhone, iPad) croit l'étiquette, démarre dessus sans l'image d'avant, et tout devient pâle et pixelisé, ou le film ne se lance pas.
   Ici, une fois le morceau fabriqué, on remet la vérité : note() dans l'ordre des images données, corrige() sur ce qui sort. La piste image est toujours la première (id) */
export class Etiquettes {
  constructor(id = 1) { this.id = id; this.L = []; this.saut = 0; this.mal = 0; }
  note(faux) { this.L.push(faux ? 1 : 0); }
  corrige(d) {
    const u = new DataView(d.buffer, d.byteOffset, d.byteLength), NON = 0x01010000, boites = (a, z, f) => { let p = a; while (p + 8 <= z) { let n = u.getUint32(p), h = 8; if (n === 1 && p + 16 <= z) { n = Number(u.getBigUint64(p + 8)); h = 16; } if (n < h) return p; f(u.getUint32(p + 4), p + h, Math.min(z, p + n), p); p += n; } return p; };
    if (this.saut >= d.byteLength) { this.saut -= d.byteLength; return d; }
    const fin = boites(this.saut, d.byteLength, (T, a, z) => {
      if (T !== 0x6D6F6F66) return;   /* moof */
      boites(a, z, (T2, a2, z2) => {
        if (T2 !== 0x74726166) return; let tf = -1;   /* traf */
        boites(a2, z2, (T3, p) => {
          if (T3 === 0x74666864) { if (u.getUint32(p + 4) === this.id) tf = p; return; }   /* tfhd */
          if (T3 !== 0x7472756E || tf < 0) return;   /* trun */
          const g = u.getUint32(p) & 0xFFFFFF, n = u.getUint32(p + 4), F = this.L.splice(0, n); if (F.length < n) this.mal++; if (!F.some(x => x)) return;
          let q = p + 8 + (g & 1 ? 4 : 0); if (g & 4) { if (F[0]) u.setUint32(q, NON); q += 4; }
          if (g & 1024) { const avant = (g & 256 ? 4 : 0) + (g & 512 ? 4 : 0), pas = avant + 4 + (g & 2048 ? 4 : 0); F.forEach((x, i) => { if (x) u.setUint32(q + i * pas + avant, NON); }); }
          else if (!(g & 4)) { const h = u.getUint32(tf) & 0xFFFFFF; if (h & 32) u.setUint32(tf + 8 + (h & 1 ? 8 : 0) + (h & 2 ? 4 : 0) + (h & 8 ? 4 : 0) + (h & 16 ? 4 : 0), NON); }
        });
      });
    });
    this.saut = Math.max(0, fin - d.byteLength); return d;
  }
}

/* branche le film sur le <video>. L'image est recopiée ; le son aussi si le navigateur le connaît, sinon il est converti.
   Renvoie { fin(), etat() } */
/* vite : la vitesse de la connexion déjà connue, en attendant de la mesurer sur ce film */
let sansDolby = false;   /* le Dolby donné tel quel a raté une fois sur cet appareil : ensuite il est converti */
export async function brancher(el, f, { piste = 0, depart = 0, vite = 0, exact = 0, erreur = () => { } } = {}) {
  if (!MS) throw new Error('navigateur trop ancien');
  const av = f.av, permis = son => MS.isTypeSupported(`video/mp4; codecs="${f.codecVideo}${son ? ', ' + son : ''}"`); let a = f.audio[piste], telQuel = false, change = false, dl = 0;
  const dolby = async b => { if (!APPLE || sansDolby || !/^e?ac3$/.test(b.codec)) return null; const c = b.codec === 'ac3' ? 'ac-3' : 'ec-3'; return permis(c) ? { sortie: b.codec, cSon: c, copie: true, direct: true, hzS: (await b.t.sampleRate) || HZ } : null; };
  if (!a) throw new Error('pas de son dans ce fichier');
  /* comment jouer cette piste : recopiée si le navigateur la connaît, sinon convertie */
  const enConvertissant = async b => {
    await decodeur(b.codec);
    if (!(await b.t.canDecode())) throw new Error('son non pris en charge : ' + b.codec);
    let c = await MB.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: HZ, bitrate: 192000 });
    if (!c) { const x = ['flac', 'fLaC'].find(permis); if (!permis('')) throw new Error('image non prise en charge : ' + f.codecVideo); if (!x) throw new Error('ce navigateur ne sait pas convertir le son'); poseFlac(); return { sortie: 'flac', cSon: x, copie: false, hzS: HZ }; }
    if (!permis(NATIFS[c])) throw new Error('image non prise en charge : ' + f.codecVideo);
    return { sortie: c, cSon: NATIFS[c], copie: false, hzS: HZ };
  };
  const regle = async b => {
    if (NATIFS[b.codec] && b.codec !== 'vorbis') { const c = (await b.t.getCodecParameterString().catch(() => '')).replace(/^opus$/, 'Opus'); if (c && permis(c)) return { sortie: b.codec, cSon: c, copie: true, hzS: (await b.t.sampleRate) || HZ }; }
    return (await dolby(b)) || enConvertissant(b);   /* 🍎 Dolby : les appareils Apple le lisent eux-mêmes, en 5.1, sans aucun calcul */
  };
  let { sortie, cSon, copie, hzS } = await regle(a), t00 = Date.now();
  const convertit = async () => { ({ sortie, cSon, copie } = await enConvertissant(a)); };

  const ms = new MS(), url = URL.createObjectURL(ms), codecV = await f.video.codec;
  let vivant = true, tour = 0, sb = null, courant = null, suite = null, vuT = depart, chaine = Promise.resolve(), debit = av && f.duree ? av.taille / f.duree : 1e6, sk = 0;
  let coupe = /^(avc|hevc)$/.test(codecV), porte = false, hate = false, retenu = [], poids = 0, palier = 0, arrets = [], vuV = 0, cible = depart, enCours = false, bout = false, cles = [];
  if (window.ManagedMediaSource) el.disableRemotePlayback = true;
  el.src = url;
  await avecDelai(new Promise(ok => ms.addEventListener('sourceopen', ok, { once: true })), 8000);
  ms.duration = f.duree;
  try { sb = ms.addSourceBuffer(`video/mp4; codecs="${f.codecVideo}, ${cSon}"`); }
  catch (e) { if (!/^e?ac3$/.test(sortie)) throw e; sansDolby = true; await convertit(); hzS = HZ; sb = ms.addSourceBuffer(`video/mp4; codecs="${f.codecVideo}, ${cSon}"`); }
  if (av) { av.marge = 8 * debit; if (f.fil) { av.besoin = debit; av.depart = true; } av.large(); if (!MOBILE) av.base = () => suite && suite.C ? suite.C[suite.repere(el.currentTime)].clusterPosition : Infinity; }
  const pret = () => sb.updating ? new Promise(ok => sb.addEventListener('updateend', ok, { once: true })) : Promise.resolve();
  const avance = () => { const b = el.buffered, t = el.currentTime; for (let i = 0; i < b.length; i++) if (b.start(i) <= t + .3 && b.end(i) > t) return b.end(i) - t; return 0; };
  const libere = async garde => { await pret(); const b = sb.buffered; let z = el.currentTime - garde; if (garde > 4) { const k = cles.filter(x => x <= z).pop(); if (k === undefined || !b.length || b.start(0) > k - Math.max(1, Math.min(8, 10e6 / debit))) return; z = k; } if (b.length && b.start(0) < z - 1) { sb.remove(0, z); await pret(); } };
  async function ajoute(data, n) {
    for (; ;) {
      if (!vivant || n !== tour) return;
      await pret();
      if (!vivant || n !== tour) return;
      try { sb.appendBuffer(data); await pret(); return; }
      catch (e) { if (e.name !== 'QuotaExceededError') throw e; await libere(4); await attendre(500); }
    }
  }
  /* 🚪 la porte : au départ, après un saut ou une panne d'avance, le film ne repart qu'avec de quoi tenir (au lieu de repartir et de se recouper tout de suite).
     Plus la connexion est juste par rapport à ce que pèse la minute qui vient, plus on en prend ; et davantage à chaque arrêt */
  const local = t => (suite && suite.octets(t, 60)) || debit;
  const seuil = () => { const v = av ? av.vite() || vite : 0, d = local(Math.max(el.currentTime, cible)), r = v ? v / (d * 1.05 * (el.playbackRate || 1)) : 1.5; return !av ? .4 : hate ? 1 : !palier && av.devant() > 8 * d ? .3 : Math.min(Math.max(r >= 3 ? .45 : r >= 2 ? .9 : r >= 1.4 ? 1.4 : r >= 1.2 ? 2.4 : r >= 1.05 ? 4.5 : 14, r >= 2.5 ? Math.min(palier, 1.4) : palier), 70e6 / d); };
  const devant = () => Math.min(vuV, sorti) - Math.max(el.currentTime, cible);
  const ouvre = n => { if (!porte) return; porte = hate = false; if (av) av.depart = false; const L = retenu; retenu = []; poids = 0; for (const d of L) chaine = chaine.then(() => ajoute(d, n)); chaine.catch(() => { }); };
  const envoie = (d, n) => { if (porte) { retenu.push(d); poids += d.byteLength; return; } return chaine = chaine.then(() => ajoute(d, n)); };

  /* lit le film à partir de t et l'envoie au lecteur, avec assez d'avance pour encaisser une Wi-Fi faible. loin : le film n'était pas par là */
  /* doux : le film tourne déjà et rien ne doit se voir ; on reprend à une image complète déjà donnée au lecteur (t est alors calculé ici). 1 = la dernière donnée ; 2 = celle d'avant l'endroit regardé : le nouveau son s'entend tout de suite */
  async function pompe(t, loin, doux) {
    const n = ++tour, ok = () => vivant && n === tour, ferme = () => { cible = t; porte = true; parti = false; retenu = []; poids = 0; vuV = 0; };
    enCours = true; bout = false; if (!doux) ferme();
    if (courant) { const c = courant; courant = null; c.cancel().catch(() => { }); }
    if (suite) suite.ferme(); if (reveil) reveil();
    await chaine.catch(() => { }); chaine = Promise.resolve();
    if (!ok()) return;
    await pret(); if (!ok()) return; if (ms.readyState === 'open') sb.abort();
    if (doux) { const c = el.currentTime, k = cles.filter(doux === 2 ? x => x <= c + .02 && x > c - 30 : x => x > c + .5 && x < c + avance() - .05).pop(); if (k === undefined || porte || avance() < .1) { doux = false; t = c; ferme(); } else vuV = t = k; }
    cles = cles.filter(x => doux && x < t); if (!doux && sb.buffered.length) { sb.remove(0, Infinity); await pret(); if (!ok()) return; }
    if (change) { change = false; if (sb.changeType) sb.changeType(`video/mp4; codecs="${f.codecVideo}, ${cSon}"`); }
    let depuis = 0, recul = !doux && t > 1 ? 2 : 0; const L = suite = f.fil ? new Fil({ ...f.acces, video: f.video, son: a.t, textes: f.textes, aller: p => { depuis = p; if (!av || av.vient(p)) return; const s = av.suite(p); if (s ? p <= av.pos && p + s >= av.pos : p >= av.pos && p - av.pos < .12 * (av.vite() || vite || 2 * MO)) return; av.va(p); } }) : new Paires(f.video, a.t, av);
    const cle = await L.va(t); if (!ok()) return;
    if (!cle) throw new Error('film vide');
    const t0 = Math.max(0, cle.timestamp);
    /* pas encore reçu : on repart de l'image complète juste avant (quelques secondes plus tôt) au lieu d'attendre tout ce qui la sépare de l'endroit demandé */
    if ((loin || t < vuT || t0 > vuT + 2) && !doux && av && f.fil && t - t0 > .15) { const v = av.vite() || vite, manqueO = (t - t0) * local(t0) - av.suite(depuis); if (manqueO > (v ? .25 * v : MO)) { cible = t0 + .03; el.currentTime = cible; } }
    const coupes = [], etiq = new Etiquettes(); let ouvrir = false; if (!doux || porte) sorti = 0; else sorti = Infinity;
    const sv = new MB.EncodedVideoPacketSource(codecV);
    const sa = copie ? new MB.EncodedAudioPacketSource(a.codec) : new MB.AudioSampleSource({ codec: sortie, bitrate: 192000 });
    const out = new MB.Output({
      format: new MB.Mp4OutputFormat({ fastStart: 'fragmented', minimumFragmentDuration: .5, onMoof: (_, __, h) => { if (n !== tour) return; const k = coupes.find(x => x > h + .02); sorti = k === undefined ? h : k; while (coupes.length && coupes[0] < h) coupes.shift(); ouvrir = true; } }),
      target: new MB.StreamTarget(new WritableStream({ write(c) { const x = envoie(etiq.corrige(c.data), n); if (ouvrir && porte && n === tour && devant() >= seuil()) ouvre(n); ouvrir = false; return x; } }))
    });
    out.addVideoTrack(sv); out.addAudioTrack(sa);
    await out.start(); if (!ok()) { out.cancel().catch(() => { }); return; } courant = out;
    const metaV = { decoderConfig: await f.video.getDecoderConfig() }, metaS = copie ? { decoderConfig: await a.t.getDecoderConfig() } : undefined;
    let fait = 0, tete = coupe, premier = true, premierS = true, haut = -1, coupeA = t0, finS = null, echec = null;
    /* du son en trop dans le fichier (il avance plus vite que ses propres heures) : on saute le morceau, sinon il prendrait du retard sur l'image */
    const garder = s => { if (s.timestamp < 0 || (finS !== null && s.timestamp < finS - .02)) return false; finS = Math.max(s.timestamp, finS === null || s.timestamp > finS + .0013 ? 0 : finS) + s.duration; return true; };

    const heures = new Heures(t0, hzS), S = new Stereo(t0), pose = async L => { for (const m of L) { const s = new MB.AudioSample(m); try { await sa.add(s); } finally { s.close(); } } };
    /* le son recopié ne tient pas ses heures : on passe à la conversion, sans rien couper si le film tourne déjà. Faux : impossible, on le garde tel quel */
    const bascule = async () => { try { await convertit(); } catch { telQuel = true; return false; } if (!ok()) return true; change = true; if (porte) lance(Math.max(el.currentTime, cible)); else lance(0, false, true); return true; };

    /* le son à convertir attend son tour dans cette file ; il est décodé et recodé à côté, sans retenir l'image */
    const file = []; let faim = signal(), place = signal(), plus = false, tacheSon = null, vuS = t0;
    const sonne = () => { const b = faim; faim = signal(); b.ok(); const c = place; place = signal(); c.ok(); }; reveil = sonne;
    if (!copie) {
      /* Le décodeur rend les sons mis bout à bout, sans tenir compte des trous ni des heures du film. Alors : une « série » s'arrête à chaque trou (le décodeur repart à neuf derrière),
         et chaque son décodé reprend l'heure du morceau dont il vient. T : heures des morceaux donnés dans cette série ; D : ceux dont rien n'est encore sorti.
         Dolby et DTS (num) : le morceau part avec son numéro à la place de l'heure, ce qui en sort le porte aussi. Les autres sons, Chrome les rend dans l'ordre, un par morceau : on les compte */
      const as = new MB.AudioSampleSink(a.t), num = /^(ac3|eac3|dts)$/.test(a.codec); let T = [], D = [], avant = null;
      const attend = async () => { while (!file.length && !plus && ok()) await faim.p; return (ok() && file[0]) || null; }, porteNum = (x, i) => num ? x.clone({ timestamp: i }) : x, tete = async () => { const x = await attend(); return x && porteNum(x, 0); };
      const suivant = async () => {
        const x = await attend(), va = x && !(avant && x.timestamp - avant.timestamp - avant.duration > .05); if (va) { file.shift(); T.push(x.timestamp); D.push(x); avant = x; }
        const c = place; place = signal(); c.ok(); return va ? { value: porteNum(x, T.length - 1), done: false } : { value: undefined, done: true };
      };
      as._createPacketSink = () => ({ getPacket: tete, getKeyPacket: tete, getFirstPacket: tete, getFirstKeyPacket: tete, packets: () => ({ next: suivant, return: async () => ({ value: undefined, done: true }) }) });
      tacheSon = (async () => {
        for (let rate = 0, grave = false; ok();) {
          let k = 0, n = 0; T = []; D = []; avant = null;
          try {
            for await (const s of as.samples(num ? 0 : t0)) {
              let L; try {
                if (!ok()) return;
                if (num) { n++; k = Math.min(T.length - 1, Math.max(0, Math.floor(s.timestamp + 1e-4))); s.setTimestamp(T[k] + s.timestamp - k); }
                else if (n++) k++; else T.forEach((h, i) => { if (Math.abs(h - s.timestamp) < Math.abs(T[k] - s.timestamp)) k = i; });
                while (D.length && T.length - D.length <= k) D.shift();
                if (!num && Math.abs(T[k] - s.timestamp) < .3) s.setTimestamp(T[k]); L = S.pose(s);
              } finally { s.close(); }
              rate = 0; grave = true; await pose(L); grave = false;
            }
            if (plus && !file.length) return;
          } catch (e) { if (grave || !ok() || ++rate > 30) throw e; if (!n) D.shift(); file.unshift(...D); }   /* un son abîmé dans le fichier : on le saute (à sa place, du silence) au lieu d'arrêter le film */
        }
      })();
      tacheSon.catch(e => { echec = e; sonne(); });
    }
    try {
      for (let x; ok() && (x = await L.suivant()) && ok();) {
        if (echec) throw echec;
        if (x.v) {
          let v = x.v;
          /* juste après l'image de départ, des images d'avant elle peuvent suivre : elles s'appuient sur la scène précédente, qu'on n'a pas donnée. Chrome les jette, le décodeur d'Apple non (23/12/2026) */
          if (tete && !premier) { if (v.timestamp < t0) continue; tete = false; }
          /* un petit morceau toutes les demi-secondes. Sans ça le film partait par blocs entre deux images complètes (jusqu'à 10 s de film) : à chaque saut ou coupure, on attendait le bloc entier */
          if (v.type === 'key') { if (recul && av && !porte && f.fil && !av.frein && !av.rec && av.devant() > (recul > 1 ? 6 : 20) * debit) { const x = L.C[L.repere(Math.max(0, t0 - (recul > 1 ? 11 : Math.min(35, 50e6 / debit))))].clusterPosition; recul--; av.recule(x, depuis); } coupeA = v.timestamp; cles.push(coupeA); if (cles.length > 400) cles.shift(); }
          else if (coupe && v.timestamp > haut && v.timestamp - coupeA >= .5) { coupeA = v.timestamp; v = new MB.EncodedPacket(v.data, 'key', v.timestamp, v.duration, v.sequenceNumber, v.byteLength, v.sideData); }
          haut = Math.max(haut, v.timestamp); if (v.type === 'key') coupes.push(v.timestamp); etiq.note(v !== x.v); await sv.add(v, premier ? metaV : undefined); if (!ok()) return; premier = false; vuV = coupeA;
          /* plus de son depuis un moment dans le fichier : du silence, sinon l'image attendrait la suite */
          if (v.timestamp - vuS > 2.5) {
            if (copie) { if (!telQuel && await bascule()) return; }
            else if (!file.length && v.timestamp - S.f / HZ > 2.5 && (S.f / HZ > vuS - .01 || v.timestamp - vuS > 5)) { await pose(S.comble(v.timestamp - 1)); fait = v.timestamp - 1; }
          }
          if (porte && (devant() >= seuil() || poids > 90e6)) ouvre(n);
        } else if (copie) { vuS = x.s.timestamp; if (garder(x.s)) { if (!telQuel && heures.mal(x.s) && await bascule()) return; await sa.add(x.s, premierS ? metaS : undefined); premierS = false; } }
        else {
          vuS = x.s.timestamp; if (vuS < fait - .5) { f.fil = false; lance(Math.max(el.currentTime, cible)); return; }   /* son rangé très loin de son image : ce fichier-là se lit autrement */
          file.push(x.s); sonne(); while (ok() && !echec && file.length > 90) await place.p; }
        /* assez d'avance dans le lecteur : on attend (40 s, ou moins si l'image est très lourde) ; la suite continue d'arriver dans l'avance */
        const max = Math.min(40, Math.max(8, 60e6 / debit)), derriere = Math.min(60, Math.max(15, 50e6 / debit));
        while (ok() && !porte && Math.min(avance(), vuV - el.currentTime) > max) { await libere(derriere); await attendre(400); }
      }
      if (ok()) { plus = true; sonne(); if (tacheSon) await tacheSon; await out.finalize(); bout = true; ouvre(n); await chaine; await pret(); if (ok() && ms.readyState === 'open') ms.endOfStream(); }
    } catch (e) {
      if (ok() && coupe && /smaller than the largest timestamp/i.test(e && e.message || '')) { coupe = false; lance(Math.max(el.currentTime, cible)); return; }   /* images rangées bizarrement : ce film-là garde les gros blocs */
      throw e;
    } finally { if (n === tour) enCours = false; plus = true; L.ferme(); sonne(); }
  }
  let reveil = null, freine = 0, chA = 0, parti = false, sorti = Infinity; const part = () => { parti = true; }; const lance = (t, loin, doux) => pompe(t, loin, doux).catch(e => { if (vivant && !/cancel|dispos|fermé/i.test(e && e.message || '')) { if (/^e?ac3$/.test(sortie)) sansDolby = true; erreur(e); } });
  const cherche = () => { clearTimeout(sk); const h = Date.now(), vite1 = h - chA > 400; chA = h; sk = setTimeout(() => { if (vivant && avance() < .2 && !(enCours && porte && Math.abs(el.currentTime - cible) < .3)) lance(el.currentTime, Math.abs(el.currentTime - vuT) > 25); }, vite1 ? 0 : 90); };
  const vu = () => { if (!el.seeking) vuT = el.currentTime; };
  const manque = () => {   /* plus d'avance en plein film : la porte se referme le temps d'en reprendre */
    if (!vivant || el.seeking || !enCours || porte || bout || !parti || avance() > .5) return;   /* parti : le film a vraiment tourné depuis la dernière porte. Sans ça, le « j'attends » que dit tout lecteur vide au lancement comptait pour une coupure : 5 s d'avance exigées à chaque saut pendant 5 minutes (23/12/2026) */
    const t = Date.now(); arrets = arrets.filter(x => t - x < 3e5); arrets.push(t); palier = [0, 5, 10, 18, 25][Math.min(4, arrets.length)]; cible = el.currentTime; porte = true; parti = false;
  };
  /* 🗣️ une autre langue sans rien recharger (23/12/2026) : l'image continue, et le nouveau son se pose par-dessus l'ancien à partir de maintenant, sur le film déjà reçu.
     Rend la main quand il s'entend. Impossible (son illisible ici) : rien n'a changé, le film continue dans l'ancienne langue */
  const langue = async i => {
    const b = f.audio[i], n = ++dl; if (!b) throw new Error('piste'); const c = await regle(b); if (!vivant || n !== dl || b === a) return;
    a = b; ({ sortie, cSon, copie, hzS } = c); telQuel = false; change = true; lance(0, false, 2); const m = tour;
    for (let k = 0; vivant && m === tour && n === dl && k < 250 && (porte || enCours && vuV < el.currentTime + .4); k++) await attendre(40);
  };
  el.addEventListener('seeking', cherche); el.addEventListener('waiting', manque); el.addEventListener('playing', part); el.addEventListener('timeupdate', vu);
  if (depart > 0) el.currentTime = depart;
  lance(depart, !exact);
  return {
    langue, film: f, dolby: () => /^e?ac3$/.test(sortie), cle: (x, y) => cles.find(k => k >= x && k <= y), /* une autre version se prépare : celle-ci lui laisse toute la connexion. 2 = pour de bon ; 1 = tant qu'elle a plus de 6 s à jouer, et jamais moins de 4 */
    frein(n) {
      clearInterval(freine); if (!av) return;
      const juge = () => { const x = n === 2 || (n && avance() + av.devant() / debit > (av.frein ? 4 : 6)) ? 1 : 0; if (x !== av.frein) { av.frein = x; av.annonce(); } };
      juge(); if (n === 1) freine = setInterval(juge, 400);
    },
    /* une plus belle version existe, elle consomme n octets par seconde : les renforts servent aussi à savoir si elle passerait */
    vise(n) { if (av && f.fil && !porte) av.besoin = Math.max(debit, n || 0); },
    /* 👆 un endroit montré sur la barre : son début se prépare */
    pointe(t) { if (!av || av.frein || !suite || !suite.C || !(t >= 0)) return; const b = el.buffered; for (let i = 0; i < b.length; i++) if (b.start(i) <= t && b.end(i) > t + 1) return; av.pointe(suite.C[suite.repere(t)].clusterPosition, Math.min(10 * MO, Math.max(MO, 2.5 * local(t)))); },
    /* le film d'avant arrive au bout de son avance : celui-ci part avec ce qu'il a, dès une seconde */
    presse() { hate = true; if (devant() >= 1) ouvre(tour); },
    etat() { const v = av ? av.vite() : 0; return { sur: v > 0 && !av.essaie() && (av.fen > 2200 || debit > 1.5 * v || debit < .5 * v), vif: av && !av.plein() ? av.vif() : -1, faut: seuil(), attend: porte, part: porte ? Math.max(0, Math.min(.99, devant() / seuil())) : 1, vite: v, fond: av ? av.fond() : 0, debit, avance: avance(), reserve: av ? av.devant() / debit : 0, dernier: av ? av.dernier : Date.now(), arrets: arrets.length, avec: !!av, faim: av && av.pos < av.taille && !av.plein() ? Date.now() - av.dernier : 0 }; },
    fin() { if (!vivant) return; if (/^e?ac3$/.test(sortie) && (el.error || !parti && Date.now() - t00 > 3e4)) sansDolby = true; vivant = false; tour++; clearTimeout(sk); clearInterval(freine); if (suite) suite.ferme(); if (reveil) reveil(); el.removeEventListener('timeupdate', vu); el.removeEventListener('seeking', cherche); el.removeEventListener('waiting', manque); el.removeEventListener('playing', part); if (courant) courant.cancel().catch(() => { }); URL.revokeObjectURL(url); fermer(f); }
  };
}
