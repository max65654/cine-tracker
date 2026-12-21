/* ▶ Mon Netflix, refait comme NOCTA streaming (demandé le 21/12/2026) : mêmes écrans, mêmes couleurs, mais avec de vrais films et séries (TMDB).
   Tout vit dans un « shadow root » : rien ici ne peut toucher au reste du tracker, et inversement.
   B = le pont donné par index.html (ta liste, tes lectures Stremio, le lecteur, les films gardés hors ligne). */
const IMG = 'https://image.tmdb.org/t/p/';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (d, v = '0 0 24 24') => `<svg viewBox="${v}" aria-hidden="true"><path d="${d}"/></svg>`;
const TH = 'M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z';
const I = {
  play: svg('M6 4l15 8-15 8z'), plus: svg('M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z'), check: svg('M9 16.2l-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z'),
  thumb: svg(TH), down: `<svg viewBox="0 0 24 24" style="transform:rotate(180deg)" aria-hidden="true"><path d="${TH}"/></svg>`,
  love: `<svg viewBox="0 0 32 24" style="width:1.3em" aria-hidden="true"><path transform="translate(0 3) scale(.85)" d="${TH}"/><path transform="translate(11 0) scale(.85)" d="${TH}"/></svg>`,
  chev: svg('M7.4 8.6L12 13.2l4.6-4.6L18 10l-6 6-6-6z'), left: svg('M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z'), right: svg('M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z'),
  close: svg('M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z'),
  bell: svg('M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7C7.6 5.4 6 7.9 6 11v5l-2 2v1h16v-1l-2-2z'),
  info: svg('M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z'),
  loupe: svg('M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 9.5 16a6.5 6.5 0 0 0 4.2-1.6l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z'),
  crayon: svg('M3 17.2V21h3.8L17.8 10 14 6.2 3 17.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.8 20.7 7z'),
  gens: svg('M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0h-1c1.2.8 2 2 2 3.5V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z'),
  tri: svg('M7 10l5 5 5-5z'), dl: svg('M11 3h2v9.2l3.3-3.3 1.4 1.4L12 16l-5.7-5.7 1.4-1.4 3.3 3.3zM4 18h16v2H4z'), src: svg('M4 5h16v3H4zm0 5.5h16v3H4zM4 16h10v3H4zm13-1l5 3-5 3z')
};
const GF = { 28: 'Action', 12: 'Aventure', 16: 'Animation', 35: 'Comédie', 80: 'Policier', 99: 'Documentaire', 18: 'Drame', 10751: 'Famille', 14: 'Fantastique', 36: 'Histoire', 27: 'Horreur', 10402: 'Musique', 9648: 'Mystère', 10749: 'Romance', 878: 'Science-fiction', 53: 'Thriller', 10752: 'Guerre', 37: 'Western' };
const GS = { 10759: 'Action et aventure', 16: 'Animation', 35: 'Comédie', 80: 'Policier', 99: 'Documentaire', 18: 'Drame', 10751: 'Famille', 10762: 'Enfants', 9648: 'Mystère', 10764: 'Téléréalité', 10765: 'SF et fantastique', 10768: 'Guerre et politique', 37: 'Western' };
const LANGUES = { ko: 'Coréen', ja: 'Japonais', fr: 'Français', en: 'Anglais', es: 'Espagnol', it: 'Italien', de: 'Allemand', pt: 'Portugais', tr: 'Turc', hi: 'Hindi', zh: 'Chinois', th: 'Thaï', da: 'Danois', sv: 'Suédois', no: 'Norvégien', pl: 'Polonais', nl: 'Néerlandais', ar: 'Arabe' };
const PLATEFORMES = [[8, 'NETFLIX', '#3a0509', '#b20710', 'Le catalogue français'], [337, 'DISNEY+', '#04143f', '#1a56c4', 'Marvel, Star Wars, Pixar'], [119, 'PRIME VIDEO', '#04263a', '#0a86c2', 'Films et séries Amazon'], [1899, 'HBO MAX', '#17062f', '#6a2be0', 'HBO, Warner, DC'], [350, 'APPLE TV+', '#0c0c0f', '#5a5a66', 'Les originaux Apple'], [381, 'CANAL+', '#050505', '#3a3a3a', 'Cinéma et créations']];
const nonLatin = /[Ͱ-ϿЀ-ӿ֐-׿؀-ۿऀ-ॿ฀-๿぀-ヿ㐀-鿿가-힯]/;
const jour = () => new Date().toISOString().slice(0, 10);
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('nocta.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nocta.' + k, JSON.stringify(v)); } catch { } } };
const dur = m => m ? (m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`) : '';
const octets = n => n > 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' Go' : Math.round(n / 1e6) + ' Mo';
const TEINTES = ['#e8483f', '#2f7de1', '#2fa36b', '#c78a1d', '#8a4fd6'];   /* la couleur de chaque profil */
const ava = x => `<span class="av" style="background:${TEINTES[(x.c || 0) % TEINTES.length]}">${esc((x.n || '★').charAt(0).toUpperCase())}</span>`;
const dateFr = d => { try { return new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return d; } };

export async function monter(hote, B) {
  const rc = await fetch(new URL('style.css' + new URL(import.meta.url).search, new URL('.', import.meta.url))); if (!rc.ok) throw new Error('style');
  const css = await rc.text(), S = hote.shadowRoot || hote.attachShadow({ mode: 'open' }), moi = () => { try { return B.nom() || ''; } catch { return ''; } };
  if (!document.getElementById('nocta-fonts')) { const l = document.createElement('link'); l.id = 'nocta-fonts'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800;900&family=Archivo+Black&family=Bebas+Neue&family=Anton&display=swap'; document.head.appendChild(l); }
  const ONG = [['accueil', 'Accueil'], ['series', 'Séries'], ['films', 'Films'], ['ma-liste', 'Ma liste'], ['hors-ligne', 'Mes téléchargements'], ['nouveautes', 'Nouveautés'], ['langues', 'Langues']];
  const quel = () => B.profs().find(p => p.on) || { id: 'moi', n: moi(), c: 0 };
  S.innerHTML = `<style>${css}</style><div id="app"><header id="nav"><a class="logo" data-go="accueil" role="button" tabindex="0" aria-label="NOCTA, accueil">NOCTA</a>
    <nav class="tabs" id="tabs">${ONG.map(([k, n]) => `<a data-go="${k}" role="button" tabindex="0">${n}</a>`).join('')}</nav>
    <button class="browse" id="browse">Parcourir ${I.tri}</button>
    <div class="search" id="search"><button class="sbtn ic" id="sbtn" aria-label="Rechercher">${I.loupe}</button><input id="q" type="search" placeholder="Rechercher un film, une série…" autocomplete="off" aria-label="Rechercher un film ou une série"></div>
    <div class="tools"><button class="ic" id="dlb" data-go="hors-ligne" aria-label="Mes téléchargements" title="Mes téléchargements">${I.dl}<span class="bd" id="dlbd" hidden></span></button>
      <button class="ic" id="bell" aria-label="Nouveautés du jour">${I.bell}<span class="bd" id="bd" hidden></span></button>
      <button class="me" id="me" aria-label="Menu">${ava(quel())}${I.tri}</button>
      <button class="ic" id="quit" aria-label="Retour au Ciné Tracker" title="Retour au Ciné Tracker">${I.close}</button></div>
    <div class="menu nav2" id="nav2" hidden></div><div class="menu bell" id="bellmenu" hidden></div><div class="menu" id="memenu" hidden></div></header>
    <main id="view"></main><footer class="foot">Films, séries, images et notes : données TMDB. Tops : Netflix France. Les sources viennent des add-ons de ton compte Stremio.</footer></div>
    <div id="hover"></div><div id="modal" class="ov" hidden></div><div id="choix" class="ov" hidden></div><div id="gate" class="gate" hidden></div><div id="toast" role="status" aria-live="polite"></div>`;
  const $ = (s, r = S) => r.querySelector(s), $$ = (s, r = S) => [...r.querySelectorAll(s)];
  const vue = $('#view'), hov = $('#hover'), modal = $('#modal'), qi = $('#q'), fin = matchMedia('(hover:hover) and (pointer:fine)');
  let ou = 'accueil', avant = 'accueil', q = '', uni = 'all', tour = 0, D = { reprendre: [], encours: [], msg: null }, tops = null, tT = 0;
  const genre = { movie: '', tv: '' }, langue = { l: 'ko', mt: 'tv', tri: 'popularity.desc' }, cleN = () => { const p = quel(); return 'notes' + (p.id === 'moi' ? '' : '|' + p.id); };
  let notes = LS.get(cleN(), {});
  const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('on'), 2600); };

  /* ---------- le catalogue ---------- */
  const memo = new Map(), T = new Map(), R = new Map();
  function api(chemin, p = {}) {
    const u = new URL('https://api.themoviedb.org/3/' + chemin); u.searchParams.set('api_key', B.cle); u.searchParams.set('language', 'fr-FR');
    for (const k in p) if (p[k] !== '' && p[k] != null) u.searchParams.set(k, p[k]);
    const k = u.href; if (memo.has(k)) return memo.get(k);
    const go = n => fetch(k).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).catch(e => n > 1 && navigator.onLine !== false ? new Promise(ok => setTimeout(ok, 1200)).then(() => go(n - 1)) : Promise.reject(e));
    const pr = go(3).catch(e => { memo.delete(k); throw e; }); memo.set(k, pr); return pr;
  }
  function titre(r, mt) {
    mt = r.media_type || r.mt || mt; if (mt !== 'movie' && mt !== 'tv' || !r.id || r.adult) return null;
    const id = mt + '_' + r.id, d = r.release_date || r.first_air_date || r.d || '', G = mt === 'tv' ? GS : GF;
    let t = T.get(id); if (!t) T.set(id, t = { id, mt, tid: r.id });
    const n = r.title || r.name || r.t; if (n && (!t.n || nonLatin.test(t.n))) t.n = n;
    t.dos ||= r.backdrop_path || r.b || ''; t.aff ||= r.poster_path || r.p || ''; t.syn ||= r.overview || r.ov || ''; t.note ||= r.vote_average || 0; t.votes ||= r.vote_count || 0;
    if (d && (!t.date || !/-01-01$/.test(d))) { t.date = d; t.y = d.slice(0, 4); }
    if (r.genre_ids) t.g = r.genre_ids.map(x => G[x]).filter(Boolean); t.g ||= [];
    t.bientot = mt === 'movie' && t.date > jour(); t.neuf = t.date && !t.bientot && Date.now() - Date.parse(t.date) < 45 * 864e5;
    return t;
  }
  const propre = L => L.filter(t => t && t.n && !nonLatin.test(t.n) && (t.dos || t.aff) && notes[t.id] !== 1);
  const page = (chemin, p, mt) => n => api(chemin, { ...p, page: n }).then(j => ({ L: propre((j.results || []).map(r => titre(r, mt))), fin: n >= Math.min(j.total_pages || 1, 500) }));
  const decouvre = (mt, p = {}) => page('discover/' + mt, { sort_by: 'popularity.desc', 'vote_count.gte': 60, include_adult: 'false', ...p }, mt);
  const fixe = f => n => n > 1 ? Promise.resolve({ L: [], fin: true }) : Promise.resolve(f()).then(L => ({ L, fin: true }));
  const melange = (...F) => n => Promise.all(F.map(f => f(n).catch(() => ({ L: [], fin: true })))).then(A => { const L = []; for (let i = 0; A.some(a => a.L[i]); i++) A.forEach(a => a.L[i] && L.push(a.L[i])); return { L, fin: A.every(a => a.fin) }; });
  const lesTops = () => tops ||= fetch('tops.json?n=' + Math.floor(Date.now() / 9e5), { cache: 'no-cache' }).then(r => r.json()).catch(() => { tops = null; return {}; });
  const top10 = mt => fixe(() => lesTops().then(j => ((j.nfday || {})[mt === 'tv' ? 'tv' : 'films'] || []).slice(0, 10).map(r => { const t = titre(r, mt); if (t) t.rang = r.r; return t; }).filter(Boolean)));

  /* ---------- fragments ---------- */
  const aListe = t => B.dansListe(t.id);
  const btnListe = t => `<button class="circ${aListe(t) ? ' on' : ''}" data-liste="${t.id}" title="${aListe(t) ? 'Dans ta liste' : 'Ajouter à Ma liste'}" aria-label="${aListe(t) ? 'Dans ta liste' : 'Ajouter à Ma liste'}">${aListe(t) ? I.check : I.plus}</button>`;
  const icN = v => v === 1 ? I.down : v === 3 ? I.love : I.thumb;
  const btnNote = t => `<span class="rate"><button class="circ${notes[t.id] ? ' on' : ''}" data-rate="${t.id}" title="Évaluer" aria-label="Évaluer">${icN(notes[t.id])}</button><span class="rp" hidden>${[[1, 'Pas pour moi'], [2, 'J’aime'], [3, 'J’adore']].map(([v, l]) => `<button data-rv="${t.id}|${v}" title="${l}" aria-label="${l}" class="${notes[t.id] === v ? 'on' : ''}">${icN(v)}</button>`).join('')}</span></span>`;
  /* l'état d'un téléchargement (film ou épisode), le même partout */
  const pcG = g => g.total ? Math.min(100, Math.floor(g.got / g.total * 100)) : 0;
  const gDe = (t, s, e, L = B.gardes()) => L.find(g => +g.card.tmdb === +t.tid && (g.card.type === 'series') === (t.mt === 'tv') && (!s || String(g.card.vid).endsWith(`:${s}:${e}`)));
  const dlT = g => !g ? 'Télécharger' : g.fini ? '✓ Téléchargé' : g.err ? '⚠️ Relancer' : g.actif ? pcG(g) + ' %' : g.pause ? 'En pause' : 'En attente';
  const dlI = g => `${g && (g.fini || g.err) ? '' : I.dl}<span>${dlT(g)}</span>`;
  const btnDl = (t, cl, s, e, L) => { const g = gDe(t, s, e, L); return `<button class="${cl} dlt${g && g.fini ? ' ok' : ''}" data-dl="${t.id}|${s || ''}|${e || ''}" data-e="${dlT(g)}" title="${g ? 'Mes téléchargements' : 'Télécharger sur cet appareil, pour regarder sans réseau'}">${dlI(g)}</button>`; };
  const typeL = t => t.mt === 'tv' ? 'Série' : 'Film';
  const longueur = t => t.mt === 'tv' ? (t.saisons ? (t.saisons > 1 ? t.saisons + ' saisons' : '1 saison') : '') : dur(t.min);
  const meta = t => [typeL(t), t.g && t.g[0], t.y, longueur(t)].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('<i>•</i>') + (t.age ? `<span class="age">${esc(t.age)}</span>` : '');
  const visu = (t, w = 'w780') => t.dos ? IMG + w + t.dos : t.aff ? IMG + 'w500' + t.aff : '';
  const im = (u, alt = '') => u ? `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="this.remove()">` : '';
  const badge = t => t.bientot ? `<span class="bdg">${esc(dateFr(t.date))}</span>` : t.neuf ? '<span class="bdg">Nouveauté</span>' : '';
  const dit = t => esc((t.mt === 'tv' ? 'Voir les épisodes de ' : 'Lancer ') + t.n);
  const carteL = t => `<div class="card" data-id="${t.id}" data-name="${esc(t.n)}" tabindex="0" role="button" aria-label="${dit(t)}">${im(visu(t))}${t.rang ? '<span class="t10">TOP<b>10</b></span>' : ''}<span class="lb">${esc(t.n)}</span>${badge(t)}<button class="inf" data-info="${t.id}" aria-label="Plus d’infos sur ${esc(t.n)}">${I.info}</button></div>`;
  const carteP = t => `<div class="card port" data-id="${t.id}" data-name="${esc(t.n)}" tabindex="0" role="button" aria-label="${dit(t)}">${im(t.aff ? IMG + 'w342' + t.aff : visu(t))}${badge(t)}<button class="inf" data-info="${t.id}" aria-label="Plus d’infos sur ${esc(t.n)}">${I.info}</button></div>`;
  const carteT = (t, i) => `<div class="card top" data-id="${t.id}" data-name="${esc(t.n)}" tabindex="0" role="button" aria-label="N°${i + 1} : ${esc(t.n)}"><svg class="num" viewBox="0 0 130 190" aria-hidden="true"><text x="${i === 9 ? -4 : 14}" y="176"${i === 9 ? ' style="font-size:150px;letter-spacing:-14px"' : ''}>${i + 1}</text></svg><div class="pw">${im(t.aff ? IMG + 'w342' + t.aff : visu(t))}</div><button class="inf" data-info="${t.id}" aria-label="Plus d’infos sur ${esc(t.n)}">${I.info}</button></div>`;
  /* cartes venues du tracker / de Stremio (reprise, séries en cours, hors ligne) */
  let cartes = [];
  const carteS = c => { const n = cartes.push(c) - 1; return `<div class="card nf22-card" data-c="${n}" data-name="${esc(c.name)}" tabindex="0" role="button" aria-label="${c.fiche ? 'Voir les épisodes de' : 'Reprendre'} ${esc(c.name)}">${im(c.dos || c.poster)}<span class="lb">${esc(c.name)}<small>${esc(c.sub || '')}</small></span>${c.pc ? `<span class="pg"><i style="width:${c.pc}%"></i></span>` : ''}<button class="inf" data-cinf="${n}" aria-label="Plus d’infos sur ${esc(c.name)}">${I.info}</button></div>`; };
  const etatG = g => g.fini ? ['✓ Téléchargé', g.q, octets(g.total)].filter(Boolean).join(' · ') : g.err ? '⚠️ ' + esc(g.err) : (g.actif ? '⬇ ' : g.pause ? 'En pause · ' : 'En attente · ') + pcG(g) + ' %' + (g.total ? ' sur ' + octets(g.total) : '');
  const carteG = g => `<div class="card gd${g.fini ? '' : ' att'}" data-g="${esc(g.id)}" data-name="${esc(g.card.name)}" tabindex="0" role="button" aria-label="${esc(g.card.name)}">${im(g.card.dos || g.card.poster)}<span class="lb">${esc(g.card.name)}<small>${etatG(g)}</small></span>${g.fini && !g.vu ? '' : `<span class="pg"><i style="width:${g.fini ? g.vu : pcG(g)}%"></i></span>`}<button class="inf" data-jette="${esc(g.id)}" aria-label="Supprimer ${esc(g.card.name)} de cet appareil">${I.close}</button></div>`;
  const rail = (cartesHtml, id) => `<div class="rail"><button class="nv l" aria-label="Précédent" disabled>${I.left}</button><div class="track"${id ? ` data-r="${id}"` : ''}>${cartesHtml}</div><button class="nv r" aria-label="Suivant">${I.right}</button></div>`;
  const fant = (cls = '') => Array(8).fill(`<div class="card ${cls} fant"></div>`).join('');
  let nR = 0;
  /* une rangée se remplit quand elle approche de l'écran, puis continue toute seule quand on arrive au bout */
  function rangee(nom, source, o = {}) { const id = 'r' + (++nR); R.set(id, { source, o, n: 0, L: [], fin: false }); return `<section class="row"${o.k ? ` data-row="${o.k}"` : ''} id="${id}"><h2>${esc(nom)}${o.tout ? `<span class="ex" data-tout="${id}" data-nom="${esc(nom)}">Tout explorer ›</span>` : ''}</h2>${rail(fant(o.t === 'P' ? 'port' : o.t === 'T' ? 'top' : ''), id)}</section>`; }
  const rangeeS = (nom, L, k, f = carteS) => `<section class="row" data-row="${k}"${L.length ? '' : ' hidden'}><h2>${esc(nom)}</h2>${rail(L.map(f).join(''))}</section>`;
  async function suite(id) {
    const r = R.get(id), z = tour; if (!r || r.occupe || r.fin) return; r.occupe = true; r.n++;
    let a; try { a = await r.source(r.n); } catch { a = null; }
    r.occupe = false; if (z !== tour && !r.o.reste) return;
    const tr = $(`[data-r="${id}"]`), sec = tr && tr.closest('.row'); if (!tr) return;
    if (!a) { r.n--; if (!r.L.length) sec.hidden = true; return; }
    const vu = new Set(r.L.map(t => t.id)), neuf = a.L.filter(t => !vu.has(t.id) && vu.add(t.id)); r.fin = a.fin || r.n > 25;
    if (r.n === 1) tr.innerHTML = '';
    const f = r.o.t === 'P' ? carteP : r.o.t === 'T' ? carteT : carteL; tr.insertAdjacentHTML('beforeend', neuf.map((t, i) => f(t, r.L.length + i)).join('')); r.L.push(...neuf);
    if (r.n === 1) sec.hidden = r.L.length < (r.o.min || 3) && r.fin; if (!r.fin && r.L.length < 12) return suite(id); flèches(tr.closest('.rail'));
  }
  const flèches = r => { const t = $('.track', r); $('.nv.l', r).disabled = t.scrollLeft < 5; $('.nv.r', r).disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 5; };
  const guet = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { guet.unobserve(e.target); const t = $('.track[data-r]', e.target); if (t) suite(t.dataset.r); } }), { root: hote, rootMargin: '700px 0px' });
  function anime(r) {
    $$('.row', r).forEach(s => guet.observe(s));
    $$('.rail', r).forEach(x => { const t = $('.track', x); t.addEventListener('scroll', () => { flèches(x); if (t.dataset.r && t.scrollLeft + t.clientWidth * 2 > t.scrollWidth) suite(t.dataset.r); }, { passive: true }); flèches(x);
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
    g.insertAdjacentHTML('beforeend', neuf.map(carteL).join('')); if (r.fin && !r.L.length) g.innerHTML = `<p class="empty">${r.vide}</p>`; else if (!r.fin && (r.L.length < 30 || pres(g))) suiteGrille(g);
  }

  /* ---------- le grand bandeau ---------- */
  let hero = { i: 0, timer: 0 };
  const bandeauVide = '<section class="hero" id="hero"><div class="att"></div></section>';
  const nomH = (t, tag = 'h2') => t.logo ? `<img class="lg" src="${IMG}w500${t.logo}" alt="${esc(t.n)}">` : `<${tag} class="lt caps" style="font-family:Anton,Impact,sans-serif">${esc(t.n)}</${tag}>`;
  async function bandeau(source, combien = 5) {
    const z = tour; let L; try { L = (await source(1)).L.filter(t => t.dos && t.syn && !t.bientot).slice(0, combien); await Promise.all(L.map(t => details(t).catch(() => { }))); } catch { L = []; }
    const el = $('#hero'); if (z !== tour || !el) return; if (!L.length) { el.remove(); return; }
    el.innerHTML = L.map((t, i) => `<div class="hs${i ? '' : ' on'}" data-id="${t.id}"><img class="bg" alt="" src="${IMG}w1280${t.dos}"${i ? ' loading="lazy"' : ''}><div class="hgrad"></div><div class="hinfo">${t.neuf ? '<span class="tag">Nouveauté</span>' : ''}${nomH(t)}<div class="meta">${meta(t)}</div><p>${esc(t.syn)}</p><div class="btns"><button class="btn w" data-play="${t.id}">${I.play} Lecture</button><button class="btn g" data-info="${t.id}">${I.info} Plus d’infos</button></div></div>${t.note ? `<div class="hawards"><span><b>★</b> ${t.note.toFixed(1).replace('.', ',')} / 10</span></div>` : ''}</div>`).join('') + (L.length > 1 ? `<div class="dots">${L.map((t, i) => `<button class="${i ? '' : 'on'}" data-dot="${i}" aria-label="Diapositive ${i + 1}"></button>`).join('')}</div>` : '');
    hero.i = 0; clearInterval(hero.timer); if (L.length > 1) hero.timer = setInterval(() => { if (B.visible() && !el.matches(':hover') && modal.hidden && !document.hidden) diapo((hero.i + 1) % L.length); }, 9000);
  }
  function diapo(i) { const el = $('#hero'); if (!el) return; $$('.hs', el).forEach((s, k) => s.classList.toggle('on', k === i)); $$('.dots button', el).forEach((d, k) => d.classList.toggle('on', k === i)); hero.i = i; }

  /* ---------- détails d'un titre (à la demande) ---------- */
  function details(t) {
    return t.det ||= api(`${t.mt}/${t.tid}`, { append_to_response: 'credits,images,videos,recommendations,external_ids,' + (t.mt === 'tv' ? 'content_ratings' : 'release_dates'), include_image_language: 'fr,en,null', include_video_language: 'fr,en' }).then(d => {
      titre({ ...d, media_type: t.mt, genre_ids: undefined }); t.g = (d.genres || []).map(g => g.name); t.min = d.runtime || (d.episode_run_time || [])[0] || 0; t.saisons = d.number_of_seasons || 0; t.liste = (d.seasons || []).filter(s => s.season_number > 0);
      const L = (d.images && d.images.logos) || [], l = L.find(x => x.iso_639_1 === 'fr' && !/svg$/.test(x.file_path)) || L.find(x => x.iso_639_1 === 'en' && !/svg$/.test(x.file_path)); t.logo = l ? l.file_path : '';
      const fr = t.mt === 'tv' ? ((d.content_ratings || {}).results || []).find(x => x.iso_3166_1 === 'FR') : (((d.release_dates || {}).results || []).find(x => x.iso_3166_1 === 'FR') || {}).release_dates?.find(x => x.certification);
      const a = fr && (fr.rating || fr.certification); t.age = a ? (/^\d+$/.test(a) ? a + '+' : a) : '';
      t.acteurs = ((d.credits || {}).cast || []).slice(0, 12).map(c => c.name); t.par = t.mt === 'tv' ? (d.created_by || []).map(c => c.name) : ((d.credits || {}).crew || []).filter(c => c.job === 'Director').map(c => c.name);
      t.videos = ((d.videos || {}).results || []).filter(v => v.site === 'YouTube').sort((a, b) => (b.iso_639_1 === 'fr') - (a.iso_639_1 === 'fr') || (b.type === 'Trailer') - (a.type === 'Trailer')).slice(0, 6);
      t.sim = propre(((d.recommendations || {}).results || []).map(r => titre(r, t.mt))).slice(0, 18); t.tt = (d.external_ids || {}).imdb_id || ''; t.vo = d.original_language; t.phrase = d.tagline || ''; return t;
    }).catch(e => { t.det = null; throw e; });
  }

  /* ---------- pages ---------- */
  const G = (mt, ids, p) => decouvre(mt, { with_genres: ids, ...p });
  const genres = mt => mt === 'movie'
    ? [['Films qui font monter l’adrénaline', '28'], ['À mourir de rire', '35'], ['Frissons garantis', '27'], ['Science-fiction et mondes parallèles', '878'], ['Thrillers sous tension', '53'], ['Aventure', '12'], ['Drames captivants', '18'], ['Policiers', '80'], ['Histoires d’amour', '10749'], ['Fantastique', '14'], ['Animation', '16'], ['Pour toute la famille', '10751'], ['Films de guerre', '10752'], ['Inspirés de l’Histoire', '36'], ['Westerns', '37'], ['Documentaires', '99']]
    : [['Séries d’action et d’aventure', '10759'], ['Séries policières', '80'], ['Science-fiction et fantastique', '10765'], ['Comédies', '35'], ['Drames captivants', '18'], ['Mystères à résoudre', '9648'], ['Animation et animés', '16'], ['Guerre et politique', '10768'], ['En famille', '10751'], ['Documentaires', '99'], ['Téléréalité', '10764']];
  const rangeesG = mt => genres(mt).map(([n, g]) => rangee(n, G(mt, g), { tout: 1 })).join('');
  const maListe = mt => fixe(async () => (await B.maListe()).filter(i => !mt || i.mt === mt).map(i => titre({ id: i.tid, media_type: i.mt, title: i.n, poster_path: i.aff, release_date: i.y ? i.y + '-01-01' : '' })).filter(Boolean));
  function enPlus(L) { L.forEach(t => { if (!t.dos) details(t).then(() => { $$(`.card[data-id="${t.id}"]`).forEach(c => { const x = $('img', c); if (x && t.dos && !c.matches('.port,.top')) x.src = visu(t); }); }).catch(() => { }); }); return L; }
  const listeImg = mt => n => maListe(mt)(n).then(a => ({ ...a, L: enPlus(a.L.slice(0, 60)) }));
  const recos = () => { const f = B.favoris().filter(x => x.tid).slice(0, 6); return f.length ? melange(...f.map(x => page(`${x.mt}/${x.tid}/recommendations`, {}, x.mt))) : page('trending/all/week', {}); };
  const perso = () => rangeeS(moi() ? 'Reprendre avec le profil de ' + moi() : 'Reprendre', D.reprendre, 'resume') + rangeeS('Mes téléchargements', B.gardes(), 'garde', carteG) + rangeeS('Mes séries en cours', D.encours, 'series');
  const msg = () => D.msg ? `<div class="avis">${esc(D.msg.t)} ${D.msg.b ? `<button class="btn w sq" data-avis="${D.msg.a}">${esc(D.msg.b)}</button>` : ''}</div>` : '';
  const pilule = () => `<div class="uni"><div role="tablist">${[['all', 'Pour vous'], ['movie', 'Cinéma'], ['tv', 'Séries'], ['anim', 'Animation']].map(([k, n]) => `<button role="tab" class="${uni === k ? 'on' : ''}" data-uni="${k}">${n}</button>`).join('')}</div></div>`;
  function bande() { return `<section class="pband"><div class="pbin"><div class="pbl"><h2 class="plogo">NOCTA<span>+</span></h2><div class="ptag">Les plus grands films</div><p>Les films les mieux notés de tous les temps, à lancer en un clic.</p><button class="btn w" data-go="legendes">Tout explorer</button></div>${rangee('', page('movie/top_rated', {}, 'movie'), { min: 1 }).replace(/^<section class="row"([^>]*)><h2><\/h2>/, '<section class="row"$1>')}</div></section>`; }
  const tuiles = () => `<section class="row"><div class="tiles">${PLATEFORMES.map(([id, n, a, b, s]) => `<button class="tile" data-plat="${id}" style="--a:${a};--b:${b};--c:#fff"><b>${n}</b><small>${s}</small></button>`).join('')}</div></section>`;
  const P = {
    accueil() {
      const s = uni === 'movie' ? page('trending/movie/week', {}, 'movie') : uni === 'tv' ? page('trending/tv/week', {}, 'tv') : uni === 'anim' ? melange(G('movie', '16'), G('tv', '16')) : page('trending/all/week', {});
      bandeau(s); let h = pilule() + bandeauVide + msg();
      if (uni === 'movie' || uni === 'tv') return h + rangee(uni === 'tv' ? 'Top 10 des séries aujourd’hui : France' : 'Top 10 des films aujourd’hui : France', top10(uni), { t: 'T' }) + rangeesG(uni);
      if (uni === 'anim') return h + rangee('Films d’animation', G('movie', '16'), { tout: 1 }) + rangee('Séries animées', G('tv', '16'), { tout: 1 }) + rangee('Animés japonais', G('tv', '16', { with_original_language: 'ja' }), { tout: 1 }) + rangee('Films japonais animés', G('movie', '16', { with_original_language: 'ja' }), { tout: 1 }) + rangee('Les mieux notés', G('movie', '16', { sort_by: 'vote_average.desc', 'vote_count.gte': 1500 }), { t: 'P' }) + rangee('En famille', G('movie', '16,10751'), { tout: 1 });
      const vu = B.dernier();
      return h + perso() + rangee('Ma liste', listeImg(), { min: 1, k: 'list' }) + rangee('Notre sélection pour vous', recos(), { t: 'P' }) + rangee('Films du moment', page('trending/movie/day', {}, 'movie'), { tout: 1, k: 'moment' })
        + rangee('Séries saluées par la critique à regarder sans modération', decouvre('tv', { sort_by: 'vote_average.desc', 'vote_count.gte': 1200 }), { tout: 1 }) + rangee('Top 10 des séries aujourd’hui : France', top10('tv'), { t: 'T', k: 'top-tv' }) + tuiles()
        + bande() + rangee('Pépites d’Asie', melange(decouvre('tv', { with_original_language: 'ko' }), decouvre('movie', { with_original_language: 'ko' }), decouvre('movie', { with_original_language: 'ja' })), { tout: 1 })
        + (vu ? rangee(`Parce que vous avez regardé ${vu.n}`, page(`${vu.mt}/${vu.tid}/recommendations`, {}, vu.mt)) : '') + rangee('Top 10 des films aujourd’hui : France', top10('movie'), { t: 'T', k: 'top-films' }) + rangeesG('movie').replace(/<section class="row" id="(r\d+)"><h2>Westerns[\s\S]*$/, '')
        + rangee('Cinéma français', decouvre('movie', { with_original_language: 'fr' }), { tout: 1 }) + rangee('Les grands classiques', decouvre('movie', { sort_by: 'vote_average.desc', 'vote_count.gte': 2500, 'primary_release_date.lte': '1999-12-31' }), { t: 'P', tout: 1 }) + rangeesG('tv');
    },
    series: () => type('tv'), films: () => type('movie'),
    nouveautes: () => `<div class="phead"><h1>Nouveautés les plus regardées</h1></div>` + rangee('Sorties récentes', decouvre('movie', { 'primary_release_date.lte': jour(), 'primary_release_date.gte': new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), 'vote_count.gte': 15 }), { tout: 1 }) + rangee('Nouvelles séries', decouvre('tv', { 'first_air_date.lte': jour(), 'first_air_date.gte': new Date(Date.now() - 150 * 864e5).toISOString().slice(0, 10), 'vote_count.gte': 8 }), { tout: 1 })
      + rangee('Top 10 des séries aujourd’hui : France', top10('tv'), { t: 'T' }) + rangee('Top 10 des films aujourd’hui : France', top10('movie'), { t: 'T' }) + rangee('Nouveaux épisodes', page('tv/on_the_air', {}, 'tv')) + rangee('Valent bien l’attente', decouvre('movie', { 'primary_release_date.gte': new Date(Date.now() + 864e5).toISOString().slice(0, 10), 'vote_count.gte': 0, region: 'FR' })),
    'ma-liste': () => `<div class="phead"><h1>Ma liste</h1></div>` + grille(listeImg(), 'Ta liste est vide. Appuie sur <b>+</b> sur un film pour le retrouver ici.'),
    'hors-ligne': () => { const L = B.gardes(); return `<div class="phead"><h1>Mes téléchargements</h1></div><p class="empty" style="padding-top:0">Ils sont rangés dans ton site, sur cet appareil, et se lancent même sans réseau. ${esc(B.place())}</p>` + (L.length ? `<div class="grid" data-row="garde">${L.map(carteG).join('')}</div>` : `<p class="empty">Rien pour l’instant. Ouvre un film ou une série, puis appuie sur <b>${I.dl} Télécharger</b>.</p>`); },
    langues: () => { const o = (L, v) => L.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join(''); return `<div class="phead"><h1>Explorer par langue</h1><label class="meta">Sélectionne tes préférences <select class="sel" id="lmt">${o([['tv', 'Séries'], ['movie', 'Films']], langue.mt)}</select></label><select class="sel" id="ll" aria-label="Langue">${o(Object.entries(LANGUES), langue.l)}</select><label class="meta">Trier par <select class="sel" id="lt">${o([['popularity.desc', 'Suggestions pour vous'], ['vote_average.desc', 'Les mieux notés'], [langue.mt === 'tv' ? 'first_air_date.desc' : 'primary_release_date.desc', 'Année de sortie']], langue.tri)}</select></label></div>` + grille(decouvre(langue.mt, { with_original_language: langue.l, sort_by: langue.tri, 'vote_count.gte': langue.tri === 'vote_average.desc' ? 200 : 10, [langue.mt === 'tv' ? 'first_air_date.lte' : 'primary_release_date.lte']: jour() })); },
    legendes: () => `<div class="phead"><h1>Les plus grands films</h1></div>` + grille(page('movie/top_rated', {}, 'movie')),
    recherche() {
      if (!q) return '<p class="empty" style="padding-top:30px">Tape un titre, un genre ou le nom d’une personne.</p>';
      const nq = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), k = nq(q), gm = Object.entries(GF).find(([, n]) => k.length > 2 && nq(n).startsWith(k)), gt = Object.entries(GS).find(([, n]) => k.length > 2 && nq(n).startsWith(k));
      const cherche = n => api('search/multi', { query: q, page: n, include_adult: 'false' }).then(async j => { const L = [], gens = []; (j.results || []).forEach(r => { if (r.media_type === 'person') gens.push(r); else L.push(titre(r)); });
        if (n === 1) for (const g of gens.slice(0, 2)) { try { const c = await api(`person/${g.id}/combined_credits`); L.push(...(c.cast || []).concat((c.crew || []).filter(x => x.job === 'Director')).filter(x => (x.vote_count || 0) > 80).sort((a, b) => b.vote_count - a.vote_count).slice(0, 40).map(r => titre(r))); } catch { L.push(...(g.known_for || []).map(r => titre(r))); } }
        return { L: L.filter(t => t && t.n && (t.dos || t.aff)), fin: n >= (j.total_pages || 1) }; });
      const srcs = [cherche]; if (gm) srcs.push(G('movie', gm[0])); if (gt) srcs.push(G('tv', gt[0]));
      return `<div class="srel" style="padding-top:24px">Explore aussi : ${['Comédie', 'Action', 'Thriller', 'Horreur', 'Science-fiction', 'Animation'].map(g => `<button data-q="${g}">${g}</button>`).join('')}</div>` + grille(srcs.length > 1 ? melange(...srcs) : cherche, `Ta recherche de « <b>${esc(q)}</b> » n’a donné aucun résultat. Essaie d’autres mots, un genre ou un acteur.`);
    }
  };
  function type(mt) {
    const g = genre[mt], tv = mt === 'tv', N = tv ? GS : GF;
    const tete = `<div class="phead"><h1>${tv ? 'Séries' : 'Films'}${g ? ` <span style="color:#808080">›</span> ${esc(N[g])}` : ''}</h1><div class="ddl"><button id="gbtn">${g ? esc(N[g]) : 'Genres'}</button><div class="pop" id="gpop" hidden>${g ? '<button data-genre="">Tous les genres</button>' : ''}${Object.entries(N).sort((a, b) => a[1].localeCompare(b[1], 'fr')).map(([k, n]) => `<button data-genre="${k}">${esc(n)}</button>`).join('')}</div></div></div>`;
    if (g) return tete + grille(G(mt, g));
    bandeau(page(`trending/${mt}/day`, {}, mt), 1);
    return tete + bandeauVide + rangee(`Top 10 des ${tv ? 'séries' : 'films'} aujourd’hui : France`, top10(mt), { t: 'T' }) + rangee('On pense que vous allez adorer…', page(`${mt}/popular`, {}, mt), { tout: 1 }) + rangee('Ma liste', listeImg(mt), { min: 1 }) + rangee('Les mieux notés', page(`${mt}/top_rated`, {}, mt), { t: 'P', tout: 1 }) + rangeesG(mt);
  }
  function montre(o = {}) {
    tour++; clearInterval(hero.timer); cacheHover(); fermeMenus(); R.clear(); cartes = [];
    const y = hote.scrollTop, k = ou.split(':'); let h;
    if (k[0] === 'tout') { const t = tout; h = t ? `<div class="phead"><h1>${esc(t.nom)}</h1></div>` + grille(t.source) : P.accueil(); }
    else if (k[0] === 'plat') { const p = PLATEFORMES.find(x => x[0] == k[1]), f = { with_watch_providers: p[0], watch_region: 'FR', 'vote_count.gte': 5 }; bandeau(decouvre('tv', f), 1); h = `<div class="phead"><h1>${p[1]}</h1></div>` + bandeauVide + rangee('Séries populaires', decouvre('tv', f), { tout: 1 }) + rangee('Films populaires', decouvre('movie', f), { tout: 1 }) + [['Action', 28, 10759], ['Comédies', 35, 35], ['Policiers', 80, 80], ['Science-fiction', 878, 10765], ['Animation', 16, 16], ['Drames', 18, 18]].map(([n, a, b]) => rangee(n, melange(G('movie', a, f), G('tv', b, f)), { tout: 1 })).join(''); }
    else h = (P[ou] || P.accueil)();
    vue.innerHTML = `<div class="page">${h}</div>`; anime(vue); $$('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.go === ou)); hote.scrollTop = o.garde ? y : 0; if (ou === 'accueil' && uni === 'all') images(D.encours);
  }
  let tout = null; const fonds = new Map();
  function images(L) {
    L.slice(0, 16).forEach(c => { if (c.dos || !c.tmdb) return; const k = (c.type === 'series' ? 'tv/' : 'movie/') + c.tmdb, pose = u => { if (!u) return; c.dos = u; const n = cartes.indexOf(c), e = n >= 0 && $(`.nf22-card[data-c="${n}"]`); if (!e) return; const i = $('img', e); if (i) i.src = u; else e.insertAdjacentHTML('afterbegin', im(u)); };
      if (fonds.has(k)) return pose(fonds.get(k)); api(k).then(d => { fonds.set(k, d.backdrop_path ? IMG + 'w780' + d.backdrop_path : ''); pose(fonds.get(k)); }).catch(() => { }); });
  }
  function va(k) { if (k !== 'recherche') { avant = k; if (qi.value) { qi.value = ''; q = ''; } } ou = k; montre(); }

  /* ---------- aperçu au survol ---------- */
  let hT = 0, hC = null;
  function montreHover(c) {
    const t = T.get(c.dataset.id); if (!t || !c.isConnected || !modal.hidden || !B.visible()) return;
    const r = c.getBoundingClientRect(), w = Math.max(310, Math.min(r.width * 1.5, 420)), L = hote.clientWidth, x = Math.max(8, Math.min(L - w - 10, r.left + r.width / 2 - w / 2)), hi = w * 9 / 16, y = Math.max(72, Math.min(innerHeight - hi - 205, r.top + r.height / 2 - hi / 2));
    const corps = () => `<div class="im" ${t.mt === 'tv' ? 'data-info' : 'data-play'}="${t.id}">${im(visu(t))}<span class="lb">${esc(t.n)}</span></div><div class="bx"><div class="btns"><button class="circ pl" data-play="${t.id}" title="Lecture" aria-label="Lecture">${I.play}</button>${btnListe(t)}${btnNote(t)}<button class="circ dn" data-info="${t.id}" title="Plus d’infos" aria-label="Plus d’infos">${I.chev}</button></div>${t.bientot ? '' : t.mt === 'tv' ? `<button class="hdl" data-info="${t.id}">${I.src} Voir les épisodes</button>` : btnDl(t, 'hdl')}<div class="meta">${t.age ? `<span class="age">${esc(t.age)}</span>` : ''}<span>${typeL(t)}</span><span>${esc(t.y || '')}</span><span>${esc(longueur(t))}</span>${t.q ? `<span class="hd">${esc(t.q)}</span>` : ''}</div><div class="tags">${(t.g || []).slice(0, 3).map(g => `<span>${esc(g)}</span>`).join('')}</div></div>`;
    hov.style.cssText = `left:${x}px;top:${y}px;width:${w}px;transform-origin:${r.left + r.width / 2 - x}px ${hi / 2}px`; hov.innerHTML = corps(); hC = c; requestAnimationFrame(() => hov.classList.add('on'));
    details(t).then(() => { if (hC === c && !$('.rp:not([hidden])', hov)) hov.innerHTML = corps(); }).catch(() => { });
  }
  function cacheHover() { clearTimeout(hT); hov.classList.remove('on'); hC = null; }
  S.addEventListener('mouseover', e => { if (!fin.matches) return; if (hov.contains(e.target)) { clearTimeout(hT); return; } const c = e.target.closest('.card[data-id]:not(.port)'); if (!c) { clearTimeout(hT); if (hC) cacheHover(); return; } if (c === hC) return; clearTimeout(hT); if (hC) cacheHover(); hT = setTimeout(() => montreHover(c), 500); });
  hov.addEventListener('mouseleave', cacheHover);
  hote.addEventListener('scroll', () => { if (hC) cacheHover(); $('#nav').classList.toggle('solid', hote.scrollTop > 10); }, { passive: true });

  /* ---------- la fiche « Plus d'infos » ---------- */
  let mT = null, mS = 1;
  const similaire = x => `<div class="sc" data-info="${x.id}" tabindex="0" role="button"><div class="im">${im(visu(x))}<em>${esc(x.y || '')}</em><span class="lb">${esc(x.n)}</span></div><div class="bx"><div class="top"><span>★ ${x.note ? x.note.toFixed(1).replace('.', ',') : '–'}</span>${btnListe(x)}</div><p>${esc(x.syn)}</p></div></div>`;
  function fiche(t) {
    const plein = !!t.acteurs, r = B.reprise(t), tv = t.mt === 'tv', po = tv ? B.position(t) : null;
    return `<div class="sheet${tv ? ' tv' : ''}" role="dialog" aria-modal="true" aria-label="${esc(t.n)}"><button class="x" data-ferme aria-label="Fermer">${I.close}</button><div class="mh">${t.dos ? `<img alt="" src="${IMG}w1280${t.dos}">` : ''}<div class="in">${nomH(t)}<div class="btns">${t.bientot ? `<span class="btn g sq">Sort le ${esc(dateFr(t.date))}</span>` : `<button class="btn w sq" data-play="${t.id}">${I.play} ${r || po ? 'Reprendre' : 'Lecture'}${tv ? ` S${po ? po.s : 1} ép. ${po ? po.e : 1}` : ''}</button>${tv ? `<button class="btn g sq" data-versep>${I.dl} Télécharger</button>` : btnDl(t, 'btn g sq')}<button class="btn g sq" data-choix="${t.id}">${I.src} Sources</button>`}${btnListe(t)}${btnNote(t)}</div></div></div>
      <div class="mb"><div class="cols"><div><div class="meta">${t.neuf ? '<span class="new">Nouveauté</span>' : ''}<span>${esc(t.y || '')}</span><span>${esc(longueur(t))}</span>${t.age ? `<span class="age">${esc(t.age)}</span>` : ''}<span class="hd" id="mq"${t.q ? '' : ' hidden'}>${esc(t.q || '')}</span>${t.note ? `<span>★ ${t.note.toFixed(1).replace('.', ',')}</span>` : ''}</div>${r ? `<div class="meta" style="margin-top:8px;color:#46d369">${esc(r)}</div>` : ''}${t.rang ? `<div class="meta" style="margin-top:14px;font-size:17px;font-weight:800"><span class="t10b">TOP 10</span>N°${t.rang} des ${t.mt === 'tv' ? 'séries' : 'films'} aujourd’hui</div>` : ''}<p>${esc(t.syn || 'Pas de résumé en français.')}</p></div>
        <div class="side">${plein ? `<div><span class="k">Distribution : </span>${esc(t.acteurs.slice(0, 4).join(', '))}</div>` : ''}<div><span class="k">Genres : </span>${esc((t.g || []).join(', '))}</div>${t.phrase ? `<div><span class="k">En une phrase : </span>${esc(t.phrase)}</div>` : ''}${B.fiche(t.id) ? `<div><button class="lien" data-fiche="${B.fiche(t.id)}">Voir ma fiche du tracker ›</button></div>` : ''}</div></div>
      ${t.mt === 'tv' && plein && t.liste.length ? `<section class="sec" id="epsec"></section>` : ''}
      ${plein && t.sim.length ? `<section class="sec"><h3>Titres similaires</h3><div class="sim cut" id="sim">${t.sim.map(similaire).join('')}</div><div class="morebar"><button class="circ more" id="simmore" aria-label="Afficher plus">${I.chev}</button></div></section>` : ''}
      ${plein && t.videos.length ? `<section class="sec"><h3>Bandes-annonces et plus</h3><div class="trl">${t.videos.map(v => `<button data-yt="${esc(v.key)}"><div class="im">${im('https://i.ytimg.com/vi/' + v.key + '/hqdefault.jpg')}<span class="pl">${I.play}</span></div>${esc(v.name)}</button>`).join('')}</div></section>` : ''}
      ${plein ? `<section class="sec about"><h3 style="justify-content:flex-start;gap:8px;font-weight:400">À propos de <b>${esc(t.n)}</b></h3>${t.par.length ? `<div><span class="k">${t.mt === 'tv' ? 'Création' : 'Réalisation'} : </span>${esc(t.par.join(', '))}</div>` : ''}<div><span class="k">Distribution : </span>${esc(t.acteurs.join(', '))}</div><div><span class="k">Langue originale : </span>${esc(LANGUES[t.vo] || t.vo || '')}</div></section>` : '<div class="spin"></div>'}</div></div>`;
  }
  /* toutes les saisons en boutons, tous les épisodes de la saison choisie : ▶ pour lancer, ⬇ pour télécharger */
  async function episodes(t, s) {
    mS = s; const el = $('#epsec'); if (!el) return; const suiv = t.liste[t.liste.findIndex(x => x.season_number === s) + 1];
    const tete = `<h3>Épisodes${t.liste.length > 1 ? `<small>${t.liste.length} saisons</small>` : ''}</h3>` + (t.liste.length > 1 ? `<div class="sais" role="tablist" aria-label="Saisons">${t.liste.map(x => `<button role="tab" aria-selected="${x.season_number === s}" class="${x.season_number === s ? 'on' : ''}" data-sais="${x.season_number}">Saison ${x.season_number}${x.episode_count ? `<small>${x.episode_count} ép.</small>` : ''}</button>`).join('')}</div>` : '');
    const pose = h => { el.innerHTML = tete + h; const p = $('.sais', el), b = p && $('.on', p); if (b) p.scrollLeft = b.offsetLeft - (p.clientWidth - b.offsetWidth) / 2; };
    el.style.minHeight = el.offsetHeight + 'px'; pose('<div class="spin" style="margin:30px auto"></div>'); let j = null; try { j = await api(`tv/${t.tid}/season/${s}`); } catch { }
    if (mT !== t || mS !== s || $('#epsec') !== el) return; el.style.minHeight = '';
    if (!j) return pose(`<p class="empty">📶 Les épisodes ne chargent pas. <button class="btn w sq" data-sais="${s}">Réessayer</button></p>`);
    const c = B.position(t), vus = B.vus(t, s), L = B.gardes(), E = j.episodes || [], prets = E.filter(e => !(e.air_date > jour()));
    pose((prets.length > 1 ? `<button class="btn g sq mini" data-toute="${prets.map(e => e.episode_number).join(',')}">${I.dl} Télécharger toute la saison ${s}</button>` : '') + `<ol class="eps">${E.map(e => { const n = e.episode_number, futur = e.air_date > jour(); return `<li class="${c && c.s === s && c.e === n ? 'cur' : ''}${vus[n] ? ' vu' : ''}" ${futur ? '' : `data-ep="${t.id}|${s}|${n}" tabindex="0" role="button" aria-label="Lancer l’épisode ${n}"`}><span class="n">${n}</span><div class="th">${im(e.still_path ? IMG + 'w300' + e.still_path : visu(t, 'w300'))}${futur ? '' : `<span class="pl">${I.play}</span>`}${vus[n] ? '<span class="dv">✓ Vu</span>' : ''}</div><div class="tx"><b><i>${n}. </i>${esc(e.name)}<span>${futur ? esc(dateFr(e.air_date)) : dur(e.runtime)}</span></b><p>${esc(e.overview || '')}</p>${futur ? '' : btnDl(t, 'btn g sq mini', s, n, L)}</div></li>`; }).join('') || '<li>Pas encore d’épisodes.</li>'}</ol>`
      + (suiv ? `<button class="btn g sq suiv" data-sais="${suiv.season_number}" data-haut>Saison ${suiv.season_number} ${I.right}</button>` : ''));
  }
  const versEp = () => { const e = $('#epsec'); if (e) modal.scrollTo({ top: modal.scrollTop + e.getBoundingClientRect().top - 14, behavior: 'smooth' }); };
  /* une carte du tracker ou de Stremio → sa fiche ici */
  async function ouvreK(k) {
    let mt = k.type === 'series' ? 'tv' : 'movie', id = +k.tmdb || 0; if (!id) { const f = await Promise.resolve(B.trouver(k)).catch(() => null); if (f) { mt = f.t; id = +f.id; } }
    const t = id ? titre({ id, media_type: mt, name: k.name, poster_path: (String(k.poster || '').match(/\/t\/p\/\w+(\/[\w-]+\.\w+)/) || [])[1] || '' }) : null;
    if (!t) { toast('📶 Je ne trouve pas la fiche de ce titre, réessaie dans un instant'); return; } if (k.tt) t.tt ||= k.tt; ouvre(t.id);
  }
  function ouvre(id) {
    const t = T.get(id); if (!t) return; cacheHover(); fermeMenus(); mT = t; modal.innerHTML = fiche(t); modal.hidden = false; modal.scrollTop = 0; $('.x', modal).focus({ preventScroll: true });
    if (!t.bientot) (t.mt === 'tv' || t.tt || t.tid ? B.sources(carteDe(t)) : Promise.resolve(null)).then(q => { if (!q) return; t.q = q.q; const e = $('#mq'); if (mT === t && e && q.q) { e.textContent = q.q; e.hidden = false; e.title = q.n + (q.n > 1 ? ' sources prêtes' : ' source prête'); } }).catch(() => { });
    const suite = () => { const c = B.position(t); if (t.mt === 'tv' && $('#epsec')) episodes(t, (c && t.liste.some(x => x.season_number === c.s) && c.s) || t.liste[0].season_number); };
    if (t.acteurs) suite(); else details(t).then(() => { if (mT === t) { modal.innerHTML = fiche(t); suite(); } }).catch(() => { const s = $('.mb .spin', modal); if (s) s.outerHTML = '<p class="empty">📶 Le reste de la fiche ne charge pas, réessaie dans un instant.</p>'; });
  }
  function ferme() { modal.hidden = true; modal.innerHTML = ''; mT = null; }

  /* ---------- menus ---------- */
  function fermeMenus() { ['#nav2', '#bellmenu', '#memenu'].forEach(m => { $(m).hidden = true; }); }
  const menu = (m, f) => { const e = $(m), o = e.hidden; fermeMenus(); if (o) { f(e); e.hidden = false; } };
  $('#browse').onclick = () => menu('#nav2', e => { e.innerHTML = ONG.map(([k, n]) => `<a data-go="${k}" role="button" class="${ou === k ? 'on' : ''}">${n}</a>`).join(''); });
  const neufs = () => lesTops().then(j => ((j.fr || {}).items || []).filter(x => x.d <= jour()).slice(0, 8));
  $('#bell').onclick = () => menu('#bellmenu', async e => { e.innerHTML = '<p style="padding:16px">…</p>'; const L = await neufs(); LS.set('vu', jour()); $('#bd').hidden = true; e.innerHTML = L.map(x => { const t = titre(x); return t ? `<button class="nt" data-info="${t.id}">${im(visu(t, 'w300'))}<div><b>${esc(x.w || 'Nouveau')}</b>${esc(t.n)}<br><small>Sorti le ${esc(dateFr(x.d))}</small></div></button>` : ''; }).join('') || '<p style="padding:16px">Rien de neuf aujourd’hui.</p>'; });
  neufs().then(L => { const n = L.filter(x => x.d === jour()).length; if (n && LS.get('vu', '') !== jour()) { $('#bd').textContent = n; $('#bd').hidden = false; } });
  $('#me').onclick = () => menu('#memenu', e => { const P = B.profs(); e.innerHTML = P.filter(p => !p.on).map(p => `<button class="it" data-prof="${p.id}">${ava(p)} ${esc(p.n)}</button>`).join('') + (B.comptes() ? `<button class="it" data-gerer>${I.crayon} Gérer les profils</button>` : '') + (P.length > 1 || B.comptes() ? '<hr>' : '') + `<button class="it" data-go="hors-ligne">${I.dl} Mes téléchargements</button><button class="it" data-go="ma-liste">${I.check} Ma liste</button><button class="it" data-avis="link">🟣 ${esc(B.compte() || 'Relier mon compte Stremio')}</button><hr><button class="it" data-quit>${I.close} Retour au Ciné Tracker</button>`; });
  $('#quit').onclick = () => B.quitter();
  /* ---------- recherche ---------- */
  let qT = 0;
  $('#sbtn').onclick = () => qi.focus();
  qi.addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => { q = qi.value.trim(); if (q) { ou = 'recherche'; montre(); } else if (ou === 'recherche') va(avant); }, 260); });

  /* ---------- « Qui est-ce ? » : chacun son profil, chacun sa reprise, sa liste et son tracker ---------- */
  const gate = $('#gate');
  function porte() {
    const P = B.profs(); gate.innerHTML = `<div><h1>Qui est-ce ?</h1><div class="ps">${P.map(p => `<button data-prof="${p.id}">${ava(p)}<span>${esc(p.n)}</span></button>`).join('')}</div>${B.comptes() ? `<button class="ger" data-gerer>Gérer les profils</button>` : ''}</div>`;
    cacheHover(); fermeMenus(); gate.hidden = false;
  }
  function gerer() {
    const L = B.comptes() || []; cacheHover(); fermeMenus(); gate.hidden = false;
    gate.innerHTML = `<div class="gg"><h1>Gérer les profils</h1><p>Un profil, c’est un compte du tracker. Ce que la personne regarde va dans <b>son</b> tracker, jamais dans le tien. Elle retrouve aussi « Mon Netflix » dans son compte.</p>${L.map(u => `<div class="gl">${ava({ n: u.n, c: 1 })}<b>${esc(u.n)}</b><button class="btn ${u.on ? 'g' : 'w'} sq" data-acces="${esc(u.uid)}|${u.on ? 0 : 1}">${u.on ? 'Retirer' : 'Ajouter'}</button></div>`).join('') || '<p>Aucun autre compte validé dans le tracker pour le moment.</p>'}<button class="btn w sq" data-gfin>Terminé</button></div>`;
  }
  /* on repart à neuf avec le profil choisi */
  function profil() { gate.hidden = true; gate.innerHTML = ''; notes = LS.get(cleN(), {}); const a = $('#me .av'); if (a) a.outerHTML = ava(quel()); D = { reprendre: [], encours: [], msg: null }; ferme(); uni = 'all'; va('accueil'); }
  async function prends(id) { gate.innerHTML = '<div class="spin"></div>'; gate.hidden = false; fermeMenus(); try { await B.prendre(id); } catch { } profil(); B.rafraichir(1); }

  /* ---------- choisir sa source, ou la version à garder ---------- */
  const chx = $('#choix'); let cO = null;
  function choix(o) {
    cO = o; const tete = (n, p) => `<button class="x" data-cferme aria-label="Fermer">${I.close}</button><h3>${esc(n)}</h3><p>${esc(p)}</p>`;
    chx.innerHTML = `<div class="chx" role="dialog" aria-modal="true" aria-label="${esc(o.sous)}">${tete(o.titre, o.sous)}<div class="spin" style="margin:34px auto"></div><p class="att2">Je demande à tes addons…</p></div>`; chx.hidden = false; chx.scrollTop = 0; $('.x', chx).focus({ preventScroll: true });
    o.attente.then(r => { if (cO !== o) return; $('.chx', chx).innerHTML = tete(r.titre, r.lignes.length ? o.sous : '') + (r.lignes.map((l, i) => `<button class="li" data-pris="${i}"><span class="qb${l.q === '4K' ? ' k' : ''}">${esc(l.q)}</span><span class="lt2"><b>${esc(l.t || 'Source')}${l.reco ? '<em>Conseillé</em>' : ''}</b><small>${esc(l.d)}</small></span></button>`).join('') || `<p class="vide">${esc(r.vide)}</p>`); })
      .catch(() => { if (cO === o) $('.chx', chx).innerHTML = tete(o.titre, '') + '<p class="vide">📶 Je n’arrive pas à joindre tes addons. Vérifie la connexion, puis réessaie.</p>'; });
  }
  function fermeChoix() { chx.hidden = true; chx.innerHTML = ''; cO = null; }

  /* ---------- lancer un titre : un clic = ça joue ---------- */
  const carteDe = (t, o = {}) => ({ tmdb: t.tid, type: t.mt === 'tv' ? 'series' : 'movie', tt: t.tt || '', name: t.n, poster: t.aff ? IMG + 'w500' + t.aff : '', dos: visu(t), s: o.s, e: o.e, id: t.id });
  const joue = (id, o = {}) => { const t = T.get(id); if (!t) return; cacheHover(); if (t.bientot) { ouvre(id); return; } const po = t.mt === 'tv' && !o.s && B.position(t); if (po) o = { ...o, s: po.s, e: po.e }; B.jouer(carteDe(t, o), o); };
  /* ⬇ : pas encore là → on choisit la version ; en route → pause ou reprise ; fini → on dit où c'est rangé */
  function telecharge(id, s, e) { const t = T.get(id), g = t && gDe(t, s, e); if (!t) return; if (!g) return joue(id, { garder: 1, s, e }); if (!g.fini) return B.jouerGarde(g.id); toast('✓ Déjà téléchargé : il est dans « Mes téléchargements »'); }
  S.addEventListener('click', e => {
    const c = s => e.target.closest(s); let x;
    if (!c('.rate')) $$('.rp').forEach(r => { r.hidden = true; });
    if (!c('.menu,#bell,#me,#browse')) fermeMenus();
    if (!c('.ddl') && $('#gpop')) $('#gpop').hidden = true;
    if (e.target === chx || c('[data-cferme]')) return fermeChoix();
    if ((x = c('[data-pris]'))) { const o = cO, i = +x.dataset.pris; fermeChoix(); return o && o.prend(i); }
    if (e.target === modal || c('[data-ferme]')) return ferme();
    if ((x = c('[data-rv]'))) { const [id, v] = x.dataset.rv.split('|'); notes[id] = notes[id] === +v ? 0 : +v; LS.set(cleN(), notes); const t = T.get(id); $$(`[data-rate="${id}"]`).forEach(b => { b.closest('.rate').outerHTML = btnNote(t); }); if (notes[id] === 1) { $$(`.card[data-id="${id}"]`).forEach(k => k.remove()); cacheHover(); } return toast(notes[id] === 1 ? 'Compris, je ne te le montre plus' : notes[id] ? 'C’est noté' : 'Avis retiré'); }
    if ((x = c('[data-rate]'))) { const p = x.parentElement.querySelector('.rp'), o = p.hidden; $$('.rp').forEach(r => { r.hidden = true; }); p.hidden = !o; return; }
    if ((x = c('[data-liste]'))) { const t = T.get(x.dataset.liste); toast(B.basculeListe(t, t.g)); $$(`[data-liste="${t.id}"]`).forEach(b => { b.outerHTML = btnListe(t); }); return; }
    if ((x = c('[data-prof]'))) return prends(x.dataset.prof);
    if (c('[data-gerer]')) return gerer();
    if (c('[data-gfin]')) return B.choisi() ? (gate.hidden = true) : porte();
    if ((x = c('[data-acces]'))) { const [uid, on] = x.dataset.acces.split('|'); x.disabled = true; x.textContent = '…'; return B.ouvrirA(uid, +on).then(gerer, () => { gerer(); toast('📶 Impossible pour l’instant, réessaie'); }); }
    if ((x = c('[data-dl]'))) { const [id, s, n] = x.dataset.dl.split('|'); return telecharge(id, +s || 0, +n || 0); }
    if (c('[data-versep]')) { versEp(); return toast('Choisis un épisode, ou toute la saison'); }
    if ((x = c('[data-toute]'))) return B.saison(carteDe(mT), x.dataset.toute.split(',').map(e => ({ s: mS, e: +e })));
    if ((x = c('[data-sais]'))) { const haut = 'haut' in x.dataset; return episodes(mT, +x.dataset.sais).then(() => haut && versEp()); }
    if ((x = c('[data-cinf]'))) return ouvreK(cartes[+x.dataset.cinf]);
    if ((x = c('[data-jette]'))) return B.jeter(x.dataset.jette);
    if ((x = c('[data-choix]'))) return joue(x.dataset.choix, { choix: 1 });
    if ((x = c('[data-fiche]'))) { ferme(); return B.sheet(+x.dataset.fiche); }
    if ((x = c('[data-info]'))) return ouvre(x.dataset.info);
    if ((x = c('[data-play]'))) return joue(x.dataset.play);

    if ((x = c('[data-ep]'))) { const [id, s, n] = x.dataset.ep.split('|'); return joue(id, { s: +s, e: +n }); }
    if ((x = c('[data-yt]'))) { const f = document.createElement('div'); f.className = 'yt'; f.innerHTML = `<button class="x" aria-label="Fermer">${I.close}</button><iframe allow="autoplay; fullscreen" allowfullscreen src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(x.dataset.yt)}?autoplay=1&hl=fr"></iframe>`; f.onclick = () => f.remove(); S.appendChild(f); return; }
    if ((x = c('#simmore'))) { x.classList.toggle('open', $('#sim').classList.toggle('open')); return; }
    if ((x = c('[data-tout]'))) { tout = { nom: x.dataset.nom, source: R.get(x.dataset.tout).source }; return va('tout'); }
    if ((x = c('[data-plat]'))) return va('plat:' + x.dataset.plat);
    if ((x = c('[data-uni]'))) { uni = x.dataset.uni; return montre({ garde: 1 }); }
    if ((x = c('[data-dot]'))) return diapo(+x.dataset.dot);
    if (c('#gbtn')) { const g = $('#gpop'); g.hidden = !g.hidden; return; }
    if ((x = c('[data-genre]'))) { genre[ou === 'series' ? 'tv' : 'movie'] = x.dataset.genre; return montre(); }
    if ((x = c('[data-q]'))) { qi.value = q = x.dataset.q; ou = 'recherche'; return montre(); }
    if (c('[data-encore]')) return montre();
    if (c('[data-quit]')) return B.quitter();
    if ((x = c('[data-avis]'))) { const a = x.dataset.avis; fermeMenus(); return a === 'link' ? B.lier() : a === 'off' ? va('hors-ligne') : B.rafraichir(); }
    if ((x = c('[data-go]'))) return va(x.dataset.go);
    if ((x = c('.card[data-g]'))) return B.jouerGarde(x.dataset.g);
    if ((x = c('.card[data-c]'))) { const k = cartes[+x.dataset.c]; return k.fiche ? ouvreK(k) : B.jouer(k, {}); }
    /* un film se lance tout de suite ; une série montre d'abord ses saisons et ses épisodes */
    if ((x = c('.card[data-id]'))) return /^tv_/.test(x.dataset.id) ? ouvre(x.dataset.id) : joue(x.dataset.id);
  });
  S.addEventListener('change', e => { const t = e.target; if (t.id === 'lmt') { langue.mt = t.value; if (/date/.test(langue.tri)) langue.tri = 'popularity.desc'; } else if (t.id === 'll') langue.l = t.value; else if (t.id === 'lt') langue.tri = t.value; else return; montre({ garde: 1 }); });
  S.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]:not(button)')) { e.preventDefault(); e.target.click(); } else if (e.target === qi) e.stopPropagation(); });

  const badge2 = () => { const n = B.gardes().filter(g => !g.fini && !g.err).length, b = $('#dlbd'); b.hidden = !n; b.textContent = n || ''; };
  va(navigator.onLine === false ? 'hors-ligne' : 'accueil'); badge2(); const ne = Date.now(); if (!B.choisi() && B.profs().length > 1) porte();
  return {
    /* la liste des profils vient d'arriver (ou de changer) */
    profils() { const a = $('#me .av'); if (a) a.outerHTML = ava(quel()); if (gate.hidden) { if (!B.choisi() && B.profs().length > 1 && Date.now() - ne < 8000 && modal.hidden && chx.hidden && ou === 'accueil' && B.visible()) porte(); } else if (!$('.gg', gate) && $('.ps', gate)) { if (B.profs().length > 1) porte(); else gate.hidden = true; } },
    profil, aller(k) { gate.hidden = true; ferme(); va(k); }, ouvrir: k => { gate.hidden = true; return ouvreK(k); },
    /* les rangées à toi se remettent à jour sans recharger la page */
    donnees(d) { D = { ...D, ...d }; D.encours.concat(D.reprendre).forEach(c => { const u = !c.dos && fonds.get((c.type === 'series' ? 'tv/' : 'movie/') + c.tmdb); if (u) c.dos = u; }); if (ou !== 'accueil' || uni !== 'all') return; const p = $('.page'); if (!p) return; const neuf = document.createElement('div'); neuf.innerHTML = perso();
      ['resume', 'garde', 'series'].forEach(k => { const a = $(`[data-row="${k}"]`, p), b = $(`[data-row="${k}"]`, neuf); if (a && b) { a.replaceWith(b); anime2(b); } }); const m = $('.avis', p); if (m) m.remove(); if (D.msg) $('#hero', p)?.insertAdjacentHTML('afterend', msg()); images(D.encours); },
    gardes() {
      badge2(); const L0 = B.gardes(); $$('[data-dl]').forEach(b => { const [id, s, e] = b.dataset.dl.split('|'), t = T.get(id); if (!t) return; const g = gDe(t, +s || 0, +e || 0, L0), x = dlT(g); if (b.dataset.e !== x) { b.dataset.e = x; b.innerHTML = dlI(g); b.classList.toggle('ok', !!(g && g.fini)); } });
      const L = B.gardes(), Z = $$('[data-row="garde"]'); if (!Z.length) { if (ou === 'hors-ligne' && L.length) montre(); return; }
      Z.forEach(a => { const C = $$('.card[data-g]', a);
        if (L.length && C.length === L.length && C.every((c, i) => c.dataset.g === L[i].id && c.matches('.att') === !L[i].fini)) { C.forEach((c, i) => { $('small', c).innerHTML = etatG(L[i]); const p = $('.pg i', c); if (p && !L[i].fini) p.style.width = pcG(L[i]) + '%'; }); return; }
        if (a.matches('.grid')) { if (L.length) a.innerHTML = L.map(carteG).join(''); else montre(); return; }
        const n = document.createElement('div'); n.innerHTML = rangeeS('Mes téléchargements', L, 'garde', carteG); const b = n.firstElementChild; a.replaceWith(b); anime2(b); });
    },
    retour() { const y = $('.yt'); if (y) { y.remove(); return true; } if (!chx.hidden) { fermeChoix(); return true; } if (!gate.hidden) { if (!B.choisi()) return false; gate.hidden = true; return true; } if (!modal.hidden) { ferme(); return true; } if (ou !== 'accueil') { va('accueil'); return true; } return false; },
    toast, va, choix, racine: S
  };
  function anime2(s) { $$('.rail', s).forEach(x => { const t = $('.track', x); t.addEventListener('scroll', () => flèches(x), { passive: true }); flèches(x); $('.nv.l', x).onclick = () => t.scrollBy({ left: -t.clientWidth * .9, behavior: 'smooth' }); $('.nv.r', x).onclick = () => t.scrollBy({ left: t.clientWidth * .9, behavior: 'smooth' }); }); }
}
