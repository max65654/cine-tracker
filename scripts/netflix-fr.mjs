// La liste « Tendances » de la page publique de Netflix. Netflix donne la liste du pays d'où la page est LUE :
//   · depuis GitHub (États-Unis) c'est la liste américaine : le robot l'ignore ;
//   · depuis un appareil en France c'est la vraie liste française :
//       node scripts/netflix-fr.mjs   → écrit la liste du jour dans netflix-day.json (le robot la garde 30 h)
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const H = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept': 'text/html', 'Accept-Language': 'fr-FR,fr;q=0.9' };
const attends = ms => new Promise(ok => setTimeout(ok, ms));
const dec = x => x.replace(/\\x([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\u([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, '$1');

/* rend { pays, L:[{cat:'tv'|'films', t:titre}] } dans l'ordre de Netflix ; ailleurs qu'en France, L est vide */
export async function lireNetflix(lectures = 5) {
  const lues = []; let pays = '';
  /* Netflix sert deux versions de la page au hasard : on réessaie jusqu'à tomber sur la liste, et on sait lire les deux */
  for (let k = 0; k < 10 && lues.length < lectures; k++) {
    if (k) await attends(700);
    let html = ''; try { const r = await fetch('https://www.netflix.com/fr/', { headers: H, signal: AbortSignal.timeout(30000) }); if (r.ok) html = await r.text(); } catch (_) {}
    if (!html) continue;
    const p = (html.match(/"(?:currentCountry|requestCountry|geoCountry|country)\\?":\\?"([A-Z]{2})\\?"/) || [])[1]; if (p) pays = p; if (p && p !== 'FR') return { pays, L: [] };
    let i = html.indexOf('"trending":{"__typename":"GrowthVideoCollections"'); if (i < 0) i = html.indexOf('TRENDING_NOW'); if (i < 0) continue;
    const seg = html.slice(i, i + 40000), vus = {}, ordre = [];
    for (const m of seg.matchAll(/(Show|Movie)[^0-9]{0,40}?videoId[^0-9]{1,12}(\d+)/g)) { if (vus[m[2]]) continue; vus[m[2]] = 1; ordre.push([m[1], m[2]]); if (ordre.length >= 10) break; }
    const L = ordre.map(([ty, id]) => { const m = html.match(new RegExp('"videoId":' + id + ',"title":"((?:[^"\\\\]|\\\\.)*)"')); return m && { cat: ty === 'Show' ? 'tv' : 'films', t: dec(m[1]) }; }).filter(Boolean);
    if (L.length) lues.push(L);
  }
  /* Netflix sert parfois une deuxième liste : la plus fréquente donne l'ordre, l'autre complète à la suite */
  const N = {}; lues.forEach(L => { const k = L.map(x => x.cat + x.t).join('|'); (N[k] ||= { L, n: 0 }).n++; });
  const vus = new Set(), L = Object.values(N).sort((a, b) => b.n - a.n).flatMap(x => x.L).filter(x => { const k = x.cat + '|' + x.t.toLowerCase(); return !vus.has(k) && vus.add(k); });
  return { pays: lues.length ? pays : '', L };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pays, L } = await lireNetflix(7), f = 'netflix-day.json';
  if (pays !== 'FR' || L.length < 5) { console.log(`Liste française introuvable (pays vu : ${pays || 'aucun'}) : rien n'est changé`); process.exit(1); }
  const j = JSON.parse(await readFile(f, 'utf8').catch(() => '{}')), de = c => L.filter(x => x.cat === c).map(x => x.t).slice(0, 10);
  await writeFile(f, JSON.stringify({ ...j, _info: "Top Netflix France du jour, lu depuis la France avec scripts/netflix-fr.mjs (ou relevé à la main). Prioritaire 30 h après « at », ensuite le robot calcule le top tout seul.", at: new Date().toISOString(), tv: de('tv'), films: de('films') }, null, 2) + '\n');
  console.log('Séries : ' + de('tv').join(' | ') + '\nFilms : ' + de('films').join(' | '));
}
