/* ▶ Mon Netflix · garder un film dans le site (21/12/2026).
   Le film va dans le rangement privé du navigateur (OPFS) : rien dans « Téléchargements », rien à ouvrir ailleurs.
   Écrit au fur et à mesure ; si la Wi-Fi coupe ou si le site se ferme, ça repart d'où ça s'était arrêté. */
let ab = null;
const dit = (id, t, x) => postMessage(Object.assign({ id, t }, x));
const attendre = ms => new Promise(ok => setTimeout(ok, ms));

onmessage = ({ data: m }) => {
  if (m.op === 'stop') { if (ab) ab.abort(); return; }
  if (!navigator.locks) { garde(m); return; }
  /* un seul onglet à la fois */
  navigator.locks.request('nf22-garde', { ifAvailable: true }, v => v ? garde(m) : dit(m.id, 'ailleurs'));
};

async function garde({ id, url, neuf }) {
  ab = new AbortController(); const { signal } = ab; let h = null, pos = 0, total = 0, essais = 0, lu = false, vu = 0;
  try {
    const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('films', { create: true });
    h = await (await d.getFileHandle(id, { create: true })).createSyncAccessHandle();
    if (neuf) await h.truncate(0);
    pos = await h.getSize();
    for (; ;) {
      try {
        const r = await fetch(url, { headers: { Range: `bytes=${pos}-` }, signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
        if (r.status === 416 && pos) { await h.flush(); return dit(id, 'fini', { got: pos, total: pos }); }
        if (!r.ok) return dit(id, 'lien', { http: r.status, got: pos, total });
        lu = true;
        if (pos && r.status !== 206) { pos = 0; await h.truncate(0); }
        const n = +r.headers.get('content-length') || 0; if (n) total = pos + n;
        const rd = r.body.getReader();
        for (; ;) {
          const { done, value } = await rd.read(); if (done) break;
          h.write(value, { at: pos }); pos += value.length; essais = 0;
          if (Date.now() - vu > 900) { vu = Date.now(); dit(id, 'av', { got: pos, total }); }
        }
        if (total && pos < total) throw new Error('coupé');
        await h.flush(); return dit(id, 'fini', { got: pos, total: pos });
      } catch (e) {
        if (signal.aborted) return dit(id, 'pause', { got: pos, total });
        if (e.name === 'QuotaExceededError') return dit(id, 'plein', { got: pos, total });
        /* jamais pu lire un seul octet alors qu'il y a du réseau : ce site interdit la copie */
        if (!lu && navigator.onLine !== false && essais >= 1) return dit(id, 'refus', { m: e.message });
        if (++essais > 40) return dit(id, 'lien', { http: 0, got: pos, total });
        await h.flush(); await attendre(Math.min(20000, 700 * 2 ** Math.min(essais, 5)));
        if (signal.aborted) return dit(id, 'pause', { got: pos, total });
      }
    }
  } catch (e) { dit(id, e.name === 'QuotaExceededError' ? 'plein' : e.name === 'NoModificationAllowedError' ? 'ailleurs' : 'err', { m: String(e && e.message || e) }); }
  finally { if (h) try { await h.flush(); await h.close(); } catch { } ab = null; dit(id, 'libre'); }
}
