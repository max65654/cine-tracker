// Numéro de version de la page, à lancer après chaque modification d'index.html : node scripts/version.mjs
// Il est calculé d'après le contenu (12 caractères) et posé dans <meta name="ct-version"> tout en haut de la page.
// L'appli ouverte le compare à celui du site : s'il est différent, elle passe toute seule à la nouvelle version.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const F = fileURLToPath(new URL('../index.html', import.meta.url)), R = /(<meta name="ct-version" content=")([^"]*)(")/;
const page = fs.readFileSync(F, 'utf8'), m = R.exec(page);
if (!m || Buffer.byteLength(page.slice(0, m.index + m[0].length)) > 2000) { console.error('« ct-version » doit être dans les 2 premiers Ko de la page'); process.exit(1); }
const v = createHash('sha1').update(page.replace(R, '$1$3')).digest('hex').slice(0, 12);
if (m[2] === v) console.log('version déjà juste : ' + v);
else { fs.writeFileSync(F, page.replace(R, '$1' + v + '$3')); console.log('version : ' + m[2] + ' → ' + v); }
