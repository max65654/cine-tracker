/* ▶ Streamly, refait comme Streamly (demandé le 21/12/2026) : mêmes écrans, mêmes couleurs, mais avec de vrais films et séries (TMDB).
   Tout vit dans un « shadow root » : rien ici ne peut toucher au reste du tracker, et inversement.
   B = le pont donné par index.html (ta liste, tes lectures Stremio, le lecteur, les films gardés hors ligne). */
/* les vraies horloges : le tracker, lui, dort pendant ce temps (voir nfVeille dans index.html) */
const { iv: setInterval, raf: requestAnimationFrame } = window.nfNatif || { iv: window.setInterval.bind(window), raf: window.requestAnimationFrame.bind(window) };
const IMG = 'https://image.tmdb.org/t/p/';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (d, v = '0 0 24 24') => `<svg viewBox="${v}" aria-hidden="true"><path d="${d}"/></svg>`;
const TH = 'M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z';
const I = {
  play: svg('M6 4l15 8-15 8z'), plus: svg('M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z'), check: svg('M9 16.2l-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z'),
  thumb: svg(TH), down: `<svg viewBox="0 0 24 24" style="transform:rotate(180deg)" aria-hidden="true"><path d="${TH}"/></svg>`,
  love: `<svg viewBox="0 0 32 24" style="width:1.3em" aria-hidden="true"><path transform="translate(0 3) scale(.85)" d="${TH}"/><path transform="translate(11 0) scale(.85)" d="${TH}"/></svg>`,
  duo: svg('M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3zM8 11c1.7 0 3-1.3 3-3S9.7 5 8 5 5 6.3 5 8s1.3 3 3 3zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5c0-2.3-4.7-3.5-7-3.5zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z'), chev: svg('M7.4 8.6L12 13.2l4.6-4.6L18 10l-6 6-6-6z'), left: svg('M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z'), right: svg('M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z'),
  close: svg('M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z'),
  bell: svg('M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7C7.6 5.4 6 7.9 6 11v5l-2 2v1h16v-1l-2-2z'),
  info: svg('M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z'),
  making: svg('M4 11h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM3.500 7.200l15.700-4.100.7 2.700L4.200 9.900z'), podium: svg('M9 4h6v17H9zM2.500 10H8v11H2.500zM16 13h5.500v8H16z'), coupe: svg('M7 3h10v2h3v3a4 4 0 0 1-3.700 4A5 5 0 0 1 13 14.800V18h3v3H8v-3h3v-3.200A5 5 0 0 1 7.700 12 4 4 0 0 1 4 8V5h3zM6 7v1a2 2 0 0 0 1.100 1.800L7 7zm11 0l-.1 2.800A2 2 0 0 0 18 8V7z'),
  eclat: svg('M11 3l2.100 5.900L19 11l-5.900 2.100L11 19l-2.100-5.900L3 11l5.900-2.100zM19 15l1 2.500 2.500 1-2.500 1L19 22l-1-2.500-2.500-1 2.500-1z'), palette: svg('M12 3a9 9 0 0 0 0 18c1.100 0 1.800-.8 1.800-1.800 0-.5-.2-.9-.5-1.200a1.700 1.700 0 0 1 1.300-2.800H17a4.500 4.500 0 0 0 4.500-4.500C21.500 6.300 17.200 3 12 3zM6.500 12a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm3-4a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm5 0a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm3 4a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z'),
  globe: svg('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.900 6H16a15.700 15.700 0 0 0-1.400-3.600A8 8 0 0 1 18.900 8zM12 4c.8 1.200 1.500 2.500 1.900 4h-3.800c.4-1.500 1.100-2.800 1.900-4zM4.300 14a8 8 0 0 1 0-4h3.400a17 17 0 0 0 0 4zm.8 2H8c.3 1.300.8 2.500 1.400 3.600A8 8 0 0 1 5.100 16zM8 8H5.100a8 8 0 0 1 4.300-3.600C8.800 5.500 8.300 6.700 8 8zm4 12c-.8-1.200-1.500-2.500-1.900-4h3.800c-.4 1.500-1.100 2.800-1.900 4zm2.300-6H9.700a15 15 0 0 1 0-4h4.600a15 15 0 0 1 0 4zm.3 5.600c.6-1.100 1.100-2.300 1.400-3.600h2.900a8 8 0 0 1-4.300 3.600zM16.300 14a17 17 0 0 0 0-4h3.400a8 8 0 0 1 0 4z'),
  manette: svg('M7.500 6h9a5.500 5.500 0 0 1 5.400 4.600l.9 5.600a2.700 2.700 0 0 1-4.700 2.200L15.700 16H8.300l-2.400 2.400a2.700 2.700 0 0 1-4.700-2.200l.9-5.600A5.500 5.500 0 0 1 7.500 6zM7 8.500V10H5.500v1.500H7V13h1.500v-1.500H10V10H8.500V8.500zm8.500 3.500a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400zm2.500 1.800a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400z'), pile: svg('M12 3l10 5-10 5L2 8zm-7.700 8.200L12 15l7.700-3.800L22 12.300l-10 5-10-5zm0 4L12 19l7.700-3.800L22 16.300l-10 5-10-5z'),
  envoi: svg('M2 21l21-9L2 3v7l15 2-15 2z'), usb: svg('M15 7v4h1v2h-3V5h2l-3-4-3 4h2v8H8v-2.07A2.2 2.2 0 1 0 4.8 9c0 .85.5 1.56 1.2 1.93V13c0 1.1.9 2 2 2h3v3.05a2.2 2.2 0 1 0 2 0V15h3a2 2 0 0 0 2-2v-2h1V7z'), tele: svg('M21 4H3a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7v2H7v2h10v-2h-3v-2h7a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 13H3V6h18z'),
  loupe: svg('M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 9.5 16a6.5 6.5 0 0 0 4.2-1.6l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z'),
  reglage: svg('M19.140 12.940c.040-.300.060-.610.060-.940 0-.320-.020-.640-.070-.940l2.030-1.580a.490.490 0 0 0 .120-.610l-1.920-3.320a.490.490 0 0 0-.590-.220l-2.390.960c-.500-.380-1.030-.700-1.620-.940l-.360-2.540a.480.480 0 0 0-.480-.410h-3.840a.470.470 0 0 0-.470.410l-.360 2.540c-.590.240-1.130.570-1.620.940l-2.390-.960a.480.480 0 0 0-.590.220L2.740 8.870a.470.470 0 0 0 .120.610l2.030 1.580c-.050.300-.090.630-.090.940s.020.640.070.940l-2.030 1.580a.490.490 0 0 0-.120.610l1.920 3.320c.120.220.370.290.590.220l2.390-.960c.500.380 1.030.700 1.620.940l.360 2.540c.050.240.240.410.480.410h3.840c.240 0 .440-.170.470-.410l.360-2.540c.590-.240 1.130-.560 1.620-.940l2.390.960c.220.080.470 0 .590-.220l1.920-3.320a.470.470 0 0 0-.120-.610l-2.010-1.580zM12 15.600a3.600 3.600 0 1 1 0-7.200 3.600 3.600 0 0 1 0 7.200z'),
  crayon: svg('M3 17.2V21h3.8L17.8 10 14 6.2 3 17.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.8 20.7 7z'),
  gens: svg('M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z'),
  tri: svg('M7 10l5 5 5-5z'), son: svg('M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.8-1-3.3-2.5-4v8c1.5-.7 2.5-2.2 2.5-4zM14 3.2v2.1c2.9.9 5 3.5 5 6.7s-2.1 5.8-5 6.7v2.1c4-.9 7-4.5 7-8.8s-3-7.9-7-8.8z'), muet: svg('M16.5 12c0-1.8-1-3.3-2.5-4v2.2l2.5 2.5V12zm2.5 0c0 .9-.2 1.8-.5 2.6l1.5 1.5c.6-1.2 1-2.6 1-4.1 0-4.3-3-7.9-7-8.8v2.1c2.9.9 5 3.5 5 6.7zM4.3 3L3 4.3 7.7 9H3v6h4l5 5v-6.7l4.3 4.3c-.7.5-1.4.9-2.3 1.1v2.1c1.4-.3 2.6-1 3.7-1.8l2 2L21 19.7l-9-9L4.3 3zM12 4L9.9 6.1 12 8.2V4z'), dl: svg('M11 3h2v9.2l3.3-3.3 1.4 1.4L12 16l-5.7-5.7 1.4-1.4 3.3 3.3zM4 18h16v2H4z'), src: svg('M4 5h16v3H4zm0 5.5h16v3H4zM4 16h10v3H4zm13-1l5 3-5 3z')
};
const GF = { 28: 'Action', 12: 'Aventure', 16: 'Animation', 35: 'Comédie', 80: 'Policier', 99: 'Documentaire', 18: 'Drame', 10751: 'Famille', 14: 'Fantastique', 36: 'Histoire', 27: 'Horreur', 10402: 'Musique', 9648: 'Mystère', 10749: 'Romance', 878: 'Science-fiction', 53: 'Thriller', 10752: 'Guerre', 37: 'Western' };
const GS = { 10759: 'Action et aventure', 16: 'Animation', 35: 'Comédie', 80: 'Policier', 99: 'Documentaire', 18: 'Drame', 10751: 'Famille', 10762: 'Enfants', 9648: 'Mystère', 10764: 'Téléréalité', 10765: 'SF et fantastique', 10768: 'Guerre et politique', 37: 'Western' };
const LANGUES = { ko: 'Coréen', ja: 'Japonais', fr: 'Français', en: 'Anglais', es: 'Espagnol', it: 'Italien', de: 'Allemand', pt: 'Portugais', tr: 'Turc', hi: 'Hindi', zh: 'Chinois', th: 'Thaï', da: 'Danois', sv: 'Suédois', no: 'Norvégien', pl: 'Polonais', nl: 'Néerlandais', ar: 'Arabe' };
const PLATEFORMES = [[8, 'Netflix', '#4a0309', '#050505', 'Le catalogue français', '/wwemzKWzjKYJFfCeiB57q3r4Bcm.png'], [337, 'Disney+', '#0f3f9e', '#040b2e', 'Marvel, Star Wars, Pixar', '/1edZOYAfoyZyZ3rklNSiUpXX30Q.png', ' bl'], [119, 'Prime Video', '#0f79c9', '#02101d', 'Films et séries Amazon', '/w7HfLNm9CWwRmAMU58udl2L7We7.png', ' bl'], [1899, 'HBO Max', '#3b1d7a', '#07040f', 'HBO, Warner, DC', '/nmU0UMDJB3dRRQSTUqawzF2Od1a.png'], [350, 'Apple TV+', '#3a3a42', '#060607', 'Les originaux Apple', '/bngHRFi794mnMq34gfVcm9nDxN1.png'], [381, 'Canal+', '#2b2b2b', '#000000', 'Cinéma et créations', '/9aotxauvc9685tq9pTcRJszuT06.png', ' ec']];
/* les plateformes des classements : la clé dans tops.json, le nom, leur poids (leur public en France), leur icône (TMDB), leur numéro TMDB */
const TOPP = [['netflix', 'Netflix', 1, '/rK1KljqmbvO9HQa1PBFLILWah72.png', 8], ['prime', 'Prime Video', .8, '/gMZdpavHmxFNnLpMHwVxfqeux2g.png', 119], ['disney', 'Disney+', .6, '/5eZ872CghnHFLB1j8grszbrx0dx.png', 337], ['canal', 'Canal+', .5, '/gliWKhLJVdm7QwL1braBCRko5dx.png', 381], ['tf1', 'TF1+', .45, '/j5w5U61YwOM6Adiaa5zuEVqrpP8.png', 1754], ['max', 'HBO Max', .4, '/skypuy7SXuugIQeYg0IglmzoKaS.png', 1899], ['m6', 'M6+', .35, '/9o7nQnmlVE94XqPcMhVPGycatxU.png', 147], ['apple', 'Apple TV', .3, '/v9SnyvYt0U3KGgBH3Sbh3z4yODe.png', 350], ['paramount', 'Paramount+', .3, '/pkx3klJlwW5JdtaulvDx6hDNtch.png', 531]];
/* le classement d'une plateforme, tel quel. « tout » : le n° 1 d'une plateforme rapporte 10 points, le 10e 1 point, selon son public ; un titre présent partout les additionne, et les plus suivis du pays (JustWatch) ont un coup de pouce */
const listeTop = (j, c, q) => (q === 'netflix' && j.nfday && (j.nfday[c] || []).length ? j.nfday[c] : ((j.prov || {})[q] || {})[c]) || [];
const duTop = (j, c, q = 'tout') => { if (q !== 'tout') return listeTop(j, c, q).slice(0, 10); const U = new Map(); TOPP.forEach(([k, , w]) => listeTop(j, c, k).slice(0, 10).forEach((r, i) => { if (!r.id) return; const x = U.get(r.id) || { r, s: 0, P: [], jw: 99 }; x.s += (10 - i) * w; x.P.push([(10 - i) * w, k, i + 1]); x.jw = Math.min(x.jw, r.jw || 99); U.set(r.id, x); }));
  return [...U.values()].map(x => ({ ...x.r, s: x.s + 3 * Math.max(0, 1 - x.jw / 60), pf: x.P.sort((a, b) => b[0] - a[0])[0] })).sort((a, b) => b.s - a.s).slice(0, 10); };
const logoPf = p => `<img class="lpf${p[6] || ''}" src="${IMG}w300${p[5]}" alt="${p[1]}" decoding="async" onerror="this.replaceWith(this.alt)">`;
/* ---------- les univers, en grosses tuiles comme sur Disney+ (demandé le 21/12/2026) ----------
   l = logo en couleurs · m = b : logo noir passé en blanc · t = largeur · v = génériques (YouTube) · r = rangées de sa page */
const NUIT = (a, b) => `radial-gradient(95% 130% at 50% 0,${a},${b} 78%)`;
const UNIVERS = [
  { id: 'marvel', n: 'Marvel', l: '/837VMM4wOkODc1idNxGT0KQJlej.png', t: 78, bg: NUIT('#5c0a10', '#120204'), v: ['Kj4REVMrdS8', 'UhVjp48U2Oc', 'lEmIYhVCGvg'], r: [['Les films Marvel', 'movie', { with_companies: '420|7505|19551' }], ['Les séries Marvel', 'tv', { with_companies: '420|38679|13252|7505', 'vote_count.gte': 20 }], ['Avengers', 'saga', 86311], ['Le MCU dans l’ordre de sortie', 'movie', { with_keywords: 180547, sort_by: 'primary_release_date.asc', 'vote_count.gte': 900 }], ['Spider-Man', 'saga', [531241, 556, 125574, 573436]], ['X-Men et Deadpool', 'saga', [748, 448150]], ['Iron Man, Thor, Captain America', 'saga', [131292, 131296, 131295]], ['Gardiens de la Galaxie, Black Panther, Doctor Strange', 'saga', [284433, 529892, 618529, 422834]], ['Venom', 'saga', 558216]] },
  { id: 'starwars', n: 'Star Wars', l: '/i5rgisc3ZfygkrJaFXmv7ABLY10.png', t: 66, bg: NUIT('#1b2033', '#000'), v: ['tGsKzZtRwxw', 'zpuqzwGL0KU'], r: [['La saga', 'saga', 10], ['Les séries Star Wars', 'tv', { with_companies: 1, 'vote_count.gte': 20 }], ['Les autres films', 'ids', ['movie_330459', 'movie_348350', 'movie_1228710', 'movie_12180']], ['Indiana Jones', 'saga', 84], ['Dans les étoiles', 'movie', { with_genres: 878, with_keywords: '9882|161176|3801' }]] },
  { id: 'disney', n: 'Disney', l: '/oLnOQIYqC9kefk0tnGwlhurexoO.png', m: 'b', t: 70, bg: 'linear-gradient(160deg,#0a1a6b,#1b5fd6 62%,#4aa8ff)', v: ['cv6ncEYLRlk', 'k9bUTfFF3_4'], r: [['Les grands dessins animés', 'movie', { with_companies: 6125 }], ['Les films Disney', 'movie', { with_companies: 2 }], ['Le Roi lion et La Reine des neiges', 'saga', [94032, 386382]], ['Pirates des Caraïbes', 'saga', 295], ['Les séries Disney+', 'tv', { with_networks: 2739, 'vote_count.gte': 40 }], ['Les classiques', 'movie', { with_companies: '2|6125', 'primary_release_date.lte': '1999-12-31' }]] },
  { id: 'pixar', n: 'Pixar', l: '/1TjvGVDMYsj6JBxOAkUHpPEwLf7.png', m: 'b', t: 84, bg: 'linear-gradient(160deg,#0c3357,#2b86c5)', v: ['gX0CmJa5Gdk', 'PGKmexNTHNE', 'UtLqABjbHAE'], r: [['Tous les films Pixar', 'movie', { with_companies: 3, 'with_runtime.gte': 60 }], ['Toy Story', 'saga', 10194], ['Indestructibles, Nemo, Monstres & Cie, Vice-versa', 'saga', [468222, 137697, 137696, 1022790]], ['Cars', 'saga', 87118], ['Les courts-métrages', 'movie', { with_companies: 3, 'with_runtime.lte': 40, 'vote_count.gte': 40 }], ['Les séries Pixar', 'tv', { with_companies: 3, 'vote_count.gte': 5 }]] },
  { id: 'dc', n: 'DC', l: '/4Y00XuSMuP1gimd0jP6JT57QbCI.png', t: 48, bg: NUIT('#0b3b86', '#030a1c'), v: ['uZr8Dsbpcro', 'PD5X38fJKTw', 'K8iOEzVvpCc'], r: [['Les films DC', 'movie', { with_companies: '9993|429|128064|184898' }], ['Flash, Arrow, Supergirl…', 'ids', ['tv_60735', 'tv_1412', 'tv_62688', 'tv_62643', 'tv_95057', 'tv_71663', 'tv_89247']], ['Les séries DC', 'tv', { with_companies: '9993|429|184898', 'vote_count.gte': 30 }], ['Batman', 'saga', [263, 948485, 120794]], ['Superman, Wonder Woman, Aquaman', 'saga', [1540907, 8537, 468552, 573693]], ['Suicide Squad', 'saga', 531242]] },
  { id: 'potter', n: 'Harry Potter', l: '/yca5BCwAnHm7hJfJx8QVbMMaTLR.png', t: 82, bg: NUIT('#2f2757', '#07060f'), v: ['7NWGSY68Uu8', 'bh1thPzU844'], r: [['Harry Potter', 'saga', 1241], ['Les Animaux fantastiques', 'saga', 435259], ['La série', 'ids', ['tv_224377']], ['Dans le même esprit', 'reco', 'movie/671'], ['Magie et sorcellerie', 'movie', { with_keywords: '2343|616|177912' }]] },
  { id: 'kamen', n: 'Kamen Rider', l: '/3lf4PJCg9X51hFAHZrUfpN05HbY.png', t: 86, bg: NUIT('#7a0f14', '#0a0305'), v: ['DZX1-dAuEPA', '90N5qBOKT8g'], r: [['Les séries Kamen Rider', 'tv', { with_keywords: '386762|383618', language: 'en-US', 'vote_count.gte': 0 }], ['Et aussi', 'ids', ['tv_2661', 'tv_262243', 'tv_100659', 'tv_77238']], ['Les films', 'movie', { with_keywords: '386762|383618', language: 'en-US', 'vote_count.gte': 0 }], ['Super Sentai', 'tv', { with_keywords: 283547, language: 'en-US', 'vote_count.gte': 0 }], ['Godzilla et les monstres japonais', 'movie', { with_keywords: 317204, 'vote_count.gte': 20 }]] },
  { id: 'newyork', n: 'New York, police judiciaire', l: '/x5daaTADjQq74M30wgPT8UM4Dqw.png', t: 84, bg: NUIT('#1d3a5f', '#05090f'), v: ['IRXNVdiqMuU'], r: [['New York', 'ids', ['tv_2734', 'tv_549', 'tv_106158', 'tv_4601']], ['Chicago', 'ids', ['tv_44006', 'tv_58841', 'tv_62650']], ['FBI', 'ids', ['tv_80748', 'tv_94372', 'tv_121658']], ['Du même créateur', 'tv', { with_companies: '25545|155503|3172', 'vote_count.gte': 10 }], ['Dans le même genre', 'reco', 'tv/2734']] },
  { id: 'dreamworks', n: 'DreamWorks', l: '/bLcoNzeXlJmcL47kuE57yO9YG7M.png', t: 62, bg: 'linear-gradient(180deg,#2470bd,#a9dcf7)', v: ['jZyp2nXcsV4', '6n3B01aRcvA', 'CbyqkP6vP7A'], r: [['Tous les films', 'movie', { with_companies: 521 }], ['Shrek', 'saga', 2150], ['Dragons', 'saga', 89137], ['Kung Fu Panda et Madagascar', 'saga', [77816, 14740]], ['Les séries', 'tv', { with_companies: 521, 'vote_count.gte': 10 }]] },
  { id: 'jurassic', n: 'Jurassic World', l: '/h0QaOA4GFGXs5zRvKXqOM4wqjHu.png', t: 62, bg: NUIT('#4d7034', '#0a1207'), v: ['CWWrpGPKZlk', 'NSNXn81wMMU'], r: [['La saga', 'saga', 328], ['Les séries', 'ids', ['tv_93741', 'tv_237512', 'tv_93895', 'tv_99127', 'tv_113729']], ['Encore des dinosaures', 'movie', { with_keywords: 12616, 'vote_count.gte': 40 }], ['Dans le même esprit', 'reco', 'movie/329']] },
  { id: 'anneaux', n: 'Le Seigneur des anneaux', l: '/wl2E5Abwf5AJ6fEW2VVdLHPwTZp.png', t: 88, bg: NUIT('#4a3714', '#0b0803'), v: ['0r6wU198-NY', 'DGNRnqOXUho'], r: [['Le Seigneur des anneaux', 'saga', 119], ['Le Hobbit', 'saga', 121938], ['Et aussi', 'ids', ['tv_84773', 'movie_839033']], ['Dans le même esprit', 'reco', 'movie/120']] },
  { id: 'walking', n: 'The Walking Dead', l: '/x4i0Rjy5J2VLyEiKQKtWAayeXWM.png', t: 56, bg: NUIT('#55553f', '#0b0b08'), v: ['of-Bqmlgj98', 'Ks_lG4RSg9c'], r: [['Toutes les séries', 'ids', ['tv_1402', 'tv_62286', 'tv_211684', 'tv_194583', 'tv_206586', 'tv_94305', 'tv_136248']], ['Encore des zombies', 'movie', { with_keywords: 12377 }], ['Séries de zombies', 'tv', { with_keywords: 12377, 'vote_count.gte': 30 }], ['Dans le même esprit', 'reco', 'tv/1402']] }
];
/* ---------- les tags : ceux de la base (mots-clés TMDB) et ceux qu'on devine (résumé, avertissements, âge) ---------- */
const TAGS = [['Sexe', [267122, 1664, 190370, 738, 281741, 155477, 391221, 9835, 354470, 158713]], ['Sanglant', [10292, 12339, 344603, 284439]], ['Histoire vraie', [9672, 5565, 33722]], ['Vengeance', [9748, 232766]], ['Super-héros', [9715, 155030, 9717]], ['Tueur en série', [10714]], ['Zombies', [12377, 186565]], ['Vampires', [3133]], ['Loups-garous', [12564]], ['Voyage dans le temps', [4379, 10854]], ['Multivers', [336874, 243230]], ['Sorcellerie', [2343, 616, 177912, 40931]], ['Dragons', [12554]], ['Extraterrestres', [9951, 14909, 9739]], ['Espace', [9882, 1612, 3801, 252634, 161176]], ['Robots et IA', [14544, 310, 803, 679]], ['Dystopie', [4565, 4458]], ['Fin du monde', [10150, 12332, 10617]], ['Pandémie', [188973, 188957]], ['Mafia', [10391, 3149, 10291]], ['Drogue', [14964, 2231, 2149, 11494, 206594]], ['Braquage', [10051, 15363, 642]], ['Prison', [378, 9777]], ['Espionnage', [470, 5265, 4289, 383851]], ['Assassins', [782, 2708]], ['Infiltration', [1568, 11199]], ['Kidnapping', [1930, 235261, 1562]], ['Enquête', [5340, 158927, 703, 161982, 12570]], ['Meurtre', [9826]], ['Police', [6149, 8015, 1812, 268067]], ['Tribunal', [33519, 11038, 10909]], ['Médecins', [11612, 13005, 208788]], ['Pompiers', [192094, 327105]], ['Complot', [10410]], ['Politique', [6078, 8570]], ['Guerre', [1956, 273967, 2957, 13065]], ['Moyen Âge', [41406, 161257, 10466, 4152]], ['Vikings', [384863]], ['Pirates', [12988]], ['Samouraïs et ninjas', [1462, 10278]], ['Arts martiaux', [779, 780]], ['Combat', [209476, 384605, 14955]], ['Sport', [6075, 13042, 6496]], ['Voitures', [830, 9666, 382327, 238783]], ['Tokusatsu', [317204, 386762, 283547]], ['Monstres', [1299, 11100, 161791, 13031]], ['Dinosaures', [12616]], ['Requins', [15097, 2988]], ['Fantômes', [162846, 3358, 10224]], ['Démons', [15001, 161261, 2626, 14999]], ['Secte', [6158, 173162]], ['Survie', [10349, 50009]], ['Île déserte', [2041, 155746]], ['Chasse au trésor', [6956]], ['Hacker', [2157, 12361]], ['Amour', [9673, 9840, 13072, 215295]], ['Amour interdit', [3691, 14720, 34094, 596, 128]], ['Mariage', [13027, 6038]], ['LGBT', [158718, 258533, 9833, 265777]], ['Lycée', [6270, 296608, 33910]], ['Ados', [10683, 10809, 18068]], ['Harcèlement', [6733]], ['Amitié', [6054, 9713]], ['Famille', [18035, 10235, 10041]], ['Racisme', [12425]], ['Triste', [9872, 10614, 697, 6564, 10163]], ['Psychologique', [12565, 295907, 2800]], ['Retournement', [275311, 174089, 326438]], ['Humour noir', [10123, 383021, 8201]], ['Parodie', [9755, 11931]], ['Animaux', [15162, 977, 18165, 2673]], ['Noël', [207317, 1991, 189966]], ['Musique', [4344, 283297, 10229, 311916]], ['Danse', [1691, 733]], ['Cuisine', [1918, 18293, 1946]], ['Mythologie', [2035, 2036, 179101]], ['Conte de fées', [3205, 7376]], ['Western', [155291, 305941, 9503, 155573]], ['Tiré d’un manga', [13141, 210024, 207826]], ['Tiré d’un jeu vidéo', [41645]], ['Tiré d’un livre', [818, 246466]], ['À suspense', [314730, 316832]], ['Hilarant', [320420]], ['Émouvant', [319357, 319319]], ['Feel good', [383896, 325782]], ['Sombre', [259094, 210162]], ['Intense', [321464]], ['Années 80', [208289]], ['Rétro', [1228, 208992, 208611]], ['New York', [242]], ['Paris', [90]], ['Japon', [233, 12369]]];
const MOTS = [['Vengeance', /\bveng/], ['Super-héros', /super-?heros|super-?pouvoir/], ['Voyage dans le temps', /voyage[a-z]* dans le temps|remonter? le temps|boucle temporelle/], ['Zombies', /zombie|morts?-vivant/], ['Vampires', /vampire/], ['Loups-garous', /loups?-garou/], ['Sorcellerie', /\bsorci|magicien|\bmagie/], ['Dragons', /\bdragons?\b/], ['Extraterrestres', /extraterrestre|\baliens?\b/], ['Espace', /vaisseau spatial|galaxie|astronaute|station spatiale/], ['Robots et IA', /\brobot|androide|intelligence artificielle|cyborg/], ['Fin du monde', /apocalyps|fin du monde|fin de l.humanite/], ['Tueur en série', /tueurs? en serie|serial.?killer/], ['Enquête', /\benquet|detective|inspect(eur|rice)/], ['Meurtre', /meurtr|\bassassine|assassinat|homicide/], ['Mafia', /\bmafi|\bcartel|\bpegre/], ['Drogue', /\bdrogue|cocaine|trafiquant|narco/], ['Braquage', /braqu|cambriol|hold-?up/], ['Prison', /\bprison|penitencier|\bdetenu/], ['Tribunal', /\bavocat|\bproces\b|tribunal/], ['Médecins', /medecin|chirurgien|\bhopital/], ['Pompiers', /pompier/], ['Police', /policier|\bpolice\b|commissa|\bfbi\b/], ['Espionnage', /\bespion|agents? secrets?|\bcia\b|\bmi6\b/], ['Complot', /complot|conspiration/], ['Politique', /politicien|\belections?\b|maison.blanche/], ['Guerre', /\bguerre|\bsoldat/], ['Vikings', /viking/], ['Arts martiaux', /arts martiaux|kung.?fu|\bkarate/], ['Samouraïs et ninjas', /samourai|\bninja/], ['Sport', /football|\bboxe|basket|\bchampionnat|olympi/], ['Voitures', /courses? (automobile|de voitures?|clandestines?)|pilote de (course|formule)/], ['Amitié', /amie?s? d.enfance|meilleure?s? amie?s?|\bamitie/], ['Amour', /\bamour|amoureu|coup de foudre/], ['Mariage', /\bmariage|se marier/], ['LGBT', /homosexu|\bgays?\b|lesbien/], ['Lycée', /\blycee|\bcampus/], ['Ados', /adolescen|\bados?\b/], ['Harcèlement', /harcel/], ['Fantômes', /fantome|\bhantee?s?\b|paranormal/], ['Démons', /\bdemon|exorcis/], ['Survie', /surviv|\bsurvie/], ['Île déserte', /ile deserte|naufrag/], ['Dinosaures', /dinosaure/], ['Requins', /\brequin/], ['Noël', /\bnoel\b/], ['Musique', /chanteu|musicien|rappeu|groupe de (rock|musique)/], ['Danse', /\bdanse/], ['Cuisine', /\bcuisini|grand chef/], ['Histoire vraie', /histoire vraie|faits reels/], ['Secte', /\bsecte/], ['Hacker', /hacker|pirate informatique/], ['Kidnapping', /kidnapp|\benlevement|\botages?\b/], ['New York', /new.york/], ['Paris', /\ba paris\b|parisien/], ['Japon', /\bjapon|\btokyo/]];
/* beaucoup de scènes de sexe, même quand la base ne le dit pas */
const SEXE = new Set([...[1399, 85552, 76669, 81356, 46296, 91239, 56570, 1891, 10545, 34307, 1215, 126280, 135251, 58937, 111803, 63247, 68421, 76479, 78191, 61664, 71912, 47665, 900, 1395, 1424, 2942, 64353, 130464, 89905, 223313, 105214, 44217, 94997].map(i => 'tv_' + i), ...[216015, 829557, 106646, 615777, 792307, 930564, 1064213, 402, 345, 152584, 249397, 10802, 44214, 335984, 187, 122081, 2105, 13183, 1271, 24402, 1097549].map(i => 'movie_' + i)]);
const NG = { ...GF, ...GS, 10763: 'Info', 10766: 'Feuilleton', 10767: 'Talk-show' };
const PAIRES = { 28: 10759, 12: 10759, 878: 10765, 14: 10765, 10752: 10768, 10759: '28|12', 10765: '878|14', 10768: 10752, 10762: 10751 };   /* le même genre, côté films et côté séries */
/* G3 début : écrit par blender/range3.py. Un objet 3D par genre et par tag (ses deux couleurs), la taille des titres 3D, et qui emprunte l’objet de qui */
const G3 = {action:['#ff7a1f','#ff2b45'],aventure:['#ffb020','#3fb8ff'],animation:['#ff5ad1','#3fd0ff'],comedie:['#ffd23f','#ff5a8c'],policier:['#4a8cff','#ff3d5a'],documentaire:['#2ed5a0','#3f8cff'],drame:['#5aa0ff','#8a5aff'],famille:['#ffb04a','#ff5a7a'],fantastique:['#b14dff','#3fd0ff'],histoire:['#ffcf7a','#5a8cff'],horreur:['#ff2b2b','#7a3cff'],musique:['#ffb020','#ff3d9a'],mystere:['#8a5aff','#ffd23f'],romance:['#ff5a9a','#ffb0d0'],'science-fiction':['#3fd0ff','#ff3d5a'],thriller:['#ff2b45','#ffb020'],guerre:['#9ab04a','#ff8a3d'],western:['#e0903d','#ffd23f'],enfants:['#ffb04a','#ff7ab0'],telerealite:['#ff3d9a','#3fd0ff'],films:['#ff3355','#ffb020'],series:['#5a8cff','#ff3355'],sagas:['#ffd23f','#5a8cff'],'making-of':['#ff9a1f','#ff3355'],ceremonies:['#ffd23f','#ff3355'],nouveautes:['#ff3d9a','#ffd23f'],'ma-liste':['#ff3355','#ff8ab0'],langues:['#3fb8ff','#ff5a8c'],sexe:['#ff2f6d','#a03cff'],sanglant:['#ff1f2f','#8a9ab8'],'histoire-vraie':['#e6c58a','#5a8cff'],vengeance:['#ff2b45','#ffb020'],'super-heros':['#ff2b45','#3f8cff'],'tueur-en-serie':['#ff2b2b','#8fa3c4'],zombies:['#7adf4a','#8a5aff'],vampires:['#ff2b45','#8a3cff'],'loups-garous':['#ffe08a','#5a7aff'],'voyage-dans-le-temps':['#ffb020','#3fd0ff'],multivers:['#b14dff','#2ee6ff'],sorcellerie:['#8a3cff','#ffd23f'],dragons:['#ff5a1f','#ffd23f'],extraterrestres:['#5aff8a','#8a5aff'],espace:['#8a5aff','#ff8a3d'],'robots-et-ia':['#2ee6ff','#8a5aff'],dystopie:['#ff2b2b','#6a8cb0'],'fin-du-monde':['#ff5a1f','#ff2b45'],pandemie:['#8aff3d','#ff3d5a'],mafia:['#c9a45a','#ff2b45'],drogue:['#ff5a8c','#3fd0ff'],braquage:['#ffd23f','#2ed573'],prison:['#8a9ab8','#ff8a3d'],espionnage:['#3fd0ff','#ffb020'],assassins:['#ff2b2b','#8a94a8'],infiltration:['#5aff6a','#3a5a4a'],kidnapping:['#ffb020','#8a6a4a'],enquete:['#ffb020','#3f8cff'],meurtre:['#ffd23f','#ff2b45'],police:['#2f6dff','#ff2b45'],tribunal:['#e0a04a','#ff5a3d'],medecins:['#2ed5c4','#ff3d5a'],pompiers:['#ff3d1f','#ffb020'],complot:['#5aff9a','#ffd23f'],politique:['#3f6dff','#ff3d5a'],'moyen-age':['#a8b4c8','#ff5a3d'],vikings:['#ffb84a','#5a8cff'],pirates:['#ff3d3d','#ffd23f'],'samourais-et-ninjas':['#ff2b45','#c4ccda'],'arts-martiaux':['#ffffff','#ff2b45'],combat:['#ff2b45','#3f8cff'],sport:['#ff8a2a','#3f8cff'],voitures:['#ff2b2b','#ffb020'],tokusatsu:['#ff3d3d','#5aff8a'],monstres:['#b14dff','#5aff8a'],dinosaures:['#5aff8a','#ffb020'],requins:['#3fa0ff','#ff3d5a'],fantomes:['#b0d0ff','#8a5aff'],demons:['#ff2b1f','#ffb020'],secte:['#ff2b2b','#ffb020'],survie:['#ff7a1f','#3f8cff'],'ile-deserte':['#3fd0ff','#ffd23f'],'chasse-au-tresor':['#ffd23f','#ff7a1f'],hacker:['#3dff7a','#3f8cff'],amour:['#ff2f6d','#ff8ab0'],'amour-interdit':['#ff2f6d','#8a94a8'],mariage:['#ffd98a','#ff9ac0'],lgbt:['#ff5a8c','#3fd0ff'],lycee:['#ff8a2a','#3f8cff'],ados:['#ff5ad1','#3fd0ff'],harcelement:['#ff3d3d','#5a6aff'],amitie:['#ffd23f','#3fd0ff'],racisme:['#ffffff','#ff8a3d'],triste:['#5a8cff','#8a9ab8'],psychologique:['#ff8ab0','#8a5aff'],retournement:['#ff3d5a','#3f8cff'],'humour-noir':['#ff3d5a','#8a94a8'],parodie:['#ffb0a0','#ffd23f'],animaux:['#ffb04a','#8a5aff'],noel:['#2ed573','#ff2b45'],danse:['#ff5ad1','#3fd0ff'],cuisine:['#ff8a2a','#ffffff'],mythologie:['#ffd23f','#5a8cff'],'conte-de-fees':['#ff9ac0','#ffd23f'],'tire-d-un-manga':['#ff3d5a','#ffffff'],'tire-d-un-jeu-video':['#8a5aff','#3fd0ff'],'tire-d-un-livre':['#ffb04a','#8a4bff'],'a-suspense':['#ff2b2b','#ffb020'],hilarant:['#ffd23f','#3fb8ff'],emouvant:['#ff8ab0','#ffd98a'],'feel-good':['#ffd23f','#ff7a3d'],sombre:['#5a6aff','#b0c0ff'],intense:['#ff5a1f','#ff2b45'],'annees-80':['#ff3dd1','#2ee6ff'],retro:['#ff8a3d','#3fd0c0'],'new-york':['#ffd23f','#3f8cff'],paris:['#ffc36a','#ff5a8c'],japon:['#ff2b45','#ffb0c8'],fleche:['#ff3355','#4a7dff'],classements:['#ffd23f','#ff3355']};
const T3 = {'sur-ma-tele':[397,126],aventure:[514,126],fantastique:[618,130],animation:[568,125],drame:[375,126],horreur:[463,126],action:[370,125],comedie:[391,132],histoire:[453,125],western:[463,126],thriller:[459,127],policier:[450,126],documentaire:[767,127],'science-fiction':[822,128],mystere:[406,132],musique:[437,129],romance:[500,126],famille:[440,126],guerre:[386,125],'action-et-aventure':[450,228],enfants:[442,125],telerealite:[526,136],'sf-et-fantastique':[560,230],'guerre-et-politique':[452,233],info:[234,123],feuilleton:[575,126],'talk-show':[580,126],sexe:[257,124],sanglant:[519,126],'histoire-vraie':[394,229],vengeance:[568,126],'super-heros':[584,133],'tueur-en-serie':[415,258],zombies:[454,126],vampires:[511,127],'loups-garous':[750,128],'voyage-dans-le-temps':[596,228],multivers:[564,127],sorcellerie:[642,126],dragons:[472,125],extraterrestres:[905,129],espace:[388,125],'robots-et-ia':[658,126],dystopie:[480,125],'fin-du-monde':[720,127],pandemie:[453,132],mafia:[330,126],drogue:[402,125],braquage:[500,128],prison:[374,125],espionnage:[617,127],assassins:[559,127],infiltration:[659,127],kidnapping:[599,127],enquete:[362,135],meurtre:[479,125],police:[356,125],tribunal:[466,126],medecins:[446,134],pompiers:[521,127],complot:[483,126],politique:[477,128],'moyen-age':[508,132],vikings:[392,126],pirates:[416,125],'samourais-et-ninjas':[489,230],'arts-martiaux':[806,127],combat:[431,126],sport:[329,125],voitures:[467,126],tokusatsu:[564,127],monstres:[544,127],dinosaures:[619,127],requins:[404,128],fantomes:[466,133],demons:[372,134],secte:[309,124],survie:[359,125],'ile-deserte':[523,135],'chasse-au-tresor':[479,258],hacker:[398,125],amour:[379,125],'amour-interdit':[396,228],mariage:[467,126],lgbt:[258,124],lycee:[266,132],ados:[278,125],harcelement:[620,134],amitie:[313,131],racisme:[462,125],triste:[333,124],psychologique:[753,131],retournement:[783,127],'humour-noir':[699,127],parodie:[434,124],animaux:[483,126],noel:[221,131],danse:[337,125],cuisine:[394,125],mythologie:[635,127],'conte-de-fees':[629,132],'tire-d-un-manga':[395,234],'tire-d-un-jeu-video':[417,260],'tire-d-un-livre':[396,234],'a-suspense':[528,136],hilarant:[497,126],emouvant:[476,135],'feel-good':[531,126],sombre:[429,126],intense:[417,125],'annees-80':[479,133],retro:[275,133],'new-york':[526,125],paris:[304,125],japon:[341,125],films:[317,125],series:[298,133],sagas:[333,126],'making-of':[566,127],ceremonies:[543,136],nouveautes:[542,131],'ma-liste':[476,125],langues:[450,125],telechargements:[806,138],jeux:[267,124],'b-rire':[526,126],'b-braquage':[554,129],'b-espace':[596,229],'b-tueurs':[393,257],'b-zombies':[454,126],'b-action':[461,140],'b-espions':[382,230],'b-vrai':[719,258],'b-fin':[472,227],'b-horreur':[492,228],'b-hiver':[537,229],'b-ete':[417,258],'b-noel':[657,129],'b-fete':[586,131],'b-magie':[434,229],'b-heros':[584,133],'b-temps':[649,231],'b-robots':[392,125],'b-vampires':[511,127],'b-mafia':[536,229],'b-voitures':[456,229],'b-samourais':[526,130],'b-survie':[566,230],'b-amour':[378,230],'b-western':[505,125],'b-annees80':[537,256],'b-chevaliers':[535,237],'b-aliens':[552,226],'b-dinos':[603,230],'b-musique':[726,127],'b-combat':[606,127],'b-enquete':[314,238],'b-jeuxvideo':[539,256],'b-mer':[513,229],'b-braves':[492,125],'b-animaux':[387,228],'b-reve':[574,230],classements:[467,125]};
const A3 = {'sur-ma-tele':'a-tele','action-et-aventure':'action','sf-et-fantastique':'science-fiction','guerre-et-politique':'guerre',info:'histoire-vraie',feuilleton:'series','talk-show':'telerealite',jeux:'tire-d-un-jeu-video',telechargements:'fleche',making:'making-of',noel2:'noel'};
/* G3 fin */
const sans = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const attends = ms => new Promise(ok => setTimeout(ok, ms));
const slug = n => sans(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), obj3 = s => G3[s] ? s : A3[s] || '';
const p3 = s => { const i = Object.keys(G3).indexOf(obj3(s)); return i < 0 ? '' : `<i class="p3" style="--x:${i % 12};--y:${Math.floor(i / 12)}"></i>`; };   /* le même objet, en tout petit (une seule image pour tous) */
const ilYa = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const nonLatin = /[Ͱ-ϿЀ-ӿ֐-׿؀-ۿऀ-ॿ฀-๿぀-ヿ㐀-鿿가-힯]/;
const jour = () => new Date().toISOString().slice(0, 10);
/* 🎄 le décor suit l'époque tout seul, toute l'année (demandé le 22/12/2026) : [du, au, nom]. Les couleurs sont dans style.css (data-ep) ; ici, les ampoules et ce qui tombe. */
const AUJ = new Date(), MM = AUJ.getMonth() + 1, EPOQUE = MM === 12 ? 'noel' : MM === 10 ? 'halloween' : MM === 7 ? 'ete' : 'serie', NOEL = EPOQUE === 'noel', AN = (MM === 12 && AUJ.getDate() === 31) || (MM === 1 && AUJ.getDate() === 1);
const TOMBE = { noel: 34, halloween: 9 };
const ici = f => new URL(f + new URL(import.meta.url).search, new URL('.', import.meta.url)).href, LOGO = ici('streamly-barre.webp'), LOGO3D = ici('streamly.webp');   /* fabriqués avec Blender (blender/logo3d.py) */
const BONNET = `<svg class="bonnet" viewBox="0 0 64 52" aria-hidden="true"><path d="M9 39C11 18 25 4 42 7c12 2 18 13 16 26-1 4-7 4-8 0-1-6-4-10-9-10 5 5 8 9 8 16z" fill="#d81f2a"/><path d="M33 9C24 15 19 26 19 38h7c0-12 4-21 13-29z" fill="#fff" opacity=".18"/><circle cx="54" cy="35" r="7" fill="#fff"/><rect x="3" y="35" width="50" height="13" rx="6.5" fill="#fff"/><path d="M8 45c12 3 28 3 40 0" stroke="#c9d6e2" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;
/* la neige : de petits ronds que la carte graphique déplace toute seule, la page ne travaille pas ; déjà éparpillés au départ */
const flocons = (n, q) => Array.from({ length: n }, () => { const h = (a, b) => a + Math.random() * (b - a), s = h(3, 8), d = h(9, 14) + (8 - s) * 1.3; return `<i${q ? ` class="${q}"` : ''} style="left:${h(0, 100).toFixed(1)}%;--s:${s.toFixed(1)}px;opacity:${h(.45, .95).toFixed(2)};--a:${h(-34, 34) | 0}px;--b:${h(-34, 34) | 0}px;animation-duration:${d.toFixed(1)}s;animation-delay:-${h(0, d).toFixed(1)}s"></i>`; }).join('');
/* la guirlande, de chaque côté du haut de la page : un fil, des ampoules qui s'allument par groupes, et ce qui pend dans la marge.
   Rien que de la transparence et un léger balancement : la carte graphique s'en occupe, la page ne travaille pas. */
const GUIR = { noel: { l: ['#ffd98a', '#ffbf57', '#fff0c9'], p: [['etoile', 11, 30], ['boule', 25, 74], ['etoile', 39, 12]] } };
const OBJ = { etoile: '<path transform="translate(-8 0) scale(.67)" d="M12 1l3.2 7.100 7.700.8-5.800 5.200 1.700 7.600L12 17.800l-6.800 3.900 1.700-7.600L1.100 8.900l7.700-.8z" fill="#ffd56b"/>',
  boule: '<rect x="-3" y="-1" width="6" height="4" rx="1" fill="#e9b85a"/><circle cy="12" r="10" fill="#c81e28"/><circle cy="12" r="10" fill="url(#gbo)"/><ellipse cx="-3.600" cy="8" rx="2.600" ry="1.700" fill="#fff" opacity=".75"/>',
  /* la plage de juillet */
  soleil: '<g stroke="#ffb703" stroke-width="2" stroke-linecap="round"><path d="M0-1v3M0 22v3M-13 12h3M10 12h3M-9 3l2 2M7 19l2 2M-9 21l2-2M7 5l2-2"/></g><circle cy="12" r="7" fill="#ffd23f"/><circle cx="-2" cy="10" r="4" fill="#fff" opacity=".35"/>',
  glace: '<path d="M-6 10L0 25 6 10z" fill="#e0a458"/><path d="M-4 13l7 5M4 13l-7 5" stroke="#b97a34" stroke-width=".9"/><circle cx="-3" cy="7" r="5" fill="#ff8fab"/><circle cx="3.500" cy="6.500" r="5" fill="#fff1d6"/><circle cy="2" r="4.800" fill="#7ad7f0"/><circle cx="1.500" cy="-2" r="1.700" fill="#e63946"/>',
  ballon: '<circle cy="12" r="10.500" fill="#fff"/><path d="M0 1.500A10.500 10.500 0 0 1 9 6.600L0 12zM10 15A10.500 10.500 0 0 1 2.500 22.200L0 12zM-9 17.400A10.500 10.500 0 0 1-9 6.600L0 12z" fill="#ef476f"/><path d="M9 6.600A10.500 10.500 0 0 1 10 15L0 12zM2.500 22.200A10.500 10.500 0 0 1-9 17.400L0 12z" fill="#118ab2" opacity=".85"/><circle cy="12" r="1.800" fill="#fff"/>',
  etoileM: '<path transform="translate(-10 2) scale(.84)" d="M12 1c1.500 2.500 2 5 3.200 7 2.300.8 5 .5 7.700.9-1.500 2.300-4 3.600-5.800 5.200.2 2.600 1.300 5 1.700 7.600-2.500-1-4.500-2.700-6.800-3.900-2.300 1.200-4.300 2.900-6.800 3.900.4-2.600 1.500-5 1.700-7.600C5.100 12.500 2.600 11.200 1.100 8.900 3.800 8.500 6.500 8.800 8.800 8 10 6 10.500 3.500 12 1z" fill="#ff9f5a"/><g fill="#c85a1e"><circle cy="7" r=".9"/><circle cx="-4.500" cy="10.500" r=".9"/><circle cx="4.500" cy="10.500" r=".9"/><circle cy="12" r="1"/></g>',
  parasol: '<path d="M0 2v23" stroke="#c9a06a" stroke-width="1.700"/><path d="M-14 11C-12-1 12-1 14 11z" fill="#ff5d5d"/><path d="M-5 11C-5 3-2 1.600 0 1.600S5 3 5 11zM-14 11c.6-3.600 3-6.200 6-7.700C-9.400 5.600-9.600 8-9.600 11zM14 11c-.6-3.600-3-6.200-6-7.700C9.400 5.600 9.600 8 9.600 11z" fill="#fff"/>',
  palmier: '<path d="M-1 25C1 18 1 13-1 7l3-.6c2 6 2 12 .6 18.600z" fill="#a5713b"/><path d="M0 7C-4 2-9 2-13 6c5-1 8 0 11 2-5 0-9 3-10 8 4-4 7-6 11-7zM0 7c3-6 8-7 13-4-5 0-8 1-10 4 5 0 8 3 9 8-3-4-6-6-11-7z" fill="#2fa866"/>',
  lunetS: '<path d="M-14 6h28M-2.500 8q2.500-2 5 0" stroke="#22223b" stroke-width="2" fill="none"/><path d="M-13 7h10c1 6-1 10-5 10s-6-4-5-10zM3 7h10c1 6-1 10-5 10S2 13 3 7z" fill="#3a86ff"/><path d="M-11 8.500l4 0-2.500 6zM5 8.500l4 0-2.500 6z" fill="#fff" opacity=".45"/>',
  /* Neuromancien (janvier 2027), d'après l'affiche et le roman : la prise derrière l'oreille, la puce, l'étoile de métal, les lunettes miroir, le clavier, le néon */
  prise: '<path d="M0-1v6" stroke="#ff3fa4" stroke-width="2.600"/><rect x="-6" y="5" width="12" height="9" rx="2" fill="#1b2836" stroke="#5fe9ff" stroke-width="1"/><path d="M-3.500 14v6M0 14v8M3.500 14v6" stroke="#d9f6ff" stroke-width="1.700" stroke-linecap="round"/><path d="M-3 8h6M-3 11h4" stroke="#5fe9ff" stroke-width=".9"/>',
  puce: '<g stroke="#7f93a6" stroke-width="1.300"><path d="M-5 0v24M0 0v24M5 0v24M-12 7h24M-12 12h24M-12 17h24"/></g><rect x="-8.500" y="3.500" width="17" height="17" rx="2" fill="#0d1a26" stroke="#5fe9ff" stroke-width="1"/><rect x="-4" y="8" width="8" height="8" rx="1" fill="#37e6ff"/><path d="M-6.500 6h4M6.500 18h-4M-6.500 18v-3" stroke="#ff3fa4" stroke-width="1" fill="none"/>',
  shuriken: '<path d="M0-1l3.200 9.800L13 12l-9.800 3.200L0 25l-3.200-9.800L-13 12l9.800-3.200z" fill="#aebccb"/><path d="M0-1l3.200 9.800L0 12zM13 12l-9.800 3.200L0 12zM0 25l-3.200-9.800L0 12zM-13 12l9.800-3.200L0 12z" fill="#eef5fb"/><circle cy="12" r="2.600" fill="#0b1622"/>',
  lunetM: '<path d="M-14 6.500h28M-2.500 8.500q2.500-2 5 0" stroke="#dfe9f2" stroke-width="1.800" fill="none"/><path d="M-13.500 7h10.500c1 6-1 10-5 10s-6.500-4-5.500-10zM3 7h10.500c1 6-1.500 10-5.500 10S2 13 3 7z" fill="#0c2a3a" stroke="#5fe9ff" stroke-width="1"/><path d="M-12 9l6-.5-5 6zM4.500 9l6-.5-5 6z" fill="#9ff3ff" opacity=".8"/><path d="M-9 15.500l5-5M7.500 15.500l5-5" stroke="#ff3fa4" stroke-width="1.100"/>',
  clavier: '<rect x="-14" y="6" width="28" height="13" rx="2.500" fill="#182635" stroke="#5fe9ff" stroke-width="1"/><g fill="#5fe9ff" opacity=".85"><rect x="-11.500" y="8.500" width="3" height="2.300"/><rect x="-7.500" y="8.500" width="3" height="2.300"/><rect x="-3.500" y="8.500" width="3" height="2.300"/><rect x=".5" y="8.500" width="3" height="2.300" fill="#ff3fa4"/><rect x="4.500" y="8.500" width="3" height="2.300"/><rect x="8.500" y="8.500" width="3" height="2.300"/><rect x="-11.500" y="12" width="3" height="2.300"/><rect x="-7.500" y="12" width="11" height="2.300"/><rect x="4.500" y="12" width="7" height="2.300"/></g><path d="M10 6V1h4" stroke="#ff3fa4" stroke-width="1.300" fill="none"/>',
  neonT: '<path d="M0 1L12 22H-12z" fill="none" stroke="#ff3fa4" stroke-width="5" opacity=".28" stroke-linejoin="round"/><path d="M0 1L12 22H-12z" fill="none" stroke="#ffb3da" stroke-width="1.800" stroke-linejoin="round"/><path d="M0 9l5 9H-5z" fill="none" stroke="#7df0ff" stroke-width="1.500" stroke-linejoin="round"/>',
  fantome: '<path d="M-9 23V10a9 9 0 0 1 18 0v13l-3-2.500L3 23l-3-2.500L-3 23l-3-2.500z" fill="#f3f0ff"/><circle cx="-3" cy="9.500" r="1.700" fill="#1a101d"/><circle cx="3" cy="9.500" r="1.700" fill="#1a101d"/><ellipse cy="14.500" rx="1.800" ry="2.300" fill="#1a101d"/>',
  chauve: '<path transform="translate(-9 0) scale(.75)" d="M12 5l1.500 2 1-1.800.8 2.300C18 6.600 21 6.800 24 9c-2 .2-3 1.200-3.200 3-1.700-1-3.200-.8-4.300.8L12 17l-4.500-4.200c-1.100-1.600-2.600-1.800-4.300-.8C3 10.200 2 9.200 0 9c3-2.200 6-2.400 8.700-1.500l.8-2.300 1 1.800z" fill="#0b0710" stroke="#7a4bd0" stroke-width=".8"/>',
  citrouille: '<rect x="-1.500" y="-1" width="3" height="5" rx="1" fill="#4d7a2a"/><ellipse cy="12" rx="11" ry="9" fill="#e8741a"/><ellipse cy="12" rx="5" ry="9" fill="#f58d2f"/><path d="M-6 10l3-3 2 3zM1 10l2-3 3 3zM-6 14q6 6 12 0l-2 .2-1.500 1.600-1.500-1.500-1.500 1.500-1.500-1.500-1.500 1.500-1.500-1.600z" fill="#2a0f02"/>' };
const haut = o => /^(etoile|chauve)$/.test(o), dessin = o => OBJ[o] || `<text y="19" font-size="21" text-anchor="middle">${esc(o)}</text>`, svgO = o => `<svg viewBox="-16 -5 32 32" aria-hidden="true">${dessin(o)}</svg>`, uriO = o => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -5 32 32">${dessin(o)}</svg>`)}")`;
/* 👑 les décors prévus à la main ; pour les autres séries, tout vient de leur affiche (couleurs), de leur logo et de leurs petits objets */
const DECO = {
  215528: { v: { bg: '#060a11', bg2: '#0a121c', card: '#142230', nav2: '#04070c', ciel: '#0b4a5f', or: 'linear-gradient(180deg,#a5f6ff,#20bfdc)', or2: 'linear-gradient(180deg,#d2fbff,#52d6ee)', orx: '#00232b', ong: '#6feaff', acc: '#ff3fa4' }, l: ['#37e6ff', '#ff3fa4', '#b8fff5'], f: '#1c3446', o: '#37e6ff', p: [['puce', 11, 20], ['shuriken', 25, 72], ['prise', 39, 6]], t: ['shuriken', 'puce', 'prise', 'lunetM', 'clavier', 'neonT'], c: 'lunetM', x: 'pluie' },
  ete: { t: ['soleil', 'glace', 'ballon', 'parasol', 'palmier', 'etoileM', 'lunetS'], c: 'lunetS', x: '' },
  halloween: { t: ['citrouille', 'fantome', 'chauve'], c: '', x: '' }
};
const teintes = m => { const [a, , c] = [...m.h, m.h[0] + 38, m.h[0] + 170], H = (h, s, l) => `hsl(${h} ${s}% ${l}%)`; return { bg: H(a, 34, 6), bg2: H(a, 32, 9), card: H(a, 28, 17), nav2: H(a, 36, 4), ciel: H(a, 58, 24), or: `linear-gradient(180deg,${H(c, 92, 80)},${H(c, 82, 60)})`, or2: `linear-gradient(180deg,${H(c, 95, 88)},${H(c, 86, 70)})`, orx: H(c, 80, 9), ong: H(c, 92, 77) }; };
const decoDe = m => { if (EPOQUE !== 'serie') return DECO[EPOQUE] || null; if (!m) return null; if (DECO[m.tv]) return DECO[m.tv]; const e = m.e && m.e.length ? m.e : ['🎬', '⭐', '🍿'], h = m.h || [340, 20, 160], n = i => e[i % e.length]; return { v: teintes({ h }), l: h.map(x => `hsl(${x} 95% 72%)`), f: `hsl(${h[0]} 40% 22%)`, o: `hsl(${h[0]} 70% 62%)`, p: [[n(0), 11, 20], [n(1), 25, 72], [n(2), 39, 6]], t: e, c: n(0), x: 'eclats' }; };
/* ce qui flotte dans la page : les objets de la série, plus sa petite pluie. Comme la neige : que des déplacements, et tout se repose tout seul. */
const flotte = d => { const h = (a, b) => a + Math.random() * (b - a), N = d.t.length > 3 ? 8 : 6; return Array.from({ length: N }, (_, i) => { const D0 = h(26, 40), bord = i % 2 ? h(-.4, 2.6) : h(94.5, 97.6); return `<i class="ob" style="left:${(i % 4 === 3 ? h(14, 84) : bord).toFixed(1)}%;--s:${h(24, 40).toFixed(0)}px;opacity:${(i % 4 === 3 ? h(.16, .26) : h(.55, .85)).toFixed(2)};--a:${h(-40, 40) | 0}px;--b:${h(-40, 40) | 0}px;--r:${h(-120, 120) | 0}deg;animation-duration:${D0.toFixed(1)}s;animation-delay:-${h(0, D0).toFixed(1)}s">${svgO(d.t[i % d.t.length])}</i>`; }).join('') + (d.x ? Array.from({ length: d.x === 'pluie' ? 14 : 12 }, () => { const D1 = d.x === 'pluie' ? h(2.6, 5.5) : h(9, 15); return `<i class="${d.x}" style="left:${h(0, 100).toFixed(1)}%;--s:${h(3, 6).toFixed(1)}px;opacity:${h(.25, .7).toFixed(2)};--a:${d.x === 'pluie' ? 0 : h(-30, 30) | 0}px;--b:${d.x === 'pluie' ? 0 : h(-30, 30) | 0}px;animation-duration:${D1.toFixed(1)}s;animation-delay:-${h(0, D1).toFixed(1)}s"></i>`; }).join('') : ''); };
/* hors de Noël, pas de guirlande (demandé le 22/12/2026) : chaque époque habille les deux coins du haut à sa façon.
   Comme le reste du décor : des dessins fixes, que la carte graphique déplace ou éclaire toute seule, et tout se repose après un moment. */
let DS = null;   /* le décor de la série du mois, une fois connu */
const f1 = n => n.toFixed(1), rad = a => a * Math.PI / 180;
const folio = (x, y, a, l, w) => { const c = Math.cos(a), s = Math.sin(a), m = l * .5; return `M${f1(x)} ${f1(y)}Q${f1(x + c * m - s * w)} ${f1(y + s * m + c * w)} ${f1(x + c * l)} ${f1(y + s * l)}Q${f1(x + c * m + s * w)} ${f1(y + s * m - c * w)} ${f1(x)} ${f1(y)}z`; };
const palme = ([cx, cy, ex, ey, n, l, c]) => { let d = ''; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, x = 2 * u * t * cx + t * t * ex, y = 2 * u * t * cy + t * t * ey, a = Math.atan2(2 * u * cy + 2 * t * (ey - cy), 2 * u * cx + 2 * t * (ex - cx)); for (const s of [-1, 1]) d += folio(x, y, a + s * (1.05 - t * .7), l * (1 - t * .5), 3.4); } return `<path d="${d}" fill="${c}"/><path d="M0 0Q${cx} ${cy} ${ex} ${ey}" fill="none" stroke="#0f6b3c" stroke-width="1.6"/>`; };
const toile = () => { const G = [0, 18, 36, 54, 72, 90].map(rad); return G.map(a => `M0 0L${f1(Math.cos(a) * 150)} ${f1(Math.sin(a) * 150)}`).join('') + [24, 44, 66, 90, 116, 142].map(R => G.slice(0, -1).map((a, i) => { const b = G[i + 1], m = (a + b) / 2, k = R * .84; return `M${f1(R * Math.cos(a))} ${f1(R * Math.sin(a))}Q${f1(k * Math.cos(m))} ${f1(k * Math.sin(m))} ${f1(R * Math.cos(b))} ${f1(R * Math.sin(b))}`; }).join('')).join(''); };
const CIRC = [['M-6 14H74l14 14H196l12-12H330', 0, [[88, 28], [330, 16]]], ['M-6 30H46l26 26H150l10 10H214', 1, [[72, 56], [214, 66]]], ['M-6 48H22l34 34V128', 2, [[22, 48], [56, 128]]], ['M120-6V8l12 12H250l10 10H290', 1, [[132, 20], [290, 30]]], ['M-6 70H10l22 22V158', 0, [[32, 92], [32, 158]]], ['M-6 104H4l8 8V176', 2, [[12, 176]]]];
function coins(k) {
  if (k === 'ete') { const P = [[96, -20, 196, 24, 17, 40, '#1b8f51'], [88, 10, 172, 66, 16, 40, '#27a862'], [66, 30, 128, 104, 15, 38, '#1f9a58'], [38, 46, 74, 128, 14, 34, '#2fb56c'], [8, 56, 22, 136, 13, 28, '#1b8f51']];
    return `<div class="coin g"><svg class="tr bal2" viewBox="0 0 420 170">${P.map(palme).join('')}<g fill="#8a5a2b"><circle cx="14" cy="12" r="9"/><circle cx="32" cy="5" r="8"/><circle cx="6" cy="30" r="8"/></g></svg></div>`
      + `<div class="coin d"><svg class="tour" viewBox="-100 -100 200 200"><g fill="#ffc531" opacity=".85">${Array.from({ length: 16 }, (_, i) => `<path d="M-6-45L0-${i % 2 ? 74 : 94}L6-45z" transform="rotate(${i * 22.5})"/>`).join('')}</g></svg><svg class="dis" viewBox="-100 -100 200 200"><defs><radialGradient id="so"><stop offset="0" stop-color="#fff6c9"/><stop offset=".55" stop-color="#ffd84a"/><stop offset="1" stop-color="#ffb020"/></radialGradient></defs><circle r="38" fill="url(#so)"/></svg><svg class="tr vol" viewBox="0 0 420 170"><path d="M150 44q9-11 17 0q9-11 18 0M206 74q7-9 13 0q7-9 14 0M110 88q6-7 11 0q6-7 12 0" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".85"/></svg></div>`; }
  if (k === 'halloween') { const T = `<path d="${toile()}" fill="none" stroke="#e9ddff" stroke-width="1.100" opacity=".5"/>`;
    return `<div class="coin g"><svg class="tr" viewBox="0 0 420 170">${T}</svg><svg class="fil2" viewBox="0 0 34 120"><path d="M17-60V82" stroke="#e9ddff" stroke-width="1" opacity=".7"/><g stroke="#07040a" stroke-width="2" fill="none" stroke-linecap="round"><path d="M13 88Q3 82 4 74M12 92Q1 90 0 84M12 97Q2 100 1 108M14 101Q7 108 8 115M21 88Q31 82 30 74M22 92Q33 90 34 84M22 97Q32 100 33 108M20 101Q27 108 26 115"/></g><ellipse cx="17" cy="97" rx="7.500" ry="9" fill="#120a18" stroke="#7a4bd0" stroke-width=".8"/><circle cx="17" cy="86" r="5" fill="#120a18" stroke="#7a4bd0" stroke-width=".8"/><circle cx="15" cy="85" r="1.200" fill="#ff7a1a"/><circle cx="19" cy="85" r="1.200" fill="#ff7a1a"/></svg></div>`
      + `<div class="coin d"><svg class="dis lune" viewBox="-100 -100 200 200"><circle r="92" fill="#ffb24a" opacity=".16"/><circle r="60" fill="#ffe2a6"/><g fill="#e6bf7c" opacity=".7"><circle cx="-22" cy="14" r="11"/><circle cx="-34" cy="-10" r="6"/><circle cx="-4" cy="32" r="8"/></g></svg><svg class="tr m" viewBox="0 0 420 170">${T}</svg><svg class="tr vol" viewBox="0 0 420 170">${[[250, 40, 1.7], [196, 74, 1.1], [300, 88, .9]].map(([x, y, z]) => `<g transform="translate(${x} ${y}) scale(${z})">${OBJ.chauve}</g>`).join('')}</svg></div>`; }
  const d = DS; if (!d) return '';
  if (d.x === 'pluie') { const L = d.l, defs = `<defs>${L.map((c, i) => `<radialGradient id="cn${i}"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`;
    const un = c => `<div class="coin ${c}"><svg class="tr" viewBox="0 0 420 170" fill="none">${CIRC.map(([p, i]) => `<path d="${p}" fill="none" stroke="${L[i]}" stroke-width="5" opacity=".13"/><path d="${p}" fill="none" stroke="${L[i]}" stroke-width="1.400" opacity=".75"/>`).join('')}${CIRC.map(([, i, N]) => N.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.400" fill="#04070c" stroke="${L[i]}" stroke-width="1.400"/>`).join('')).join('')}</svg>${[0, 1, 2].map(n => `<svg class="tr lu l${n}" viewBox="0 0 420 170">${defs}${CIRC.filter(x => x[1] === n).map(([, i, N]) => N.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="url(#cn${i})"/>`).join('')).join('')}</svg>`).join('')}</div>`;
    return un('g') + un('d m'); }
  /* les autres séries : deux projecteurs de cinéma à leurs couleurs, et leurs objets collés dans la marge */
  const [a, b, c] = d.l, t = i => d.t[i % d.t.length], un = (s, i) => `<div class="coin ${s}" style="--c1:${s === 'g' ? a : b};--c2:${s === 'g' ? c : a}"><i class="fx${s === 'g' ? '' : ' m'}"></i>${[[0, 0], [1, 1], [2, 2]].map(([n, p]) => `<span class="stk s${p}">${svgO(t(i + n))}</span>`).join('')}</div>`;
  return un('g', 0) + un('d', 3);
}
function guirlande(k) {
  if (k !== 'noel') return coins(k); const g = GUIR[k]; g.p = g.p.filter(x => x[0]); const L = [[-8, 1, 200, 15], [200, 2, 420, 12]], P = L.flatMap(([a, y, b, c]) => { const n = Math.round((b - a) / 26); return Array.from({ length: n - 1 }, (_, i) => { const u = (i + 1) / n; return [a + (b - a) * u, y + 4 * c * u * (1 - u)]; }); }).map(([x, y], i) => [x.toFixed(1), y.toFixed(1), i % g.l.length, i % 3]);
  const defs = `<defs>${g.l.map((c, i) => `<radialGradient id="gl${i}"><stop offset="0" stop-color="${c}"/><stop offset=".3" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}<radialGradient id="gbo" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff7a7a" stop-opacity=".9"/><stop offset=".5" stop-color="#c81e28" stop-opacity="0"/><stop offset="1" stop-color="#3c0308" stop-opacity=".75"/></radialGradient></defs>`;
  const un = c => `<div class="guir ${c}"><svg class="fil" viewBox="0 0 420 40">${defs}<path d="${L.map(([a, y, b, c]) => `M${a} ${y}Q${(a + b) / 2} ${y + 2 * c} ${b} ${y}`).join('')}" fill="none" stroke="${g.f || '#0d3a2b'}" stroke-width="1.600"/>${P.map(([x, y, i]) => `<rect x="${x - 1.6}" y="${y - .4}" width="3.200" height="3.400" rx="1" fill="${g.f || '#14503c'}"/><ellipse cx="${x}" cy="${+y + 6.4}" rx="2.900" ry="4.200" fill="${g.l[i]}"/>`).join('')}</svg>`
    + [0, 1, 2].map(n => `<svg class="fil lu l${n}" viewBox="0 0 420 40">${P.filter(p => p[3] === n).map(([x, y, i]) => `<circle cx="${x}" cy="${+y + 6}" r="13" fill="url(#gl${i})"/>`).join('')}</svg>`).join('')
    + (g.p.length ? `<svg class="pend" viewBox="0 0 48 122">${g.p.map(([o, x, y]) => `<path d="M${x} 0V${y + 66 - (haut(o) ? 0 : 42) - 24}" stroke="${g.o || '#d8b25a'}" stroke-width=".7" opacity=".7"/><g transform="translate(${x} ${y + (haut(o) ? 42 : 0)})${/^(etoile|chauve|boule|citrouille)$/.test(o) ? '' : ' scale(.74)'}">${dessin(o)}</g>`).join('')}</svg>` : '') + '</div>';
  return un('g') + un('d');
}
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('nocta.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nocta.' + k, JSON.stringify(v)); } catch { } } };
/* bandes-annonces : la VF d'abord, puis la VOSTFR ; l'anglais seulement s'il n'y a rien en français. Une vraie bande-annonce avant un teaser, et la plus récente (demandé le 22/12/2026) */
const rangBA = v => (v.iso_639_1 === 'fr' ? (/\bvost|sous[- ]?titr/i.test(v.name || '') ? 10 : 0) : 20) + (v.type === 'Trailer' ? 0 : v.type === 'Teaser' ? 1 : 2);
const netBA = v => !v.size || v.size >= 1080 ? 0 : v.size >= 720 ? 1 : 2;
const triBA = L => [...L].sort((a, b) => rangBA(a) - rangBA(b) || netBA(a) - netBA(b) || String(b.published_at || '').localeCompare(String(a.published_at || '')));
const dur = m => m ? (m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`) : '';
const octets = n => n > 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' Go' : Math.round(n / 1e6) + ' Mo';
/* la tête de chaque profil : un personnage en 3D (celui choisi, sinon un par défaut) */
const teteU = s => new URL('3d/tete-' + s + '.webp', import.meta.url).href, teteD = c => ['astronaute', 'renard', 'ninja', 'hibou', 'robot-bulle'][(c || 0) % 5];
const ava = x => `<span class="av"><img src="${teteU(x.t || teteD(x.c))}" alt="" width="320" height="320" decoding="async"></span>`;
const dateFr = d => { try { return new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return d; } };

/* mauvais Wi-Fi : une demande qui reste bloquée est coupée au bout d'un moment, pour pouvoir la relancer (21/12/2026) */
const limite = ms => typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(ms) } : {};
export async function monter(hote, B) {
  const rc = await fetch(new URL('style.css' + new URL(import.meta.url).search, new URL('.', import.meta.url)), limite(20e3)); if (!rc.ok) throw new Error('style');
  const css = await rc.text(), S = hote.shadowRoot || hote.attachShadow({ mode: 'open' }), moi = () => { try { return B.nom() || ''; } catch { return ''; } };
  if (!document.querySelector('#nocta-fonts,link[href*="family=Figtree"]')) { const l = document.createElement('link'); l.id = 'nocta-fonts'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800;900&family=Archivo+Black&family=Bebas+Neue&family=Anton&display=swap'; document.head.appendChild(l); }
  /* la barre du haut : l'essentiel dedans, le reste dans « Plus » (demandé le 22/12/2026) ; en petit écran, Jeux et Sagas passent aussi dans « Plus » */
  const BARRE = [['accueil', 'Accueil'], ['series', 'Séries'], ['films', 'Films'], ['jeux', 'Jeux'], ['sagas', 'Sagas']], SERRE = [['jeux', 'Jeux', 'manette'], ['sagas', 'Sagas', 'pile']],
    PLUS = [['making', 'Making of', 'making'], ['ceremonies', 'Cérémonies', 'coupe'], ['ma-liste', 'Ma liste', 'check'], ['classements', 'Les tops', 'podium'], ['mestops', 'Mes tops', 'coupe'], ['hors-ligne', 'Téléchargements', 'dl'], ['nouveautes', 'Nouveautés', 'eclat'], ['animation', 'Animation', 'palette'], ['langues', 'Langues', 'globe']];
  const quel = () => B.profs().find(p => p.on) || { id: 'moi', n: moi(), c: 0 };
  S.innerHTML = `<style>${css}</style><div id="app"><header id="nav">${guirlande(EPOQUE)}<a class="logo" data-go="accueil" role="button" tabindex="0" aria-label="Streamly, accueil" style="--lg:url(${LOGO})"><img src="${LOGO}" alt="Streamly" width="420" height="102" decoding="async"><i class="lu" aria-hidden="true"></i>${NOEL ? BONNET : ''}</a>
    <nav class="barre verre" id="tabs" aria-label="Menu"><i class="goutte" aria-hidden="true"></i>${BARRE.map(([k, n]) => `<a data-go="${k}" role="button" tabindex="0"${SERRE.some(x => x[0] === k) ? ' class="lrg"' : ''}>${n}</a>`).join('')}<button id="plus" aria-haspopup="true" aria-expanded="false">Plus ${I.tri}</button><button class="sbtn" id="sbtn" aria-label="Rechercher" title="Rechercher un film, une série…">${I.loupe}</button>
      <div class="search" id="search" role="search">${I.loupe}<input id="q" type="search" placeholder="Rechercher un film, une série…" autocomplete="off" aria-label="Rechercher un film ou une série"><button id="qx" aria-label="Fermer la recherche" title="Fermer">${I.close}</button></div></nav>
    <div class="tools"><button class="ic" id="dlb" data-go="hors-ligne" aria-label="Mes téléchargements" title="Mes téléchargements">${I.dl}<span class="bd" id="dlbd" hidden></span></button>
      <button class="ic" id="bell" aria-label="Notifications" title="Notifications">${I.bell}<span class="bd" id="bd" hidden></span></button>
      <button class="me" id="me" aria-label="Menu">${ava(quel())}${I.tri}</button>
      <button class="ic" id="quit" aria-label="Retour à ma collection" title="Retour à ma collection">${I.close}</button></div>
    <div class="menu plus verre" id="nav2" hidden>${SERRE.map(([k, n, i]) => `<a data-go="${k}" role="button" tabindex="0" class="ser">${I[i]}${n}</a>`).join('')}${PLUS.map(([k, n, i]) => `<a data-go="${k}" role="button" tabindex="0">${I[i]}${n}</a>`).join('')}</div><div class="menu bell" id="bellmenu" hidden></div><div class="menu" id="memenu" hidden></div></header>
    <main id="view"></main><footer class="foot">Films, séries, images et notes : données TMDB. Tops : classements du jour de Netflix, Prime Video, Disney+, Canal+, HBO Max, Apple TV, Paramount+, TF1+ et M6+ (JustWatch). Les sources viennent des add-ons de ton compte Stremio.</footer></div>
    <div id="hover"></div><div id="modal" class="ov" hidden></div><div id="choix" class="ov" hidden></div><div id="neige" class="${EPOQUE}" aria-hidden="true">${TOMBE[EPOQUE] ? flocons(TOMBE[EPOQUE]) : ''}${AN ? flocons(22, 'or') : ''}</div><div id="gate" class="gate" hidden></div><div id="qz" class="qz" role="dialog" aria-modal="true" aria-label="Quiz" hidden></div><div id="toast" role="status" aria-live="polite"></div>`;
  hote.dataset.ep = EPOQUE;
  /* le décor se pose d'un coup, et se repose tout seul si la série change (nouveau mois, nouveau choix) */
  let posé = '';
  function habille(m) {
    const d = decoDe(m); if (!d) return; const k = EPOQUE + JSON.stringify(m ? [m.tv, m.h, m.e, m.dos] : 0); if (k === posé) return; posé = k;
    if (d.v) for (const x in d.v) hote.style.setProperty('--' + x, d.v[x]);
    if (m && m.dos) hote.style.setProperty('--fond', `url(https://image.tmdb.org/t/p/w1280${m.dos})`);
    d.t.slice(0, 4).concat(d.t).slice(0, 4).forEach((o, i) => hote.style.setProperty('--o' + (i + 1), uriO(o))); hote.style.setProperty('--frise', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.t.length * 64} 32">${d.t.map((o, i) => `<g transform="translate(${i * 64 + 32} 5) scale(.8)">${dessin(o)}</g>`).join('')}</svg>`)}")`); hote.style.setProperty('--fl', d.t.length * 64 + 'px'); hote.dataset.ob = 1;
    DS = d;
    const nav = S.querySelector('#nav'); nav.querySelectorAll('.guir,.coin').forEach(x => x.remove()); nav.insertAdjacentHTML('afterbegin', guirlande(EPOQUE)); const lg = S.querySelector('.logo'); lg.querySelectorAll('.ob').forEach(x => x.remove()); if (d.c) lg.insertAdjacentHTML('beforeend', `<span class="ob${/^lunet/.test(d.c) ? ' lun' : ''}">${svgO(d.c)}</span>`);
    const n = S.querySelector('#neige'); n.querySelectorAll('.ob,.pluie,.eclats').forEach(x => x.remove()); n.insertAdjacentHTML('beforeend', flotte(d));
    const g = S.querySelector('#gate'); if (!g.hidden) { g.querySelectorAll('.guir,.coin').forEach(x => x.remove()); g.insertAdjacentHTML('afterbegin', guirlande(EPOQUE)); }
    const f = S.querySelector('.foot'); let z = f.querySelector('.fm'); if (EPOQUE === 'serie' && m) { if (!z) { z = document.createElement('div'); z.className = 'fm'; f.prepend(z); } z.innerHTML = `<span>Ce mois-ci, Streamly est aux couleurs de</span> <b data-lm="tv_${m.tv}">${esc(String(m.n || '').replace(/\s*[—–(].*$/, '').trim())}</b>`; }
  }
  const $ = (s, r = S) => r.querySelector(s), $$ = (s, r = S) => [...r.querySelectorAll(s)];
  const vue = $('#view'), hov = $('#hover'), modal = $('#modal'), qi = $('#q'), fin = matchMedia('(hover:hover) and (pointer:fine)');
  let ou = 'accueil', avant = 'accueil', q = '', tour = 0, D = { reprendre: [], encours: [], msg: null }, tops = null, tT = 0;
  const genre = { movie: '', tv: '' }, langue = { l: 'ko', mt: 'tv', tri: 'popularity.desc' }, cleN = () => { const p = quel(); return 'notes' + (p.id === 'moi' ? '' : '|' + p.id); };
  let notes = LS.get(cleN(), {});
  const toast = (m, annule) => { const e = $('#toast'); e.textContent = m; if (annule) { const b = document.createElement('button'); b.textContent = 'Annuler'; b.onclick = () => { e.classList.remove('on', 'act'); annule(); }; e.append(b); } e.classList.toggle('act', !!annule); e.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('on', 'act'), annule ? 7000 : 2600); };

  /* ---------- le catalogue ---------- */
  const memo = new Map(), T = new Map(), R = new Map();
  function api(chemin, p = {}) {
    const u = new URL('https://api.themoviedb.org/3/' + chemin); u.searchParams.set('api_key', B.cle); u.searchParams.set('language', 'fr-FR');
    for (const k in p) if (p[k] !== '' && p[k] != null) u.searchParams.set(k, p[k]);
    const k = u.href; if (memo.has(k)) return memo.get(k);
    const go = n => fetch(k, limite([25e3, 14e3, 8e3][n - 1])).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).catch(e => n > 1 && navigator.onLine !== false ? new Promise(ok => setTimeout(ok, 1200)).then(() => go(n - 1)) : Promise.reject(e));
    const pr = go(3).catch(e => { memo.delete(k); throw e; }); memo.set(k, pr); return pr;
  }
  function titre(r, mt) {
    mt = r.media_type || r.mt || mt; if (mt !== 'movie' && mt !== 'tv' || !r.id || r.adult) return null;
    const id = mt + '_' + r.id, d = r.release_date || r.first_air_date || r.d || '', G = mt === 'tv' ? GS : GF;
    let t = T.get(id); if (!t) T.set(id, t = { id, mt, tid: r.id });
    const n = r.title || r.name || r.t; if (n && (!t.n || nonLatin.test(t.n))) t.n = n;
    t.dos ||= r.backdrop_path || r.b || ''; t.aff ||= r.poster_path || r.p || ''; t.syn ||= r.overview || r.ov || ''; t.note ||= r.vote_average || 0; t.votes ||= r.vote_count || 0;
    if (d && (!t.date || !/-01-01$/.test(d))) { t.date = d; t.y = d.slice(0, 4); }
    if (r.genre_ids) { t.gi = r.genre_ids; t.g = t.gi.map(x => NG[x]).filter(Boolean); } t.g ||= []; t.gi ||= []; t.vo ||= r.original_language || '';
    t.bientot = mt === 'movie' && t.date > jour();
    return t;
  }
  /* y a-t-il une vraie version française dans TES add-ons ? retenu ici : 1 = oui, 0 = non, 2 = seulement filmé au cinéma ; et le jour où elle est arrivée */
  const VF = LS.get('vf', {}), vfC = t => { const x = VF[t.id]; return x && Date.now() - x[1] < [2, 30, 1][x[0]] * 864e5 ? x[0] : -1; }, arrivee = id => (VF[id] || [])[2] || 0;
  if (!LS.get('vfNet', 0)) { Object.keys(VF).forEach(k => { if (VF[k][0] === 1 && /^movie/.test(k)) VF[k][1] = 0; }); LS.set('vf', VF); LS.set('vfNet', 1); }   /* des bandes-annonces avaient compté comme « version française » : tout est redemandé une fois */
  function vfNote(t, r) {
    if (!r || !(r.n + r.x + (r.b || 0))) return -1; const v = r.cam || !(r.n + r.x) ? 2 : r.vf || t.vo === 'fr' ? 1 : 0, a = VF[t.id]; VF[t.id] = [v, Date.now(), v === 1 && a ? a[2] || (a[0] !== 1 ? Date.now() : 0) : 0, r.st ? 1 : 0, r.k4 || (!r.tout && a && a[4] && Date.now() - a[1] < 14 * 864e5) ? 1 : r.tout ? 0 : a ? a[4] : undefined];
    if (v === 1 && a && a[0] !== 1 && t.vo !== 'fr') B.notif({ id: 'vf_' + t.id, k: 'vf', t: t.n, m: (t.mt === 'tv' ? 'La série' : 'Le film') + ' est disponible en version française', mt: t.mt, tid: t.tid, im: t.dos ? IMG + 'w780' + t.dos : '', p: t.aff ? IMG + 'w342' + t.aff : '' }, { bas: !B.suivi(t.id) });
    const k = Object.keys(VF); if (k.length > 800) k.sort((x, y) => VF[x][1] - VF[y][1]).slice(0, 100).forEach(x => delete VF[x]); LS.set('vf', VF); return v;
  }
  const vfDe = t => vfC(t) >= 0 || !B.compte() ? Promise.resolve(vfC(t)) : Promise.resolve(B.sources(carteDe(t))).then(r => vfNote(t, r)).catch(() => -1);
  /* encore au cinéma en France (rien de regardable avant ~1 mois) et tout juste sorti en numérique */
  const CINE = new Map(), NUM = new Map(); let srt = null;
  function sorties() {
    if (srt) return srt; const f = (ty, d, neuf) => p => api('discover/movie', { region: 'FR', with_release_type: ty, 'release_date.gte': ilYa(d), 'release_date.lte': jour(), 'primary_release_date.gte': ilYa(neuf), sort_by: 'popularity.desc', page: p }).then(j => j.results || []);
    const tout = Promise.all([...[1, 2, 3].map(f('4|5', 75, 420)), ...[1, 2, 3].map(f('2|3', 45, 150))]).then(A => { A.slice(0, 3).flat().forEach(r => NUM.set(r.id, r)); A.slice(3).flat().forEach(r => { if (!NUM.has(r.id)) CINE.set(r.id, r); }); }, () => { srt = null; });
    return srt = Promise.race([tout, attends(2500)]);
  }
  const auCine = t => t.mt === 'movie' && !t.bientot && CINE.has(t.tid) && vfC(t) !== 1;
  const neuf = t => t.bientot || [0, 2].includes(vfC(t)) ? false : arrivee(t.id) > Date.now() - 21 * 864e5 || (t.mt === 'movie' ? NUM.has(t.tid) && NUM.get(t.tid).release_date >= ilYa(30) : !!t.date && t.date <= jour() && t.date >= ilYa(45));
  /* on ne propose pas ce qui n'existe pas en français, et ce qui est encore au cinéma passe derrière */
  const propre = L => L.filter(t => t && t.n && t.syn && !nonLatin.test(t.n) && (t.dos || t.aff) && notes[t.id] !== 1 && vfC(t) !== 0);
  const recule = L => [...L.filter(t => !auCine(t)), ...L.filter(auCine)];
  const page = (chemin, p, mt) => n => Promise.all([api(chemin, { ...p, page: n }), sorties()]).then(([j]) => ({ L: recule(propre((j.results || []).map(r => titre(r, mt)))), fin: n >= Math.min(j.total_pages || 1, 500) }));
  const idsL = ids => Promise.all(ids.map(k => { const [m, i] = k.split('_'); return api(m + '/' + i).then(d => titre({ ...d, media_type: m, genre_ids: (d.genres || []).map(g => g.id) })).catch(() => null); })).then(L => L.filter(t => t && t.n && (t.dos || t.aff) && notes[t.id] !== 1));
  const idsSrc = (ids, par = 12) => n => idsL(ids.slice((n - 1) * par, n * par)).then(L => ({ L, fin: n * par >= ids.length }));
  const saga = ids => fixe(() => Promise.all([].concat(ids).map(i => api('collection/' + i).catch(() => ({})))).then(A => A.flatMap(c => (c.parts || []).map(r => titre(r, 'movie')).filter(t => t && t.n && t.date && (t.dos || t.aff)).sort((a, b) => a.date.localeCompare(b.date)))));
  const apres = (a, k, b) => n => n <= k ? a(n).then(x => ({ L: x.L, fin: false })) : b(n - k);
  const motSrc = k => melange(decouvre('movie', { with_keywords: k, sort_by: 'vote_count.desc', 'vote_count.gte': 40 }), decouvre('tv', { with_keywords: k, sort_by: 'vote_count.desc', 'vote_count.gte': 12 }));
  const tagSrc = n => { const x = TAGS.find(y => y[0] === n), f = motSrc(x ? x[1].join('|') : '0'); return n === 'Sexe' ? apres(idsSrc([...SEXE]), Math.ceil(SEXE.size / 12), f) : f; };
  const genreSrc = id => { const f = GF[id] ? id : PAIRES[id], s = GS[id] ? id : PAIRES[id]; return melange(...[f && G('movie', f), s && G('tv', s)].filter(Boolean)); };
  const persSrc = id => n => api(`person/${id}/combined_credits`).then(c => { const vu = new Set(), poids = x => (x.vote_count || 0) * ((x.order ?? 3) < 6 ? 1 : .35);
    const L = [...(c.cast || []).filter(x => !/\b(self|himself|herself)\b|lui-m[êe]me|elle-m[êe]me/i.test(x.character || '') && !(x.genre_ids || []).some(g => g === 10767 || g === 10763)), ...(c.crew || []).filter(x => /^(Director|Creator)$/.test(x.job))].filter(x => !vu.has(x.media_type + x.id) && vu.add(x.media_type + x.id)).sort((a, b) => poids(b) - poids(a)).map(r => titre(r)).filter(t => t && t.n && !nonLatin.test(t.n) && (t.dos || t.aff));
    return { L: L.slice((n - 1) * 40, n * 40), fin: n * 40 >= L.length }; });
  /* ce qui te ressemble : les recommandations de ce que tu regardes, de ce que tu as vu récemment et de tes préférés ; ce qui revient plusieurs fois passe devant */
  const pourToi = (mt = '', saute = 0) => async n => {
    const vus = new Set(), g = [...B.gouts(), ...Object.keys(notes).filter(k => notes[k] > 1).reverse().map(k => ({ mt: k.split('_')[0], tid: +k.split('_')[1], n: '' }))].filter(x => (!mt || x.mt === mt) && !vus.has(x.mt + x.tid) && vus.add(x.mt + x.tid)).slice(0, 10);
    if (!g.length) return page(`trending/${mt || 'all'}/week`, {}, mt)(n);
    const A = await Promise.all(g.map(x => page(`${x.mt}/${x.tid}/recommendations`, {}, x.mt)(n).catch(() => ({ L: [], fin: true })))), M = new Map();
    A.forEach((a, i) => a.L.forEach((t, k) => { if (mt && t.mt !== mt) return; const p = (1 - i * .06) / (1 + k / 8) * (.5 + (t.note || 5) / 14), o = M.get(t) || { s: 0, m: 0, de: '' }; o.s += p; if (p > o.m) { o.m = p; o.de = g[i].n; } M.set(t, o); }));
    const L = [...M].filter(([t]) => !B.dansListe(t.id)).sort((a, b) => b[1].s - a[1].s).map(([t, o]) => { t.pq = o.de; return t; });
    return { L: n === 1 && saute && L.length > saute + 8 ? L.slice(saute) : L, fin: A.every(a => a.fin) };
  };
  const decouvre = (mt, p = {}) => page('discover/' + mt, { sort_by: 'popularity.desc', 'vote_count.gte': 60, include_adult: 'false', ...p }, mt);
  const fixe = f => n => n > 1 ? Promise.resolve({ L: [], fin: true }) : Promise.resolve(f()).then(L => ({ L, fin: true }));
  const melange = (...F) => n => Promise.all(F.map(f => f(n).catch(() => ({ L: [], fin: true })))).then(A => { const L = []; for (let i = 0; A.some(a => a.L[i]); i++) A.forEach(a => a.L[i] && L.push(a.L[i])); return { L, fin: A.every(a => a.fin) }; });
  /* « Vient de sortir en français » : la VF vient d'arriver dans tes add-ons, puis les sorties numériques françaises */
  const nouvelles = fixe(async () => { await sorties(); const r = Object.keys(VF).filter(k => arrivee(k) > Date.now() - 21 * 864e5).sort((a, b) => VF[b][2] - VF[a][2]).slice(0, 20), A = r.length ? await idsL(r) : [], ici = new Set(A.map(t => t.id));
    return [...A, ...[...NUM.values()].filter(x => x.release_date >= ilYa(40)).map(x => titre({ ...x, release_date: '' }, 'movie')).filter(t => t && !ici.has(t.id))].filter(t => t.n && t.syn && !nonLatin.test(t.n) && (t.dos || t.aff) && notes[t.id] !== 1 && ![0, 2].includes(vfC(t)) && !auCine(t)); });
  /* « Films de 2026 » (demandé le 22/12/2026) : sortis cette année, ET trouvés dans tes add-ons en 4K et en français dans la même source. En janvier et février, on garde encore l'année d'avant. */
  const AN4 = +jour().slice(0, 4) - (jour().slice(5, 7) < '03' ? 1 : 0), ok4 = t => { const x = VF[t.id]; return !!x && x[0] === 1 && x[4] === 1; }; let c4 = null;
  const candidats4 = () => c4 ||= Promise.all([...[1, 2, 3, 4, 5].map(p => ({ region: 'FR', with_release_type: '4|5', 'release_date.gte': AN4 + '-01-01', 'release_date.lte': jour(), 'primary_release_date.gte': AN4 + '-01-01', 'primary_release_date.lte': AN4 + '-12-31', page: p })), ...[1, 2, 3].map(p => ({ 'primary_release_date.gte': AN4 + '-01-01', 'primary_release_date.lte': ilYa(60) < AN4 + '-12-31' ? ilYa(60) : AN4 + '-12-31', 'vote_count.gte': 40, page: p }))].map(p => vite('discover/movie', { sort_by: 'popularity.desc', ...p }))).then(A => {
    const V = new Set(), L = A.flatMap(j => j.results || []).filter(r => !V.has(r.id) && V.add(r.id)).map(r => titre(r, 'movie')); if (!L.length) c4 = null; return L.filter(t => t && t.n && t.syn && !nonLatin.test(t.n) && (t.dos || t.aff)); });
  const films4 = fixe(async () => (await candidats4()).filter(t => ok4(t) && notes[t.id] !== 1));
  const lesTops = () => tops ||= fetch('tops.json?n=' + Math.floor(Date.now() / 9e5), { cache: 'no-cache', ...limite(15e3) }).then(r => r.json()).catch(() => { tops = null; return {}; });
  const top10 = (mt, q = 'tout') => fixe(() => lesTops().then(j => (q === 'stremio' ? (j.stremio || {})[mt === 'tv' ? 'tv' : 'films'] || [] : q === 'cine' ? (j.bo || []).slice(0, 10) : duTop(j, mt === 'tv' ? 'tv' : 'films', q)).map((r, i) => { const b = titre(r, mt); if (!b) return null; if (q === 'tout') b.rang = i + 1; const t = Object.create(b); t.pf = r.pf; t.av = q === 'tout' || !r.p0 ? 0 : r.p0 - (r.r || i + 1); return t; }).filter(Boolean)));

  /* « Sorties cette semaine » (demandé le 22/12/2026) : tout ce qui sort du lundi au dimanche en France, au cinéma, à la maison, les nouvelles séries et les nouvelles saisons */
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), SANSG = '10766|10767|10763|10764';
  const deci = (ty, p) => api('discover/' + ty, { include_adult: 'false', sort_by: 'popularity.desc', ...p }).then(j => j.results || []).catch(() => []);
  const lisible = t => t && t.n && t.syn && !nonLatin.test(t.n) && (t.dos || t.aff) && notes[t.id] !== 1;
  const semaine = fixe(async () => {
    const l = new Date(); l.setDate(l.getDate() - (l.getDay() + 6) % 7); const a = iso(l), b = iso(new Date(l.getFullYear(), l.getMonth(), l.getDate() + 6)), dans = d => d >= a && d <= b, S = [];
    const F = (ty, d) => deci('movie', { region: 'FR', with_release_type: ty, 'release_date.gte': a, 'release_date.lte': b, 'primary_release_date.gte': ilYa(d) }), met = (r, mt, q, d) => { const t = titre(mt === 'movie' && !dans(r.release_date || '') ? { ...r, release_date: '' } : r, mt); if (!lisible(t) || S.some(x => x[0] === t)) return; QD.set(t.id, (dans(d || '') ? jourC(d) + ' · ' : '') + q); S.push([t, r.popularity || 0]); };
    const [mais, cine, neuves, ep] = await Promise.all([F('4|5|6', 420), F('2|3', 420), deci('tv', { 'first_air_date.gte': a, 'first_air_date.lte': b }), deci('tv', { 'air_date.gte': a, 'air_date.lte': b, without_genres: SANSG.replace(/\|/g, ','), 'vote_count.gte': 40 })]);
    neuves.forEach(r => met(r, 'tv', 'Nouvelle série', r.first_air_date)); cine.forEach(r => met(r, 'movie', 'Au cinéma', r.release_date)); mais.forEach(r => met(r, 'movie', 'À la maison', r.release_date));
    (await Promise.all(ep.slice(0, 18).map(r => api('tv/' + r.id).catch(() => null)))).forEach((d, i) => { const e = d && [d.next_episode_to_air, d.last_episode_to_air].find(x => x && x.episode_number === 1 && dans(x.air_date || '')); if (e && e.season_number > 1) met(ep[i], 'tv', 'Saison ' + e.season_number, e.air_date); });
    return S.sort((x, y) => y[1] - x[1]).map(x => x[0]);
  });
  /* « Ce que tu attends le plus » : exactement ton onglet Attentes, dans ton ordre, présenté comme le Top (demandé le 22/12/2026) */
  const mesAttentes = fixe(async () => { const L = B.attentes ? B.attentes().slice(0, 10) : []; return (await Promise.all(L.map(w => api(w.mt + '/' + w.tid).then(r => { const t = titre(r, w.mt); if (!t) return null; const c = Object.create(t); c.jr = w.d || (r.release_date || ''); c.sai = w.s; return c; }, () => null)))).filter(Boolean); });
  const carteA = (t, i) => { const d = t.jr && Date.parse(t.jr + 'T12:00'), n = d ? Math.ceil((d - Date.now()) / 864e5) : null, x = (t.sai ? 'Saison ' + t.sai + ' · ' : '') + (n === null ? 'Date inconnue' : n <= 0 ? 'Disponible' : n === 1 ? 'Demain' : n < 60 ? 'Dans ' + n + ' jours' : new Date(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })); return carteT(t, i).replace(/<\/div><\/div>$/, `<span class="bdg qd">${esc(x)}</span></div></div>`); };
  /* « Les plus attendus pour toi » : la suite de tes sagas et de tes séries d'abord, puis ce qui sort bientôt dans les genres que tu regardes le plus */
  const attendus = fixe(async () => {
    const E = B.etats(), dem = iso(new Date(Date.now() + (8 - (new Date().getDay() || 7)) * 864e5)), g = B.gouts().slice(0, 12), S = new Map(), G2 = {};
    const met = (t, p, q) => { if (!t || !lisible({ ...t, syn: t.syn || (p > 3 ? '.' : '') }) || E[t.id] === 2 && !q) return; const o = S.get(t.id) || { t, p: 0 }; o.p += p; if (q) o.q = q; S.set(t.id, o); };
    const [sg, D2, tv, ...F] = await Promise.all([lesSagas().catch(() => []), Promise.all(g.map(x => api(`${x.mt}/${x.tid}`).then(d => ({ ...d, mt: x.mt })).catch(() => null))), deci('tv', { 'first_air_date.gte': dem, without_genres: SANSG.replace(/\|/g, ',') }), ...[1, 2, 3].map(page => deci('movie', { region: 'FR', 'primary_release_date.gte': dem, page }))]);
    D2.forEach(d => d && (d.genres || []).forEach(x => [x.id, PAIRES[x.id]].flatMap(k => String(k || '').split('|')).filter(Boolean).forEach(k => { G2[k] = (G2[k] || 0) + 1 / g.length; })));
    sg.forEach(s => { const b = bilan(s, E); if (b.vus || b.cours) titresSg(s, E).filter(x => x.plus && x.t.date >= dem).forEach(x => met(x.t, 4 + b.vus / Math.max(1, b.sortis))); });
    D2.forEach(d => { const e = d && d.mt === 'tv' && d.next_episode_to_air; if (e && e.episode_number === 1 && e.air_date >= dem) met(titre({ ...d, media_type: 'tv', genre_ids: (d.genres || []).map(x => x.id) }), 5.5, `Saison ${e.season_number} · ${jourC(e.air_date, 1)}`); });
    const gout = t => t.gi.length ? t.gi.reduce((n, x) => n + (G2[x] || 0), 0) / Math.sqrt(t.gi.length) : 0;
    F.flat().forEach((r, i) => { const t = titre(r, 'movie'); if (t && t.date >= dem) met(t, 2 * (1 - i / 60) + 2.2 * gout(t)); }); tv.forEach((r, i) => { const t = titre(r, 'tv'); if (t && t.date >= dem) met(t, 1.4 * (1 - i / 20) + 2 * gout(t)); });
    return [...S.values()].sort((a, b) => b.p - a.p).slice(0, 40).map(o => { QD.set(o.t.id, o.q || jourC(o.t.date, 1)); return o.t; });
  });

  /* ---------- les sagas (demandé le 21/12/2026) : films, séries et dessins animés mélangés ; la liste vient de scripts/sagas.mjs ---------- */
  const GSG = [['heros', 'Super-héros'], ['sf', 'Science-fiction'], ['fanta', 'Magie et aventure'], ['action', 'Action et espions'], ['anim', 'Dessins animés'], ['manga', 'Animés japonais'], ['police', 'Policiers et thrillers'], ['series', 'Séries et leurs suites'], ['horreur', 'Horreur'], ['comedie', 'Comédies'], ['drame', 'Drames et romances'], ['autres', 'Et aussi']];
  const simple = s => sans(s).replace(/[^a-z0-9]+/g, ' ').trim(), nomC = n => String(n || '').replace(/\s*[-–:(]*\s*(saga|collection|trilogie|anthologie)\)?\s*$/i, '').trim();
  const SG = new Map(); let sgs = null;
  const prepSg = s => { s.k = s.l.map(x => (x[0] ? 'tv_' : 'movie_') + x[1]); s.m = simple(s.n); SG.set(s.i, s); return s; };
  const lesSagas = () => sgs ||= fetch(new URL('sagas.json' + new URL(import.meta.url).search, new URL('.', import.meta.url)), limite(25e3)).then(r => { if (!r.ok) throw new Error('sagas'); return r.json(); }).then(j => j.s.map(prepSg)).catch(e => { sgs = null; throw e; });
  /* une saga par son nom d'ici, ou directement depuis TMDB (c + numéro) */
  const uneSaga = async id => {
    const L = await lesSagas().catch(() => []); if (SG.has(id)) return SG.get(id); const n = +String(id).slice(1), s = L.find(x => (x.c || []).includes(n)); if (s) return s;
    const c = await api('collection/' + n), P = (c.parts || []).filter(r => r.title && (r.poster_path || r.backdrop_path)).sort((a, b) => (a.release_date || '9999').localeCompare(b.release_date || '9999'));
    return prepSg({ i: 'c' + n, n: nomC(c.name), g: 'autres', p: 0, f: c.backdrop_path || '', c: [n], l: P.map(r => [0, r.id, r.title, r.release_date || '', r.poster_path || '', r.backdrop_path || '', (r.genre_ids || []).includes(16) ? 1 : 0]) });
  };
  /* où en est CE profil : b.reste = ce qui est sorti et qu'il n'a pas encore vu */
  const bilan = (s, E) => { const j = jour(); let vus = 0, sortis = 0, cours = 0; s.l.forEach((x, i) => { const e = E[s.k[i]]; if ((x[3] && x[3] <= j) || e > 0) { sortis++; if (e === 2) vus++; else if (e === 1) cours++; } }); return { vus, cours, sortis, reste: sortis - vus }; };
  const nb = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`, combienSg = s => { const v = s.l.filter(x => x[0]).length, f = s.l.length - v; return [f && nb(f, 'film'), v && nb(v, 'série')].filter(Boolean).join(' · '); };
  const ditSg = (s, b) => b.vus && !b.reste ? 'Tu as tout vu' : b.vus || b.cours ? `Il te reste ${b.reste} sur ${b.sortis}` : combienSg(s);
  /* un seul titre pour la recherche : la saga passe devant, ses titres ne sont plus éparpillés dans les résultats */
  async function sagasPour(texte) {
    const k = simple(texte); if (k.length < 3) return []; const L = await lesSagas().catch(() => []), dans = (a, b) => (' ' + a + ' ').includes(' ' + b + ' ');
    const A = L.filter(s => s.m.startsWith(k) || (' ' + s.m).includes(' ' + k) || (s.m.length > 3 && dans(k, s.m))).sort((a, b) => (b.m === k) - (a.m === k) || b.m.startsWith(k) - a.m.startsWith(k) || b.p - a.p).slice(0, 3); if (A.length || k.length < 4) return A;
    const c = (((await api('search/collection', { query: texte }).catch(() => null)) || {}).results || []).find(r => simple(r.name).includes(k)), s = c && await uneSaga('c' + c.id).catch(() => null); return s && s.l.filter(x => x[3]).length > 1 ? [s] : [];
  }

  /* ---------- fragments ---------- */
  const aListe = t => B.dansListe(t.id);
  const btnListe = t => `<button class="circ${aListe(t) ? ' on' : ''}" data-liste="${t.id}" title="${aListe(t) ? 'Dans ta liste' : 'Ajouter à Ma liste'}" aria-label="${aListe(t) ? 'Dans ta liste' : 'Ajouter à Ma liste'}">${aListe(t) ? I.check : I.plus}</button>`;
  const icN = v => v ? `<img class="i3" src="${new URL('3d/pouce' + v + '.webp', new URL('.', import.meta.url)).href}" alt="" width="96" height="96" decoding="async">` : I.thumb;
  /* comme Netflix : un pouce rouge vers le bas, un pouce vert, deux pouces verts */
  /* 🎬 Making of (demandé le 22/12/2026) : un titre → toutes ses vidéos, rangées comme les épisodes d'une série.
     D'abord celles de TMDB (YouTube), puis Dailymotion, puis ce que donnent tes add-ons ; la liste se remplit au fur et à mesure. */
  const CATV = [['mk', 'Making of', 'Making of'], ['iv', 'Interviews', 'Interview'], ['bl', 'Bêtisiers', 'Bêtisier'], ['bn', 'Bonus', 'Bonus'], ['ex', 'Extraits', 'Extrait'], ['ba', 'Bandes-annonces', 'Bande-annonce']], CATO = CATV.map(c => c[0]);
  const catV = (x, ty) => { const n = sans(x); return ty === 'Bloopers' || /betisier|bloopers?|outtakes?|gag ?reel/.test(n) ? 'bl' : /interview|entretien|rencontre|round ?table|conference de presse|q ?& ?a\b|panel|parle de|raconte|reagit|\breacts?\b|\banswers?\b|\btalks?\b/.test(n) ? 'iv' : ty === 'Behind the Scenes' || /making[- ]?of|behind the scenes|coulisses|tournage|backstage|\binside\b|\bvfx\b|effets (speciaux|sp)|visual effects|storyboard|cascades?|stunts?|\bdecors\b|costumes|featurette|on set\b|the making/.test(n) ? 'mk' : ty === 'Featurette' ? 'bn' : ty === 'Clip' ? 'ex' : ty === 'Trailer' || ty === 'Teaser' || /trailer|teaser|bande[- ]annonce/.test(n) ? 'ba' : 'bn'; };
  const motsV = n => sans(n).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(x => x.length > 2 || /^\d$/.test(x));
  const parleDe = (x, n) => { const M = motsV(n), s = ' ' + sans(x).replace(/[^a-z0-9]+/g, ' ') + ' '; return M.length > 0 && M.every(m => s.includes(' ' + m + ' ')); };
  const COUL = /making.?of|behind.the.scenes|coulisses|tournage|featurette|betisier|bloopers|interview|bonus|\bvfx\b|effets speciaux|stunt|cascade|backstage|on set\b/;
  async function lesBonus(t, pose) {
    await details(t); const V = [], K = new Set(), mets = v => { if (!K.has(v.k)) { K.add(v.k); V.push(v); } }, trie = () => V.sort((a, b) => CATO.indexOf(a.c) - CATO.indexOf(b.c) || b.fr - a.fr || (a.o === 'Dailymotion') - (b.o === 'Dailymotion') || String(b.d).localeCompare(String(a.d)));
    const yt = (u, s, l) => api(u + '/videos', { language: l }).then(j => (j.results || []).filter(v => v.site === 'YouTube').forEach(v => mets({ k: 'yt:' + v.key, n: v.name, c: catV(v.name, v.type), fr: v.iso_639_1 === 'fr' ? 1 : 0, s, d: v.published_at || '', im: 'https://i.ytimg.com/vi/' + v.key + '/hqdefault.jpg', o: 'YouTube' })));
    const dm = q => fetch('https://api.dailymotion.com/videos?' + new URLSearchParams({ search: q, fields: 'id,title,thumbnail_360_url,duration,language,created_time', limit: 40, sort: 'relevance' }), limite(9000)).then(r => r.json()).then(j => (j.list || []).forEach(v => { if (v.duration >= 40 && /^(fr|en)$/.test(v.language || 'fr') && COUL.test(sans(v.title)) && (parleDe(v.title, t.n) || parleDe(v.title, t.ori))) mets({ k: 'dm:' + v.id, n: v.title, c: catV(v.title, ''), fr: v.language === 'fr' ? 1 : 0, d: v.created_time ? new Date(v.created_time * 1e3).toISOString() : '', im: v.thumbnail_360_url, o: 'Dailymotion', se: v.duration }); }));
    const ch = `${t.mt}/${t.tid}`, F = [yt(ch, 0, 'fr-FR'), yt(ch, 0, 'en-US'), ...(t.mt === 'tv' ? t.liste.slice(0, 8).flatMap(s => ['fr-FR', 'en-US'].map(l => yt(ch + '/season/' + s.season_number, s.season_number, l))) : [])];
    if (motsV(t.n).join('').length > 3) F.push(dm(t.n + ' making of'), dm(t.n + ' coulisses tournage'), dm((t.ori || t.n) + ' behind the scenes'));
    F.push(Promise.resolve(B.bonus(carteDe(t))).then(L => L.forEach(b => mets({ k: 'bo:' + b.u, n: b.n, c: catV(b.n, ''), fr: /Français/.test(b.t) ? 1 : 0, d: '', im: visu(t, 'w300'), o: 'Ton add-on', q: b.q }))));
    let n = -1; F.forEach(p => p.catch(() => { }).then(() => { if (V.length !== n) { n = V.length; pose(trie(), false); } })); await Promise.allSettled(F); pose(trie(), true);
  }
  let mkV = [], mkF = '', mkD = null;
  function dessMk(t, fini) {
    const v = $('#mkv'); if (!v) return; const C = CATV.filter(c => mkV.some(x => x.c === c[0])), L = mkF && C.some(c => c[0] === mkF) ? mkV.filter(x => x.c === mkF) : mkV;
    if (!mkV.length) { v.innerHTML = fini ? '<p class="empty">Rien trouvé pour ce titre. <a class="btn g sq" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + encodeURIComponent('making of ' + t.n) + '">Chercher sur YouTube</a></p>' : '<div class="spin"></div>'; return; }
    v.innerHTML = `<div class="mkf">${[['', 'Tout', mkV.length], ...C.map(c => [c[0], c[1], mkV.filter(x => x.c === c[0]).length])].map(([k, n, z]) => `<button data-mkf="${k}" class="${k === mkF || !C.some(c => c[0] === mkF) && !k ? 'on' : ''}">${n} <small>${z}</small></button>`).join('')}</div><ol class="eps mkl">${L.map((x, i) => `<li data-lect="${esc(x.k)}" tabindex="0" role="button" aria-label="Regarder : ${esc(x.n)}"><span class="n">${i + 1}</span><div class="th">${im(x.im)}<span class="pl">${I.play}</span></div><div class="tx"><b>${esc(x.n)}<span>${x.se ? dur(Math.max(1, Math.round(x.se / 60))) : ''}</span></b><p><i>${CATV[CATO.indexOf(x.c)][2]}</i>${!x.fr ? 'En anglais' : /\bvost|sous[- ]?titr/i.test(x.n) ? 'Sous-titré français' : 'En français'}${x.s ? ' · Saison ' + x.s : ''}${x.d ? ' · ' + x.d.slice(0, 4) : ''} · ${x.o}</p></div></li>`).join('')}</ol>${fini ? `<p class="empty"><a class="btn g sq" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('making of ' + t.n)}">En chercher d’autres sur YouTube</a></p>` : '<div class="spin" style="margin:24px auto"></div>'}`;
    const p = $('#mkn'); if (p) p.textContent = mkV.length + (mkV.length > 1 ? ' vidéos : ' : ' vidéo : ') + C.map(c => c[1].toLowerCase()).join(', ');
  }
  /* une vidéo en grand, avec la suivante de la liste */
  function joueV(k, v0) {
    const y = $('.yt'); if (y) y.remove(); const i = mkV.findIndex(v => v.k === k), v = mkV[i] || v0 || { n: '', fr: 1 }, L = mkF ? mkV.filter(x => x.c === mkF) : mkV, s = L[L.indexOf(v) + 1], o = k.slice(0, 2), id = k.slice(3), f = document.createElement('div'); f.className = 'yt';
    f.innerHTML = `<button class="x" aria-label="Fermer">${I.close}</button>` + (o === 'bo' ? `<video controls autoplay playsinline src="${esc(id)}"></video>` : `<iframe allow="autoplay; fullscreen; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="${esc(v.n)}" src="${o === 'dm' ? 'https://geo.dailymotion.com/player.html?video=' + encodeURIComponent(id) : 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&hl=fr&rel=0' + (v.fr ? '' : '&cc_load_policy=1&cc_lang_pref=fr')}"></iframe>`) + `<div class="ytn"><b>${esc(v.n)}</b>${s ? `<button class="btn w sq" data-lect="${esc(s.k)}">Suivante ${I.right}</button>` : ''}</div>`;
    f.onclick = e => { if (e.target === f || e.target.closest('.x')) f.remove(); }; S.appendChild(f);
  }
  const carteMk = t => `<div class="card" data-va="mk:${t.id}" tabindex="0" role="button" aria-label="Making of : ${esc(t.n)}">${im(visu(t))}<span class="lb">${esc(t.n)}</span></div>`;
  const ids = (p, s) => s.split(' ').map(x => p + x);
  const MKF = ids('movie_', '120 19995 597 329 603 157336 76341 438631 299534 324857 671 11 414906 361743 27205 281957 530915 872585 49047 335984 121 12445 140607 155 353081 402431 346698 22 280 348 105 578 254 37724 9479 14836 10315 634649 545611 68718 693134 76600 122'), MKS = ids('tv_', '66732 1399 82856 1396 94997 119051 100088 76479 93405 94605 71912 84958 83867 106379 126308 65494 87108 63247 84773 4613 70523 60574 44217 1402 1668');
  /* 🏆 Cérémonies (demandé le 22/12/2026) : à gauche les annonces en gros titres, qui tombent toutes seules ; à droite les vidéos, qui continuent pendant qu'on lit */
  const YTD = { ign: ['UCKy1dAqELo0zrOtPkf0eTMw', 'IGN'], mar: ['UCvC4D8onUfXzvjTOM-dBfEA', 'Marvel'], dc: ['UCiifkYAs_bq1pt_zbNAzYGg', 'DC'], sw: ['UCZGYJFUizSax-yElQaFDp5Q', 'Star Wars'], osc: ['UCb-vZWBeWA5Q2818JmmJiqQ', 'Oscars'], nf: ['UCWOA1ZGywLbqmigxE4Qlvuw', 'Netflix'], wb: ['UCjmJDM5pRKbUlVIzDYYWb6g', 'Warner Bros.'], fa: ['UC_i8X3p8oZNaik8X513Zn1Q', 'FilmsActu'] };
  const DIRECTS = { sdcc: 'ign mar dc sw fa', nycc: 'ign mar dc fa', ccxp: 'ign mar dc nf fa', ccparis: 'fa', d23: 'mar sw ign fa', swc: 'sw ign fa', oscars: 'osc fa', tudum: 'nf fa', cinemacon: 'wb ign', emmys: 'ign', globes: 'fa', cannes: 'fa', cesar: 'fa' };
  const EVQ = { oscars: 'Academy Awards', globes: 'Golden Globe Awards', cesar: 'Cérémonie des César', emmys: 'Emmy Awards', tudum: 'Tudum', sdcc: 'Comic-Con', nycc: 'Comic Con', ccparis: 'Comic Con', swc: 'Star Wars Celebration', cannes: 'Festival de Cannes', d23: 'Disney D23', cinemacon: 'CinemaCon' };
  let evI = '', evF = [], evV = [], evL = [], evS = [], evT = 0, evN = 0, evP = '';
  const depuis = ts => { const m = Math.max(0, Math.round((Date.now() - ts) / 6e4)); return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : m < 2880 ? 'hier' : `il y a ${Math.round(m / 1440)} jours`; };
  const evQd = E => { if (E.on) return '🔴 En ce moment'; if (!E.du) return 'Date pas encore connue'; const n = Math.ceil((E.du - Date.now()) / 864e5); return n <= 1 ? 'C’est demain' : n < 100 ? `Dans ${n} jours` : new Date(E.du).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); };
  const lesEv = () => [{ id: 'tout', n: 'Tout le ciné, en direct', i: '🔴', on: true, tout: 1 }, ...B.evts().sort((a, b) => b.on - a.on || (a.du || 9e15) - (b.du || 9e15))];
  const evC = () => evL.find(e => e.id === evI) || evL[0];
  function pageEv() {
    evL = lesEv(); if (!evL.some(e => e.id === evI)) evI = (evL.find(e => e.on && !e.tout) || evL[0]).id; const E = evC(); evF = []; evV = []; evS = []; evP = ''; Promise.resolve().then(evLance);
    const j = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    return `<section class="cerh"><span class="cspot"></span><span class="cspot b"></span><span class="cerI" aria-hidden="true">${E.i}</span><div><span class="mtg${E.on ? ' on' : ''}">${E.tout ? '🔴 En direct' : evQd(E)}</span><h1>${esc(E.n)}</h1><p>${E.tout ? 'Les annonces tombent ici dès qu’elles sont postées, sans rien toucher.' : (E.du ? `Du ${j(E.du)} au ${j(E.au)} environ. ` : '') + 'Les annonces à gauche, les vidéos à droite : tu suis les deux en même temps.'}</p></div></section>
      <div class="mkf cerf">${evL.map(e => `<button data-evi="${e.id}" class="${e.id === evI ? 'on' : ''}">${e.tout ? '' : e.i + ' '}${esc(e.n)}${e.tout ? '' : ` <small>${e.on ? 'en cours' : e.du ? evQd(e).toLowerCase() : ''}</small>`}</button>`).join('')}</div>
      <div class="cer"><section class="cerg"><h2>Les annonces <small id="cerm"></small></h2><div id="cerA"><div class="spin"></div></div></section><aside class="cerd"><div class="cerp" id="cerP"></div><div id="cerL"><div class="spin"></div></div></aside></div>${EVQ[E.id] ? rangee('Les revoir', page('search/multi', { query: EVQ[E.id] }), { min: 1, k: 'evr' }) : ''}`;
  }
  const carteEv = (x, i) => `<a class="cev${i ? '' : ' une'}${x.neuf ? ' neuf' : ''}${x.img ? '' : ' sans'}"${x.l ? ` href="${esc(x.l)}" target="_blank" rel="noopener noreferrer"` : ''}>${x.img ? `<span class="im">${im(x.img).replace('this.remove()', "this.closest('.cev').classList.add('sans');this.parentNode.remove()").replace('loading="lazy"', i ? 'loading="lazy"' : '')}</span>` : ''}<span class="tx"><small>${x.live ? '<b>●</b> ' : ''}${esc(x.src)} · <time data-ts="${x.ts}">${depuis(x.ts)}</time></small><strong>${esc(x.t)}</strong>${x.d && !i ? `<em>${esc(x.d)}</em>` : ''}</span></a>`;
  function evLance() {
    clearInterval(evT); const z = tour, E = evC(), la = () => z === tour && $('#cerA');
    const prend = vite => B.evActus(E.id === 'tout' ? '' : E.id, vite).then(L => { if (!la()) return; const K = new Set(evF.map(x => x.k)), N = evF.length ? L.filter(x => !K.has(x.k) && x.ts > Date.now() - 36e5 * 6) : L; if (evF.length && N.length) { evF.forEach(x => { x.neuf = 0; }); N.forEach(x => { x.neuf = 1; }); if (!E.tout) B.bip(1); }
      if (N.length || !evF.length) { evF = N.concat(evF).sort((a, b) => b.ts - a.ts).slice(0, 80); $('#cerA').innerHTML = evF.map(carteEv).join('') || '<p class="empty">Rien pour l’instant. Dès qu’une annonce tombe, elle s’affiche ici.</p>'; } else $$('#cerA time').forEach(t => { t.textContent = depuis(+t.dataset.ts); });
      $('#cerm').textContent = 'vérifié à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }, () => { if (la() && !evF.length) $('#cerA').innerHTML = '<p class="empty">📶 Les annonces ne chargent pas. Je réessaie tout seul.</p>'; });
    prend(0); B.evVideos(E.id === 'tout' ? '' : E.id).then(V => { if (la()) { evV = V; evVid(); } }, () => { if (la()) $('#cerL').innerHTML = ''; });
    if (EVQ[E.id]) B.evStremio(EVQ[E.id]).then(L => { if (la() && L.length) { evS = L; evVid(); } });
    evT = setInterval(() => { if (!la()) return clearInterval(evT); if (!B.visible() || document.hidden) return; prend(++evN % 6 ? 1 : 0); }, E.on ? 45e3 : 18e4);
  }
  function evVid() {
    const E = evC(), D = E.on && DIRECTS[E.id] ? DIRECTS[E.id].split(' ').map(k => YTD[k]) : [], bt = (k, i, t, s) => `<button class="cvv" data-evv="${esc(k)}"><span class="im">${im(i)}<span class="pl">${I.play}</span></span><span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`;
    $('#cerL').innerHTML = (evS.length ? '<h2>Sur tes add-ons</h2>' + evS.map((x, i) => bt('st:' + i, x.im, x.n, 'Stremio')).join('') : '') + (D.length ? `<h2>Les directs</h2><div class="cdir">${D.map(d => `<button data-evv="di:${d[0]}">🔴 ${esc(d[1])}</button>`).join('')}</div>` : '') + '<h2>Tes vidéastes</h2>' + (evV.map(v => bt('yt:' + v.vid, 'https://i.ytimg.com/vi/' + v.vid + '/mqdefault.jpg', v.t, v.ch + ' · ' + depuis(v.ts))).join('') || '<p class="empty">Pas de vidéo pour l’instant.</p>');
    if (!evP && evV[0]) $('#cerP').innerHTML = `<button data-evv="yt:${evV[0].vid}" aria-label="Regarder : ${esc(evV[0].t)}">${im('https://i.ytimg.com/vi/' + evV[0].vid + '/hqdefault.jpg')}<span class="pl">${I.play}</span><b>${esc(evV[0].t)}</b></button>`;
  }
  async function evJoue(k) {
    const o = k.slice(0, 2), id = k.slice(3), p = $('#cerP'); if (!p) return; evP = k; $$('.cvv').forEach(b => b.classList.toggle('on', b.dataset.evv === k)); if (p.getBoundingClientRect().top < 0) p.scrollIntoView({ block: 'center' });
    if (o === 'st') { p.innerHTML = '<div class="spin"></div>'; const u = await B.evFlux(evS[+id]); if (evP !== k) return; p.innerHTML = u ? `<video controls autoplay playsinline src="${esc(u)}"></video>` : '<p class="empty">Ce direct n’est pas lisible ici pour l’instant.</p>'; const v = $('video', p); if (v) v.onerror = () => { p.innerHTML = '<p class="empty">Ce direct n’est pas lisible ici pour l’instant.</p>'; }; return; }
    p.innerHTML = `<iframe allow="autoplay; fullscreen; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="Vidéo" src="https://www.youtube-nocookie.com/embed/${o === 'di' ? 'live_stream?channel=' + encodeURIComponent(id) + '&' : encodeURIComponent(id) + '?'}autoplay=1&hl=fr&rel=0"></iframe>`;
  }
  /* 🏆 tes tops, présentés comme le Top 10 */
  const carteEp = (x, i) => carteT(x, i).replace('class="card top"', 'class="card top tep"').replace(/ data-id="[^"]*"/, ` data-id="${x.ep.k}"`).replace(/<div class="pw">[\s\S]*$/, `<div class="pw">${im(x.ep.im || visu(x))}<span class="lb">${esc(x.n)}<small>S${x.ep.s} ép. ${x.ep.e}${x.ep.n ? ' · ' + esc(x.ep.n) : ''}</small></span></div></div>`);
  const mesTops = () => { const t = B.tops(); if (!t) return ''; return rangee('Ton top 10 des films', fixe(() => idsL(t.film)), { t: 'T', min: 1, k: 'topf' }) + rangee('Ton top 10 des séries', fixe(() => idsL(t.serie)), { t: 'T', min: 1, k: 'tops' }) + rangee('Tes meilleurs épisodes', fixe(() => idsL([...new Set(t.ep.map(x => x.k))]).then(L => t.ep.map(x => { const y = L.find(l => l.id === x.k); if (!y) return null; const c = Object.create(y); c.ep = x; c.id = x.k + '#' + x.s + '.' + x.e; return c; }).filter(Boolean))), { t: 'T', min: 1, k: 'tope', f: carteEp }); };
  const btnNote = t => { const n = notes[t.id] || 0; return `<span class="rate n${n}"><button class="circ${n ? ' on' : ''}" data-rate="${t.id}" aria-label="${n ? 'Enlever ma note' : 'Évaluer'}">${icN(n)}</button><span class="rp" hidden>${[[1, 'Pas pour moi'], [2, 'J’aime'], [3, 'J’adore !']].map(([v, l]) => `<button data-rv="${t.id}|${v}" data-l="${n === v ? 'Enlever' : l}" aria-label="${n === v ? 'Enlever ma note' : l}" class="v${v}${n === v ? ' on' : ''}">${icN(v)}</button>`).join('')}</span></span>`; };
  /* l'état d'un téléchargement (film ou épisode), le même partout */
  const pcG = g => g.total ? Math.min(100, Math.floor(g.got / g.total * 100)) : 0;
  const gDe = (t, s, e, L = B.gardes()) => L.find(g => +g.card.tmdb === +t.tid && (g.card.type === 'series') === (t.mt === 'tv') && (!s || String(g.card.vid).endsWith(`:${s}:${e}`)));
  const dlT = g => !g ? 'Télécharger' : g.fini ? '✓ Téléchargé' : g.err ? '⚠️ Relancer' : g.actif ? pcG(g) + ' %' : g.pause ? 'En pause' : 'En attente';
  const dlI = g => `${g && (g.fini || g.err) ? '' : I.dl}<span>${dlT(g)}</span>`;
  /* en petit et tout rond : la flèche, puis le pourcentage, puis ✓ */
  const dlR = g => !g ? I.dl : g.fini ? I.check : g.err ? '⚠️' : g.pause ? 'II' : `<b>${pcG(g)}%</b>`;
  const btnDl = (t, cl, s, e, L) => { const g = gDe(t, s, e, L), x = dlT(g); return `<button class="${cl} dlt${g && g.fini ? ' ok' : ''}" data-dl="${t.id}|${s || ''}|${e || ''}" data-e="${x}" title="${x}" aria-label="${x}">${/\bcirc\b/.test(cl) ? dlR(g) : dlI(g)}</button>`; };
  const typeL = t => t.mt === 'tv' ? 'Série' : 'Film';
  const longueur = t => t.mt === 'tv' ? (t.saisons ? (t.saisons > 1 ? t.saisons + ' saisons' : '1 saison') : '') : dur(t.min);
  const meta = t => [typeL(t), t.g && t.g[0], t.y, longueur(t)].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('<i>•</i>') + (t.age ? `<span class="age">${esc(t.age)}</span>` : '');
  const visu = (t, w = 'w780') => t.dos ? IMG + w + t.dos : t.aff ? IMG + 'w500' + t.aff : '';
  const im = (u, alt = '') => u ? `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="this.remove()">` : '';
  const badge = t => t.bientot ? `<span class="bdg">${esc(dateFr(t.date))}</span>` : vfC(t) === 0 ? '<span class="bdg gr">Pas de VF</span>' : auCine(t) ? '<span class="bdg gr">Au cinéma</span>' : neuf(t) ? '<span class="bdg">Nouveauté</span>' : '';
  const dit = t => esc('Voir la fiche de ' + t.n);
  const carteL = (t, i, bd) => `<div class="card" data-id="${t.id}" data-name="${esc(t.n)}" tabindex="0" role="button" aria-label="${dit(t)}">${im(visu(t))}${t.rang ? '<span class="t10">TOP<b>10</b></span>' : ''}<span class="lb">${esc(t.n)}</span>${bd || badge(t)}</div>`;
  /* une carte avec son jour de sortie et sa sorte (« mer. 23 · Au cinéma ») */
  const QD = new Map(), jourC = (d, loin) => { try { return new Date(d + 'T12:00').toLocaleDateString('fr-FR', loin ? { day: 'numeric', month: 'short', ...(d.slice(0, 4) !== jour().slice(0, 4) ? { year: 'numeric' } : {}) } : { weekday: 'short', day: 'numeric' }); } catch { return ''; } };
  const carteQ = (t, i) => { const q = QD.get(t.id); return carteL(t, i, q && `<span class="bdg qd">${esc(q)}</span>`); };
  const carteSg = (s, E) => { const b = bilan(s, E), fini = b.vus && !b.reste, lg = s.lg ? `<img class="lgs${s.lb ? ' b' : ''}${s.lh ? ' h' : ''}" src="${IMG}w300${s.lg}" alt="" loading="lazy" decoding="async">` : ''; return `<div class="card sg${lg ? ' lo' : ''}"${lg ? ` style="--a:${s.co[0]};--b:${s.co[1]}"` : ''} data-va="saga:${esc(s.i)}" data-name="${esc(s.n)}" tabindex="0" role="button" aria-label="Saga ${esc(s.n)}" title="${esc(s.n)}">${lg || im(s.f ? IMG + 'w780' + s.f : '')}<span class="lb">${lg ? '' : esc(s.n)}<small>${ditSg(s, b)}</small></span>${fini ? '<span class="bdg ok">✓ Finie</span>' : ''}${b.vus ? `<span class="pg"><i style="width:${Math.round(b.vus / b.sortis * 100)}%"></i></span>` : ''}</div>`; };
  /* les titres d'une saga, numérotés dans l'ordre de sortie */
  const titresSg = (s, E) => { const j = jour(); return s.l.map((x, i) => { const t = titre({ id: x[1], media_type: x[0] ? 'tv' : 'movie', title: x[2], release_date: x[3], poster_path: x[4], backdrop_path: x[5] }); return t && { t, n: i + 1, e: E[t.id], an: x[6], plus: !(x[3] && x[3] <= j) && !(E[t.id] > 0) }; }).filter(Boolean); };
  const carteN = x => `<div class="card sgt${x.e === 2 ? ' vu' : ''}" data-id="${x.t.id}" data-name="${esc(x.t.n)}" tabindex="0" role="button" aria-label="${dit(x.t)}">${im(visu(x.t))}<span class="lb">${x.n}. ${esc(x.t.n)}<small>${x.an ? (x.t.mt === 'tv' ? 'Série animée' : 'Dessin animé') : typeL(x.t)}${x.t.y ? ' · ' + esc(x.t.y) : ''}</small></span>${x.e === 2 ? '<span class="bdg ok">✓ Vu</span>' : x.plus ? `<span class="bdg gr">${x.t.date ? esc(dateFr(x.t.date)) : 'Pas encore de date'}</span>` : x.e === 1 ? '<span class="bdg">En cours</span>' : x.e === 0 || aListe(x.t) ? '<span class="bdg gr">Dans ta liste</span>' : ''}</div>`;
  const btnSg = (s, L) => { const n = L.filter(x => x.e == null && !aListe(x.t)).length; return n ? `<button class="btn g sq" data-sgplus="${esc(s.i)}">${I.plus} ${n === L.length ? 'Ajouter toute la saga' : `Ajouter ${n > 1 ? `les ${n} qui manquent` : 'celui qui manque'}`}</button>` : `<span class="sgok">${I.check} Toute la saga est chez toi</span>`; };
  function pageSaga(s) {
    const E = B.etats(), b = bilan(s, E), L = titresSg(s, E), reste = L.filter(x => !x.plus && x.e !== 2), vus = L.filter(x => x.e === 2), plus = L.filter(x => x.plus), suiv = reste.find(x => x.e === 1) || reste[0], fini = b.vus && !b.reste;
    const sec = (n, A) => A.length ? `<section class="sgs"><h2>${n}<small>${A.length}</small></h2><div class="grid">${A.map(carteN).join('')}</div></section>` : '';
    return `<section class="sgh">${s.f ? `<img alt="" src="${IMG}w1280${s.f}">` : ''}${ret}<div class="in"><h1>${esc(s.n)}</h1><p>${b.vus || b.cours ? `<b>${b.vus} vu${b.vus > 1 ? 's' : ''} sur ${b.sortis}</b> · ${fini ? 'tu as tout vu 🎉' : 'il te reste ' + nb(b.reste, 'titre') + ' à regarder'}` : `<b>${combienSg(s)}</b>`}${plus.length ? ` · ${plus.length} à venir` : ''}</p>${b.vus ? `<span class="pg"><i style="width:${Math.round(b.vus / b.sortis * 100)}%"></i></span>` : ''}<div class="btns">${suiv ? `<button class="btn w sq" data-play="${suiv.t.id}">${I.play}<span>${suiv.e === 1 ? 'Reprendre' : 'Regarder'} ${esc(suiv.t.n)}</span></button>` : ''}${btnSg(s, L)}</div></div></section>`
      + sec(vus.length ? 'Il te reste à regarder' : 'Toute la saga, dans l’ordre de sortie', reste) + sec('Bientôt', plus) + sec('Déjà vus', vus);
  }
  /* dans la recherche : un bloc par saga, avec tous ses titres dedans */
  const blocSg = s => { const E = B.etats(), L = titresSg(s, E); return `<section class="sgb"><div class="hd2"><div><span class="k">Saga</span><h2>${esc(s.n)}</h2><p>${[combienSg(s), ditSg(s, bilan(s, E))].filter((x, i, a) => a.indexOf(x) === i).join(' · ')}</p></div><button class="btn w sq" data-va="saga:${esc(s.i)}">Voir la saga</button>${btnSg(s, L)}</div>${rail(L.map(carteN).join(''))}</section>`; };
  function ajouteSg(id, b) { b.disabled = true; uneSaga(id).then(s => { const y = hote.scrollTop; toast(B.ajouteSaga(s.n, titresSg(s, {}).map(x => x.t))); const v = $('#sgv'), r = b.isConnected && b.closest('.sgb'); if (v) v.innerHTML = pageSaga(s); else if (r) { r.outerHTML = blocSg(s); anime2($('#sgr')); } hote.scrollTop = y; }).catch(() => { b.disabled = false; toast('📶 Je n’y arrive pas, réessaie dans un instant'); }); }
  const pasSg = '<p class="empty">📶 Les sagas ne chargent pas. <button class="btn w sq" data-encore>Réessayer</button></p>';
  const triSg = (s, b) => b.vus / b.sortis + Math.log10(s.p + 1) / 6;   /* presque finies et connues d'abord */
  const mesSg = (L, E, fini) => L.map(s => [s, bilan(s, E)]).filter(([, b]) => fini ? b.vus && !b.reste : (b.vus || b.cours) && b.reste).sort((x, y) => triSg(...y) - triSg(...x)).map(x => x[0]);
  const carteP = t => `<div class="card port" data-id="${t.id}" data-name="${esc(t.n)}" tabindex="0" role="button" aria-label="${dit(t)}">${im(t.aff ? IMG + 'w342' + t.aff : visu(t))}${badge(t)}</div>`;
  /* le même « Top 10 », avec la plateforme où le titre est le mieux placé, ou les places gagnées depuis hier */
  const carteTp = (t, i) => { const p = t.pf && TOPP.find(x => x[0] === t.pf[1]), b = p ? `<span class="tpb" title="N° ${t.pf[2]} sur ${esc(p[1])} aujourd’hui"><img src="${IMG}w92${p[3]}" alt="${esc(p[1])}" decoding="async">N° ${t.pf[2]}</span>` : t.av ? `<span class="tpb ${t.av > 0 ? 'mt' : 'ds'}">${t.av > 0 ? '▲' : '▼'} ${Math.abs(t.av)}</span>` : ''; return carteT(t, i).replace(/<\/div><\/div>$/, b + '</div></div>'); };
  const topR = (n, mt, q, o = {}) => rangee(n, top10(mt, q), { t: 'T', f: carteTp, min: 1, ...o }), LT = { lien: 'classements', dit: 'Tous les tops' };
  const vueTop = q => { const p = TOPP.find(x => x[0] === q), n = p ? 'sur ' + p[1] : 'en France, toutes plateformes'; return topR('Séries : le top 10 ' + n, 'tv', q) + topR('Films : le top 10 ' + n, 'movie', q) + (p ? '' : topR('Films : le top 10 du cinéma dans le monde', 'movie', 'cine') + topR('Séries les plus lancées sur Stremio', 'tv', 'stremio') + topR('Films les plus lancés sur Stremio', 'movie', 'stremio')); };
  const carteT = (t, i) => `<div class="card top" data-id="${t.id}" data-name="${esc(t.n)}" tabindex="0" role="button" aria-label="N°${i + 1} : ${esc(t.n)}"><svg class="num" viewBox="0 0 130 190" aria-hidden="true"><text x="${i === 9 ? -4 : 14}" y="176"${i === 9 ? ' style="font-size:150px;letter-spacing:-14px"' : ''}>${i + 1}</text></svg><div class="pw">${im(t.aff ? IMG + 'w342' + t.aff : visu(t))}</div></div>`;
  /* cartes venues du tracker / de Stremio (reprise, séries en cours, hors ligne) */
  let cartes = [];
  /* ✕ : enlever un titre commencé, avec « Annuler » */
  const croix = (c, n, cl) => `<button class="${cl}" data-ote="${n}" aria-label="Enlever ${esc(c.name)}" title="${c.type === 'series' ? 'Arrêter cette série' : 'Enlever de « Reprendre »'}">${I.close}</button>`;
  function enleve(n) {
    const k = cartes[n], r = k && B.enleve(k); if (!r) return; const c = $(`.card[data-c="${n}"]`), row = c && c.closest('.row'); cacheHover();
    for (const q of ['reprendre', 'encours']) D[q] = D[q].filter(x => k.tt ? x.tt !== k.tt : +x.tmdb !== +k.tmdb);
    if (c) { c.classList.add('part'); setTimeout(() => { c.remove(); if (row && !$('.card', row)) row.hidden = true; else if (row) flèches($('.rail', row)); }, 190); }
    toast(r.t, () => { r.annule(); toast('« ' + k.name + ' » est revenu'); });
  }
  const carteS = c => { const n = cartes.push(c) - 1; return `<div class="card nf22-card" data-c="${n}" data-name="${esc(c.name)}" tabindex="0" role="button" aria-label="${c.fiche ? 'Voir les épisodes de' : 'Reprendre'} ${esc(c.name)}">${im(c.dos || c.poster)}<span class="lb">${esc(c.name)}<small>${esc(c.sub || '')}</small></span>${c.pc ? `<span class="pg"><i style="width:${c.pc}%"></i></span>` : ''}<button class="inf" data-cinf="${n}" aria-label="Plus d’infos sur ${esc(c.name)}">${I.info}</button>${croix(c, n, 'inf ote')}</div>`; };
  const etatG = g => g.usb != null ? `Copie sur ta clé · ${g.usb} %` : g.fini ? ['✓ Téléchargé', g.q, octets(g.total)].filter(Boolean).join(' · ') : g.err ? '⚠️ ' + esc(g.err) : (g.actif ? '⬇ ' : g.pause ? 'En pause · ' : 'En attente · ') + pcG(g) + ' %' + (g.total ? ' sur ' + octets(g.total) : '');
  /* où vont les téléchargements : le disque dur (branché ou pas), ou cet appareil */
  const barreD = () => { const d = B.disque(), b = (k, l, p) => `<button class="btn ${p ? 'w' : 'g'} sq mini" data-dk="${k}">${l}</button>`, ici = `Ils se lancent même sans réseau. ${esc(B.place())}`;
    if (d.etat === 'ok') return `<div class="dkb ok"><p>💽 Ils sont dans ton site, rangés sur <b>${esc(d.nom)}</b> (branché). Ils se lancent ici, même sans réseau.</p>${d.bouge ? `<span class="s1">Déplacement… ${esc(d.bouge)}</span>` : d.vieux ? b('deplace', `Y mettre aussi les ${d.vieux} rangé${d.vieux > 1 ? 's' : ''} sur ce PC (${esc(d.poids)})`, 1) : ''}${b('choisir', 'Changer de disque')}</div>`;
    if (d.etat === 'absent') return `<div class="dkb non"><p><b>🔌 Ton disque dur n’est pas branché.</b> Branche-le pour télécharger, et pour regarder les films rangés dessus.</p>${b('reessaie', 'C’est branché', 1)}${b('choisir', 'Choisir un autre disque')}</div>`;
    if (d.etat === 'accord') return `<div class="dkb non"><p><b>💽 Ton disque dur attend ton accord.</b> Chrome le redemande à chaque ouverture : choisis « Autoriser à chaque visite ».</p>${b('reessaie', 'Autoriser le disque', 1)}</div>`;
    return `<div class="dkb"><p>Ils sont rangés dans ton site, sur cet appareil. ${ici}</p>${d.sait ? b('choisir', '💽 Les ranger sur mon disque dur', 1) : ''}</div>`; };
  const carteG = g => `<div class="card gd${g.fini ? '' : ' att'}${g.dk === 2 ? ' sd' : ''}" data-g="${esc(g.id)}" data-name="${esc(g.card.name)}" tabindex="0" role="button" aria-label="${esc(g.card.name)}">${im(g.card.dos || g.card.poster)}<span class="lb">${esc(g.card.name)}<small>${etatG(g)}</small></span>${g.fini && !g.vu ? '' : `<span class="pg"><i style="width:${g.fini ? g.vu : pcG(g)}%"></i></span>`}${g.fini && B.usb ? `<button class="inf usb" data-usb="${esc(g.id)}" title="Copier sur une clé USB" aria-label="Copier ${esc(g.card.name)} sur une clé USB">${I.usb}</button>` : ''}<button class="inf" data-jette="${esc(g.id)}" aria-label="Supprimer ${esc(g.card.name)} de cet appareil">${I.close}</button></div>`;
  const rail = (cartesHtml, id) => `<div class="rail"><button class="nv l" aria-label="Précédent" disabled>${I.left}</button><div class="track"${id ? ` data-r="${id}"` : ''}>${cartesHtml}</div><button class="nv r" aria-label="Suivant">${I.right}</button></div>`;
  const fant = (cls = '') => Array(8).fill(`<div class="card ${cls} fant"></div>`).join('');
  let nR = 0;
  /* une rangée se remplit quand elle approche de l'écran, puis continue toute seule quand on arrive au bout */
  function rangee(nom, source, o = {}) { const id = 'r' + (++nR); R.set(id, { source, o, n: 0, L: [], fin: false }); return `<section class="row"${o.k ? ` data-row="${o.k}"` : ''} id="${id}"><h2>${esc(nom)}${o.tout ? `<span class="ex" data-tout="${id}" data-nom="${esc(nom)}">Tout explorer ›</span>` : o.lien ? `<span class="ex" data-go="${o.lien}">${o.dit} ›</span>` : ''}</h2>${rail(fant(o.t === 'P' ? 'port' : o.t === 'T' ? 'top' : ''), id)}</section>`; }
  const rangeeS = (nom, L, k, f = carteS) => `<section class="row" data-row="${k}"${L.length ? '' : ' hidden'}><h2>${esc(nom)}</h2>${rail(L.map(f).join(''))}</section>`;
  async function suite(id) {
    const r = R.get(id), z = tour; if (!r || r.occupe || r.fin) return; r.occupe = true; r.n++;
    let a; try { a = await r.source(r.n); } catch { a = null; }
    const peu = !dosR && !hote.hasAttribute('data-tele'); if (a && a.L.length && peu) await chacunSonTour();
    if (z !== tour && !r.o.reste) { r.occupe = false; return; }
    const tr = $(`[data-r="${id}"]`), sec = tr && tr.closest('.row'); if (!tr) { r.occupe = false; return; }
    if (!a) { r.occupe = false; r.n--; if (!r.L.length) sec.hidden = true; return; }
    const vu = new Set(r.L.map(t => t.id)), neuf = a.L.filter(t => !vu.has(t.id) && vu.add(t.id)); r.fin = a.fin || r.n > 25;
    if (r.n === 1) tr.innerHTML = '';
    const f = r.o.f || (r.o.t === 'P' ? carteP : r.o.t === 'T' ? carteT : carteL); const pose = L => { tr.insertAdjacentHTML('beforeend', L.map((t, i) => f(t, r.L.length + i)).join('')); r.L.push(...L); };
    if (peu && neuf.length > 11) { pose(neuf.slice(0, 8)); flèches(tr.closest('.rail')); await chacunSonTour(); await chacunSonTour(); if (!tr.isConnected) { r.occupe = false; return; } pose(neuf.slice(8)); } else pose(neuf);
    r.occupe = false;
    if (r.n === 1 && r.o.vu) r.o.vu(r.L, tr); if (r.n === 1) sec.hidden = r.L.length < (r.o.min || 3) && r.fin; if (!r.fin && r.L.length < 12) return suite(id); flèches(tr.closest('.rail'));
  }
  const litF = t => [t.closest('.rail'), t.scrollLeft < 5, t.scrollLeft + t.clientWidth >= t.scrollWidth - 5], ecritF = ([r, g, d]) => { if (!r) return; const a = $('.nv.l', r), b = $('.nv.r', r); if (a && a.disabled !== g) a.disabled = g; if (b && b.disabled !== d) b.disabled = d; };
  const guetF = new ResizeObserver(E => E.map(e => litF(e.target)).forEach(ecritF)), flèches = r => { const t = $('.track', r); if (t) { guetF.unobserve(t); guetF.observe(t); } };
  /* les rangées se posent l'une après l'autre, un petit paquet par image : huit d'un coup figeaient l'écran un tiers de seconde */
  let file = Promise.resolve(); const chacunSonTour = () => (file = file.then(() => new Promise(ok => { const c = setTimeout(ok, 150); requestAnimationFrame(() => { clearTimeout(c); ok(); }); })));
  const guet = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { guet.unobserve(e.target); e.target.classList.add('vient'); const t = $('.track[data-r]', e.target); if (t) suite(t.dataset.r); } }), { root: hote, rootMargin: '1600px 0px' });
  /* 🪶 23/12/2026 — une rangée déjà vue qui part loin de l'écran n'est plus ni calculée ni dessinée. Elle garde sa hauteur exacte : rien ne saute quand on remonte, et elle revient toute seule avant qu'on la voie */
  const guetL = new IntersectionObserver(E => E.forEach(e => { const s = e.target, h = Math.round(e.boundingClientRect.height); if (e.isIntersecting || h < 40 || !s.classList.contains('vient') || hote.hasAttribute('data-tele')) return; guetL.unobserve(s); s.style.containIntrinsicSize = 'auto ' + h + 'px'; s.classList.add('loin'); }), { root: hote, rootMargin: '700px 0px' });
  function anime(r) {
    $$('.row', r).forEach(s => { guet.observe(s); guetL.observe(s); }); $$('.h3d,.b3', r).forEach(s => vois3.observe(s));
    $$('.rail', r).forEach(x => { const t = $('.track', x); t.addEventListener('scroll', () => { ecritF(litF(t)); if (t.dataset.r && t.scrollLeft + t.clientWidth * 2 > t.scrollWidth) suite(t.dataset.r); }, { passive: true }); flèches(x);
      $('.nv.l', x).onclick = () => t.scrollBy({ left: -t.clientWidth * .9, behavior: 'smooth' }); $('.nv.r', x).onclick = () => t.scrollBy({ left: t.clientWidth * .9, behavior: 'smooth' }); });
    const g = $('.grid[data-r]', r); if (g) { suiteGrille(g); const s = document.createElement('div'); s.className = 'bas'; g.after(s); new IntersectionObserver(E => { if (E[0].isIntersecting) suiteGrille(g); }, { root: hote, rootMargin: '900px 0px' }).observe(s); }
  }
  /* une grille sans fin (Tout explorer, genres, recherche, langues) : tant que le bas est proche de l'écran, on continue */
  const pres = g => { const s = g.nextElementSibling; return !!(s && s.getClientRects().length && s.getBoundingClientRect().top < innerHeight + 900); };
  function grille(source, vide = 'Aucun titre ici pour le moment.') { const id = 'g' + (++nR); R.set(id, { source, n: 0, L: [], fin: false, vide }); return `<div class="grid" data-r="${id}">${fant()}${fant()}</div>`; }
  async function suiteGrille(g) {
    const r = R.get(g.dataset.r); if (!r || r.occupe || r.fin || !g.isConnected) return; r.occupe = true; r.n++;
    let a; try { a = await r.source(r.n); } catch { a = null; } r.occupe = false; if (!g.isConnected) return;
    if (r.n === 1) g.innerHTML = '';
    if (!a) { r.n--; if (!r.L.length) g.innerHTML = `<p class="empty">📶 La connexion ne répond pas. <button class="btn w sq" data-encore>Réessayer</button></p>`; return; }
    const vu = new Set(r.L.map(t => t.id)), neuf = a.L.filter(t => !vu.has(t.id) && vu.add(t.id)); r.L.push(...neuf); r.fin = a.fin || r.n > 60;
    g.insertAdjacentHTML('beforeend', neuf.map((t, i) => carteL(t, i)).join('')); if (r.fin && !r.L.length) g.innerHTML = `<p class="empty">${r.vide}</p>`; else if (!r.fin && (r.L.length < 30 || pres(g))) suiteGrille(g);
  }

  /* ---------- le grand bandeau ---------- */
  let hero = { i: 0, timer: 0 };
  const bandeauVide = '<section class="hero" id="hero"><div class="att"></div></section>';
  const nomH = (t, tag = 'h2') => t.logo ? `<span class="lgw"><img class="lg" src="${IMG}w500${t.logo}" alt="${esc(t.n)}"></span>` : `<${tag} class="lt caps" style="font-family:Anton,Impact,sans-serif">${esc(t.n)}</${tag}>`;
  /* la bannière : des titres qui te ressemblent, jamais déjà dans ta collection, jamais sans VF ni encore au cinéma ; ceux déjà montrés laissent la place aux autres */
  async function bandeau(source, combien = 5) {
    if (hote.dataset.tele) return; const z = tour; let L; try {   /* à la télé, le panneau du haut montre le titre choisi */
      const bon = t => t.dos && t.syn && !t.bientot && !auCine(t) && ![0, 2].includes(vfC(t)) && !B.dansListe(t.id), dj = LS.get('vuH', []);
      let A = (await source(1)).L.filter(bon).slice(0, 16); if (A.length < 3) A = A.concat((await page('trending/all/week', {})(1)).L.filter(t => bon(t) && !A.includes(t)));
      L = A.sort((a, b) => dj.includes(a.id) - dj.includes(b.id)).slice(0, combien); LS.set('vuH', [...new Set([...L.map(t => t.id), ...dj])].slice(0, 11)); await Promise.all(L.map(t => details(t).catch(() => { })));
    } catch { L = []; }
    const el = $('#hero'); if (z !== tour || !el) return; if (!L.length) { el.remove(); return; }
    el.innerHTML = L.map((t, i) => `<div class="hs${i ? '' : ' on'}" data-id="${t.id}"${i ? '' : ` style="background:center/cover url(${IMG}w300${t.dos})"`}><img class="bg" alt="" src="${IMG}w1280${t.dos}"${i ? ' loading="lazy"' : ''}><div class="hgrad"></div><div class="hinfo">${t.pq ? `<span class="pq">Parce que tu as regardé <b>${esc(t.pq)}</b></span>` : neuf(t) ? '<span class="tag">Nouveauté</span>' : ''}${nomH(t)}<div class="meta">${meta(t)}</div><p>${esc(t.syn)}</p><div class="btns"><button class="btn w" data-play="${t.id}">${I.play} Lecture</button><button class="btn g" data-info="${t.id}">${I.info} Plus d’infos</button></div></div>${t.note ? `<div class="hawards"><span><b>★</b> ${t.note.toFixed(1).replace('.', ',')} / 10</span></div>` : ''}</div>`).join('') + (L.length > 1 ? `<div class="dots">${L.map((t, i) => `<button class="${i ? '' : 'on'}" data-dot="${i}" aria-label="Diapositive ${i + 1}"></button>`).join('')}</div>` : '');
    hero.i = 0; clearInterval(hero.timer); hero.timer = setInterval(() => { const n = $$('.hs', el).length; if (n > 1 && B.visible() && modal.hidden && !document.hidden) diapo((hero.i + 1) % n); }, 6500);
    for (const t of L) { const v = await vfDe(t); if (z !== tour) return; if (v === 0 || v === 2) sansH(t); }   /* pas de VF dans tes add-ons : il quitte la bannière */
  }
  function sansH(t) { const el = $('#hero'), A = el ? $$('.hs', el) : [], i = A.findIndex(s => s.dataset.id === t.id); if (i < 0 || A.length < 2) return; A[i].remove(); const D = $$('.dots button', el); if (D[i]) D[i].remove(); $$('.dots button', el).forEach((b, k) => { b.dataset.dot = k; }); diapo(Math.min(hero.i > i ? hero.i - 1 : hero.i, A.length - 2)); }
  function diapo(i) { const el = $('#hero'); if (!el) return; $$('.hs', el).forEach((s, k) => s.classList.toggle('on', k === i)); $$('.dots button', el).forEach((d, k) => d.classList.toggle('on', k === i)); hero.i = i; }

  /* ---------- une vidéo YouTube en fond (génériques, bandes-annonces) : sans le son au départ, un bouton pour le mettre ---------- */
  const FV = new Set(); let sonBA = false, baT = 0;
  /* YouTube pose sa grosse icône pause au milieu pendant 4 secondes à chaque départ (lancement, reprise, boucle) et rien ne l'enlève :
     la photo reste pendant ce temps-là, la vidéo n'apparaît qu'après, et elle se recache dès qu'elle s'arrête (demandé le 22/12/2026) */
  const ICONE = 4400;
  function fondVideo(boite, ids, o = {}) {
    const co = navigator.connection || {}; if (!boite || !ids || !ids.length || navigator.onLine === false || co.saveData || /2g/.test(co.effectiveType || '')) return;
    const w = document.createElement('div'), b = document.createElement('button'), V = { attend: 0 }; w.className = 'fv' + (o.petit ? ' pt' : ''); b.className = 'circ mute'; b.hidden = true; boite.append(w, b);
    /* YouTube choisit la qualité d'après la taille du lecteur : on lui en donne un grand (1080p), réduit ensuite à la taille du cadre */
    const large = o.petit ? 640 : Math.round((innerWidth < 800 ? 1280 : 1920) / Math.min(2, Math.max(1, devicePixelRatio || 1))); let cote = ''; w.style.setProperty('--l', large + 'px');
    const taille = () => { const x = w.clientWidth, y = w.clientHeight, k = x + 'x' + y; if (k === cote) return; cote = k; w.style.setProperty('--z', (Math.max(x / large, y / (large * .5625)) * (o.petit ? 1.5 : 1.32)).toFixed(4)); }; taille();
    let i = -1, f = null, lu = false, son = !!o.son, t0 = 0, parle = false, arret = false, fini = false, st = -1, vT = 0, duree = 0;
    const dis = (func, ...args) => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args, id: 1, channel: 'widget' }), '*'); } catch { } };
    const pose = () => { b.innerHTML = son ? I.son : I.muet; b.title = son ? 'Couper le son' : 'Mettre le son'; b.setAttribute('aria-label', b.title); dis(son ? 'unMute' : 'mute'); if (son) dis('setVolume', 70); };
    const voir = v => { clearTimeout(vT); if (w.classList.contains('on') === v) return; w.classList.toggle('on', v); boite.classList.toggle('film', v); b.hidden = !v; if (v) pose(); };
    const stop = () => { if (fini) return; fini = true; clearInterval(iv); clearTimeout(vT); removeEventListener('message', recu); FV.delete(V); boite.classList.remove('film'); w.classList.add('adieu'); w.classList.remove('on'); b.remove(); setTimeout(() => w.remove(), 900); };
    const suivante = () => { if (++i >= ids.length) return stop(); lu = parle = false; st = -1; duree = 0; t0 = Date.now(); voir(false);
      w.innerHTML = `<iframe tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ids[i])}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${o.boucle ? `&loop=1&playlist=${encodeURIComponent(ids[i])}` : ''}"></iframe>`; f = w.firstChild; };
    const recu = e => { if (!f || e.source !== f.contentWindow) return; let j; try { j = JSON.parse(e.data); } catch { return; } if (!parle) { parle = true; dis('addEventListener', 'onStateChange'); dis('addEventListener', 'onError'); }
      if (j.event === 'onError') return suivante(); const n = j.info && typeof j.info === 'object' ? j.info : {}, s = j.event === 'onStateChange' ? j.info : n.playerState;
      /* la toute fin montre d'autres vidéos : on part juste avant */
      if (n.duration) duree = n.duration; if (n.currentTime && duree && duree - n.currentTime < 1 && w.classList.contains('on')) { if (!o.boucle) return stop(); voir(false); }
      if (s == null || s === st) return; st = s;
      if (s === 1) { if (!lu) { lu = true; t0 = Date.now(); } clearTimeout(vT);
        if (o.logo) { if (!arret) { w.classList.toggle('ico', true); voir(true); boite.classList.toggle('film', false); vT = setTimeout(() => { if (fini || arret) return; w.classList.toggle('ico', false); boite.classList.toggle('film', true); }, ICONE); } } else vT = setTimeout(() => { if (!fini && !arret) voir(true); }, ICONE); } else if (s === 0 && lu && !o.boucle) stop(); else voir(false); };
    const iv = setInterval(() => { if (!boite.isConnected) return stop(); taille(); if (!parle) try { f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', '*'); } catch { }
      if (!lu) { if (Date.now() - t0 > 9000 && !document.hidden) suivante(); return; } if (o.max && Date.now() - t0 > o.max * 1000 + ICONE) return stop();
      const r = boite.getBoundingClientRect(), on = B.visible() && !document.hidden && Date.now() > V.attend && r.bottom > 60 && r.top < innerHeight && !(o.sous && !modal.hidden); if (on === arret) { arret = !on; if (arret) voir(false); dis(on ? 'playVideo' : 'pauseVideo'); } }, 500);
    b.onclick = e => { e.stopPropagation(); son = !son; if (!o.boucle) sonBA = son; pose(); };
    V.taire = () => { V.attend = Date.now() + 2500; if (lu && !arret) { arret = true; voir(false); dis('pauseVideo'); } }; FV.add(V); addEventListener('message', recu); suivante(); V.fin = stop; return V;
  }
  /* 🎬 la souris sur un logo (univers ou saga) : son générique se lance derrière, sans cliquer (demandé le 22/12/2026). Un seul à la fois, sans le son, coupé dès qu'on part. */
  let gT = 0, gC = null, gV = null;
  const stopG = () => { clearTimeout(gT); if (gV) gV.fin(); gC = gV = null; };
  S.addEventListener('mouseover', e => {
    if (!fin.matches) return; const c = e.target.closest('.ut,.card.sg'); if (c === gC) return; stopG(); if (!c) return; gC = c;
    gT = setTimeout(() => { const [k, ...i] = c.dataset.va.split(':'), x = k === 'univ' ? UNIVERS.find(u => u.id === i[0]) : SG.get(i.join(':')); if (gC === c && c.isConnected && x && B.visible()) gV = fondVideo(c, x.v, { boucle: 1, max: 75, petit: 1, logo: c.matches('.ut,.lo') }) || null; }, 280);
  });
  hote.addEventListener('mouseleave', stopG);

  /* ---------- détails d'un titre (à la demande) ---------- */
  function tagsDe(t, d) {
    const K = new Set(((d.keywords || {}).keywords || (d.keywords || {}).results || []).map(k => k.id)), tx = sans([t.syn, d.tagline, d.title || d.name].join(' ')), age = parseInt(t.age) || 0, O = new Set();
    const A = ((d.release_dates || {}).results || []).flatMap(r => (r.release_dates || []).flatMap(x => x.descriptors || [])), nu = A.filter(x => /sexual|nudity|\bsex\b/i.test(x)).length, sang = A.filter(x => /brutal|gore|bloody|strong violence|violence \/ horror/i.test(x)).length;
    TAGS.forEach(([n, ids]) => { if (ids.some(i => K.has(i))) O.add(n); }); MOTS.forEach(([n, r]) => { if (r.test(tx)) O.add(n); });
    if (SEXE.has(t.id) || /sexuel|erotis|erotique|libertin|\bescort|prostitu/.test(tx) || (nu && age >= 16) || nu > 2) O.add('Sexe'); if (sang && (age >= 16 || t.gi.includes(27))) O.add('Sanglant');
    return TAGS.map(x => x[0]).filter(n => O.has(n)).slice(0, 9);
  }
  function details(t) {
    return t.det ||= api(`${t.mt}/${t.tid}`, { append_to_response: 'credits,images,videos,recommendations,external_ids,keywords,' + (t.mt === 'tv' ? 'content_ratings' : 'release_dates'), include_image_language: 'fr,en,null', include_video_language: 'fr,en' }).then(d => {
      titre({ ...d, media_type: t.mt, genre_ids: (d.genres || []).map(g => g.id) }); t.min = d.runtime || (d.episode_run_time || [])[0] || 0; if (t.mt === 'movie' && t.min < 40 && (t.bientot || (d.genres || []).every(g => g.id !== 16) && !(d.vote_count > 20))) t.min = 0; t.saisons = d.number_of_seasons || 0; t.liste = (d.seasons || []).filter(s => s.season_number > 0);
      const L = (d.images && d.images.logos) || [], l = L.find(x => x.iso_639_1 === 'fr' && !/svg$/.test(x.file_path)) || L.find(x => x.iso_639_1 === 'en' && !/svg$/.test(x.file_path)); t.logo = l ? l.file_path : '';
      const fr = t.mt === 'tv' ? ((d.content_ratings || {}).results || []).find(x => x.iso_3166_1 === 'FR') : (((d.release_dates || {}).results || []).find(x => x.iso_3166_1 === 'FR') || {}).release_dates?.find(x => x.certification);
      const a = fr && (fr.rating || fr.certification); t.age = a ? (/^\d+$/.test(a) ? a + '+' : a) : '';
      const qui = L => L.map(c => ({ id: c.id, n: c.name, p: c.profile_path || '', r: c.character || '' })); t.cast = qui(((d.credits || {}).cast || []).slice(0, 14)); t.acteurs = t.cast.map(c => c.n); t.par = qui(t.mt === 'tv' ? d.created_by || [] : ((d.credits || {}).crew || []).filter(c => c.job === 'Director')); t.tags = tagsDe(t, d);
      t.videos = triBA(((d.videos || {}).results || []).filter(v => v.site === 'YouTube')).slice(0, 6);
      t.sim = propre(((d.recommendations || {}).results || []).map(r => titre(r, t.mt))).slice(0, 18); t.tt = (d.external_ids || {}).imdb_id || ''; t.vo = d.original_language; t.ori = d.original_title || d.original_name || ''; t.phrase = d.tagline || ''; t.coll = d.belongs_to_collection || null; t.brut = { mots: ((d.keywords || {}).keywords || (d.keywords || {}).results || []).map(k => k.id), recos: (d.recommendations || {}).results || [], votes: d.vote_count || 0 }; return t;
    }).catch(e => { t.det = null; throw e; });
  }

  /* ---------- titres vraiment similaires (demandé le 22/12/2026) ----------
     TMDB seul conseille souvent n'importe quoi. Ici ses conseils ne sont qu'un indice parmi d'autres : les mêmes thèmes rares (« trou de ver » compte plus qu'« amitié »), la même saga, le même nom, la même équipe,
     conseillés dans les deux sens, même genre, même époque. Poids réglés contre 25 titres connus : deux fois plus de bonnes réponses. La liste reste trois semaines sur l'appareil. */
  const SIM_NON = new Set([179431, 179430, 818, 9663, 9717, 10683, 209714, 6054, 155291]), fileV = [], simN = s => sans(String(s || '')).replace(/[^a-z0-9]+/g, ' ').trim(), racine = s => simN(String(s || '').split(/\s*[:–—]\s*|\s+-\s+/)[0]); let enV = 0;
  const pousseV = () => { while (enV < 8 && fileV.length) { const [c, p, ok] = fileV.shift(), u = new URL('https://api.themoviedb.org/3/' + c); for (const [k, v] of Object.entries({ api_key: B.cle, language: 'fr-FR', ...p, x: 1 })) if (v) u.searchParams.set(k, v); enV++; fetch(u, limite(9e3)).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(j => { enV--; ok(j); pousseV(); }); } };
  const vite = (chemin, p = {}) => new Promise(ok => { fileV.push([chemin, p, ok]); pousseV(); });   /* « x=1 » : ces petites demandes ne prennent pas la place des autres dans le cache hors ligne */
  async function calculeSim(t) {
    await details(t); const mt = t.mt, b = t.brut, D = 'discover/' + mt, V = { sort_by: 'vote_count.desc' }, M = new Map(), nom = t.ori || t.n, base = racine(nom);
    const met = r => { if (!r || !r.id || r.id === t.tid || r.adult || (r.media_type && r.media_type !== mt)) return null; let c = M.get(r.id); if (!c) M.set(r.id, c = { r, q: new Set(), rec: 0, s: 0, dir: 0, col: 0, nom: 0, rcp: 0, co: 0, sg: 0, g: r.genre_ids || [], v: r.vote_count || 0, y: +(r.release_date || r.first_air_date || '0').slice(0, 4), n: r.original_title || r.original_name || '' }); return c; };
    const tous = (j, f) => ((j || {}).results || []).forEach((r, i) => { const c = met(r); if (c) f(c, i); });
    b.recos.forEach((r, i) => { const c = met(r); if (c) c.rec = 1 - i / 25; });
    const ids = b.mots.filter(k => !SIM_NON.has(k)).slice(0, 22), dir = mt === 'movie' ? t.par.slice(0, 2).map(p => p.id).join('|') : '', gi = t.gi.filter(g => g !== 10751).slice(0, 4);
    const [lots, voisins, equipe, g1, g2, saga, nomme] = await Promise.all([Promise.all(ids.map(k => vite(D, { with_keywords: k, ...V }))), vite(`${mt}/${t.tid}/similar`), dir ? vite(D, { with_crew: dir, ...V }) : null, gi.length ? vite(D, { with_genres: gi.join(), ...V }) : null, gi.length ? vite(D, { with_genres: gi.slice(0, 2).join(), ...V, ...(t.vo && t.vo !== 'en' ? { with_original_language: t.vo } : {}) }) : null, t.coll ? vite('collection/' + t.coll.id) : null, base.length > 2 ? vite('search/' + mt, { query: base }) : null]);
    const K = ids.map((id, i) => { const n = lots[i].total_results || 0; return { id, n, w: Math.max(0, Math.log(3e4 / Math.max(6, n || 6))), j: lots[i] }; }), rares = [...K].sort((x, y) => y.w - x.w).filter(k => k.n > 20).slice(0, 5), P = rares.flatMap((x, i) => rares.slice(i + 1).map(y => [x, y])).slice(0, 8);
    K.forEach(k => tous(k.j, c => c.q.add(k.id))); (await Promise.all(P.map(p => vite(D, { with_keywords: p.map(k => k.id).join(), ...V })))).forEach((j, i) => tous(j, c => P[i].forEach(k => c.q.add(k.id))));
    tous(voisins, (c, i) => { c.s = 1 - i / 40; }); tous(equipe, (c, i) => { if (i < 12) c.dir = 1; }); tous(g1, () => { }); tous(g2, () => { }); ((saga || {}).parts || []).forEach(r => { const c = met(r); if (c) c.col = 1; });
    /* la même franchise par le nom : « Law & Order : … », « Fear the Walking Dead » */
    const deux = /[:–—]|\s-\s/; tous(nomme, () => { }); M.forEach(c => { const o = racine(c.n); if (c.v > 25 && ((o === base && (deux.test(nom) || deux.test(c.n))) || (base.split(' ').length > 2 && ` ${simN(c.n)} `.includes(` ${base} `)))) c.nom = 1; });
    const W = [...K].sort((x, y) => y.w - x.w).slice(0, 8).reduce((s, k) => s + k.w, 0) || 1, an = +t.y || 0, lv = Math.log10(b.votes + 1), de = (x, g) => x.includes(g), entre = (x, m, M) => Math.max(m, Math.min(M, x));
    const note = c => {
      const k = K.reduce((s, x) => s + (c.q.has(x.id) ? x.w : 0), 0), i = c.g.filter(x => t.gi.includes(x)).length, G = i / (new Set([...c.g, ...t.gi]).size || 1);
      let s = 3.7 * Math.min(1, k / W) + .28 * G + .35 * c.rec + .18 * c.s + .67 * c.dir + 1.38 * c.col + 1.3 * c.nom + .73 * c.rcp + .56 * Math.min(1, c.co / 5) + (c.r.original_language === t.vo ? t.vo === 'en' ? .1 : .5 : 0) + .31 * Math.exp(-Math.abs(c.y - an) / 12) + .54 * entre(((c.r.vote_average || 0) - 6.4) / 1.4, -1, 1);
      if (de(t.gi, 16) !== de(c.g, 16)) s *= .45; if (de(t.gi, 99) !== de(c.g, 99)) s *= .3; if (!i) s *= .5; s *= 1 - .66 * entre(lv - Math.log10(c.v + 1) - 1, 0, 1.45); if (c.v > 40 && c.r.vote_average < 5) s *= .8; return s;
    };
    const classe = () => [...M.values()].map(c => [note(c), c]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
    /* deuxième tour, pour les meilleurs : tous leurs thèmes, et qui est conseillé après eux */
    await Promise.all(classe().slice(0, 34).map(async (c, i) => { const j = await vite(`${mt}/${c.r.id}`, { append_to_response: 'keywords,recommendations' }), Q = new Set(((j.keywords || {}).keywords || (j.keywords || {}).results || []).map(k => k.id)); K.forEach(k => { if (Q.has(k.id)) c.q.add(k.id); }); c.sg = (j.belongs_to_collection || {}).id || 0; ((j.recommendations || {}).results || []).forEach((r, n) => { if (r.id === t.tid) { c.rcp = 1 - n / 25; return; } const e = met(r); if (e) e.co += 1 / (1 + i / 10); }); }));
    const L = classe().filter(c => c.y && !/^(untitled|sans titre)/i.test(c.r.title || c.r.name || '') && (c.v > 9 || c.col || c.nom)), S = L.filter(c => c.col).sort((x, y) => (x.r.release_date || '').localeCompare(y.r.release_date || '')), suite = S.findIndex(c => (c.r.release_date || '') > (t.date || '')), n0 = entre(suite < 0 ? 99 : suite - 1, 0, Math.max(0, S.length - 4));
    /* la saga d'abord, dans l'ordre et 4 au plus ; puis pas plus de 5 du même nom, 3 du même réalisateur, 2 d'une autre saga (les plus connus) */
    const nb = { nom: 0, dir: 0 }, autres = new Map(); L.forEach(c => { if (c.sg && !c.col) autres.set(c.sg, [...(autres.get(c.sg) || []), c]); }); const trop = new Set([...autres.values()].flatMap(x => x.sort((p, q) => q.v - p.v).slice(2)));
    const debut = S.slice(n0, n0 + 4), F = suite > 0 && debut.length > 1 ? [...debut.filter(c => (c.r.release_date || '') > (t.date || '')), ...debut.filter(c => (c.r.release_date || '') <= (t.date || ''))] : debut;
    return [...F, ...L.filter(c => !c.col && !trop.has(c) && !(c.nom && ++nb.nom > 5) && !(c.dir && ++nb.dir > 3))].slice(0, 30).map(({ r }) => ({ id: r.id, title: r.title || r.name, backdrop_path: r.backdrop_path, poster_path: r.poster_path, overview: r.overview, vote_average: r.vote_average, vote_count: r.vote_count, genre_ids: r.genre_ids, release_date: r.release_date || r.first_air_date, original_language: r.original_language }));
  }
  const proches = t => t.prc ||= (async () => {
    const G = await TX.get('sim|' + t.id), pose = L => propre(L.map(r => titre(r, t.mt))); if (G && G.L && Date.now() - G.at < 21 * 864e5) return pose(G.L);
    const L = await Promise.race([calculeSim(t), attends(14e3)]); if (L && L.length > 5) { TX.set('sim|' + t.id, { at: Date.now(), L }); return pose(L); } await details(t); return t.sim;
  })().catch(() => { t.prc = null; return t.sim || []; });
  /* la rangée « Parce que vous avez regardé … » : les vrais voisins d'abord, puis la suite de TMDB */
  const simSrc = (mt, id) => n => n === 1 ? proches(titre({ id, media_type: mt })).then(L => ({ L, fin: false })) : page(`${mt}/${id}/recommendations`, {}, mt)(n - 1);

  /* ---------- pages ---------- */
  const G = (mt, ids, p) => decouvre(mt, { with_genres: ids, ...p });
  const genres = mt => mt === 'movie'
    ? [['Films qui font monter l’adrénaline', '28'], ['À mourir de rire', '35'], ['Frissons garantis', '27'], ['Science-fiction et mondes parallèles', '878'], ['Thrillers sous tension', '53'], ['Aventure', '12'], ['Drames captivants', '18'], ['Policiers', '80'], ['Histoires d’amour', '10749'], ['Fantastique', '14'], ['Animation', '16'], ['Pour toute la famille', '10751'], ['Films de guerre', '10752'], ['Inspirés de l’Histoire', '36'], ['Westerns', '37'], ['Documentaires', '99']]
    : [['Séries d’action et d’aventure', '10759'], ['Séries policières', '80'], ['Science-fiction et fantastique', '10765'], ['Comédies', '35'], ['Drames captivants', '18'], ['Mystères à résoudre', '9648'], ['Animation et animés', '16'], ['Guerre et politique', '10768'], ['En famille', '10751'], ['Documentaires', '99'], ['Téléréalité', '10764']];
  const rangeesG = (mt, sans = []) => genres(mt).filter(([, g]) => !sans.includes(g)).map(([n, g]) => rangee(n, G(mt, g), { tout: 1 })).join('');
  const maListe = mt => fixe(async () => (await B.maListe()).filter(i => !mt || i.mt === mt).map(i => titre({ id: i.tid, media_type: i.mt, title: i.n, poster_path: i.aff, release_date: i.y ? i.y + '-01-01' : '' })).filter(Boolean));
  function enPlus(L) { L.forEach(t => { if (!t.dos) details(t).then(() => { $$(`.card[data-id="${t.id}"]`).forEach(c => { const x = $('img', c); if (x && t.dos && !c.matches('.port,.top')) x.src = visu(t); }); }).catch(() => { }); }); return L; }
  const listeImg = mt => n => maListe(mt)(n).then(a => ({ ...a, L: enPlus(a.L.slice(0, 60)) }));

  const perso = () => rangeeS(moi() ? 'Reprendre avec le profil de ' + moi() : 'Reprendre', D.reprendre, 'resume') + rangeeS('Mes téléchargements', B.gardes(), 'garde', carteG) + rangeeS('Mes séries en cours', D.encours, 'series');
  const msg = () => D.msg ? `<div class="avis">${esc(D.msg.t)} ${D.msg.b ? `<button class="btn w sq" data-avis="${D.msg.a}">${esc(D.msg.b)}</button>` : ''}</div>` : '';

  /* une bande par thème (demandé le 22/12/2026, à la place de « NOCTA+ ») : la première suit l'époque (Noël, hiver, été, Halloween…), l'autre change chaque semaine (23/12/2026) */
  /* nom, phrase, couleur sombre, couleur vive, titres, objets 3D (le premier en grand, les autres autour) */
  const parTag = n => () => tagSrc(n), THEMES = {
    hiver: ['Au cœur de l’hiver', 'De la neige dehors, un bon film dedans.', '#06182a', '#2f7fb4', () => decouvre('movie', { with_keywords: '10794|1442', without_keywords: 207317 }), ['sombre', 'survie', 'conte-de-fees', 'amour']],
    ete: ['Films de l’été', 'Des vacances, du soleil et de l’aventure.', '#04333f', '#e39a1b', () => G('movie', '12,10751'), ['feel-good', 'ile-deserte', 'requins', 'aventure']],
    noel: ['Films de Noël', 'Un plaid, un chocolat chaud, et c’est parti.', '#06331a', '#b3161e', () => decouvre('movie', { with_keywords: 207317 }), ['noel', 'enfants', 'famille', 'amour']],
    fete: ['Bonne année', 'De quoi rire et faire la fête en attendant minuit.', '#241803', '#c08d1f', () => melange(decouvre('movie', { with_keywords: 613, with_genres: '35|10749|18' }), G('movie', '35', { 'vote_average.gte': 7, 'vote_count.gte': 2500 })), ['danse', 'musique', 'hilarant', 'nouveautes']],
    rire: ['Pour rire', 'Interdit de faire la tête.', '#7a3a02', '#f0a010', () => G('movie', '35'), ['hilarant', 'comedie', 'parodie', 'humour-noir']],
    heros: ['Super-héros', 'La cape n’est pas obligatoire.', '#10205c', '#d3182c', parTag('Super-héros'), ['super-heros', 'action', 'combat', 'multivers']],
    horreur: ['Films d’horreur', 'Fantômes, monstres et sueurs froides. Éteins la lumière.', '#1a0206', '#a30f18', () => G('movie', '27'), ['horreur', 'tueur-en-serie', 'fantomes', 'demons']],
    dinos: ['Monstres et dinosaures', 'Cours. Ne te retourne pas.', '#0c2410', '#3f9a3a', () => melange(tagSrc('Dinosaures'), motSrc(161791)), ['dinosaures', 'monstres', 'ile-deserte', 'survie']],
    braquage: ['Braquages', 'Le plan parfait… jusqu’au grain de sable.', '#1f1603', '#b07c0a', parTag('Braquage'), ['braquage', 'voitures', 'infiltration', 'a-suspense']],
    espace: ['Perdus dans l’espace', 'Des étoiles, des vaisseaux, et personne pour t’entendre crier.', '#050a2a', '#3a3fb8', parTag('Espace'), ['espace', 'science-fiction', 'extraterrestres', 'robots-et-ia']],
    magie: ['Un peu de magie', 'Baguettes, grimoires et mauvais sorts.', '#1a0a3a', '#6a2fc0', parTag('Sorcellerie'), ['sorcellerie', 'fantastique', 'tire-d-un-livre', 'dragons']],
    enquete: ['Qui l’a fait ?', 'Tout le monde a un alibi. Sauf un.', '#1a1206', '#a8701a', parTag('Enquête'), ['enquete', 'meurtre', 'mystere', 'police']],
    tueurs: ['Tueurs en série', 'Qui sera le prochain ?', '#14161a', '#6a7688', parTag('Tueur en série'), ['tueur-en-serie', 'sanglant', 'meurtre', 'police']],
    annees80: ['Retour aux années 80', 'Néons, synthés et coupes mulet.', '#1c0638', '#c0218f', () => decouvre('movie', { 'primary_release_date.gte': '1980-01-01', 'primary_release_date.lte': '1989-12-31', 'vote_count.gte': 1500 }), ['annees-80', 'retro', 'danse', 'tire-d-un-jeu-video']],
    voitures: ['Pied au plancher', 'Ceinture obligatoire.', '#1c0506', '#cf2316', parTag('Voitures'), ['voitures', 'action', 'police', 'braquage']],
    zombies: ['Zombies', 'Ils courent plus vite qu’avant.', '#10200a', '#5a8a22', parTag('Zombies'), ['zombies', 'pandemie', 'survie', 'fin-du-monde']],
    amour: ['Coup de foudre', 'Prépare les mouchoirs.', '#3a0620', '#d62f68', () => G('movie', '10749', { 'vote_count.gte': 1200 }), ['amour', 'romance', 'mariage', 'emouvant']],
    action: ['Ça va péter', 'Explosions, poursuites et gros bras.', '#2a0d02', '#d0540e', () => G('movie', '28'), ['action', 'combat', 'thriller', 'intense']],
    samourais: ['Samouraïs', 'Un sabre, un honneur, zéro pitié.', '#1c0507', '#b01c24', parTag('Samouraïs et ninjas'), ['samourais-et-ninjas', 'japon', 'arts-martiaux', 'combat']],
    temps: ['Voyages dans le temps', 'Surtout, ne touche à rien.', '#06222e', '#c07a14', parTag('Voyage dans le temps'), ['voyage-dans-le-temps', 'multivers', 'retro', 'mystere']],
    espions: ['Agents secrets', 'Ne fais confiance à personne.', '#04191c', '#15808c', parTag('Espionnage'), ['espionnage', 'infiltration', 'assassins', 'complot']],
    mer: ['Ne va pas dans l’eau', 'Il y a quelque chose là-dessous.', '#031a30', '#1470b8', () => melange(tagSrc('Requins'), tagSrc('Pirates')), ['requins', 'pirates', 'ile-deserte', 'chasse-au-tresor']],
    vrai: ['C’est vraiment arrivé', 'Des histoires vraies, plus folles que les films.', '#1c1208', '#9a6a30', parTag('Histoire vraie'), ['histoire-vraie', 'histoire', 'tribunal', 'documentaire']],
    robots: ['Robots', 'Ils étaient censés nous aider.', '#031a22', '#1890a8', parTag('Robots et IA'), ['robots-et-ia', 'hacker', 'dystopie', 'science-fiction']],
    mafia: ['La famille avant tout', 'Des affaires, des trahisons et des pâtes.', '#120c06', '#8f6420', parTag('Mafia'), ['mafia', 'braquage', 'drogue', 'vengeance']],
    vampires: ['Vampires', 'Ne les invite jamais à entrer.', '#1a0410', '#9a1034', parTag('Vampires'), ['vampires', 'loups-garous', 'sombre', 'sanglant']],
    aliens: ['Ils sont parmi nous', 'Et ils ne viennent pas toujours en paix.', '#04201a', '#2f9a5a', parTag('Extraterrestres'), ['extraterrestres', 'espace', 'fin-du-monde', 'complot']],
    chevaliers: ['Châteaux et chevaliers', 'Des épées, des trahisons, parfois un dragon.', '#12161f', '#5f728f', parTag('Moyen Âge'), ['moyen-age', 'dragons', 'conte-de-fees', 'vikings']],
    musique: ['Monte le son', 'Des concerts, des stars et des chansons qui restent.', '#260a2c', '#d0701c', parTag('Musique'), ['musique', 'danse', 'ados', 'retro']],
    fin: ['La fin du monde', 'Il fallait bien que ça arrive.', '#1d0b04', '#c04a12', parTag('Fin du monde'), ['fin-du-monde', 'dystopie', 'pandemie', 'survie']],
    western: ['Far West', 'Cette ville est trop petite pour deux.', '#24140a', '#b06a24', () => G('movie', '37', { 'vote_count.gte': 400 }), ['western', 'vengeance', 'chasse-au-tresor', 'prison']],
    jeuxvideo: ['Sortis d’un jeu vidéo', 'Appuie sur Start.', '#120a34', '#5a3fd0', parTag('Tiré d’un jeu vidéo'), ['tire-d-un-jeu-video', 'monstres', 'annees-80', 'combat']],
    combat: ['Sur le ring', 'Tomber sept fois, se relever huit.', '#1a0508', '#c01a2c', parTag('Combat'), ['combat', 'sport', 'arts-martiaux', 'ceremonies']],
    animaux: ['Poils et plumes', 'Ils volent la vedette à tout le monde.', '#241206', '#c07a24', parTag('Animaux'), ['animaux', 'loups-garous', 'dinosaures', 'amitie']],
    survie: ['Seul contre tous', 'Pas de réseau, pas de secours.', '#0a1a14', '#b0561a', parTag('Survie'), ['survie', 'ile-deserte', 'requins', 'aventure']],
    braves: ['Au front', 'La guerre, vue d’en bas.', '#12160a', '#6f7a34', () => G('movie', '10752', { 'vote_count.gte': 800 }), ['guerre', 'histoire', 'emouvant', 'intense']],
    reve: ['Ton cerveau va fondre', 'Rien n’est ce que tu crois.', '#1c0a2c', '#c04a86', () => melange(tagSrc('Psychologique'), tagSrc('Retournement')), ['psychologique', 'retournement', 'mystere', 'multivers']]
  };
  const SAISONS = [['01-03', 'hiver'], ['03-20', 'rire'], ['06-15', 'ete'], ['09-01', 'vrai'], ['10-08', 'horreur'], ['11-03', 'espions'], ['12-01', 'noel'], ['12-27', 'fete']];
  const themeSaison = (j = jour()) => (SAISONS.filter(x => x[0] <= j.slice(5)).pop() || [0, 'fete'])[1];
  const themeSem = (j = jour()) => { const L = Object.keys(THEMES).filter(k => !/^(noel|hiver|ete|fete)$/.test(k) && k !== themeSaison(j)); return L[Math.floor((Date.parse(j) / 864e5 + 3) / 7) % L.length]; };   /* une nouvelle bande chaque lundi */
  const dodos = () => { const d = new Date(), n = Math.round((new Date(d.getFullYear(), 11, 25) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return d.getMonth() !== 11 || n < 0 ? '' : n === 0 ? 'Joyeux Noël ! ' : n === 1 ? 'Noël, c’est demain ! ' : `Plus que ${n} dodos avant Noël. `; };
  function bande(k) { const [n, p0, a, b, s, ob] = THEMES[k], p = (k === 'noel' ? dodos() : '') + p0; return `<section class="pband b3" data-b3="${k}" style="--a:${a};--b:${b}"><div class="f3"></div>${ob.slice(1).map((x, i) => im3(x, 'sat s' + i)).join('')}<div class="pbin"><div class="pbl"><span class="so">${im3(ob[0])}</span><h2 class="plogo">${mot3(n, 'b-' + k)}</h2><p>${p}</p><button class="btn w" data-va="theme:${k}">Tout explorer</button></div>${rangee('', s(), { min: 1, vu: (L, tr) => fond3($('.f3', tr.closest('.pband')), L, 8) }).replace(/^<section class="row"([^>]*)><h2><\/h2>/, '<section class="row"$1>')}</div></section>`; }
  /* 👑 la série du mois du Pass (demandé le 22/12/2026) : une bande à ses couleurs, avec ce qui lui ressemble. Elle change toute seule au premier du mois.
     Pour les séries prévues, une vraie sélection ; pour les autres, ce que TMDB en rapproche (recommandations et mots-clés). */
  const MOIS = {
    224377: ['Ta lettre de Poudlard est arrivée. Voilà de quoi rester dans la magie.', ['movie_671', 'tv_103540', 'movie_259316', 'movie_411', 'tv_68507', 'movie_283366', 'tv_119051', 'movie_2270', 'movie_493529', 'tv_79242', 'movie_32657', 'movie_8204', 'tv_7225', 'movie_27022', 'movie_779782', 'tv_97175', 'movie_2268', 'movie_463821', 'tv_65294', 'movie_4935', 'movie_16859', 'tv_64432', 'movie_10439', 'movie_2309', 'tv_86423', 'tv_85720', 'tv_92685', 'movie_2486', 'movie_44826'], '2343|616|177912|291549'],
    215528: ['Néons, hackers et cerveaux branchés : tout ce qui a grandi dans l’ombre de Neuromancien.', ['movie_78', 'tv_105248', 'movie_603', 'tv_68421', 'movie_335984', 'movie_9323', 'tv_62560', 'movie_149', 'tv_63247', 'movie_500664', 'movie_9886', 'tv_42009', 'movie_399579', 'movie_333339', 'movie_180', 'movie_861', 'movie_315837', 'movie_281', 'tv_95396', 'tv_125988', 'movie_2666', 'movie_1946', 'tv_86831', 'movie_20526', 'movie_533533', 'movie_264660', 'tv_43865', 'tv_1095', 'movie_68724', 'movie_49049', 'movie_5548', 'tv_196322', 'tv_241554', 'tv_1411', 'movie_10428'], '12190|2157|4563|310']
  };
  const cleM = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  let leM = LS.get('mois', null), moisP = null; if (leM && (leM.id !== cleM() || !leM.h)) leM = null;
  const litMois = () => moisP ||= Promise.resolve(B.mois ? B.mois() : null).then(m => { if (!m) { moisP = null; return null; } LS.set('mois', m); leM = m; if (EPOQUE === 'serie') { habille(m); logoM(); } return m; }, () => (moisP = null));
  if (EPOQUE !== 'serie') habille(null); else { if (leM) habille(leM); setTimeout(() => litMois(), leM ? 2500 : 0); }
  const nomM = m => String(m.n || '').replace(/\s*[—–(].*$/, '').trim();
  function srcMois(m) {
    const x = MOIS[m.tv], K = k => melange(decouvre('movie', { with_keywords: k, 'vote_count.gte': 200 }), decouvre('tv', { with_keywords: k, 'vote_count.gte': 60 }));
    if (x) { const E = B.etats(), ids = [...x[1]].sort((a, b) => (E[a] === 2) - (E[b] === 2)); return apres(idsSrc(ids), Math.ceil(ids.length / 12), K(x[2])); }   /* déjà vus : à la fin */
    let d = null; return async n => { d ||= await api('tv/' + m.tv + '/keywords').then(j => (j.results || []).filter(k => ![818, 9663, 10714, 179431].includes(k.id)).slice(0, 7).map(k => k.id).join('|'), () => ''); const reco = page(`tv/${m.tv}/recommendations`, {}, 'tv'); return (d ? melange(reco, K(d)) : reco)(n); };
  }
  function bandeMois(m) {
    const n = nomM(m), t = titre({ id: m.tv, media_type: 'tv', name: n, backdrop_path: m.dos, poster_path: m.aff, first_air_date: m.air, overview: m.ov });
    return `<section class="pband mois" style="--a:${esc(m.a)};--b:${esc(m.b)}">${m.dos ? `<img class="mfd" src="${IMG}w1280${esc(m.dos)}" alt="" loading="lazy" decoding="async">` : ''}<div class="pbin"><div class="pbl"><span class="mtg">👑 La série du mois</span><h2 class="plogo" data-lm="${t.id}">${esc(n)}</h2><p>${esc((MOIS[m.tv] || [`Tu aimes ${n} ? Voilà ce qui lui ressemble.`])[0])}</p><div class="btns"><button class="btn w" data-info="${t.id}">La série</button><button class="btn g" data-va="mois">Tout explorer</button></div></div>${rangee('', srcMois(m), { min: 1 }).replace(/^<section class="row"([^>]*)><h2><\/h2>/, '<section class="row"$1>')}</div></section>`;
  }
  /* son logo prend la place de son nom dès qu'on l'a */
  const logoM = () => $$('[data-lm]').forEach(h => { if (h.dataset.l) return; const t = T.get(h.dataset.lm) || (leM && h.dataset.lm === 'tv_' + leM.tv ? titre({ id: leM.tv, media_type: 'tv', name: nomM(leM), backdrop_path: leM.dos, poster_path: leM.aff, first_air_date: leM.air, overview: leM.ov }) : null); if (t) details(t).then(() => { if (h.isConnected && t.logo) { h.dataset.l = 1; h.innerHTML = `<img src="${IMG}w500${t.logo}" alt="${esc(t.n)}">`; } }).catch(() => { }); });
  /* un logo noir ne se voit pas sur fond noir (celui de Neuromancien) : on le mesure une fois sur une miniature, et il passe en blanc */
  const SOMBRE = LS.get('sombre', {}); async function mesureLogo(p) { if (p in SOMBRE) return SOMBRE[p]; try { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = IMG + 'w92' + p; await i.decode(); const c = document.createElement('canvas'), w = c.width = 46, h = c.height = Math.max(4, Math.round(46 * i.naturalHeight / i.naturalWidth)), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let s = 0, n = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 90) { s += .3 * d[k] + .59 * d[k + 1] + .11 * d[k + 2]; n++; } SOMBRE[p] = n && s / n < 52 ? 1 : 0; const K = Object.keys(SOMBRE); if (K.length > 400) delete SOMBRE[K[0]]; LS.set('sombre', SOMBRE); return SOMBRE[p]; } catch { return 0; } }
  S.addEventListener('load', e => { const i = e.target; if (i.tagName !== 'IMG' || !i.matches('.lg,.lpf,[data-lm] img,#mkt img')) return; const p = (i.getAttribute('src').match(/\/w[35]00(\/.+)$/) || [])[1]; if (p) mesureLogo(p).then(b => { if (b) i.style.filter = 'brightness(0) invert(1)'; }); }, true);
  function poseMois() { const e = $('#mois'); if (!e) return; const z = tour; if (leM) return logoM(); litMois().then(m => { if (!m || z !== tour || !e.isConnected || e.firstChild) return; e.innerHTML = bandeMois(m); anime(e); logoM(); }); }
  const tuiles = () => `<section class="row"><div class="tiles">${PLATEFORMES.map(([id, n, a, b, s], i) => `<button class="tile" data-plat="${id}" style="--a:${a};--b:${b};--c:#fff"><b>${logoPf(PLATEFORMES[i])}</b><small>${s}</small></button>`).join('')}</div></section>`;
  /* les gros logos des univers, en couleurs */
  const logoU = u => `<img class="lgu${u.m ? ' b' : ''}" style="width:${u.t}%" src="${IMG}w500${u.l}" alt="" decoding="async">`;
  const univers = () => `<section class="row us" aria-label="Univers"><div class="uts">${UNIVERS.map(u => `<button class="ut" data-va="univ:${u.id}" aria-label="Univers ${esc(u.n)}" title="${esc(u.n)}" style="background:${u.bg};--b:${(u.bg.match(/#[0-9a-f]{3,6}/i) || ['#000'])[0]}">${logoU(u)}</button>`).join('')}</div></section>`;
  const sourceU = ([, ty, x]) => ty === 'saga' ? saga(x) : ty === 'ids' ? idsSrc(x) : ty === 'reco' ? page(x + '/recommendations', {}, x.split('/')[0]) : decouvre(ty, x);
  const ret = `<button class="circ ret" data-ret aria-label="Retour" title="Retour">${I.left}</button>`, tete = n => T3[slug(n)] ? tete3(n) : `<div class="phead">${ret}<h1>${esc(n)}</h1></div>`;
  /* ---------- 23/12/2026 : un titre et un objet en 3D pour chaque genre, chaque tag, chaque page (faits avec Blender, chargés quand on les voit) ---------- */
  hote.style.setProperty('--p3', `url(${new URL('3d/petits1.webp', new URL('.', import.meta.url)).href})`);
  const coul3 = s => G3[obj3(s)] || ['#ff3355', '#4a7dff'], RG3 = Object.keys(G3);
  const mot3 = (n, s = slug(n)) => T3[s] ? `<img class="m3${T3[s][1] > 215 ? ' d' : ''}" style="--r:${(T3[s][0] / T3[s][1]).toFixed(2)}" src="${O3('t-' + s)}" width="${T3[s][0]}" height="${T3[s][1]}" alt="${esc(n)}" decoding="async" onerror="this.replaceWith(this.alt)">` : esc(n);
  const im3 = (s, cl = 'o3') => obj3(s) ? `<img class="${cl}" src="${O3(obj3(s))}" width="360" height="360" alt="" decoding="async" onerror="this.remove()">` : '';
  const tete2 = (n, s = slug(n), plus = '') => `<div class="phead p3d">${im3(s)}<h1>${mot3(n, s)}</h1>${plus}</div>`;   /* les pages */
  const fond3 = (e, L, n = 4) => { if (!e || !e.isConnected || e.firstChild) return; const A = L.filter(t => t && t.dos).slice(0, n), w = innerWidth > 760 && n < 6 ? 'w780' : 'w300'; if (A.length) e.innerHTML = A.map(t => `<span><img src="${IMG}${w}${t.dos}" alt="" decoding="async" onerror="this.parentNode.remove()"></span>`).join(''); };
  /* les genres et les tags : un grand en-tête à leurs couleurs, avec les images de leurs titres derrière */
  function tete3(n, s = slug(n), src, o = {}) {
    const [a, b] = coul3(o.obj || s), id = 'h' + (++nR); if (src) Promise.resolve().then(() => src(1)).then(x => fond3($('#' + id), x.L)).catch(() => { });
    return `<section class="h3d" style="--a:${a};--b:${b}"><div class="f3" id="${id}"></div>${ret}<div class="h3t"><h1>${mot3(n, s)}</h1>${o.p ? `<p>${esc(o.p)}</p>` : ''}${o.plus || ''}</div><span class="so">${im3(o.obj || s)}</span></section>`;
  }
  /* l'objet flotte quelques secondes quand on le voit, puis se repose */
  const vois3 = new IntersectionObserver(E => E.forEach(e => e.target.classList.toggle('la', e.isIntersecting)), { root: hote, threshold: .15 });
  const menuG = (N, g) => `<div class="ddl g3"><button id="gbtn" aria-haspopup="true">${g ? p3(slug(N[g])) + esc(N[g]) : 'Genres'}</button><div class="pop" id="gpop" hidden>${g ? '<button data-genre=""><i class="p3 tt3"></i>Tous les genres</button>' : ''}${Object.entries(N).sort((a, b) => a[1].localeCompare(b[1], 'fr')).map(([k, n]) => `<button data-genre="${k}"${k == g ? ' class="on"' : ''}>${p3(slug(n))}<span>${esc(n)}</span></button>`).join('')}</div></div>`;
  /* sa photo, son âge, sa ville et son histoire (traduite si elle n'existe qu'en anglais, et gardée) */
  const METIER = { Acting: ['Acteur', 'Actrice', 'À l’écran'], Directing: ['Réalisateur', 'Réalisatrice', 'À la réalisation'], Writing: ['Scénariste', 'Scénariste', 'Au scénario'], Production: ['Producteur', 'Productrice', 'À la production'], Creator: ['Créateur', 'Créatrice', 'À la création'], Sound: ['Musicien', 'Musicienne', 'Au son'] };
  async function fichePers(id, n, z) {
    const la = () => z === tour && $('#bio'); let p; try { p = await api('person/' + id); } catch { if (la()) $('#bio').innerHTML = ''; return; } if (!la()) return;
    if (p.profile_path) $('#pph').innerHTML = `<img src="${IMG}h632${p.profile_path}" alt="${esc(n)}" decoding="async" onerror="this.remove()">`;
    const an = (a, b) => { const x = new Date(a), y = b ? new Date(b) : new Date(); return y.getFullYear() - x.getFullYear() - (y < new Date(y.getFullYear(), x.getMonth(), x.getDate()) ? 1 : 0); }, d = s => new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
    const m = (METIER[p.known_for_department] || [])[p.gender === 2 ? 0 : p.gender === 1 ? 1 : 2], ne = p.gender === 1 ? 'née' : p.gender === 2 ? 'né' : 'naissance';
    $('#pinf').textContent = [m, p.birthday && !p.deathday ? an(p.birthday) + ' ans' : '', p.birthday ? `${ne} le ${d(p.birthday)}${p.place_of_birth && !nonLatin.test(p.place_of_birth) ? ' à ' + p.place_of_birth.split(',')[0].trim() : ''}` : '', p.deathday ? `${p.gender === 1 ? 'morte' : 'mort'} le ${d(p.deathday)}, à ${an(p.birthday, p.deathday)} ans` : ''].filter(Boolean).join(' · ');
    let b = String(p.biography || '').trim(); if (!b) { b = await TX.get('bio|' + id) || ''; if (!b) { try { const x = String((await api('person/' + id, { language: 'en-US' })).biography || '').trim(), c = x.length > 1500 ? x.slice(0, x.lastIndexOf('.', 1500) + 1 || 1500) : x; if (c) { b = (await trad(c.split(/\n+/).filter(Boolean), 'en')).filter(Boolean).join(' '); if (b) TX.set('bio|' + id, b); } } catch { } } }
    if (la()) $('#bio').innerHTML = b ? plusT(b.replace(/\s*\n+\s*/g, ' '), 300) : '';
  }
  /* 🌙 « Ce soir, tu as envie de quoi ? » (23/12/2026) : une humeur, puis que des titres bien notés que ce profil n'a pas encore finis */
  const cleT = n => (TAGS.find(x => x[0] === n) || [0, [0]])[1].join('|'), ENVIES = {
    rire: ['Rire', 'hilarant', 'Hilarant', 'Zéro prise de tête ce soir.', { with_genres: '35', without_genres: '27|18|10749' }, { with_genres: '35' }],
    trembler: ['Trembler', 'horreur', 'Horreur', 'Éteins la lumière, si tu oses.', { with_genres: '27' }, { with_keywords: '315058|3335|6152' }],
    vibrer: ['De l’action', 'intense', 'Intense', 'Ça va vite, ça tape fort.', { with_genres: '28', without_genres: '16' }, { with_genres: '10759', without_genres: '16' }],
    evader: ['M’évader', 'aventure', 'Aventure', 'Loin d’ici, le temps d’un film.', { with_genres: '12|14', without_genres: '27' }, { with_genres: '10765' }],
    creuser: ['Me creuser la tête', 'mystere', 'Mystère', 'Tu ne verras pas venir la fin.', { with_genres: '9648|53', without_genres: '10749' }, { with_genres: '9648' }],
    pleurer: ['Pleurer', 'emouvant', 'Émouvant', 'Prépare les mouchoirs.', { with_genres: '18', with_keywords: cleT('Émouvant') + '|' + cleT('Triste') }, { with_genres: '18', with_keywords: cleT('Triste') }],
    aimer: ['Tomber amoureux', 'romance', 'Romance', 'Le cœur qui bat un peu plus vite.', { with_genres: '10749' }, { with_genres: '18|35', with_keywords: '9840|9799' }],
    famille: ['En famille', 'famille', 'Famille', 'Pour les petits et les grands.', { with_genres: '10751' }, { with_genres: '10751' }]
  }, DUR = [['tout', 'Peu importe'], ['court', 'Film de moins de 1 h 40'], ['film', 'Film'], ['serie', 'Série']]; let durE = LS.get('envdur', 'tout');
  const srcEnvie = k => { const [, , , , fm, tv] = ENVIES[k], E = B.etats(), bon = { 'vote_average.gte': 6.4 }, F = decouvre('movie', { ...fm, ...bon, 'vote_count.gte': 700, ...(durE === 'court' ? { 'with_runtime.lte': 100, 'with_runtime.gte': 60 } : {}) }), Z = decouvre('tv', { ...tv, ...bon, 'vote_count.gte': 180 }), f = durE === 'serie' ? Z : durE === 'tout' ? melange(F, Z) : F; return n => f(n).then(x => ({ ...x, L: x.L.filter(t => t && E[t.id] !== 2) })); };
  const envies = () => `<section class="row env"><h2>Ce soir, tu as envie de quoi ?</h2><div class="envs">${Object.entries(ENVIES).map(([k, [n, ob]]) => { const [a, b] = coul3(ob); return `<button class="envt" data-va="envie:${k}" style="--a:${a};--b:${b}">${im3(ob, 'eno')}<b>${esc(n)}</b></button>`; }).join('')}</div></section>`;
  /* « Choisis pour moi » : un titre au hasard parmi les premiers, sa page s'ouvre */
  async function auPif(k, b) { if (b.disabled) return; b.disabled = true; b.classList.add('pif'); const z = tour, f = srcEnvie(k), A = await Promise.all([1, 2, 3].map(n => f(n).catch(() => ({ L: [] })))), L = A.flatMap(x => x.L).filter(t => t.dos && !t.bientot); await attends(500); b.disabled = false; b.classList.remove('pif'); if (z !== tour) return; if (!L.length) return toast('📶 Rien trouvé, réessaie'); ouvre(L[Math.floor(Math.random() * L.length)].id); }
  /* les pages qu'on ouvre depuis une tuile, un tag, un genre ou un nom */
  const SOUS = {
    univ(id) { const u = UNIVERS.find(x => x.id === id); if (!u) return P.accueil(); return `<section class="uh" id="uh" style="background:${u.bg}">${logoU(u)}${ret}</section>` + u.r.map((r, i) => rangee(r[0], sourceU(r), { min: 1, t: i ? '' : 'P', tout: /^(movie|tv)$/.test(r[1]) ? 1 : 0 })).join(''); },
    saga(id) { const z = tour; uneSaga(id).then(s => { const v = $('#sgv'); if (z === tour && v) v.innerHTML = pageSaga(s); }).catch(() => { const v = $('#sgv'); if (z === tour && v) v.innerHTML = tete('Saga') + pasSg; }); return `<div id="sgv">${tete('Saga')}<div class="spin"></div></div>`; },
    sagasde(k) { const z = tour, n = k === 'cours' ? 'Sagas commencées' : k === 'finies' ? 'Sagas finies' : 'Sagas : ' + (GSG.find(x => x[0] === k) || [0, ''])[1]; lesSagas().then(L => { const v = $('#sgl'), E = B.etats(); if (z === tour && v) v.innerHTML = `<div class="grid">${(k === 'cours' || k === 'finies' ? mesSg(L, E, k === 'finies') : L.filter(s => s.g === k)).map(s => carteSg(s, E)).join('')}</div>`; }).catch(() => { const v = $('#sgl'); if (z === tour && v) v.innerHTML = pasSg; }); return tete(n) + '<div id="sgl"><div class="spin"></div></div>'; },
    mk(id) { const t = T.get(id), z = tour; if (!t) return P.making(); mkV = []; mkF = ''; mkD = f => dessMk(t, f);
      let der = false; lesBonus(t, (L, f) => { if (z !== tour) return; mkV = L; der = f; mkD = () => dessMk(t, der); mkD(); const h = $('#mkt'); if (h && t.logo && !h.dataset.l) { h.dataset.l = 1; h.innerHTML = `<img src="${IMG}w500${t.logo}" alt="${esc(t.n)}">`; } }).catch(() => { const v = $('#mkv'); if (z === tour && v) v.innerHTML = '<p class="empty">📶 Ça ne charge pas, réessaie dans un instant.</p>'; });
      return `<section class="mkh">${t.dos ? `<img class="mkb" src="${IMG}w1280${t.dos}" alt="">` : ''}<div class="mki">${ret}<span class="mtg">🎬 Making of</span><h1 id="mkt">${esc(t.n)}</h1><p id="mkn">Je cherche toutes ses vidéos…</p><button class="btn g sq" data-info="${t.id}">La fiche</button></div></section><div id="mkv"><div class="spin"></div></div>`; },
    envie(k) { const x = ENVIES[k]; if (!x) return P.accueil(); const f = srcEnvie(k); return tete3(x[2], slug(x[2]), f, { obj: x[1], p: x[3], plus: `<div class="envb"><button class="btn w" data-pif="${k}">🎲 Choisis pour moi</button><div class="gqn" role="group" aria-label="Durée">${DUR.map(([d, n]) => `<button data-edur="${d}" class="${d === durE ? 'on' : ''}">${n}</button>`).join('')}</div></div>` }) + grille(f, 'Rien de neuf ici : essaie une autre durée.'); },
    tag: n => tete3(n, slug(n), tagSrc(n), { p: 'Films et séries' }) + grille(tagSrc(n)), mois: () => leM ? tete('Si tu aimes ' + nomM(leM)) + grille(srcMois(leM)) : P.accueil(), theme: k => THEMES[k] ? tete3(THEMES[k][0], 'b-' + k, THEMES[k][4](), { obj: (THEMES[k][5] || ['films'])[0], p: THEMES[k][1] }) + grille(THEMES[k][4]()) : P.accueil(), genre: id => NG[id] ? tete3(NG[id], slug(NG[id]), genreSrc(id), { p: 'Films et séries' }) + grille(genreSrc(id)) : P.accueil(),
    pers(id, n) { if (!+id) { const z = tour; api('search/person', { query: n }).then(j => { const p = (j.results || [])[0]; if (z === tour) p ? va(`pers:${p.id}:${n}`, 1) : (vue.innerHTML = tete(n) + '<p class="empty">Je ne trouve rien d’autre avec ce nom.</p>'); }).catch(() => { }); return tete(n) + '<div class="spin"></div>'; }
      const z = tour, S2 = persSrc(id); fichePers(id, n, z); Promise.resolve().then(() => S2(1)).then(x => { if (z === tour) fond3($('#pfd'), x.L); }).catch(() => { });
      return `<section class="h3d act"><div class="f3" id="pfd"></div>${ret}<div class="pho" id="pph"><b>${esc(n.split(/\s+/).map(y => y[0]).slice(0, 2).join(''))}</b></div><div class="h3t"><h1>${esc(n)}</h1><p id="pinf"></p><p id="bio"><i class="att"></i><i class="att"></i></p></div></section>` + grille(S2); }
  };
  /* ---------- 🎮 Jeux (22/12/2026) : le Grand Quiz, puis tous les jeux du tracker ----------
     Les questions sont écrites à la main (scripts/quiz.txt) : des scènes, des objets, des détails, comme quand on a vraiment vu le film. */
  const qz = $('#qz'), NIV = ['', 'Facile', 'Moyen', 'Difficile'], TPS = [0, 25, 20, 15]; let QZ = null, lesQ = null, nivQ = LS.get('quizniv', 1), QJ = null, qTour = 0, qFilm = '', qGarde = 0;
  const QM = new Map(), QC = new Map(), parN = q => [1, 2, 3].map(n => q.filter(x => x[0] === n).length);   /* les quiz écrits à la main ; ceux déjà prêts */
  const litQ = () => QZ ||= fetch(new URL('quiz.json' + new URL(import.meta.url).search, new URL('.', import.meta.url)), limite(20e3)).then(r => { if (!r.ok) throw new Error('quiz'); return r.json(); }).then(j => { j.forEach(t => QM.set(t.k, t)); return lesQ = j; }).catch(e => { QZ = null; throw e; });
  /* le quiz d'un titre exact (« movie_329 ») : les questions écrites à la main d'abord, complétées par celles tirées de son histoire (quiz-auto.mjs) */
  const quizDe = k => { if (QC.has(k)) return QC.get(k); const p = (async () => {
    await litQ().catch(() => 0); const m = QM.get(k), [mt, id] = k.split('_'); if (m && parN(m.q).every(n => n > 3)) return m;
    let c = await TX.get('quiz3|' + k); if (!c) { const M = await import('./quiz-auto.mjs' + new URL(import.meta.url).search), po = mt === 'tv' ? B.position(T.get(k) || { id: k, mt, tid: +id }) : null; c = await M.fabrique({ mt, id, api, jget, trad, vu: B.etats()[k] === 2, sais: po ? po.s : 1 }).catch(e => { console.warn('quiz', e); return null; }); if (c && c.q.length > 5) TX.set('quiz3|' + k, c); }
    if (!c || !c.q.length) return m || null; if (!m) return { ...c, k };
    const q = [...m.q]; [1, 2, 3].forEach(n => q.push(...c.q.filter(x => x[0] === n).slice(0, Math.max(0, 8 - m.q.filter(x => x[0] === n).length)))); return { ...m, q, page: c.page };
  })(); QC.set(k, p); p.then(x => x || QC.delete(k), () => QC.delete(k)); return p; };
  const cleQ = () => 'quiz' + (quel().id === 'moi' ? '' : '|' + quel().id), recQ = () => LS.get(cleQ(), {}), mQ = (R1, k, n) => R1[k] || R1[n] || {};
  const etoiles = p => p >= .9 ? 3 : p >= .7 ? 2 : p >= .5 ? 1 : 0, etoH = n => `<span class="qet" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
  const vuQ = (t, E) => E[t.k] === 2;
  const recG = () => { const g = (recQ().grand || {})[nivQ]; return g ? `Ton record en ${NIV[nivQ].toLowerCase()} : <b>${g} sur 10</b>` : 'Dix questions, un chrono, et les bonnes réponses expliquées.'; };
  const AFJ = new Set('quiz clip bmus dle versus blur timeline who deg adv mseen mduo mrate arene avent roue defis'.split(' '));
  const carteJ = (k, n, s, neuf) => `<div class="gj" data-jeu="${k}" role="button" tabindex="0" aria-label="${esc(n)}"><span class="im">${AFJ.has(k) ? `<img src="${O3('jeu-' + k)}" alt="" width="440" height="660" loading="lazy" decoding="async">` : `<b>${esc(n)}</b>`}<i class="jl">${I.play}</i>${neuf ? `<em>${esc(neuf)}</em>` : ''}</span><small>${esc(s)}</small></div>`;
  const barQ = m => [1, 2, 3].map(n => `<i class="${m[n] >= .9 ? 'on' : m[n] ? 'mi' : ''}" title="${NIV[n]}"></i>`).join('');
  /* un quiz = un titre exact : son nom et son année sont toujours écrits */
  const carteQz = t => { const k = t.k || t.id, h = QM.get(k) || {}, l = t.l || h.l, a = t.a || t.y || h.a || '', b = t.b || t.dos; return `<div class="card qzk" data-qz="${k}" data-nm="${esc(t.n)}" role="button" tabindex="0" aria-label="Quiz ${esc(t.n)}${a ? ' (' + a + ')' : ''}">${im(b ? IMG + 'w780' + b : visu(t))}<span class="qzv"></span>${l ? `<img class="qzl" src="${IMG}w300${l}" alt="" loading="lazy" decoding="async">` : `<b class="qzn"><span>${esc(t.n)}</span></b>`}<img class="qz3" src="${O3('jo-quiz')}" alt="" loading="lazy" decoding="async"><span class="qza">${l ? `<b>${esc(t.n)}</b>` : ''}<i>${esc(a)}</i></span><span class="qzs">${barQ(mQ(recQ(), k, t.n))}</span></div>`; };
  const majQ = () => { const R1 = recQ(), g = $('#gqr'); $$('[data-qz] .qzs').forEach(e => { const c = e.parentNode.dataset; e.innerHTML = barQ(mQ(R1, c.qz, c.nm)); }); if (g) g.innerHTML = recG(); };
  const sansQ = s => String(s || '').replace(/(^|\s)(le |les |un |des )?quiz+(s|es)?(?=\s|$)( (de |du |des |sur |d’|d')(la |le |les |l’|l')?)?/gi, ' ').replace(/\s+/g, ' ').trim();
  /* les titres trouvés, sans ceux qui ne sont pas encore sortis ni les courts métrages inconnus */
  const filmsQ = async (v, n = 24) => { const J = await Promise.all([1, 2].map(p => api('search/multi', { query: v, page: p, include_adult: 'false' }).catch(() => ({})))), L = J.flatMap(j => j.results || []).filter(x => x.media_type !== 'person'), ok = L.filter(x => (x.vote_count || 0) > 20), vu = new Set(); return (ok.length ? ok : L.filter(x => (x.vote_count || 0) > 2)).map(x => titre(x)).filter(t => t && t.n && (t.dos || t.aff) && !t.bientot && !vu.has(t.id) && vu.add(t.id)).slice(0, n); };
  let qN = 0, qS = 0;
  async function cherQ(v) {
    qFilm = v; const e = $('#gqr2'), s = $('#gqs'), w = sansQ(v), z = ++qN; if (!e) return; if (w.length < 2) { e.innerHTML = ''; if (s) s.hidden = false; return; }
    const L = await filmsQ(w).catch(() => null); await litQ().catch(() => 0); if (z !== qN || $('#gqr2') !== e) return; if (s) s.hidden = true;
    e.innerHTML = L && L.length ? `<h2>Les quiz pour « ${esc(w)} »</h2><div class="grid">${L.map(carteQz).join('')}</div>` : `<p class="empty">${L ? `Aucun film ni série ne s’appelle « ${esc(w)} ».` : '📶 La recherche ne répond pas, réessaie.'}</p>`;
  }
  S.addEventListener('input', e => { const i = e.target; if (i.id !== 'gqi') return; clearTimeout(qS); qS = setTimeout(() => cherQ(i.value), 260); });
  let hj = 0, hjA = 0; const HJC = { dle: ['#04301c', '#17955a', '#d0ff5a'], bmus: ['#04264a', '#0a86d8', '#5ae6ff'], versus: ['#401503', '#dd5a1c', '#ffe05a'], clip: ['#3a0618', '#cf1f4f', '#ffa05a'], who: ['#2a0838', '#a92c9b', '#ffa0dc'], blur: ['#0c1440', '#3f4fd8', '#8af0ff'], timeline: ['#30200a', '#b0761c', '#ffe9a0'] };
  const diapoJ = (g, on) => { const c = HJC[g.id]; return `<section class="gqz${on ? ' on' : ''}"${on ? '' : ' inert'} style="--j0:${c[0]};--j1:${c[0]};--j2:${c[1]};--j3:${c[2]}"><div class="gqf" aria-hidden="true"></div><img class="gqo" src="${O3('jo-' + g.id)}" alt="" decoding="async"><div class="gqb"><span class="mtg">${g.id === 'dle' ? 'Le jeu du jour' : g.g === 'Multi' ? 'À plusieurs' : 'Un jeu de Streamly'}</span><h2 class="gqt"><img src="${O3('jt-' + g.id)}" alt="${esc(g.n)}" decoding="async"></h2><p>${esc(g.d)}</p><div class="btns"><button class="btn w" data-jeu="${g.id}">${I.play} Jouer</button></div>${g.r ? `<p class="gqr">${esc(g.r)}</p>` : ''}</div></section>`; };
  function metJ(i) { const h = $('.jh'), A = h ? $$('.gqz', h) : []; if (A.length < 2) return; hj = (i + A.length) % A.length; A.forEach((s, n) => { s.classList.toggle('on', n === hj); s.inert = n !== hj; }); $$('[data-jh]', h).forEach((b, n) => { b.classList.toggle('on', n === hj); if (n === hj) { const u = $('u', b); if (u) u.replaceWith(u.cloneNode()); } }); }
  S.addEventListener('animationend', e => { if (e.animationName !== 'jhu') return; const o = document.getElementById('nf22-jeu'); metJ(o && o.style.display !== 'none' || Date.now() - hjA < 15000 ? hj : hj + 1); });   /* pendant une partie, il attend */
  /* une affiche de jeu se penche sous la souris */
  let pjE = null, pjR = 0; vue.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const g = e.target.closest('.gj'); if (pjE && pjE !== g) { const m = $('.im', pjE); if (m) m.style.transform = ''; pjE = null; } if (!g) return; pjE = g; if (pjR) return; const x = e.clientX, y = e.clientY; pjR = requestAnimationFrame(() => { pjR = 0; const m = pjE && pjE.isConnected && $('.im', pjE); if (!m) return; const q = pjE.getBoundingClientRect(), a = (x - q.left) / q.width - .5, b = (y - q.top) / q.height - .5; m.style.transform = `perspective(700px) rotateY(${(a * 16).toFixed(1)}deg) rotateX(${(-b * 12).toFixed(1)}deg) scale(1.04)`; }); }, { passive: true });
  function pageJeux() {
    const J = B.jeux(), z = tour, solo = J.l.filter(g => g.g !== 'Multi'), mul = J.l.filter(g => g.g === 'Multi'), c = g => carteJ(g.id, g.n, g.r || g.d), sec = (n, h) => h ? `<section class="row"><h2>${esc(n)}</h2>${rail(h)}</section>` : ''; if (!qGarde) qFilm = ''; qGarde = 0; const qf = qFilm;
    litQ().then(L => {
      const e = $('#gqs'); if (z !== tour || !e) return; const E = B.etats(), O = L.map(t => ({ ...t, id: t.k })), V = O.filter(t => vuQ(t, E)), N = O.filter(t => !vuQ(t, E)), ids = Object.keys(E).filter(k => E[k] === 2 && /^(movie|tv)_\d+$/.test(k) && !QM.has(k)).reverse(), D = (mt, p) => page('discover/' + mt, { sort_by: 'vote_count.desc', ...p }, mt), q = (n, s, o = {}) => rangee(n, s, { f: carteQz, ...o });
      e.innerHTML = (V.length + ids.length ? q('Les quiz de ce que tu as vu', n => V.length ? n === 1 ? Promise.resolve({ L: V, fin: !ids.length }) : idsSrc(ids)(n - 1) : idsSrc(ids)(n), { min: 1, k: 'qzvu' }) : '') + (N.length ? q('Les grands classiques', fixe(() => N), { min: 1, k: 'qzcl' }) : '')
        + q('Quiz super-héros', D('movie', { with_keywords: 9715 })) + q('Quiz dessins animés', D('movie', { with_genres: 16 })) + q('Quiz séries', D('tv', {})) + q('Quiz frissons', D('movie', { with_genres: 27 })) + q('Quiz films français', D('movie', { with_original_language: 'fr' })) + q('Quiz science-fiction', D('movie', { with_genres: 878 })) + q('Quiz comédies', D('movie', { with_genres: 35 })); anime(e);
      const h = $('#gqh'); if (h) h.innerHTML = (V.length > 2 ? V : O).slice(0, 5).map((t, i) => `<img style="--i:${i}" src="${IMG}w500${t.b}" alt="" decoding="async">`).join('');
      if (qf) { const i = $('#gqi'); if (i) { i.value = qf; cherQ(qf); } }
    }).catch(() => { const e = $('#gqs'); if (z === tour && e) e.innerHTML = '<p class="empty">📶 Les quiz ne chargent pas, réessaie dans un instant.</p>'; });
    const HJ = ['dle', 'bmus', 'versus', 'clip', 'who', 'blur', 'timeline'].map(k => J.l.find(g => g.id === k)).filter(Boolean).slice(0, 5), AL = ['quiz', ...HJ.map(g => g.id)]; hj = hj < AL.length ? hj : 0;
    const Q1 = recQ(), eto = Object.entries(Q1).reduce((s, [k, v]) => s + (k === 'grand' ? 0 : [1, 2, 3].reduce((a, i) => a + etoiles(v[i] || 0), 0)), 0), rec = J.l.filter(g => /^Record : /.test(g.r)), tj = (k, v, n, a) => `<button class="jr" ${a}><img src="${O3('jo-' + k)}" alt="" width="64" height="64" loading="lazy" decoding="async"><span><b>${esc(v)}</b><small>${esc(n)}</small></span></button>`;
    const palm = eto + rec.length > 1 ? `<section class="row"><h2>Ton palmarès</h2><div class="jrs">${eto ? tj('quiz', eto + ' étoile' + (eto > 1 ? 's' : ''), 'gagnées aux quiz', 'data-qz="-1"') : ''}${rec.map(g => tj(g.id, g.r.slice(9), g.n, `data-jeu="${g.id}"`)).join('')}</div></section>` : '';
    return `<div class="jh"><section class="gqz${hj ? '' : ' on'}"${hj ? ' inert' : ''}><div class="gqf" aria-hidden="true"></div><div class="gqh" id="gqh" aria-hidden="true"></div><img class="gqo" src="${O3('jo-quiz')}" alt="" decoding="async"><div class="gqb"><span class="mtg">Le jeu de Streamly</span><h1><img src="${O3('jt-quiz')}" alt="Le Grand Quiz" decoding="async"></h1><p>Des questions sur ce qui se passe vraiment à l’écran, sur les films et séries que tu as finis.</p><div class="gqn" role="group" aria-label="Difficulté">${[1, 2, 3].map(n => `<button data-gniv="${n}" class="${n === nivQ ? 'on' : ''}">${NIV[n]}</button>`).join('')}</div><div class="btns"><button class="btn w" data-qz="-1">${I.play} Jouer</button></div><p class="gqr" id="gqr">${recG()}</p></div></section>${HJ.map((g, i) => diapoJ(g, i + 1 === hj)).join('')}<div class="jhn" role="group" aria-label="Les jeux à la une">${AL.map((k, i) => `<button data-jh="${i}" class="${i === hj ? 'on' : ''}" aria-label="${esc(i ? HJ[i - 1].n : 'Le Grand Quiz')}"><img src="${O3('jo-' + k)}" alt="" decoding="async"><u></u></button>`).join('')}</div></div>`
      + sec('Tes jeux', solo.map(c).join('') + carteJ('arene', 'Ciné-Arène', 'Tes films s’affrontent') + (J.moi && J.avent ? carteJ('avent', 'Calendrier de l’Avent', J.avent.o + ' cases ouvertes sur ' + J.avent.t, J.avent.j ? '' : 'Case du jour') : '') + carteJ('roue', 'Quoi regarder ce soir ?', 'La roue, le duel, le tournoi'))
      + palm + sec('À plusieurs', (J.defis >= 0 ? carteJ('defis', 'Défis entre potes', J.defis ? J.defis + ' à jouer' : 'Lance un défi à un pote', J.defis ? String(J.defis) : '') : '') + mul.map(c).join(''))
      + `<section class="gqc"><h2>Un quiz pour chaque film</h2><label class="gqi">${I.loupe}<input id="gqi" type="search" placeholder="Jurassic Park, Shrek, The 100…" aria-label="Chercher le quiz d’un film ou d’une série" autocomplete="off" spellcheck="false" enterkeyhint="search"></label></section><div id="gqr2"></div><div id="gqs"></div>`;
  }
  /* --- une partie --- */
  const melQ = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const fondQ = b => `<div class="qzf"${b ? ` style="background-image:linear-gradient(#0b0b0fb0,#0b0b0fe8 70%,#0b0b0f),url(${IMG}w1280${b})"` : ''}></div><button class="circ qzx" data-qx aria-label="Fermer">${I.close}</button>`;
  const ouvreQz = () => { clearTimeout(QJ && QJ.to); QJ = null; cacheHover(); FV.forEach(v => v.taire()); qz.hidden = false; qz.scrollTop = 0; return ++qTour; };
  const credQ = t => t.page ? `<p class="qcr">Questions tirées de l’histoire racontée sur <a href="${esc(t.page)}" target="_blank" rel="noopener">Wikipédia</a> (CC BY-SA)</p>` : '';
  /* l'écran d'un quiz : le titre, puis les trois niveaux dès qu'ils sont prêts */
  async function departQ(k) {
    const z = ouvreQz(), a = QM.get(k), x = T.get(k), base = a || { n: x ? x.n : '', b: x ? x.dos : '', l: '' }, m = mQ(recQ(), k, base.n);
    const ecran = (t, h) => { qz.innerHTML = fondQ(t.b) + `<div class="qzc dep"><img class="qob" src="${O3('jo-quiz')}" alt="">${t.l ? `<img class="qlg" src="${IMG}w500${t.l}" alt="${esc(t.n)}">` : `<h1>${esc(t.n)}</h1>`}${h}</div>`; };
    const vite = a && parN(a.q).every(n => n > 3); if (!vite && !QC.has(k)) ecran(base, '<p>Je prépare tes questions…</p><div class="qch"><i></i></div>'); const t = await quizDe(k).catch(() => null); if (z !== qTour || qz.hidden) return;
    const n = t ? parN(t.q) : [0, 0, 0]; if (n.every(c => c < 3)) return ecran(t || base, '<p>Je n’ai trouvé nulle part une histoire assez détaillée pour faire un bon quiz sur ce titre.</p><div class="btns"><button class="btn w" data-qx>Retour</button></div>');
    ecran(t, `<p>${B.etats()[k] === 2 ? 'Choisis ta difficulté' : 'Attention, tu ne l’as pas encore fini : les questions racontent l’histoire'}</p><div class="qnv">${[1, 2, 3].map(i => `<button data-qstart="${k}|${i}"${n[i - 1] < 3 ? ' disabled' : ''}><b>${NIV[i]}</b><small>${n[i - 1] < 3 ? 'Pas assez de questions' : `${Math.min(10, n[i - 1])} questions · ${TPS[i]} s chacune`}</small>${etoH(m[i] ? etoiles(m[i]) : 0)}</button>`).join('')}</div>${credQ(t)}`);
    const b = $('[data-qstart]:not(:disabled)', qz); if (b) b.focus({ preventScroll: true });
  }
  async function joueQ(k, niv) {
    let L, t0 = null; const E = B.etats(), z = ++qTour;
    try { await litQ(); } catch { if (k === '-1' || QM.size === 0) return toast('📶 Le quiz ne charge pas, réessaie'); }
    if (k !== '-1') { t0 = await quizDe(k).catch(() => null); if (z !== qTour) return; if (!t0) return toast('📶 Le quiz ne charge pas, réessaie'); L = melQ(t0.q.filter(q => q[0] === niv)).slice(0, 10).map(q => ({ q, t: t0 })); }
    else { if (z !== qTour) return; let T1 = lesQ.filter(t => vuQ(t, E)); if (T1.length < 3) T1 = lesQ; const deja = new Set(LS.get('quizvu', [])), uni = new Set(), toutes = T1.flatMap(t => t.q.filter(q => q[0] === niv && !uni.has(q[1]) && uni.add(q[1])).map(q => ({ q, t }))), neuves = toutes.filter(x => !deja.has(x.q[1])); L = melQ(neuves).concat(melQ(toutes.filter(x => deja.has(x.q[1])))).slice(0, 10); LS.set('quizvu', [...deja, ...L.map(x => x.q[1])].slice(-400)); }
    if (!L.length) return; ouvreQz(); QJ = { k, t: t0, niv, L: melQ(L), n: 0, ok: [], rate: [], pts: 0 }; poseQ();
  }
  function poseQ() {
    const j = QJ, x = j.L[j.n], [, quest, bon, ...faux] = x.q, img = x.q[7] === 'img'; j.rep = melQ([bon, ...faux.slice(0, 3)]); j.fait = false; j.t0 = Date.now();
    qz.innerHTML = fondQ(x.t.b) + `<div class="qzp">${j.L.map((_, k) => `<i class="${k < j.n ? (j.ok[k] ? 'ok' : 'ko') : k === j.n ? 'la' : ''}"></i>`).join('')}</div><div class="qzc"><span class="qzt">${esc(x.t.n)} · ${NIV[j.niv]}</span><h2>${esc(quest)}</h2><div class="qzr${img ? ' ims' : j.rep.some(r => r.length > 60) ? ' lg' : ''}">${j.rep.map((r, k) => `<button data-qr="${k}"${img ? ` aria-label="Image ${'ABCD'[k]}"` : ''}>${img ? `<img src="${IMG}w780${esc(r)}" alt="" decoding="async">` : ''}<b>${'ABCD'[k]}</b>${img ? '' : `<span>${esc(r)}</span>`}</button>`).join('')}</div><div class="qzh"><i style="animation-duration:${TPS[j.niv]}s"></i></div><div class="qzm" hidden></div></div>`; qz.scrollTop = 0;
    clearTimeout(j.to); j.to = setTimeout(() => reponds(-1), TPS[j.niv] * 1000);
  }
  function reponds(k) {
    const j = QJ; if (!j || j.fait || qz.hidden) return; j.fait = true; clearTimeout(j.to); const x = j.L[j.n], bon = x.q[2], ok = k >= 0 && j.rep[k] === bon; j.ok[j.n] = ok; if (ok) j.pts += Math.round(j.niv * 100 * (1 - .5 * Math.min(1, (Date.now() - j.t0) / (TPS[j.niv] * 1000)))); else j.rate.push(x); B.bip(ok);
    $$('[data-qr]', qz).forEach((b, n) => { b.disabled = true; b.classList.add(j.rep[n] === bon ? 'ok' : n === k ? 'ko' : 'non'); }); const h = $('.qzh', qz); if (h) h.classList.add('fin'); const s = $$('.qzp i', qz)[j.n]; if (s) s.className = ok ? 'ok' : 'ko';
    const m = $('.qzm', qz); m.hidden = false; m.innerHTML = `<div><b>${ok ? 'Bien joué !' : k < 0 ? 'Trop tard !' : 'Raté !'}</b> ${esc(x.q[6] || 'La bonne réponse : ' + bon + '.')}</div><button class="btn w" data-qsuite>${j.n + 1 < j.L.length ? 'Suivant' : 'Mon score'}</button>`; $('[data-qsuite]', qz).focus({ preventScroll: true }); if (m.getBoundingClientRect().bottom > innerHeight) m.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }
  function suiteQ() {
    const j = QJ; if (!j || !j.fait) return; if (++j.n < j.L.length) return poseQ();
    const g = j.k === '-1', b = j.ok.filter(Boolean).length, n = j.L.length, R1 = recQ(), c = g ? 'grand' : j.k, m = R1[c] ||= { ...(!g && R1[j.t.n] || {}) }, v = g ? b : b / n, rec = !(m[j.niv] >= v) && b > 0; if (rec) { m[j.niv] = v; LS.set(cleQ(), R1); } const nom = g ? 'Le Grand Quiz' : j.t.n, xp = B.quizFini(b, j.niv, g ? 'Streamly' : nom), e = etoiles(b / n), plus = j.niv < 3 && (g || parN(j.t.q)[j.niv] > 2);
    qz.innerHTML = fondQ((g ? j.L[0].t : j.t).b) + `<div class="qzc fin"><span class="qzt">${esc(nom)} · ${NIV[j.niv]}</span><div class="qsc">${b}<small> / ${n}</small></div>${etoH(e)}<p>${b === n ? 'Sans faute, tu connais tout par cœur !' : e === 2 ? 'Très fort !' : e === 1 ? 'Pas mal, tu peux faire mieux.' : 'Il est temps de ' + (g ? 'les' : 'le') + ' revoir !'}${rec ? ' <b>Nouveau record.</b>' : ''}</p><p class="qpt">${j.pts} points${xp ? ` · +${xp} XP pour ton Pass` : ''}</p><div class="btns"><button class="btn w" data-qstart="${j.k}|${j.niv}">Rejouer</button>${plus ? `<button class="btn g" data-qstart="${j.k}|${j.niv + 1}">Passer en ${NIV[j.niv + 1].toLowerCase()}</button>` : ''}<button class="btn g" data-qx>Fermer</button></div>${j.rate.length ? `<div class="qrt"><h3>Ce qui t’a échappé</h3>${j.rate.map(x => `<p>${esc(x.q[1])}${x.q[7] === 'img' ? `<img src="${IMG}w500${esc(x.q[2])}" alt="" loading="lazy">` : `<b>${esc(x.q[2])}</b>`}</p>`).join('')}</div>` : ''}${g ? '' : credQ(j.t)}</div>`; qz.scrollTop = 0;
  }
  function fermeQ() { clearTimeout(QJ && QJ.to); QJ = null; qTour++; qz.hidden = true; qz.innerHTML = ''; majQ(); }
  function clicQ(c) { let x; if (c('[data-qx]')) return fermeQ(); if ((x = c('[data-qstart]'))) { const [k, n] = x.dataset.qstart.split('|'); return joueQ(k, +n); } if ((x = c('[data-qr]'))) return reponds(+x.dataset.qr); if (c('[data-qsuite]')) return suiteQ(); }
  document.addEventListener('keydown', e => { if (qz.hidden || !B.visible() || e.ctrlKey || e.metaKey || e.altKey) return; const k = '1234'.indexOf(e.key), a = 'abcd'.indexOf(e.key.toLowerCase()), n = k >= 0 ? k : a; if (n >= 0 && QJ && !QJ.fait && QJ.rep) { e.preventDefault(); reponds(n); } });
  const P = {
    accueil() {
      hero.vide = !B.gouts().length; bandeau(pourToi('')); const h = bandeauVide + msg();
      const vu = B.dernier();
      const bm = `<div id="mois">${leM ? bandeMois(leM) : ''}</div>`, sm = EPOQUE === 'serie';   /* hors Noël, Halloween et juillet, la série du mois passe avant tout le reste */
      return h + univers() + perso() + rangeePotes() + envies() + (sm ? bm : bande(themeSaison())) + rangee('Ma liste', listeImg(), { min: 1, k: 'list' }) + rangee('Vient de sortir en français', nouvelles, { min: 1, k: 'vf', tout: 1 }) + rangee(`Films de ${AN4}`, films4, { min: 1, k: 'an4', tout: 1 }) + topR('Top 10 des séries en France aujourd’hui', 'tv', 'tout', { k: 'top-tv', ...LT }) + (sm ? bande(themeSaison()) : bm) + rangee('Notre sélection pour vous', pourToi('', 5), { t: 'P', k: 'toi' }) + rangee('Films du moment', page('trending/movie/day', {}, 'movie'), { tout: 1, k: 'moment' })
        + rangee('Séries saluées par la critique à regarder sans modération', decouvre('tv', { sort_by: 'vote_average.desc', 'vote_count.gte': 1200 }), { tout: 1 }) + tuiles()
        + bande(themeSem()) + rangee('Pépites d’Asie', melange(decouvre('tv', { with_original_language: 'ko' }), decouvre('movie', { with_original_language: 'ko' }), decouvre('movie', { with_original_language: 'ja' })), { tout: 1 })
        + (vu ? rangee(`Parce que vous avez regardé ${vu.n}`, simSrc(vu.mt, vu.tid)) : '') + topR('Top 10 des films en France aujourd’hui', 'movie', 'tout', { k: 'top-films', ...LT }) + rangeesG('movie', ['37', '99', { horreur: '27', action: '28', rire: '35' }[themeSem()]])
        + rangee('Cinéma français', decouvre('movie', { with_original_language: 'fr' }), { tout: 1 }) + rangee('Les grands classiques', decouvre('movie', { sort_by: 'vote_average.desc', 'vote_count.gte': 2500, 'primary_release_date.lte': '1999-12-31' }), { t: 'P', tout: 1 }) + rangeesG('tv');
    },
    series: () => type('tv'), films: () => type('movie'), jeux: () => pageJeux(),
    animation() {
      bandeau(melange(G('movie', '16'), G('tv', '16')), 4);
      return tete2('Animation') + bandeauVide + rangee('Films d’animation', G('movie', '16'), { tout: 1 }) + rangee('Séries animées', G('tv', '16'), { tout: 1 }) + rangee('Animés japonais', G('tv', '16', { with_original_language: 'ja' }), { tout: 1 }) + rangee('Films japonais animés', G('movie', '16', { with_original_language: 'ja' }), { tout: 1 }) + rangee('Les mieux notés', G('movie', '16', { sort_by: 'vote_average.desc', 'vote_count.gte': 1500 }), { t: 'P' }) + rangee('En famille', G('movie', '16,10751'), { tout: 1 });
    },
    sagas() {
      const z = tour, sec = (n, k, A, E) => A.length ? `<section class="row" data-sgr="${k}"><h2>${esc(n)}${A.length > 6 ? `<span class="ex" data-va="sagasde:${k}">Tout voir (${A.length}) ›</span>` : ''}</h2>${rail(A.slice(0, 24).map(s => carteSg(s, E)).join(''))}</section>` : '';
      lesSagas().then(L => { const v = $('#sgl'), E = B.etats(); if (z !== tour || !v) return; v.innerHTML = sec('Tu les as commencées : ce qu’il te reste à voir', 'cours', mesSg(L, E), E) + GSG.map(([k, n]) => sec(n, k, L.filter(s => s.g === k), E)).join('') + sec('Sagas finies', 'finies', mesSg(L, E, 1), E); anime2(v); })
        .catch(() => { const v = $('#sgl'); if (z === tour && v) v.innerHTML = pasSg; });
      return tete2('Sagas', 'sagas', '<span class="s1">Films, séries et dessins animés, dans l’ordre</span>') + '<div id="sgl"><div class="spin"></div></div>';
    },
    ceremonies: () => pageEv(),
    making: () => tete2('Making of') + `<p class="phs">Clique sur un titre : toutes ses vidéos s’affichent, comme les épisodes d’une série.</p>` + [['Ce que tu as regardé', idsSrc(B.vusL())], ['Les tournages les plus fous', idsSrc(MKF)], ['Dans les coulisses des séries', idsSrc(MKS)], ['Films du moment', page('movie/popular', {}, 'movie')], ['Effets spéciaux et science-fiction', G('movie', '878', { 'vote_count.gte': 1500 })], ['Animation : comment c’est dessiné', G('movie', '16', { 'vote_count.gte': 1500 })], ['Frissons : les secrets des films d’horreur', G('movie', '27', { 'vote_count.gte': 900 })], ['Super-héros', decouvre('movie', { with_keywords: '9715', 'vote_count.gte': 1500 })]].map(([n, s], i) => rangee(n, s, { min: 1, k: 'mk' + i, f: carteMk })).join(''),
    nouveautes: () => tete2('Nouveautés les plus regardées', 'nouveautes') + rangee('Ce que tu attends le plus', mesAttentes, { min: 1, k: 'attentes', t: 'T', f: carteA }) + rangee('Sorties cette semaine', semaine, { min: 1, k: 'semaine', f: carteQ }) + rangee('Bientôt : ça devrait te plaire', attendus, { min: 1, k: 'attendus', f: carteQ }) + rangee('Vient de sortir en français', nouvelles, { min: 1, tout: 1 }) + rangee('Sorties récentes', decouvre('movie', { 'primary_release_date.lte': jour(), 'primary_release_date.gte': new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), 'vote_count.gte': 15 }), { tout: 1 }) + rangee('Nouvelles séries', decouvre('tv', { 'first_air_date.lte': jour(), 'first_air_date.gte': new Date(Date.now() - 150 * 864e5).toISOString().slice(0, 10), 'vote_count.gte': 8 }), { tout: 1 })
      + topR('Top 10 des séries en France aujourd’hui', 'tv', 'tout', LT) + topR('Top 10 des films en France aujourd’hui', 'movie', 'tout', LT) + rangee('Nouveaux épisodes', page('tv/on_the_air', {}, 'tv')) + rangee('Encore au cinéma : bonne version dans un mois environ', fixe(() => sorties().then(() => [...CINE.values()].map(x => titre({ ...x, release_date: '' }, 'movie')).filter(t => t && t.n && t.syn && !nonLatin.test(t.n) && t.dos && auCine(t))))),
    classements: () => tete2('Les tops', 'classements', '<span class="s1">Aujourd’hui en France, sur toutes les plateformes</span>') + `<div class="tpf" role="group" aria-label="Choisir une plateforme">${[['tout', 'Toutes'], ...TOPP].map(([k, n, , l]) => `<button data-tpf="${k}" class="verre${k === 'tout' ? ' on' : ''}" aria-pressed="${k === 'tout'}">${l ? `<img src="${IMG}w92${l}" alt="" decoding="async">` : I.podium}${n}</button>`).join('')}</div><div id="tpv">${vueTop('tout')}</div>`,
    'ma-liste': () => tete2('Ma liste') + grille(listeImg(), 'Ta liste est vide. Appuie sur <b>+</b> sur un film pour le retrouver ici.') + mesTops(),
    'sur-ma-tele': () => tete2('Sur ma télé', 'sur-ma-tele') + `<section class="mtv">
      <article><img src="${O3('a-tele')}" width="360" height="360" alt=""><div><h2>Cet écran, en mode télé</h2><p>Ton PC est branché à la télé avec un câble HDMI ? Tout se pilote avec les flèches, Entrée et Échap, et le titre choisi s’affiche en grand.</p><button class="btn w" data-tele>${I.play} Passer en mode télé</button></div></article>
      <article><img src="${O3('a-cle')}" width="360" height="360" alt=""><div><h2>L’appli, sur ta clé USB</h2><p>Pour une télé ou une petite clé <b>Google TV ou Android TV</b>, celles qui ont le <b>Play Store</b> : Sony, TCL, Xiaomi, Thomson, certaines Philips, Chromecast…</p><ol><li>Branche ta clé ici et copie l’appli dessus.</li><li>Branche-la à la télé et ouvre-la avec un gestionnaire de fichiers (sinon, cherches-en un dans le Play Store de la télé).</li><li>Ouvre <b>Streamly-TV.apk</b>, accepte l’installation : Streamly est avec tes autres applis.</li></ol><button class="btn w" data-apk>${I.usb} Copier l’appli sur ma clé</button></div></article>
      <article><img src="${O3('langues')}" width="360" height="360" alt=""><div><h2>Pas de Play Store ? Samsung, LG, beaucoup de Philips</h2><p>Elles refusent les applis qui viennent d’une clé. Ouvre plutôt le navigateur Internet de la télé, et va sur :</p><b class="adr">${esc((location.host + location.pathname).replace(/\/?(index\.html)?$/, ''))}</b><p>Le mode télé se met tout seul. Si la télé est trop vieille pour ça, il reste le câble HDMI, ou une petite clé Google TV.</p></div></article>
      <article><img src="${O3('fleche')}" width="360" height="360" alt=""><div><h2>Un film, sur ta clé</h2><p>Toutes les télés savent lire un film posé sur une clé. Télécharge-le, puis appuie sur <span class="ptu">${I.usb}</span> sur son image : il se copie sur ta clé.</p><button class="btn g" data-go="hors-ligne">${I.dl} Mes téléchargements</button></div></article></section>`,
    'hors-ligne': () => { const L = B.gardes(); return tete2('Mes téléchargements', 'telechargements') + `<div id="dkb">${barreD()}</div>` + (L.length ? `<div class="grid" data-row="garde">${L.map(carteG).join('')}</div>` : `<p class="empty">Rien pour l’instant. Ouvre un film ou une série, puis appuie sur <b>${I.dl} Télécharger</b>.</p>`); },
    langues: () => { const o = (L, v) => L.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join(''); return `<div class="phead p3d">${im3('langues')}<h1>${mot3('Explorer par langue', 'langues')}</h1><label class="meta">Sélectionne tes préférences <select class="sel" id="lmt">${o([['tv', 'Séries'], ['movie', 'Films']], langue.mt)}</select></label><select class="sel" id="ll" aria-label="Langue">${o(Object.entries(LANGUES), langue.l)}</select><label class="meta">Trier par <select class="sel" id="lt">${o([['popularity.desc', 'Suggestions pour vous'], ['vote_average.desc', 'Les mieux notés'], [langue.mt === 'tv' ? 'first_air_date.desc' : 'primary_release_date.desc', 'Année de sortie']], langue.tri)}</select></label></div>` + grille(decouvre(langue.mt, { with_original_language: langue.l, sort_by: langue.tri, 'vote_count.gte': langue.tri === 'vote_average.desc' ? 200 : 10, [langue.mt === 'tv' ? 'first_air_date.lte' : 'primary_release_date.lte']: jour() })); },
    recherche() {
      if (!q) return hote.dataset.tele ? '<h2 class="gh" style="margin-top:0">Ce que tout le monde regarde</h2>' + grille(page('trending/all/week', {})) : '<p class="empty" style="padding-top:30px">Tape un titre, un genre ou le nom d’une personne.</p>';
      const dit = q, qzq = sansQ(q) !== q.replace(/\s+/g, ' ').trim(); if (qzq && sansQ(q).length < 2) return `<section class="qzs1"><h2>Les quiz</h2><div class="grid" id="qzr"></div></section>` + (litQ().then(L => { const e = $('#qzr'); if (e) e.innerHTML = L.map(carteQz).join(''); }).catch(() => 0), '');
      return cherche1(qzq ? sansQ(q) : q, qzq, dit);
    }
  };
  /* q = ce qui est cherché, sans le mot « quiz » */
  function cherche1(q, qzq, dit) {
    {
      const nq = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), k = nq(q), gm = Object.entries(GF).find(([, n]) => k.length > 2 && nq(n).startsWith(k)), gt = Object.entries(GS).find(([, n]) => k.length > 2 && nq(n).startsWith(k));
      const z = tour, sg = sagasPour(q), kq = simple(q), cachees = sg.then(A => new Set(A.filter(s => s.m.includes(kq)).flatMap(s => s.k)), () => new Set());
      sg.then(A => { const v = $('#sgr'), g = $('.grid[data-r]', vue); if (z !== tour || !v || !A.length) return; v.innerHTML = A.map(blocSg).join(''); anime2(v); if (g && R.has(g.dataset.r)) { R.get(g.dataset.r).vide = ''; const e = $('.empty', g); if (e) e.remove(); } }).catch(() => { });
      const cherche = n => api('search/multi', { query: q, page: n, include_adult: 'false' }).then(async j => { const L = [], gens = []; (j.results || []).forEach(r => { if (r.media_type === 'person') gens.push(r); else L.push(titre(r)); });
        if (n === 1) for (const g of gens.slice(0, 2)) { try { const c = await api(`person/${g.id}/combined_credits`); L.push(...(c.cast || []).concat((c.crew || []).filter(x => x.job === 'Director')).filter(x => (x.vote_count || 0) > 80).sort((a, b) => b.vote_count - a.vote_count).slice(0, 40).map(r => titre(r))); } catch { L.push(...(g.known_for || []).map(r => titre(r))); } }
        if (n === 1) litQ().catch(() => 0).then(() => { const e = $('#qzr'), F = L.filter(t => t && t.n && t.dos && !t.bientot && (qzq || (t.votes || 0) > 60)).slice(0, qzq ? 30 : 12); if (z !== tour || !e || !F.length) return; e.innerHTML = qzq ? `<section class="qzs1"><h2>Les quiz pour « ${esc(q)} »</h2><div class="grid">${F.map(carteQz).join('')}</div></section>` : `<section class="row qzr2"><h2>Les quiz</h2>${rail(F.map(carteQz).join(''))}</section>`; anime2(e); });
        const non = await Promise.race([cachees, attends(2500).then(() => new Set())]);
        return { L: L.filter(t => t && t.n && (t.dos || t.aff) && !non.has(t.id)), fin: n >= (j.total_pages || 1) }; });
      const srcs = [cherche], tg = k.length > 2 && TAGS.find(x => nq(x[0]).startsWith(k)); if (gm) srcs.push(G('movie', gm[0])); if (gt) srcs.push(G('tv', gt[0])); if (tg) srcs.push(tagSrc(tg[0]));
      return `<div class="srel" style="padding-top:24px">Explore aussi : ${['Comédie', 'Action', 'Thriller', 'Horreur', 'Science-fiction', 'Animation'].map(g => `<button data-q="${g}">${p3(slug(g))}${g}</button>`).join('')}</div>${qzq ? '<div id="qzr"></div><div id="sgr"></div>' : '<div id="sgr"></div><div id="qzr"></div>'}` + grille(srcs.length > 1 ? melange(...srcs) : cherche, `Ta recherche de « <b>${esc(dit)}</b> » n’a donné aucun résultat. Essaie d’autres mots, un genre ou un acteur.`);
    }
  }
  function type(mt) {
    const g = genre[mt], tv = mt === 'tv', N = tv ? GS : GF;
    if (g) return tete3(N[g], slug(N[g]), G(mt, g), { p: tv ? 'Séries' : 'Films', plus: menuG(N, g) }) + grille(G(mt, g));
    const haut = tete2(tv ? 'Séries' : 'Films', tv ? 'series' : 'films', menuG(N, 0));
    bandeau(pourToi(mt), 4);
    return haut + bandeauVide + topR(`Top 10 des ${tv ? 'séries' : 'films'} en France aujourd’hui`, mt, 'tout', LT) + rangee('On pense que vous allez adorer…', page(`${mt}/popular`, {}, mt), { tout: 1 }) + (tv ? '' : rangee(`Films de ${AN4}`, films4, { min: 1, k: 'an4', tout: 1 })) + rangee('Ma liste', listeImg(mt), { min: 1 }) + rangee('Les mieux notés', page(`${mt}/top_rated`, {}, mt), { t: 'P', tout: 1 }) + rangeesG(mt);
  }
  function montre(o = {}) {
    if (window.CineLettres) window.CineLettres.note($('#view'), 'n ' + ou);   /* les tailles de lettres de cette page seront prêtes d'avance la prochaine fois */
    tour++; clearInterval(hero.timer); cacheHover(); fermeMenus(); R.clear(); cartes = [];
    const y = hote.scrollTop, k = ou.split(':'); let h;
    if (k[0] === 'tout') { const t = tout; h = t ? tete(t.nom) + grille(t.source) : P.accueil(); }
    else if (SOUS[k[0]]) h = SOUS[k[0]](k[1], k.slice(2).join(':'));
    else if (k[0] === 'plat') { const p = PLATEFORMES.find(x => x[0] == k[1]), f = { with_watch_providers: p[0], watch_region: 'FR', 'vote_count.gte': 5 }; bandeau(decouvre('tv', f), 4); h = `<div class="phead p3d">${ret}<h1>${logoPf(p)}</h1></div>` + bandeauVide + (q => q ? topR('Top 10 des séries aujourd’hui', 'tv', q[0], LT) + topR('Top 10 des films aujourd’hui', 'movie', q[0], LT) : '')(TOPP.find(x => x[4] === p[0])) + rangee('Séries populaires', decouvre('tv', f), { tout: 1 }) + rangee('Films populaires', decouvre('movie', f), { tout: 1 }) + [['Action', 28, 10759], ['Comédies', 35, 35], ['Policiers', 80, 80], ['Science-fiction', 878, 10765], ['Animation', 16, 16], ['Drames', 18, 18]].map(([n, a, b]) => rangee(n, melange(G('movie', a, f), G('tv', b, f)), { tout: 1 })).join(''); }
    else h = (P[ou] || P.accueil)();
    vue.innerHTML = `<div class="page${ou === 'jeux' ? ' nu' : ''}">${h}</div>`; anime(vue); allume(); hote.scrollTop = o.garde ? y : 0; if (ou === 'accueil') { images(D.encours); poseMois(); }
    if (k[0] === 'univ') fondVideo($('#uh'), (UNIVERS.find(x => x.id === k[1]) || { v: [] }).v, { boucle: 1, sous: 1 });
  }
  /* la goutte de verre sous l'onglet ouvert glisse de l'un à l'autre. Les places sont mesurées une fois (puis si la fenêtre ou la police change), jamais pendant qu'une page se construit */
  const barre = $('#tabs'), gt = $('.goutte'), plus = $('#plus'); let places = null, la = null, rT = 0;
  const mesure = () => { const M = new Map(); $$('#tabs>a,#plus').forEach(a => { if (a.offsetWidth) M.set(a.dataset.go || 'plus', [a.offsetLeft, a.offsetWidth]); }); places = M.size ? M : null; };
  function allume() {
    $$('#tabs>a,#nav2>a').forEach(a => { const o = a.dataset.go === ou; a.classList.toggle('on', o); if (o) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!places) mesure(); const dansPlus = PLUS.some(x => x[0] === ou) || (SERRE.some(x => x[0] === ou) && !(places && places.has(ou))), p = places && places.get(dansPlus ? 'plus' : ou);
    plus.classList.toggle('on', dansPlus); barre.classList.toggle('cherche', ou === 'recherche' || S.activeElement === qi); gt.classList.toggle('la', !!p); if (!p) { la = null; return; } if (la && la[0] === p[0] && la[1] === p[1]) return;
    gt.style.width = p[1] + 'px'; gt.style.transform = `translateX(${p[0]}px)`;
    if (la && gt.animate) gt.animate([{ transform: `translateX(${la[0]}px) scaleX(${la[1] / p[1]})` }, { transform: `translateX(${p[0]}px)` }], { duration: 430, easing: 'cubic-bezier(.3,1.25,.45,1)' }); la = p;
  }
  const remesure = () => { clearTimeout(rT); rT = setTimeout(() => { places = la = null; allume(); }, 150); }; addEventListener('resize', remesure); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', remesure);
  let tout = null; const fonds = new Map();
  function images(L) {
    L.slice(0, 16).forEach(c => { if (c.dos || !c.tmdb) return; const k = (c.type === 'series' ? 'tv/' : 'movie/') + c.tmdb, pose = u => { if (!u) return; c.dos = u; const n = cartes.indexOf(c), e = n >= 0 && $(`.nf22-card[data-c="${n}"]`); if (!e) return; const i = $('img', e); if (i) i.src = u; else e.insertAdjacentHTML('afterbegin', im(u)); };
      if (fonds.has(k)) return pose(fonds.get(k)); api(k).then(d => { fonds.set(k, d.backdrop_path ? IMG + 'w780' + d.backdrop_path : ''); pose(fonds.get(k)); }).catch(() => { }); });
  }
  /* le chemin parcouru : Retour ramène à la page d'avant, au même endroit, avec la fiche qui était ouverte */
  let pile = [];
  const retiens = () => { pile.push({ ou, q, tout, g: { ...genre }, y: hote.scrollTop, f: !modal.hidden && mT ? mT.id : '' }); if (pile.length > 30) pile.shift(); };
  function va(k, muet, dos) {
    dosR = !!dos;
    if (k === 'mestops') { if (window.CineTops) window.CineTops.ouvre(); return; }   /* 🏆 par-dessus Streamly : classer, ou soirée en direct */
    if (k === 'accueil') pile = []; else if (!muet) retiens();
    if (!modal.hidden) ferme(); if (k !== 'recherche') { avant = k; if (qi.value) { qi.value = ''; q = ''; } } ou = k; montre();
  }
  let dosR = false;
  function revient() { dosR = true; const p = pile.pop(); if (!modal.hidden) ferme(); if (!p) return va('accueil', 0, 1); ({ ou, q, tout } = p); Object.assign(genre, p.g); qi.value = ou === 'recherche' ? q : ''; if (ou !== 'recherche') avant = ou; montre(); hote.scrollTop = p.y; if (p.f) ouvre(p.f); }

  const lien = (k, n) => `<button class="ln" data-va="${esc(k)}">${esc(n)}</button>`;
  const dVF = t => { const v = t.bientot ? -1 : vfC(t); return v === 1 ? `<span class="vf">${t.vo === 'fr' ? 'Français' : 'VF'}</span>` : v === 0 ? (VF[t.id] || [])[3] ? '<span class="vf st" title="Pas de version française, mais des sous-titres français">Sous-titré (pas de VF)</span>' : '<span class="vf non">Pas de version française</span>' : v === 2 || auCine(t) ? '<span class="vf non">Encore au cinéma</span>' : ''; };
  /* ---------- aperçu au survol ---------- */
  let hT = 0, hC = null, sX = null, sY = 0;
  function montreHover(c, t, k) {
    if (!t || !c.isConnected || !modal.hidden || !B.visible()) return;
    const r = c.getBoundingClientRect(); if (sX != null && (sX < r.left || sX > r.right || sY < r.top || sY > r.bottom)) return;   /* la page a bougé pendant l'attente : la souris n'est plus dessus */
    const w = Math.max(310, Math.min(r.width * 1.5, 420)), L = hote.clientWidth, x = Math.max(8, Math.min(L - w - 10, r.left + r.width / 2 - w / 2)), hi = w * 9 / 16, y = Math.max(72, Math.min(innerHeight - hi - (k ? 235 : 205), r.top + r.height / 2 - hi / 2));
    const vuF = !k && !t.bientot && !!B.fini && B.fini(t), mot = k ? 'Reprendre' : vuF ? 'Revoir' : 'Lecture', n = c.dataset.c, rep = k && !k.fiche, lire = rep ? `data-rep="${n}"` : `data-play="${t.id}"`;
    const corps = () => `<div class="im" ${rep ? lire : `data-info="${t.id}"`}>${im(t.dos || !k ? visu(t) : k.dos || k.poster)}<span class="lb">${esc(t.n)}</span>${k && k.pc || vuF ? `<span class="pg"><i style="width:${vuF ? 100 : k.pc}%"></i></span>` : ''}</div><div class="bx">${k && k.sub || vuF ? `<div class="rst">${vuF ? '✓ Vu en entier' : esc(k.sub)}</div>` : ''}<div class="btns"><button class="circ pl" ${lire} title="${mot}" aria-label="${mot}">${I.play}</button>${k ? croix(k, n, 'circ') : btnListe(t)}${btnNote(t)}${t.bientot || t.mt === 'tv' ? '' : btnDl(t, 'circ')}<button class="circ dn" data-info="${t.id}" title="${t.mt === 'tv' ? 'Épisodes et infos' : 'Plus d’infos'}" aria-label="Plus d’infos">${I.chev}</button></div><div class="meta">${dVF(t)}${t.age ? `<span class="age">${esc(t.age)}</span>` : ''}<span>${typeL(t)}</span><span>${esc(t.y || '')}</span><span>${esc(longueur(t))}</span>${t.q ? `<span class="hd">${esc(t.q)}</span>` : ''}</div><div class="tags">${t.gi.filter(g => NG[g]).slice(0, 3).map(g => `<span>${lien('genre:' + g, NG[g])}</span>`).join('')}</div></div>`;
    hov.style.cssText = `left:${x}px;top:${y}px;width:${w}px;transform-origin:${r.left + r.width / 2 - x}px ${hi / 2}px`; hov.innerHTML = corps(); hC = c; requestAnimationFrame(() => hov.classList.add('on'));
    details(t).then(() => { if (hC === c && !$('.rp:not([hidden])', hov)) hov.innerHTML = corps(); }).catch(() => { });
  }
  /* la neige se repose quand on ne touche à rien pendant une minute, et pendant une fiche (feuille de style) */
  const neige = $('#neige'); if (neige) {
    let vuN = Date.now(), dort = 0; const la = () => { vuN = Date.now(); if (dort) { dort = 0; $('#app').classList.remove('dort'); neige.hidden = false; requestAnimationFrame(() => neige.classList.remove('dort')); } };
    ['pointermove', 'pointerdown', 'wheel', 'keydown'].forEach(e => hote.addEventListener(e, la, { passive: true }));
    setInterval(() => { if (!dort && Date.now() - vuN > 6e4) { dort = 1; neige.classList.add('dort'); $('#app').classList.add('dort'); setTimeout(() => { if (dort) neige.hidden = true; }, 1300); } }, 1e4);
  }
  function cacheHover() { stopH(); hov.classList.remove('on'); hC = null; }
  const stopH = () => { clearTimeout(hT); hT = 0; };
  S.addEventListener('mouseover', e => {
    if (!fin.matches) return; if (hov.contains(e.target)) return stopH(); const c = e.target.closest('.card[data-id]:not(.port),.card[data-c]');
    if (!c) { stopH(); if (hC) cacheHover(); return; } if (c === hC) return; stopH(); if (hC) cacheHover(); if (e.target.closest('[data-ote],[data-cinf]')) return;   /* sur la croix ou le « i » : rien ne vient se mettre devant */
    const moi_ = hT = setTimeout(async () => { const k = cartes[c.dataset.c], t = k ? await titreK(k) : T.get(c.dataset.id); if (!t || hT !== moi_) return; prepare(t); hT = setTimeout(() => montreHover(c, t, k), 350); }, 150);
  });
  hov.addEventListener('mouseleave', cacheHover); hote.addEventListener('mouseleave', cacheHover);
  /* l'aperçu ne survit jamais à la souris : dès qu'elle n'est plus dessus (ni sur l'affiche), il se referme */
  hote.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; sX = e.clientX; sY = e.clientY; if (hC && !e.composedPath().some(n => n === hov || n === hC)) cacheHover(); }, { passive: true });
  /* 23/12/2026 : la barre s'en va quand on descend, revient dès qu'on remonte un peu, repart si on redescend ou si on ne bouge plus (pas à la télé : la télécommande passe par elle) */
  const navB = $('#nav'); let navY = 0, navC = 0, navT = 0, navR = 0;
  const navPris = () => navB.matches(':hover') && fin.matches || !!navB.querySelector(':focus-visible,input:focus') || ['#nav2', '#bellmenu', '#memenu'].some(m => !$(m).hidden);
  const navVa = v => { clearTimeout(navT); navB.classList.toggle('bulle', hote.dataset.tele === undefined && hote.scrollTop >= 60); if (v || hote.dataset.tele !== undefined || hote.scrollTop < 60 || navPris()) { navB.classList.remove('partie'); if (hote.scrollTop >= 60) navT = setTimeout(navVa, 2400, 0); } else navB.classList.add('partie'); };
  const navSuit = () => { navR = 0; const y = hote.scrollTop, d = y - navY; navY = y; navB.classList.toggle('solid', y > 10); if (y < 60) { navC = 0; navB.classList.remove('bulle'); if (navB.classList.contains('partie')) navVa(1); clearTimeout(navT); return; } if (!d) return; if (navC > 0 !== d > 0) navC = 0; navC += d; if (navC < -12) navVa(1); else if (navC > 6 && !navB.classList.contains('partie')) navVa(0); };
  hote.addEventListener('scroll', () => { if (hC || hT) cacheHover(); if (!navR) navR = requestAnimationFrame(navSuit); }, { passive: true });
  S.addEventListener('pointermove', e => { if (e.clientY < 10 && e.pointerType === 'mouse' && navB.classList.contains('partie')) navVa(1); }, { passive: true }); navB.addEventListener('focusin', () => navVa(1));

  /* les pouces s'ouvrent au survol, comme sur Netflix */
  S.addEventListener('mouseover', e => { if (!fin.matches) return; const r = e.target.closest('.rate'); $$('.rp:not([hidden])').forEach(p => { if (!r || !r.contains(p)) p.hidden = true; }); if (r) { $('.rp', r).hidden = false; [1, 2, 3].forEach(prepG); } });

  /* ---------- 23/12/2026 : des fiches complètes ---------- */
  const O3 = n => new URL('3d/' + n + '.webp', new URL('.', import.meta.url)).href;   /* fabriqués avec Blender (blender/fabrique.py) */
  const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* les textes cherchés ailleurs puis traduits restent sur l'appareil (réserve du navigateur, à part du compte) */
  const TX = { u: k => location.origin + '/_textes/' + encodeURIComponent(k), async get(k) { try { const r = await (await caches.open('nocta-textes')).match(TX.u(k)); return r ? await r.json() : null; } catch { return null; } }, async set(k, v) { try { await (await caches.open('nocta-textes')).put(TX.u(k), new Response(JSON.stringify(v))); } catch { } } };
  const jget = (u, ms = 12e3) => fetch(u, limite(ms)).then(r => r.ok ? r.json() : null).catch(() => null);
  const autreL = s => nonLatin.test(s || ''), vagueE = n => !n || /^([ée]pisodes?|ep\.?|folge|cap[ií]tulo|#)?\s*\d*$/i.test(String(n).trim()) || /^第?\s*[\d０-９]+\s*[話回集화]?$/.test(String(n).trim()), vagueS = n => !n || /^(saisons?|seasons?|parties?|part|s[ée]ries?|volumes?|staffel)?\s*\d*$/i.test(String(n).trim());
  /* plusieurs textes traduits d'un coup, par le service dont se servent déjà les actus ; un texte raté revient vide */
  async function trad(L, vo) {
    const de = s => /[぀-ヿ]/.test(s) ? 'ja' : /[가-힯]/.test(s) ? 'ko' : /[㐀-鿿]/.test(s) ? vo === 'ja' ? 'ja' : 'zh-CN' : 'auto';
    const g = (q, l) => jget(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${l}&tl=fr&dt=t&q=` + encodeURIComponent(q), 9e3).then(j => j && j[0] ? j[0].map(x => x[0]).join('') : ''), out = L.map(() => ''), lots = []; let c = null, mm = 14;
    L.forEach((x, i) => { if (!x) return; const n = encodeURIComponent(x).length + 3, l = de(x); c = lots.find(o => o.l === l && o.n + n < 5600); if (!c) lots.push(c = { l, n: 0, i: [] }); c.n += n; c.i.push(i); });
    for (const lot of lots) {
      const un = i => L[i].replace(/\s*[\r\n]+\s*/g, ' ').trim(); let P = (await g(lot.i.map(un).join('\n'), lot.l)).split('\n');
      if (P.length !== lot.i.length) { const vide = P.length === 1 && !P[0]; P = []; if (!vide) for (const i of lot.i) P.push(await g(un(i), lot.l)); }
      for (let k = 0; k < lot.i.length; k++) { const s = un(lot.i[k]); let r = (P[k] || '').trim(); if (!r && s.length < 480 && mm-- > 0) { const j = await jget(`https://api.mymemory.translated.net/get?langpair=${lot.l === 'auto' ? 'en' : lot.l}|fr&q=${encodeURIComponent(s)}`), x = j && j.responseData && j.responseData.translatedText || ''; r = /MYMEMORY|INVALID|LIMIT/i.test(x) ? '' : x; } out[lot.i[k]] = autreL(r) ? '' : r; }
    }
    return out;
  }
  /* un long texte se déroule avec « plus » */
  const plusT = (s, n = 190) => { s = String(s || '').trim(); if (s.length <= n + 45) return esc(s); return `<span class="ct">${esc(s.slice(0, n).replace(/[\s,;:.]+\S*$/, ''))}… <button class="plus" data-plus>plus</button></span><span class="tt" hidden>${esc(s)} <button class="plus" data-plus>moins</button></span>`; };
  /* TVmaze connaît souvent ce que TMDB n'a pas encore */
  const maze = t => t.maze ||= t.tt ? jget('https://api.tvmaze.com/lookup/shows?imdb=' + t.tt).then(m => m && m.id ? { id: m.id, sais: () => t.mzS ||= jget(`https://api.tvmaze.com/shows/${m.id}/seasons`).then(L => L || []) } : null) : Promise.resolve(null);
  /* titres et résumés d'épisodes : TMDB en français, sinon en anglais, TVmaze, la langue d'origine, Cinemeta ; ce qui n'est pas en français est traduit, puis gardé */
  async function textesEp(t, s, E) {
    const J = jour(), sorti = e => !(e.air_date > J), veut = E.filter(e => sorti(e) && !e.overview || vagueE(e.name)); if (!veut.length) return {};
    const k = `ep|${t.id}|${s}`, G = await TX.get(k) || { e: {} }, R = G.e, N = {}, a = n => R[n] || [], b = n => N[n] || [];
    const reste = () => veut.filter(e => { const n = e.episode_number; return sorti(e) && !e.overview && !a(n)[1] && !b(n)[1] || vagueE(e.name) && !a(n)[0] && !b(n)[0]; });
    if (!reste().length || Date.now() - (G.at || 0) < (E.some(e => e.air_date > ilYa(20)) ? 8 : 480) * 36e5) return R;
    const met = (n, x, y) => { const v = N[n] ||= ['', '']; if (x && !vagueE(x) && !v[0]) v[0] = String(x).trim(); if (y && !v[1]) v[1] = String(y).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 900); };
    const tmdb = async l => { const j = await api(`tv/${t.tid}/season/${s}`, { language: l }).catch(() => null); (j && j.episodes || []).forEach(e => met(e.episode_number, e.name, e.overview)); };
    await tmdb('en-US');
    if (reste().length) { const m = await maze(t), x = m && (await m.sais()).find(y => y.number === s), P = x && await jget(`https://api.tvmaze.com/seasons/${x.id}/episodes`); (P || []).forEach(e => met(e.number, e.name, e.summary)); }
    if (reste().length && t.vo && !/^(fr|en)$/.test(t.vo)) await tmdb(t.vo);
    if (reste().length && t.tt) { const c = await jget(`https://v3-cinemeta.strem.io/meta/series/${t.tt}.json`); ((c && c.meta || {}).videos || []).filter(v => v.season === s).forEach(v => met(v.episode || v.number, v.name || v.title, v.overview || v.description)); }
    const L = []; for (const e of veut) { const n = e.episode_number, v = b(n); if (vagueE(e.name) && !a(n)[0] && v[0]) L.push([n, 0, v[0]]); if (!e.overview && !a(n)[1] && v[1]) L.push([n, 1, v[1]]); }
    const F = L.length ? await trad(L.map(x => x[2]), t.vo) : [], M = JSON.parse(JSON.stringify(R)); L.forEach(([n, i, o], j) => { if (F[j]) (R[n] ||= ['', ''])[i] = F[j]; const f = F[j] || (autreL(o) ? '' : o); if (f) (M[n] ||= ['', ''])[i] = f; });
    G.at = Date.now(); TX.set(k, G); return M;
  }
  /* chez Kamen Rider & co, chaque saison est une série à part entière : son vrai nom, en anglais puis sur TVmaze */
  async function nomsSais(t) {
    if (t.nsv || t.mt !== 'tv' || !t.liste.some(x => vagueS(x.name)) || t.liste.every(x => vagueS(x.name)) && /^(fr|en|es|de|it|pt)$/.test(t.vo)) return false; t.nsv = 1;
    let G = await TX.get('sais|' + t.id); if (!G || Date.now() - G.at > 6048e5) {
      const N = {}, d = await api('tv/' + t.tid, { language: 'en-US' }).catch(() => null); ((d || {}).seasons || []).forEach(x => { if (!vagueS(x.name)) N[x.season_number] = x.name; });
      if (Object.keys(N).length && t.liste.some(x => vagueS(x.name) && !N[x.season_number])) { const m = await maze(t); (m ? await m.sais() : []).forEach(x => { if (x.name && !vagueS(x.name)) N[x.number] ||= x.name; }); }
      G = { at: Date.now(), n: N }; if (d) TX.set('sais|' + t.id, G); }
    let c = false; t.liste.forEach(x => { const n = G.n[x.season_number]; if (n && vagueS(x.name)) { x.name = n; c = true; } }); return c;
  }
  const serieS = (t, x) => { const n = x && !vagueS(x.name) ? x.name : ''; return !n ? t.n : n.toLowerCase().includes(t.n.toLowerCase()) ? n : t.n + ' ' + n; };
  /* les acteurs : ceux de la saison si chaque saison est une autre série, ou si la fiche n'en donne pas ; sinon TVmaze. Les noms écrits en japonais passent dans notre alphabet */
  const quiC = p => ({ id: p.id, n: p.name, p: p.profile_path || '', r: p.character || ((p.roles || [])[0] || {}).character || '' });
  async function alphabet(L) {
    const A = L.slice(0, 14).filter(c => autreL(c.n)); if (!A.length) return L; const G = await TX.get('noms') || {}, M = [];
    await Promise.all(A.map(async c => { if (G[c.n]) return; const p = c.id ? await api('person/' + c.id).catch(() => null) : null, l = p && (p.also_known_as || []).find(n => !autreL(n) && /[a-z]{2}/i.test(n)); if (l) G[c.n] = l; else M.push(c.n); }));
    if (M.length) (await trad(M, 'ja')).forEach((x, i) => { if (x && !autreL(x)) G[M[i]] = x.split(/\s+/).map(y => y.charAt(0).toUpperCase() + y.slice(1)).join(' '); });
    A.forEach(c => { if (G[c.n]) c.n = G[c.n]; }); const K = Object.keys(G); K.slice(0, Math.max(0, K.length - 600)).forEach(k => delete G[k]); TX.set('noms', G); return L;
  }
  async function acteursDe(t, s) {
    const C = t.cS ||= {}; if (C[s]) return C[s]; const autres = t.mt === 'tv' && t.liste.some(x => !vagueS(x.name)); if (t.mt !== 'tv' || t.cast.length > 4 && !autres) return C[s] = { L: await alphabet(t.cast) };
    const J = jour(), V = [s, ...[...t.liste].reverse().filter(x => !(x.air_date > J)).map(x => x.season_number)].filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 5);
    for (const n of V) { const c = await api(`tv/${t.tid}/season/${n}/aggregate_credits`).catch(() => null), L = (c && c.cast || []).slice(0, 18).map(quiC); if (L.length > 3) return C[s] = { L: await alphabet(L), s: n }; if (t.cast.length > 4) break; }
    if (t.cast.length > 3) return C[s] = { L: await alphabet(t.cast) };
    const m = await maze(t), L = m && await jget(`https://api.tvmaze.com/shows/${m.id}/cast`); return C[s] = { L: (L || []).slice(0, 18).map(x => ({ id: 0, n: x.person.name, u: (x.person.image || {}).medium || '', r: (x.character || {}).name || '' })) };
  }
  const roleF = r => String(autreL(r) ? '' : r || '').replace(/\(voice\)/gi, '(voix)').replace(/^(self|himself|herself|themselves)\b.*$/i, 'Dans son propre rôle').replace(/\(uncredited\)/gi, '').trim();
  function distrib(t, s) {
    acteursDe(t, s).then(({ L, s: n }) => { const e = $('#dist'); if (mT !== t || !e || t.mt === 'tv' && mS !== s || !L.length) return; const x = n && t.liste.find(y => y.season_number === n), k = L.map(c => c.n).join(); if (e.dataset.k === k) return; e.dataset.k = k;
      e.innerHTML = `<h3>Distribution${x && !vagueS(x.name) ? `<small>${esc(serieS(t, x))}</small>` : ''}</h3><div class="dis">${L.slice(0, 14).map(c => `<button data-va="pers:${c.id}:${esc(c.n)}"><span class="tet">${c.p || c.u ? im(c.p ? IMG + 'w185' + c.p : c.u, c.n) : `<b>${esc(c.n.split(/\s+/).map(y => y[0]).slice(0, 2).join(''))}</b>`}</span><b>${esc(c.n)}</b>${roleF(c.r) ? `<small>${esc(roleF(c.r))}</small>` : ''}</button>`).join('')}</div>`; e.hidden = false; }).catch(() => { });
  }
  /* en fond de la fiche : la bande-annonce de la dernière saison (demandé le 23/12/2026), en français si elle existe */
  const baSaison = t => t.bas ||= (async () => {
    if (t.mt !== 'tv' || t.liste.length < 2) return []; const lim = new Date(Date.now() + 9e9).toISOString().slice(0, 10);
    for (const x of t.liste.filter(x => x.air_date && x.air_date <= lim).reverse().slice(0, 4)) {
      const j = await api(`tv/${t.tid}/season/${x.season_number}/videos`, { include_video_language: [...new Set(['fr', 'en', t.vo || 'en', 'null'])].join() }).catch(() => null), V = triBA((j && j.results || []).filter(v => v.site === 'YouTube' && /^(Trailer|Teaser)$/.test(v.type)));
      const d = new Date(Date.parse(x.air_date) - 2e10).toISOString(), fr = v => v.iso_639_1 === 'fr', F = t.videos.filter(v => fr(v) && /^(Trailer|Teaser)$/.test(v.type) && String(v.published_at || '') > d);
      if (V.length || F.length) return [...V.filter(fr), ...F, ...V.filter(v => !fr(v))];
    } return []; })();
  /* le logo du film posé dans l'image : épaisseur, lumière prise dans la photo, ombre portée. Calculé une fois, puis ce n'est plus qu'une petite image */
  const INC = new Map(), toileC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: w < 60 })]; };
  async function logoRelief(t) {
    const k = t.logo + t.dos; if (INC.has(k)) return INC.get(k); const ch = u => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = u; return i.decode().then(() => i); };
    const [l, f, noir] = await Promise.all([ch(IMG + 'w500' + t.logo), t.dos ? ch(IMG + 'w300' + t.dos).catch(() => null) : null, mesureLogo(t.logo)]), W = l.naturalWidth, H = l.naturalHeight; let amb = [26, 24, 32], clair = [255, 240, 224];
    if (f) { const [, x] = toileC(48, 27); x.drawImage(f, 0, 0, 48, 27); const d = x.getImageData(0, 0, 48, 27).data, s = [0, 0, 0], P = []; let n = 0; for (let y = 0; y < 27; y++) for (let z = 0; z < 48; z++) { const i = (y * 48 + z) * 4, c = [d[i], d[i + 1], d[i + 2]]; if (y > 11 && z < 27) { s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++; } P.push(c); }
      amb = s.map(v => v / n); P.sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2])); const q = P.slice(0, 60), m = [0, 1, 2].map(i => q.reduce((v, c) => v + c[i], 0) / q.length), g = 255 / Math.max(90, ...m); clair = m.map(v => Math.min(255, v * g * .8 + 51)); }
    const T3 = v => v.map(x => Math.round(Math.max(0, Math.min(255, x)))).join(), e = Math.max(3, Math.round(H * .045)), m = Math.round(Math.min(W, H) * .16) + 10, teinte = c => { const [a, x] = toileC(W, H); x.drawImage(l, 0, 0, W, H); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, W, H); return a; };
    const [c, x] = toileC(W + 2 * m, H + 2 * m + e), bas = teinte(`rgb(${T3(amb.map(v => v * .22 + 4))})`), mi = teinte(`rgb(${T3(amb.map(v => v * .55 + 14))})`);
    x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = m * .95; x.shadowOffsetY = m * .3; x.drawImage(bas, m, m + e); x.shadowColor = 'transparent';
    for (let i = e; i > 0; i--) x.drawImage(i > e * .45 ? bas : mi, m, m + i); x.globalAlpha = .75; x.drawImage(teinte(`rgb(${T3(clair)})`), m - 1, m - 1.2); x.globalAlpha = 1;
    const [F, y] = toileC(W, H); y.drawImage(noir ? teinte('#f6f6f6') : l, 0, 0, W, H); y.globalCompositeOperation = 'source-atop'; y.fillStyle = `rgba(${T3(amb.map(v => v * 1.25))},.17)`; y.fillRect(0, 0, W, H);
    let g = y.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, `rgba(${T3(clair)},.4)`); g.addColorStop(.5, `rgba(${T3(clair)},0)`); y.fillStyle = g; y.fillRect(0, 0, W, H); g = y.createLinearGradient(0, H * .45, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.36)'); y.fillStyle = g; y.fillRect(0, 0, W, H); x.drawImage(F, m, m);
    const o = { c, W, H, m, e }; INC.set(k, o); if (INC.size > 24) INC.delete(INC.keys().next().value); return o;
  }
  function poseLogo(t, boite) {
    const w = boite && $('.lgw', boite); if (!w || w.dataset.p || !t.logo) return; w.dataset.p = 1;
    logoRelief(t).then(({ c, W, H, m, e }) => { if (!w.isConnected) return; const [k, x] = toileC(c.width, c.height); k.className = 'lgi'; k.style.cssText = `left:${-m / W * 100}%;top:${-m / H * 100}%;width:${c.width / W * 100}%;height:${c.height / H * 100}%`; x.drawImage(c, 0, 0); w.append(k); w.classList.add('inc'); if (calme()) return;
      /* un éclat passe une fois dessus */
      const t0 = performance.now() + 250, pas = n => { if (!k.isConnected) return; const p = (n - t0) / 1050; if (p < 0) return requestAnimationFrame(pas); x.globalCompositeOperation = 'copy'; x.drawImage(c, 0, 0); if (p >= 1) return; x.globalCompositeOperation = 'source-atop'; const X = -c.width * .3 + p * c.width * 1.6, L = c.width * .13, g = x.createLinearGradient(X - L, 0, X + L, c.height * .35); g.addColorStop(0, '#fff0'); g.addColorStop(.5, '#ffffffb8'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); requestAnimationFrame(pas); }; requestAnimationFrame(pas); }).catch(() => { });
  }
  /* un objet 3D jaillit du bouton (20 images faites avec Blender) */
  const tient = {}; const prep3 = (...L) => L.forEach(n => tient[n] ||= (() => { const i = new Image(); i.src = O3(n + '-anim'); return i.decode().catch(() => { }).then(() => i); })());
  function jaillit(b, n, coul = '#fff', oui = 1) {
    if (!b || !oui || calme()) return; const r = b.getBoundingClientRect(); prep3(n); Promise.race([tient[n], attends(700)]).then(() => { const d = document.createElement('div'); d.className = 'jai'; d.style.cssText = `left:${Math.round(Math.max(70, Math.min(innerWidth - 70, r.left + r.width / 2)))}px;top:${Math.round(Math.max(140, r.top))}px;--c:${coul}`;
      d.innerHTML = `<b style="background-image:url(${O3(n + '-anim')})"></b>` + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.28 + Math.random() * .4, l = 52 + Math.random() * 34; return `<i style="--x:${Math.round(Math.cos(a) * l)}px;--y:${Math.round(Math.sin(a) * l)}px;animation-delay:${180 + (i % 3) * 40}ms"></i>`; }).join(''); S.append(d); setTimeout(() => d.remove(), 1600); });
  }
  /* 23/12/2026 : ta note en grand : le pouce saute au milieu de l'écran, claque, et repart se ranger dans son bouton. Note enlevée : il tombe */
  const gros = {}, prepG = v => gros[v] ||= (() => { const i = new Image(); i.src = O3('pouce' + v + '-gros'); return i.decode().catch(() => { }).then(() => i); })();
  function grandPouce(b, v, oui) {
    if (calme()) return; $$('.gpo').forEach(x => x.remove()); const r = b && b.getBoundingClientRect(), c = v === 1 ? '#ff3b46' : v === 3 ? '#ffd23f' : '#46d369', u = O3('pouce' + v + '-gros');
    Promise.race([prepG(v), attends(600)]).then(() => { const d = document.createElement('div'), cx = innerWidth / 2, cy = innerHeight / 2; d.className = 'gpo' + (oui ? ' v' + v : ' non'); d.style.cssText = `--c:${c};--dx:${Math.round(r && r.width ? r.left + r.width / 2 - cx : 0)}px;--dy:${Math.round(r && r.width ? r.top + r.height / 2 - cy : innerHeight * .4)}px`;
      d.innerHTML = (oui ? '<s></s><s></s>' + Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283 + Math.random() * .3, l = 190 + Math.random() * 170; return `<i style="--x:${Math.round(Math.cos(a) * l)}px;--y:${Math.round(Math.sin(a) * l)}px;--r:${Math.round(Math.random() * 540)}deg;--k:${(.6 + Math.random()).toFixed(2)}"></i>`; }).join('') : '') + `<img src="${u}" alt="" width="620" height="620">`;
      S.append(d); setTimeout(() => d.remove(), oui ? 1750 : 900); });
  }
  /* les images suivent la souris, comme les affiches de la Collection : une seule à la fois, que du déplacement */
  let inc = null, incR = null, incF = 0; const PENCHE = '.gj .im,.sc .im,.eps li[data-ep] .th,.trl .im,.ut,.tile,.act .pho,.dis .tet'; const droit = () => { if (inc) { inc.style.transform = ''; inc = incR = null; } };
  S.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !fin.matches) return; const c = e.target.closest ? e.target.closest(PENCHE) : null; if (c !== inc) { droit(); if (c) { inc = c; incR = c.getBoundingClientRect(); } }
    const h = !modal.hidden && e.target.closest && e.target.closest('.mh'), g = modal.hidden && e.target.closest && e.target.closest('.h3d,.b3'); if (!c && !h && !g || incF) return; const X = e.clientX, Y = e.clientY;
    incF = requestAnimationFrame(() => { incF = 0; if (g && g.isConnected && !calme()) { const x = X / innerWidth - .5, y = Y / innerHeight - .5; $$('.so,.sat', g).forEach((o, i) => { const f = [26, -16, 20, -12][i] || 14; o.style.transform = `translate3d(${(x * f).toFixed(1)}px,${(y * f * .7).toFixed(1)}px,0) perspective(700px) rotateY(${(x * 22).toFixed(1)}deg) rotateX(${(-y * 14).toFixed(1)}deg)`; }); } if (inc && incR) inc.style.transform = `perspective(640px) rotateY(${(((X - incR.left) / incR.width - .5) * 14).toFixed(1)}deg) rotateX(${((.5 - (Y - incR.top) / incR.height) * 14).toFixed(1)}deg) scale(1.05)`;
      if (h && h.isConnected) { const x = X / innerWidth - .5, y = Y / innerHeight - .5, i = h.firstElementChild, l = $('.lgw', h); if (i && i.tagName === 'IMG') i.style.transform = `scale(1.045) translate3d(${(-x * 16).toFixed(1)}px,${(-y * 9).toFixed(1)}px,0)`; if (l) l.style.transform = `perspective(900px) translate3d(${(x * 18).toFixed(1)}px,${(y * 10).toFixed(1)}px,0) rotateY(${(x * 9).toFixed(1)}deg) rotateX(${(-y * 6).toFixed(1)}deg)`; } });
  }, { passive: true });
  hote.addEventListener('scroll', droit, { passive: true }); modal.addEventListener('scroll', droit, { passive: true });

  /* ---------- la fiche « Plus d'infos » ---------- */
  let mT = null, mS = 1;
  const similaire = x => `<div class="sc" data-info="${x.id}" tabindex="0" role="button"><div class="im">${im(visu(x))}<em>${esc(x.y || '')}</em><span class="lb">${esc(x.n)}</span></div><div class="bx"><div class="top"><span>★ ${x.note ? x.note.toFixed(1).replace('.', ',') : '–'}</span>${btnListe(x)}</div><p>${esc(x.syn)}</p></div></div>`;
  const videosH = t => `<h3>Bandes-annonces et plus <button class="lien" data-va="mk:${t.id}">🎬 Making of, interviews, bêtisiers ›</button></h3><div class="trl">${t.videos.map(v => `<button data-yt="${esc(v.key)}"><div class="im">${im('https://i.ytimg.com/vi/' + v.key + '/hqdefault.jpg')}<span class="pl">${I.play}</span></div>${esc(v.name)}</button>`).join('')}</div>`;
  function fiche(t) {
    const plein = !!t.acteurs, noms = L => L.map(c => lien(`pers:${c.id}:${c.n}`, c.n)).join(', '), lesG = t.gi.filter(g => NG[g]).map(g => lien('genre:' + g, NG[g])).join(', '), r = B.reprise(t), tv = t.mt === 'tv', po = tv ? B.position(t) : null, vuF = !tv && !r && !t.bientot && !!B.fini && B.fini(t);
    return `<div class="sheet${tv ? ' tv' : ''}" role="dialog" aria-modal="true" aria-label="${esc(t.n)}"><button class="x" data-ferme aria-label="Fermer">${I.close}</button><div class="mh">${t.dos ? `<img alt="" src="${IMG}w1280${t.dos}">` : ''}<div class="in">${nomH(t)}<div class="btns">${t.bientot ? `<span class="btn g sq">Sort le ${esc(dateFr(t.date))}</span>` : `<button class="btn w sq" data-play="${t.id}">${I.play} ${r || po ? 'Reprendre' : vuF ? 'Revoir' : 'Lecture'}${tv ? ` S${po ? po.s : 1} ép. ${po ? po.e : 1}` : ''}</button><button class="btn g sq" data-choix="${t.id}">${I.src} Sources</button>`}${btnListe(t)}${btnNote(t)}${t.bientot || !B.duo || !B.duo(1) ? '' : `<button class="circ" data-duo="${t.id}" title="Regarder à deux" aria-label="Regarder à deux">${I.duo}</button>`}${B.potes && B.compteEnLigne() ? `<button class="circ" data-cons="${t.id}" title="Conseiller à un pote" aria-label="Conseiller à un pote">${I.envoi}</button>` : ''}${t.bientot ? '' : tv ? `<button class="circ" data-versep title="Télécharger des épisodes" aria-label="Télécharger des épisodes">${I.dl}</button>` : btnDl(t, 'circ')}</div></div></div>
      <div class="mb"><div class="cols"><div><div class="meta">${neuf(t) ? '<span class="new">Nouveauté</span>' : ''}<span>${esc(t.y || '')}</span><span>${esc(longueur(t))}</span>${t.age ? `<span class="age">${esc(t.age)}</span>` : ''}<span class="hd" id="mq"${t.q ? '' : ' hidden'}>${esc(t.q || '')}</span><span id="mvf">${dVF(t)}</span>${t.note ? `<span>★ ${t.note.toFixed(1).replace('.', ',')}</span>` : ''}</div>${r ? `<div class="meta" style="margin-top:8px;color:#46d369">${esc(r)}</div>` : vuF ? '<div class="fini"><i></i><span>✓ Vu en entier</span></div>' : ''}${t.rang ? `<div class="meta" style="margin-top:14px;font-size:17px;font-weight:800"><span class="t10b">TOP 10</span>N°${t.rang} des ${t.mt === 'tv' ? 'séries' : 'films'} aujourd’hui</div>` : ''}<p id="msyn">${t.syn ? plusT(t.syn, 420) : plein ? '<i class="att"></i><i class="att"></i>' : ''}</p>${t.tags && t.tags.length ? `<div class="tgs">${t.tags.map(x => `<button data-va="tag:${esc(x)}">${p3(slug(x))}${esc(x)}</button>`).join('')}</div>` : ''}</div>
        <div class="side">${plein && t.cast.length ? `<div><span class="k">Distribution : </span>${noms(t.cast.slice(0, 4))}</div>` : ''}${lesG ? `<div><span class="k">Genres : </span>${lesG}</div>` : ''}<div id="sgf" hidden></div>${t.phrase ? `<div><span class="k">En une phrase : </span>${esc(t.phrase)}</div>` : ''}${B.fiche(t.id) ? `<div><button class="lien" data-fiche="${B.fiche(t.id)}">Voir ma fiche ›</button></div>` : ''}</div></div>
      ${t.bientot ? '' : `<button class="fqz" data-qz="${t.id}"><img src="${O3('jo-quiz')}" alt="" width="96" height="96" decoding="async"><span><b>Le quiz ${tv ? 'de cette série' : 'de ce film'}</b><small>Trois niveaux, sur ce qui se passe vraiment à l’écran</small></span>${I.right}</button>`}
      ${t.mt === 'tv' && plein && t.liste.length ? `<section class="sec" id="epsec"></section>` : ''}
      ${plein ? '<section class="sec" id="dist" hidden></section>' : ''}
      ${plein ? `<section class="sec" id="sims"><h3>Titres similaires</h3><div class="sim cut" id="sim">${'<div class="sc fant"><div class="im"></div><div class="bx"></div></div>'.repeat(6)}</div><div class="morebar"><button class="circ more" id="simmore" aria-label="Afficher plus">${I.chev}</button></div></section>` : ''}
      ${plein ? `<section class="sec" id="trl">${videosH(t)}</section>` : ''}
      ${plein ? `<section class="sec about"><h3 style="justify-content:flex-start;gap:8px;font-weight:400">À propos de <b>${esc(t.n)}</b></h3>${t.par.length ? `<div><span class="k">${t.mt === 'tv' ? 'Création' : 'Réalisation'} : </span>${noms(t.par)}</div>` : ''}<div><span class="k">Distribution : </span>${noms(t.cast)}</div>${lesG ? `<div><span class="k">Genres : </span>${lesG}</div>` : ''}<div><span class="k">Langue originale : </span>${esc(LANGUES[t.vo] || t.vo || '')}</div></section>` : '<div class="spin"></div>'}</div></div>`;
  }
  /* la saison se choisit dans un menu qui se déroule, comme sur Netflix ; dessous, ses épisodes, avec le trait rouge (plein = vu en entier, à moitié = là où tu en es) */
  async function episodes(t, s) {
    const avant_ = mS, el = $('#epsec'); mS = s; if (!el) return; const deja = !!$('.eps', el), sens = s === avant_ ? 0 : s > avant_ ? 1 : -1, suiv = t.liste[t.liste.findIndex(x => x.season_number === s) + 1], la = () => t.liste.find(x => x.season_number === s) || t.liste[0], bon = () => mT === t && mS === s && $('#epsec') === el;
    const nomS = x => `Saison ${x.season_number}` + (vagueS(x.name) || sans(x.name) === sans(t.n) ? '' : ' : ' + x.name);
    const haut = plus => `<h3>Épisodes<small>${esc(serieS(t, la()))}</small></h3>${plus}${t.liste.length > 1 ? `<div class="dd"><button class="ddb" data-ddl aria-haspopup="listbox" aria-expanded="false"><span${sens ? ' class="tn"' : ''}>${esc(nomS(la()))}</span>${I.tri}</button><div class="ddp" role="listbox" aria-label="Saisons" hidden>${t.liste.map(x => `<button role="option" aria-selected="${x.season_number === s}" class="${x.season_number === s ? 'on' : ''}" data-sais="${x.season_number}">${esc(nomS(x))}${x.episode_count ? `<small>(${x.episode_count} épisode${x.episode_count > 1 ? 's' : ''})</small>` : ''}</button>`).join('')}</div></div>` : `<span class="s1">${esc(nomS(la()))}</span>`}`;
    const pose = (h, plus = '') => { el.innerHTML = `<div class="sais">${haut(plus)}</div>` + h; };
    el.style.minHeight = el.offsetHeight + 'px'; if (deja) { $('.eps', el).classList.add('part'); el.style.setProperty('--d', sens * -34 + 'px'); } else pose('<div class="spin" style="margin:30px auto"></div>');
    const noms = nomsSais(t).catch(() => false); let j = null; try { j = await api(`tv/${t.tid}/season/${s}`); } catch { } await Promise.race([noms, attends(700)]); if (deja && sens) await attends(90);
    if (!bon()) return; el.style.minHeight = ''; distrib(t, s);
    if (!j) return pose(`<p class="empty">📶 Les épisodes ne chargent pas. <button class="btn w sq" data-sais="${s}">Réessayer</button></p>`);
    const J = jour(), c = B.position(t), E = j.episodes || [], av = B.avance(t, s, E.length), L = B.gardes(), prets = E.filter(e => !(e.air_date > J)), cad = `<span class="cad"><img src="${O3('cadenas')}" alt="Pas encore disponible" width="96" height="96" decoding="async"></span>`;
    const quand = d => { const x = new Date(d + 'T12:00'), n = Math.round((x - new Date(J + 'T12:00')) / 864e5); return n === 1 ? 'Demain' : n < 7 ? x.toLocaleDateString('fr-FR', { weekday: 'long' }).replace(/^./, y => y.toUpperCase()) : 'Le ' + x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(d.slice(0, 4) === J.slice(0, 4) || n < 200 ? {} : { year: 'numeric' }) }); };
    pose(`<ol class="eps${sens ? ' glis' : ''}" style="--d:${sens * 46}px">${E.map((e, i) => { const n = e.episode_number, futur = e.air_date > J, pc = futur ? 0 : av[n] || 0; return `<li style="--i:${Math.min(i, 9)}" class="${c && c.s === s && c.e === n ? 'cur' : ''}${pc === 100 ? ' vu' : ''}${futur ? ' fut' : ''}" data-n="${n}" ${futur ? 'data-fut' : `data-ep="${t.id}|${s}|${n}" tabindex="0" role="button" aria-label="Lancer l’épisode ${n}${pc === 100 ? ' (déjà vu)' : pc ? ' (commencé)' : ''}"`}><span class="n">${n}</span><div class="th">${im(e.still_path ? IMG + 'w300' + e.still_path : visu(t, 'w300'))}${futur ? cad : `<span class="pl">${I.play}</span>`}${pc ? `<span class="pg"><i style="width:${pc}%"></i></span>` : ''}</div><div class="tx"><b><i>${n}. </i><em class="nm">${esc(e.name)}</em><span>${futur ? esc(quand(e.air_date)) : dur(e.runtime)}</span></b><p>${e.overview ? plusT(e.overview) : futur ? '' : '<i class="att"></i><i class="att"></i>'}</p></div>${futur ? '<span></span>' : btnDl(t, 'circ mini', s, n, L)}</li>`; }).join('') || '<li>Pas encore d’épisodes.</li>'}</ol>`
      + (suiv ? `<button class="btn g sq suiv" data-sais="${suiv.season_number}" data-haut>Saison ${suiv.season_number} ${I.right}</button>` : ''), prets.length > 1 ? `<button class="btn g sq mini" data-toute="${prets.map(e => e.episode_number).join(',')}" title="Télécharger toute la saison ${s}">${I.dl} Saison</button>` : '');
    noms.then(x => { if (x && bon()) { const e = $('.sais', el), b = $('[data-toute]', e); e.innerHTML = haut(b ? b.outerHTML : ''); } });
    /* les titres et résumés qui manquaient arrivent à leur place */
    textesEp(t, s, E).catch(() => ({})).then(R => { if (!bon()) return; E.forEach(e => { const li = $(`li[data-n="${e.episode_number}"]`, el), x = R[e.episode_number] || []; if (!li) return; if (x[0] && vagueE(e.name)) $('.nm', li).textContent = x[0]; if (!e.overview) { const p = $('.tx p', li); if (x[1]) p.innerHTML = plusT(x[1]); else if (!(e.air_date > J)) p.innerHTML = '<span class="rien">Pas encore de résumé.</span>'; } }); });
    /* sorti il y a quelques jours : est-il vraiment déjà dans tes sources ? sinon, le cadenas aussi */
    if (B.compte()) for (const e of prets.filter(e => e.air_date > ilYa(12)).slice(-2)) { const q = await Promise.resolve(B.sources(carteDe(t, { s, e: e.episode_number }))).catch(() => null); if (!bon()) return; if (q && !(q.n + q.x)) { const li = $(`li[data-n="${e.episode_number}"]`, el); if (li && !$('.cad', li)) { li.classList.add('fut'); $('.pl', li).outerHTML = cad; const d = $('.tx b span', li); if (d) d.textContent = 'Bientôt dispo'; } } }
  }
  /* un épisode fini : son trait rouge se remplit tout de suite, sans rouvrir la fiche */
  function traits() { if (modal.hidden || !mT || mT.mt !== 'tv') return; const L = $$('.eps li[data-ep]', modal), av = B.avance(mT, mS, L.length); L.forEach(li => { const pc = av[li.dataset.ep.split('|')[2]] || 0, th = $('.th', li); let g = $('.pg', th); li.classList.toggle('vu', pc === 100); if (!pc) { if (g) g.remove(); return; } if (!g) { th.insertAdjacentHTML('beforeend', '<span class="pg"><i></i></span>'); g = $('.pg', th); } g.firstElementChild.style.width = pc + '%'; }); }
  const guetS = new IntersectionObserver(E => E.forEach(e => { if (!e.isIntersecting) return; guetS.disconnect(); const t = mT; if (t) proches(t).then(L => { const s = $('#sims'); if (mT !== t || !s) return; s.hidden = !L.length; $('#sim', s).innerHTML = L.slice(0, 18).map(similaire).join(''); }); }), { root: modal, rootMargin: '700px 0px' });
  const vientSim = t => { guetS.disconnect(); setTimeout(() => { const s = $('#sims'); if (mT === t && s) guetS.observe(s); }, 650); };   /* après l'ouverture : elle doit rester fluide */
  const versEp = () => { const e = $('#epsec'); if (e) modal.scrollTo({ top: modal.scrollTop + e.getBoundingClientRect().top - 14, behavior: 'smooth' }); };
  /* une carte du tracker ou de Stremio → sa fiche ici */
  async function titreK(k) {
    let mt = k.type === 'series' ? 'tv' : 'movie', id = +k.tmdb || 0; if (!id) { const f = await Promise.resolve(B.trouver(k)).catch(() => null); if (f) { mt = f.t; id = +f.id; } }
    const t = id ? titre({ id, media_type: mt, name: k.name, poster_path: (String(k.poster || '').match(/\/t\/p\/\w+(\/[\w-]+\.\w+)/) || [])[1] || '' }) : null;
    if (t && k.tt) t.tt ||= k.tt; return t;
  }
  async function ouvreK(k) { const t = await titreK(k); if (t) ouvre(t.id); else toast('📶 Je ne trouve pas la fiche de ce titre, réessaie dans un instant'); }
  /* la saison à montrer d'abord : celle où tu en es */
  const saisonDe = t => { const c = B.position(t); return (c && t.liste.some(x => x.season_number === c.s) && c.s) || (t.liste[0] || {}).season_number; };
  /* la liste de vidéos qui arrive avec la fiche a parfois un jour de retard : on redemande les françaises à part, pour avoir la bande-annonce sortie aujourd'hui */
  const videosFr = t => t.vfr ||= details(t).then(() => api(`${t.mt}/${t.tid}/videos`)).then(j => { const K = new Set(), a = t.videos.map(v => v.key).join(); t.videos = triBA([...(j.results || []), ...t.videos].filter(v => v.site === 'YouTube' && !K.has(v.key) && K.add(v.key))).slice(0, 6);
    const e = $('#trl'); if (mT === t && e && t.videos.map(v => v.key).join() !== a) { e.innerHTML = videosH(t); e.hidden = false; } }).catch(() => { t.vfr = null; });
  /* la souris s'arrête sur une affiche, ou le doigt se pose : la fiche et la saison où tu en es se préparent déjà, elle s'ouvrira pleine */
  const prepare = t => details(t).then(() => { videosFr(t); const s = t.mt === 'tv' && saisonDe(t); if (s) return api(`tv/${t.tid}/season/${s}`); }).catch(() => { });
  S.addEventListener('pointerdown', e => { const c = e.target.closest && e.target.closest('.card[data-id],.card[data-c]'), k = c && cartes[c.dataset.c]; if (k && k.fiche) titreK(k).then(t => t && prepare(t)); else if (c && !k) { const t = T.get(c.dataset.id); if (t) prepare(t); } }, { passive: true });
  /* « Saga : … » dans la fiche */
  function sagaDe(t) { lesSagas().catch(() => []).then(L => { const A = L.filter(s => s.k.includes(t.id)).sort((a, b) => a.l.length - b.l.length).slice(0, 2).map(s => [s.i, s.n]), e = $('#sgf'); if (!A.length && t.coll) A.push(['c' + t.coll.id, nomC(t.coll.name)]); if (mT !== t || !e || !A.length) return; e.innerHTML = '<span class="k">Saga : </span>' + A.map(([i, n]) => lien('saga:' + i, n)).join(', '); e.hidden = false; }); }
  /* la bande-annonce passe en fond de la fiche, sans le son au départ, une seule fois et une demi-minute (« faut pas que ça reste trop longtemps »), puis l'image revient */
  function bandeAnnonce(t) { clearTimeout(baT); baT = setTimeout(() => Promise.race([videosFr(t).then(() => baSaison(t)), attends(3200)]).then(B => { if (mT === t && !modal.hidden) fondVideo($('.mh', modal), [...new Set([...(B || []), ...(t.videos || []).filter(x => /Trailer|Teaser/.test(x.type))].map(x => x.key))].slice(0, 4), { max: 35, son: sonBA }); }), 700); }
  /* pas de résumé en français : l'anglais ou la langue d'origine, traduit une fois pour toutes */
  async function resumeDe(t) { const g = await TX.get('syn|' + t.id); if (g && g.s) return t.syn = g.s; for (const l of ['en-US', t.vo]) { if (!l || l === 'fr') continue; const j = await api(`${t.mt}/${t.tid}`, { language: l }).catch(() => null), o = j && j.overview; if (o) { const s = (await trad([o], t.vo))[0]; if (s) TX.set('syn|' + t.id, { s }); return s || autreL(o) ? s : o; } } return ''; }
  function ouvre(id) {
    const t = T.get(id); if (!t) return; cacheHover(); fermeMenus(); clearTimeout(baT); mT = t; modal.innerHTML = fiche(t); modal.hidden = false; modal.scrollTop = 0; if (window.CineLettres) window.CineLettres.note(modal, 'fiche ' + t.mt); $('.x', modal).focus({ preventScroll: true });
    if (!t.bientot) Promise.resolve(B.sources(carteDe(t))).then(q => { if (!q) return; t.q = q.q; vfNote(t, q); if (mT === t && $('#mvf')) $('#mvf').innerHTML = dVF(t); const e = $('#mq'); if (mT === t && e && q.q) { e.textContent = q.q; e.hidden = false; e.title = q.n + (q.n > 1 ? ' sources prêtes' : ' source prête'); } }).catch(() => { });
    const suite = () => { bandeAnnonce(t); sagaDe(t); vientSim(t); poseLogo(t, modal); prep3('pouce2', 'coche'); if (t.mt === 'tv' && $('#epsec')) episodes(t, saisonDe(t)); else distrib(t, 0); if (!t.syn) resumeDe(t).then(s => { const e = $('#msyn'); if (mT === t && e) e.innerHTML = s ? plusT(s, 420) : 'Pas encore de résumé.'; }); };
    if (t.acteurs) suite(); else details(t).then(() => { if (mT === t) { modal.innerHTML = fiche(t); suite(); } }).catch(() => { const s = $('.mb .spin', modal); if (s) s.outerHTML = '<p class="empty">📶 Le reste de la fiche ne charge pas, réessaie dans un instant.</p>'; });
  }
  function ferme() { clearTimeout(baT); modal.hidden = true; modal.innerHTML = ''; mT = null; }

  /* ---------- menus ---------- */
  function fermeMenus() { ['#nav2', '#bellmenu', '#memenu'].forEach(m => { $(m).hidden = true; }); $('#plus').setAttribute('aria-expanded', false); }
  const menu = (m, f) => { const e = $(m), o = e.hidden; fermeMenus(); if (o) { f(e); e.hidden = false; } };
  $('#plus').onclick = () => menu('#nav2', e => { const b = $('#plus').getBoundingClientRect(), n = $('#nav').getBoundingClientRect(), l = 250; e.style.left = Math.max(8, Math.min(n.width - l - 8, b.left - n.left + b.width / 2 - l / 2)) + 'px'; $('#plus').setAttribute('aria-expanded', true); });
  const neufs = () => lesTops().then(j => ((j.fr || {}).items || []).filter(x => x.d <= jour()).slice(0, 8));
  /* 🔔 la cloche (demandé le 23/12/2026) : tout ce qui arrive sur tes titres, et la vraie notification de l'appareil à activer d'un clic */
  const NTC = { ba: '#ff6b84', sortie: '#ffb04a', ep: '#5ec8ff', vf: '#9db8ff', saison: '#6fe3a1', date: '#ffd166', annul: '#ff8a8a', actu: '#c9b6ff', top: '#ffd23f', pote: '#ff9ad5', info: '#cfd6da' };
  const depuisQ = at => { const m = Math.round((Date.now() - at) / 6e4), h = Math.round(m / 60), j = Math.round(h / 24); return m < 2 ? 'À l’instant' : m < 60 ? `Il y a ${m} min` : h < 24 ? `Il y a ${h} h` : j < 2 ? 'Hier' : `Il y a ${j} jours`; };
  const majCl = () => { const N = B.notifs(), n = N ? N.neuves() : 0, b = $('#bd'); b.hidden = !n; b.textContent = n > 9 ? '9+' : n; };
  let ntR = 0;
  async function dessCl(e) {
    const N = B.notifs(), L = N ? N.liste().slice(0, 40) : [], et = N ? N.etat() : '';
    e.innerHTML = (N ? `<div class="nth"><b>Notifications</b><button data-ntr aria-pressed="${!!ntR}" aria-label="Choisir mes notifications" title="Choisir mes notifications">${I.reglage}</button></div>` : '')
      + (N && ntR ? `<div class="ntc">${N.regles().map(r => `<button data-ntk="${r.k}" aria-pressed="${r.on}"><span>${r.n}</span><i></i></button>`).join('')}</div>` : '')
      + (et === 'non' ? `<button class="nta" data-nton>${I.bell}<span><b>Recevoir de vraies notifs</b><small>Sur cet appareil, même quand Streamly est derrière</small></span></button>` : et === 'bloque' ? '<p class="ntp">Les notifs sont bloquées pour ce site. Clique sur le cadenas à côté de l’adresse pour les autoriser.</p>' : '')
      + L.map(x => { const g = N.genre(x.k), p = N.phrase(x); return `<button class="nt${x.v ? '' : ' nv'}" data-nt="${esc(x.id)}"><div class="nti">${im(x.im ? x.im.replace('/w780/', '/w300/') : x.yt ? 'https://i.ytimg.com/vi/' + x.yt + '/mqdefault.jpg' : x.p)}${x.yt ? `<u>${I.play}</u>` : ''}</div><div><small style="color:${NTC[x.k] || NTC.info}">${g[0]} ${esc(g[1])}</small><b>${esc(x.t)}</b>${p !== g[1] ? `<span>${esc(p)}</span>` : ''}<small>${depuisQ(x.at)}</small></div></button>`; }).join('') + '<div class="ntd">Sorties du moment</div><p class="ntp">…</p>';
    L.filter(x => !x.im && x.mt && x.tid).slice(0, 14).forEach(async x => { const t = (await idsL([x.mt + '_' + x.tid]))[0], b = t && t.dos && $(`[data-nt="${CSS.escape(x.id)}"] .nti`, e); if (b) { const u = $('u', b); b.innerHTML = im(IMG + 'w300' + t.dos) + (u ? u.outerHTML : ''); } });
    const F = await neufs(), h = F.map(x => { const t = titre(x); return t ? `<button class="nt" data-info="${t.id}"><div class="nti">${im(visu(t, 'w300'))}</div><div><small>${esc(x.w || 'Nouveau')}</small><b>${esc(t.n)}</b><small>Sorti le ${esc(dateFr(x.d))}</small></div></button>` : ''; }).join(''), z = $('.ntd', e); if (z) { while (z.nextSibling) z.nextSibling.remove(); if (h) z.insertAdjacentHTML('afterend', h); else z.remove(); }
  }
  $('#bell').onclick = () => menu('#bellmenu', e => { ntR = 0; e.scrollTop = 0; dessCl(e); const N = B.notifs(); if (N) setTimeout(() => N.vues(), 900); });
  if (B.notifs()) B.notifs().ecoute(majCl); majCl();
  $('#me').onclick = () => menu('#memenu', e => { const P = B.profs(); e.innerHTML = P.filter(p => !p.on).map(p => `<button class="it" data-prof="${p.id}">${ava(p)} ${esc(p.n)}</button>`).join('') + `<button class="it" data-gerer>${I.crayon} Gérer les profils</button><hr>` + `<button class="it" data-go="hors-ligne">${I.dl} Mes téléchargements</button><button class="it" data-go="ma-liste">${I.check} Ma liste</button><button class="it" data-avis="link">🟣 ${esc(B.compte() || 'Relier mon compte Stremio')}</button><hr>${!B.tele ? '' : hote.dataset.tele ? `<button class="it" data-tele>${I.tele} Quitter le mode télé</button>` : `<button class="it" data-go="sur-ma-tele">${I.tele} Sur ma télé</button>`}<button class="it" data-quit>${I.close} Retour à ma collection</button>`; });
  $('#quit').onclick = () => B.quitter();
  /* ---------- recherche ---------- */
  let qT = 0;
  const chercheIci = () => { if (barre.classList.contains('cherche')) return qi.focus(); fermeMenus(); barre.classList.add('cherche'); qi.focus({ preventScroll: true }); };
  $('#sbtn').onclick = chercheIci;
  qi.addEventListener('focus', () => setTimeout(() => { lesSagas().catch(() => 0); litQ().catch(() => 0); }, 350), { once: true });
  $('#qx').onclick = () => { clearTimeout(qT); qi.value = ''; qi.blur(); if (ou === 'recherche') { q = ''; revient(); } else barre.classList.remove('cherche'); };
  qi.addEventListener('blur', () => setTimeout(() => { if (!qi.value.trim() && ou !== 'recherche' && S.activeElement !== qi) barre.classList.remove('cherche'); }, 150));
  /* taper une lettre n'importe où ouvre la recherche (sauf pendant un film, un jeu, une fiche ou un choix de profil) */
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !/^[\p{L}\p{N}]$/u.test(e.key) || !B.visible() || !modal.hidden || !gate.hidden || !chx.hidden || !qz.hidden) return;
    let a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; if (a && (/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName) || a.isContentEditable)) return; chercheIci();
  });
  qi.addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => { const w = qi.value.trim(); if (w) { if (ou !== 'recherche') retiens(); q = w; ou = 'recherche'; montre(); } else if (ou === 'recherche') { q = ''; revient(); } }, 260); });

  /* ---------- « Qui est-ce ? » : chacun son profil, chacun sa reprise, sa liste et son tracker ---------- */
  const gate = $('#gate'); let gR = null;   /* gR : où mène « retour » depuis cet écran */
  const ecranP = (nom, h, r) => { cacheHover(); fermeMenus(); gate.dataset.e = nom; gate.innerHTML = h; gate.hidden = false; gate.scrollTop = 0; gR = r || null; }, miens = () => B.profs().filter(p => p.id !== 'hote'), finP = () => { if (B.choisi() || B.profs().length < 2) { gate.hidden = true; gR = null; } else porte(); };
  function porte() {
    const P = B.profs(); ecranP('porte', `${guirlande(EPOQUE)}<div><img class="lgz" src="${LOGO3D}" alt="Streamly" width="1100" height="362"><h1>Qui est-ce ?</h1><div class="ps">${P.map(p => `<button data-prof="${p.id}">${ava(p)}<span>${esc(p.n)}</span></button>`).join('')}</div><button class="ger" data-gerer>Gérer les profils</button></div>`);
  }
  function gerer() {
    const dehors = (B.comptes() || []).filter(u => !u.on);
    ecranP('gerer', `${guirlande(EPOQUE)}<div><h1>Gérer les profils</h1><div class="ps">${miens().map(p => `<button data-modif="${esc(p.id)}"><span class="tp-c">${ava(p)}<i>${I.crayon}</i></span><span>${esc(p.n)}</span></button>`).join('')}<button data-ajoute><span class="av tp-p">+</span><span>Ajouter un profil</span></button></div><button class="btn w sq tp-f" data-gfin>Terminé</button></div>`, finP);
  }
  function modifier(id) {
    const p = miens().find(x => x.id === id), u = (B.comptes() || []).find(x => x.uid === id); if (!p) return gerer();
    ecranP('modif', `<div class="tp-m"><h1>Modifier le profil</h1><div class="tp-r"><button class="tp-c" data-icone="${esc(id)}" aria-label="Changer la tête de profil" title="Changer la tête de profil">${ava(p)}<i>${I.crayon}</i></button><div class="tp-d">${id === 'moi' || p.l ? `<input id="pnom" data-id="${esc(id)}" value="${esc(p.n === 'Moi' ? '' : p.n)}" maxlength="24" placeholder="${p.l ? 'Son prénom' : 'Ton nom'}" aria-label="${p.l ? 'Son prénom' : 'Ton nom'}" autocomplete="off">` : `<b class="tp-n">${esc(p.n)}</b>`}<p>${id === 'moi' ? 'Ce que tu regardes ici va dans ta collection.' : p.l ? 'Ses films commencés et sa liste restent dans <b>son</b> profil. Rien ne va dans ta collection.' : 'Ce que cette personne regarde va dans <b>sa</b> collection, jamais dans la tienne. Elle retrouve aussi Streamly dans son compte.'}</p>${u && u.str != null ? `<div class="tp-s"><span><b>${u.str ? '🟣 Regarde avec ton Stremio' : '🔒 Ton Stremio est que pour toi'}</b></span><button class="btn ${u.str ? 'g' : 'w'} sq" data-partage="${esc(u.uid)}|${u.str ? 0 : 1}">${u.str ? '🔒 Bloquer' : '👥 Partager'}</button></div>` : ''}</div></div><div class="tp-b"><button class="btn w sq" data-mok>Enregistrer</button><button class="btn g sq" data-gerer>Annuler</button>${u ? `<button class="btn g sq" data-acces="${esc(u.uid)}|0">Retirer ce profil</button>` : ''}${p.l ? `<button class="btn g sq" data-retire="${esc(id)}">Retirer ce profil</button>` : ''}</div></div>`, gerer);
  }
  function ajoute() {
    const L = (B.comptes() || []).filter(u => !u.on), pris = B.profs().map(p => p.t), T = B.tetes().flatMap(x => x[1]).filter(x => !pris.includes(x[0])), t = (T[Math.floor(Math.random() * T.length)] || ['panda'])[0];
    ecranP('ajoute', `<div class="gg"><h1>Ajouter un profil</h1><div class="tp-r">${ava({ t })}<div class="tp-d"><input id="pnom" data-neuf="${t}" maxlength="24" placeholder="Prénom" aria-label="Prénom" autocomplete="off"><input id="pmail" type="email" placeholder="E-mail" aria-label="E-mail" autocomplete="off" inputmode="email"><input id="ppass" type="password" placeholder="Mot de passe (6 caractères au moins)" aria-label="Mot de passe" autocomplete="new-password"><p>Une nouvelle personne, c’est un nouveau compte Streamly : sa collection, ses films commencés, et son film en même temps que le tien. Un profil, c’est un seul film à la fois.</p></div></div><button class="btn w sq" data-creer>Créer le compte</button>${L.length ? `<p class="tp-ou">Ou quelqu’un qui a déjà un compte Streamly : ce que la personne regarde va dans <b>sa</b> collection.</p>` : ''}${L.map((u, i) => `<div class="gl">${ava({ t: u.t, c: i + 2 })}<b>${esc(u.n)}</b><button class="btn w sq" data-acces="${esc(u.uid)}|1">Ajouter</button></div>`).join('')}<button class="btn g sq" data-gerer>Retour</button></div>`, gerer);
  }
  /* choisir une icône : une rangée par collection, comme sur Netflix */
  function icones(id) {
    const p = miens().find(x => x.id === id); if (!p) return gerer(); const k = p.t || teteD(p.c);
    ecranP('icones', `<div class="tp-i"><header><button class="circ ret" data-modif="${esc(id)}" aria-label="Retour" title="Retour">${I.left}</button><h1>Choisir une icône de profil</h1><span><b>${esc(p.n)}</b>${ava(p)}</span></header>${B.tetes().map(([n, L]) => `<section><h2>${esc(n)}</h2><div class="tp-l">${L.map(([s, m]) => `<button data-tete="${esc(id)}|${s}" title="${esc(m)}" aria-label="${esc(m)}"${s === k ? ' class="on"' : ''}><img src="${teteU(s)}" alt="" width="320" height="320" loading="lazy" decoding="async"></button>`).join('')}</div></section>`).join('')}</div>`, () => modifier(id));
  }
  function changeTete(id, s) {
    const p = miens().find(x => x.id === id), n = (B.tetes().flatMap(x => x[1]).find(x => x[0] === s) || [])[1]; if (!p || !n) return gerer();
    ecranP('change', `<div class="tp-m tp-v"><h1>Changer l’icône du profil ?</h1><div>${ava(p)}<i>${I.right}</i><span class="tp-w">${ava({ t: s })}<b>${esc(n)}</b></span></div><div class="tp-b"><button class="btn w sq" data-tok="${esc(id)}|${s}">C’est parti</button><button class="btn g sq" data-icone="${esc(id)}">Pas encore</button></div></div>`, () => icones(id));
  }
  const nomP = () => { const i = $('#pnom'), e = i && i.dataset.id && i.value.trim() && B.renomme(i.value, i.dataset.id); if (e) toast(e); return !e; }, moiP = () => { const a = $('#me .av'); if (a) a.outerHTML = ava(quel()); };
  gate.addEventListener('keydown', e => { if (e.key === 'Enter' && /^p(nom|mail|pass)$/.test(e.target.id)) { e.preventDefault(); $('[data-mok],[data-creer]', gate).click(); } });
  /* on repart à neuf avec le profil choisi */
  function profil() { gate.hidden = true; gate.innerHTML = ''; notes = LS.get(cleN(), {}); const a = $('#me .av'); if (a) a.outerHTML = ava(quel()); D = { reprendre: [], encours: [], msg: null }; ferme(); va('accueil'); }
  async function prends(id) { const p = B.profs().find(x => x.id === id); ecranP('charge', `<div class="tp-g">${p ? ava(p) : ''}<div class="spin"></div></div>`); try { await B.prendre(id); } catch { } profil(); B.rafraichir(1); }

  /* ---------- choisir sa source, ou la version à garder ---------- */
  const chx = $('#choix'); let cO = null;
  function choix(o) {
    cO = o; const tete = (n, p) => `<button class="x" data-cferme aria-label="Fermer">${I.close}</button><h3>${esc(n)}</h3><p>${esc(p)}</p>`;
    chx.innerHTML = `<div class="chx" role="dialog" aria-modal="true" aria-label="${esc(o.sous)}">${tete(o.titre, o.sous)}<div class="spin" style="margin:34px auto"></div><p class="att2">Je demande à tes addons…</p></div>`; chx.hidden = false; chx.scrollTop = 0; $('.x', chx).focus({ preventScroll: true });
    const pose = r => { if (cO !== o) return; const y = chx.scrollTop, note = r.note ? `<p class="att2">${esc(r.note)}</p>` : ''; if (r.suite) r.suite.then(pose).catch(() => { }); const K = r.lignes.map(l => l.q + l.t + l.d); if ((o.K || []).some((k, i) => K[i] !== k)) o.bouge = Date.now(); o.K = K; $('.chx', chx).innerHTML = tete(r.titre, r.lignes.length ? o.sous : '') + (r.suite ? '' : note) + (r.lignes.map((l, i) => `<button class="li" data-pris="${i}"><span class="qb${l.q === '4K' ? ' k' : ''}">${esc(l.q)}</span><span class="lt2"><b>${esc(l.t || 'Source')}${l.reco ? '<em>Conseillé</em>' : ''}</b><small>${esc(l.d)}</small></span></button>`).join('') || (r.suite ? '<div class="spin" style="margin:34px auto"></div>' : `<p class="vide">${esc(r.vide)}</p>`)) + (r.suite ? note : ''); if (y) chx.scrollTop = y; };
    o.attente.then(pose)
      .catch(() => { if (cO === o) $('.chx', chx).innerHTML = tete(o.titre, '') + '<p class="vide">📶 Je n’arrive pas à joindre tes addons. Vérifie la connexion, puis réessaie.</p>'; });
  }
  function fermeChoix() { chx.hidden = true; chx.innerHTML = ''; cO = cQ = null; }
  /* ---------- conseiller un titre à un pote (demandé le 22/12/2026) : sa tête, un petit mot, et l'enveloppe part ---------- */
  const PHR = ['Regarde ça, vraiment 🔥', 'La fin est dingue 🤯', 'On le regarde à deux ? 🍿', 'Tu vas trop rire 😂']; let cQ = null;
  function conseil(t) {
    cO = null; const o = cQ = { t, L: [], a: '' }, tete = `<button class="x" data-cferme aria-label="Fermer">${I.close}</button><div class="cst">${im(visu(t))}<div><small>Conseiller à un pote</small><h3>${esc(t.n)}</h3></div><img class="lt3" src="${O3('a-lettre')}" alt="" width="300" height="300"></div>`, dit = m => { if (cQ === o) $('.chx', chx).innerHTML = tete + `<p class="vide">${m}</p>`; };
    chx.innerHTML = `<div class="chx cons" role="dialog" aria-modal="true" aria-label="Conseiller ${esc(t.n)}">${tete}<div class="spin" style="margin:34px auto"></div></div>`; chx.hidden = false; chx.scrollTop = 0; $('.x', chx).focus({ preventScroll: true });
    B.potes(t.id).then(L => { if (cQ !== o) return; o.L = L; if (!L.length) return dit('Aucun pote trouvé pour l’instant. Il doit ouvrir Streamly une première fois avec son compte.'); const l = L.find(p => !p.a); o.a = l ? l.uid : '';
      $('.chx', chx).innerHTML = tete + `<div class="cps" role="radiogroup" aria-label="À qui ?">${L.map(p => `<button data-cpote="${esc(p.uid)}" role="radio" aria-checked="${p.uid === o.a}"${p.a ? ' disabled' : ''}>${ava({ t: p.t, c: [...p.n].reduce((s, x) => s + x.charCodeAt(0), 0) })}<b>${esc(p.n)}</b><small>${p.a ? 'L’a déjà' : ''}</small></button>`).join('')}</div><div class="cph">${PHR.map(p => `<button data-cphr>${p}</button>`).join('')}</div><textarea maxlength="300" rows="2" placeholder="Un petit mot ? (si tu veux)" aria-label="Ton petit mot"></textarea><button class="btn w" data-cenv></button>`; majCons(); }).catch(() => dit('📶 Je n’arrive pas à joindre tes potes. Vérifie la connexion, puis réessaie.'));
  }
  const majCons = () => { const p = cQ.L.find(x => x.uid === cQ.a), b = $('[data-cenv]', chx); $$('[data-cpote]', chx).forEach(e => e.setAttribute('aria-checked', e.dataset.cpote === cQ.a)); b.disabled = !p; b.textContent = p ? `Envoyer à ${p.n}` : 'Ils l’ont tous déjà'; };
  function envoieCons() {
    const o = cQ, p = o && o.L.find(x => x.uid === o.a), b = $('[data-cenv]', chx), mot = $('textarea', chx).value.trim(); if (!p || b.disabled) return; b.disabled = true; b.textContent = 'J’envoie…';
    B.conseille(p, { k: o.t.id, t: o.t.n, p: o.t.aff, y: o.t.y || '' }, mot).then(() => {
      toast(`« ${o.t.n} » conseillé à ${p.n}`); if (cQ !== o) return; b.textContent = 'Envoyé !'; const l = $('.lt3', chx), v = $(`[data-cpote="${p.uid}"] .av`, chx); if (!l || !v || calme()) return setTimeout(() => cQ === o && fermeChoix(), 500);
      const x = l.getBoundingClientRect(), y = v.getBoundingClientRect(), X = y.left + y.width / 2 - x.left - x.width / 2, Y = y.top + y.height / 2 - x.top - x.height / 2;
      l.animate([{ transform: 'none' }, { transform: `translate(${X * .4}px,${Math.min(Y * .4, 0) - 46}px) rotate(-16deg) scale(1.12)`, offset: .4 }, { transform: `translate(${X}px,${Y}px) rotate(12deg) scale(.22)`, opacity: 1, offset: .96 }, { transform: `translate(${X}px,${Y}px) scale(.1)`, opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' });
      v.animate([{ transform: 'none' }, { transform: 'scale(1.22) rotate(-5deg)', offset: .45 }, { transform: 'none' }], { duration: 420, delay: 720, easing: 'ease-out' }); setTimeout(() => cQ === o && fermeChoix(), 1350);
    }).catch(() => { if (cQ === o) { majCons(); toast('📶 Ça n’est pas parti, réessaie'); } });
  }
  /* ce que tes potes t'ont conseillé : une rangée sur l'accueil, avec leur petit mot sur l'image */
  function rangeePotes() { const C = B.conseils ? B.conseils() : [], M = new Map(C.map(c => [c.k, c])), Q = [...new Set(C.map(c => c.de))]; return C.length ? rangee(Q.length === 1 ? `Conseillé par ${Q[0]}` : 'Conseillé par tes potes', idsSrc(C.map(c => c.k)), { min: 1, k: 'potes', f: (t, i) => { const c = M.get(t.id) || {}; return carteL(t, i, c.m || Q.length > 1 ? `<span class="mot">${Q.length > 1 ? `<b>${esc(c.de)}</b> ` : ''}${esc(c.m || 'te le conseille')}</span>` : ''); } }) : ''; }

  /* 👉 la souris s'arrête sur « Lecture » (ou sur un film à reprendre), le doigt s'y pose : le film commence à s'ouvrir avant le clic (23/12/2026) */
  let pointe = null; if (B.vise) {
    const LIT = '[data-play],[data-ep],[data-rep],.card[data-c]', carteV = x => {
      if (x.dataset.rep != null || x.matches('.card')) { const k = cartes[+(x.dataset.rep ?? x.dataset.c)]; return k && !k.fiche ? k : null; }
      const [id, s, e] = (x.dataset.ep || x.dataset.play).split('|'), t = T.get(id); if (!t || t.bientot) return null; const po = t.mt === 'tv' && !s && B.position(t); return carteDe(t, po ? { s: po.s, e: po.e } : s ? { s: +s, e: +e } : {});
    }, vise = x => { const k = carteV(x); if (k) B.vise(k, 1); }; let vT = 0, vX = null;
    S.addEventListener('pointerdown', e => { const x = e.target.closest && e.target.closest(LIT); if (x && !e.button && !(x.matches('.card') && e.target.closest('button'))) vise(x); }, { passive: true });
    S.addEventListener('mouseover', e => { if (!fin.matches) return; const x = e.target.closest(LIT); if (x === vX) return; vX = x; clearTimeout(vT); if (x) vT = setTimeout(() => { if (vX === x && x.isConnected && x.matches(':hover')) vise(x); }, x.matches('.card') ? 450 : x.matches('[data-play]') ? 130 : 250); }, { passive: true });
    /* à la télé, se poser sur « Lecture » avec la télécommande compte comme la souris dessus */
    pointe = e => { const x = e.closest(LIT); if (x === vX) return; vX = x; clearTimeout(vT); if (x) vT = setTimeout(() => { if (vX === x && x.isConnected) vise(x); }, x.matches('.card') ? 900 : 450); };
  }

  /* ---------- lancer un titre : un clic = ça joue ---------- */
  const carteDe = (t, o = {}) => ({ tmdb: t.tid, type: t.mt === 'tv' ? 'series' : 'movie', tt: t.tt || '', name: t.n, poster: t.aff ? IMG + 'w500' + t.aff : '', dos: visu(t), s: o.s, e: o.e, id: t.id, min: t.min || 0, ...(o.tout ? { tout: 1 } : {}) });
  const joue = (id, o = {}) => { const t = T.get(id); if (!t) return; cacheHover(); if (!o.choix && !o.garder) FV.forEach(v => v.taire()); if (t.bientot) { ouvre(id); return; } const po = t.mt === 'tv' && !o.s && B.position(t); if (po) o = { ...o, s: po.s, e: po.e }; B.jouer(carteDe(t, o), o); };
  /* ⬇ : pas encore là → on choisit la version ; en route → pause ou reprise ; fini → on dit où c'est rangé */
  function telecharge(id, s, e) { const t = T.get(id), g = t && gDe(t, s, e); if (!t) return; if (!g) return joue(id, { garder: 1, s, e }); if (!g.fini) return B.jouerGarde(g.id); return B.garde(g.id); }
  S.addEventListener('click', e => {
    const c = s => e.target.closest(s); let x;
    if (!c('.rate')) $$('.rp').forEach(r => { r.hidden = true; });
    if (!c('.menu,#bell,#me,#plus')) fermeMenus();
    if (!c('.ddl') && $('#gpop')) $('#gpop').hidden = true;
    if ((x = c('[data-ddl]'))) { const p = x.nextElementSibling, o = p.hidden; p.hidden = !o; x.setAttribute('aria-expanded', o); if (o) { const s = $('.on', p); if (s) p.scrollTop = s.offsetTop - p.clientHeight / 2 + 20; } return; } fermeDd();
    if (c('[data-ret]')) return revient();
    if ((x = c('[data-sgplus]'))) return ajouteSg(x.dataset.sgplus, x);
    if ((x = c('[data-plus]'))) { const p = x.closest('p'), a = $('.ct', p), b = $('.tt', p); a.hidden = !a.hidden; b.hidden = !b.hidden; return; }
    if ((x = c('[data-fut]'))) { const k = $('.cad', x); if (k) { k.classList.remove('non'); void k.offsetWidth; k.classList.add('non'); } return toast('🔒 Pas encore sorti : ' + $('.tx b span', x).textContent.toLowerCase()); }
    if ((x = c('[data-va]'))) return va(x.dataset.va);
    if (c('#qz')) return clicQ(c);
    if ((x = c('[data-jeu]'))) { if (x.closest('.jh')) { hjA = Date.now(); metJ(hj); } return B.jouerJeu(x.dataset.jeu); }
    if ((x = c('[data-jh]'))) return metJ(+x.dataset.jh);
    if ((x = c('[data-pif]'))) return auPif(x.dataset.pif, x);
    if ((x = c('[data-edur]'))) { LS.set('envdur', durE = x.dataset.edur); return montre({ garde: 1 }); }
    if ((x = c('[data-gniv]'))) { LS.set('quizniv', nivQ = +x.dataset.gniv); $$('[data-gniv]', x.parentElement).forEach(b => b.classList.toggle('on', b === x)); const g = $('#gqr'); if (g) g.innerHTML = recG(); return; }
    if ((x = c('[data-qz]'))) return x.dataset.qz === '-1' ? joueQ('-1', nivQ) : departQ(x.dataset.qz);
    if (e.target === chx || c('[data-cferme]')) return fermeChoix();
    if ((x = c('[data-cpote]'))) { cQ.a = x.dataset.cpote; return majCons(); } if ((x = c('[data-cphr]'))) { const z = $('textarea', chx); z.value = x.textContent; z.focus({ preventScroll: true }); return; } if (c('[data-cenv]')) return envoieCons();
    if ((x = c('[data-pris]'))) { const o = cO, i = +x.dataset.pris; if (o && Date.now() - (o.bouge || 0) < 400) return; fermeChoix(); return o && o.prend(i); }
    if (e.target === modal || c('[data-ferme]')) return ferme();
    if ((x = c('[data-rv]'))) { const [id, v] = x.dataset.rv.split('|'); notes[id] = notes[id] === +v ? 0 : +v; LS.set(cleN(), notes); const t = T.get(id); grandPouce(x.closest('.rate'), +v, notes[id]); $$(`[data-rate="${id}"]`).forEach(b => { b.closest('.rate').outerHTML = btnNote(t); }); if (notes[id] === 1) { $$(`.card[data-id="${id}"]`).forEach(k => k.remove()); cacheHover(); } return toast(notes[id] === 1 ? 'Compris, je ne te le montre plus' : notes[id] ? 'C’est noté' : 'Avis retiré'); }
    if ((x = c('[data-rate]')) && notes[x.dataset.rate]) { const id = x.dataset.rate, v = notes[id], t = T.get(id); notes[id] = 0; LS.set(cleN(), notes); grandPouce(x, v, 0); $$(`[data-rate="${id}"]`).forEach(b => { b.closest('.rate').outerHTML = btnNote(t); }); return toast('Note enlevée'); }
    if ((x = c('[data-rate]'))) { const p = x.parentElement.querySelector('.rp'), o = p.hidden; $$('.rp').forEach(r => { r.hidden = true; }); p.hidden = !o; return; }
    if ((x = c('[data-liste]'))) { const t = T.get(x.dataset.liste); toast(B.basculeListe(t, t.g)); jaillit(x, 'coche', '#46d369', aListe(t)); $$(`[data-liste="${t.id}"]`).forEach(b => { b.outerHTML = btnListe(t); }); return; }
    if ((x = c('[data-prof]'))) return prends(x.dataset.prof);
    if (c('[data-gerer]')) return gerer();
    if (c('[data-gfin]')) return finP();
    if (c('[data-ajoute]')) return ajoute();
    if ((x = c('[data-modif]'))) return modifier(x.dataset.modif);
    if ((x = c('[data-icone]'))) { nomP(); return icones(x.dataset.icone); }
    if ((x = c('[data-tete]'))) { const [id, s] = x.dataset.tete.split('|'); return changeTete(id, s); }
    if ((x = c('[data-tok]'))) { const [id, s] = x.dataset.tok.split('|'); x.disabled = true; return B.tete(id, s).then(() => { moiP(); modifier(id); toast('C’est changé'); }, () => { modifier(id); toast('📶 Impossible pour l’instant, réessaie'); }); }
    if (c('[data-mok]')) { if (!nomP()) return; moiP(); return gerer(); }
    if ((x = c('[data-creer]'))) { const i = $('#pnom'), nom = i.value.trim(); x.disabled = true; x.textContent = 'Je crée le compte…';
      return B.inscrit(nom, $('#pmail').value, $('#ppass').value, i.dataset.neuf).then(r => { gerer(); toast(r.ok ? `Le compte de ${nom} est créé : son profil est là` : `Le compte de ${nom} est créé. Il reste à le faire valider, puis ${nom} se connecte sur son appareil`); }, e => { x.disabled = false; x.textContent = 'Créer le compte'; toast(String(e)); }); }
    if ((x = c('[data-retire]'))) { const id = x.dataset.retire, p = B.profs().find(q => q.id === id); if (!p) return gerer(); if (!x.dataset.sur) { x.dataset.sur = 1; x.textContent = `Retirer « ${p.n} » ?`; return; } B.profRetire(id); if (p.on) { gR = null; prends('moi'); } else gerer(); return toast(`« ${p.n} » est retiré`, () => { B.profRetire(id, 1); if (!gate.hidden && gate.dataset.e === 'gerer') gerer(); }); }
    if ((x = c('[data-partage]'))) { const [uid, on] = x.dataset.partage.split('|'); x.disabled = true; x.textContent = '…'; return B.partage(uid, +on).then(() => { modifier(uid); toast(+on ? '👥 C’est partagé : rien à faire de son côté' : '🔒 Ton Stremio est que pour toi'); }, () => { modifier(uid); toast('📶 Impossible pour l’instant, réessaie'); }); }
    if ((x = c('[data-acces]'))) { const [uid, on] = x.dataset.acces.split('|'); x.disabled = true; x.textContent = '…'; return B.ouvrirA(uid, +on).then(gerer, e => { gerer(); toast(typeof e === 'string' ? e : '📶 Impossible pour l’instant, réessaie'); }); }
    if ((x = c('[data-dl]'))) { const [id, s, n] = x.dataset.dl.split('|'); if (x.dataset.e === 'Télécharger') jaillit(x, 'fleche', '#46d369'); return telecharge(id, +s || 0, +n || 0); }
    if (c('[data-versep]')) { versEp(); return toast('Choisis un épisode, ou toute la saison'); }
    if ((x = c('[data-toute]'))) return B.saison(carteDe(mT), x.dataset.toute.split(',').map(e => ({ s: mS, e: +e })));
    if ((x = c('[data-sais]'))) { const haut = 'haut' in x.dataset; return episodes(mT, +x.dataset.sais).then(() => haut && versEp()); }
    if ((x = c('[data-ote]'))) return enleve(+x.dataset.ote);
    if ((x = c('[data-rep]'))) { cacheHover(); return B.jouer(cartes[+x.dataset.rep], {}); }
    if ((x = c('[data-cinf]'))) return ouvreK(cartes[+x.dataset.cinf]);
    if ((x = c('[data-usb]'))) return B.usb(x.dataset.usb); if (c('[data-apk]')) return B.apk();
    if ((x = c('[data-jette]'))) return B.jeter(x.dataset.jette);
    if ((x = c('[data-choix]'))) return joue(x.dataset.choix, { choix: 1 });
    if ((x = c('[data-fiche]'))) { ferme(); return B.sheet(+x.dataset.fiche); }
    if ((x = c('[data-info]'))) return ouvre(x.dataset.info);
    if ((x = c('[data-play]'))) return joue(x.dataset.play);
    if ((x = c('[data-cons]'))) { const t = T.get(x.dataset.cons); return t && conseil(t); }
    if ((x = c('[data-duo]'))) { B.duo(); return joue(x.dataset.duo); }

    if ((x = c('[data-ep]'))) { const [id, s, n] = x.dataset.ep.split('|'); return joue(id, { s: +s, e: +n }); }
    if ((x = c('[data-evi]'))) { evI = x.dataset.evi; return montre({ garde: 1 }); }
    if ((x = c('[data-evv]'))) return evJoue(x.dataset.evv);
    if ((x = c('[data-lect]'))) return joueV(x.dataset.lect);
    if ((x = c('[data-mkf]'))) { mkF = x.dataset.mkf; if (mkD) mkD(); return; }
    if ((x = c('[data-yt]'))) { const f = document.createElement('div'); f.className = 'yt'; f.innerHTML = `<button class="x" aria-label="Fermer">${I.close}</button><iframe allow="autoplay; fullscreen" allowfullscreen src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(x.dataset.yt)}?autoplay=1&hl=fr"></iframe>`; f.onclick = () => f.remove(); S.appendChild(f); return; }
    if ((x = c('#simmore'))) { x.classList.toggle('open', $('#sim').classList.toggle('open')); return; }
    if ((x = c('[data-tout]'))) { tout = { nom: x.dataset.nom, source: R.get(x.dataset.tout).source }; return va('tout'); }
    if ((x = c('[data-nt]'))) { fermeMenus(); return B.notifs().ouvre(x.dataset.nt); }
    if (c('[data-nton]')) return B.notifs().active().then(() => dessCl($('#bellmenu')));
    if (c('[data-ntr]')) { ntR ^= 1; return dessCl($('#bellmenu')); }
    if ((x = c('[data-ntk]'))) { const on = x.getAttribute('aria-pressed') !== 'true'; x.setAttribute('aria-pressed', on); return B.notifs().regle(x.dataset.ntk, on); }
    if ((x = c('[data-tpf]'))) { $$('[data-tpf]').forEach(b => { b.classList.toggle('on', b === x); b.setAttribute('aria-pressed', b === x); }); const v = $('#tpv'); v.innerHTML = vueTop(x.dataset.tpf); anime(v); return; }
    if ((x = c('[data-plat]'))) return va('plat:' + x.dataset.plat);
    if ((x = c('[data-dot]'))) return diapo(+x.dataset.dot);
    if (c('#gbtn')) { const g = $('#gpop'); g.hidden = !g.hidden; if (!g.hidden) setTimeout(() => g.scrollIntoView({ block: 'nearest', behavior: 'instant' }), 40); return; }
    if ((x = c('[data-genre]'))) { genre[ou === 'series' ? 'tv' : 'movie'] = x.dataset.genre; return montre(); }
    if ((x = c('[data-q]'))) { qi.value = q = x.dataset.q; ou = 'recherche'; return montre(); }
    if (c('[data-encore]')) return montre();
    if (c('[data-quit]')) return B.quitter(); if (c('[data-tele]')) { fermeMenus(); return B.tele(); }
    if ((x = c('[data-avis]'))) { const a = x.dataset.avis; fermeMenus(); return a === 'link' ? B.lier() : a === 'off' ? va('hors-ligne') : B.rafraichir(); }
    if ((x = c('[data-go]'))) return va(x.dataset.go);
    if ((x = c('[data-dk]'))) return B.disqueFait(x.dataset.dk);
    if ((x = c('.card[data-g]'))) return B.jouerGarde(x.dataset.g);
    if ((x = c('.card[data-c]'))) { const k = cartes[+x.dataset.c]; return k.fiche ? ouvreK(k) : B.jouer(k, {}); }
    /* un film ou une série ouvre sa fiche ; « Lecture » le lance */
    if ((x = c('.card[data-id]'))) return ouvre(x.dataset.id);
  });
  function fermeDd() { const L = $$('.ddp:not([hidden])'); L.forEach(p => { p.hidden = true; p.previousElementSibling.setAttribute('aria-expanded', false); }); return L.length > 0; }
  /* de temps en temps (2 fois par jour) : la VF des films récents est-elle arrivée dans tes add-ons ? un par un, jamais pendant un film */
  async function surveille() {
    if (!B.compte() || navigator.onLine === false || Date.now() - LS.get('vfAt', 0) < 12 * 36e5) return; LS.set('vfAt', Date.now()); await sorties();
    for (const t of await idsL(B.guette())) { if (vfC(t) === 1 || auCine(t)) continue; while (!B.visible() || document.hidden) await attends(5000); await vfDe(t); await attends(1500); }
    for (const r of [...[...NUM.values()].slice(0, 14), ...[...CINE.values()].slice(0, 10)]) { const t = titre({ ...r, release_date: '' }, 'movie'); if (!t || vfC(t) === 1) continue; while (!B.visible() || document.hidden) await attends(5000); if (await vfDe(t) === 0) $$(`.rail .card[data-id="${t.id}"]`).forEach(k => { if (!k.closest('[data-row="list"]')) k.remove(); }); await attends(1500); }
  }
  /* les films de l'année, vérifiés un par un et seulement quand tu ne touches à rien depuis 3 secondes : jamais pendant que tu te balades, jamais pendant un film */
  let geste = Date.now(); ['pointermove', 'pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(e => hote.addEventListener(e, () => { geste = Date.now(); }, { passive: true }));
  const libre = async () => { while (!B.visible() || document.hidden || Date.now() - geste < 3000) await attends(1500); };
  /* un film trouvé rejoint la rangée tout de suite, sauf si elle devait apparaître sous tes yeux et faire sauter la page */
  function montre4(t) { const s = $('[data-row="an4"]'), tr = s && $('.track', s); if (!tr || $('.fant', tr) || $(`.card[data-id="${t.id}"]`, tr)) return; if (s.hidden) { const y = (s.previousElementSibling || s).getBoundingClientRect().bottom; if (y > 0 && y < innerHeight) return; } tr.insertAdjacentHTML('beforeend', carteL(t, tr.children.length)); s.hidden = false; flèches($('.rail', s)); }
  async function surveille4() {
    if (!B.compte() || navigator.onLine === false) return; await libre(); const L = await candidats4(), J = LS.get('vf4', {}); if (J.j !== jour()) { J.j = jour(); J.n = 0; } let rate = 0;
    for (const t of L) { const x = VF[t.id]; if (auCine(t) || (x && x[4] != null && Date.now() - x[1] < (x[4] ? 14 : 3) * 864e5)) continue; if (J.n >= 90 || rate > 2) return; await libre(); if (navigator.onLine === false) return; J.n++; LS.set('vf4', J);
      const r = await Promise.resolve(B.sources(carteDe(t, { tout: 1 }))).catch(() => null); if (r) { rate = 0; r.tout = 1; vfNote(t, r); if (ok4(t)) montre4(t); } else rate++; await attends(2200); }
  }
  setTimeout(() => surveille().catch(() => { }).then(() => surveille4()).catch(() => { }), 20000);
  S.addEventListener('change', e => { const t = e.target; if (t.id === 'lmt') { langue.mt = t.value; if (/date/.test(langue.tri)) langue.tri = 'popularity.desc'; } else if (t.id === 'll') langue.l = t.value; else if (t.id === 'lt') langue.tri = t.value; else return; montre({ garde: 1 }); });
  S.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]:not(button)')) { e.preventDefault(); e.target.click(); } else if (e.target === qi) { e.stopPropagation(); if (e.key === 'Escape') $('#qx').click(); } });

  const badge2 = () => { const n = B.gardes().filter(g => !g.fini && !g.err).length, b = $('#dlbd'); b.hidden = !n; b.textContent = n || ''; };
  va(navigator.onLine === false ? 'hors-ligne' : 'accueil'); badge2(); const ne = Date.now(); if (!B.choisi() && B.profs().length > 1) porte();
  return {
    /* la liste des profils vient d'arriver (ou de changer) */
    profils() { const a = $('#me .av'); if (a) a.outerHTML = ava(quel()); if (gate.hidden) { if (!B.choisi() && B.profs().length > 1 && Date.now() - ne < 8000 && modal.hidden && chx.hidden && ou === 'accueil' && B.visible()) porte(); } else if (gate.dataset.e === 'porte') { if (B.profs().length > 1) porte(); else gate.hidden = true; } else if (gate.dataset.e === 'gerer') gerer(); },
    /* 🔄 la mise à jour toute seule : où on en est (occ = pas maintenant), et y revenir */
    ici: () => ({ ou, g: { ...genre }, y: Math.round(hote.scrollTop), occ: !modal.hidden || !chx.hidden || !gate.hidden || !qz.hidden || /^(tout|recherche)/.test(ou) || $$('video,audio').some(m => !m.paused && !m.muted && m.volume > 0) }),
    revenir(o) { Object.assign(genre, o.g || {}); gate.hidden = true; if (o.ou !== ou) { avant = ou = o.ou; montre(); } const max = Date.now() + 8000; let non = 0; ['wheel', 'pointerdown', 'touchstart', 'keydown'].forEach(k => hote.addEventListener(k, () => { non = 1; }, { once: true, passive: true })); (function d(n) { if (non) return; const ok = Math.abs(hote.scrollTop - o.y) < 5; if (!ok) hote.scrollTop = o.y; if ((n = ok ? n + 1 : 0) < 14 && Date.now() < max) setTimeout(d, 120, n); })(0); },
    profil, aller(k) { gate.hidden = true; ferme(); va(k); }, ouvrir: k => { gate.hidden = true; return ouvreK(k); },
    /* les rangées à toi se remettent à jour sans recharger la page */
    vu: traits, donnees(d) { const D0 = D, sg = L => L.map(c => [c.tt, c.tmdb, c.vid, c.name, c.sub, c.pc].join('|')).join('¦'); D = { ...D, ...d }; traits(); if (hero.vide && ou === 'accueil' && B.gouts().length) { hero.vide = false; bandeau(pourToi()); } D.encours.concat(D.reprendre).forEach(c => { const u = !c.dos && fonds.get((c.type === 'series' ? 'tv/' : 'movie/') + c.tmdb); if (u) c.dos = u; }); if (ou !== 'accueil') return; const p = $('.page'); if (!p) return; const change = [['resume', 'reprendre'], ['series', 'encours']].filter(([, q]) => sg(D0[q]) !== sg(D[q])).map(x => x[0]), neuf = document.createElement('div'); if (change.length) neuf.innerHTML = perso(); this.gardes();
      change.forEach(k => { const a = $(`[data-row="${k}"]`, p), b = $(`[data-row="${k}"]`, neuf); if (a && b) { const x = $('.track', a).scrollLeft; a.replaceWith(b); anime2(b); if (x) $('.track', b).scrollLeft = x; } }); const m = $('.avis', p); if (m) m.remove(); if (D.msg) $('#hero', p)?.insertAdjacentHTML('afterend', msg()); images(D.encours); },
    gardes() {
      badge2(); const L0 = B.gardes(), k0 = $('#dkb'); if (k0) { const x = barreD(); if (k0.dataset.x !== x) { k0.dataset.x = x; k0.innerHTML = x; } } $$('[data-dl]').forEach(b => { const [id, s, e] = b.dataset.dl.split('|'), t = T.get(id); if (!t) return; const g = gDe(t, +s || 0, +e || 0, L0), x = dlT(g); if (b.dataset.e !== x) { b.dataset.e = b.title = x; b.setAttribute('aria-label', x); b.innerHTML = b.matches('.circ') ? dlR(g) : dlI(g); b.classList.toggle('ok', !!(g && g.fini)); } });
      const L = B.gardes(), Z = $$('[data-row="garde"]'); if (!Z.length) { if (ou === 'hors-ligne' && L.length) montre(); return; }
      Z.forEach(a => { const C = $$('.card[data-g]', a);
        if (L.length && C.length === L.length && C.every((c, i) => c.dataset.g === L[i].id && c.matches('.att') === !L[i].fini && c.matches('.sd') === (L[i].dk === 2) && !!$('.pg', c) === !(L[i].fini && !L[i].vu))) { C.forEach((c, i) => { $('small', c).innerHTML = etatG(L[i]); const p = $('.pg i', c); if (p) p.style.width = (L[i].fini ? L[i].vu : pcG(L[i])) + '%'; }); return; }
        if (a.matches('.grid')) { if (L.length) a.innerHTML = L.map(carteG).join(''); else montre(); return; }
        const n = document.createElement('div'); n.innerHTML = rangeeS('Mes téléchargements', L, 'garde', carteG); const b = n.firstElementChild; a.replaceWith(b); anime2(b); });
    },
    jeux() { if (ou === 'jeux') { qGarde = 1; montre({ garde: 1 }); } },
    retour() { const y = $('.yt'); if (y) { y.remove(); return true; } if (!qz.hidden) { fermeQ(); return true; } if (fermeDd()) return true; if (!chx.hidden) { fermeChoix(); return true; } if (!gate.hidden) { if (gR) { gR(); return true; } if (!B.choisi()) return false; gate.hidden = true; return true; } if (!modal.hidden) { ferme(); return true; } if (ou !== 'accueil') { revient(); return true; } return false; },
    neuf() { ajoute(); },
    cloche() { gate.hidden = true; if ($('#bellmenu').hidden) $('#bell').click(); }, video(k, n) { joueV('yt:' + k, { n, fr: 1 }); },
    toast, va, choix, racine: S,
    /* 📺 ce dont l'interface télé a besoin (nocta/tele.mjs) */
    tele: { pointe: e => pointe && pointe(e), S, hote, T, IMG, details, meta, dVF, titreK, joue, toast, cartes: () => cartes, ou: () => ou, q: () => q, cle: () => ou + '|' + (ou === 'recherche' ? q : JSON.stringify(genre)), recule: () => dosR,
      /* une belle image pour ce qui n'est pas un titre : le premier titre connu de l'univers ou de la plateforme */
      async fondDe(d) { const [k, id] = String(d.va || '').split(':'), u = k === 'univ' && UNIVERS.find(x => x.id === id), f = u ? sourceU(u.r[0]) : d.plat ? decouvre('tv', { with_watch_providers: d.plat, watch_region: 'FR', 'vote_count.gte': 50 }) : null; if (k === 'saga') { const s = await uneSaga(id).catch(() => null); return s && s.f ? s.f : ''; } const L = f ? (await f(1)).L : [], t = L.filter(t => t.dos).sort((x, y) => (y.votes || 0) - (x.votes || 0))[0]; return t ? t.dos : ''; },
      cherche(w) { w = w.trim(); if (ou !== 'recherche') retiens(); q = qi.value = w; ou = 'recherche'; dosR = false; montre(); } }
  };
  function anime2(s) { $$('.rail', s).forEach(x => { const t = $('.track', x); t.addEventListener('scroll', () => ecritF(litF(t)), { passive: true }); flèches(x); $('.nv.l', x).onclick = () => t.scrollBy({ left: -t.clientWidth * .9, behavior: 'smooth' }); $('.nv.r', x).onclick = () => t.scrollBy({ left: t.clientWidth * .9, behavior: 'smooth' }); }); }
}
