/* 📺 Streamly à la télé (demandé le 22/12/2026) : tout se fait avec les flèches, OK et Retour d'une télécommande.
   Ce fichier n'est chargé que sur une télé, ou quand « Mode télé » est choisi dans le menu du profil : ailleurs, il ne coûte rien.
   · une seule chose est choisie à la fois (classe « tvf », la même que le vrai focus du navigateur)
   · une flèche cherche d'abord à côté (la même rangée), puis dans le bloc suivant : on ne saute jamais une rangée
   · sur les pages en rangées, le titre choisi s'affiche en grand en haut, et la rangée choisie reste toujours à la même place
   · chaque page se rappelle où tu étais, Retour t'y ramène */
const nat = window.nfNatif || { iv: window.setInterval.bind(window), raf: window.requestAnimationFrame.bind(window) };
const SENS = { ArrowLeft: 'g', ArrowRight: 'd', ArrowUp: 'h', ArrowDown: 'b', Left: 'g', Right: 'd', Up: 'h', Down: 'b' };
const RET = new Set(['Escape', 'GoBack', 'BrowserBack', 'XF86Back', 'Back']), cRET = new Set([461, 10009, 166]);
const FOC = 'button,a[href],[role=button],input:not([type=hidden]),select,textarea,summary,[tabindex="0"]', NON = '.nv,.dots button,.card .inf,.gd .usb,.sc .circ,.goutte,[aria-hidden=true],#quit,#sims .more,.side .ln:not([data-va^="saga:"]),.about .ln,.sec h3 .lien';
const LIG = ['abcdef', 'ghijkl', 'mnopqr', 'stuvwx', 'yz1234', '567890'];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const CSS_IN = `
:host([data-tele]){--nav:6.4vw;--gut:4.2vw;--r:.55vw;scroll-padding:0;scrollbar-width:none}
:host([data-tele])::-webkit-scrollbar{display:none}
:host([data-tele]) :focus{outline:0}
:host([data-tele]) :is(#neige,.guir,.coin,#hover,.rail .nv,.hero,.row h2 .ex,#quit,.logo .ob,.foot,.dots,.card .inf,.avis){display:none!important}
:host([data-tele]) *{scroll-snap-type:none!important}
/* ce qui est choisi : un cadre blanc net, un peu plus gros */
:host([data-tele]) .tvf{outline:.26vw solid #fff!important;outline-offset:.24vw!important}
:host([data-tele]) :is(.card,.ut,.tile,.sc,.gj,.tvk button,.act){transition:transform .16s ease-out!important}
:host([data-tele]) :is(.card,.ut,.tile,.gj).tvf{transform:scale(1.07)!important;z-index:4;box-shadow:0 1vw 2.2vw #000c!important}
:host([data-tele]) .sc.tvf{transform:scale(1.03);z-index:4;border-radius:.55vw}
:host([data-tele]) :is(.btn,.menu .it,.menu a,.ddp button,.ddb,.tgs button,.chx .li,.ln,.lien,.chans button,.tpf button,.fqz,.cph button,.nt,.nta,.ger,.srel button,.pop button,.pop a).tvf{background:#fff!important;color:#0d1113!important;outline-color:#fff!important;text-shadow:none!important}
:host([data-tele]) :is(.ln,.lien).tvf{outline-offset:.1vw!important;border-radius:.3vw}
:host([data-tele]) .circ.tvf{background:#fff!important;color:#0d1113!important;transform:scale(1.12)}
/* la barre du haut */
:host([data-tele]) .verre,:host([data-tele]) .menu.plus{-webkit-backdrop-filter:none;backdrop-filter:none;background:linear-gradient(180deg,#ffffff24,#ffffff0a 60%,#ffffff14),#20272af5}
:host([data-tele]) #nav{height:var(--nav);grid-template-rows:none;grid-template-columns:minmax(max-content,1fr) auto minmax(max-content,1fr);padding:0 var(--gut);gap:1.4vw}
:host([data-tele]) #nav::before{display:none}
:host([data-tele]) #nav>.barre{grid-area:auto;height:4.2vw;padding:.4vw;border-radius:2.1vw}
:host([data-tele]) .barre>:is(a,button){height:3.4vw;padding:0 1.5vw;border-radius:1.7vw;font-size:1.4vw}
:host([data-tele]) .barre .sbtn{width:3.8vw;padding:0;font-size:2vw}
:host([data-tele]) .barre #plus svg{font-size:1.6vw}
:host([data-tele]) .goutte{top:.4vw;height:3.4vw;border-radius:1.7vw}
:host([data-tele]) .barre .search{display:none}:host([data-tele]) .barre.cherche>:is(a,button){opacity:1;visibility:visible}:host([data-tele][data-cherche]) .barre>.sbtn{background:#0000006b;color:var(--ong,#ff5b76)}
:host([data-tele]) .barre>.tvf{background:#fff!important;color:#0d1113!important;outline:0!important;text-shadow:none}
:host([data-tele]) .logo img{height:3.1vw;max-width:none}
:host([data-tele]) .tools{gap:.9vw}
:host([data-tele]) .tools>button{width:3.6vw;height:3.6vw;font-size:1.8vw}
:host([data-tele]) .tools .me{border-radius:1.8vw!important;padding:.3vw .7vw .3vw .3vw}:host([data-tele]) .me .av{width:3vw;height:3vw}
:host([data-tele]) .tools .bd{font-size:.95vw;line-height:1.4vw;min-width:1.4vw;height:1.4vw;border-radius:.7vw}
.tvh{font:700 1.7vw/1 "Figtree",system-ui;font-variant-numeric:tabular-nums;padding-left:.5vw;text-shadow:0 .1vw .4vw #000a}
:host([data-tele]) .menu{top:calc(var(--nav) - .3vw);font-size:1.3vw;border-radius:1.4vw;min-width:22vw;max-height:calc(100vh - var(--nav) - 1vw);overflow-y:auto;scrollbar-width:none}
:host([data-tele]) .menu .it{padding:.9vw 1.4vw;gap:1vw}:host([data-tele]) .menu .it svg{font-size:1.8vw}:host([data-tele]) .menu .it .av{width:2.6vw;height:2.6vw}
:host([data-tele]) .menu.plus{width:23vw;padding:.7vw}:host([data-tele]) .menu.plus a{height:auto;padding:.85vw 1.2vw;font-size:1.4vw;border-radius:1.2vw}
:host([data-tele]) .menu.bell{width:38vw}:host([data-tele]) .menu.bell .nt{grid-template-columns:10vw 1fr}:host([data-tele]) .nti,:host([data-tele]) .nt img{width:10vw}:host([data-tele]) .nt b{font-size:1.4vw}:host([data-tele]) .nt :is(span,small){font-size:1.1vw}
/* les rangées */
:host([data-tele]) .page{background:none;min-height:100vh}
:host([data-tele]) .row{margin-top:2vw}
:host([data-tele]) .row h2,:host([data-tele]) .gh{font-size:1.75vw;margin:0 var(--gut) .3vw;min-height:2.3vw}
:host([data-tele]) .track{gap:1.1vw;padding:.9vw var(--gut) 1.3vw}
:host([data-tele]) .card{--n:4.75}:host([data-tele]) .card.port{--n:7.2}:host([data-tele]) .card.top{--n:5.4}
:host([data-tele]) .card .lb{font-size:1.15vw;padding:2.4vw .9vw .6vw}:host([data-tele]) .card .lb small{font-size:1vw}
:host([data-tele]) .card .bdg{font-size:.95vw;padding:.2vw .7vw;border-radius:.3vw}:host([data-tele]) .card .t10{width:2.2vw;font-size:.65vw}:host([data-tele]) .card .t10 b{font-size:1.1vw}
:host([data-tele]) .tpb{font-size:1.05vw}:host([data-tele]) .tpb img{width:1.9vw;height:1.9vw}
:host([data-tele]) .uts,:host([data-tele]) .tiles{grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-template-rows:none!important;grid-auto-flow:row;gap:1.1vw;padding:.9vw var(--gut) 1.3vw;overflow:visible}
:host([data-tele]) .grid{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:1.8vw 1.1vw;padding:1vw var(--gut) 6vw}
/* une bande à thème devient une rangée comme les autres, avec son titre en 3D */
:host([data-tele][data-rang]) .pband{margin:0;padding:0;background:none!important;overflow:visible}:host([data-tele][data-rang]) .pband::before{display:none}
:host([data-tele][data-rang]) .pbin{display:block;padding:0}:host([data-tele][data-rang]) .pband :is(.f3,.so,.sat,.mfd,.mtg,.pbl p,.pbl .btn){display:none}
:host([data-tele][data-rang]) .pbl{display:block;text-align:left;padding:0 var(--gut);margin-top:2vw}:host([data-tele][data-rang]) .pbl :is(h2,h2 img,h2 span){margin:0;height:3vw;width:auto;font-size:2vw;max-width:60vw;object-fit:contain;object-position:0 50%}
:host([data-tele][data-rang]) .pband .row{margin:0}:host([data-tele][data-rang]) .pband .rail .track{padding:.9vw var(--gut) 1.3vw}:host([data-tele][data-rang]) .pband .card{--n:4.75}
:host([data-tele][data-rang]) .phead{display:none}
/* le grand panneau du haut */
.tvb{position:fixed;left:0;right:0;top:0;height:56vh;z-index:20;overflow:hidden;background:var(--bg);pointer-events:none;contain:strict}
.tvb[hidden]{display:none}
.tvb::after{content:"";position:absolute;left:0;right:0;bottom:0;height:16vh;background:linear-gradient(#0000,var(--bg))}
.tvb .fd{position:absolute;right:0;top:0;width:68vw;height:100%;background:#0000}
.tvb .fd img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;opacity:0;transition:opacity .35s}
.tvb .fd img.on{opacity:1}
.tvb .fd::after{content:"";position:absolute;inset:0 0 0 -1px;background:linear-gradient(90deg,var(--bg) 0,color-mix(in srgb,var(--bg) 55%,#0000) 26%,#0000 52%),linear-gradient(180deg,#000a 0,#0000 24%)}
.tvb .tx{position:absolute;left:4.2vw;bottom:3.4vh;width:44vw;z-index:2}
.tvb .lo{height:15vh;display:flex;align-items:flex-end;margin-bottom:1.5vh}
.tvb .lo img{max-width:27vw;max-height:15vh;object-fit:contain;object-position:0 100%;filter:drop-shadow(0 .2vw .5vw #000a)}
.tvb .lo b{font:400 4vw/1.02 Anton,Impact,sans-serif;text-transform:uppercase;text-shadow:0 .2vw .8vw #000a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tvb .meta{font-size:1.3vw;gap:.4vw .7vw}.tvb .meta .age{font-size:1.1vw;line-height:1.6vw;padding:0 .5vw}.tvb .meta .vf{font-size:1.1vw}
.tvb p{margin:1.1vh 0 0;font-size:1.32vw;line-height:1.42;color:#e4e7e9;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:0;text-shadow:0 .1vw .3vw #000}
:host([data-tele][data-rang]) .page{padding-top:calc(56vh - 2vw)}:host([data-tele][data-rang]) main{padding-bottom:60vh}
/* la recherche et son clavier */
.tvk{position:fixed;left:4.2vw;top:9vw;width:25vw;z-index:22}.tvk[hidden]{display:none}
.tvk .sa{height:4.2vw;margin-bottom:1.2vw;padding:0 1.2vw;border-radius:.8vw;background:#ffffff1a;font-size:1.7vw;font-weight:700;display:flex;align-items:center;white-space:nowrap;overflow:hidden}.tvk .sa i{font-style:normal;color:#ffffff8c;font-weight:500}.tvk .sa u{flex:none;width:.16vw;height:2.2vw;margin-left:.2vw;background:var(--acc)}
.tvk .li{display:grid;grid-template-columns:repeat(6,1fr);gap:.5vw}.tvk button{height:3.6vw;border-radius:.6vw;background:#ffffff14;font-size:1.6vw;font-weight:700;color:#fff}.tvk .li:last-child{grid-template-columns:2fr 2fr 2fr;margin-top:.5vw}.tvk .li:last-child button{font-size:1.2vw}
.tvk button.tvf{background:#fff!important;color:#0d1113!important;outline:0!important;transform:scale(1.08)}
:host([data-tele][data-cherche]) .page{padding-top:8.4vw;padding-left:29vw}:host([data-tele][data-cherche]) .grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;padding:.6vw var(--gut) 6vw 2vw}:host([data-tele][data-cherche]) :is(.row h2,.gh){margin-left:2vw}:host([data-tele][data-cherche]) .track{padding-left:2vw}:host([data-tele][data-cherche]) .phead{padding-left:2vw}
:host([data-tele][data-cherche]) .track>.card{flex-basis:21vw}
/* la fiche prend tout l'écran */
:host([data-tele]) #modal{padding:0;background:var(--bg2);scrollbar-width:none}:host([data-tele]) #modal::-webkit-scrollbar{display:none}
:host([data-tele]) .sheet{width:100%;min-height:100vh;border-radius:0;animation:none;box-shadow:none}
:host([data-tele]) .sheet .x{display:none}
:host([data-tele]) .sheet .mh,:host([data-tele]) .sheet.tv .mh{aspect-ratio:auto;height:72vh;border-radius:0;min-height:0;display:block}
:host([data-tele]) .mh>img,:host([data-tele]) .mh>.fv{position:absolute;inset:0;height:100%;object-position:50% 20%}
:host([data-tele]) .mh::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,#000c 0,#0006 34%,#0000 62%)}
:host([data-tele]) .mh .in{position:absolute;left:5vw;right:5vw;bottom:2.4vw;width:auto;padding:0}
:host([data-tele]) .mh .lg{max-width:32vw;max-height:20vh}:host([data-tele]) .mh .lt{font-size:4.6vw}
:host([data-tele]) .btn,:host([data-tele]) .mh .btns .btn{height:3.7vw;padding:0 2vw 0 1.5vw;font-size:1.45vw;border-radius:.5vw;gap:.8vw}:host([data-tele]) .btn svg{font-size:2vw}:host([data-tele]) .btn.mini{height:3.2vw;font-size:1.25vw}
:host([data-tele]) .btns{gap:1vw}
:host([data-tele]) .circ{width:3.7vw;height:3.7vw;font-size:1.8vw;border-width:.16vw}:host([data-tele]) .circ.mini{width:3.2vw;height:3.2vw;font-size:1.5vw}:host([data-tele]) .circ.dlt b{font-size:1vw}
:host([data-tele]) .rate .rp{gap:.6vw;padding:.6vw}:host([data-tele]) .rate .rp button{width:3.9vw;height:3.9vw;font-size:1.9vw}:host([data-tele]) .rate .rp button::after{font-size:1.2vw}:host([data-tele]) .rate .rp .tvf::after{opacity:1}
:host([data-tele]) .mb{padding:0 5vw 6vw}:host([data-tele]) .mb .meta{font-size:1.35vw}:host([data-tele]) .mb .meta .hd{font-size:1.05vw;line-height:1.5vw}:host([data-tele]) .cols{gap:3vw;margin:.8vw 0 1.6vw;grid-template-columns:minmax(0,2fr) minmax(0,1fr)}:host([data-tele]) .cols p{font-size:1.45vw;margin-top:1vw}:host([data-tele]) .cols .side{font-size:1.25vw;gap:.8vw}
:host([data-tele]) .tgs{gap:.7vw;margin-top:1.2vw}:host([data-tele]) .tgs button{padding:.5vw 1.1vw;font-size:1.2vw}:host([data-tele]) .tgs .p3{--t:2vw}
:host([data-tele]) .fqz{font-size:1.35vw}:host([data-tele]) .fqz small{font-size:1.1vw}
:host([data-tele]) .sec h3{font-size:1.9vw;margin:2.4vw 0 1vw}:host([data-tele]) .sais{margin:2vw 0 .8vw}
:host([data-tele]) .ddb{font-size:1.4vw}:host([data-tele]) .ddp button{font-size:1.35vw;padding:.9vw 1.4vw}:host([data-tele]) .ddp button small{font-size:1.1vw}:host([data-tele]) .ddp{max-width:44vw;max-height:52vh}
:host([data-tele]) .eps li{grid-template-columns:2.6vw 17vw minmax(0,1fr) 3.4vw;gap:1.5vw;padding:1.1vw 1.2vw;border-radius:.6vw}:host([data-tele]) .eps li.tvf{background:#ffffff1f}:host([data-tele]) .eps .n{font-size:1.9vw}:host([data-tele]) .eps .tx b{font-size:1.45vw}:host([data-tele]) .eps .tx p{font-size:1.2vw}:host([data-tele]) .eps .th .pl{font-size:2.6vw}
:host([data-tele]) .sim{grid-template-columns:repeat(5,minmax(0,1fr));gap:1.4vw 1.1vw;max-height:none!important}:host([data-tele]) .sc .bx{display:none}:host([data-tele]) .sc .im{border-radius:.55vw}:host([data-tele]) .sc .im em,:host([data-tele]) .sc .lb{font-size:1.15vw}:host([data-tele]) .morebar{display:none}
:host([data-tele]) .trl{grid-template-columns:repeat(4,minmax(0,1fr));gap:1.1vw}:host([data-tele]) .trl button{font-size:1.15vw}
:host([data-tele]) .dis{grid-template-columns:repeat(8,minmax(0,1fr))}:host([data-tele]) .dis button{font-size:1.1vw}:host([data-tele]) .dis button.tvf{outline:0!important}:host([data-tele]) .dis button.tvf .tet{box-shadow:0 0 0 .3vw #fff}
:host([data-tele]) .about{font-size:1.2vw}
/* les fenêtres */
:host([data-tele]) .chx{width:62vw;margin:4vh auto;padding:2vw 0 1vw}:host([data-tele]) .chx h3{font-size:2vw;margin:0 5vw .4vw 2vw}:host([data-tele]) .chx>p{font-size:1.25vw;margin:0 2vw 1.2vw}:host([data-tele]) .chx .li{min-height:5vw;padding:.9vw 2vw;gap:1.4vw}:host([data-tele]) .chx .li b{font-size:1.4vw}:host([data-tele]) .chx .li small{font-size:1.1vw}:host([data-tele]) .chx .li.tvf small{color:#333}:host([data-tele]) .chx .qb{width:5.4vw;font-size:1.15vw}
:host([data-tele]) .gate h1{font-size:3.6vw}:host([data-tele]) .gate .ps{gap:2.6vw}:host([data-tele]) .gate .ps .av{width:13vw;height:13vw;font-size:5vw}:host([data-tele]) .gate .ps button{font-size:1.7vw;gap:1.2vw}:host([data-tele]) .gate .ps .tvf{outline:0!important;color:#fff}:host([data-tele]) .gate .ps .tvf .av{outline:.32vw solid #fff;transform:scale(1.06)}:host([data-tele]) .gate .av{transition:transform .16s}:host([data-tele]) .gate .ger{font-size:1.3vw}
:host([data-tele]) #toast{font-size:1.45vw;padding:1vw 1.8vw;bottom:3vw}
:host([data-tele]) .qz button.tvf{outline:.34vw solid #fff!important}
:host([data-tele]) .empty{font-size:1.6vw}
`;
const CSS_DEHORS = `
html.nf22-tele .tvf{outline:4px solid #fff!important;outline-offset:3px!important;box-shadow:0 0 0 9px #0009!important}
html.nf22-tele #nf22-pl .tvf{outline:0!important;box-shadow:none!important;background:#fff!important;color:#0d1113!important}
html.nf22-tele #nf22-pl .nf22-seek input.tvf{background:linear-gradient(90deg,#e5173f var(--p,0%),#ffffff80 var(--p,0%)) content-box!important;outline:.24vw solid #fff!important;outline-offset:-.3vw!important}
html.nf22-tele #nt24{top:auto!important;bottom:3vw!important;right:4.2vw!important}
html.nf22-tele .nf22-top,html.nf22-tele .nf22-bot{padding-left:4.2vw;padding-right:4.2vw}
html.nf22-tele .nf22-ctl button{width:4.4vw;height:4.4vw;font-size:2.7vw}html.nf22-tele #nf22-pl .nf22-w{width:auto;padding:0 1.2vw;border-radius:2.2vw}html.nf22-tele .nf22-w em{font-size:1.35vw}
html.nf22-tele .nf22-top button{width:4.4vw;height:4.4vw;font-size:2.8vw;border-radius:50%}html.nf22-tele .nf22-top .nf22-du{width:auto;border-radius:2.2vw;padding:0 1.4vw;font-size:1.35vw}html.nf22-tele .nf22-top b{font-size:1.9vw}
html.nf22-tele .nf22-tt{font-size:1.5vw}html.nf22-tele .nf22-seek span{font-size:1.4vw;min-width:6vw}html.nf22-tele .nf22-seek input{height:2.4vw;padding:.9vw 0}
html.nf22-tele .nf22-pan{width:42vw;bottom:13.5vw;max-height:62vh;scrollbar-width:none}html.nf22-tele .nf22-pan h5{font-size:1.7vw}html.nf22-tele #nf22-pl .nf22-pan button{font-size:1.35vw;min-height:4vw}html.nf22-tele .nf22-pan small{font-size:1.1vw}html.nf22-tele .nf22-pan .tvf small{color:#333}
html.nf22-tele .nf22-vol,html.nf22-tele #nf22-pl [data-a=fs],html.nf22-tele #nf22-pl [data-a=dl]{display:none!important}
html.nf22-tele #nf22-pl .nf22-hint{font-size:1.4vw;max-width:36vw;bottom:13.5vw}html.nf22-tele #nf22-pl .nf22-saut{font-size:1.45vw;bottom:13.5vw}html.nf22-tele #nf22-pl .nf22-saut.la+.nf22-hint{bottom:20.5vw}html.nf22-tele .nf22-st p{font-size:1.8vw}html.nf22-tele .nf22-st button{font-size:1.5vw!important}
`;

