// La grande fiche de la fluidité, et son garde.   node fluidite/garde.mjs  → refait fluidite/FICHE.md et vérifie que rien n'a été enlevé
// Chaque chose faite pour la fluidité est écrite ici, avec un « repère » : un bout de code qui doit toujours être là (avec « ! » devant : qui ne doit jamais revenir). S'il en manque un, la mise en ligne est refusée.
// On AJOUTE une ligne à chaque nouveauté. On n'en enlève jamais. Si un code est récrit, on met à jour son repère, et la chose doit marcher aussi bien qu'avant.
import fs from 'node:fs';
const R = new URL('../', import.meta.url), lit = {}, I = 'index.html', S = 'nocta/son.mjs', A = 'nocta/app.mjs', C = 'nocta/style.css', W = 'sw.js', L = 'nocta/lisse.mjs';
const LISTE = [
  ['🎬 L’image du film', [
    ['26/12/2026', 'Deux bases d’horaires pour les génériques', 'Le bouton existe sur plus d’épisodes. Le lecteur ne lit qu’un petit fichier par série (3 Ko), jamais la base entière, et n’attend jamais plus de 2,5 secondes.', [[I, 'function nf22IntRob(tt,se)'], [I, 'function nf22IntUnis(T,I)']]],
    ['26/12/2026', 'Les boutons « Passer » visent toujours la vidéo du moment', 'Avant, si la version changeait pendant que le bouton était là, le clic partait dans l’ancienne vidéo : rien ne bougeait.', [[I, 'function nf22SautA(z){var v=NF22.v;']]],
    ['26/12/2026', 'Les boutons « Passer » ont leur place à eux', 'Un message du lecteur ne les retarde plus et ne les cache plus.', [[I, 'function nf22Saut(k,q,t,s,f,p)'], [I, 'class="nf22-saut"']]],
    ['26/12/2026', 'La 4K choisie n’est plus écartée à tort', 'Un film léger n’utilise qu’un bout de la Wi-Fi (1,5 Mo/s). Cette petite vitesse était prise pour la limite, et toutes les 4K étaient « trop lourdes » alors que la ligne donnait 6 Mo/s. Seule une vitesse mesurée à fond compte maintenant, une demi-heure. Et le départ d’une 4K n’attend plus 14 secondes d’avance pour rien.', [[S, 'fond()'], [I, 'function nf22Max(v,f)'], [I, 'function nf22Elit(L)'], [I, 'function nf22Elan(z)'], [I, '!nf22Suit(nf22Vite()']]],
    ['26/12/2026', 'On tombe un peu avant la fin du générique, jamais après', 'Pas une seconde de l’épisode n’est ratée, et « Revenir » reste 8 secondes.', [[I, 'function nf22IntFin(x,P)'], [I, "'Revenir'"]]],
    ['24/12/2026', 'Le lissage : la caméra tourne sans accroc', 'Un film a 24 images par seconde, un écran 60 : une image restait 2 tours d’écran, la suivante 3, et ça accrochait. Maintenant chacune reste exactement le même temps (2,5 tours). La carte graphique mélange juste les deux images quand l’écran change au milieu ; rien n’est inventé, le film garde son allure. Il ne sert pas quand ça tombe déjà juste (écran 120, vidéo à 30 ou 60).', [[L, 'export class Cadence'], [L, 'export const utile'], [I, 'function nf22LiVa()'], [I, 'nf22LiVa();if(v._fo===2)']]],
    ['24/12/2026', 'La 4K va tout droit du décodeur à l’écran', 'L’appli ne redessine plus les images 4K : la vidéo s’affiche directement, c’est le chemin le plus léger pour la carte graphique. Mesuré dans la même lecture : 32 images perdues sur 398 sans le lissage, 103 sur 339 avec. Le lissage reste pour la 1080p.', [[I, 'if(v.videoWidth>2200||v.videoHeight>1300)return;']]],
    ['25/12/2026', 'L’épisode suivant est déjà ouvert quand tu cliques', 'Dès que le bouton « Épisode suivant » arrive, la suite commence à s’ouvrir derrière, dans la même version (même qualité, même équipe). Le clic est presque immédiat.', [[I, 'function nf22IntPre(X,c)'], [I, 'function nf22Meme(z)']]],
    ['26/12/2026', 'Le premier film HDR ne gèle plus au début', 'La toute première image HDR oblige Chrome à fabriquer ses calculs de couleurs : tout s’arrêtait 5 secondes, puis encore 4 en passant de la 1080p à la 4K. Un minuscule clip noir les fait fabriquer avant, pendant l’écran de chargement, une seule fois par version de Chrome. Mesuré sur une 4K HDR très lourde : 47 à 55 images perdues au départ avant, 0 sur 1056 après.', [[I, 'function nf22Chaud(f,z)'], [I, 'function nf22ChaudVa()'], [I, 'if(gel?h-c>1600:h-t0>3200)']]],
    ['24/12/2026', 'La 4K choisie reste jusqu’à la fin du film', 'Aucun message ne demande de prendre la 1080p.', [[I, 'NF22.choisi||nf22Voulu()||!nf22Double()'], [I, 'function nf22Voulu(z)'], [I, '!Prendre la 1080p']]],
    ['24/12/2026', 'Le lissage s’enlève avant de gêner, et revient tout seul', 'L’appareil est occupé ailleurs : le film continue sans lui, rien ne se voit. Il revient une minute après, puis cinq. Au démarrage il attend que ce soit calme.', [[I, 'if(k&&NF22.li){nf22LiNon();'], [I, 'if(!d)nf22LiRe(n);'], [L, 'if(D>TROP){'], [L, "arret('cet appareil ne suit pas')"]]],
    ['24/12/2026', 'Les sous-titres et la nouvelle version passent au-dessus du lissage', 'Sinon ils seraient cachés.', [[I, 'insertBefore(e,nf22LiHaut(NF22.v).nextSibling)'], [I, 'nf22LiHaut(A).after(B)']]],
    ['23/12/2026', 'Mac et iPhone : plus d’image blanche ou pixelisée', 'Des films se disent dans un format et en contiennent un autre. On lit le vrai format dans les premières images et on corrige l’étiquette avant de les donner au navigateur.', [[S, 'export class Etiquettes'], [S, 'etiq.corrige(c.data)']]],
    ['24/12/2026', 'Mac et iPhone un peu anciens : les films en Dolby et DTS se lancent', 'Avant la version 26, Safari ne sait pas refabriquer du son : presque toutes les versions françaises échouaient. Le Dolby lui est donné tel quel (Apple le lit tout seul), le reste est converti par la page, sans perte.', [[S, 'export function flacLot'], [S, 'const dolby = async b'], [I, 'function nf22Pourquoi(L)']]],
    ['24/12/2026', 'Beaucoup de monde en même temps', 'Pendant un film, l’appli ne demande presque plus rien à la base en ligne. À partir de 60 comptes, elle relit moins de choses à la fois. Simulé : 1000 personnes et un film chacune tiennent dans la base gratuite ; avant, 100 la dépassaient déjà. Si elle est pleine, les films continuent.', [[I, 'function gdGros()'], [I, 'function gdFilm()'], [I, 'gdGens(allUsers.length-pending.length)']]],
    ['23/12/2026', 'Tout démarre en 1080p, la 4K quand tu la choisis', 'La 4K demande quatre fois plus de travail à l’appareil. La belle 1080p partait donc la première, sur tous les écrans (demandé le 24/12/2026). Depuis le 26/12/2026, à ta demande, c’est la 4K (voir la ligne d’après) ; la version choisie dans « Sources » est toujours retenue pour ce titre.', [[I, 'function nf22Grand(z)'], [I, 'function nf22Veut(z)']]],
    ['26/12/2026', 'Tout démarre dans la plus belle version, la 4K quand elle existe', 'Demandé le 26/12/2026. La 1080p prend sa place toute seule si la connexion ne suit pas, si cet appareil saute des images en 4K, ou sur un téléphone.', [[I, 'function nf22Petit()'], [I, 'r=nf22Voulu(z)?r-60:10700'], [I, 'nf22Q(m0.s)<1440&&!m0.ch&&nf22Grand()']]],
    ['26/12/2026', 'Les fausses versions françaises ne sont plus ouvertes avant la vraie', 'Une version avec dix drapeaux ou plus annonce ses sous-titres, pas son son. Elle passait pour française et s’ouvrait avant la vraie. Mesuré : l’image en 2,5 secondes au lieu de 11,4. Et quand la liste des 4K est là, l’appli n’attend plus 4 secondes.', [[I, 'function nf22Dr(t)'], [I, 'return nf22Dr(t)<10||'], [I, '?1200:4000)&&has(']]],
    ['26/12/2026', 'Une 4K française qui arrive en retard prend la place toute seule', 'Un add-on lent peut la donner après les autres. Avant la première image, elle est lancée directement. Dans les 40 premières secondes, l’échange se fait sans couper le film. Une version choisie à la main n’est jamais remplacée.', [[I, '(!NF22.ok||nf22Double()&&nf22At()-(NF22.start||0)<40)){nf22Change(NF22.list.indexOf(y));return;}']]],
    ['26/12/2026', 'Le film s’ouvre par le relais quand TorBox ferme sa passerelle', 'Sans lecture du fichier, il n’y a ni avance, ni choix de langue, ni son Dolby. Le relais rend l’adresse du fichier ; la vidéo vient toujours de TorBox en direct.', [[I, 'function nf22Lire(M,u,d,q)'], [I, 'function nf22Lien(u)'], [I, 'nf22Lire(M,P.u)']]],
    ['23/12/2026', 'Des images sautent : une version plus facile prend la suite', 'Compté toutes les 5 secondes sur le vrai film. Deux fois de suite plus d’une image sur 25 : on change tout seul, sans coupure. Si tu as choisi la version toi-même, elle reste jusqu’à la fin, sans message.', [[I, 'function nf22Images('], [I, 'if(I.n<2||'], [I, 'NF22.sacN=NF22.imT=NF22.imD=NF22.leA=']]],
    ['23/12/2026', 'Même les petites secousses sont repérées', 'Sur la dernière minute, plus d’une image perdue sur cent à au moins quatre moments : la version plus facile arrive, sans coupure et sans message.', [[I, 'mn>3&&md/mt>.01'], [I, "nf22Change(w,'',1)"]]],
    ['23/12/2026', 'Plus d’images par seconde quand ça existe', 'À qualité et langue égales, une version à 48, 50 ou 60 images par seconde passe devant.', [[I, '59[.]94|60) ?fps']]],
    ['23/12/2026', 'La barre du lecteur ne revient que si tu bouges', 'Elle revenait toute seule après une mini-attente du film, ou quand quelque chose bougeait à l’écran.', [[I, "if(!o.classList.contains('nf22-idle'))wake();});"], [I, 'Math.abs(x-mx)+Math.abs(y-my)']]],
    ['23/12/2026', 'L’appareil se souvient de ce qu’il a du mal à afficher', 'Par genre d’image (taille, format, HDR), pendant deux semaines, puis on redonne sa chance.', [[I, 'function nf22Saute('], [I, "nf22JS('nf22Img',o)"]]],
    ['23/12/2026', 'On évite les formats que la carte graphique ne sait pas lire', 'Le navigateur le dit d’avance ; sinon c’est le processeur qui rame.', [[I, 'decodingInfo({type:']]],
    ['23/12/2026', 'Pas de HDR sur un écran qui n’est pas HDR', 'La carte graphique devrait convertir les couleurs de chaque image. À qualité égale, la version normale passe devant.', [[I, 'function nf22Hdr()']]],
    ['23/12/2026', 'Rien ne se redessine sous les boutons cachés', 'Le temps et la barre s’écrivaient 4 fois par seconde même invisibles.', [[I, "if(!f&&o.classList.contains('nf22-idle'))return;"]]],
    ['23/12/2026', 'Les boutons cachés disparaissent vraiment', 'Avant ils étaient transparents, donc toujours calculés par-dessus le film.', [[I, 'opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s']]],
    ['23/12/2026', 'Ce qui est déjà vu s’efface par gros morceaux', 'Et jamais au milieu d’un groupe d’images.', [[S, 'if (garde > 4)']]],
    ['22/12/2026', 'Le tracker dort pendant un film', 'Ses minuteurs, animations et surveillances s’arrêtent, la page derrière n’est plus dessinée.', [[I, 'nfVeille'], [I, 'nfNatif']]],
    ['23/12/2026', 'L’appli ne se recharge jamais pendant un film', 'Une nouvelle version attend la fin.', [[I, 'if(nf22Occ()){_upd.b=_upd.de=n;return;}'], [I, 'if(!window.CineReprend||!CineReprend.peut()||']]],
    ['26/12/2026', 'Les nouveautés arrivent toutes seules', 'L’appli prend la nouvelle version quand tu ne fais rien, et te remet à la même page, à la même hauteur. Pendant un film : ni rechargement, ni téléchargement.', [[I, 'function updLibre()'], [I, 'function updVa()'], [A, 'revenir(o)']]],
    ['23/12/2026', 'À deux : on se recale en douceur', 'Un petit écart se rattrape à 3 % au lieu de 5 %, ça ne se voit pas.', [[I, 'Math.abs(g)<.35?']]],
  ]],
  ['📶 La connexion', [
    ['22/12/2026', 'Une grande réserve d’avance', 'Le film arrive plus vite qu’on ne le regarde et se range : une coupure ne se voit pas.', [[S, 'export class Avance'], [S, 'async large()']]],
    ['23/12/2026', 'Trois 4K en même temps sur la même connexion', 'Un film qui a déjà de la réserve ralentit son téléchargement et laisse la place aux autres.', [[S, 'patience(n) {'], [S, 'allure() {'], [S, 'this.secondes() > 90']]],
    ['23/12/2026', 'Jusqu’à quatre demandes à la fois quand c’est juste', 'Et elles reviennent si un autre film prend la place.', [[S, 'async renfort(n)'], [S, 'this.doux && t > this.doux']]],
    ['23/12/2026', 'La réserve est rangée par un petit programme à part', 'Écrire sur le disque ne gêne plus l’image.', [[S, 'class Coffre']]],
    ['23/12/2026', 'Une Wi-Fi qui s’écroule se voit tout de suite', 'Une version légère est prête avant la coupure, et la belle revient après.', [[S, 'vif() {'], [S, 'this.frein']]],
    ['23/12/2026', 'Changer de version, de langue ou de source sans coupure', '25 millièmes de seconde au plus.', [[I, 'function nf22Change('], [I, 'function nf22Double()']]],
    ['23/12/2026', 'Avancer ou reculer sans attendre', 'L’endroit montré du doigt arrive déjà, et ce qui est vu reste gardé.', [[S, 'async pointe(p, n)'], [S, 'async recule(a, z)']]],
    ['23/12/2026', 'Image et son lus dans l’ordre du fichier', 'Après un saut, plus besoin de deux gros morceaux avant la première image.', [[S, 'class Fil']]],
    ['23/12/2026', 'La bonne source est retenue', 'Un film déjà lancé repart sans tout rechercher.', [[I, 'function nf22SrcLit(']]],
  ]],
  ['✨ L’appli', [
    ['23/12/2026', 'Un clic qui enregistre calcule trois fois moins', 'Toute la collection était écrite deux fois et relue à chaque clic. Cocher un épisode : 5,5 millièmes de seconde au lieu de 17.', [[I, 's=scrubTexte(s);localStorage.setItem(k,s)'], [I, 'function scrubTexte(s)']]],
    ['23/12/2026', 'Les compteurs du haut ne se réécrivent plus à chaque page', 'Six nombres bougeaient pendant presque une seconde, pile quand la page s’ouvrait.', [[I, 'if(el.textContent===String(target)||el._enc']]],
    ['23/12/2026', 'Une seule inclinaison des affiches sous la souris', 'Il y en avait trois en même temps, dont deux qui faisaient recalculer toute la page à chaque mouvement.', [[I, "var TILT='.movie-card,.duel-card,"], [I, '!window._tiltC'], [I, "!closest('.movie-card,.duel-card');if(!c)return;var r=c.getBoundingClientRect()"]]],
    ['23/12/2026', 'Les animations sans fin sont faites par la carte graphique', 'Lueurs, reflets et cases qui attendent bougent sans redessiner la page. Tout est dans fluidite/fluide.css.', [[I, '<style id="fluide">'], [I, '@keyframes pqGlow{to{scale:1.02}}']]],
    ['23/12/2026', 'Les rangées de « Regarder » loin de l’écran se reposent', 'Elles gardent leur hauteur exacte et reviennent avant qu’on les voie.', [[A, 'const guetL = new IntersectionObserver'], [C, '.row.loin{content-visibility:auto']]],
    ['23/12/2026', 'Les rangées se posent chacune à leur tour', 'Huit d’un coup figeaient « Regarder ».', [[A, 'chacunSonTour']]],
    ['23/12/2026', 'Le bas des longues pages attend', 'Il n’est dessiné que quand on y arrive.', [[I, 'cvs28']]],
    ['23/12/2026', 'Les vidéos de fond attendent que la page soit ouverte', 'Et une seule à la fois.', [[I, 'bgvBientot']]],
    ['23/12/2026', 'Rien ne passe par-dessus un film ou un jeu', 'Le travail « plus tard » attend.', [[I, 'function nf22Occ()']]],
    ['23/12/2026', 'Les affiches hors de l’écran ne sont pas dessinées', 'La collection passe de 26 à 57 images par seconde avec 600 titres.', [[I, 'content-visibility:auto;contain-intrinsic-size:auto 320px']]],
    ['22/12/2026', 'Les petits travaux passent par morceaux', 'Jamais plus de 5 millièmes de seconde d’un coup.', [[I, 'if(performance.now()-z>5)']]],
    ['24/12/2026', 'Le film de « Mon année » est prêt plus vite', 'Sa bande-son se fabrique pendant que les images arrivent, plus après elles : 5 secondes d’attente en moins.', [[I, 'pr.voix.then(function(){return moi===S?bandeSon():null;})'], [I, 'la bande-son se fabrique pendant que les images arrivent']]],
    ['23/12/2026', 'Les actus se préparent quand rien ne bouge', 'La page est prête avant le clic.', [[I, 'les actus sont lues d\'avance']]],
    ['23/12/2026', 'La barre de verre reste seulement dans « Regarder »', 'Elle n’est plus dans le menu de base.', [[I, '!/* BAR31 début */']]],
  ]],
];
/* 🚧 Les limites : ce qui ralentit une page, compté dans tout le code. Une nouveauté ne peut pas en ajouter. Si un nombre baisse, on baisse la limite ; on ne la monte jamais. */
const compte = (x, f) => { let n = 0; for (const k of f) { const t = lit[k] ??= fs.readFileSync(new URL(k, R), 'utf8'); n += typeof x === 'string' ? t.split(x).length - 1 : (t.match(x) || []).length; } return n; }, TOUT = [I, C, A];
const LIMITES = [
  ['« tout s’anime » (transition:all)', () => compte(/transition:\s*all\b/g, TOUT), 0],
  ['animations sans fin qui redessinent la page', () => sansFin().length, 8],
  ['verre flouté (backdrop-filter)', () => compte(/[^-]backdrop-filter:blur/g, TOUT), 45],
  ['page forcée à se recalculer (void … offsetWidth)', () => compte(/void [\w$.\[\]()]*offsetWidth/g, TOUT), 41],
  ['lectures de style (getComputedStyle)', () => compte('getComputedStyle(', TOUT), 24],
  ['écouteurs de la souris sur toute la page', () => compte(/document\.addEventListener\('(?:pointermove|mousemove)'/g, TOUT), 5],
  ['minuteurs de moins d’un dixième de seconde', () => compte(/setInterval\([^;\n]{0,240}?,\s*[1-9]\d?\)/g, TOUT), 1],
  ['règles qui font recalculer toute la page (*+*, div+div)', () => compte(/[\s,>}](?:\*\+\*|div\+div)\s*\{/g, [I, C]), 0],
  ['poids de la page, en Ko', () => Math.ceil(fs.statSync(new URL(I, R)).size / 1024), 5400],
];
/* les animations « infinite » qui changent autre chose qu'un déplacement, une taille, une rotation ou une transparence. La dernière définition d'un nom gagne (fluide.css est posé en dernier) */
function sansFin() {
  const t = TOUT.map(k => lit[k] ??= fs.readFileSync(new URL(k, R), 'utf8')).join('\n'), css = lit['fluidite/fluide.css'] ??= fs.readFileSync(new URL('fluidite/fluide.css', R), 'utf8'), D = {}, vus = new Set(), bon = /^(transform|opacity|translate|scale|rotate|visibility|offset-distance|animation-timing-function)$/;
  const lis = s => { let i = -1; while ((i = s.indexOf('@keyframes ', i + 1)) >= 0) { const a = s.indexOf('{', i); if (a < 0 || a - i > 60) continue; const nom = s.slice(i + 11, a).trim(); let p = 1, j = a + 1; while (p && j < s.length && j - a < 6000) { const c = s[j++]; if (c === '{') p++; else if (c === '}') p--; } if (/^[\w-]+$/.test(nom)) D[nom] = s.slice(a + 1, j); } };
  lis(t); lis(css);
  for (const m of t.matchAll(/animation:([^;}"'\n]{1,300})/g)) for (const b of m[1].split(',')) if (b.includes('infinite')) for (const w of b.split(/\s+/)) if (D[w]) vus.add(w);
  return [...vus].filter(w => (D[w].match(/([a-z-]+)\s*:/g) || []).some(x => !bon.test(x.replace(/\s*:/, ''))));
}
const manque = []; let n = 0;
const md = ['# La grande fiche de la fluidité', '', 'Tout ce qui a été fait pour que Streamly soit fluide. **On n’enlève jamais rien d’ici** : un garde vérifie chaque ligne avant une mise en ligne et la refuse s’il en manque une.', '', 'Cette page est faite par `node fluidite/garde.mjs`. Pour ajouter une ligne, c’est dans ce fichier-là.', ''];
for (const [titre, L] of LISTE) {
  md.push('## ' + titre, '');
  for (const [d, quoi, pourquoi, reperes] of L) {
    n++; md.push(`- **${quoi}** (${d}). ${pourquoi}`);
    for (const [f, x] of reperes) { const t = lit[f] ??= fs.readFileSync(new URL(f, R), 'utf8'); const non = x[0] === '!'; if (t.includes(non ? x.slice(1) : x) === non) manque.push(`${quoi} → « ${x} » ${non ? 'est revenu' : 'n’est plus'} dans ${f}`); }
  }
  md.push('');
}
md.push('## 👀 À savoir', '', '- Un film a 24 images par seconde. Un écran de PC en montre 60 : 24 ne rentre pas juste dans 60, alors une image reste un tout petit peu plus longtemps que la suivante. Quand la caméra tourne vite, un léger tremblement vient de là. C’est pareil sur Netflix ou en Blu-ray sur ce même écran. Depuis le 24/12/2026, le lissage l’enlève sur ordinateur. Une télé réglée sur 24 ou 120 images par seconde ne l’a pas.', '- Ce qui n’est pas normal, c’est une image qui saute ou un arrêt. C’est ça que tout ce qui est au-dessus empêche.', '');
{ const css = fs.readFileSync(new URL('fluidite/fluide.css', R), 'utf8').replace(/\r\n/g, '\n').trim(), p = lit[I].replace(/\r\n/g, '\n'), a = p.indexOf('<style id="fluide">\n'); if (a < 0 || p.slice(a + 20, a + 20 + css.length) !== css) manque.push('fluide.css n’est pas le même dans index.html → node fluidite/pose.mjs'); else if (p.indexOf('<style', a + 20) >= 0) manque.push('fluide.css n’est plus le dernier style de la page → node fluidite/pose.mjs'); }
md.push('', '## 🚧 Les limites', '', 'Ce qui peut ralentir une page est compté. Une nouveauté qui en ajoute est refusée.', '', '| Ce qui est compté | Aujourd’hui | Limite |', '|---|---|---|');
for (const [quoi, f, max] of LIMITES) { const v = f(); if (process.argv.includes('--compte')) console.log(v, quoi); md.push(`| ${quoi} | ${v} | ${max} |`); if (v > max) manque.push(`trop de ${quoi} : ${v}, limite ${max}` + (f.toString().includes('sansFin') ? ' (' + sansFin().join(', ') + ')' : '')); }
fs.writeFileSync(new URL('fluidite/FICHE.md', R), md.join('\n') + '\n');
if (manque.length) { console.log('⛔ fluidité : ' + manque.length + ' chose(s) enlevée(s)\n  ' + manque.join('\n  ')); process.exit(1); }
console.log('✓ fluidité : les ' + n + ' choses sont toujours là');
