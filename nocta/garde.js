/* ▶ Mon Netflix · garder un film dans le site (21/12/2026).
   Le film va dans le rangement privé du navigateur (OPFS) : rien dans « Téléchargements », rien à ouvrir ailleurs.
   Écrit au fur et à mesure ; si la Wi-Fi coupe ou si le site se ferme, ça repart d'où ça s'était arrêté. */
let ab = null;
const dit = (id, t, x) => postMessage(Object.assign({ id, t }, x));
const attendre = ms => new Promise(ok => setTimeout(ok, ms));
/* rien reçu depuis trop longtemps : la connexion est morte sans prévenir (Wi-Fi qui décroche). On n'attend pas pour rien */
const guette = (p, ms) => { let T; return Promise.race([p, new Promise((_, non) => { T = setTimeout(() => non(Object.assign(new Error('plus rien'), { lent: 1 })), ms); })]).finally(() => clearTimeout(T)); };

onmessage = ({ data: m }) => {
  if (m.op === 'stop') { if (ab) ab.abort(); return; }
  if (m.op === 'copie') { copie(m); return; }
  const va = m.op === 'deplace' ? deplace : garde;
  if (!navigator.locks) { va(m); return; }
  /* un seul onglet à la fois */
  navigator.locks.request('nf22-garde', { ifAvailable: true }, v => v ? va(m) : dit(m.id, 'ailleurs'));
};

/* deux rangements possibles : dans le site (rangement privé du navigateur), ou sur ton disque dur (demandé le 21/12/2026).
   Sur le disque, le film est en morceaux de 256 Mo : si ça coupe, rien n'est perdu, et ça passe sur tous les disques. */
const PART = 256 * 1048576, nomP = i => String(i + 1).padStart(4, '0') + '.part';
async function dansSite(id, neuf) {
  const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('films', { create: true }), h = await (await d.getFileHandle(id, { create: true })).createSyncAccessHandle();
  if (neuf) await h.truncate(0); let pos = await h.getSize();
  return { get pos() { return pos; }, async ecrit(v) { h.write(v, { at: pos }); pos += v.length; }, async vide() { pos = 0; await h.truncate(0); }, async pousse() { await h.flush(); }, async ferme() { await h.flush(); await h.close(); } };
}
async function surDisque(dir, id, neuf) {
  const du = p => p.catch(e => { e.disque = 1; throw e; });   /* une erreur du disque n'est pas une erreur de réseau */
  if (neuf) await dir.removeEntry(id, { recursive: true }).catch(() => { });
  let d = await du(dir.getDirectoryHandle(id, { create: true })), n = 0, pos = 0, w = null, dans = 0;
  for (; ;) { let f; try { f = await (await d.getFileHandle(nomP(n))).getFile(); } catch { break; } if (!f.size) break; pos += f.size; n++; }
  const clos = async () => { if (!w) return; const x = w; w = null; dans = 0; await du(x.close()); n++; };
  return {
    get pos() { return pos; },
    async ecrit(v) { if (!w) w = await du(d.getFileHandle(nomP(n), { create: true }).then(h => h.createWritable())); await du(w.write(v)); pos += v.length; dans += v.length; if (dans >= PART) await clos(); },
    async vide() { if (w) { await w.abort().catch(() => { }); w = null; dans = 0; } await du(dir.removeEntry(id, { recursive: true })); d = await du(dir.getDirectoryHandle(id, { create: true })); n = pos = 0; },
    async pousse() { }, async ferme() { await clos(); }
  };
}
/* un film déjà téléchargé dans le site passe sur le disque dur ; l'original n'est supprimé (par la page) qu'une fois la copie vérifiée */
async function deplace({ id, dir }) {
  ab = new AbortController(); let h = null, vu = 0;
  try {
    const f = await (await (await (await navigator.storage.getDirectory()).getDirectoryHandle('films')).getFileHandle(id)).getFile();
    h = await surDisque(dir, id, false); if (h.pos > f.size) await h.vide(); const rd = f.slice(h.pos).stream().getReader();
    for (; ;) { const { done, value } = await rd.read(); if (done) break; if (ab.signal.aborted) return dit(id, 'pasbouge'); await h.ecrit(value); if (Date.now() - vu > 900) { vu = Date.now(); dit(id, 'bouge', { got: h.pos, total: f.size }); } }
    await h.ferme(); const pos = h.pos; h = null; const k = await surDisque(dir, id, false); dit(id, k.pos === f.size && pos === f.size ? 'bougé' : 'pasbouge', { total: f.size });
  } catch (e) { dit(id, e.name === 'QuotaExceededError' ? 'plein' : 'pasbouge', { m: String(e && e.message || e) }); }
  finally { if (h) await h.ferme().catch(() => { }); ab = null; dit(id, 'libre'); }
}

