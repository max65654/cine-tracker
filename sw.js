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
function naN(s){return ' '+String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';}
function naDe(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
/* 24/12/2026 : « ‘Anything But Ghosts’ : Curry Barker Is a Phony Ghost Hunter » avait été rattaché à la série Phony. Un mot de la phrase ne suffit plus : le titre doit être le SUJET. Dans le doute, rien (ni affiche, ni notification).
   Ce qui vient juste avant ou juste après le nom, et qui dit que l'article parle d'autre chose : */
var NA_DE='(?: de| du| d| des| of| to| a| from| for)?(?: la| le| l| les| the)?(?: serie| series| film| films| show| saga)?(?: de| d| of)?(?: la| le| l| les| the)? $',
    NA_SPIN_B=new RegExp('(?:spin offs?|spinoffs?|derivee?s?|prequels?|prequelles?|prologue|remake|reboot|univers|universe|franchise|createurs?|creatrices?|creators?|heritiere?|successeur|successor|follow up|documentaire|documentary|parodie|parody|equivalent|version \\w+|facon|in the vein|dans la veine|dans l esprit|dans le style|inspires?|inspired|rappelle|remplace|remplacer|replace|concurrent|rival|fans?|makers?|producers|minds behind|team behind|equipe)'+NA_DE),
    NA_REF_B=/ (?:(?:apres|after|depuis|since)(?: le| la| the| l)? (?:phenomene|phenomenon|succes|success|carton|triomphe|hit|film|serie|series|movie)(?: de| of| d)?|apres|after|avant|before|comme|like|than|que|mieux que|better than|depuis|since|sans|without|entre|contre|vs|versus|et|and|with|avec|via|post|pre)(?: la| le| l| les| the)? $/,
    NA_SEQ_B=/(?:suite|sequel)(?: de| du| d| of| to)?(?: la| le| l| les| the)? $/,
    NA_AFTER=/^ (?:s )?(?:\w+ )?(?:spin offs?|spinoffs?|prequels?|prequelle|remake|reboot|universe|univers|franchise|documentary|documentaire|follow up|followup|successor|replacement|parody|moment|vibes|style|like|inspired|esque|sequel series|movie universe) /,
    NA_AFTER2=/^ (?:s )?(?:sequel|and the |et l |et la |et le |et les |presents|origins|legacy|academy|mexico|chronicles|shop |store |boutique |experience|studio tour|exhibition|exposition|le jeu |the game |live |concert|comics?|manga |novel|roman )/,
    NA_PERSON_B=/(?:actrices?|acteurs?|actors?|actress|stars?|vedettes?|heros|heroine|realisateurs?|realisatrices?|directors?|compositeurs?|compositrice|composers?|producteurs?|productrices?|producers?|scenaristes?|showrunners?|interpretes?|auteurs?|autrice|author|writers?|ex|ancien|ancienne)(?: de| du| d| des| of)?(?: la| le| l| les| the)?(?: serie| film)?(?: de| d)?(?: la| le| l| les| the)? $/,
    NA_PERSON_A=/^ (?:s )?(?:stars?|actors?|actress|actresses|directors?(?! s? ?cut)|showrunners?|writers?|producers?|composers?|creators?|alum|alums|veteran|boss|author|co star|co stars|fans?|filmmaker|duo) /,
    NA_SUJET=/ (?:season|saison|episodes?|finale|final|series finale|characters?|personnages?|scenes?|filming|tournage|tease|teases|return|returns|spoilers?|on set|reunion|reviews?|critics|critiques|cut|backlash|release|delayed|negative|moment|improvise|role|roles) /,
    NA_SER_B=/(?:serie|series|show|saison \d+|season \d+)(?: tele| tv)?(?: de| du| d| of)?(?: la| le| l| the)? $/,
    NA_SER_A=/^ (?:la serie|serie|series|show|tv show|saison \d|season \d|s\d+ |episode)/,
    NA_FILM_B=/(?:film|films|movie|movies|long metrage)(?: de| du| d| of)?(?: la| le| l| the)? $/,
    NA_FILM_A=/^ (?:le film|les films|film|films|movie|movies|au cinema|the movie)/,
    NA_NUM_A=/^ (?:[2-9]|ii|iii|iv|vi|vii|viii|ix|part (?:two|three|four|ii|iii|iv|[2-9])|partie [2-9]|deuxieme partie|troisieme partie|chapitre [2-9]|chapter [2-9]) /,
    NA_MEDIA=/jeux? video|video ?games?|\blego\b|broadway|comedie musicale|\bmusical\b|piece de theatre|theme park|parc d attractions?|\bfunko\b/,
/* ce qui entoure un vrai titre : « Phony saison 2 », « bande-annonce de Phony », « la série Phony » */
    NA_TITRE_A=/^ (?:s )?(?:la serie|le film|serie|series|show|tv show|film|movie|anime|saisons? |seasons? |s\d+ |episodes?|finale|final|bande annonce|bandes annonces|trailers?|teasers?|review|critique|avis|cast |casting|date de sortie|release|premiere|official |officielle? |officiel |parties? |parts? |volumes? |chapitres? |chapters? |\d+ |vf |vostfr |ending|fin expliquee|renouvel|renewed|annul|cancel|canceled|revient|returns|reviendra|sur netflix|on netflix|sur prime|on prime|sur disney|on disney|sur apple|on apple|sur hbo|on hbo|sur canal|sur max|on max|on hulu|on peacock|on paramount|au cinema|in theaters|streaming|est il|est elle|debarque|arrive|gets|sets|reveals|unveils|drops|devoile|box office|ressort|depasse|officially|officiellement|a droit|aura|will|has|is |est |a une|sort |sortira|:) ?/,
    NA_TITRE_B=/ (?:serie|series|film|movie|show|anime|trailers?|teasers?|bandes? annonces?|saison \w+|season \w+|finale?|fin|episodes? ?\d*|cast|casting|tournage|critique|review|images|affiche|poster|posters|date de sortie|renews?|renouvelle|cancels|annule|annonce|personnages?|personnage|scene)(?: finale)?(?: de| du| d| of| for| pour| from| in| dans)?(?: la serie| le film| l anime)?(?: la| le| l| les| the)? $/,
/* des mots qui ouvrent une phrase sans être un titre : « Exclu : », « Netflix : », « Bande-annonce : » */
    NA_VIDE=/ (?:exclu|exclusif|exclusive|exclusivite|officiel|official|breaking|update|video|videos|trailer|teaser|bande|annonce|bandes|annonces|netflix|prime|disney|plus|hbo|max|hulu|apple|tv|canal|paramount|peacock|amazon|bbc|fx|amc|starz|showtime|cbs|nbc|abc|fox|mgm|s|de|du|la|le|les|l|the|a|on|sur|series|serie|film|movie|anime|new|nouveau|nouvelle|nouvelles|premiere|premier|premieres|images|first|look|watch|news|actu|actus|info|streaming|cinema|critique|review|interview|dossier|casting|et|and|en|dernier|derniere|final|finale|officielle)(?= )/g,
    NA_PETITS=/^(?:the|a|an|of|and|in|on|at|to|for|or|but|is|le|la|les|l|un|une|de|du|des|d|et|en|au|aux|a|ou|dans|sur|pour|my|me|you|i|it|mon|ma|mes)$/,
/* les familles : quand l'article nomme l'enfant (spin-off, suite), il ne parle pas du parent */
    NA_FAM={'game of thrones':'house of the dragon|knight of the seven kingdoms|chevalier des sept royaumes|aegon|targaryen|dunk|ten thousand ships|10 000 ships|sea snake','the walking dead':'daryl dixon|dead city|ones who live|fear the walking dead|world beyond','breaking bad':'better call saul|el camino|pluribus','better call saul':'pluribus',
      'stranger things':'tales from 85|histoires de 85|first shadow','the boys':'gen v|vought rising|diabolical','yellowstone':'1883|1923|1944|the madison|marshals|6666|dutton ranch|frisco king|nola king','tulsa king':'frisco king|nola king','dexter':'original sin|resurrection|new blood','the witcher':'blood origin|sirens of the deep','money heist':'berlin','la casa de papel':'berlin',
      'the big bang theory':'young sheldon|georgie|stuart fails','young sheldon':'georgie','how i met your mother':'how i met your father','vikings':'valhalla','bridgerton':'queen charlotte|reine charlotte','la chronique des bridgerton':'queen charlotte|reine charlotte','squid game':'the challenge|le defi','peaky blinders':'immortal man|l immortel','the mandalorian':'mandalorian and grogu|mandalorian et grogu|mandalorian grogu',
      'star wars':'mandalorian|andor|ahsoka|starfighter|skeleton crew|acolyte|rise of skywalker|ascension de skywalker|last jedi|derniers jedi|force awakens|reveil de la force|rogue one|solo|revenge of the sith|revanche des sith|visions','avengers':'doomsday|secret wars|endgame|infinity war|ultron|kang','john wick':'ballerina|the continental|caine',
      'harry potter':'fantastic beasts|animaux fantastiques|hogwarts legacy|cursed child|enfant maudit|wizards of baking|making magic','hunger games':'sunrise on the reaping|lever de soleil|songbirds|serpent','the hunger games':'sunrise on the reaping|lever de soleil|songbirds|serpent','the lord of the rings':'rings of power|hunt for gollum|war of the rohirrim','le seigneur des anneaux':'anneaux de pouvoir|rings of power|gollum|rohirrim',
      'jurassic park':'jurassic world|rebirth|renaissance','jurassic world':'rebirth|renaissance|dominion|fallen kingdom|chaos theory|theorie du chaos|camp cretaceous|colo du cretace','top gun':'maverick','blade runner':'2049|2099','alien':'earth|romulus|covenant|resurrection','predator':'badlands|killer of killers','the conjuring':'last rites|annabelle|the nun|first communion|heure du jugement','dune':'prophecy|messiah|messie',
      'suits':'suits la|suits l a','the office':'the paper','ncis':'origins|sydney|hawai|los angeles|new orleans|tony and ziva|tony et ziva','grey s anatomy':'station 19|private practice','american horror story':'stories','outlander':'blood of my blood','sons of anarchy':'mayans','naruto':'boruto','dragon ball':'daima|dragon ball super|dragon ball z','my hero academia':'vigilantes|illegals','invincible':'atom eve','it':'welcome to derry|bienvenue a derry','buffy the vampire slayer':'new sunnydale','buffy contre les vampires':'new sunnydale','the last kingdom':'seven kings must die','the handmaid s tale':'testaments','the handmaid s tale la servante ecarlate':'testaments','monster hunter':'rise|wilds|world','deadpool':'wolverine','spider man':'brand new day|no way home|beyond the spider verse|spider noir','superman':'man of tomorrow|supergirl','the batman':'the penguin|part ii','grease':'pink ladies','rick and morty':'the anime','power':'book ii|book iii|book iv|raising kanan|ghost|force'};
/* les bouts entre guillemets. ti : écrit comme un titre (« Anything But Ghosts »), pas comme une phrase dite par quelqu'un */
function naGuill(h){var Q=[],m,re=/\u00ab\s*([^\u00bb]{2,90}?)\s*\u00bb|\u201c([^\u201d]{2,90})\u201d|"([^"]{2,90})"|\u2018(.{2,90}?)[,.]?\u2019(?![A-Za-z])|(?:^|[\s(:\u2014\u2013-])'(.{2,90}?)[,.]?'(?![A-Za-z])/g;
  while((m=re.exec(h))){var t=m[1]||m[2]||m[3]||m[4]||m[5],a=m.index+m[0].indexOf(t),W=t.split(/[^A-Za-z0-9]+/).filter(function(w){return w&&!NA_PETITS.test(w.toLowerCase());}),M=W.filter(function(w){return /^[A-Z0-9]/.test(w);});
    Q.push({a:a,b:a+t.length,t:t,n:naN(t).trim(),ti:W.length>0&&W.length<8&&M.length>=Math.max(1,Math.ceil(W.length*.6))&&!/[!?]$/.test(t)});}
  return Q;}
