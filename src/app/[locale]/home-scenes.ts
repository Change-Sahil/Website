// @ts-nocheck
// src/app/[locale]/home-scenes.ts
//
// Animationen der Startseite, unverändert aus der abgestimmten Vorlage
// change-werkstatt-startseite-final.html übernommen: Scroll-Animation des
// Titelbilds, Linienfeld „Beratung / Interim Management“ und das räumliche
// Organisationsmodell („Wenn Sie gerade hier sind, weil …“).
// Angepasst wurde nur der Rahmen: Elemente werden innerhalb von `root` gesucht,
// und alle Listener, Beobachter und Animationsschleifen werden beim Verlassen
// der Seite wieder abgebaut. Typprüfung ist bewusst aus, damit der Code der
// Vorlage Zeichen für Zeichen vergleichbar bleibt.

import { T, SCENES } from "./org-scenes";

export function initHome(root: HTMLElement, texts: string[]): () => void {
  let dead = false;
  const cleanups: (() => void)[] = [];
  const on = (el, type, fn, opts) => {
    el.addEventListener(type, fn, opts);
    cleanups.push(() => el.removeEventListener(type, fn, opts));
  };
  const track = (obs) => {
    cleanups.push(() => obs.disconnect());
    return obs;
  };
  const rq = (fn) => requestAnimationFrame((t) => {
    if (!dead) fn(t);
  });

const h=root.querySelector('.hero');const mq=matchMedia('(prefers-reduced-motion: reduce)');let current=0,target=0,frame=0,last=0;
function measure(){target=mq.matches?0:Math.max(0,Math.min(1,window.scrollY/Math.max(1,h.offsetHeight*(innerWidth<=850?.8:.65))));if(!frame){last=0;frame=rq(tick)}}
function tick(t){const dt=last?Math.min(50,t-last):16;last=t;current+=(target-current)*(1-Math.exp(-dt/85));if(Math.abs(target-current)<.001)current=target;h.style.setProperty('--p',current.toFixed(5));if(current!==target){frame=rq(tick)}else{frame=0;last=0}}
on(window,'scroll',measure,{passive:true});on(window,'resize',measure);on(mq,'change',()=>{if(mq.matches){current=0;h.style.setProperty('--p','0')}measure()});measure();

const wcss=getComputedStyle(root),waveRgb=wcss.getPropertyValue('--cw-wave').trim()||'58,159,161',waveHi=wcss.getPropertyValue('--cw-wave-hi').trim()||'rgba(191,133,91,.85)',waveA=+(wcss.getPropertyValue('--cw-wave-a').trim()||1);const waveHiW=+(wcss.getPropertyValue('--cw-wave-hi-w').trim()||1.7);const stage=root.querySelector('.stage'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d');let w=0,hh=0,blend=0,goal=0,raf=0,visible=false,px=.5,py=.5,mx=.5,my=.5,prev=0;const buttons=[...root.querySelectorAll('.choice')];const panels=[root.querySelector('#beratung'),root.querySelector('#interim')];function select(i){goal=i;buttons.forEach((b,j)=>{b.classList.toggle('active',i===j);if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(i===j));panels[j].classList.toggle('selected',i===j)});wake()}buttons.forEach((b,i)=>{on(b,'click',()=>select(i));on(b,'pointerenter',e=>{if(e.pointerType==='mouse')select(i)});on(b,'focus',()=>select(i))});function resize(){const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;hh=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(hh*d);ctx.setTransform(d,0,0,d,0,0);draw(0);wake()}function draw(t){if(!w||!hh)return;ctx.clearRect(0,0,w,hh);const n=54;for(let i=0;i<n;i++){ctx.beginPath();for(let j=0;j<=110;j++){const u=j/110,x=u*w;const v=(i/(n-1)-.5);const envelope=Math.sin(Math.PI*u);const wave=Math.sin(u*7+v*2.7+t*.00045)*hh*.16*envelope;const split=(u-.5)*hh*.65;const y=hh*.51+v*hh*(.46+.22*Math.cos(u*6+blend*2))+wave*(1-blend)+split*blend+Math.sin(u*10+v*4)*hh*.08*blend+Math.exp(-((u-mx)**2)*14)*(my-.5)*hh*.13; j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle=i===27?waveHi:`rgba(${waveRgb},${(.16+.42*Math.sin(Math.PI*i/(n-1)))*waveA})`;ctx.lineWidth=i===27?waveHiW:.85;ctx.stroke()}}function loop(t){raf=0;const dt=prev?Math.min(50,t-prev):16;prev=t;const k=1-Math.exp(-dt/180);blend+= (goal-blend)*k;mx+=(px-mx)*k;my+=(py-my)*k;if(mq.matches){blend=goal;mx=my=.5;draw(0);return}draw(t);if(visible)raf=rq(loop)}function wake(){if(!raf){prev=0;raf=rq(loop)}}on(stage,'pointermove',e=>{const r=stage.getBoundingClientRect();px=(e.clientX-r.left)/r.width;py=(e.clientY-r.top)/r.height});on(stage,'pointerleave',()=>{px=py=.5});
/* Ohne Maus (Handy, Tablet): Der Einflusspunkt wandert beim Scrollen durch die Wellen, Antippen setzt ihn kurz an die Fingerstelle */
const coarse=matchMedia('(hover: none)');let holdUntil=0;
function scrollDrive(){if(!coarse.matches||mq.matches||performance.now()<holdUntil)return;const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const t=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));px=.12+.76*t;py=.5-.42*Math.cos(t*Math.PI*2);wake()}
on(window,'scroll',scrollDrive,{passive:true});
on(stage,'pointerdown',e=>{if(e.pointerType==='mouse'||mq.matches)return;const r=stage.getBoundingClientRect();px=(e.clientX-r.left)/r.width;py=(e.clientY-r.top)/r.height;holdUntil=performance.now()+1400;wake()});
scrollDrive();track(new ResizeObserver(resize)).observe(stage);track(new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)wake()})).observe(stage);on(mq,'change',wake);select(0);resize();

