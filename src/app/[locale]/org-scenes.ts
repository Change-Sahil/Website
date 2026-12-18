// @ts-nocheck
// src/app/[locale]/org-scenes.ts
//
// Die sieben räumlichen Konfigurationen des Organisationsmodells
// („Wenn Sie gerade hier sind, weil …“). Gemeinsame Grundlage für die
// 3D-Darstellung (org-3d.ts) und die 2D-Rückfallversion (home-scenes.ts).
// Inhalt unverändert aus der abgestimmten Vorlage.

const DEG=Math.PI/180;
/* Ziel-Würfel: x/z Bodenposition, y Unterkante, s Kantenlänge, k Farbe, a Deckkraft, r Drehung, g Leerstelle, bob Schweben */
export function T(x,z,y=0,o={}){return Object.assign({x,z,y,s:.88,k:'t',a:1,r:0,g:0,bob:0,wave:0,spin:0,sway:0},o)}
export function grid(nx,nz,y,o={},sp=1){let out=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)out.push(T((i-(nx-1)/2)*sp,(j-(nz-1)/2)*sp,y,typeof o==='function'?o(i,j):o));return out}
export function rotAround(t,ang){let c=Math.cos(ang),s=Math.sin(ang),x=t.x,z=t.z;t.x=x*c-z*s;t.z=x*s+z*c;t.r+=ang;return t}
export const SCENES=[
 /* 0 Restrukturierung: oben ist die neue Ordnung beschlossen, darunter folgt der Betrieb kaum */
 ()=>{let base=grid(3,3,0),mid=grid(3,3,1,(i,j)=>j===0?(i===1?{r:45*DEG,k:'b',spin:.12}:{r:16*DEG}):j===1&&i===1?{r:8*DEG}:{}),top=grid(3,3,2.55,{k:'p',wave:.05}).map(t=>{rotAround(t,45*DEG);t.x-=.45;t.z-=.25;return t});
  return {cubes:[...base,...mid,...top],lines:[],zoom:.95,cy:1.45}},
 /* 1 Integration: zwei Organisationen, dazwischen eine Lücke, eine Verbindung */
 ()=>{let A=[],B=[];for(const y of[0,1])for(const z of[-.5,.5]){for(const x of[-3.3,-2.3,-1.3])A.push(T(x,z,y));for(const x of[1.1,2.1])B.push(T(x,z,y,{k:'p'}))}
  let br=T(-.1,0,0,{k:'b',s:.78,spin:.35});let cubes=[...A,...B,br],bi=cubes.length-1;
  return {cubes,lines:[[bi,A.length-4],[bi,A.length-1],[bi,A.length],[bi,A.length+2]],zoom:.82,cy:.55}},
 /* 2 Nachfolge: alles läuft beim Inhaber zusammen, der Nachfolger steht noch ohne Verbindungen daneben */
 ()=>{let hub=T(0,0,0,{k:'d',s:1.45}),ring=[];for(let i=0;i<10;i++){let a=i/10*Math.PI*2+.3;ring.push(T(Math.cos(a)*2.75,Math.sin(a)*2.75,0,{s:.72,r:-a,wave:.12}))}
  let succ=T(1.75,-1.45,0,{k:'p',s:.9,r:12*DEG,spin:.12}),br=T(.95,-1.95,0,{k:'b',s:.6,bob:1});let cubes=[hub,...ring,succ,br],n=cubes.length;
  return {cubes,lines:[...ring.map((_,i)=>[0,i+1,0,0,'t']),[0,n-1],[n-1,n-2]],zoom:.8,cy:.45}},
 /* 3 Prozesse: ein Wertstrom aus Stationen; vor dem Engpass staut sich Material,
    dahinter warten die Stationen. Kupfer setzt am Engpass an. */
 ()=>{let st=[];for(let i=0;i<7;i++){let x=-3.6+i*1.2;st.push(i===3?T(x,.35,0,{s:.8,r:18*DEG}):T(x,0,0,i>3?{s:.74,a:.6}:{s:.74}))}
  let wip=[T(-.85,-.7,0,{k:'p',s:.4}),T(-.4,-.7,0,{k:'p',s:.4,r:7*DEG}),T(-.85,-1.15,0,{k:'p',s:.4,r:-5*DEG}),T(-.62,-.85,.4,{k:'p',s:.4,r:11*DEG}),T(-.4,-1.15,0,{k:'p',s:.4})];
  let br=T(.45,1.35,0,{k:'b',s:.6,bob:1});let cubes=[...st,...wip,br],n=cubes.length;
  let lines=[[0,1,0,'floor','t'],[1,2,0,'floor','t'],[2,3,1,'floor','t'],[3,4,1,'floor','t'],[4,5,0,'floor','t'],[5,6,0,'floor','t'],[n-1,3]];
  return {cubes,lines,zoom:.8,cy:.3}},
 /* 4 Zusammenarbeit: Abteilungen, Führungsebene und ein zweiter Standort stehen
    nebeneinander, aber nicht aufeinander ausgerichtet; ihre Verbindungen sind lose.
    Kupfer stellt die Verbindung zwischen allen her. */
 ()=>{let A=grid(2,2,0).map(t=>{t.x-=2.55;t.z+=.2;return t});A.push(T(-2.55,.2,1,{s:.8}));
  let B=grid(2,2,0,{k:'p'}).map(t=>{rotAround(t,24*DEG);t.x+=2.55;t.z+=.3;return t});
  let C=[T(0,2.15,0,{k:'d',s:.84}),T(0,2.15,.84,{k:'d',s:.84})];
  let br=T(0,.35,0,{k:'b',s:.62,bob:1});let cubes=[...A,...B,...C,br],n=cubes.length,a0=4,b0=A.length,c0=b0+B.length;
  let lines=[[n-1,1],[n-1,b0],[n-1,c0],[a0,c0+1,1,0,'t'],[b0+2,c0,1,'floor','t'],[2,b0+2,1,'floor','t']];
  return {cubes,lines,zoom:.8,cy:.4,cz:.4}},
 /* 5 Führungsvakanz: die Struktur steht, der Platz an der Spitze ist leer, Unterstützung kommt von außen */
 ()=>{let base=grid(3,3,0),mid=grid(2,2,1),gap=T(0,0,2,{g:1}),ext=T(2.75,-.7,2.1,{k:'b',bob:1,r:-10*DEG,sway:.45,spin:.15});let cubes=[...base,...mid,gap,ext];
  return {cubes,lines:[[cubes.length-1,cubes.length-2,1]],zoom:.95,cy:1.15}},
 /* 6 Wachstum: die Basis wird breiter, als die Führungsebene überspannen kann */
 ()=>{let base=grid(6,3,0,(i)=>i===0||i===5?{k:'p',a:.95,wave:.1}:{});let lead=[T(-.5,0,2.15),T(.5,0,2.15),T(2.5,0,2.15,{k:'b'})];let cubes=[...base,...lead],n=base.length,ln=[];
  const col=x=>base.findIndex(t=>Math.abs(t.x-x)<.01&&Math.abs(t.z)<.01);ln.push(...[[n,-1.5],[n,-.5],[n+1,.5],[n+1,1.5],[n+2,2.5]].map(([a,x])=>[a,col(x),0,'stack']));
  return {cubes,lines:ln,zoom:.82,cy:.75}}
];
