// Regarde l'état de la page ouverte dans l'appli télé (version d'essai seulement).   node page.mjs <port> <dossier>
const port = process.argv[2] || 9333, dort = ms => new Promise(r => setTimeout(r, ms));
const L = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), P = L.find(p => p.type === 'page' && /cine-tracker/.test(p.url)) || L[0];
console.log('pages :', L.map(p => p.type + ' ' + p.url.slice(0, 80)).join(' | '));
const w = new WebSocket(P.webSocketDebuggerUrl); await new Promise((r, x) => { w.onopen = r; w.onerror = x; });
let n = 0; const att = new Map(); w.onmessage = m => { const d = JSON.parse(m.data); if (att.has(d.id)) { att.get(d.id)(d.result); att.delete(d.id); } };
const env = (method, params = {}) => new Promise(r => { const id = ++n; att.set(id, r); w.send(JSON.stringify({ id, method, params })); });
const js = async t => { const r = await env('Runtime.evaluate', { expression: t, returnByValue: true, awaitPromise: true }); return r && r.exceptionDetails ? 'ERREUR ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 300) : r && r.result ? r.result.value : null; };
const nom = "(function(e){return e?(e.tagName+(e.id?'#'+e.id:'')+' « '+(e.getAttribute('aria-label')||e.placeholder||e.textContent||'').trim().slice(0,40)+' »'):'rien'})";
const etat = async t => console.log(t + ' :', JSON.stringify(await js(`(function(){var T=window.StreamlyTele,m=document.getElementById('acl-ov');return{tele:!!T,couche:T&&T.couche&&(T.couche()||{}).n,choisi:T?${nom}(T.ici()):null,actif:${nom}(document.activeElement),connexion:!!(m&&m.offsetWidth),ecran:innerWidth+'x'+innerHeight+' ×'+devicePixelRatio,html:document.documentElement.className.slice(0,120)}})()`)));
console.log('navigateur :', await js('navigator.userAgent')); await etat('au départ');
console.log('décodage :', JSON.stringify(await js(`Promise.all([['H264 1080','avc1.640028',1920,1080],['H265 4K','hvc1.2.4.L153.B0',3840,2160],['AV1 4K','av01.0.12M.10',3840,2160]].map(function(x){return self.VideoDecoder?VideoDecoder.isConfigSupported({codec:x[1],codedWidth:x[2],codedHeight:x[3]}).then(function(r){return x[0]+' '+r.supported},function(e){return x[0]+' '+e}):x[0]+' : pas de décodeur'}))`)));
console.log('mesure :', JSON.stringify(await js(`new Promise(function(f){var n=0,d=performance.now(),l=d,p=0;requestAnimationFrame(function g(t){n++;p=Math.max(p,t-l);l=t;if(t-d>3000)f({images:Math.round(n*1000/(t-d)),pire:Math.round(p)});else requestAnimationFrame(g)})})`)));
await dort(300); w.close(); process.exit(0);
