/* 🧠 Un quiz pour n'importe quel film (23/12/2026). Les questions sont tirées de l'histoire détaillée du film sur Wikipédia (en français, sinon en anglais puis traduite) :
   qui fait quoi, dans quel ordre… et des vraies images du film. Chargé seulement quand on ouvre un quiz. */
const API = { fr: 'https://fr.wikipedia.org/w/api.php?', en: 'https://en.wikipedia.org/w/api.php?' }, WD = 'https://www.wikidata.org/w/api.php?';
const P = o => new URLSearchParams({ format: 'json', origin: '*', ...o });

/* ---------- le texte ---------- */
export async function histoire(qid, jget) {
  const w = await jget(WD + P({ action: 'wbgetentities', ids: qid, props: 'sitelinks', sitefilter: 'frwiki|enwiki' })), s = ((w && w.entities || {})[qid] || {}).sitelinks || {}, o = {};
  await Promise.all(['fr', 'en'].map(async l => {
    const t = (s[l + 'wiki'] || {}).title; if (!t) return;
    const p = await jget(API[l] + P({ action: 'query', prop: 'extracts', explaintext: 1, exsectionformat: 'wiki', redirects: 1, titles: t })), x = p && p.query && (Object.values(p.query.pages || {})[0] || {}).extract || '';
    o[l] = { t: coupe(x), page: `https://${l}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}` };
  }));
  return o;
}
/* garde la partie qui raconte l'histoire (le « résumé détaillé » plutôt que l'accroche) */
export function coupe(x) {
  const S = x.split(/^(==+)\s*([^=\n]+?)\s*==+\s*$/m), L = []; for (let i = 1; i < S.length; i += 3) L.push({ n: S[i].length, h: S[i + 1], c: S[i + 2].trim() });
  let bon = '';
  L.forEach((z, i) => {
    if (z.n !== 2 || !/^(synopsis|r[ée]sum[ée]|intrigue|histoire|argument|sc[ée]nario|trame|plot|story|premise)/i.test(z.h)) return;
    const D = [z.c]; let det = ''; for (let k = i + 1; k < L.length && L[k].n > 2; k++) { if (/d[ée]taill|d[ée]velopp|complet/i.test(L[k].h)) det = L[k].c; if (!/accroche|pr[ée]sentation|g[ée]n[ée]ral|personnages|différences|fin alternative|version/i.test(L[k].h)) D.push(L[k].c); }
    const t = det.length > 900 ? det : D.join('\n'); if (t.length > bon.length) bon = t;
  });
  return bon;
}

