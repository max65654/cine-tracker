// 🎥 La caméra qui tourne sans accroc (23/12/2026)
// Un film a 24 images par seconde, un écran en montre 60 : 60 / 24 = 2,5. Sans rien faire, une image reste 3 tours d'écran, la suivante 2, puis 3, puis 2… : quand la caméra tourne, ça accroche.
// Ici chaque image reste exactement le même temps : quand l'écran change au milieu d'une image, il montre le mélange juste des deux. Rien n'est inventé, le film garde son allure.
// Tout se fait dans un programme à part (son horloge ne dépend pas de la page) avec la carte graphique. Si l'appareil ne suit pas, on arrête tout de suite et le film continue comme avant, sans que rien ne se voie.

/* quelle image montrer, et avec quel mélange. Les temps sont en millisecondes */
export class Cadence {
  constructor(T, D) { this.T = T; this.D = D; this.vide(); }
  vide() { const l = (this.F || []).map(f => f.x); this.F = []; this.base = null; this.n = 0; this.v = 1; return l; }
  /* une image du film arrive : mt = sa place dans le film (s), at = quand le navigateur pense la montrer, x = où elle est rangée. Rend les places libérées si le film a sauté */
  ajoute(mt, at, x, v = 1) {
    let l = []; const t = mt * 1000 / v, b = at - t;
    if (v !== this.v && this.base !== null && Math.abs(v - this.v) < .1) { const p = this.base + mt * 1000 / this.v, b2 = p - t; this.F.forEach(f => f.t += this.base - b2); this.base = b2; this.v = v; }   /* le lecteur se cale (1,02 au lieu de 1) : la même heure, comptée à la nouvelle vitesse */
    const der = this.F[this.F.length - 1]; if (v !== this.v || (this.base !== null && Math.abs(b - this.base) > 120) || (der && (t <= der.t || t - der.t > 400))) l = this.vide();
    this.v = v; this.n++; if (this.base === null) this.base = b; else this.base += (b - this.base) * Math.max(.02, 1 / this.n);
    this.F.push({ t, x }); return l;
  }
  /* td = début du tour d'écran. Rend { a, b, w } : l'image a, et la part w de l'image b ; libres = places à rendre */
  choix(td) {
    const libres = [], m0 = td - this.D - this.base, m1 = m0 + this.T; if (this.base === null || !this.F.length) return null;
    while (this.F.length > 1 && this.F[1].t <= m0) libres.push(this.F.shift().x);
    const a = this.F[0], b = this.F[1]; let w = b && b.t < m1 ? (m1 - b.t) / this.T : 0; w = w < .04 ? 0 : w > .96 ? 1 : w;
    return { a: a.x, b: w ? b.x : a.x, w, libres, seule: !b, age: m1 - a.t };
  }
}

/* combien de temps garder une image avant de la montrer. L = pour chaque image du début : [arrivée - place dans le film, heure prévue - place dans le film].
   Il faut la suivante deux tours d'écran d'avance (un pour dessiner, un pour le mélange) */
export function retard(L, T) { const b = L.reduce((s, x) => s + x[1], 0) / L.length, q = L.map(x => x[0] - b).sort((x, y) => x - y)[Math.max(0, L.length - 2)]; return Math.max(T, q + 2 * T + 3); }
export const TROP = 62;   /* au-delà, l'image serait en retard sur les voix : on ne lisse pas */