/* 0 = le nom n'y est pas ; -1 = il y est mais l'article parle d'autre chose, ou on n'est pas sûr ; sinon une note : plus elle est haute, plus c'est lui le sujet */
function naLit(titre,e){
  var hd=naDe(titre),k=e.k.trim(),W=k.split(' '),re=new RegExp('(^|[^A-Za-z0-9])('+W.join('[^A-Za-z0-9]+')+')(?=[^A-Za-z0-9]|$)','gi'),m,Q=null,mieux=0,tout=naN(hd),
      gros=W.filter(function(w){return !NA_PETITS.test(w);}),numEnd=/(?:\d|\bii+|\biv|\bvi*)$/.test(k),MM,maj,fam=NA_FAM[k];
  while((m=re.exec(hd))){re.lastIndex=m.index+m[1].length+1;if(!mieux)mieux=-1;
    var pos=m.index+m[1].length,end=pos+m[2].length,mot=m[2],before=naN(hd.slice(Math.max(0,pos-60),pos)),after=naN(hd.slice(end,end+60)),suite=hd.slice(end),pre=hd.slice(0,pos);
    if(!Q){Q=naGuill(hd);MM=hd.split(/[^A-Za-z0-9’'\u2019]+/).filter(function(w){return w.length>3;});maj=MM.length>3&&MM.filter(function(w){return /^[A-Z0-9]/.test(w);}).length>.62*MM.length;}
    var q=null,avantQ=false,apresQ=false;Q.forEach(function(x){if(x.a<=pos&&x.b>=end)q=x;else if(x.ti&&x.n!==k){if(x.b<=pos)avantQ=true;else apresQ=true;}});
    /* écrit comme un titre : « the body positivity » n'est pas The Body ; « From… » n'est pas FROM */
    if(e.caps?mot!==mot.toUpperCase():!/[A-Z0-9]/.test(mot.charAt(0))&&!q)continue;
    if(!e.caps&&!q&&gros.length<3&&mot!==naDe(e.t)){var P=mot.split(/[^A-Za-z0-9]+/).filter(function(w){return w&&!NA_PETITS.test(w.toLowerCase());});if(P.some(function(w){return !/^[A-Z0-9]/.test(w);}))continue;}
    if(fam&&new RegExp(' (?:'+fam+') ').test(tout))continue;                                         /* House of the Dragon n'est pas Game of Thrones */
    var pers=NA_PERSON_A.test(after);
    if(NA_SPIN_B.test(before)||NA_PERSON_B.test(before)||NA_AFTER.test(after)||NA_AFTER2.test(after))continue;
    if(pers&&(avantQ||apresQ||!NA_SUJET.test(after)||/ (?:sequel series|spin offs?|spinoffs?|prequels?) /.test(tout)))continue;                                       /* « Obsession Director Curry Barker… » : l'article parle d'une personne */
    if(NA_REF_B.test(before)&&!/ (?:que|than|et|and|with|avec|sans|without) $/.test(before.replace(/ (?:la|le|l|les|the) $/,' ')))continue; /* « Après Obsession, … » */
    if(e.s===true&&(NA_FILM_B.test(before)||NA_FILM_A.test(after)))continue;      /* « les films Harry Potter » ≠ la série */
    if(e.s===false&&(NA_SER_B.test(before)||NA_SER_A.test(after)||NA_SEQ_B.test(before)||(!numEnd&&NA_NUM_A.test(after))))continue; /* la série, ou la suite (Dune 3) */
    if(e.s===false&&!numEnd&&/^\s*:\s*(?:[A-Z][\w\u2019'-]*\s?){1,4}(?=$|[,:\u2013\u2014|(\u00bb\u201d"\u2019])/.test(suite)&&!NA_TITRE_A.test(after))continue;                  /* « Jumanji: Open World » n'est pas Jumanji */
    if(NA_MEDIA.test(naN(pre+' '+suite)))continue;            /* jeu vidéo, LEGO, comédie musicale… */
    var note=0;
    if(q){                                                     /* entre guillemets : le titre entier, pas un bout */
      if(q.n!==k){var av=naN(hd.slice(q.a,pos)).trim(),ap=naN(hd.slice(end,q.b)).trim();if(av&&!/^(?:the|le|la|les|l|star wars|marvel|marvel s|marvel studios|dc|dc s|disney|disney s|netflix s)$/.test(av))continue;if(ap&&!(e.s!==false&&/^(?:season|saison|s\d|episode|part|partie|volume|vol|chapter|chapitre|the final|final)/.test(ap))&&!(e.s===true&&/^\s*[:\u2013\u2014]/.test(suite)))continue;}
      note=1000;if(avantQ)note=400;}
    else{
      if(avantQ)continue;                                     /* un autre titre est entre guillemets avant : c'est lui le sujet */
      if(apresQ&&!(/^\s*[:\u2013\u2014|]/.test(suite)&&!naN(pre).replace(NA_VIDE,' ').trim())&&!NA_SER_A.test(after))continue;
      var debut=pre;Q.forEach(function(x){if(!x.ti&&x.b<=pos)debut=debut.replace(x.t,' ');});var seul=!naN(debut).replace(NA_VIDE,' ').trim(),coupe=/^\s*(?:[:,\u2013\u2014|(]|$)/.test(suite);
      /* avant les deux-points, un autre titre : « House of the Dragon saison 3 : … Game of Thrones » */
      var tete=pre.match(/^(.{2,70}?)\s*(?::|\s[\u2013\u2014|-]\s)/);if(tete&&!seul){var tn=naN(tete[1]);if(/ (?:saison|season|trailer|teaser|bande annonce|film|movie|serie|series|anime|episode|review|critique) /.test(tn)&&tn.replace(NA_VIDE,' ').replace(/ (?:saison|season|episode|\d+)(?= )/g,' ').trim())continue;}
      /* collé à un autre mot en majuscule dans une phrase normale : un nom plus long (« Avengers Doomsday ») */
      if(!maj&&/^\s+[A-Z][a-z]/.test(suite)&&!NA_TITRE_A.test(after)&&!NA_SER_A.test(after)&&!NA_FILM_A.test(after)&&gros.length<3)continue;
      /* un seul vrai mot (Phony, Obsession, The Body) : il faut une preuve que c'est le titre */
      if(gros.length<2&&!e.caps){
        if(/ (?:a|an|un|une|his|her|their|its|this|that|son|sa|ses|ce|cette|some|no|very|so|more|most|plus|tres) $/.test(before)&&!/ a $/.test(W[0]+' '))continue;
        if(!(seul&&(coupe||NA_TITRE_A.test(after)))&&!NA_TITRE_B.test(before)&&!NA_SER_A.test(after)&&!/^ (?:s )?(?:trailer|teaser|bande annonce|season|saison) /.test(after)&&!(/ de (?:la |le |l |the )?$/.test(before)&&NA_SUJET.test(after)&&W.length>1))continue;}
      note=300+(seul?200:0);if(NA_TITRE_A.test(after)||NA_TITRE_B.test(before))note+=60;}
    note+=Math.max(0,99-pos)+k.length/100;if(note>mieux)mieux=note;}
  return mieux;}
/* e = {k: nom normalisé, t: ton titre, s: true série / false film / null inconnu, caps: titre écrit EN MAJUSCULES (FROM)}. Rend 0 (non) ou une note.
   Le titre d'origine (x.o, en anglais) fait foi ; la traduction ne sert que si le nom n'y est pas */
function naAbout(x,e){if(!x||!e||!e.k)return 0;var a=x.o?naLit(x.o,e):0;if(!a)a=naLit(x.t,e);return a>0?a:0;}
/* parmi tous tes titres, celui dont l'article parle le plus */
function naChoix(x,L){var b=null,bn=0,c=null,cn=0;for(var i=0;i<L.length;i++){var n=naAbout(x,L[i]);if(n>bn){if(b&&b.t!==L[i].t){c=b;cn=bn;}bn=n;b=L[i];}else if(n>cn&&b&&b.t!==L[i].t){cn=n;c=L[i];}}
  /* « Harry Potter, Emily in Paris, Jumanji : on regarde quoi ? » : une liste, donc personne */
  if(c&&bn<1000&&(' '+b.k+' ').indexOf(' '+c.k+' ')<0&&(' '+c.k+' ').indexOf(' '+b.k+' ')<0&&/^[^:,]{2,40},[^:,]{2,40}[,&:\u2026]/.test(x.o||x.t||''))return null;return b;}
function swNaMine(x,NA){var h=naN((x.t||'')+' '+(x.o||'')),e=naChoix(x,NA.filter(function(e){return h.indexOf(' '+e.k+' ')>=0;}).map(function(e){return {k:e.k,t:e.t,s:e.s,caps:e.c};}));return e?e.t:'';}
/* NA19 fin */
/* 🙈 zéro spoiler « Avengers: Doomsday » jusqu'au lundi 21/12/2026 14h15 : aucune actu du film (ni Marvel) en notification */
function zs21Bad(x,now){if(!x||now>=new Date(2026,11,21,14,15).getTime())return false;var s=String((x.t||'')+' '+(x.o||'')+' '+(x.d||'')+' '+(x.u||'')).toLowerCase();try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(_){}return /doomsday|secret ?wars|fatalis|\bdoom\b|avengers|\bmarvel\b|\bmcu\b|\brusso\b|downey|kevin feige|x-men|fantastic four|quatre fantastiques|thunderbolts|spider-man|wakanda|\bloki\b|\bthor\b|captain america|black panther|deadpool|wolverine|sorcier supreme|doctor strange|docteur strange/.test(s);}
var NIMP=/renouvel|renew|annul|cancel|date de sortie|release date|bande[- ]annonce|trailer|teaser|saison \d|season \d|premi[eè]res? images|first look|casting|rejoint|joins|officiel|official|confirm/i;
var NPN={netflix:'Netflix',prime:'Prime Video',disney:'Disney+',canal:'Canal+',max:'Max',apple:'Apple TV+',paramount:'Paramount+',tf1:'TF1+',m6:'M6+'};
/* 🔗 26/12/2026 : appli fermée, on demande d'abord à la fiche commune du compte (kv/ntfLive, voir CineNotifNuage dans index.html) si un autre appareil l'a déjà dit.
   La connexion est celle de l'appli, relue sur l'appareil ; au moindre souci, on prévient comme avant. */
function nuJeton(N){return new Promise(function(ok,non){var q=indexedDB.open('firebaseLocalStorageDb');q.onupgradeneeded=function(){q.transaction.abort();};q.onerror=function(){non(q.error);};
    q.onsuccess=function(){var b=q.result,g;try{g=b.transaction('firebaseLocalStorage').objectStore('firebaseLocalStorage').get('firebase:authUser:'+N.k+':[DEFAULT]');}catch(e){b.close();return non(e);}
      g.onerror=function(){b.close();non(g.error);};g.onsuccess=function(){b.close();var v=g.result&&g.result.value,s=v&&v.uid===N.u&&v.stsTokenManager;if(s&&s.refreshToken)ok(s);else non(new Error('pas connecté'));};};})
  .then(function(s){if(s.accessToken&&s.expirationTime-Date.now()>120000)return s.accessToken;
    return fetch('https://securetoken.googleapis.com/v1/token?key='+N.k,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(s.refreshToken)}).then(function(r){return r.json();}).then(function(j){if(!j.id_token)throw new Error('connexion');return j.id_token;});});}
function nuPrends(N,L){if(!N||!N.u||!L.length)return Promise.resolve(L);
  return limite(nuJeton(N).then(function(j){var U='https://firestore.googleapis.com/v1/projects/'+N.p+'/databases/(default)/documents/users/'+N.u+'/kv/ntfLive',H={authorization:'Bearer '+j,'content-type':'application/json'};
    function va(n){return fetch(U,{headers:H,cache:'no-store'}).then(function(r){if(r.status===404)return null;if(!r.ok)throw new Error('http '+r.status);return r.json();}).then(function(d){
      var A={},R;if(d&&d.fields&&d.fields.j)A=JSON.parse(d.fields.j.stringValue)||{};R=L.filter(function(x){return !A[x.id];});if(!R.length)return R;R.forEach(function(x){A[x.id]=Object.assign({},x,{q:Date.now()});});
      return fetch(U+'?currentDocument.'+(d?'updateTime='+encodeURIComponent(d.updateTime):'exists=false'),{method:'PATCH',headers:H,body:JSON.stringify({fields:{j:{stringValue:JSON.stringify(A)},t:{integerValue:String(Date.now())}}})}).then(function(r){if(r.ok)return R;if(n)return va(n-1);throw new Error('http '+r.status);});});}
    return va(2);}),12000).catch(function(){return L;});}
function bgNotify(){
  return caches.open('cine-notif').then(function(ca){return ca.match('notif-cfg.json').then(function(r){if(!r)return;return r.json().then(function(C){
    if(!C.native&&!C.topic)return;var S=C.sent||{},now=Date.now(),day=new Date().toISOString().slice(0,10),out=[],recu=[],AT=[];
    function send(title,body,tag,natOk,ntOk,tags,nt){if(nt){nt.id=tag;nt.at=now;}AT.push([title,body,tag,natOk,ntOk,tags,nt]);}
    function part(title,body,tag,natOk,ntOk,tags,nt){if(nt)recu.push(nt);out.push(Promise.resolve().then(function(){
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
      return suite().then(function(){return nuPrends(C.nu,AT.map(function(a){return a[6];}).filter(Boolean));}).then(function(R){var ok={};R.forEach(function(x){ok[x.id]=1;});AT.forEach(function(a){if(!a[6]||ok[a[2]])part.apply(null,a);});C.sent=S;return Promise.all(out);}).then(function(){return ca.match('recu.json').then(function(r){return r?r.json():[];}).catch(function(){return [];}).then(function(A){return recu.length?ca.put('recu.json',new Response(JSON.stringify(recu.concat(A).slice(0,40)),{headers:{'content-type':'application/json'}})):null;});}).then(function(){return ca.put('notif-cfg.json',new Response(JSON.stringify(C),{headers:{'content-type':'application/json'}}));});
    });});});}).catch(function(){});}
self.addEventListener('periodicsync',function(e){if(e.tag==='cine-notif')e.waitUntil(bgNotify());});
