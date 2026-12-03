// Mon Ciné Tracker — robot de données (lancé par GitHub Actions toutes les 3 h)
// Produit à la racine du site :
//   news.json         → actus de nombreux sites, traduites en français, étiquetées (officiel / rumeur / spoiler / bande-annonce / box-office)
//   tops.json         → Top 10 officiel Netflix France + tendances par plateforme, box-office mondial, Stremio, avec l'évolution des places
//   tops-history.json → mémoire des classements (pour calculer « +3 places », « 12 jours dans le top »)
// Node 20+ (fetch intégré), aucune dépendance.
import { readFile, writeFile } from 'node:fs/promises';

const TMDB = process.env.TMDB_KEY || '7b414afa4f9c5e683e830f4ed503579f';
const UA = 'Mozilla/5.0 (compatible; CineTrackerBot/1.0; +https://github.com/max65654/cine-tracker)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const today = new Date().toISOString().slice(0, 10);

async function get(url, type = 'text', tries = 2, ms = 30000) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8' }, signal: AbortSignal.timeout(ms) });
      if (!r.ok) throw new Error(r.status + ' ' + url);
      return type === 'json' ? await r.json() : await r.text();
    } catch (e) { if (i === tries - 1) { let h = ''; try { h = new URL(url).host; } catch (_) {} console.warn('⚠️', h, String(e.message || e).slice(0, 160), e.cause && e.cause.code ? '(' + e.cause.code + ')' : ''); return null; } await sleep(1500); }
  }
}
const tmdb = (path, q = '') => get(`https://api.themoviedb.org/3${path}?api_key=${TMDB}&language=fr-FR${q}`, 'json');