/* le programme à part */
const OUVRIER = `'use strict';const TROP=${TROP},Cadence=${Cadence.toString().replace(/^class Cadence/, 'class')};${retard.toString()}
let G,C,P,U={},MO=null,GR=null,FB=[],K=null,L=[],E=[],org=0,T=0,D=0,go=0,der=0,mes=[],lat=[],vus='',montre=0,S={n:0,saut:0,tard:0,vu:0},mauvais=0,vues=0,at0=0,VW=0,VH=0,per=41.7;
const dit=o=>postMessage(o),abs=()=>performance.timeOrigin+performance.now();
function sh(t,s){const x=G.createShader(t);G.shaderSource(x,s);G.compileShader(x);if(!G.getShaderParameter(x,G.COMPILE_STATUS))throw new Error(G.getShaderInfoLog(x)||'shader');return x;}
/* 4K : la recopier en entier 24 fois par seconde prenait le plus gros de la carte graphique. WebGPU lit l'image là où elle est et la range directement à la taille de l'écran */
async function carte(m){if(!m.gpu||!navigator.gpu)return null;const a=await navigator.gpu.requestAdapter();if(!a||a.isFallbackAdapter||(a.info&&a.info.isFallbackAdapter))return null;return a.requestDevice();}
async function debut(m){C=m.c;org=performance.timeOrigin;C.width=m.w;C.height=m.h;let d=null;try{d=await Promise.race([carte(m),new Promise(r=>setTimeout(r,2500,null))]);}catch(e){}
  if(d)gpu(d);else gl(m);go=1;if(suite)taille(suite);requestAnimationFrame(tour);}
function gpu(d){const x=C.getContext('webgpu'),f=navigator.gpu.getPreferredCanvasFormat();if(!x)throw new Error('contexte');x.configure({device:d,format:f,alphaMode:'opaque'});d.lost.then(()=>arret('gpu perdu'));d.onuncapturederror=e=>arret('gpu '+(e.error&&e.error.message||''));
  const V='struct O{@builtin(position) p:vec4f,@location(0) u:vec2f};@group(0) @binding(0) var<uniform> k:vec4f;@group(0) @binding(1) var s:sampler;@vertex fn v(@builtin(vertex_index) i:u32)->O{let q=vec2f(f32(i&1u),f32(i>>1u));var o:O;o.u=vec2f(q.x,1.-q.y);o.p=vec4f((q*2.-1.)*k.xy,0.,1.);return o;}',
    pl=(c,t)=>{const mo=d.createShaderModule({code:V+c});return d.createRenderPipeline({layout:'auto',vertex:{module:mo,entryPoint:'v'},fragment:{module:mo,entryPoint:'f',targets:[{format:t}]},primitive:{topology:'triangle-strip'}});},
    A=pl('@group(0) @binding(2) var t:texture_external;@fragment fn f(i:O)->@location(0) vec4f{return vec4f(textureSampleBaseClampToEdge(t,s,i.u).rgb,1.);}','rgba8unorm'),
    /* le mélange se fait sur la lumière, pas sur les nombres */
    B=pl('@group(0) @binding(2) var a:texture_2d<f32>;@group(0) @binding(3) var b:texture_2d<f32>;@fragment fn f(i:O)->@location(0) vec4f{let x=textureSample(a,s,i.u).rgb;let y=textureSample(b,s,i.u).rgb;return vec4f(select(x,sqrt(mix(x*x,y*y,vec3f(k.z))),k.z>0.),1.);}',f),
    sm=d.createSampler({magFilter:'linear',minFilter:'linear'}),bf=()=>d.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ka=bf(),kb=bf();let T6=[],VU=[],GB=new Map(),kv='';
  const passe=(vue,p,g)=>{const e=d.createCommandEncoder(),r=e.beginRenderPass({colorAttachments:[{view:vue,loadOp:'clear',storeOp:'store',clearValue:{r:0,g:0,b:0,a:1}}]});r.setPipeline(p);r.setBindGroup(0,g);r.draw(4);r.end();d.queue.submit([e.finish()]);};
  MO={nom:'gpu',range(){T6.forEach(t=>t.destroy());GB.clear();T6=[];for(let i=0;i<6;i++)T6.push(d.createTexture({size:[C.width,C.height],format:'rgba8unorm',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}));VU=T6.map(t=>t.createView());},
    prend(f,x,kx,ky){const k=kx+'|'+ky;if(k!==kv){kv=k;d.queue.writeBuffer(ka,0,new Float32Array([kx,ky,0,0]));}passe(VU[x],A,d.createBindGroup({layout:A.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ka}},{binding:1,resource:sm},{binding:2,resource:d.importExternalTexture({source:f})}]}));},
    montre(a,b,w){const k=a*8+b;let g=GB.get(k);if(!g){g=d.createBindGroup({layout:B.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:kb}},{binding:1,resource:sm},{binding:2,resource:VU[a]},{binding:3,resource:VU[b]}]});GB.set(k,g);}d.queue.writeBuffer(kb,0,new Float32Array([1,1,w,0]));passe(x.getCurrentTexture().createView(),B,g);}};
  for(let i=0;i<6;i++)L.push(i);MO.range();}
function gl(m){G=C.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:!m.essai});if(!G)throw new Error('pas de carte graphique');
  P=G.createProgram();G.attachShader(P,sh(G.VERTEX_SHADER,'#version 300 es\\nuniform vec2 k;out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);u=vec2(p.x,1.-p.y);gl_Position=vec4((p*2.-1.)*k,0,1);}'));
  /* le mélange se fait sur la lumière, pas sur les nombres : pas de voile sombre au milieu */
  G.attachShader(P,sh(G.FRAGMENT_SHADER,'#version 300 es\\nprecision highp float;uniform sampler2D a,b;uniform float w;in vec2 u;out vec4 o;void main(){vec3 x=texture(a,u).rgb;if(w>0.){vec3 y=texture(b,u).rgb;x=sqrt(mix(x*x,y*y,w));}o=vec4(x,1);}'));
  G.linkProgram(P);if(!G.getProgramParameter(P,G.LINK_STATUS))throw new Error('programme');G.useProgram(P);for(const n of ['k','a','b','w'])U[n]=G.getUniformLocation(P,n);G.uniform1i(U.a,0);G.uniform1i(U.b,1);
  for(let i=0;i<7;i++){const t=G.createTexture();G.bindTexture(G.TEXTURE_2D,t);for(const [q,v] of [[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_2D,q,v);if(i===6)GR=t;else{E.push(t);L.push(i);FB.push(G.createFramebuffer());}}
  C.addEventListener('webglcontextlost',()=>arret('carte graphique perdue'));
  MO={nom:'gl',range,prend(f,x,kx,ky){G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,GR);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,f);peint(FB[x],GR,GR,0,kx,-ky);},montre(a,b,w){peint(null,E[a],E[b],w,1,1);}};range();}
/* les six images rangées ont la taille de l'écran : une 4K ne prend pas six fois sa place */
function range(){for(let i=0;i<6;i++){G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,E[i]);G.texImage2D(G.TEXTURE_2D,0,G.RGBA8,C.width,C.height,0,G.RGBA,G.UNSIGNED_BYTE,null);G.bindFramebuffer(G.FRAMEBUFFER,FB[i]);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,E[i],0);}G.bindFramebuffer(G.FRAMEBUFFER,null);}
function peint(f,a,b,w,kx,ky){G.bindFramebuffer(G.FRAMEBUFFER,f);G.viewport(0,0,C.width,C.height);G.clearColor(0,0,0,1);G.clear(G.COLOR_BUFFER_BIT);G.uniform2f(U.k,kx,ky);G.uniform1f(U.w,w);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,a);G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,b);G.drawArrays(G.TRIANGLE_STRIP,0,4);}
let suite=null;function arret(q){if(!go)return;go=0;dit({ko:q});}
function taille(m){suite=null;if(m.w!==C.width||m.h!==C.height){C.width=m.w;C.height=m.h;vide();MO.range();dit({cache:1});}}
function vide(){if(K)L.push(...K.vide());else lat=[];vus='';montre=0;der=0;at0=0;}
function image(m){const f=m.f;try{if(!go)return;if(f.displayWidth!==VW||f.displayHeight!==VH){VW=f.displayWidth;VH=f.displayHeight;vus='';}
    if(!K){const r=m.mt*1000/m.v;lat.push([abs()-r,m.at-r]);per=m.per||per;vues++;if(lat.length>24)lat.shift();if(lat.length<14||!T)return;D=retard(lat,T);
      /* au début du film l'appareil est occupé : on regarde la dernière seconde, encore et encore, pendant 20 secondes, et on part dès que c'est bon */
      if(D>TROP){if(vues%24===0)dit({etat:{attend:1,D}});if(vues>480)arret('images trop en retard ('+Math.round(D)+' ms)');return;}K=new Cadence(T,D);}
    if(!L.length)return;const x=L.pop(),r=VW/VH,q=C.width/C.height;MO.prend(f,x,r<q?r/q:1,r<q?1:q/r);const l=K.ajoute(m.mt,m.at,x,m.v);if(l.length){L.push(...l);vus='';}S.vu++;
  }catch(e){arret((MO&&MO.nom==='gpu'?'gpu ':'')+String(e&&e.message||e));}finally{f.close();}}
function tour(n){if(!go)return;requestAnimationFrame(tour);const t=org+n,dt=der?t-der:0;der=t;
  if(!T){if(dt)mes.push(dt);if(mes.length>=24){T=mes.slice().sort((x,y)=>x-y)[12];dit({T});}return;}
  if(!K)return;const c=K.choix(t+T);if(!c)return;if(c.libres.length)L.push(...c.libres);
  if(K.n<4)return;S.n++;if(dt>T*1.5)S.saut+=Math.round(dt/T)-1;if(c.seule&&c.age>per+T*1.2)S.tard++;
  const s=c.a+'|'+c.b+'|'+c.w.toFixed(2);if(s!==vus){vus=s;MO.montre(c.a,c.b,c.w);S.des=(S.des||0)+1;}
  if(!montre){montre=1;at0=t;dit({pret:1});}
  if(t-at0>5000){const p=(S.saut+S.tard)/Math.max(1,S.n);dit({etat:{...S,T,D,part:p,par:MO.nom}});if(S.tard>S.n*.005&&D+4<=TROP){D+=4;K.D=D;}mauvais=p>.03?mauvais+1:0;S={n:0,saut:0,tard:0,vu:0};at0=t;if(mauvais>1)arret('cet appareil ne suit pas');}}
onmessage=e=>{const m=e.data;try{if(m.f)image(m);else if(m.c)debut(m).catch(x=>dit({ko:(G?'':'gpu ')+String(x&&x.message||x)}));else if(m.vide)vide();else if(m.w){if(go)taille(m);else suite=m;}else if(m.fin){go=0;close();}}catch(x){dit({ko:String(x&&x.message||x)});}};`;