(()=>{
const c=root.querySelector('#orgcanvas'),ctx=c.getContext('2d'),tabs=[...root.querySelectorAll('[data-scene]')];

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const POOL=28,D=14,DEG=Math.PI/180;
/* Farbwelt der Seite: Petrol, Bronze, heller Stein */
/* Materialfarben: [Schattenseite, Lichtseite]. Satteres Petrol, warmes Kupfer, heller Stein mit Körper */
const PAL={t:[[6,40,42],[58,140,136]],b:[[88,30,10],[220,116,56]],p:[[108,122,119],[248,248,245]],d:[[3,22,24],[30,84,84]]};
const L=(()=>{let v=[-.45,.86,-.38],m=Math.hypot(...v);return v.map(q=>q/m)})();
/* Zweites, schwaches Licht von rechts hinten trennt die beiden sichtbaren Seitenflächen */
const L2=(()=>{let v=[.75,.25,.55],m=Math.hypot(...v);return v.map(q=>q/m)})();
const tint=(c,f)=>c.map(v=>Math.max(0,Math.min(255,Math.round(f>0?v+(255-v)*f:v*(1+f)))));
let mode=0,W=0,H=0,visible=false,raf=0,last=0,rx=.5,ry=-.62,tx=.5,ty=-.62,lineFade=0;
const pool=Array.from({length:POOL},(_,i)=>({i,x:0,y:0,z:0,s:.88,a:0,r:0,g:0,bob:0,dk:[...PAL.t[0]],lt:[...PAL.t[1]],tg:T(0,0)}));
let cam={zoom:1,cy:1,cz:0},scene=null;
function apply(snap){scene=SCENES[mode]();scene.cz=scene.cz||0;pool.forEach((p,i)=>{let t=scene.cubes[i];p.tg=t?t:Object.assign({},p.tg,{a:0,s:p.tg.s*.5,g:0});if(snap){Object.assign(p,{x:p.tg.x,y:p.tg.y,z:p.tg.z,s:p.tg.s,a:p.tg.a,r:p.tg.r,g:p.tg.g});p.dk=[...PAL[p.tg.k][0]];p.lt=[...PAL[p.tg.k][1]]}});
 if(snap){cam.zoom=scene.zoom;cam.cy=scene.cy;cam.cz=scene.cz;lineFade=1}else lineFade=0}
let f=1,cs={},eye=[0,0,0];
function setupCam(){let crx=Math.cos(rx),srx=Math.sin(rx),cry=Math.cos(ry),sry=Math.sin(ry);cs={crx,srx,cry,sry};
 f=Math.min(W,H*1.15)*.128*cam.zoom*D;eye=[D*crx*sry,D*srx+cam.cy,-D*crx*cry+cam.cz]}
function P(x,y,z){y-=cam.cy;z-=cam.cz;let X=x*cs.cry+z*cs.sry,Z1=-x*cs.sry+z*cs.cry,Y=y*cs.crx+Z1*cs.srx,Z=Z1*cs.crx-y*cs.srx,k=f/(D+Z);return [W*.5+X*k,H*.56-Y*k,Z]}
const FACES=[[[1,3,7,5],[1,0,0]],[[0,2,6,4],[-1,0,0]],[[2,3,7,6],[0,1,0]],[[0,1,5,4],[0,-1,0]],[[4,5,7,6],[0,0,1]],[[0,1,3,2],[0,0,-1]]];
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
function corners(p,yy,mir){let h=p.s/2,cr=Math.cos(p.r),sr=Math.sin(p.r),out=[];for(let q=0;q<8;q++){let lx=q&1?h:-h,ly=q&2?p.s:0,lz=q&4?h:-h;let wy=yy+ly;out.push([p.x+lx*cr-lz*sr,mir?-wy:wy,p.z+lx*sr+lz*cr])}return out}
function faceList(p,yy,mir,out){let v=corners(p,yy,mir),cr=Math.cos(p.r),sr=Math.sin(p.r);for(const [idx,n] of FACES){let nw=[n[0]*cr-n[2]*sr,n[1],n[0]*sr+n[2]*cr];let ns=mir?[nw[0],-nw[1],nw[2]]:nw;
  let cx=0,cy=0,cz=0;idx.forEach(q=>{cx+=v[q][0]/4;cy+=v[q][1]/4;cz+=v[q][2]/4});
  if(ns[0]*(eye[0]-cx)+ns[1]*(eye[1]-cy)+ns[2]*(eye[2]-cz)<=0)continue;
  let lit=Math.max(0,(nw[0]*L[0]+nw[1]*L[1]+nw[2]*L[2]+.12)/1.12),fill=Math.max(0,nw[0]*L2[0]+nw[1]*L2[1]+nw[2]*L2[2]);
  let ed=[eye[0]-cx,eye[1]-cy,eye[2]-cz],el=Math.hypot(...ed),hv=[L[0]+ed[0]/el,L[1]+ed[1]/el,L[2]+ed[2]/el],hl=Math.hypot(...hv);
  let spec=Math.pow(Math.max(0,(nw[0]*hv[0]+nw[1]*hv[1]+nw[2]*hv[2])/hl),10)*.15;
  let base=mix(p.dk,p.lt,Math.min(1,.04+.86*Math.pow(lit,.9)+.16*fill));
  out.push({pts:idx.map(q=>P(...v[q])),d:el,col:tint(base,spec),p,depth:-cy,top:nw[1]>.5})}}
function poly(pts){ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath()}
function draw(t){raf=0;if(c.dataset.gl==='on')return;let dt=last?Math.min(50,t-last):16;last=t;const still=reduced.matches;const ease=ms=>still?1:1-Math.exp(-dt/ms);
 let kc=ease(520);rx+=(tx+(still?0:Math.sin(t*.00055)*.05)-rx)*kc;ry+=(ty+(still?0:Math.sin(t*.00035)*.2)-ry)*kc;
 for(const q of['zoom','cy','cz'])cam[q]+=(scene[q]-cam[q])*ease(600);lineFade+=(1-lineFade)*ease(900);
 for(const p of pool){let k=ease(240+(p.i%7)*45),tg=p.tg;p.hop=Math.min(.9,Math.hypot(tg.x-p.x,tg.z-p.z)*.45);for(const q of['x','y','z','s','a','r','g'])p[q]+=(tg[q]-p[q])*k;p.bob=tg.bob;p.wave=tg.wave;p.spin=tg.spin;p.sway=tg.sway;let pl=PAL[tg.k];p.dk=p.dk.map((v,j)=>v+(pl[0][j]-v)*k);p.lt=p.lt.map((v,j)=>v+(pl[1][j]-v)*k)}
 setupCam();ctx.clearRect(0,0,W,H);
 /* Bühne: heller Boden, weich auslaufend */
 let o=P(0,0,cam.cz);ctx.save();ctx.translate(o[0],o[1]);ctx.scale(1,.3);let gr=ctx.createRadialGradient(0,0,0,0,0,W*.47);gr.addColorStop(0,'rgba(208,215,209,.62)');gr.addColorStop(.55,'rgba(219,224,217,.4)');gr.addColorStop(1,'rgba(228,230,223,0)');ctx.fillStyle=gr;ctx.fillRect(-W,-W,W*2,W*2);ctx.restore();
 const live=pool.filter(p=>p.a>.01).map(p=>{let m=still?0:1,ph=t*.0019+p.x*.9+p.z*.7;p.yy=p.y+m*(p.bob*Math.sin(t*.0016+p.i)*.1+p.wave*(.5+.5*Math.sin(ph))+p.hop);p.r0=p.r;p.x0=p.x;p.r+=m*p.spin*Math.sin(t*.0013+p.i);p.x+=m*p.sway*Math.sin(t*.0009+p.i);return p});
 /* Spiegelung im Boden */
 let refl=[];live.forEach(p=>{if(p.g<.6)faceList(p,p.yy,true,refl)});refl.sort((a,b)=>b.d-a.d);
 for(const fc of refl){let fade=Math.max(0,1-fc.depth/1.25);if(fade<=0)continue;ctx.globalAlpha=.1*fade*fade*fc.p.a*(1-fc.p.g);poly(fc.pts);ctx.fillStyle=`rgb(${fc.col})`;ctx.fill()}
 ctx.globalAlpha=1;
 /* Kontaktschatten */
 ctx.save();ctx.filter='blur(12px)';for(const p of live){if(p.yy>.9||p.g>.5)continue;let c=corners(Object.assign({},p,{s:p.s*1.45,x:p.x,z:p.z}),0,false);ctx.globalAlpha=.15*p.a*Math.max(0,1-p.yy/.9);poly([0,1,5,4].map(q=>P(...c[q])));ctx.fillStyle='#0b2122';ctx.fill()}ctx.restore();
 ctx.save();ctx.filter='blur(3px)';for(const p of live){if(p.yy>.6||p.g>.5)continue;let c=corners(Object.assign({},p,{s:p.s*1.03,x:p.x,z:p.z}),0,false);ctx.globalAlpha=.42*p.a*Math.max(0,1-p.yy/.6);poly([0,1,5,4].map(q=>P(...c[q])));ctx.fillStyle='#102526';ctx.fill()}ctx.restore();ctx.globalAlpha=1;
 /* Verbindungen */
 for(const [a,b,dash,lm,lc] of scene.lines){let A=pool[a],B=pool[b],al=Math.min(A.a,B.a)*lineFade;if(al<.02)continue;let ya=lm==='floor'?.02:lm==='stack'?A.yy:A.yy+A.s/2,yb=lm==='floor'?.02:lm==='stack'?B.yy+B.s:B.yy+B.s/2;let p=P(A.x,ya,A.z),q=P(B.x,yb,B.z);
  ctx.globalAlpha=al*.9;ctx.strokeStyle=lc==='t'?'rgba(36,108,107,.75)':'#a66a43';ctx.lineWidth=lc==='t'?1.1:1.8;ctx.setLineDash(dash?[5,6]:[]);ctx.lineDashOffset=dash&&!still?-t*.02:0;ctx.beginPath();ctx.moveTo(p[0],p[1]);
  let e=Math.min(1,lineFade*1.15);ctx.lineTo(p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e);ctx.stroke();if(!dash&&!still&&lineFade>.9){let u=(t*.00055+a*.37)%1;ctx.setLineDash([]);ctx.globalAlpha=al*Math.sin(u*Math.PI);ctx.fillStyle=lc==='t'?'#5f9c97':'#d9a173';ctx.beginPath();ctx.arc(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,3.2,0,7);ctx.fill()}}
 ctx.setLineDash([]);ctx.globalAlpha=1;
 /* Würfel */
 let faces=[];live.forEach(p=>faceList(p,p.yy,false,faces));faces.sort((a,b)=>b.d-a.d);
 for(const fc of faces){let p=fc.p;poly(fc.pts);if(p.g<.98){ctx.globalAlpha=p.a*(1-p.g);let y0=Infinity,y1=-Infinity;for(const q of fc.pts){if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}
   let sg=ctx.createLinearGradient(0,y0,0,y1);sg.addColorStop(0,`rgb(${tint(fc.col,fc.top?.05:.08)})`);sg.addColorStop(1,`rgb(${tint(fc.col,fc.top?-.04:-.12)})`);ctx.fillStyle=sg;ctx.fill();
   ctx.strokeStyle=`rgba(${tint(fc.col,fc.top?.35:.16)},${fc.top?.75:.45})`;ctx.lineWidth=fc.top?.8:.6;ctx.stroke();
   let fcx=0,fcy=0;for(const q of fc.pts){fcx+=q[0]/4;fcy+=q[1]/4}
   for(let e=0;e<4;e++){let A=fc.pts[e],B=fc.pts[(e+1)%4],mx=(A[0]+B[0])/2-fcx,my=(A[1]+B[1])/2-fcy,ml=Math.hypot(mx,my)||1,k=Math.max(0,(-.55*mx-.83*my)/ml);if(k<.15)continue;
    const ins=q=>{let dx=fcx-q[0],dy=fcy-q[1],dl=Math.hypot(dx,dy)||1;return [q[0]+dx/dl*1.3,q[1]+dy/dl*1.3]};let a1=ins(A),b1=ins(B);
    ctx.beginPath();ctx.moveTo(a1[0],a1[1]);ctx.lineTo(b1[0],b1[1]);ctx.strokeStyle=`rgba(${tint(fc.col,.5)},${(fc.top?.5:.32)*k})`;ctx.lineWidth=.9;ctx.stroke()}}
  if(p.g>.02){ctx.globalAlpha=p.a*p.g;ctx.fillStyle='rgba(36,108,107,.05)';ctx.fill();ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(36,108,107,.7)';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([])}}
 ctx.globalAlpha=1;live.forEach(p=>{p.r=p.r0;p.x=p.x0});
 if(visible&&!still)raf=rq(draw)}
function wake(){if(!raf){last=0;raf=rq(draw)}}
function select(i){mode=(i+7)%7;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===mode)));root.querySelector('#orgtext').textContent=texts[mode];root.querySelector('#orgcount').textContent=String(mode+1).padStart(2,'0')+' / 07';apply(reduced.matches);root.dataset.orgMode=String(mode);root.dispatchEvent(new CustomEvent('cw-org',{detail:mode}));wake()}
tabs.forEach((b,i)=>b.onclick=()=>select(i));root.querySelector('#orgprev').onclick=()=>select(mode-1);root.querySelector('#orgnext').onclick=()=>select(mode+1);
on(c,'pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches)return;let r=c.getBoundingClientRect();ty=-.62+(e.clientX-r.left-W/2)/W*.5;tx=.5+(e.clientY-r.top-H/2)/H*.14;wake()});
on(c,'pointerleave',()=>{tx=.5;ty=-.62;wake()});
track(new ResizeObserver(()=>{let r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);W=r.width;H=r.height;c.width=W*d;c.height=H*d;ctx.setTransform(d,0,0,d,0,0);wake()})).observe(c);
track(new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)wake()})).observe(c);on(reduced,'change',()=>{apply(true);wake()});on(root,'cw-org-2d',()=>{apply(true);wake()});
apply(true);select(0);
})();

  return () => {
    dead = true;
    cleanups.forEach((f) => f());
  };
}