/* ---------- les phrases et les noms ---------- */
const net = s => s.replace(/\[[^\]]*\]/g, '').replace(/\s*\([^()]*\)/g, '').replace(/[«»“”"]/g, '').replace(/'/g, '’').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
export function phrases(t) {
  const L = []; let av = '';
  t.split(/\n+/).forEach((p, k) => net(p).split(/(?<=[.!?…])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ])/).forEach(s => { s = av + s; av = ''; if (/(^|\s)(Dr|Mr|Mrs|Ms|M|Mme|St|Jr|Sr|[A-Z])\.$/.test(s)) { av = s + ' '; return; } if (s) L.push({ s: s.replace(/[.!?…]+$/, ''), k }); }));
  return L;
}
const PAS = new Set('Le La Les L’ Un Une Des Du De D’ Il Elle Ils Elles On Ce Cet Cette Ces C’est Son Sa Ses Leur Leurs Tous Tout Toute Toutes Chacun Chaque Après Alors Pendant Plus Dans En Au Aux À Mais Quand Lorsque Lors Tandis Malgré Sur Sous Avec Pour Par Puis Enfin Ensuite Finalement Cependant Toutefois Pourtant Celui-ci Celle-ci Ceux-ci Depuis Avant Dès Durant Entre Chez Grâce Une Deux Trois Quatre Quelques Plusieurs Aussi Ainsi Soudain Bientôt Peu Si Sans Selon Contre Comme Et Or Donc Car Ne Se Qui Que Quoi Où Non Oui Même Certains Certaine The A An He She They It His Her Their Its This That These Those As After Before When While During In On At By For From With Without But And Or However Meanwhile Later Eventually Finally Then There Although Despite Upon Once Two Three Several Some Many All Both Each Now Soon Suddenly Unable Having Being To Of If'.split(' '));
const TITRE = /^(dr|mr|mrs|ms|lt|sgt|capt|captain|prof|professor|pr|doctor|docteur|uncle|aunt|baron|king|queen|prince|princess|lady|lord|sir|detective|inspector|agent|father|sister|general|colonel|major|president|le|la|les|the|m|mme)\.?\s+/i, VAGUE = /\b(voice|trainer|female|male|man|woman|girl|boy|guard|soldier|officer|driver|waiter|waitress|nurse|teacher|reporter|cop|guest|student|crew|sister|brother|kid|child|homme|femme|garde|soldat|old|young|computer|announcer|narrator|narrateur|narration|tour|thug|mouse|mother|father|dad|mom|mum|grandma|grandpa|video|hunter|bishop|captain|passenger|neighbor|neighbour|host|clerk|worker|villager|mère|père|policier|passant|client|serveur|serveuse)\b/i;
/* les personnages : ceux du générique qu'on retrouve dans le texte, puis les prénoms qui reviennent souvent en début de phrase */
const SOC = x => /\p{Ll}\p{Lu}/u.test(x.replace(/(^|[ -])(Mc|Mac|De|Di|Du|Le|La|Van|Von|Fitz)(?=\p{Lu})/gu, '$1'));
export function personnages(cast, t) {
  const L = []; L.hors = []; const pris = new Set(), T2 = ' ' + net(t.replace(/\n/g, ' ')) + ' ', n = f => T2.split(new RegExp('(?<![\\p{L}’-])' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}-])', 'u')).length - 1;
  (cast || []).slice(0, 40).forEach((c, i) => {
    let N = net(String(c.character || '')).replace(/ ?’[^’ ]+(?: [^’ ]+)?’(?= |$)/g, '').split(/\s*[/,]\s*/)[0].replace(TITRE, '').replace(TITRE, '').trim(); if (/[#\d]/.test(N) || (VAGUE.test(N) && !n(N))) return; if (!N || N.length < 3 || /^(self|voice|narrat|himself|herself|additional|lui-même|elle-même|voix)/i.test(N) || !/^\p{Lu}/u.test(N)) return;
    const M = N.split(' ').filter(x => /^\p{Lu}[\p{L}’.-]{2,}$/u.test(x)), F = [N, ...(M.length > 1 ? [M[M.length - 1], M[0]] : [])].filter((x, k, A) => A.indexOf(x) === k && !PAS.has(x) && !SOC(x)), G = F.filter(x => n(x) > 0);
    if (!G.length) { if (N.length < 26 && i > 3 && !SOC(N) && !VAGUE.test(N) && !/’s?$/.test(N) && L.hors.length < 14) L.hors.push({ n: N, f: [N], c: 0, g: c.gender || 0, o: i }); return; } if (M.length > 2 && G.length === 1 && G[0] === M[0] && n(M[0] + ' ' + M[1]) > n(M[0]) * .7) return; const libres = G.filter(x => !pris.has(x)); if (!libres.length || (N.split(' ').length > 1 && libres.length < G.length && libres[0] !== N)) return;
    libres.forEach(x => pris.add(x)); const tout = N.split(' ').every(x => !/^\p{Lu}/u.test(x) || n(x) > 0), court = [...libres].sort((a, b) => b.length - a.length)[0]; L.push({ n: tout ? N : court, f: libres.sort((a, b) => b.length - a.length), c: Math.max(...libres.map(n)), g: c.gender || 0, o: i });
  });
  const vus = {}; phrases(t).forEach(({ s }) => { const m = s.match(/^(\p{Lu}[\p{L}’-]{2,}(?: \p{Lu}[\p{L}’-]{2,})?) ([\p{Ll}’]+)/u); if (m && !/’s?$/.test(m[1]) && !PAS.has(m[1].split(' ')[0]) && !/^(L|D|Qu|Lorsqu|Puisqu|Aujourd|C|S|N|J)’/.test(m[1]) && (verbe(m[2]) || verb(m[2]))) vus[m[1]] = (vus[m[1]] || 0) + 1; });
  Object.entries(vus).forEach(([f, k]) => { if (k < 2 || /\p{Ll}\p{Lu}|^\p{Lu}+$/u.test(f) || pris.has(f) || L.some(p => p.f.some(x => x.includes(f) || f.includes(x)))) return; L.push({ n: f, f: [f], c: n(f), g: 0, o: 60 }); });
  L.sort((a, b) => b.c - a.c || a.o - b.o); return L;
}
const PASV = new Set('et ou dont mais avant pendant devant quand tout toute surtout seulement aussi ensemble avec sans dans contre comme entre chez cette quelque autre elle une leur notre votre toutefois ainsi enfin alors trente quarante cinquante sept huit autant pourtant souvent maintenant autrefois ensuite encore presque puisque lorsque parce car sauf malgré envers âgé âgée né née'.split(' '));
/* un verbe au présent, troisième personne ? (« désactive », « se rend », « est ») */
export function verbe(v) { v = v.toLowerCase(); if (PASV.has(v)) return false; return /^(est|a|va|dit|fait|sait|peut|veut|doit|voit|croit|met|perd|rend|part|sort|ment|vit|suit|court|meurt|ouvre|offre|tient|vient)$/.test(v) || /(e|it|ît|ert|end|ond|and|aut|eut|aît|ient|erd|ord|uit|oit|ait|omt|ompt|inc|at|et)$/.test(v) && v.length > 3 && !/(ment|elle|ique|isme|ance|ence|esse|ette|aire|able|ible|tion|eux|ée|ante|ente)$/.test(v) || /(ente|ante|ique|ette|esse|aire|elle)$/.test(v) && /^(tente|plante|chante|présente|raconte|invente|augmente|fréquente|représente|explique|applique|communique|panique|indique|rejette|jette|projette|laisse|cesse|blesse|adresse|dresse|confesse|menace|avance|lance|balance|commence|appelle|rappelle|révèle|interpelle)$/.test(v); }

/* the same, in English: “steals”, “is” */
export const verb = v => /^(is|has|does|goes|was)$/.test(v) || /^\p{Ll}{2,}s$/u.test(v) && !/(ss|us|is|ous|’s)$/.test(v) && !/^(his|hers|its|this|as|was|always|perhaps|sometimes|afterwards|towards|besides|others|yes|thus|less|plus)$/.test(v);

/* ---------- les questions ---------- */
const SUJ = '(?:ils?|elles?|on|he|she|they|it|le|la|les|l’|un|une|des|ses|son|sa|leurs?|cette|ce|cet|ces|the|an?|his|her|their|this|\\p{Lu})';
/* coupe « … et le dinosaure est attiré » : une deuxième action, faite par quelqu'un d'autre */
function coupeSuite(s, V) {
  const R = new RegExp('(, et |, and |, | et | and | puis | puis, | then | - | – | mais | but )(?=' + SUJ + ')', 'gu'); let m;
  while ((m = R.exec(s))) { const M = s.slice(m.index + m[0].length).split(' '); for (let k = 1; k < Math.min(9, M.length); k++) { if (/^(qui|que|dont|où|à|pour|who|that|which|to|for)$|^qu’/.test(M[k]) || /[,;]$/.test(M[k - 1])) break; if (/^(se|s’\p{Ll}+|ne|n’\p{Ll}+)$/u.test(M[k])) return s.slice(0, m.index); if (/^\p{Ll}/u.test(M[k]) && V(M[k].replace(/,$/, '')) || /^(sont|ont|vont|font|are|have|do|were|was)$/.test(M[k])) return s.slice(0, m.index); } }
  return s;
}
const COUPES = [/ ; .*/, / : .*/, /, (?:mais|but) .*/, / (?:mais|but) .*/, /, (?:ce qui|ce que|tandis|alors qu|bien qu|puisqu|car|avant qu|si bien|de sorte|puis|et|où|qui|dont|laquelle|lequel|afin|pour|en|sans|avant|après|laissant|faisant|while|as|and|who|which|where|when|after|before|causing|leaving|allowing|making|only|so|then|with|having|believing|unaware)\b.*/, / (?:tandis qu|alors qu|bien qu|puisqu|avant qu|si bien|afin d|avant d|puis |pendant qu|après avoir|sans savoir|en espérant|while |before |after |so that |when |as ).*/];
function raccourcit(s, max, min = 30) { s = s.replace(/,? (?:mais|but) .*/, m => s.length - m.length >= min ? '' : m); if (s.length <= max) return s; for (const r of COUPES) { const c = s.replace(r, ''); if (c.length <= max && c.length >= min) return c; } const e = s.lastIndexOf(' et ', max), a = s.lastIndexOf(' and ', max), k = Math.max(e, a); if (k >= min) { const w = s.slice(k).trim().split(' ')[1] || ''; if (verbe(w) || verb(w)) return s.slice(0, k); } return ''; }
const melange = (L, h) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const FINI = /(révélé|annoncé|avoué|expliqué|dit|confié|appris|demandé|déclaré|told|said|revealed|explained)( (à|to) [^,]*)?$| (et|ou|de|du|des|à|le|la|les|un|une|que|qui|and|or|the|of|to|a|that|who)$| (mais|but)( [^ ]+)?$/;
/* « Nedry désactive la sécurité » → qui ? + ce qu'il fait */
export function faits(t, G, l = 'fr') {
  const V = l === 'fr' ? verbe : verb, F = G.flatMap(p => p.f.map(f => [f, p])).sort((a, b) => b[0].length - a[0].length), L = phrases(t), out = [], ech = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!F.length) return out; const R = new RegExp('^(?:([^,]{4,48}), )?(' + F.map(x => ech(x[0])).join('|') + ')(?:, [^,]{3,70},)? ((?:ne |n’|se |s’|n’en |ne se |then |later |also |eventually |finally |secretly |reluctantly |accidentally )?)([\\p{Ll}]+)(?= |$)(.*)$', 'u'), nom = new RegExp('(?<![\\p{L}’-])(' + F.map(x => ech(x[0])).join('|') + ')(?![\\p{L}-])', 'gu');
  L.forEach(({ s, k }, i) => {
    const m = s.match(R); if (!m) return; const [, cx, f, pr, v, reste] = m; if (!V(v)) return; const p = F.find(x => x[0] === f)[1];
    if (/^(lui|leur|le|la|les|l’|y|en) /.test(v + reste)) return;
    let q = coupeSuite((pr.replace(/^(then|later|also|eventually|finally) /, '') + v + reste).trim(), V); q = raccourcit(q, 118).replace(/ (?:et|and), .*$/, '').replace(/[,\s]+$/, ''); if (!q || q.length < 30 || FINI.test(q)) return;
    if (/[;:]|\b(ce dernier|cette dernière|celui-ci|celle-ci|ces derniers|ceux-ci|the latter|the former)\b/i.test(q) || /^(est|a) (un|une|le|la|l’|son|sa|en fait|donc|alors)\b/.test(q) || /^is (a|an|the|his|her) /.test(q)) return;
    const cites = new Set((q.match(nom) || []).map(x => F.find(y => y[0] === x)[1])); if (cites.has(p)) return;
    const av = cx && !/\p{Lu}/u.test(cx.slice(1)) && !/\b(il|elle|ils|elles|lui|son|sa|ses|leur|leurs|ce|cette|celui|celle|he|she|they|him|her|his|their|them|this)\b/i.test(cx) && cx.length < 34 && !/^(cependant|toutefois|pourtant|however|meanwhile|instead)$/i.test(cx) ? cx : '';
    out.push({ i, k, p, f, q, av, cites, pos: i / L.length, s });
  });
  return out;
}
export function autres(G, p, evite, n, h) {
  const L = G.filter(x => x !== p && !evite.has(x) && x.c > 0 && !x.f.some(f => p.f.some(y => f.includes(y) || y.includes(f)))), g = L.filter(x => p.g && x.g === p.g), r = L.filter(x => !g.includes(x));
  const nu = z => z.n.toLowerCase().replace(/[^\p{L}\d]/gu, ''), pris = new Set([...L, p].map(nu)), X = (G.hors || []).filter(z => !pris.has(nu(z))); return melange(g.slice(0, 6), h).concat(melange(r.slice(0, 6), h), melange(X.filter(x => x.g === p.g), h), X).filter((x, i, A) => !A.slice(0, i).some(y => y.n.includes(x.n) || x.n.includes(y.n))).slice(0, n);
}
/* toutes les questions d'un texte ; en anglais elles sortent telles quelles (l'appli les traduit ensuite) */
export function questions(t, cast, graine, l = 'fr') {
  const G = personnages(cast, t), D = faits(t, G, l), h = hasard(graine), Q = [], fr = l === 'fr';
  D.forEach(d => { const A = autres(G, d.p, d.cites, 3, h); if (A.length < 3) return; const r = G.indexOf(d.p), n = r < 2 ? 1 : d.p.c > 3 ? 2 : 3; Q.push({ n, q: fr ? `${d.av ? d.av + ', qui' : 'Qui'} ${d.q} ?` : `${d.av ? d.av + ', who' : 'Who'} ${d.q}?`, r: d.p.n, x: A.map(z => z.n), pos: d.pos, g: 'qui', rg: r, m: d.s }); });
  /* l'ordre des scènes */
  const E = D.map(d => ({ e: d.f + ' ' + raccourcit(d.q, 84, 24), pos: d.pos })).filter(d => d.e.length > d.e.indexOf(' ') + 26);
  for (let k = 0; k < 6 && E.length >= 5; k++) {
    const L = [0, 1, 2, 3].map(a => melange(E.slice(Math.floor(a * E.length / 4), Math.floor((a + 1) * E.length / 4)), h)[0]).filter(Boolean), fin = k % 2; if (L.length < 4 || L.some((x, i) => i && x.pos - L[i - 1].pos < .05)) continue;
    const b = L[fin ? 3 : 0]; if (new Set(L.map(x => x.e)).size === 4 && !Q.some(z => z.g === 'ordre' && z.r === b.e && z.f === fin)) Q.push({ n: k < 2 ? 2 : 3, f: fin, q: fin ? 'Laquelle de ces scènes arrive en dernier ?' : 'Laquelle de ces scènes arrive en premier ?', r: b.e, x: L.filter(x => x !== b).map(x => x.e), g: 'ordre', L: L.map(x => x.e), pos: b.pos });
  }
  return { Q, G, D };
}

