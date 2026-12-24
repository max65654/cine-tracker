/* Mon Ciné Tracker — service worker : appli installable + consultable sans réseau */
var V='v20';
/* modèles 3D, textures et scripts de cc/ et de nocta/ (▶ Mon Netflix) : gardés une fois pour toutes (ils ne changent qu'avec un ?v= ou un nouveau nom de fichier).
   Avant, chaque visite les retéléchargeait en arrière-plan (≈3 Mo). Si un fichier de cc/ est modifié sans changer son nom ni son ?v=, monter ASSETS. */
var ASSETS='assets-1';
/* images, bibliothèques et réponses gardées : leur nom ne change plus avec la version (avant, chaque mise à jour les jetait) */
var SHELL='shell-'+V, HORS='images-hors', CIMG='cimg-v18', API='api-v18', LIB='lib-v18';
/* Les affiches ne sont PLUS rangées ici (22/12/2026) : Chrome les garde déjà un an tout seul. Les recopier une par une, puis relire toute la réserve
   à chaque fois, lui prenait plus d'un cœur entier dès qu'on ouvrait une page d'affiches (tout saccadait, films compris), et 4 Go de place comptée.
   Seules celles des films téléchargés sont mises de côté (HORS), pour s'afficher à coup sûr sans réseau. */

/* ---------- LA PAGE : toujours la dernière version (demandé le 21/12/2026) ----------
   Avant : si le site mettait plus de 4 s à répondre, une vieille copie s'ouvrait et les nouveautés « disparaissaient ».
   Maintenant il n'y a qu'UNE copie sur l'appareil. À chaque ouverture, on demande au site ses 2 premiers Ko et sa taille :
   même version = la copie s'ouvre tout de suite ; autre version = on prend la nouvelle, et elle remplace l'ancienne.
   La copie seule ne sert que sans réseau. Les films téléchargés sont rangés ailleurs : rien ici n'y touche. */
var PAGE=new URL('./',self.location.href).href, TETE=2048, prise=null, suivi=null, fraiche=null, fraicheT=0, sure=0;
function limite(p,ms){return new Promise(function(ok,non){var t=setTimeout(function(){non(new Error('trop lent'));},ms);p.then(function(v){clearTimeout(t);ok(v);},function(e){clearTimeout(t);non(e);});});}
function hache(b){var t=new Uint8Array(b),h=5381,i,n=Math.min(TETE,t.length);for(i=0;i<n;i++)h=((h*33)^t[i])>>>0;return h.toString(36);}
/* la version en ligne, sans tout télécharger */
function enLigne(){return fetch(PAGE+'?tete='+Date.now(),{cache:'no-store',headers:{Range:'bytes=0-'+(TETE-1)}}).then(function(r){
    if(!r.ok)throw new Error('http '+r.status);var m=r.status===206&&/\/(\d+)\s*$/.exec(r.headers.get('content-range')||'');
    return r.arrayBuffer().then(function(b){return (m?m[1]:b.byteLength)+'-'+hache(b);});});}
/* lue morceau par morceau, pour savoir où on en est */
function corps(r){if(!r.body||!r.body.getReader)return r.arrayBuffer();var L=[],n=0,l=r.body.getReader();
  return (function lis(){return l.read().then(function(x){if(x.done){var t=new Uint8Array(n),o=0;L.forEach(function(b){t.set(b,o);o+=b.length;});return t.buffer;}L.push(x.value);n+=x.value.length;if(suivi)try{suivi(n);}catch(_){}return lis();});})();}
/* la page entière (une seule fois à la fois) ; coupée en route, ou remplacée par la page d'une borne Wi-Fi, elle est refusée */
function prends(){return prise||(prise=fetch(PAGE+'?maj='+Date.now(),{cache:'no-store'}).then(function(r){
    if(!r.ok)throw new Error('http '+r.status);return corps(r).then(function(b){
      if(b.byteLength<2e5||new TextDecoder().decode(new Uint8Array(b,b.byteLength-300)).indexOf('</html>')<0)throw new Error('page incomplète');
      return new Response(b,{status:200,headers:{'content-type':'text/html; charset=utf-8','x-ct':b.byteLength+'-'+hache(b)}});});})
  .then(function(r){prise=null;return r;},function(e){prise=null;throw e;}));}
