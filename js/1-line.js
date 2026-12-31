// 손그림 선 도구. 모든 그림이 여기 P(), O(), at()을 쓴다. 선 떨림과 굵기를 바꾸는 곳
const $=i=>document.getElementById(i),INK='#141414',RED='#d2301c',T=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs;
// ---------- 손그림 선 ----------
let g,B=0,sd=0,S=1;                       // B: 떨림 3장, S: 화면 px / 로컬 단위
const rnd=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const J=a=>{sd++;return((rnd(sd)-.5)*1.3+(rnd(sd+B*517)-.5)*.8)*a};
function P(p,o={}){const j=o.j??.55;g.beginPath();let x=p[0]+J(j),y=p[1]+J(j);const x0=x,y0=y;g.moveTo(x,y);
 for(let i=2;i<p.length;i+=2){const nx=p[i]+J(j),ny=p[i+1]+J(j);g.quadraticCurveTo((x+nx)/2+J(j),(y+ny)/2+J(j),nx,ny);x=nx;y=ny}
 if(o.c){g.quadraticCurveTo((x+x0)/2+J(j),(y+y0)/2+J(j),x0,y0);if(o.f!==0){g.fillStyle=o.f||'#fff';g.fill()}}
 if(o.s!==0){g.strokeStyle=o.s||INK;g.lineWidth=Math.max(o.w||1.5,.75/S);g.stroke()}}
const O=(x,y,rx,ry,o={})=>{const p=[];for(let i=0;i<9;i++)p.push(x+cos(i/9*T)*rx,y+sin(i/9*T)*(ry??rx));P(p,{c:1,...o})};
const at=(x,y,s,f,r=0)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,abs(s));const q=S;S*=abs(s);f();S=q;g.restore()};