/* le lissage sert-il ici ? R = tours d'écran par seconde, f = images du film par seconde. 60/24 oui ; 120/24, 60/30, 50/25 non : ça tombe déjà juste */
export const utile = (R, f) => { const q = R / f; return f > 20 && f < 31 && R > 45 && Math.abs(q - Math.round(q)) > .03; };
export const possible = v => !!(window.Worker && window.VideoFrame && window.OffscreenCanvas && HTMLCanvasElement.prototype.transferControlToOffscreen && v.requestVideoFrameCallback);

/* branche le lissage sur une vidéo. o.dit(quoi, plus) raconte : 'inutile', 'pret', 'etat', 'ko' */
export function lisse(v, o = {}) {
  let fini = 0, w = null, c = null, vu = 0, gpu = o.gpu === undefined ? 1 : o.gpu, ro = null, per = 0; const org = performance.timeOrigin, dit = (q, x) => { try { o.dit && o.dit(q, x); } catch { } }, D = [], E = [];
  const cache = () => { if (c) c.style.visibility = 'hidden'; vu = 0; if (w) w.postMessage({ vide: 1 }); }, ev = ['pause', 'seeking', 'waiting', 'emptied', 'ended', 'enterpictureinpicture'], vite = () => { if (Math.abs(v.playbackRate - 1) > .08) cache(); };
  const taille = () => { const d = Math.min(2, window.devicePixelRatio || 1); return { w: Math.max(2, Math.round(v.clientWidth * d)), h: Math.max(2, Math.round(v.clientHeight * d)) }; }, cach = () => { if (document.hidden) cache(); };
  const fin = q => { if (fini) return; fini = 1; ev.forEach(x => v.removeEventListener(x, cache)); v.removeEventListener('ratechange', vite); document.removeEventListener('visibilitychange', cach); if (ro) ro.disconnect(); if (c) c.remove(); if (w) { w.postMessage({ fin: 1 }); setTimeout(() => w.terminate(), 300); } if (q) dit('ko', q); };
  const jette = () => { const a = w; if (c) c.remove(); c = null; vu = 0; if (a) { a.onmessage = a.onerror = null; a.postMessage({ fin: 1 }); setTimeout(() => a.terminate(), 300); } };
  function pose() {
    c = document.createElement('canvas'); c.className = 'nf22-li'; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden'; v.after(c);
    const u = URL.createObjectURL(new Blob([OUVRIER], { type: 'text/javascript' })); w = new Worker(u); URL.revokeObjectURL(u); const k = c.transferControlToOffscreen(); w.postMessage({ c: k, essai: o.essai ? 1 : 0, gpu: gpu && (gpu > 1 || v.videoWidth > 2200 || v.videoHeight > 1300) ? 1 : 0, ...taille() }, [k]);
    w.onerror = e => fin('programme : ' + (e.message || '')); w.onmessage = e => { const m = e.data; if (fini) return; if (m.ko && gpu && /^gpu/.test(m.ko)) { gpu = 0; jette(); pose(); } else if (m.ko) fin(m.ko); else if (m.pret) { if (!v.paused && !v.seeking) { vu = 1; c.style.visibility = 'visible'; dit('pret'); } } else if (m.cache) { vu = 0; c.style.visibility = 'hidden'; } else if (m.etat) dit('etat', m.etat); };
    if (ro) return; ev.forEach(x => v.addEventListener(x, cache)); v.addEventListener('ratechange', vite); document.addEventListener('visibilitychange', cach); ro = new ResizeObserver(() => { if (!fini) w.postMessage(taille()); }); ro.observe(v);
  }
  /* d'abord regarder une seconde : le vrai rythme du film et celui de l'écran */
  let r0 = 0; const raf = t => { if (fini || E.length > 40) return; if (r0) E.push(t - r0); r0 = t; (window.nfNatif ? window.nfNatif.raf : requestAnimationFrame)(raf); }; (window.nfNatif ? window.nfNatif.raf : requestAnimationFrame)(raf);
  let m0 = null; const med = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
  const suit = (n, m) => {
    if (fini) return; v.requestVideoFrameCallback(suit);
    if (!w) {
      if (m0 !== null && m.mediaTime > m0 && m.mediaTime - m0 < .2) D.push(m.mediaTime - m0); m0 = m.mediaTime; if (D.length < 24 || E.length < 24) return;
      const f = 1 / med(D), R = 1000 / med(E); per = 1000 / f; if (!utile(R, f)) { fini = 1; dit('inutile', { f, R }); return; }
      try { pose(); } catch (e) { fin(String(e && e.message || e)); } return;
    }
    if (v.paused || v.seeking || document.hidden || document.pictureInPictureElement === v || Math.abs(v.playbackRate - 1) > .08) return; let f; try { f = new VideoFrame(v); } catch (e) { return fin(String(e && e.message || e)); }
    const q = f.colorSpace && f.colorSpace.transfer; if (q === 'pq' || q === 'hlg') { f.close(); return fin('hdr'); }   /* les couleurs HDR restent au navigateur */
    w.postMessage({ f, mt: m.mediaTime, at: org + m.expectedDisplayTime, v: v.playbackRate, per }, [f]);
  };
  v.requestVideoFrameCallback(suit);
  return { fin: () => fin(), vu: () => !!vu, toile: () => c };
}
