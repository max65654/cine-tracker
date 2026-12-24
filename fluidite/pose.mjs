// Pose fluide.css à la toute fin de index.html (il doit être le dernier style, sinon les vieilles animations reviennent).   node fluidite/pose.mjs
import fs from 'node:fs';
const F = new URL('../index.html', import.meta.url), brut = fs.readFileSync(F, 'utf8'), crlf = /\r\n/.test(brut); let t = brut.replace(/\r\n/g, '\n');
const css = fs.readFileSync(new URL('fluide.css', import.meta.url), 'utf8').replace(/\r\n/g, '\n').trim(), A = '<style id="fluide">\n', Z = '\n</style><!-- fluide fin -->\n';
const a = t.indexOf(A), z = t.indexOf(Z); if (a >= 0 && z > a) t = t.slice(0, a) + t.slice(z + Z.length);
const i = t.lastIndexOf('</body>'); if (i < 0) throw new Error('fin de page introuvable');
t = t.slice(0, i) + A + css + Z + t.slice(i); fs.writeFileSync(F, crlf ? t.replace(/\n/g, '\r\n') : t); console.log('fluide.css posé, ' + css.length + ' caractères');