/* ---------- le quiz complet d'un titre ---------- */
const flou = q => /\b(cela|ceci|cette (demande|idée|proposition|situation|nouvelle)|ce changement|this|these|la jeune (fille|femme)|le jeune homme|l’homme|la femme|ils|elles)\b/i.test(q);
/* trois niveaux : le héros et le début d'abord ; puis les autres personnages ; puis les seconds rôles, la fin et l'ordre des scènes */
export function range(Q) {
  const L = Q.filter(z => z.g === 'qui').map(z => ({ ...z, d: Math.min(z.rg, 9) * .7 + z.pos * 3.4 + (flou(z.q) ? 5 : 0) + (z.q.length > 105 ? .8 : 0) })).sort((a, b) => a.d - b.d), O = Q.filter(z => z.g === 'ordre'), out = [], parNom = {};
  const n = Math.min(24, L.length), par = Math.ceil(n / 3), fait = new Set(); let niv = 1, k = 0;
  const met = max => L.forEach(z => { if (fait.has(z) || niv > 3) return; const c = niv + '|' + z.r; if ((parNom[c] || 0) >= max) return; parNom[c] = (parNom[c] || 0) + 1; fait.add(z); out.push({ ...z, n: niv }); if (++k >= par) { k = 0; niv++; } });
  met(3); if (niv <= 3) met(9);
  O.slice(0, 2).forEach(z => out.push({ ...z, n: 2 })); O.slice(2, 5).forEach(z => out.push({ ...z, n: 3 }));
  return out;
}
const court = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/[\s,;:]+\S*$/, '') + '…';
/* o = { mt, id, api, jget, trad, sais } (sais : jusqu'où la série est vue) → { q: [[niveau, question, bonne, trois fausses, petit mot, 'img' si ce sont des images]], page } */
export async function fabrique(o) {
  const { mt, id, api, jget, trad } = o, tv = mt === 'tv', d = await api(`${mt}/${id}`, { append_to_response: `external_ids,${tv ? 'aggregate_credits' : 'credits'},images,recommendations`, include_image_language: 'fr,en,null' });
  const cast = tv ? ((d.aggregate_credits || {}).cast || []).map(c => ({ ...c, character: ((c.roles || [])[0] || {}).character })) : (d.credits || {}).cast || [], nom = d.title || d.name, h = hasard(+id), q = []; let S = [], page = '', L = 'fr', G = [];
  const prend = (t, l) => { const R = questions(t, cast, +id, l), X = range(R.Q); if (R.G.length > G.length) G = R.G; return X; };
  if (tv) { const sa = o.vu && d.number_of_seasons || o.sais || 1, N = Math.min(sa, 4), T = await Promise.all(Array.from({ length: N }, (_, i) => api(`tv/${id}/season/${sa - N + i + 1}`).catch(() => null))); S = prend(T.flatMap(x => x && x.episodes || []).map(e => e.overview).filter(Boolean).join('\n'), 'fr'); }
  if (S.length < 9) {
    const w = (d.external_ids || {}).wikidata_id, H = w ? await histoire(w, jget) : {}, f = H.fr && H.fr.t.length > 700 ? prend(H.fr.t, 'fr') : [], e = f.length < 9 && H.en && H.en.t.length > 700 ? prend(H.en.t, 'en') : [];
    if (e.length > f.length * 1.4 && e.length > S.length) { S = e; page = H.en.page; L = 'en'; } else if (f.length > S.length) { S = f; page = H.fr.page; }
  }
  if (L === 'en' && S.length) {
    const A = [], ref = []; S.forEach(z => { if (z.g === 'qui') { ref.push([z, 'q']); A.push(z.q); ref.push([z, 'm']); A.push(court(z.m, 230)); } else z.L.forEach((x, i) => { ref.push([z, i]); A.push(x + '.'); }); });
    const F = await trad(A, 'en'); ref.forEach(([z, k], i) => { const x = (F[i] || '').trim(); if (k === 'q') z.q = x.replace(/\s*\?*$/, ' ?'); else if (k === 'm') z.m = x; else z.L[k] = x.replace(/\.$/, ''); if (!x) z.ko = 1; });
    S.forEach(z => { if (z.g === 'ordre') { z.r = z.L[z.f ? 3 : 0]; z.x = z.L.filter(y => y !== z.r); } }); S = S.filter(z => !z.ko && z.x.length === 3);
  }
  S.forEach(z => q.push([z.n, z.q, z.r, ...z.x, z.g === 'ordre' ? 'Dans l’ordre : ' + z.L.map((x, i) => `${i + 1}. ${x}`).join(' · ') : court(z.m, 230) + (/[.!?…]$/.test(z.m) ? '' : '.')]));
  /* de vraies images, et les personnages */
  const R = ((d.recommendations || {}).results || []).filter(x => x.backdrop_path && (x.title || x.name) !== nom && x.id !== +id), V = ((d.images || {}).backdrops || []).filter(x => x.file_path !== d.backdrop_path && !x.iso_639_1 && x.width >= 1280).slice(0, 14);
  if (V.length && R.length >= 3) for (let k = 0; k < Math.min(2, V.length); k++) { const X = melange(R.slice(0, 12), h).slice(0, 3); q.push([k + 1, `Laquelle de ces images vient de « ${nom} » ?`, melange(V, h)[0].file_path, ...X.map(x => x.backdrop_path), 'Les autres viennent de ' + X.map(x => '« ' + (x.title || x.name) + ' »').join(', ') + '.', 'img']); }
  if (G.length > 4 && R.length >= 3) {
    const X = (await Promise.all(R.slice(0, 7).map(x => api(`${x.media_type || mt}/${x.id}/credits`).then(c => { const p = (c.cast || []).slice(0, 3).map(y => ({ t: x.title || x.name, n: net(String(y.character || '')).split(/\s*[/,]\s*/)[0].replace(TITRE, '').trim() })).find(y => y.n.length > 2 && y.n.length < 26 && /^\p{Lu}/u.test(y.n) && !/[#\d]/.test(y.n) && !VAGUE.test(y.n) && !G.some(g => g.n.includes(y.n) || y.n.includes(g.n))); return p; }).catch(() => null)))).filter((x, i, A) => x && A.findIndex(y => y && y.n === x.n) === i);
    const b = melange(G.slice(2, 8), h)[0]; if (b && X.length >= 3) { const x = melange(X, h).slice(0, 3); q.push([1, `Lequel de ces personnages croise-t-on dans « ${nom} » ?`, b.n, ...x.map(y => y.n), x.map(y => `${y.n} : « ${y.t} »`).join(' · ')]); }
  }
  const bon = q.filter(z => new Set(z.slice(2, 6).map(x => x.toLowerCase())).size === 4);
  const nb = k => bon.filter(z => z[0] === k).length, monte = k => { const L = bon.filter(z => z[0] === k && z[7] !== 'img'), z = L.filter(x => /^Laquelle de ces scènes|^Dans quel ordre/.test(x[1])).pop() || L.pop(); if (z) z[0] = k + 1; return !!z; };
  for (let i = 0; i < 14; i++) if (!(nb(3) < 4 && nb(2) > nb(3) ? monte(2) : nb(2) < 4 && nb(1) > nb(2) ? monte(1) : false)) break;
  const lg = ((d.images || {}).logos || []).filter(x => !/\.svg$/.test(x.file_path)), l = lg.find(x => x.iso_639_1 === 'fr') || lg.find(x => x.iso_639_1 === 'en');
  return { q: bon, page: S.length ? page : '', n: nom, b: d.backdrop_path || '', l: l ? l.file_path : '', a: (d.release_date || d.first_air_date || '').slice(0, 4) };
}