export function demarre(N) {
  const doc = document, html = doc.documentElement, A = () => { const a = N.app(); return a && a.tele ? a.tele : null; }, bri = () => window.StreamlyTV;
  let mort = false, cour = null, okE = null, okT = 0, okM = 0, long = false, pas = 0, ouvert = false, pageN = null, couN = null, vise1 = 0, prem = 0, depuis = 0, essai = 0, cherT = 0, saisi = '', sautS = 0, sautT = 0;
  const memT = new WeakMap(), memC = new Map(), pos = new Map();
  html.classList.add('nf22-tele'); const st = doc.createElement('style'); st.id = 'nf22-tele-css'; st.textContent = CSS_DEHORS; doc.head.append(st);
  /* une télé Android voit la page en 960 de large : on lui demande la même largeur qu'un petit ordi, tout tient mieux */
  const vp = doc.querySelector('meta[name=viewport]'), vp0 = vp && vp.content; if (vp && Math.min(screen.width, innerWidth) < 1200 && screen.width > screen.height) vp.content = 'width=1280, viewport-fit=cover';

  const actif = () => { let a = doc.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return a; };
  const dedans = (r, e) => { for (let x = e; x; x = x.parentNode || x.host) if (x === r) return true; return false; };
  const rect = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, X: r.right, Y: r.bottom, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, w: r.width, h: r.height }; };
  const vu = e => !e.disabled && !e.matches(NON) && !(e.closest('[hidden]')) && (e.checkVisibility ? e.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true }) : !!e.offsetParent) && e.offsetWidth > 2;
  const foc = r => { const L = r.matches && r.matches(FOC) ? [r] : []; if (r.querySelectorAll) L.push(...r.querySelectorAll(FOC)); return L.filter(vu); };

  /* ---------- sur quoi agit la télécommande en ce moment ? ---------- */
  function couche() {
    if (N.film()) { const o = N.lecteur(), p = o.querySelector('.nf22-pan'), s = o.querySelector('.nf22-st'); if (p && p.style.display !== 'none') return { k: 'pan', r: p }; if (s && s.style.display !== 'none' && s.querySelector('button')) return { k: 'st', r: s }; return { k: 'film', r: o }; }
    let h = doc.elementFromPoint(innerWidth / 2, innerHeight / 2); while (h && h.parentElement && h.parentElement !== doc.body) h = h.parentElement;
    const a = A(); if (a && N.page() && (!h || h === a.hote || h === doc.body || h === html)) {
      const S = a.S, q = s => S.querySelector(s); let x;
      for (const [k, s] of [['gate', '#gate:not([hidden])'], ['choix', '#choix:not([hidden])'], ['qz', '#qz:not([hidden])'], ['yt', '.yt'], ['rp', '#modal:not([hidden]) .rp:not([hidden])'], ['dd', '.ddp:not([hidden]),.pop:not([hidden])'], ['fiche', '#modal:not([hidden])'], ['menu', '.menu:not([hidden])']]) if ((x = q(s)) && (k !== 'dd' || x.offsetWidth)) return { k, r: x };
      return { k: 'page', r: S };
    }
    if (h && !/^(MAIN|HEADER|FOOTER|SCRIPT)$/.test(h.tagName) && h !== doc.body && h !== html && getComputedStyle(h).position === 'fixed') return { k: 'fen', r: h };
    return { k: 'doc', r: doc.body };
  }

  /* ---------- choisir ---------- */
  function choisit(e, o = {}) {
    if (!e || !e.isConnected) return false; if (cour && cour !== e) cour.classList.remove('tvf'); cour = e; e.classList.add('tvf'); if (!e.matches('button,a[href],input,select,textarea,[tabindex]')) e.tabIndex = -1;
    try { e.focus({ preventScroll: true }); } catch { } const t = e.closest('.track'); if (t) memT.set(t, e); if (!o.fixe) montreE(e, o.vite); const a = A(); if (a && a.S.contains(e)) { if (!e.closest('#nav,.tvk,.ov,.gate,.qz') && e.closest('#view')) note(e); panneau(e); if (a.pointe) a.pointe(e); } return true;
  }
  const lache = () => { if (cour) { cour.classList.remove('tvf'); try { cour.blur(); } catch { } cour = null; } };
  /* faire venir à l'écran ce qui est choisi : la rangée se cale toujours au même endroit, sa carte à gauche */
  function montreE(e, vite) {
    const b = vite ? 'instant' : 'smooth', a = A(), t = e.closest('.track'); if (t) { const r = rect(e), g = rect(t), m = parseFloat(getComputedStyle(t).paddingLeft) || 0; t.scrollTo({ left: t.scrollLeft + r.x - g.x - m, behavior: b }); }
    if (!a || !a.S.contains(e)) { if (!N.film()) e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: b }); else if (e.closest('.nf22-pan')) e.scrollIntoView({ block: 'nearest', behavior: 'instant' }); return; }
    if (e.closest('#nav,.tvk')) return; const v = e.closest('#view'), H = innerHeight;
    if (v) { const p = v.firstElementChild; let s = e; while (s.parentElement && s.parentElement !== p) s = s.parentElement;
      if (a.hote.hasAttribute('data-rang')) { const c = e.closest('.pband') || e.closest('.row') || s; return a.hote.scrollTo({ top: a.hote.scrollTop + rect(c).y + (c.matches('.pband') ? innerWidth * .02 : 0) - H * .56, behavior: b }); }
      const r = rect(e.closest('.row') || e), n = innerWidth * .075; if (e.closest('.row') || r.y < n || r.Y > H * .84) a.hote.scrollTo({ top: Math.max(0, a.hote.scrollTop + r.y - (e.closest('.row') ? n : Math.max(n, H * .36 - r.h / 2))), behavior: b }); return; }
    const o = e.closest('#modal,#choix,#gate,#qz,.menu,.ddp,.pop'); if (!o) return; const r = rect(e), z = rect(o); if (o.id === 'modal' && e.closest('.mh')) return o.scrollTo({ top: 0, behavior: b });
    if (r.y < z.y + z.h * .16 || r.Y > z.y + z.h * .84) o.scrollTo({ top: o.scrollTop + r.y - z.y - z.h * .42 + r.h / 2, behavior: b });
  }

  /* ---------- les flèches : d'abord à côté, puis le bloc suivant ---------- */
  const bon = (d, a, b) => { const v = Math.min(a.h, b.h) * .4, l = Math.min(a.w, b.w) * .4; return d === 'b' ? b.y >= a.Y - v && b.cy > a.cy + 1 : d === 'h' ? b.Y <= a.y + v && b.cy < a.cy - 1 : b.y < a.Y - 3 && b.Y > a.y + 3 && (d === 'd' ? b.x >= a.X - l && b.cx > a.cx + 1 : b.X <= a.x + l && b.cx < a.cx - 1); };
  const loin = (d, a, b) => d === 'b' ? b.y - a.Y : d === 'h' ? a.y - b.Y : d === 'd' ? b.x - a.X : a.x - b.X;
  function prend(d, a, V) {   /* la ligne la plus proche, puis le plus en face */
    const m = Math.min(...V.map(x => loin(d, a, x[1]))), h = d === 'h' || d === 'b', L = V.filter(x => loin(d, a, x[1]) <= m + (h ? x[1].h : x[1].w) * .5);
    const e = L.sort((x, y) => h ? Math.abs(x[1].cx - a.cx) - Math.abs(y[1].cx - a.cx) : Math.abs(x[1].cy - a.cy) - Math.abs(y[1].cy - a.cy))[0][0], t = h && e.closest('.track'), x = t && memT.get(t);
    if (t && x && x.isConnected && x !== e && vu(x)) return x; if (t && h) { const z = foc(t), g = rect(t).x; return z.find(c => rect(c).x >= g) || e; } return e;
  }
  function cherche(d, e, racine) {
    const a = rect(e), av = d === 'h' || d === 'g';
    for (let c = e; c && c !== racine;) {
      const p = c.parentNode; if (!p) return null; const V = []; let m = null;
      for (let s = av ? c.previousElementSibling : c.nextElementSibling; s; s = av ? s.previousElementSibling : s.nextElementSibling) {
        const X = foc(s).map(x => [x, rect(x)]).filter(x => bon(d, a, x[1])); if (!X.length) { if (V.length && X.length === 0 && foc(s).length) break; continue; }
        const l = Math.min(...X.map(x => loin(d, a, x[1]))); if (m !== null && l > m + X[0][1].h * .5) break; m = m === null ? l : Math.min(m, l); V.push(...X);
      }
      if (V.length) return prend(d, a, V); if (p === racine) return null; c = p;
    }
    return null;
  }
  const premier = r => { const L = foc(r); return L.find(e => { const b = rect(e); return b.Y > 0 && b.y < innerHeight; }) || L[0] || null; };
  function va(d, vite) {
    const c = couche(), a = A(); if (c.k === 'film') return film(d, vite); if (c.k === 'yt') return;
    if (!cour || !cour.isConnected || !dedans(c.r, cour) || !vu(cour)) return defaut(c, true);
    if (cour.matches('input:not([type=range]):not([type=checkbox]),textarea') && (d === 'g' || d === 'd') && cour.value) return 'laisse';
    /* un épisode : à droite, son téléchargement ; à gauche, on y revient */
    if (d === 'd' && cour.matches('.eps li')) { const x = cour.querySelector('.dlt'); if (x) return choisit(x, { fixe: 1 }); } if (d === 'g' && cour.matches('.eps .dlt')) return choisit(cour.closest('li'), { fixe: 1 });
    let e = cour.matches('.eps .dlt') ? cherche(d, cour.closest('li'), c.r) : cherche(d, cour, c.r);
    if (a && c.k === 'page') {
      const nav = cour.closest('#nav'); if (nav && d === 'b') { const x = memC.get('page'); e = x && x.isConnected && vu(x) ? x : dep(a) || e; }
      else if (e && !nav && e.closest('#nav')) { if (a.hote.scrollTop > innerHeight && d === 'h') return choisit(dep(a)); memC.set('page', cour); e = a.S.querySelector('#tabs>.on') || e; if (!vu(e)) e = a.S.querySelector('#plus') || e; }
      else if (!e && d === 'g' && !nav && !cour.closest('.tvk')) return;   /* au bord gauche : rien */
    }
    if (e && d === 'd' && cour.closest('.tvk') && !e.closest('.tvk')) e = [...a.S.querySelectorAll('#view .card,#view .sc')].find(vu) || e;
    if (e) return choisit(e, { vite });
    /* au bord : un petit coup d'épaule */
    if (!vite && cour.animate) cour.animate([{ translate: '0 0' }, { translate: d === 'd' ? '.5vw 0' : d === 'g' ? '-.5vw 0' : d === 'b' ? '0 .5vw' : '0 -.5vw' }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' });
  }

  /* ---------- où se poser quand une page, une fiche ou un menu s'ouvre ---------- */
  const dep = a => { const v = a.S.querySelector('#view'); if (a.ou() === 'recherche') return a.S.querySelector('.tvk button'); return [...v.querySelectorAll('.page>*')].reduce((r, s) => r || (s.hidden ? null : foc(s).find(e => !e.matches('.ret'))), null) || foc(v)[0] || null; };
  function defaut(c, force) {
    const r = c.r, q = s => { const e = [...r.querySelectorAll(s)].find(vu); return e || null; }; let e = null;
    if (c.k === 'page') e = dep(A()); else if (c.k === 'fiche') e = q('.mh .btns .btn') || q('.mh .btns button'); else if (c.k === 'gate') e = q('.ps button') || q('.btn.w'); else if (c.k === 'choix') e = q('.li') || q('[data-cpote]') || q('.btn.w'); else if (c.k === 'qz') e = q('[data-qsuite]') || q('[data-qr]') || q('.btn.w') || premier(r); else if (c.k === 'dd') e = q('.on,[aria-selected=true]') || premier(r); else if (c.k === 'pan') e = q('.on') || premier(r); else if (c.k === 'menu') e = q('.on') || premier(r); else if (c.k === 'fen') e = q('#acl-mail') || premier(r); else if (c.k === 'doc') e = force ? premier(doc.querySelector('main') || r) : null; else e = premier(r);
    return e ? choisit(e, { vite: c.k !== 'page' }) : false;
  }
  const cleP = a => a.cle(), note = e => { const a = A(), s = e.closest('.row,.pband,.grid'), k = e.dataset; pos.set(cleP(a), { t: s ? (s.querySelector('h2') || {}).textContent || '' : '', id: k.id || k.va || k.c || k.jeu || k.plat || '', q: k.id ? 'id' : k.va ? 'va' : k.c ? 'c' : k.jeu ? 'jeu' : k.plat ? 'plat' : '', n: s ? foc(s).indexOf(e) : 0 }); };
  /* on revient sur une page déjà vue : retrouver la même carte (les rangées se remplissent petit à petit) */
  function retrouve(a, p, fin) {
    const v = a.S.querySelector('#view'), B = [...v.querySelectorAll('.row,.pband,.grid')].filter(s => ((s.querySelector('h2') || {}).textContent || '') === p.t), s = B.find(x => p.q && x.querySelector(`[data-${p.q}="${CSS.escape(p.id)}"]`)) || B[0];
    const e = s && p.q && s.querySelector(`[data-${p.q}="${CSS.escape(p.id)}"]`) || (!p.t && p.q && v.querySelector(`[data-${p.q}="${CSS.escape(p.id)}"]`)); if (e && vu(e)) return e; return fin ? (s && foc(s)[Math.max(0, p.n)]) || (s && foc(s)[0]) || null : null;
  }
  /* toutes les 200 ms : la page a changé, une fiche s'est ouverte ou fermée ? La sélection suit */
  function veille() {
    if (mort) return;
    /* sur une télé, Streamly s'ouvre directement sur « Regarder » (le site finit parfois de se préparer après : on insiste quelques secondes, pas plus) */
    if (!ouvert && N.pret() && !['acl-ov', 'maint-ov'].some(i => (doc.getElementById(i) || {}).offsetWidth)) { const n = Date.now(); prem ||= n; if (!N.page()) { depuis = 0; if (n - essai > 500) { essai = n; N.ouvre(); } } else { depuis ||= n; if (n - depuis > 2500) ouvert = true; } if (n - prem > 15000) ouvert = true; }
    const c = couche(), a = A(); if (a) prepare(a, c);
    if (c.k === 'film') { if (couN !== c.r) { couN = c.r; lache(); } const o = c.r; if (cour && o.classList.contains('nf22-idle')) lache(); return; }
    if (c.k === 'page') {
      const pg = a.S.querySelector('#view').firstElementChild;
      if (pageN !== pg) { const neuve = pageN !== pg; pageN = pg; vise1 = Date.now(); couN = c.r; a.revient0 = a.recule(); if (neuve && cour && !cour.closest('.tvk') && !(cour.closest('#nav') && !a.S.contains(cour))) { if (!cour.isConnected || !cour.closest('.tvk')) lache(); } }
      if (cour && cour.isConnected && dedans(c.r, cour) && vu(cour)) { couN = c.r; return; }
      if (couN !== c.r) { couN = c.r; const x = memC.get('page'); if (x && x.isConnected && vu(x)) return void choisit(x, { fixe: 1 }); }
      const p = a.recule() ? pos.get(cleP(a)) : null, tard = Date.now() - vise1; let e = p ? retrouve(a, p, tard > 2600) : null; if (!e && (!p || tard > 2600)) e = dep(a);
      if (e && !e.matches('.fant')) choisit(e, { vite: !!p }); return;
    }
    if (couN !== c.r) { if (a && couN === a.S && cour && cour.isConnected) memC.set('page', cour); else if (cour && couN && couN.isConnected) memC.set(couN, cour); couN = c.r; const x = memC.get(c.r); if (x && x.isConnected && vu(x) && dedans(c.r, x)) return void choisit(x, { fixe: 1 }); if (cour && !dedans(c.r, cour)) lache(); }
    if (c.k === 'yt') return lache(); if (cour && cour.isConnected && dedans(c.r, cour) && vu(cour)) return; if (c.k === 'fiche' && cour && !cour.isConnected) { const m = cour.className; cour = null; const x = m && [...c.r.querySelectorAll('button')].find(b => b.className === m.replace(/\s*tvf/, '') && vu(b)); if (x && /circ/.test(m)) return void choisit(x, { fixe: 1 }); }
    if (c.k !== 'doc') defaut(c);
  }

  /* ---------- la page : le panneau du haut, l'heure, le clavier ---------- */
  let tvb = null, tvk = null, hor = null, panT = 0, panQ = null, fi = 0;
  function prepare(a, c) {
    const S = a.S; if (!tvb || !S.contains(tvb)) {
      a.hote.dataset.tele = '1'; const s = doc.createElement('style'); s.textContent = CSS_IN; s.className = 'tvcss'; S.prepend(s);
      tvb = doc.createElement('div'); tvb.className = 'tvb'; tvb.hidden = true; tvb.innerHTML = '<div class="fd"><img alt=""><img alt=""></div><div class="tx"><div class="lo"></div><div class="meta"></div><p></p></div>'; S.querySelector('#app').after(tvb);
      tvk = doc.createElement('div'); tvk.className = 'tvk'; tvk.hidden = true; tvk.innerHTML = '<div class="sa"></div>' + LIG.map(l => `<div class="li" style="margin-bottom:.5vw">${[...l].map(x => `<button data-tk="${x}">${x.toUpperCase()}</button>`).join('')}</div>`).join('') + '<div class="li"><button data-tk=" ">Espace</button><button data-tk="<">⌫ Effacer</button><button data-tk="0x">Tout effacer</button></div>'; S.querySelector('#app').before(tvk);
      tvk.addEventListener('click', e => { const b = e.target.closest('[data-tk]'); if (b) tape(b.dataset.tk); });
      hor = doc.createElement('span'); hor.className = 'tvh'; S.querySelector('.tools').append(hor);
      S.querySelector('#sbtn').onclick = () => { saisi = ''; ecritS(); a.cherche(''); };
    }
    const h = new Date().toTimeString().slice(0, 5); if (hor.textContent !== h) hor.textContent = h;
    const ch = a.ou() === 'recherche'; if (tvk.hidden === ch) { tvk.hidden = !ch; a.hote.toggleAttribute('data-cherche', ch); if (ch) { saisi = a.q(); ecritS(); } }
    const v = S.querySelector('#view'), r = !ch && !!v.querySelector('.page>.row .track,.page>.pband') && !v.querySelector('.grid,.gqz,.cer,#tpv,.sgh,#sgl'); if (a.hote.hasAttribute('data-rang') !== r) { a.hote.toggleAttribute('data-rang', r); tvb.hidden = !r; }
  }
  const ecritS = () => { if (tvk) tvk.querySelector('.sa').innerHTML = (saisi ? esc(saisi).replace(/ $/, '&nbsp;') : '<i>Cherche un titre…</i>') + '<u></u>'; };
  function tape(k) { if (k === '<') saisi = saisi.slice(0, -1); else if (k === '0x') saisi = ''; else if (saisi.length < 40) saisi += k; ecritS(); clearTimeout(cherT); cherT = setTimeout(() => { const a = A(); if (a) a.cherche(saisi); }, 380); }
  function panneau(e) {
    const a = A(); if (!tvb || tvb.hidden || !e.closest('#view')) return; clearTimeout(panT); panT = setTimeout(async () => {
      const d = e.dataset, k = d.c !== undefined ? a.cartes()[d.c] : null; let t = d.id ? a.T.get(d.id) : (d.va || '').startsWith('mk:') ? a.T.get(d.va.slice(3)) : null; const jeton = panQ = {}, bonj = () => panQ === jeton && !mort;
      if (k) { ecritP({ n: k.name, meta: esc(k.sub || ''), img: (k.dos || '').replace('/w780/', '/w1280/') || k.poster }); t = await a.titreK(k).catch(() => null); if (!bonj() || !t) return; }
      if (!t) { const i = e.querySelector('img'), s = e.closest('.row,.pband'), h = s && s.querySelector('h2'); const o = { n: (d.name || e.getAttribute('title') || e.textContent || '').trim(), meta: h ? esc([...h.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join('').trim()) : '', img: i && !/\/w(300|92|154)\//.test(i.src) && /tmdb/.test(i.src) ? i.src.replace(/\/w\d+\//, '/w1280/') : null }; ecritP(o); if (d.va || d.plat) a.fondDe(d).then(f => { if (bonj() && f) ecritP({ ...o, img: a.IMG + 'w1280' + f }); }).catch(() => { }); return; }
      const pose = () => ecritP({ n: t.n, logo: t.logo, syn: t.syn, meta: (k && k.sub ? `<b>${esc(k.sub)}</b><i>•</i>` : '') + a.meta(t) + (t.note ? `<i>•</i><span>★ ${t.note.toFixed(1).replace('.', ',')}</span>` : '') + ' ' + a.dVF(t), img: t.dos ? a.IMG + 'w1280' + t.dos : t.aff ? a.IMG + 'w780' + t.aff : '' }); pose();
      if (!t.logo || !t.syn) { setTimeout(() => { if (bonj()) a.details(t).then(() => { if (bonj()) pose(); }).catch(() => { }); }, 260); }
    }, 150);
  }
  let im0 = '';
  function ecritP(o) {
    const lo = tvb.querySelector('.lo'), x = o.logo ? A().IMG + 'w500' + o.logo : ''; if (lo.dataset.x !== (x || o.n)) { lo.dataset.x = x || o.n; if (x) { const i = new Image(); i.alt = o.n; i.src = x; i.decode().catch(() => { }).then(() => { if (lo.dataset.x === x) lo.replaceChildren(i); }); } else lo.innerHTML = `<b>${esc(o.n)}</b>`; }
    tvb.querySelector('.meta').innerHTML = o.meta || ''; tvb.querySelector('p').textContent = o.syn || ''; if (o.img === null) return; const u = o.img || ''; if (u === im0) return; im0 = u; const I = tvb.querySelectorAll('.fd img'); if (!u) return I.forEach(i => i.classList.remove('on'));
    let mis = 0; const met = (x, n) => { const g = new Image(); g.src = x; return g.decode().then(() => { if (im0 !== u || mis >= n) return; if (mis) { mis = n; I[fi].src = x; return; } mis = n; fi = 1 - fi; I[fi].src = x; I[fi].classList.add('on'); I[1 - fi].classList.remove('on'); }); };
    met(u.replace('/w1280/', '/w780/'), 1).catch(() => { }); met(u, 2).catch(() => { }); setTimeout(() => { if (im0 === u && !mis) I.forEach(i => i.classList.remove('on')); }, 900);
  }

  /* ---------- pendant un film ---------- */
  function film(d, vite) {
    const o = N.lecteur(), dans = cour && o.contains(cour) && !o.classList.contains('nf22-idle'); N.reveil(); if (dans && !cour.matches('.nf22-seek input')) { const e = cherche(d, cour, o); if (e) return choisit(e, { fixe: 1 }); if (d === 'b' || (d === 'h' && cour.closest('.nf22-top'))) lache(); return; }
    if (d === 'g' || d === 'd') { const n = Date.now(); sautS = vite ? Math.min(60, sautS + (n - sautT > 900 ? 10 : 0) || 10) : 10; if (!vite) sautT = n; return N.saute(d === 'd' ? sautS : -sautS); }
    if (dans) { const e = cherche(d, cour, o); if (e) return choisit(e, { fixe: 1 }); return lache(); }
    const x = d === 'h' ? [...o.querySelectorAll('.nf22-saut.la,.nf22-hint.nf22-act,[data-a=x]')].find(vu) : o.querySelector('[data-a=pp]'); if (x) choisit(x, { fixe: 1 });
  }

  /* ---------- OK, OK appuyé longtemps, Retour ---------- */
  function clic(e) {
    if (!e || !e.isConnected) return; if (e.matches('input[type=text],input[type=email],input[type=password],input[type=search],input:not([type]),textarea')) { e.focus(); if (bri() && bri().clavier) bri().clavier(); return; } if (e.matches('select') && e.showPicker) { try { e.showPicker(); } catch { } return; }
    if (e.matches('#plus,#me,#bell')) memC.set('page', e); if (e.closest('#nav') && !e.matches('#plus,#me,#bell')) memC.delete('page'); e.click(); setTimeout(veille, 30);
  }
  function longue(e) { const a = A(); if (!e || !a) return; const x = e.dataset.c !== undefined && e.querySelector('[data-cinf]'); if (x) return x.click(); if (e.dataset.id) return a.joue(e.dataset.id); if (e.matches('.eps li')) { const b = e.querySelector('.dlt'); if (b) b.click(); } }
  function ok(e) {
    if (e.repeat) { if (!long && okE && Date.now() - okT > 550) { long = true; clearTimeout(okM); longue(okE); } return; }
    const c = couche(); if (c.k === 'film' && !(cour && c.r.contains(cour) && !c.r.classList.contains('nf22-idle'))) { N.pause(); N.reveil(); okE = null; return; } if (!cour || !cour.isConnected || !dedans(c.r, cour)) { defaut(c, true); okE = null; return; }
    okE = cour; okT = Date.now(); long = false; const el = okE; if (!el.matches('.card[data-c],.card[data-id],.eps li')) { okE = null; return clic(el); } clearTimeout(okM); okM = setTimeout(() => { if (okE === el && !long) { okE = null; clic(el); } }, 720);   /* télécommande qui ne dit jamais « relâché » */
  }
  function lacheOk() { if (okE && !long) { const e = okE; okE = null; clearTimeout(okM); clic(e); } okE = null; }
  let adieu = 0;
  /* vrai : c'est fait ; faux : il n'y a plus rien à fermer (l'appli de la télé peut se fermer) */
  function retour() {
    const c = couche(), a = A(); if (c.k === 'pan') { N.panneau(''); return true; } if (c.k === 'film' || c.k === 'st') { if (cour && c.k === 'film' && !c.r.classList.contains('nf22-idle') && c.r.contains(cour)) { lache(); c.r.classList.add('nf22-idle'); return true; } N.fermeFilm(); return true; }
    if (c.k === 'menu') { const b = { nav2: '#plus', memenu: '#me', bellmenu: '#bell' }[c.r.id]; c.r.hidden = true; const e = a.S.querySelector(b); if (e) { e.setAttribute('aria-expanded', 'false'); choisit(e, { fixe: 1 }); } return true; } if (c.k === 'rp') { c.r.hidden = true; return true; }
    /* page de connexion ou maintenance : rien à fermer derrière, un deuxième Retour quitte l'appli */
    if (c.k === 'fen' && /^(acl|maint)-ov$/.test(c.r.id)) { if (Date.now() - adieu < 3000) return false; adieu = Date.now(); if (bri()) N.dit('Encore une fois Retour pour quitter Streamly'); return true; }
    if (c.k === 'fen' || c.k === 'doc') { if (c.k === 'doc' && N.pret()) { N.ouvre(); return true; } const x = c.r.querySelector('.x,.close,.modal-close,[aria-label^=Fermer],[data-x]'); if (x && vu(x)) { x.click(); return true; } doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, detail: 1 })); return true; }
    if (!a) return false; if (N.app().retour()) { setTimeout(veille, 30); return true; }
    /* à l'accueil : d'abord remonter tout en haut, puis la barre, puis demander */
    if (cour && !cour.closest('#nav')) { if (a.hote.scrollTop > innerHeight * .4) { choisit(dep(a)); return true; } memC.set('page', cour); choisit(a.S.querySelector('#tabs>.on') || a.S.querySelector('#tabs>a')); return true; }
    if (Date.now() - adieu < 3000) return false; adieu = Date.now(); if (bri()) a.toast('Encore une fois Retour pour quitter Streamly'); return true;
  }

  function touche(e) {
    if (mort || e.ctrlKey || e.metaKey || e.altKey || (e.key === 'Escape' && !e.isTrusted && !window.__teleTest)) return; const a = actif(), txt = a && a.matches && a.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea'), d = SENS[e.key], stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (d) { if (a && a.matches && a.matches('select') && a !== cour) return; const n = Date.now(); if (e.repeat && n - pas < 95) return stop(); pas = n; if (va(d, e.repeat) !== 'laisse') stop(); return; }
    if (e.key === 'Enter' || e.keyCode === 13) { if (txt) { if (a !== cour) choisit(a, { fixe: 1 }); if (bri() && bri().clavier) bri().clavier(); return; } stop(); return ok(e); }
    if (RET.has(e.key) || cRET.has(e.keyCode) || (e.key === 'Backspace' && !txt)) { const c = couche(); if (c.k === 'page' && e.key === 'Backspace' && A().ou() === 'recherche' && saisi) { stop(); return tape('<'); } stop(); if (!e.repeat) retour(); return; }
    const film1 = N.film(); if (film1 && /^Media(PlayPause|Play|Pause|Stop)$/.test(e.key) || film1 && [415, 19, 10252].includes(e.keyCode)) { stop(); N.pause(); return N.reveil(); } if (film1 && (e.key === 'MediaFastForward' || e.keyCode === 417)) { stop(); N.saute(30); return N.reveil(); } if (film1 && (e.key === 'MediaRewind' || e.keyCode === 412)) { stop(); N.saute(-30); return N.reveil(); }
    /* un vrai clavier : une lettre ouvre la recherche et s'écrit */
    if (!txt && !film1 && /^[\p{L}\p{N} ]$/u.test(e.key)) { const c = couche(), x = A(); if (c.k !== 'page' || !x || (e.key === ' ' && x.ou() !== 'recherche')) return; stop(); if (x.ou() !== 'recherche') { saisi = ''; } tape(e.key.toLowerCase()); }
  }
  const releve = e => { if (e.key === 'Enter' || e.keyCode === 13) { if (okE || long) { e.preventDefault(); e.stopImmediatePropagation(); } lacheOk(); long = false; } };
  window.addEventListener('keydown', touche, true); window.addEventListener('keyup', releve, true);
  const iv = nat.iv(veille, 200); veille();
  const moi = { retour, va, ok: () => { clic(cour); }, ici: () => cour, couche, arrete() { mort = true; clearInterval(iv); window.removeEventListener('keydown', touche, true); window.removeEventListener('keyup', releve, true); lache(); html.classList.remove('nf22-tele'); st.remove(); if (vp && vp0) vp.content = vp0; const a = A(); if (a) { ['data-tele', 'data-rang', 'data-cherche'].forEach(x => a.hote.removeAttribute(x)); [tvb, tvk, hor, a.S.querySelector('.tvcss')].forEach(x => x && x.remove()); } if (window.StreamlyTele === moi) delete window.StreamlyTele; } };
  window.StreamlyTele = moi; return moi;
}
