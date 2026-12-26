// ⏭ Les horaires des résumés et des génériques, une fois par jour (26/12/2026).
// Contains data from IntroDB (introdb.app), available under the ODbL.
// La base complète est rangée en 256 petits fichiers : le lecteur n'en lit qu'un par série. Ils vont dans la branche « generiques », pas dans le site : elle est remplacée chaque jour, le dépôt ne grossit pas.
// usage : node scripts/generiques.mjs dossier   (FICHIER=segments.csv.gz : sans rien télécharger)
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
const OU = 'https://data.introdb.app/latest/', D = process.argv[2] || 'generiques';
const lis = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(u + ' : ' + r.status); return Buffer.from(await r.arrayBuffer()); };
let gz, quand;
if (process.env.FICHIER) { gz = fs.readFileSync(process.env.FICHIER); quand = new Date().toISOString(); }
else { const M = JSON.parse(await lis(OU + 'manifest.json')), f = M.files.find(x => x.name === 'segments.csv.gz'); quand = M.generated_at; if (!/^ODbL/i.test(M.license)) throw new Error('la licence a changé : ' + M.license);
  if (f.bytes > 3e7) throw new Error('fichier trop gros : ' + f.bytes); gz = await lis(OU + f.name); const h = crypto.createHash('sha256').update(gz).digest('hex'); if (h !== f.sha256) throw new Error('fichier abîmé : ' + h); }
const T = zlib.gunzipSync(gz, { maxOutputLength: 3e8 }).toString('utf8').trim().split(/\r?\n/), H = T.shift().split(','), c = k => { const i = H.indexOf(k); if (i < 0) throw new Error('colonne absente : ' + k); return i; };
const [I, F, S, E, G, A, Z] = ['imdb_id', 'is_movie', 'season', 'episode', 'segment', 'start_ms', 'end_ms'].map(c), B = {}, ou = { intro: 0, recap: 2, outro: 4 }, max = { intro: 210, recap: 600, outro: 1200 };
let n = 0, coupe = 0;
for (const l of T) { const x = l.split(','), k = ou[x[G]], s = +x[S], e = +x[E], a = Math.round(x[A] / 100), z = Math.round(x[Z] / 100); if (x[F] !== 'f' || k === undefined || !/^tt\d{5,10}$/.test(x[I]) || !(s >= 0 && s < 1000 && e > 0 && e < 5000) || !(a >= 0 && z - a >= 80 && z - a <= max[x[G]] * 10)) continue;
  const v = ((B[x[I]] ??= {})[s + ':' + e] ??= [0, 0, 0, 0, 0, 0]); v[k] = a; v[k + 1] = z; n++; }
// une saison a presque toujours le même générique : s'il est nettement plus long que d'habitude, quelqu'un s'est trompé de fin. On garde la durée habituelle : on tombe plus tôt, jamais dans l'épisode
for (const t in B) { const P = {}; for (const k in B[t]) { const v = B[t][k]; if (v[1]) (P[k.split(':')[0]] ??= []).push(v); } for (const s in P) { const L = P[s]; if (L.length < 4) continue; const m = L.map(v => v[1] - v[0]).sort((a, b) => a - b)[L.length >> 1]; for (const v of L) if (v[1] - v[0] > m + 80) { v[1] = v[0] + m; coupe++; } } }
const nb = Object.keys(B).length; if (nb < 3000 || n < 80000) throw new Error('base trop petite, on garde celle d\'hier : ' + nb + ' titres, ' + n + ' passages');
fs.mkdirSync(D, { recursive: true }); const R = Array.from({ length: 256 }, () => ({})); for (const t in B) R[+t.slice(2) % 256][t] = B[t];
let gros = 0, tout = 0; R.forEach((r, i) => { const j = JSON.stringify(r); gros = Math.max(gros, j.length); tout += j.length; fs.writeFileSync(path.join(D, i + '.json'), j); });
fs.writeFileSync(path.join(D, 'README.md'), `# Horaires des résumés et des génériques\n\nContains data from IntroDB (introdb.app), available under the ODbL.\n\nThis derived database is itself made available under the Open Database License (ODbL) v1.0: https://opendatacommons.org/licenses/odbl/1-0/\n\n- Source : https://data.introdb.app/latest/ (${quand})\n- ${nb} titres, ${n} passages, rangés par numéro IMDb modulo 256\n- \`{"tt123":{"saison:épisode":[générique début, fin, résumé début, fin, fin d'épisode début, fin]}}\`, en dixièmes de seconde, 0 et 0 = inconnu\n- Fabriqué par \`scripts/generiques.mjs\` ; un générique bien plus long que ceux de sa saison est ramené à la durée habituelle\n`);
console.log(`${nb} titres, ${n} passages, ${coupe} génériques trop longs raccourcis, 256 fichiers, ${Math.round(tout / 1024)} Ko en tout, le plus gros ${Math.round(gros / 1024)} Ko`);