/* un film déjà téléchargé, copié sur une clé USB ou un disque (23/12/2026). La place est réservée d'un coup : une clé trop petite, ou en FAT32 (4 Go au plus par fichier), se voit tout de suite */
async function copie({ id, f, h }) {
  let w = null, p = 0, vu = 0;
  try {
    w = await h.createWritable(); await w.truncate(f.size);
    for (const P = 8 << 20; p < f.size; p += P) { await w.write({ type: 'write', position: p, data: f.slice(p, p + P) }); if (Date.now() - vu > 700) { vu = Date.now(); dit(id, 'copie', { got: Math.min(f.size, p + P), total: f.size }); } }
    dit(id, 'copie', { got: f.size, total: f.size }); await w.close(); w = null;
    const n = (await h.getFile()).size; dit(id, n === f.size ? 'copié' : 'pascopié', { nom: 'taille', got: n, total: f.size });
  } catch (e) { if (w) await w.abort().catch(() => { }); dit(id, 'pascopié', { nom: e.name, m: String(e && e.message || e), got: p, total: f.size }); }
}

async function garde({ id, url, neuf, dir }) {
  ab = new AbortController(); const { signal } = ab; let h = null, pos = 0, total = 0, essais = 0, lu = false, vu = 0;
  try {
    h = await (dir ? surDisque(dir, id, neuf) : dansSite(id, neuf)); pos = h.pos;
    for (; ;) {
      const c = new AbortController(), stop = () => c.abort(); signal.addEventListener('abort', stop); if (signal.aborted) stop();
      try {
        const r = await guette(fetch(url, { headers: { Range: `bytes=${pos}-` }, signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }), 45000);
        if (r.status === 416 && pos) { await h.pousse(); await h.ferme(); h = null; return dit(id, 'fini', { got: pos, total: pos }); }
        if (!r.ok) return dit(id, 'lien', { http: r.status, got: pos, total });
        lu = true;
        if (pos && r.status !== 206) { await h.vide(); pos = 0; }
        const n = +r.headers.get('content-length') || 0; if (n) total = pos + n;
        const rd = r.body.getReader();
        for (; ;) {
          const { done, value } = await guette(rd.read(), 20000); if (done) break;
          await h.ecrit(value); pos = h.pos; essais = 0;
          if (Date.now() - vu > 900) { vu = Date.now(); dit(id, 'av', { got: pos, total }); }
        }
        if (total && pos < total) throw new Error('coupé');
        await h.ferme(); h = null; return dit(id, 'fini', { got: pos, total: pos });
      } catch (e) {
        c.abort(); if (e.disque && e.name !== 'QuotaExceededError') return dit(id, 'disque', { m: e.message });
        if (signal.aborted) return dit(id, 'pause', { got: pos, total });
        if (e.name === 'QuotaExceededError') return dit(id, 'plein', { got: pos, total });
        /* jamais pu lire un seul octet alors qu'il y a du réseau : ce site interdit la copie */
        if (!lu && !e.lent && navigator.onLine !== false && essais >= 1) return dit(id, 'refus', { m: e.message });
        if (++essais > 40) return dit(id, 'lien', { http: 0, got: pos, total });
        await h.pousse(); await attendre(Math.min(20000, 700 * 2 ** Math.min(essais, 5)));
        if (signal.aborted) return dit(id, 'pause', { got: pos, total });
      } finally { signal.removeEventListener('abort', stop); c.abort(); }
    }
  } catch (e) { dit(id, e.name === 'QuotaExceededError' ? 'plein' : e.disque || dir ? 'disque' : e.name === 'NoModificationAllowedError' ? 'ailleurs' : 'err', { m: String(e && e.message || e) }); }
  finally { if (h) try { await h.ferme(); } catch { } ab = null; dit(id, 'libre'); }
}
