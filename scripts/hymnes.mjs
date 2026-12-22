// Fabrique hymnes.json : pays -> adresse directe de son hymne (mp3 de Wikimedia Commons).
// Avant, le Passeport cherchait l'hymne au moment du clic (plusieurs secondes) : maintenant l'adresse est déjà là, il part tout de suite, sur tous les appareils.
// node scripts/hymnes.mjs        (une seule page de Wikipédia, puis une dizaine de petites demandes, doucement)
import fs from 'node:fs';
const UA = { headers: { 'User-Agent': 'hymnes-carte/1.0 (page personnelle)' } }, dors = ms => new Promise(ok => setTimeout(ok, ms));
async function lit(u) { for (let n = 0; ; n++) { const r = await fetch(u, UA); if (r.ok) return r.json(); if (n > 3) throw new Error(r.status + ' ' + u.slice(0, 90)); await dors((+r.headers.get('retry-after') || 12) * 1000 + 1000); } }
const simple = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'and').replace(/\(.*?\)|^the |[^a-z ]/g, '').replace(/\bsaint\b/g, 'st').replace(/\s+/g, ' ').trim();
const en = new Intl.DisplayNames(['en'], { type: 'region' }), ISO = {}, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
for (const a of A) for (const b of A) { let n; try { if (Intl.getCanonicalLocales('und-' + a + b)[0] !== 'und-' + a + b) continue; n = en.of(a + b); } catch { continue; } if (n && n !== a + b) ISO[simple(n)] ||= a + b; }
Object.assign(ISO, { 'ivory coast': 'CI', 'democratic republic of the congo': 'CD', 'republic of the congo': 'CG', 'czech republic': 'CZ', 'east timor': 'TL', 'republic of ireland': 'IE', 'myanmar': 'MM', 'turkey': 'TR', 'palestine': 'PS', 'hong kong': 'HK', 'macau': 'MO', 'swaziland': 'SZ', 'bosnia and herzegovina': 'BA', 'bahamas': 'BS', 'gambia': 'GM', 'federated states of micronesia': 'FM', 'state of palestine': 'PS', 'islamic republic of iran': 'IR', 'republic of china': 'TW', 'western sahara': 'EH', 'sahrawi arab democratic republic': 'EH', 'islamic emirate of afghanistan': 'AF', 'trinidad and tobago': 'TT', 'antigua and barbuda': 'AG', 'sao tome and principe': 'ST' });
const w = (await lit('https://en.wikipedia.org/w/api.php?action=parse&page=List_of_national_anthems&prop=wikitext&format=json&formatversion=2')).parse.wikitext, F = {}, inconnus = [];
for (const L of w.split(/\n\|-/)) {
  const f = L.match(/\{\{\s*\*?\s*(?:sound2?|listen2?|audio)\s*\|\s*([^|}]+\.(?:og[ga]|wav|mp3|flac|opus))/i) || L.match(/\[\[(?:File|Media|Image):([^|\]]+\.(?:og[ga]|wav|mp3|flac|opus))/i); if (!f) continue;
  const N = [L.match(/\{\{\s*flag(?:country|deco|icon)?\s*\|\s*([^|}]+)/i), L.match(/\{\{\s*sort\s*\|\s*([^|}]+)/i)].filter(Boolean).map(m => m[1].trim()), k = N.map(n => /^[A-Z]{2}$/.test(n) ? n : ISO[simple(n)]).find(Boolean);
  if (k) F[k] ||= f[1].replace(/_/g, ' ').trim(); else inconnus.push(N.join(' / '));
}
const T = [...new Set(Object.values(F))], U = {};
for (let i = 0; i < T.length; i += 25) {
  const j = (await lit('https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=videoinfo&viprop=url%7Cderivatives&format=json&titles=' + encodeURIComponent(T.slice(i, i + 25).map(x => 'File:' + x).join('|')))).query, de = {}; for (const n of (j.normalized || []).concat(j.redirects || [])) (de[n.to] ||= []).push(n.from, ...(de[n.from] || []));
  for (const p of Object.values(j.pages)) { const v = (p.videoinfo || [])[0]; if (!v) continue; const m = (v.derivatives || []).find(d => /mpeg|mp3/.test(d.type || '')); for (const t of [p.title, ...(de[p.title] || [])]) U[t.slice(5)] = (m ? m.src : v.url).split('?')[0]; }
  await dors(1500);
}
const R = {}; for (const k of Object.keys(F).sort()) { const f = F[k], u = U[f] || U[f[0].toUpperCase() + f.slice(1)]; if (u) R[k] = u; }
/* la carte écrit Taïwan autrement ; les terres françaises et les Malouines ont l'hymne de leur pays */
Object.assign(R, R.TW && { 'CN-TW': R.TW }, R.FR && { TF: R.FR, NC: R.FR }, R.GB && { FK: R.GB });
fs.writeFileSync(new URL('../hymnes.json', import.meta.url), JSON.stringify(R));
const carte = JSON.parse(fs.readFileSync(new URL('../world.json', import.meta.url), 'utf8')).f;
console.log(Object.keys(R).length, 'hymnes ·', Object.values(R).filter(u => /\.mp3$/.test(u)).length, 'en mp3 · France :', R.FR);
console.log('sans hymne sur la carte :', carte.filter(f => !R[f.i]).map(f => f.i + ' ' + f.n).join(', ') || 'aucun');
console.log('noms non reconnus :', inconnus.join(' ; ') || 'aucun', '· fichiers introuvables :', Object.keys(F).filter(k => !R[k]).join(' ') || 'aucun');