/* ======================= ACTUS ======================= */
const SOURCES = [
  { n: 'AlloCiné', u: 'https://www.allocine.fr/rss/news.xml', l: 'fr' },
  { n: 'AlloCiné Séries', u: 'https://www.allocine.fr/rss/news-series.xml', l: 'fr' },
  { n: 'Écran Large', u: 'https://www.ecranlarge.com/rss', l: 'fr' },
  { n: 'CinéSérie', u: 'https://www.cineserie.com/feed/', l: 'fr' },
  { n: 'Première', u: 'https://www.premiere.fr/rss.xml', l: 'fr' },
  { n: 'Serieously', u: 'https://www.serieously.com/feed/', l: 'fr' },
  { n: 'CinéChronicle', u: 'https://www.cinechronicle.com/feed/', l: 'fr' },
  { n: 'Deadline', u: 'https://deadline.com/feed/', l: 'en' },
  { n: 'Variety', u: 'https://variety.com/feed/', l: 'en' },
  { n: 'The Hollywood Reporter', u: 'https://www.hollywoodreporter.com/feed/', l: 'en' },
  { n: 'Screen Rant', u: 'https://screenrant.com/feed/', l: 'en' },
  { n: 'Collider', u: 'https://collider.com/feed/', l: 'en' },
  { n: 'AlloCiné Cinéma', u: 'https://www.allocine.fr/rss/news-cine.xml', l: 'fr' },
  { n: 'Télérama Cinéma', u: 'https://www.telerama.fr/rss/cinema.xml', l: 'fr' },
  { n: 'Konbini Biiinge', u: 'https://biiinge.konbini.com/feed/', l: 'fr' },
  { n: 'Numerama Pop culture', u: 'https://www.numerama.com/pop-culture/feed/', l: 'fr' },
  { n: 'Horreur Québec', u: 'https://horreur.quebec/feed/', l: 'fr', hor: 1 },
  { n: 'Bloody Disgusting', u: 'https://bloody-disgusting.com/feed/', l: 'en', hor: 1 },
  { n: 'Dread Central', u: 'https://www.dreadcentral.com/feed/', l: 'en', hor: 1 },
  { n: 'IndieWire', u: 'https://www.indiewire.com/feed/', l: 'en' },
  { n: '/Film', u: 'https://www.slashfilm.com/feed/', l: 'en' },
  { n: 'JoBlo', u: 'https://www.joblo.com/feed/', l: 'en' },
  { n: 'Den of Geek', u: 'https://www.denofgeek.com/feed/', l: 'en' },
  { n: 'ComingSoon', u: 'https://www.comingsoon.net/feed', l: 'en' },
  { n: 'TVLine', u: 'https://tvline.com/feed/', l: 'en' },
  { n: 'THR Films', u: 'https://www.hollywoodreporter.com/c/movies/feed/', l: 'en' },
  /* ---- ajoutés le 03/12 : plus de sites, du spécialisé (tokusatsu, anime, animation, franchises) aux pros du cinéma ---- */
  // tokusatsu / kaiju
  { n: 'HeroShock', u: 'https://heroshock.com/?feed=rss2', l: 'fr', all: 1 },
  { n: 'Google Actu Toku', u: 'https://news.google.com/rss/search?q=%22Kamen+Rider%22+OR+%22Super+Sentai%22+OR+Ultraman+OR+tokusatsu+OR+%22Power+Rangers%22&hl=fr&gl=FR&ceid=FR:fr', l: 'fr', gn: 1, all: 1, max: 12 },
  { n: 'Google News Toku', u: 'https://news.google.com/rss/search?q=%22Kamen+Rider%22+OR+%22Super+Sentai%22+OR+Ultraman+OR+tokusatsu+OR+%22Power+Rangers%22&hl=en-US&gl=US&ceid=US:en', l: 'en', gn: 1, all: 1, max: 12 },
  { n: 'Google News Kaiju', u: 'https://news.google.com/rss/search?q=Godzilla+OR+kaiju+OR+Gamera+OR+Monarch&hl=en-US&gl=US&ceid=US:en', l: 'en', gn: 1, all: 1, max: 8 },
  // anime / animation
  { n: 'Adala News', u: 'https://adala-news.fr/feed/', l: 'fr', all: 1, max: 10 },
  { n: 'Journal du Japon', u: 'https://www.journaldujapon.com/feed/', l: 'fr', all: 1, max: 6 },
  { n: 'Google Actu Anime', u: 'https://news.google.com/rss/search?q=anime+saison+OR+%22film+d%27animation%22&hl=fr&gl=FR&ceid=FR:fr', l: 'fr', gn: 1, max: 10 },
  { n: 'Anime News Network', u: 'https://www.animenewsnetwork.com/news/rss.xml', l: 'en', all: 1, max: 10 },
  { n: 'Crunchyroll News', u: 'https://cr-news-api-service.prd.crunchyrollsvc.com/v1/en-US/rss', l: 'en', all: 1, max: 10 },
  { n: 'Cartoon Brew', u: 'https://www.cartoonbrew.com/feed', l: 'en', all: 1, max: 8 },
  { n: 'Animation Magazine', u: 'https://www.animationmagazine.net/feed/', l: 'en', all: 1, max: 8 },
  // français : cinéma, séries, critiques, télé
  { n: 'Cineuropa', u: 'https://cineuropa.org/fr/rss/', l: 'fr', max: 10 },
  { n: 'Le Bleu du Miroir', u: 'https://www.lebleudumiroir.fr/feed/', l: 'fr' },
  { n: 'Critikat', u: 'https://www.critikat.com/feed/', l: 'fr', max: 6 },
  { n: 'Cinematraque', u: 'https://www.cinematraque.com/feed/', l: 'fr' },
  { n: 'Journal du Geek', u: 'https://www.journaldugeek.com/feed/', l: 'fr', max: 10 },
  { n: 'Begeek', u: 'https://www.begeek.fr/feed', l: 'fr', max: 6 },
  { n: 'Geek Junior', u: 'https://www.geekjunior.fr/feed/', l: 'fr', max: 4 },
  { n: 'Télé-Loisirs', u: 'https://www.programme-tv.net/rss/news.xml', l: 'fr', max: 10 },
  { n: 'Google Actu Réalisateurs', u: 'https://news.google.com/rss/search?q=r%C3%A9alisateur+OR+r%C3%A9alisatrice+prochain+film&hl=fr&gl=FR&ceid=FR:fr', l: 'fr', gn: 1, max: 10 },
  // anglais : pros du cinéma, séries, pop culture
  { n: 'The Wrap', u: 'https://www.thewrap.com/feed/', l: 'en', max: 10 },
  { n: 'Vulture', u: 'https://feeds.feedburner.com/nymag/vulture', l: 'en', max: 10 },
  { n: "What's on Netflix", u: 'https://www.whats-on-netflix.com/feed/', l: 'en', max: 12 },
  { n: 'Decider', u: 'https://decider.com/feed/', l: 'en', max: 8 },
  { n: 'TV Insider', u: 'https://www.tvinsider.com/feed/', l: 'en', max: 10 },
  { n: 'CinemaBlend', u: 'https://www.cinemablend.com/rss', l: 'en', max: 10 },
  { n: 'The Film Stage', u: 'https://thefilmstage.com/feed/', l: 'en', max: 8 },
  { n: 'No Film School', u: 'https://nofilmschool.com/rss.xml', l: 'en', max: 6 },
  { n: 'The Direct', u: 'https://thedirect.com/rss', l: 'en', max: 10 },
  { n: 'CBR', u: 'https://www.cbr.com/feed/', l: 'en', max: 8 },
  { n: 'Bleeding Cool', u: 'https://bleedingcool.com/feed/', l: 'en', max: 8 },
  { n: 'ComicBook.com', u: 'https://comicbook.com/feed/rss/', l: 'en', max: 10 },
  { n: 'Polygon', u: 'https://www.polygon.com/rss/index.xml', l: 'en', max: 6 },
  { n: 'Gizmodo', u: 'https://gizmodo.com/rss', l: 'en', max: 6 },
  { n: 'GamesRadar+', u: 'https://www.gamesradar.com/feeds/articletype/news/', l: 'en', max: 6 },
  { n: 'Collider Films', u: 'https://collider.com/feed/category/movie-news/', l: 'en', max: 8 },
  // franchises
  { n: 'Star Wars News Net', u: 'https://www.starwarsnewsnet.com/feed', l: 'en', all: 1, max: 6 },
  { n: 'TrekMovie', u: 'https://trekmovie.com/feed/', l: 'en', all: 1, max: 6 },
  { n: 'Winter is Coming', u: 'https://winteriscoming.net/feed/', l: 'en', max: 6 },
  { n: 'MuggleNet', u: 'https://www.mugglenet.com/feed/', l: 'en', all: 1, max: 5 },
  { n: 'The Batman Universe', u: 'https://www.thebatmanuniverse.net/feed/', l: 'en', all: 1, max: 5 },
  { n: 'Inside the Magic', u: 'https://insidethemagic.net/feed/', l: 'en', max: 6 },
  { n: 'Google Actu Séries', u: 'https://news.google.com/rss/search?q=s%C3%A9rie+saison+OR+netflix+OR+%22prime+video%22+OR+disney%2B&hl=fr&gl=FR&ceid=FR:fr', l: 'fr', gn: 1 },
  { n: 'Google Actu Cinéma', u: 'https://news.google.com/rss/search?q=film+cin%C3%A9ma+sortie+OR+bande-annonce&hl=fr&gl=FR&ceid=FR:fr', l: 'fr', gn: 1 }
];
const decode = s => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;|&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const strip = s => decode(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'i')); return m ? m[1] : ''; };
function parseRss(xml, src) {
  const out = [];
  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const x = m[0];
    let t = strip(tag(x, 'title')), link = strip(tag(x, 'link')) || (x.match(/<guid[^>]*>(https?:[^<]+)<\/guid>/i) || [])[1] || '';
    let s = src.n;
    if (src.gn) { const mm = t.match(/^(.*) - ([^-]{2,60})$/); if (mm) { t = mm[1]; s = mm[2]; } }
    const raw = decode(tag(x, 'description') || tag(x, 'content:encoded'));
    /* image de l'article : on écarte les photos d'auteur / avatars, et on remet une adresse complète (certains flux donnent « www.site.com/… » ou « /wp-content/… ») */
    const AVA = /headshot|avatar|gravatar|author|profile[-_]?pic|logo/i;
    const cands = [...x.matchAll(/<media:(?:content|thumbnail)[^>]+url="([^"]+)"/gi)].map(m => m[1])
      .concat((x.match(/<enclosure[^>]+url="([^"]+\.(?:jpe?g|png|webp)[^"]*)"/i) || [])[1] || [], [...(raw + ' ' + decode(tag(x, 'content:encoded'))).matchAll(/<img[^>]+src="([^"]+)"/gi)].map(m => m[1]));
    const absU = u => { u = String(u || '').replace(/&amp;/g, '&').trim(); if (!u || u.startsWith('data:')) return ''; if (u.startsWith('//')) return 'https:' + u; if (/^https?:\/\//i.test(u)) return u;
      try { return new URL(u.startsWith('/') ? u : (/^[\w-]+(\.[\w-]+)+\//.test(u) ? 'https://' + u : u), link || undefined).href; } catch (_) { return ''; } };
    let img = cands.map(absU).filter(Boolean).find(u => !AVA.test(u)) || '';
    const d = Date.parse(strip(tag(x, 'pubDate')) || strip(tag(x, 'dc:date'))) || Date.now();
    let desc = strip(raw); if (src.gn || desc.startsWith(t.slice(0, 30))) desc = '';
    if (t) out.push({ t, d: desc.slice(0, 420), u: link, i: img, s, ts: d, l: src.l, hor: src.hor ? 1 : 0 });
  }
  return out;
}
/* Traduction anglais → français, PAR PAQUETS (25 textes par requête au lieu d'une requête par texte : beaucoup moins de blocages).
   1) Google Traduction (gratuit, sans clé) ; 2) MyMemory en secours, un texte à la fois, les titres d'abord.
   Un échec n'est JAMAIS mis en mémoire : le robot réessaie au passage suivant, et l'appli traduit de toute façon en direct
   ce qui serait resté en anglais (article marqué « en: 1 »). */
async function gBatch(arr) {
  const q = arr.map(s => s.replace(/\s*\n+\s*/g, ' ')).join('\n');
  const j = await get('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fr&dt=t&q=' + encodeURIComponent(q), 'json', 1, 20000);
  if (!j || !Array.isArray(j[0])) return null;
  const out = j[0].map(p => (p && p[0]) || '').join('').split('\n').map(s => s.trim());
  return out.length === arr.length ? out : null;
}
async function mmOne(s) {
  const j = await get('https://api.mymemory.translated.net/get?langpair=en|fr&q=' + encodeURIComponent(s.slice(0, 480)), 'json', 1, 20000);
  const t = j && j.responseData && j.responseData.translatedText;
  return t && !/MYMEMORY WARNING|INVALID|QUERY LENGTH|LIMIT/i.test(t) ? decode(t) : null;
}
async function translateAll(texts) { // → Map(texte anglais → texte français), seulement les réussites
  const out = new Map(), todo = [...new Set(texts.filter(Boolean))];
  let i = 0, gOk = true;
  while (i < todo.length && gOk) {
    const batch = []; let len = 0;
    while (i < todo.length && batch.length < 25 && (len + todo[i].length < 1600 || !batch.length)) { batch.push(todo[i]); len += todo[i].length + 1; i++; }
    const r = await gBatch(batch);
    if (r) batch.forEach((s, k) => { if (r[k] && r[k] !== s) out.set(s, r[k]); });
    else if (batch.length > 1) { // paquet refusé ou mal découpé : on retente ces textes un par un
      let ok = 0;
      for (const s of batch) { const r1 = await gBatch([s]); if (r1 && r1[0] && r1[0] !== s) { out.set(s, r1[0]); ok++; } await sleep(300); if (!ok && batch.indexOf(s) >= 2) break; }
      if (!ok) { gOk = false; i -= batch.length; }
    } else { gOk = false; i -= batch.length; }
    await sleep(400);
  }
  let miss = 0, n = 0; // secours MyMemory (quota gratuit limité : on s'arrête dès qu'il refuse plusieurs fois de suite)
  for (; i < todo.length && n < 80 && miss < 4; i++) { const s = todo[i]; if (out.has(s)) continue; const t = await mmOne(s); n++; if (t && t !== s) { out.set(s, t); miss = 0; } else miss++; await sleep(250); }
  return out;
}
const RX = {
  rumeur: /\b(rumeurs?|selon (nos|des|plusieurs) (informations|sources)|d'apr[èe]s (nos|des|plusieurs) sources|serait en (pourparlers|discussions?|n[ée]gociations?)|pourrait (revenir|rejoindre|jouer|incarner|[êe]tre annul[ée]e?)|en pourparlers|en n[ée]gociations?|insider|leak(ed)?|fuites?|reportedly|rumou?red|in (early )?talks|being eyed|is eyeing|could return|may return)\b/i,
  officiel: /\b(officiel|officiellement|confirm[ée]|annonc[ée]|d[ée]voil[ée]|date de sortie|officially|confirmed|announced|renouvel[ée]|renewed|bande-annonce officielle|official trailer)/i,
  spoiler: /\b(spoilers?|explication de la fin|fin expliqu[ée]e|ending explained|twist final|plot twist|cliffhanger|qui est le tueur|r[ée]v[ée]lation finale|ce qui vous attend)\b|\b(meurt|mort|tu[ée]e?|dies|killed|death)\b.{0,50}\b(saison|[ée]pisode|s[ée]rie|season|episode|finale)\b/i,
  ba: /\b(bande[- ]annonce|teaser|trailer|premi[èe]res? images)/i,
  bo: /\b(box[- ]office|entr[ée]es|recettes|millions de dollars|record d'audience)/i
};
// un article doit parler de cinéma, de séries ou de streaming (les sites généralistes publient aussi d'autres sujets)
const CINE = /\b(films?|cin[ée](ma|aste)?|s[ée]ries?|saisons?|[ée]pisodes?|netflix|prime video|disney\+?|canal\+|hbo|max|apple tv|paramount|crunchyroll|bande[- ]annonce|teaser|trailer|acteurs?|actrices?|r[ée]alisat|casting|box[- ]office|streaming|anim[ée]|marvel|star wars|pixar|ghibli|oscars?|c[ée]sar|cannes|sundance|venise|movies?|tv (show|series)|showrunner|sequel|prequel|remake|reboot|spin-?off|biopic|horreur|horror|thriller|documentaire|sitcom|blockbuster|studio|warner|universal|sony pictures|a24|lionsgate)\b/i;
const OFF = /\b(vpn|box tv|forfait|smartphone|pr[ée]nom|recette de cuisine|horoscope|m[ée]t[ée]o|bourse|imp[ôo]ts?|ligue 1|football|nba|nfl|élection|election|bitcoin)\b/i;
/* événements (Comic-Con, CCXP, D23, Tudum, Annecy…) : pendant leurs dates, le robot va chercher lui-même leurs actus (FR + EN)
   pour le fil EN DIRECT de l'appli (sans les relais du navigateur, souvent en panne). Mêmes dates que dans l'appli. */
const EVENTS = [['Comic-Con de San Diego', '"Comic-Con" panel', [7, 14, 7, 29]], ['New York Comic Con', '"New York Comic Con"', [10, 6, 10, 14]], ['CCXP', 'CCXP', [11, 28, 12, 9]],
  ['D23', 'D23 Disney', [8, 7, 8, 18]], ["Festival d'Annecy", "Festival d'Annecy", [6, 7, 6, 28]], ['Festival de Cannes', '"Festival de Cannes"', [5, 11, 5, 25]], ['CinemaCon', 'CinemaCon', [3, 29, 4, 17]],
  ['Oscars', 'Oscars nominations OR cérémonie', [1, 19, 1, 27]], ['Oscars', 'Oscars', [3, 1, 3, 18]], ['Golden Globes', '"Golden Globes"', [1, 3, 1, 13]], ['Emmy Awards', '"Emmy Awards"', [9, 9, 9, 22]], ['Mostra de Venise', '"Mostra de Venise" OR "Venice Film Festival"', [8, 26, 9, 9]]];
function eventSources() {
  const now = new Date(), y = now.getFullYear(), out = [];
  for (const [n, q, w] of EVENTS) { const a = new Date(y, w[0] - 1, w[1]), b = new Date(y, w[2] - 1, w[3], 23, 59); if (now < a || now > b) continue;
    const qq = encodeURIComponent(q + ' when:3d');
    out.push({ n: 'Google Actu ' + n, u: 'https://news.google.com/rss/search?q=' + qq + '&hl=fr&gl=FR&ceid=FR:fr', l: 'fr', gn: 1, ev: 1 });
    out.push({ n: 'Google News ' + n, u: 'https://news.google.com/rss/search?q=' + qq + '&hl=en-US&gl=US&ceid=US:en', l: 'en', gn: 1, ev: 1 }); }
  return out;
}
async function buildNews() {
  let all = [];
  for (const s of SOURCES.concat(eventSources())) {
    const xml = await get(s.u); if (!xml) continue;
    const l = parseRss(xml, s).slice(0, s.gn ? 30 : 20).filter(x => { const t = x.t + ' ' + x.d; return (s.hor || s.ev || s.all || CINE.test(t)) && !OFF.test(x.t); }).slice(0, s.max || 20);
    console.log(`📰 ${s.n}: ${l.length}`); all = all.concat(l);
  }
  const seen = new Set(), weekAgo = Date.now() - 3 * 864e5;
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2).slice(0, 7).join(' ');
  all = all.filter(x => x.ts > weekAgo && x.ts < Date.now() + 36e5).sort((a, b) => b.ts - a.ts).filter(x => { const k = norm(x.t); if (!k || seen.has(k)) return false; seen.add(k); return true; }).slice(0, 550);
  // traduction des articles anglais (titre + résumé), avec mémoire pour ne pas retraduire.
  // On ne réutilise que les VRAIES traductions (les anciens échecs, où le « français » était resté identique à l'anglais, sont retentés).
  let cache = {}; try { cache = JSON.parse(await readFile('news.json', 'utf8')).tr || {}; } catch (_) {}
  const tr = {}, need = [];
  for (const x of all) {
    if (x.l !== 'en') continue;
    const key = x.u || x.t, c = cache[key];
    if (c && c.t && c.o && c.t !== c.o) { x.o = x.t; x.t = c.t; x.d = c.d || x.d; tr[key] = c; continue; }
    need.push(x);
  }
  // les titres passent en premier (si le quota s'épuise, ce sont eux qui comptent le plus)
  const done = await translateAll([...need.map(x => x.t), ...need.map(x => x.d).filter(Boolean)]);
  for (const x of need) {
    const key = x.u || x.t, t = done.get(x.t);
    if (t) { const d = x.d ? (done.get(x.d) || x.d) : ''; x.o = x.t; x.t = t; x.d = d; tr[key] = { t, d, o: x.o }; }
    else x.en = 1; // pas traduit cette fois : l'appli le traduira en direct, et le robot réessaiera au prochain passage
  }
  console.log(`🌍 traduction : ${need.length - need.filter(x => x.en).length}/${need.length} nouveaux articles anglais traduits (${done.size} textes)`);
  for (const x of all) {
    const txt = (x.o || '') + ' ' + x.t + ' ' + x.d, k = [];
    if (RX.officiel.test(txt)) k.push('officiel'); else if (RX.rumeur.test(txt)) k.push('rumeur');
    if (RX.ba.test(txt)) k.push('ba'); if (RX.bo.test(txt)) k.push('bo');
    if (x.hor || /(horreur|horror|slasher|[ée]pouvante|possession|exorcis|zombie|found footage)/i.test(txt)) k.push('horreur');
    delete x.hor;
    x.k = k; delete x.l;
  }
  return { updated: new Date().toISOString(), items: all, tr, yt: await youtube(), ytx: await ytExtras() };
}

/* ======================= 🎮 LES ACTEURS S'AMUSENT / INTERVIEWS / MAKING-OF (recherche YouTube sur les séries du moment) ======================= */
function ytSearchParse(html) {
  const m = html && html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/); if (!m) return [];
  let d; try { d = JSON.parse(m[1]); } catch (_) { return []; }
  const out = [];
  (function walk(o) { if (!o || typeof o !== 'object') return; if (o.videoRenderer) { const v = o.videoRenderer; out.push({ vid: v.videoId, t: ((v.title && v.title.runs) || []).map(r => r.text).join(''), ch: ((v.ownerText && v.ownerText.runs) || [])[0]?.text || '', ago: (v.publishedTimeText && v.publishedTimeText.simpleText) || '', len: (v.lengthText && v.lengthText.simpleText) || '' }); return; }
    for (const k in o) walk(o[k]); })(d);
  return out.filter(v => v.vid && v.t);
}
async function ytExtras() {
  let tops = null; try { tops = JSON.parse(await readFile('tops.json', 'utf8')); } catch (_) {}
  const names = new Set();
  const fromList = l => (l || []).slice(0, 5).forEach(x => { if (x && x.t) names.add(x.t); });
  if (tops) { fromList(tops.nfday && tops.nfday.tv); fromList(tops.netflix && tops.netflix.tv); Object.values(tops.prov || {}).forEach(p => fromList((p && p.tv || []).slice(0, 2))); }
  const KIND = [['jeu', 'cast plays game', /\b(plays?|game|quiz|test|challenge|lie detector|who('s| is) most likely|guess|trivia|vs\.?|battle|jeu|jouent|défi|teste)\b/i],
                ['itw', 'cast interview', /\b(interview|entretien|talks?|junket|q&a|conversation|discuss|reveal|parle|rencontre)\b/i],
                ['bts', 'behind the scenes making of', /\b(behind the scenes|making of|bts|coulisses|tournage|featurette|vfx|set visit)\b/i]];
  const n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const out = [], seen = new Set(); let ytFails = 0;
  /* recherches YouTube : un navigateur ordinaire, au calme (1,2 s entre deux), 3 essais espacés ; avant, 42 recherches à 0,4 s d'écart finissaient en « fetch failed » */
  const ytGet = async url => { for (let i = 0; i < 3; i++) { await sleep(1200 + i * 2500);
      try { const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept-Language': 'fr-FR,fr;q=0.9' }, signal: AbortSignal.timeout(25000) }); if (r.ok) return await r.text(); } catch (_) {} }
    console.warn('⚠️ YouTube recherche indisponible'); return null; };
  for (const name of [...names].slice(0, 14)) {
    const key = n(name).split(' ').filter(w => w.length > 2).slice(0, 3).join(' ') || n(name); if (!key) continue;
    for (const [kind, q, rx] of KIND) {
      if (ytFails >= 4) break; // YouTube nous freine : on s'arrête là pour ce passage plutôt que d'enchaîner les échecs
      const html = await ytGet('https://www.youtube.com/results?hl=fr&gl=FR&search_query=' + encodeURIComponent('"' + name + '" ' + q) + '&sp=EgIQAQ%253D%253D');
      if (!html) { ytFails++; continue; } ytFails = 0;
      const full = n(name), CTX = /(cast|casting|netflix|series|serie|série|season|saison|episode|épisode|actors?|actrices?|acteurs?|showrunner|tudum)/i, OFF = /(netflix|prime video|disney|hbo|max|canal|apple tv|paramount|allocin|konbini|vanity fair|wired|buzzfeed|glamour|gq|vogue|variety|hollywood reporter|entertainment weekly|collider|ign)/i;
      /* titre court ou mot courant (FROM, You, Lupin…) : il faut « cast of FROM », « FROM saison 2 », ou le titre en tête sur une chaîne officielle */
      const shortT = full.length <= 5 || full.split(' ').length === 1 && /^(from|you|dark|house|lost|the|ted|monk|scrubs|heroes|friends|smash|bones|castle)$/.test(full);
      const strongT = v => { const t = ' ' + n(v.t) + ' '; return new RegExp('(cast of|casting de|stars? of|acteurs de) ' + full + ' ').test(t) || new RegExp(' ' + full + ' (season|saison|series|serie|s\d)').test(t) || (OFF.test(v.ch) && t.startsWith(' ' + full + ' ')); };
      const L = ytSearchParse(html).filter(v => (' ' + n(v.t) + ' ').includes(' ' + full + ' ') && (!shortT || strongT(v)) && (CTX.test(v.t) || OFF.test(v.ch)) && rx.test(v.t) && !/(full episode|episode complet|streaming|gratuit|free|reaction|réaction|review|recap|résumé|explained|expliqu)/i.test(v.t)).slice(0, 4);
      for (const v of L) { if (seen.has(v.vid)) continue; seen.add(v.vid); out.push({ q: name, kind, ...v }); }
    }
  }
  console.log(`🎮 YouTube coulisses/interviews/jeux : ${out.length} vidéos sur ${names.size} séries`);
  return out;
}

/* ======================= CHAÎNES YOUTUBE (lues ici car les relais publics du navigateur ne marchent plus) ======================= */
const YT = [{ h: 'FilmsActu', id: 'UC_i8X3p8oZNaik8X513Zn1Q' }, { h: 'matteosapin' }, { h: 'landri_', id: 'UCoUwu6fnB6xYt4f1rPwHHQw' }, { h: 'marvelfr' }, { h: 'Regelegorila', id: 'UCouHAi3jWpC8lAqsoeM_zOA' }];
async function youtube() {
  const out = [];
  for (const c of YT) {
    let id = c.id;
    if (!id) { const html = await get('https://www.youtube.com/@' + c.h); id = html && ((html.match(/"externalId":"(UC[\w-]{22})"/) || html.match(/<meta itemprop="identifier" content="(UC[\w-]{22})"/) || html.match(/"channelId":"(UC[\w-]{22})"/) || [])[1]); }
    if (!id) { console.log(`📺 @${c.h}: introuvable`); continue; }
    const xml = await get('https://www.youtube.com/feeds/videos.xml?channel_id=' + id); if (!xml) continue;
    const name = strip(tag(xml, 'title')) || c.h; let n = 0;
    for (const m of xml.matchAll(/<entry>[\s\S]*?<\/entry>/gi)) {
      const x = m[0], vid = strip(tag(x, 'yt:videoId')); if (!vid) continue;
      const link = (x.match(/<link[^>]+href="([^"]+)"/) || [])[1] || '';
      out.push({ vid, cid: id, h: c.h, ch: name, t: strip(tag(x, 'title')), d: strip(tag(x, 'media:description')).slice(0, 600), ts: Date.parse(strip(tag(x, 'published'))) || Date.now(), short: /\/shorts\//.test(link) ? 1 : 0 }); n++;
    }
    console.log(`📺 ${name}: ${n} vidéos`);
  }
  return out;
}

/* ======================= TOPS ======================= */
const tmdbCache = new Map();
async function findTmdb(title, kind) { // kind : 'movie' | 'tv'
  const k = kind + ':' + title; if (tmdbCache.has(k)) return tmdbCache.get(k);
  const q = title.replace(/:\s*(Season|Saison|Limited Series|Partie|Part|Volume)\b.*$/i, '').trim();
  // titres Netflix du moment : on préfère le titre exact (VO ou VF) et une sortie récente, pas le premier résultat venu
  const nn = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const pickBest = R => { const now = Date.now(); return (R || []).slice(0, 12).map(x => { const dt = Date.parse(x.release_date || x.first_air_date || '') || 0; let sc = Math.log10((x.popularity || 0) + 1) * 10;
      if (nn(x.title || x.name) === nn(q) || nn(x.original_title || x.original_name) === nn(q)) sc += 100; if (dt && now - dt < 2 * 365 * 864e5) sc += 60; else if (dt && now - dt < 6 * 365 * 864e5) sc += 15; return { x, sc }; })
    .sort((a, b) => b.sc - a.sc).map(o => o.x)[0]; };
  let d = await tmdb(`/search/${kind}`, '&query=' + encodeURIComponent(q));
  let r = pickBest(d && d.results);
  if (!r) { d = await tmdb('/search/multi', '&query=' + encodeURIComponent(q)); r = d && d.results && d.results.find(x => x.media_type === 'movie' || x.media_type === 'tv'); if (r) kind = r.media_type; }
  const out = r ? { id: r.id, mt: kind, t: r.title || r.name || title, p: r.poster_path || '', b: r.backdrop_path || '' } : null;
  tmdbCache.set(k, out); await sleep(60); return out;
}
const slim = (r, mt) => ({ id: r.id, mt, t: r.title || r.name, p: r.poster_path || '', b: r.backdrop_path || '' });

let NFTSV = '';
/* Tendances du jour sur la page publique de Netflix France (liste officielle « Tendances actuelles », mise à jour par Netflix) */
async function netflixTrending() {
  /* Netflix sert deux versions de la page au hasard : on réessaie jusqu'à tomber sur la liste, et on sait lire les deux */
  const H = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept': 'text/html', 'Accept-Language': 'fr-FR,fr;q=0.9' };
  const dec = x => x.replace(/\\x([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\u([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, '$1');
  const got = [];
  for (let k = 0; k < 8; k++) {
    let html = '';
    try { const r = await fetch('https://www.netflix.com/fr/', { headers: H, signal: AbortSignal.timeout(60000) }); if (r.ok) html = await r.text(); } catch (_) {}
    if (!html) { await sleep(1500); continue; }
    let i = html.indexOf('"trending":{"__typename":"GrowthVideoCollections"'); if (i < 0) i = html.indexOf('TRENDING_NOW');
    if (i < 0) { await sleep(1500); continue; }
    const seg = html.slice(i, i + 40000), order = [], seen = {};
    for (const m of seg.matchAll(/(Show|Movie)[^0-9]{0,40}?videoId[^0-9]{1,12}(\d+)/g)) { if (seen[m[2]]) continue; seen[m[2]] = 1; order.push([m[1], m[2]]); if (order.length >= 10) break; }
    const out = [];
    for (const [ty, id] of order) {
      const m = html.match(new RegExp('"videoId":' + id + ',"title":"((?:[^"\\\\]|\\\\.)*)"'));
      if (m) out.push({ cat: ty === 'Show' ? 'tv' : 'films', t: dec(m[1]) });
    }
    if (out.length) { got.push(out); if (got.length >= 3) break; }
    await sleep(1500);
  }
  if (!got.length) { console.log('📈 Netflix tendances : liste introuvable'); return []; }
  /* la liste change d'un chargement à l'autre : on additionne les places de chaque lecture pour un ordre stable */
  const S = {};
  got.forEach(L => L.forEach((x, i) => { const k = x.cat + '|' + x.t.toLowerCase(); if (!S[k]) S[k] = { ...x, sc: 0 }; S[k].sc += 11 - i; }));
  const merged = Object.values(S).sort((a, b) => b.sc - a.sc).map(({ sc, ...x }) => x);
  console.log(`📈 Netflix tendances du jour : ${merged.length} titres (${got.length} lectures)`); return merged;
}
/* Top 10 Netflix France DU JOUR :
   1) relevé à la main (netflix-day.json) s'il a moins de 12 h — le top change environ toutes les 10 h ;
   2) sinon calculé tout seul à chaque passage du robot : tendances du jour Netflix + classement du jour JustWatch + top 10 officiel de la semaine */
async function netflixDay(weekly, prov) {
  let j = null; try { j = JSON.parse(await readFile('netflix-day.json', 'utf8')); } catch (_) {}
  const at = j && Date.parse(j.at);
  let man = null;
  if (at && Date.now() - at < 12 * 36e5) {
    const out = man = { at: new Date(at).toISOString(), tv: [], films: [] };
    for (const [cat, mt] of [['tv', 'tv'], ['films', 'movie']]) {
      let i = 0;
      for (const t of (j[cat] || []).slice(0, 10)) { i++;
        const d = await tmdb(`/search/${mt}`, '&region=FR&query=' + encodeURIComponent(t)); await sleep(60);
        const R = ((d && d.results) || []).slice(0, 8), n = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
        const r = R.find(x => n(x.title || x.name) === n(t) || n(x.original_title || x.original_name) === n(t)) || R.slice(0, 5).sort((a, b) => (b.popularity || 0) - (a.popularity || 0))[0];
        out[cat].push(r ? { r: i, ...slim(r, mt), t: r.title || r.name || t } : { r: i, id: 0, mt, t, p: '' });
      }
    }
    console.log(`📝 Netflix du jour (relevé) : ${out.tv.length} séries, ${out.films.length} films`);
    if (out.tv.length && out.films.length) return out;
  }
  const trend = await netflixTrending(), out = { at: new Date().toISOString(), auto: 1, tv: [], films: [] };
  for (const cat of ['tv', 'films']) {
    const mt = cat === 'tv' ? 'tv' : 'movie', S = {};
    const add = (x, pts, why) => { if (!x || !x.id) return; const k = x.id; if (!S[k]) S[k] = { x: { id: x.id, mt, t: x.t, p: x.p || '', b: x.b || '' }, sc: 0, why: [] }; S[k].sc += pts; S[k].why.push(why); };
    let pos = 0;
    for (const x of trend.filter(y => y.cat === cat)) { pos++; const m = await findTmdb(x.t, mt); if (m && m.mt === mt) add({ ...m, t: m.t || x.t }, 40 - 3 * pos, 'tr'); }
    for (const x of ((prov && prov.netflix && prov.netflix[cat]) || [])) if (x.jw && x.jw <= 60) add(x, 30 - x.jw / 2, 'jw');
    for (const x of ((weekly && weekly[cat]) || [])) add(x, 20 - 1.5 * (x.r || 10), 'wk');
    out[cat] = Object.values(S).sort((a, b) => b.sc - a.sc).slice(0, 10).map((o, i) => ({ r: i + 1, ...o.x, day: 1 }));
  }
  console.log(`🧮 Netflix du jour (calculé) : ${out.tv.length} séries, ${out.films.length} films`);
  /* relevé à la main incomplet (que les séries, par ex.) : la catégorie manquante vient du calcul */
  if (man) { for (const cat of ['tv', 'films']) if (!man[cat].length) man[cat] = out[cat]; return man; }
  return (out.tv.length || out.films.length) ? out : null;
}
/* 🔁 Séries Netflix renouvelées (What's on Netflix : liste tenue à jour à la main par leur rédaction) — relu au plus 1 fois par jour */
async function wonRenewed(prev) {
  if (prev && prev.v === 2 && prev.at && Date.now() - Date.parse(prev.at) < 20 * 36e5 && (prev.items || []).length) return prev; // v2 : notes en français + « tournage prévu »
  let html = '';
  try { const r = await fetch('https://www.whats-on-netflix.com/coming-soon/renewed-netflix-series-2027/', { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9' }, signal: AbortSignal.timeout(40000) }); if (r.ok) html = await r.text(); } catch (_) {}
  if (!html) { console.warn('⚠️ What\'s on Netflix indisponible'); return prev || null; }
  const dec = t => decode(String(t || '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const out = [], seen = new Set();
  const a = html.indexOf('Returning English Language Netflix Shows'), b = html.indexOf('Newest Articles');
  const body = html.slice(a > 0 ? a : 0, b > a ? b : undefined);
  for (const m of body.matchAll(/<li>\s*<strong>([\s\S]*?)<\/strong>([\s\S]*?)<\/li>/gi)) {
    const head = dec(m[1]), note = dec(m[2]).replace(/^[\s\-–—�]+/, '');
    const hm = head.match(/^(.*?)\s*\(([^)]*)\)\s*$/); const t = (hm ? hm[1] : head).trim(), sea = hm ? hm[2].trim().replace(/^Seasons?\s*/i, '').trim() : '';
    if (!t || t.length < 2 || seen.has(t.toLowerCase())) continue; seen.add(t.toLowerCase());
    const n = note.toLowerCase();
    /* « Filming begins in January 2027 » / « Filming from March 2027 » = tournage PRÉVU (pas encore commencé) ;
       si le mois annoncé est déjà passé, c'est qu'il tourne maintenant */
    const MO = { january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11 };
    const fut = n.match(/(filming|production|shooting)\s+(begins|starts|start|from|is set to (begin|start)|set to (begin|start)|scheduled|expected to (begin|start))[^.]*?\b(january|february|march|april|may|june|july|august|september|october|november|december|early|mid|late|spring|summer|fall|autumn|winter)?\s*(20\d\d)?/);
    let planned = false;
    if (fut) { const mo = fut[6], yr = +(fut[7] || 0); if (yr) { const start = new Date(yr, MO[mo] !== undefined ? MO[mo] : 0, 1); planned = start > new Date(); } else planned = true; }
    const st = /production wrapped|wrapped|filming (has )?wrapped/.test(n) ? 'wrapped' : /confirmed for [a-z]+ \d|release date|confirmed for \w+ \d{1,2}/.test(n) ? 'dated' : planned ? 'planned' : /in production|filming|shooting/.test(n) ? 'prod' : /final season/.test(n) ? 'final' : 'renewed';
    out.push({ t, s: sea.replace(/\s+and\s+|\s*&\s*/gi, ' et '), n: note.slice(0, 160), st });
  }
  for (const x of out.slice(0, 160)) { const m = await findTmdb(x.t, 'tv'); if (m && m.mt === 'tv') { x.id = m.id; x.p = m.p || ''; x.fr = m.t; } }
  /* notes traduites en français (par paquets de 25) */
  const withN = out.filter(x => x.n);
  for (let i = 0; i < withN.length; i += 25) { const part = withN.slice(i, i + 25); const tr = await gBatch(part.map(x => x.n)).catch(() => null); if (tr) part.forEach((x, k) => { if (tr[k]) x.n = tr[k]; }); await sleep(400); }
  console.log(`🔁 What's on Netflix : ${out.length} séries renouvelées (${out.filter(x => x.id).length} retrouvées sur TMDB)`);
  return out.length ? { v: 2, at: new Date().toISOString(), src: "What's on Netflix", items: out } : (prev || null);
}
/* 🌍 Dans combien de pays chaque titre est n°1 / dans le top 10, ses vues dans le monde et ses records (données officielles Netflix) */
async function netflixWorld() {
  if (!NFTSV) return null;
  const rows = []; let w0 = '';
  for (const line of NFTSV.split('\n')) { const c = line.split('\t'); if (c.length < 8 || c[0] === 'country_name') continue; if (c[2] > w0) w0 = c[2]; rows.push(c); }
  const by = {};
  for (const c of rows) { if (c[2] !== w0) continue; const k = c[5] + '|' + c[6]; const o = by[k] = by[k] || { t: c[5], s: c[6] !== 'N/A' ? c[6] : '', cat: c[3] === 'TV' ? 'tv' : 'films', n1: [], n10: 0 }; o.n10++; if (+c[4] === 1) o.n1.push(c[1]); }
  const glob = await get('https://www.netflix.com/tudum/top10/data/all-weeks-global.tsv', 'text', 2, 120000) || '';
  const G = {}, hist = {};
  for (const line of glob.split('\n')) { const c = line.split('\t'); if (c.length < 9 || c[0] === 'week') continue;
    const k = c[3] + '|' + c[4]; if (c[0] === w0) G[k] = { gr: +c[2], gc: c[1], hours: +c[5] || 0, views: +c[7] || 0, cw: +c[8] || 1 };
    if (+c[7] > 0) { const h = hist[c[1]] = hist[c[1]] || []; h.push(+c[7]); } }
  const mp = {}; const most = await get('https://www.netflix.com/tudum/top10/data/most-popular.tsv', 'text', 2, 60000) || '';
  for (const line of most.split('\n')) { const c = line.split('\t'); if (c.length < 7 || c[0] === 'category') continue; mp[c[2] + '|' + c[3]] = { rank: +c[1], cat: c[0], views: +c[6] || 0 }; }
  const L = Object.values(by).map(o => { const k = o.t + '|' + (o.s || 'N/A'), g = G[k] || G[o.t + '|N/A'] || null; const x = { ...o, ...(g || {}) };
      if (g && g.views) { const h = (hist[g.gc] || []).filter(v => v > 0).sort((a, b) => b - a); const pos = h.indexOf(g.views); if (pos >= 0 && pos < 20) x.rec = pos + 1; } // place parmi toutes les semaines publiées
      const m = mp[k] || mp[o.t + '|N/A']; if (m) x.mp = m; return x; })
    .sort((a, b) => b.n1.length - a.n1.length || b.n10 - a.n10).slice(0, 24);
  for (const x of L) { const m = await findTmdb(x.t, x.cat === 'tv' ? 'tv' : 'movie'); if (m) Object.assign(x, { id: m.id, mt: m.mt, p: m.p, b: m.b, fr: m.t }); }
  console.log(`🌍 Netflix monde semaine ${w0}: ${L.length} titres (n°1 dans ${L[0] ? L[0].n1.length : 0} pays pour le premier)`);
  return { week: w0, items: L };
}
async function netflix() {
  const tsv = await get('https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv', 'text', 3, 180000);
  if (!tsv) return null; NFTSV = tsv;
  const rows = [];
  for (const line of tsv.split('\n')) { if (!line.startsWith('France\t')) continue; const c = line.split('\t'); rows.push({ week: c[2], cat: c[3], rank: +c[4], title: c[5], season: c[6], weeks: +c[7] || 1 }); }
  const weeks = [...new Set(rows.map(r => r.week))].sort().reverse(); if (!weeks.length) return null;
  const [w0, w1] = weeks, out = { week: w0, films: [], tv: [] };
  for (const cat of ['Films', 'TV']) {
    const cur = rows.filter(r => r.week === w0 && r.cat === cat).sort((a, b) => a.rank - b.rank);
    const prev = rows.filter(r => r.week === w1 && r.cat === cat);
    for (const r of cur) {
      const pr = prev.find(x => x.title === r.title);
      const m = await findTmdb(r.title, cat === 'TV' ? 'tv' : 'movie');
      (cat === 'TV' ? out.tv : out.films).push({ r: r.rank, p0: pr ? pr.rank : 0, w: r.weeks, s: r.season !== 'N/A' ? r.season : '', ...(m || { t: r.title }) });
    }
  }
  console.log(`🔴 Netflix France semaine ${w0}: ${out.films.length} films, ${out.tv.length} séries`);
  return out;
}
const PROVIDERS = [{ k: 'netflix', n: 'Netflix', id: 8 }, { k: 'prime', n: 'Prime Video', id: 119 }, { k: 'disney', n: 'Disney+', id: 337 }, { k: 'canal', n: 'Canal+', id: 381 }, { k: 'max', n: 'Max', id: 1899 }, { k: 'apple', n: 'Apple TV+', id: 350 }, { k: 'paramount', n: 'Paramount+', id: 531 }];
// Tendances DU JOUR par plateforme : les titres les plus regardés aujourd'hui (TMDB, mis à jour en continu),
// rangés par plateforme selon où ils sont disponibles en abonnement EN FRANCE. Complété par la popularité de la plateforme si besoin.
/* Classement DU JOUR en France (JustWatch, mis à jour plusieurs fois par jour), filtré plateforme par plateforme */
const JW = { netflix: ['nfx', 'nfa'], prime: ['prv'], disney: ['dnp'], canal: ['cpd', 'cns'], max: ['mxx'], apple: ['atp'], paramount: ['pmp', 'ppp'], tf1: ['tf1'], m6: ['sxp'] };
const JW_N = { tf1: 'TF1+', m6: 'M6+' };
const JWQ = `query T($f:TitleFilter){popularTitles(country:FR,first:100,filter:$f,sortBy:POPULAR){edges{node{content(country:FR,language:"fr"){title externalIds{tmdbId}} streamingCharts(country:FR){edges{streamingChartInfo{rank trend daysInTop10 updatedAt}}}}}}}`;
async function jwChart(pk, ot) {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch('https://apis.justwatch.com/graphql', { method: 'POST', headers: { 'content-type': 'application/json', 'User-Agent': UA }, body: JSON.stringify({ query: JWQ, variables: { f: { packages: pk, objectTypes: [ot] } } }), signal: AbortSignal.timeout(30000) });
      const j = await r.json(); const E = (j && j.data && j.data.popularTitles && j.data.popularTitles.edges) || [];
      return E.map(e => { const n = e.node, c = (n.streamingCharts && n.streamingCharts.edges && n.streamingCharts.edges[0] && n.streamingCharts.edges[0].streamingChartInfo) || null; return { tmdb: +(n.content && n.content.externalIds && n.content.externalIds.tmdbId) || 0, t: n.content && n.content.title, c }; })
        .filter(x => x.c && x.c.rank && x.tmdb).sort((a, b) => a.c.rank - b.c.rank);
    } catch (e) { console.warn('⚠️ JustWatch', String(e.message || e).slice(0, 120)); await sleep(1500); }
  }
  return [];
}
async function justwatch() {
  const out = {}; let at = '';
  for (const [k, pk] of Object.entries(JW)) {
    out[k] = { n: (PROVIDERS.find(p => p.k === k) || {}).n || JW_N[k], films: [], tv: [], src: 'jw' };
    for (const [ot, mt, cat] of [['MOVIE', 'movie', 'films'], ['SHOW', 'tv', 'tv']]) {
      const L = (await jwChart(pk, ot)).slice(0, 10);
      for (const x of L) {
        const d = await tmdb(`/${mt}/${x.tmdb}`); await sleep(30);
        out[k][cat].push({ ...(d ? slim(d, mt) : { id: x.tmdb, mt, t: x.t, p: '', b: '' }), day: 1, jw: x.c.rank, tr: x.c.trend, d10: x.c.daysInTop10 || 0 });
        if (x.c.updatedAt > at) at = x.c.updatedAt;
      }
    }
    console.log(`📅 ${out[k].n}: ${out[k].films.length} films, ${out[k].tv.length} séries (JustWatch du jour)`);
  }
  return { out, at };
}
async function providers() {
  const J = await justwatch();
  let T = null;
  // JustWatch d'abord ; l'ancienne estimation ne sert que si JustWatch n'a rien donné pour une plateforme
  for (const k of Object.keys(J.out)) { for (const cat of ['films', 'tv']) if (J.out[k][cat].length < 5 && PROVIDERS.some(p => p.k === k)) { T = T || await providersTmdb(); J.out[k][cat] = T[k][cat]; J.out[k].src = 'tmdb'; } }
  J.out._at = J.at; return J.out;
}
async function providersTmdb() {
  const out = {}; PROVIDERS.forEach(p => { out[p.k] = { n: p.n, films: [], tv: [] }; });
  const byId = Object.fromEntries(PROVIDERS.map(p => [p.id, p.k]));
  for (const [mt, cat] of [['movie', 'films'], ['tv', 'tv']]) {
    const seen = new Set(), trend = [];
    for (let pg = 1; pg <= (mt === 'movie' ? 12 : 8); pg++) { const d = await tmdb(`/trending/${mt}/day`, '&page=' + pg); ((d && d.results) || []).forEach(r => { if (!seen.has(r.id)) { seen.add(r.id); trend.push(r); } }); }
    for (const r of trend) {
      if (PROVIDERS.every(p => out[p.k][cat].length >= 10)) break;
      const w = await get(`https://api.themoviedb.org/3/${mt}/${r.id}/watch/providers?api_key=${TMDB}`, 'json'); await sleep(35);
      const fr = (w && w.results && w.results.FR && w.results.FR.flatrate) || [];
      for (const f of fr) { const k = byId[f.provider_id]; if (k && out[k][cat].length < 10 && !out[k][cat].some(x => x.id === r.id)) out[k][cat].push({ ...slim(r, mt), day: 1 }); }
    }
  }
  // si une plateforme a moins de 10 titres du jour, on complète avec ses titres les plus populaires
  for (const p of PROVIDERS) {
    for (const [mt, cat] of [['movie', 'films'], ['tv', 'tv']]) {
      if (out[p.k][cat].length >= 10) continue;
      const q = `&watch_region=FR&with_watch_providers=${p.id}&with_watch_monetization_types=flatrate&sort_by=popularity.desc${mt === 'movie' ? '&vote_count.gte=20' : '&vote_count.gte=10'}`;
      const d = await tmdb(`/discover/${mt}`, q);
      for (const r of ((d && d.results) || [])) { if (out[p.k][cat].length >= 10) break; if (!out[p.k][cat].some(x => x.id === r.id)) out[p.k][cat].push(slim(r, mt)); }
    }
    console.log(`📺 ${p.n}: ${out[p.k].films.filter(x => x.day).length}/10 films du jour, ${out[p.k].tv.filter(x => x.day).length}/10 séries du jour`);
  }
  return out;
}
async function boxOffice() {
  const ids = new Map();
  for (const pg of [1, 2, 3]) { const d = await tmdb('/movie/now_playing', '&page=' + pg); ((d && d.results) || []).forEach(r => ids.set(r.id, r)); }
  const det = [];
  for (const id of ids.keys()) { const d = await tmdb(`/movie/${id}`); if (d && d.revenue > 0) det.push({ ...slim(d, 'movie'), rev: d.revenue }); await sleep(40); }
  det.sort((a, b) => b.rev - a.rev); console.log(`🎟️ Box-office: ${det.length} films avec recettes`); return det.slice(0, 10);
}
async function stremio() {
  const out = {};
  for (const [k, type, mt] of [['films', 'movie', 'movie'], ['tv', 'series', 'tv']]) {
    const d = await get(`https://v3-cinemeta.strem.io/catalog/${type}/top.json`, 'json');
    const metas = ((d && d.metas) || []).slice(0, 10), l = [];
    for (const m of metas) {
      const f = m.imdb_id || m.id; let r = null;
      if (f && /^tt\d+/.test(f)) { const x = await tmdb(`/find/${f}`, '&external_source=imdb_id'); r = x && (x[mt + '_results'] || [])[0]; await sleep(40); }
      l.push(r ? slim(r, mt) : { t: m.name, p: '', id: 0, mt });
    }
    out[k] = l;
  }
  console.log(`🟣 Stremio: ${out.films.length}+${out.tv.length}`); return out;
}
// évolution des places (pour tout sauf Netflix, qui a ses propres données officielles)
function withHistory(tops, hist) {
  const lists = {};
  for (const [pk, v] of Object.entries(tops.prov || {})) { if (!v || !v.films) continue; lists['prov.' + pk + '.films'] = v.films; lists['prov.' + pk + '.tv'] = v.tv; }
  if (tops.stremio) { lists['stremio.films'] = tops.stremio.films; lists['stremio.tv'] = tops.stremio.tv; }
  if (tops.bo) lists['bo'] = tops.bo;
  if (tops.nfday) { lists['nfday.films'] = tops.nfday.films || []; lists['nfday.tv'] = tops.nfday.tv || []; } // top Netflix du jour : places de la veille et jours dans le top
  for (const [key, list] of Object.entries(lists)) {
    const h = hist[key] = hist[key] || {};
    h[today] = list.map(x => x.mt + '_' + x.id);
    const dates = Object.keys(h).sort(); const prevDate = dates.filter(d => d < today).pop();
    list.forEach((x, i) => {
      const id = x.mt + '_' + x.id; x.r = i + 1;
      x.p0 = prevDate ? (h[prevDate].indexOf(id) + 1) : 0;
      let n = 0; for (let j = dates.length - 1; j >= 0 && h[dates[j]].includes(id); j--) n++; x.dd = n; // jours d'affilée dans le top
    });
    for (const d of Object.keys(h)) if (d < new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10)) delete h[d];
  }
  return hist;
}

/* ======================= 📈 TELEVISION STATS (score d'attention : ce dont tout le monde parle en ligne) =======================
   televisionstats.com est un site Next.js : chaque page contient ses données en JSON (__NEXT_DATA__).
   Le classement change une fois par jour → on ne le relit qu'au plus toutes les 4 h (3 pages), pour ne pas charger leur site. */
async function tvsPage(path) {
  const h = await get('https://televisionstats.com' + path); if (!h) return null;
  const m = h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/); if (!m) { console.warn('⚠️ Television Stats : pas de données dans', path); return null; }
  try { const pp = JSON.parse(m[1]).props.pageProps; return pp.o || pp; } catch (_) { return null; }
}
async function tvStats(prev) {
  if (prev && prev.at && Date.now() - Date.parse(prev.at) < 4 * 36e5 && prev.shows && prev.shows.length) return prev;
  const top = await tvsPage('/top'), mov = await tvsPage('/topmovies'), up = await tvsPage('/coming-soon/tv');
  if (!top && !mov) return prev || null;
  const cache = (prev && prev.ids) || {}, ids = {};
  // fiche TMDB (titre français, affiche, image) retrouvée par le nom anglais + l'affiche identique
  async function conv(x, mt) {
    const key = mt + ':' + (x.slug || x.name); let m = cache[key];
    if (!m) {
      const s = await get(`https://api.themoviedb.org/3/search/${mt}?api_key=${TMDB}&language=en-US&query=${encodeURIComponent(x.name)}`, 'json');
      const l = (s && s.results) || [], hit = l.find(r => r.poster_path && r.poster_path === x.poster) || l[0];
      if (hit) { const fr = await tmdb(`/${mt}/${hit.id}`); m = { id: hit.id, t: (fr && (fr.title || fr.name)) || x.name, p: (fr && fr.poster_path) || hit.poster_path || x.poster || '', b: (fr && fr.backdrop_path) || hit.backdrop_path || '' }; }
      await sleep(60);
    }
    if (m) ids[key] = m;
    return { r: x.rank || 0, p0: x.prevRank || 0, v: Math.round((x.value || 0) * 10) / 10, o: x.name, mt, ...(m || { id: 0, t: x.name, p: x.poster || '', b: '' }), net: (x.network && x.network.name) || x.logoName || '', why: x.why || x.sub || '' };
  }
  const shows = [], movies = [], soon = [];
  for (const x of ((top && top.rows) || []).slice(0, 30)) shows.push(await conv(x, 'tv'));
  for (const x of ((mov && mov.rows) || []).slice(0, 30)) movies.push(await conv(x, 'movie'));
  for (const x of ((up && up.items) || []).filter(i => i.isPremiere || /E1$/.test(i.detail || '')).slice(0, 20)) {
    const c = await conv({ name: x.name, slug: x.slug, poster: x.poster, value: x.value }, 'tv');
    soon.push({ ...c, d: x.eventDate || '', det: x.detail || '', net: (x.network && x.network.name) || c.net });
  }
  console.log(`📈 Television Stats : ${shows.length} séries, ${movies.length} films, ${soon.length} premières à venir`);
  return { at: new Date().toISOString(), day: (top && top.dateString) || (mov && mov.dateString) || '', shows, movies, soon, ids };
}

/* ======================= 📅 ANNONCES DE SORTIE EN FRANCE (nouvelles saisons, nouvelles séries, films au cinéma / en streaming) ======================= */
const frDate = d => { try { return new Date(d).toISOString().slice(0, 10); } catch (_) { return ''; } };
async function frReleases(prev) {
  if (prev && prev.at && Date.now() - Date.parse(prev.at) < 3 * 36e5 && prev.items && prev.items.length) return prev;
  const end = new Date(Date.now() + 45 * 864e5).toISOString().slice(0, 10), prov = PROVIDERS.map(p => p.id).join('|'), out = [], seen = new Set();
  const provName = (wp) => { const fr = ((wp || {}).results || {}).FR; const f = fr && fr.flatrate && fr.flatrate[0]; return f ? f.provider_name : ''; };
  // séries : la saison qui arrive (épisode 1) sur une plateforme française
  for (let pg = 1; pg <= 3; pg++) {
    const d = await tmdb('/discover/tv', `&watch_region=FR&with_watch_providers=${prov}&with_watch_monetization_types=flatrate&air_date.gte=${today}&air_date.lte=${end}&sort_by=popularity.desc&page=${pg}`);
    for (const r of (d && d.results) || []) {
      if (seen.has('tv' + r.id)) continue; seen.add('tv' + r.id);
      const s = await tmdb(`/tv/${r.id}`, '&append_to_response=watch/providers'); await sleep(50);
      const nx = s && s.next_episode_to_air;
      if (!nx || nx.episode_number !== 1 || !nx.air_date || nx.air_date < today || nx.air_date > end) continue;
      out.push({ mt: 'tv', id: r.id, t: s.name, s: nx.season_number, d: nx.air_date, w: provName(s['watch/providers']) || ((s.networks || [])[0] || {}).name || '', k: nx.season_number > 1 ? 'saison' : 'serie', pop: Math.round(r.popularity || 0), p: s.poster_path || '', b: s.backdrop_path || '', ov: (s.overview || '').slice(0, 240) });
    }
  }
  // films : sortie au cinéma en France (date française) et films qui arrivent directement en streaming
  for (const [rt, k] of [['2|3', 'cine'], ['4', 'stream']]) {
    const d = await tmdb('/discover/movie', `&region=FR&with_release_type=${rt}&release_date.gte=${today}&release_date.lte=${end}&sort_by=popularity.desc${k === 'stream' ? '&watch_region=FR&with_watch_providers=' + prov : ''}`);
    for (const r of ((d && d.results) || []).slice(0, 20)) {
      if (seen.has('movie' + r.id)) continue; seen.add('movie' + r.id);
      const m = await tmdb(`/movie/${r.id}`, '&append_to_response=release_dates,watch/providers'); await sleep(50); if (!m) continue;
      if (m.release_date && m.release_date < new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10)) continue; // vieux film qui ressort : pas une nouveauté
      const fr = ((m.release_dates || {}).results || []).find(x => x.iso_3166_1 === 'FR'), rel = ((fr && fr.release_dates) || []).filter(x => (k === 'cine' ? (x.type === 3 || x.type === 2) : x.type === 4)).map(x => frDate(x.release_date)).filter(Boolean).sort()[0];
      const day = rel || (k === 'stream' ? m.release_date : ''); if (!day || day < today || day > end) continue;
      out.push({ mt: 'movie', id: r.id, t: m.title, d: day, w: k === 'cine' ? 'au cinéma' : (provName(m['watch/providers']) || 'en streaming'), k, pop: Math.round(r.popularity || 0), p: m.poster_path || '', b: m.backdrop_path || '', ov: (m.overview || '').slice(0, 240) });
    }
  }
  const items = out.filter(x => x.b || x.p).sort((a, b) => a.d.localeCompare(b.d) || b.pop - a.pop).slice(0, 60);
  console.log(`📅 Sorties en France : ${items.filter(x => x.mt === 'tv').length} séries, ${items.filter(x => x.mt === 'movie').length} films`);
  return { at: new Date().toISOString(), items };
}

/* ======================= MAIN ======================= */
const only = process.argv[2];
if (!only || only === 'news') {
  const news = await buildNews();
  await writeFile('news.json', JSON.stringify(news));
  console.log(`✅ news.json : ${news.items.length} articles`);
}
if (!only || only === 'tops') {
  let hist = {}; try { hist = JSON.parse(await readFile('tops-history.json', 'utf8')); } catch (_) {}
  const prov = await providers(), chartAt = prov._at; delete prov._at;
  const tops = { updated: new Date().toISOString(), chartAt, netflix: await netflix(), prov, bo: await boxOffice(), stremio: await stremio() };
  tops.world = await netflixWorld(); tops.nfday = await netflixDay(tops.netflix, prov);
  let prevTops = {}; try { prevTops = JSON.parse(await readFile('tops.json', 'utf8')); } catch (_) {}
  if (!tops.netflix) tops.netflix = prevTops.netflix || null;
  tops.tvs = await tvStats(prevTops.tvs); tops.fr = await frReleases(prevTops.fr);
  tops.won = await wonRenewed(prevTops.won);
  hist = withHistory(tops, hist);
  await writeFile('tops.json', JSON.stringify(tops));
  await writeFile('tops-history.json', JSON.stringify(hist));
  console.log('✅ tops.json');
}
// node scripts/build-data.mjs extra → seulement Television Stats + sorties en France (dans le tops.json existant)
if (only === 'extra') {
  const tops = JSON.parse(await readFile('tops.json', 'utf8'));
  tops.tvs = await tvStats(null); tops.fr = await frReleases(null);
  await writeFile('tops.json', JSON.stringify(tops));
  console.log('✅ tops.json (Television Stats + sorties en France)');
}
