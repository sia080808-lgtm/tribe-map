// 초당 12장으로 다시 그리는 반복
// ---------- 초당 12장 ----------
size();sro.observe($('stage'));if(playing){cam.s=minS();flyTo(757,520,Math.max(3.1,minS()*1.6),3600);fly.t0+=900}else{cam={x:757,y:520,s:3.1};clampCam();drawMap()}
let last=0,vis=true;const vio=new IntersectionObserver(e=>vis=e[0].isIntersecting);vio.observe($('stage'));
function loop(n){requestAnimationFrame(loop);const tick=n-last>82;if(tick&&playing){const d=Math.min(.12,(n-last)/1000);mt+=d;ut+=d;B=(n/170|0)%3}
 let mvd=false;if(fly){const q=Math.min(1,Math.max(0,(n-fly.t0)/fly.ms)),e=ez(q);if(sel&&sel.path){const p=pos(sel,mt);fly.b.x=p[0];fly.b.y=p[1]-4}cam.s=Math.exp(lerp(Math.log(fly.a.s),Math.log(fly.b.s),e));const k=abs(fly.b.s-fly.a.s)<.01?e:(1/fly.a.s-1/cam.s)/(1/fly.a.s-1/fly.b.s);cam.x=lerp(fly.a.x,fly.b.x,k);cam.y=lerp(fly.a.y,fly.b.y,k);clampCam();mvd=true;if(q==1)fly=null}
 else if(sel&&playing&&sel.path&&!pt.size){const p=pos(sel,mt);cam.x+=(p[0]-cam.x)*.15;cam.y+=(p[1]-4-cam.y)*.15;clampCam();mvd=true}
 if(tick){last=n;if(playing)live.forEach(small)}
 if(vis&&(mvd||tick&&playing))drawMap()}
requestAnimationFrame(loop);
window.__t={men,U,spots,flyTo,cam:()=>cam};