/* elle remplace l'ancienne, avec les fichiers de « Mon Netflix » de la même version (pour que tout marche aussi sans réseau) */
function range(res){var copie=res.clone();return res.clone().text().then(function(t){var m=/NF22_V='(\d+)'/.exec(t),v=m&&m[1];
    return caches.open(ASSETS).then(function(c){var F=v?['app.mjs','style.css','son.mjs','garde.js','lisse.mjs','quiz.json','quiz-auto.mjs','streamly-barre.webp','streamly.webp'].map(function(f){return new URL('nocta/'+f+'?v='+v,PAGE).href;}):[];
      return Promise.all(F.map(function(u){return c.match(u).then(function(r){return r||fetch(u,{cache:'no-store'}).then(function(x){if(!x.ok)throw new Error(u);return c.put(u,x);});});}))
        .then(function(){return caches.open(SHELL);}).then(function(s){return s.put(PAGE,copie);})
        .then(function(){return c.keys();}).then(function(K){return Promise.all(K.filter(function(q){var u=new URL(q.url);return /\/nocta\//.test(u.pathname)&&u.searchParams.has('v')&&u.searchParams.get('v')!==v;}).map(function(q){return c.delete(q);}));});});});}
function gardee(){return caches.open(SHELL).then(function(c){return c.match(PAGE);});}
/* Une nouvelle version à prendre (22/12/2026) : avant, l'écran restait vide pendant tout le téléchargement. Maintenant, un petit écran arrive tout de suite,
   sa barre avance pour de vrai, puis l'appli s'ouvre. Si ça ne vient pas, la copie de l'appareil s'ouvre à la place. */
var ATTENTE='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#181124"><title>Streamly</title><style>html,body{height:100%;margin:0;background:#181124}body{display:grid;place-content:center;justify-items:center;gap:16px;color:#fff;font:700 clamp(24px,3.4vw,38px)/1.1 Fredoka,"Segoe UI",system-ui,sans-serif}img{width:84px;height:84px;border-radius:22px}img.n{width:min(66vw,340px);height:auto;border-radius:0}i{width:190px;height:5px;border-radius:9px;background:#ffffff22;overflow:hidden}i b{display:block;height:100%;border-radius:9px;background:#ff4d6d;transform:scaleX(.03);transform-origin:0 0;transition:transform .3s}small{font:500 14px system-ui,sans-serif;opacity:.7}</style></head><body><img src="icon-192.png" alt=""><img class="n" src="nocta/streamly-barre.webp" alt="Streamly"><i><b id="p"></b></i><small>Je prends la dernière version…</small>';
function attente(e,taille){var enc=new TextEncoder(),C,vu=0;function dit(t){try{C.enqueue(enc.encode(t));}catch(_){}}
  var flux=new ReadableStream({start:function(c){C=c;dit(ATTENTE);}});
  suivi=function(n){var k=taille?Math.min(99,Math.floor(n/taille*100)):0;if(k>=vu+4){vu=k;dit('<style>#p{transform:scaleX('+(k/100)+')!important}</style>');}};
  e.waitUntil(limite(prends(),45000).then(function(r){fraiche=r.clone();fraicheT=Date.now();e.waitUntil(range(r).catch(function(){}));},function(){sure=Date.now()+20000;})
    .then(function(){suivi=null;dit('<style>#p{transform:none!important}</style><script>location.reload()</scr'+'ipt></body></html>');try{C.close();}catch(_){}}));
  return new Response(flux,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});}
function page(e,req){
  if(fraiche){var f=fraiche;fraiche=null;if(Date.now()-fraicheT<30000)return Promise.resolve(f);}   /* elle vient d'arriver : donnée une fois */
  return gardee().then(function(copie){
    if(!copie)return prends().then(function(r){e.waitUntil(range(r).catch(function(){}));return r.clone();}).catch(function(){return fetch(req);}).catch(function(){return new Response('',{status:504,statusText:'offline'});});
    if(self.navigator.onLine===false||Date.now()<sure)return copie;
    return limite(enLigne(),2500).then(function(v){return v===copie.headers.get('x-ct')?copie:attente(e,parseInt(v,10));}).catch(function(){return copie;});});}
/* l'appli déjà ouverte demande la nouvelle version : elle est prise en arrière-plan, et s'ouvrira d'un coup */
self.addEventListener('message',function(e){var p=e.ports&&e.ports[0];if(!e.data||e.data.ct!=='maj')return;
  e.waitUntil(Promise.all([enLigne(),gardee()]).then(function(a){if(a[1]&&a[1].headers.get('x-ct')===a[0])return;return prends().then(range);}).catch(function(){}).then(function(){if(p)p.postMessage(1);}));});

self.addEventListener('install',function(e){
  /* Chrome demande sinon la page entière au site en même temps qu'il réveille ce fichier : pour rien, la copie suffit */
  try{if(e.addRoutes)e.waitUntil(Promise.resolve(e.addRoutes({condition:{requestMode:'navigate'},source:'fetch-event'})).catch(function(){}));}catch(_){}
  e.waitUntil(Promise.all([enLigne().catch(function(){return '';}),gardee()]).then(function(a){if(a[1]&&a[0]&&a[1].headers.get('x-ct')===a[0])return;return prends().then(range);}).then(function(){return caches.open(SHELL);}).then(function(c){return c.addAll(['./manifest.webmanifest','./icon-192.png','./icon-512.png']);}).then(function(){return self.skipWaiting();}));
});
/* les vieilles copies du site sont supprimées, et une appli encore ouverte sur l'ancienne version passe toute seule à la nouvelle */
function repond(c){return new Promise(function(ok){var m=new MessageChannel();m.port1.onmessage=function(){ok(true);};setTimeout(function(){ok(false);},4000);c.postMessage({ct:'la'},[m.port2]);});}
self.addEventListener('activate',function(e){var vieux=false;
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return [SHELL,HORS,CIMG,API,LIB,ASSETS,'cine-notif','nocta-textes'].indexOf(k)<0;}).map(function(k){if(/^shell-/.test(k))vieux=true;return caches.delete(k);}));}).then(function(){return self.clients.claim();})
    .then(function(){return vieux?self.clients.matchAll({type:'window'}):[];}).then(function(L){L.forEach(function(c){repond(c).then(function(r){if(!r)return c.navigate(c.url);}).catch(function(){});});}));
});
/* le ménage relit toute la réserve : une fois de temps en temps suffit */
function trim(name,max){if(Math.random()>1/50)return;caches.open(name).then(function(c){c.keys().then(function(ks){if(ks.length>max){for(var i=0;i<ks.length-max;i++)c.delete(ks[i]);}});});}
function dans(name,req,mo){return caches.open(name).then(function(c){return c.match(req,mo);});}
function networkFirst(req,name,timeout,max,ign){var mo=ign?{ignoreSearch:true}:undefined;
  return new Promise(function(resolve){
    var done=false;
    var t=setTimeout(function(){dans(name,req,mo).then(function(r){if(r&&!done){done=true;resolve(r);}});},timeout);
    fetch(req).then(function(res){
      clearTimeout(t);
      if(res&&res.ok){var cp=res.clone();caches.open(name).then(function(c){c.put(req,cp);if(max)trim(name,max);});}
      if(!done){done=true;resolve(res);}
    }).catch(function(){
      clearTimeout(t);
      dans(name,req,mo).then(function(r){if(!done){done=true;resolve(r||new Response('',{status:504,statusText:'offline'}));}});
    });
  });
}
function cacheFirst(req,name,max){
  return dans(name,req).then(function(r){
    if(r)return r;
    return fetch(req).then(function(res){if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(name).then(function(c){c.put(req,cp);trim(name,max);});}return res;});
  });
}
/* images lues par un canvas (couleurs d'affiche, persos…) : requête CORS → jamais de réponse « opaque » du cache */
function corsImg(req){
  return caches.open(CIMG).then(function(c){return c.match(req).then(function(r){
    if(r)return r;
    return fetch(req).then(function(res){if(res&&res.ok&&res.type!=='opaque'){var cp=res.clone();c.put(req,cp);trim(CIMG,260);}return res;});
  });});
}
function swr(req,name){
  return dans(name,req).then(function(r){
    var f=fetch(req).then(function(res){if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(name).then(function(c){c.put(req,cp);});}return res;}).catch(function(){return r;});
    return r||f;
  });
}
self.addEventListener('fetch',function(e){
  var req=e.request;if(req.method!=='GET')return;
  if(req.headers.has('range'))return;   /* un morceau de film : jamais par le cache */
  var u=new URL(req.url);
  // Jamais de cache pour la connexion / la synchro des comptes
  if(/firestore\.googleapis|identitytoolkit|securetoken|firebaseinstallations|googleapis\.com\/(identity|token)|ntfy\.sh|workers\.dev/.test(u.host+u.pathname))return;
  /* « / » et « /index.html » sont la même page */
  if(u.origin===location.origin&&u.pathname.replace(/index\.html$/,'')===new URL(PAGE).pathname){if(/[?&](tete|maj)=/.test(u.search))return;e.respondWith(page(e,req));return;}
  if(req.mode==='navigate'){e.respondWith(networkFirst(req,SHELL,8000,0,true).then(function(r){return r.status!==504?r:gardee().then(function(a){return a||r;});}));return;}
  if(u.origin===location.origin&&/\/(cc|nocta)\//.test(u.pathname)){e.respondWith(cacheFirst(req,ASSETS,400));return;}
  if(u.origin===location.origin){e.respondWith(swr(req,SHELL));return;}
  if(req.destination==='video')return;   /* ▶ Mon Netflix : une vidéo ne passe jamais par le cache */
  if(u.host==='image.tmdb.org'){if(req.mode==='cors'){e.respondWith(corsImg(req));return;}if(self.navigator.onLine===false)e.respondWith(dans(HORS,req).then(function(r){return r||fetch(req);}).catch(function(){return new Response('',{status:504,statusText:'offline'});}));return;}
  if(u.host==='api.themoviedb.org'&&/[?&]x=1\b/.test(u.search))return;   /* titres similaires : beaucoup de petites demandes, déjà résumées sur l'appareil */
  if(u.host==='api.themoviedb.org'||u.host==='api.tvmaze.com'){e.respondWith(networkFirst(req,API,6000,400));return;}
  if(/gstatic\.com|googleapis\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com/.test(u.host)){e.respondWith(swr(req,LIB));return;}
});

/* ---------- 🔔 notifications : un toucher ouvre l'appli ---------- */
self.addEventListener('notificationclick',function(e){e.notification.close();var d=e.notification.data||{},url=d.url||'./',x=d.nt||null;
  e.waitUntil((x?caches.open('cine-notif').then(function(ca){return ca.put('clic.json',new Response(JSON.stringify({at:Date.now(),nt:x}),{headers:{'content-type':'application/json'}}));}).catch(function(){}):Promise.resolve()).then(function(){return self.clients.matchAll({type:'window',includeUncontrolled:true});}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i]){if(x)l[i].postMessage({ct:'nt'});return l[i].focus();}}return self.clients.openWindow(url);}));});
/* ---------- 🔔 vérification en arrière-plan (Android, appli installée) : actus de ta liste + tops ---------- */
function nnorm(s){return ' '+String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';}
/* NA19 début */
/* 📰 une actu parle-t-elle VRAIMENT de ce titre ? (même règle que NA19 dans index.html : pas d'homonyme, de spin-off, de suite, de jeu vidéo…) */
function naN(s){return ' '+String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';}
function naDe(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'');}
var NA_SPIN_B=/(?:spin off|spinoff|derive|derivee|prequel|prequelle|remake|reboot|univers|universe|franchise|createurs?|creators?)(?: de| du| d| des| of| to| a)?(?: la| le| l| les| the)? $/,
    NA_SEQ_B=/(?:suite|sequel)(?: de| du| d| of| to)?(?: la| le| l| les| the)? $/,
    NA_AFTER=/^ (?:spin off|spinoff|prequel|sequel|remake|reboot|universe|univers|franchise|and the |et l |et la |et le |et les |presents|origins|legacy|academy|mexico|chronicles|shop |store |boutique |experience|studio tour|exhibition|exposition)/,
    NA_PERSON_B=/(?:actrice|acteur|actor|actress|star|vedette|realisateur|realisatrice|director|compositeur|composer|producteur|productrice|producer|scenariste|interprete)(?: de| du| d| des| of)?(?: la| le| l| les| the)? $/,
    NA_SER_B=/(?:serie|series|show|saison \d+|season \d+)(?: tele| tv)?(?: de| du| d| of)?(?: la| le| l| the)? $/,
    NA_SER_A=/^ (?:la serie|serie|series|show|tv show|saison \d|season \d|s\d+ |episode)/,
    NA_FILM_B=/(?:film|films|movie|movies|long metrage)(?: de| du| d| of)?(?: la| le| l| the)? $/,
    NA_FILM_A=/^ (?:le film|les films|film|films|movie|movies|au cinema|the movie)/,
    NA_NUM_A=/^ (?:[2-9]|ii|iii|iv|vi|vii|viii|ix|part (?:two|three|four|ii|iii|iv|[2-9])|partie [2-9]|deuxieme partie|troisieme partie|chapitre [2-9]|chapter [2-9]) /,
    NA_MEDIA=/jeux? video|video ?games?|\blego\b|broadway|comedie musicale|\bmusical\b|piece de theatre|theme park|parc d attractions?|\bfunko\b/;
/* e = {k: nom normalisé, t: ton titre, s: true série / false film / null inconnu, caps: titre écrit EN MAJUSCULES (FROM)} */
function naAbout(x,e){
  if(!x||!e||!e.k)return false;
  var W=e.k.trim().split(' '),re=new RegExp('(^|[^A-Za-z0-9])('+W.join('[^A-Za-z0-9]+')+')(?=[^A-Za-z0-9]|$)','gi'),
      H=[x.t,x.o].filter(Boolean),numEnd=/(?:\d|\bii+|\biv|\bvi*)$/.test(e.k.trim());
  for(var h=0;h<H.length;h++){var hd=naDe(H[h]),m;re.lastIndex=0;
    while((m=re.exec(hd))){var pos=m.index+m[1].length,end=pos+m[2].length,c=hd.charAt(pos),pre=hd.slice(Math.max(0,pos-2),pos);
      /* écrit comme un titre : « the body positivity » n'est pas The Body ; « From… » n'est pas FROM */
      if(e.caps?m[2]!==m[2].toUpperCase():!(/[A-Z0-9]/.test(c)||/[«"“'‘]/.test(pre)))continue;
      var before=naN(hd.slice(Math.max(0,pos-48),pos)),after=naN(hd.slice(end,end+48));
      if(NA_SPIN_B.test(before)||NA_PERSON_B.test(before)||NA_AFTER.test(after))continue;  /* « l'actrice de Harry Potter … » parle d'elle */                       /* spin-off, série dérivée, pièce « … et l'Enfant maudit » */
      if(e.s===true&&(NA_FILM_B.test(before)||NA_FILM_A.test(after)))continue;      /* « les films Harry Potter » ≠ la série */
      if(e.s===false&&(NA_SER_B.test(before)||NA_SER_A.test(after)||NA_SEQ_B.test(before)||(!numEnd&&NA_NUM_A.test(after))))continue; /* la série, ou la suite (Dune 3) */
      if(NA_MEDIA.test(naN(hd.slice(0,pos)+' '+hd.slice(end))))continue;            /* jeu vidéo, LEGO, comédie musicale… */
      return true;}}
  return false;}
function swNaMine(x,NA){var h=naN((x.t||'')+' '+(x.o||''));for(var i=0;i<NA.length;i++){var e=NA[i];if(h.indexOf(' '+e.k+' ')>=0&&naAbout(x,{k:e.k,t:e.t,s:e.s,caps:e.c}))return e.t;}return '';}
/* NA19 fin */
/* 🙈 zéro spoiler « Avengers: Doomsday » jusqu'au lundi 21/12/2026 14h15 : aucune actu du film (ni Marvel) en notification */
function zs21Bad(x,now){if(!x||now>=new Date(2026,11,21,14,15).getTime())return false;var s=String((x.t||'')+' '+(x.o||'')+' '+(x.d||'')+' '+(x.u||'')).toLowerCase();try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(_){}return /doomsday|secret ?wars|fatalis|\bdoom\b|avengers|\bmarvel\b|\bmcu\b|\brusso\b|downey|kevin feige|x-men|fantastic four|quatre fantastiques|thunderbolts|spider-man|wakanda|\bloki\b|\bthor\b|captain america|black panther|deadpool|wolverine|sorcier supreme|doctor strange|docteur strange/.test(s);}
var NIMP=/renouvel|renew|annul|cancel|date de sortie|release date|bande[- ]annonce|trailer|teaser|saison \d|season \d|premi[eè]res? images|first look|casting|rejoint|joins|officiel|official|confirm/i;
var NPN={netflix:'Netflix',prime:'Prime Video',disney:'Disney+',canal:'Canal+',max:'Max',apple:'Apple TV+',paramount:'Paramount+',tf1:'TF1+',m6:'M6+'};
function bgNotify(){
  return caches.open('cine-notif').then(function(ca){return ca.match('notif-cfg.json').then(function(r){if(!r)return;return r.json().then(function(C){
    if(!C.native&&!C.topic)return;var S=C.sent||{},now=Date.now(),day=new Date().toISOString().slice(0,10),out=[],recu=[];
    function send(title,body,tag,natOk,ntOk,tags,nt){if(nt){nt.id=tag;nt.at=now;recu.push(nt);}out.push(Promise.resolve().then(function(){
      var a=(C.native&&natOk)?self.registration.showNotification(title,{body:body,icon:(nt&&nt.p)||'icon-192.png',badge:'icon-192.png',image:(nt&&nt.im)||undefined,tag:tag,data:{url:C.site||'./',nt:nt||undefined},actions:nt?[{action:'voir',title:nt.yt?'▶ Regarder':'Voir'}]:[]}):null;
      var b=(ntOk&&C.topic)?fetch('https://ntfy.sh/'+encodeURIComponent(C.topic)+'?title='+encodeURIComponent(title)+'&tags='+(tags||'clapper')+'&click='+encodeURIComponent(C.site||''),{method:'POST',body:body}).catch(function(){}):null;
      return Promise.all([a,b]);}));}
    var base=(C.site||'./').replace(/[^/]*$/,'');
    return Promise.all([
      (C.news||C.ntNews)?fetch(base+'news.json?bg='+now).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}):null,
      (C.tops||C.ntTops)?fetch(base+'tops.json?bg='+now).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}):null
    ]).then(function(a){var N=a[0],J=a[1],n=0;
      if(N)(N.items||[]).filter(function(x){return x.ts>now-20*36e5;}).forEach(function(x){if(zs21Bad(x,now))return;var hit='';if(C.na&&C.na.length)hit=swNaMine(x,C.na);else{var t=nnorm(x.t+' '+(x.d||''));for(var k in C.titles){if(t.indexOf(' '+k+' ')>=0){hit=C.titles[k];break;}}}
        if(!hit||!(NIMP.test(x.t)||(x.k||[]).indexOf('officiel')>=0||(x.k||[]).indexOf('ba')>=0))return;var key='nw_'+(x.u||x.t).slice(-120);if(S[key]||n>=4)return;S[key]=now;n++;send('📰 '+hit,x.t,key,C.news,C.ntNews,'newspaper',{k:'actu',t:hit,m:x.t,u:x.u,im:x.i||''});});
      if(J)Object.keys(J.prov||{}).forEach(function(pl){var P=J.prov[pl];if(pl==='netflix'||!P||P.src!=='jw')return;['tv','films'].forEach(function(cat){(P[cat]||[]).forEach(function(x,i){var key=x.mt+'_'+x.id,title=C.keys[key];if(!title)return;var r=x.r||i+1;
        var kk='tp_'+day+'_'+pl+'_'+key+'_'+(r===1?'1':'in');if(S[kk]||(r!==1&&S['tp_'+day+'_'+pl+'_'+key+'_1'])||n>=6)return;S[kk]=now;n++;
        send(r===1?'👑 '+title+' est n°1':'🏆 '+title+' est dans le top',(r===1?'Numéro 1 aujourd\'hui sur ':'N°'+r+' aujourd\'hui sur ')+(NPN[pl]||pl)+' en France',kk,C.tops,C.ntTops,'trophy',{k:'top',t:title,m:'N° '+r+' sur '+(NPN[pl]||pl)+' aujourd’hui en France',mt:x.mt,tid:x.id,im:x.b?'https://image.tmdb.org/t/p/w780'+x.b:''});});});});
      /* 🎬 les nouvelles bandes-annonces de tes titres : demandées à TMDB, une par une */
      var B=C.ba&&C.tk?(C.suivis||[]).slice(0,40):[],vues={},i=0;(C.vues||[]).forEach(function(k){vues[k]=1;});
      function suite(){var q=B[i++];if(!q)return Promise.resolve();return fetch('https://api.themoviedb.org/3/'+q[0]+'/'+q[1]+(q[3]?'/season/'+q[3]:'')+'/videos?api_key='+C.tk+'&include_video_language=fr,en,null').then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}).then(function(j){
        ((j&&j.results)||[]).filter(function(v){return v.site==='YouTube'&&v.key&&/Trailer|Teaser/.test(v.type||'')&&now-Date.parse(v.published_at||0)<2*864e5&&!vues[v.key];}).map(function(v){vues[v.key]=1;(C.vues=C.vues||[]).push(v.key);return v;}).sort(function(a,b){return (b.iso_639_1==='fr')-(a.iso_639_1==='fr');}).slice(0,1).forEach(function(v){if(n>=8)return;n++;
          var m=(/teaser/i.test(v.type)?'Teaser':'Bande-annonce')+(q[3]?' saison '+q[3]:'')+(v.iso_639_1==='fr'?' (VF)':'')+' en ligne';send('🎬 '+q[2],m,'sn_ba14_'+v.key,true,true,'movie_camera',{k:'ba',t:q[2],m:m,mt:q[0],tid:+q[1],yt:v.key,p:q[4]||'',im:'https://i.ytimg.com/vi/'+v.key+'/hqdefault.jpg'});});}).then(suite);}
      return suite().then(function(){C.sent=S;return Promise.all(out);}).then(function(){return ca.match('recu.json').then(function(r){return r?r.json():[];}).catch(function(){return [];}).then(function(A){return recu.length?ca.put('recu.json',new Response(JSON.stringify(recu.concat(A).slice(0,40)),{headers:{'content-type':'application/json'}})):null;});}).then(function(){return ca.put('notif-cfg.json',new Response(JSON.stringify(C),{headers:{'content-type':'application/json'}}));});
    });});});}).catch(function(){});}
self.addEventListener('periodicsync',function(e){if(e.tag==='cine-notif')e.waitUntil(bgNotify());});
