// 지도 배치, 사람들의 이동, 확대와 이동 조작
// ---------- 지도 ----------
const W=1600,H=1000,obj=[],men=[];
const put=(k,x,y,s=1,o={})=>obj.push({k,x,y,s,id:obj.length+1,...o});
let q=1;const R=()=>rnd(q+++.5);
for(const[x,y,w,h]of[[130,250,110,120],[250,205,120,150],[390,170,100,105],[60,330,70,70],[960,120,130,130],[1090,150,95,85],[840,140,80,70],[1500,780,90,95],[1420,840,80,70],[210,930,90,70]])obj.push({k:'mt',x,y,w,h,s:1,id:obj.length+1});
const river=[620,-20,600,90,640,180,590,270,500,340,440,430,455,540,410,640,430,760,520,860,640,920,700,1020];
const rx=y=>{for(let i=2;i<river.length;i+=2)if(river[i+1]>=y){const f=(y-river[i-1])/(river[i+1]-river[i-1]);return lerp(river[i-2],river[i],f)}return 700};
const zones=[[760,520,200,125],[690,330,125,80],[250,610,115,90],[1190,480,190,105],[1440,410,130,110],[740,760,230,105],[455,545,45,40],[1245,190,120,75],[95,500,90,60],[1235,905,110,70],[330,905,100,65]];
const free=(x,y)=>abs(x-rx(y))>26&&!zones.some(([a,b,c,d])=>((x-a)/c)**2+((y-b)/d)**2<1)&&!obj.some(m=>m.k=='mt'&&abs(x-m.x)<m.w*.8&&y<m.y-4&&y>m.y-m.h);
for(const[cx,cy,rx_,ry,n,k]of[[330,320,170,80,60,'pine'],[960,270,190,85,62,'pine'],[180,760,150,95,48,'tree'],[1130,760,210,130,64,'tree'],[1480,620,110,90,24,'pine'],[940,920,190,60,30,'tree'],[330,470,90,50,20,'pine'],[800,500,800,480,46,'tree']])
 for(let i=0;i<n;i++){const a=R()*T,r=Math.sqrt(R()),x=cx+cos(a)*r*rx_,y=cy+sin(a)*r*ry;if(x>10&&x<W-10&&y>30&&y<H&&free(x,y))put(k,x,y,.85+R()*.6)}
for(let i=0;i<90;i++){const x=R()*W,y=60+R()*(H-80);if(abs(x-rx(y))>22)put('grass',x,y,.8+R()*.5)}
const hs=[];for(let i=0;i<400&&hs.length<30;i++){const a=R()*T,r=.36+R()*.6,x=760+cos(a)*r*185,y=520+sin(a)*r*112;if(hs.every(h=>abs(h[0]-x)>27||abs(h[1]-y)>21)&&!(y<440&&x<800)){hs.push([x,y]);put(hs.length%4==0?'home':hs.length%3?'house':'hut',x,y,.95+R()*.2,{fx:R()>.5?-1:1})}}
put('keep',690,350);put('mill',905,640,1.25);put('tower',565,470,.95);put('tower',948,470,.95);put('stall',742,522);put('stall',772,528);put('stall',757,506);
for(let i=0;i<9;i++)put('stone',250+cos(i/9*T+.3)*66,610+sin(i/9*T+.3)*40,1.05);put('oak',250,540,1.25);put('fire',250,612);put('mound',165,680,1.2);put('mound',200,700,.8);put('stone',222,700,.5);put('stone',236,694,.45);
put('c1',1445,395,1.35);put('c2',1245,190,1.2);put('c3',95,490,.95);put('c4',1235,900,.95);put('c5',330,900,1);put('barn',668,632,1.1);for(const x of[1180,1300])put('house',x,215);put('hut',60,525);put('hut',130,530);
for(const[x,y]of[[1410,470],[1450,455],[1490,475],[1530,440]])put('hut',x,y,1,{t2:1});for(const[x,y]of[[1062,560],[1035,535],[1085,585]])put('tent',x,y);for(const[x,y]of[[1330,520],[1350,545]])put('tent',x,y,1,{t2:1});
put('bridge',452,545,1);for(let i=0;i<9;i++)put('stump',900+R()*70,335+R()*30);
const fields=[[600,700,0],[745,735,1],[830,810,2],[640,800,1]];
const roads=[[748,540,640,555,452,550,350,585,300,600],[770,535,900,530,1010,500,1120,490,1200,480,1330,470,1400,420],[740,500,715,430,692,372],[755,545,740,640,720,690],[800,545,860,600,900,642],[1400,440,1420,600,1330,900,1340,1010],[755,480,800,400,780,300,740,180,745,-10],[1245,195,1180,290,1120,400,1120,490],[95,500,170,560,250,600],[1235,905,1100,850,950,750,900,642],[330,905,400,860,520,850,640,860,720,790]];
// 사람 배치
const man=(u,x,y,o={})=>men.push({u:U[u],x,y,id:men.length+1,ph:R()*9,d:1,...o});
const walk=(u,path,o={})=>{let l=0;const seg=[];for(let i=2;i<path.length;i+=2){const d=Math.hypot(path[i]-path[i-2],path[i+1]-path[i-1]);seg.push(d);l+=d}man(u,path[0],path[1],{path,seg,l,v:9,off:R(),a:o.a||(U[u].a=='carry'?'carry':'walk'),...o})};
const near=(u,x,y,r,n,o={})=>{for(let i=0;i<n;i++){const a=R()*T,b=Math.sqrt(R())*r;man(u,x+cos(a)*b*1.5,y+sin(a)*b*.8,{d:R()>.5?1:-1,...o})}};
near('farmer',600,712,20,3);near('farmer',745,745,24,2);walk('plow',[792,800,868,812],{v:4});walk('plow',[560,690,640,703],{v:4});near('reaper',640,808,26,6);near('reaper',745,752,20,3);
man('shepherd',842,832);for(let i=0;i<9;i++)men.push({an:'sheep',x:795+R()*80,y:803+R()*30,id:900+i,ph:R()*9,d:R()>.5?1:-1});
man('swine',995,790);man('swine',1040,740,{d:-1});for(let i=0;i<5;i++)men.push({an:'pig',x:985+R()*70,y:760+R()*50,id:920+i,ph:R()*9,d:R()>.5?1:-1});
man('fisher',rx(480)+19,480,{d:-1});man('fisher',rx(620)-19,620);man('fisher',rx(700)+19,700,{d:-1});man('fisher',rx(300)+19,300,{d:-1});
man('hunter',330,390);man('hunter',1110,700);man('lumber',930,322);man('lumber',902,350,{d:-1});man('lumber',975,345);man('lumber',360,420);
for(let i=0;i<3;i++)walk('water',[475,560,610,560,700,545],{off:i/3});man('miller',884,650,{a:'talk'});walk('miller',[905,645,860,600,790,545]);
man('brewer',800,560);man('smith',700,556);man('smith',820,488,{d:-1});man('carp',655,372);man('carp',745,362,{d:-1});man('carp',628,520);man('mason',672,366);man('mason',712,368,{d:-1});man('mason',700,382);
man('miner',905,170);man('miner',930,165,{d:-1});man('miner',300,225);man('weaver',668,490);man('weaver',846,540);
walk('trader',roads[6].slice(0),{v:8});walk('trader',roads[5],{v:8});walk('trader',roads[1].slice(0,8),{v:7});
for(let i=0;i<6;i++)walk('porter',[925,335,830,390,735,372],{off:i/6});for(let i=0;i<4;i++)walk('porter',roads[3],{off:i/4});for(let i=0;i<3;i++)walk('porter',roads[2],{off:i/3});
man('healer',790,470);man('healer',1045,575);near('child',760,560,30,7);walk('child',[720,520,790,535,770,565,715,548],{v:17,a:'walk'});walk('child',[715,520,786,533,768,562,712,546],{v:17,a:'walk',off:.1});men.push({an:'dog',path:1,x:0,y:0,id:940,ph:2,d:1});
for(let i=0;i<8;i++)walk(['farmer','weaver','brewer','carp','smith','child','water','farmer'][i],[690+R()*140,470+R()*30,760,530,690+R()*150,560+R()*20],{a:'walk',v:7});
near('farmer',757,535,24,3,{a:'talk'});
// 전쟁터
for(let i=0;i<15;i++){const x=1165+R()*70,y=430+i*7.4;man(i%4==0?'shield':i%3?'spear':'militia',x-7,y,{a:'fight',fl:i%5==2});man(i%3?'spear':'shield',x+7,y+.5,{a:'fight',d:-1,n:1,fl:i%5==4})}
for(let i=0;i<9;i++){man('archer',1092+(i%2)*9,436+i*11);man('archer',1296+(i%2)*9,436+i*11,{d:-1,n:1})}
man('banner',1130,470,{a:'guard'});man('banner',1275,480,{a:'guard',d:-1,n:1});man('horn',1078,500);man('rally',1066,470);man('rally',1056,488);man('rally',1070,524);man('militia',1140,520,{a:'fight'});man('militia',1142,440,{a:'fight'});man('sapper',1372,428);man('sapper',1362,436);man('engin',1080,420);
for(let i=0;i<3;i++)walk('knight',[1050,400,1150,410,1230,405,1290,425],{v:30,off:i*.05+.1});for(let i=0;i<2;i++)walk('knight',[1330,560,1240,560,1150,555],{v:26,off:i*.07,n:1});
for(let i=0;i<14;i++)walk(i==0?'banner':'spear',roads[1].slice(0,8),{v:9,col:i,off:.1});for(let i=0;i<8;i++)walk('spear',[1400,430,1330,470,1310,478],{v:7,off:i*.06,n:1});
man('spear',560,484);man('spear',572,485,{d:-1});man('spear',942,484);man('spear',956,484);man('archer',948,430,{up:1});man('spear',565,430,{up:1});near('spear',1445,430,18,5,{n:1});
// 이웃 나라
for(const[n,x,y]of[[2,1245,215],[3,95,520],[4,1235,925],[5,330,922]]){near('spear',x,y,30,3,{n});near('farmer',x,y+6,34,3,{n,a:'talk'});near('archer',x,y,30,1,{n,a:'guard'});man('chief',x+6,y+5,{n});near('child',x,y+8,24,2,{n});near('elder',x,y+6,28,1,{n})}
walk('trader',roads[10],{n:5,v:8,a:'push'});walk('trader',roads[10],{n:5,v:8,off:.4,a:'push'});for(let i=0;i<3;i++)walk('knight',roads[9],{n:4,v:24,off:i*.03,col:i});walk('herald',roads[7],{n:2,v:16});for(let i=0;i<4;i++)walk('porter',roads[8],{n:3,off:i/4});
// 늑대 부족이 양동이 성에 쳐들어왔다
for(let i=0;i<7;i++){const x=1212+i*13,y=246+(i%3)*8;man(i%2?'shield':'spear',x-6,y,{n:2,a:'fight',fl:i==3});man(i%2?'spear':'shield',x+6,y+.5,{n:3,a:'fight',d:-1,fl:i%3==1})}
for(let i=0;i<4;i++)man('archer',1222+i*15,190,{n:2,up:1,d:i%2?1:-1});for(let i=0;i<4;i++)man('archer',1215+i*18,280,{n:3});man('horn',1200,275,{n:3});man('rally',1290,272,{n:3});
// 제사터
for(let i=0;i<20;i++){const a=i/20*T;man(['dancer','farmer','torch','weaver','child'][i%5],250+cos(a)*42,612+sin(a)*25,{a:['dance','raise','bow','raise','dance'][i%5],d:cos(a)>0?-1:1,...(i%5==2?{a:'raise'}:{})})}
man('priest',250,592);man('drum',218,650);man('drum',232,655);man('drum',285,652,{d:-1});man('seer',302,634,{d:-1});walk('victim',[452,550,380,575,325,596],{v:5});for(let i=0;i<11;i++)walk('torch',roads[0],{v:6,col:i,off:.3});man('grave',176,694);man('elder',205,585);man('elder',214,575);
man('chief',757,488);man('elder',742,484);man('elder',772,484,{d:-1});man('shield',735,494,{a:'guard'});man('shield',780,494,{a:'guard',d:-1});man('steward',722,512);man('steward',878,655);walk('herald',roads[1],{v:19});walk('herald',roads[6],{v:19});
// 시간만으로 위치를 정한다
function pos(m,t){if(m.an=='dog'){const a=t*.9;return[757+cos(a)*46,545+sin(a)*20,sin(a)>0?-1:1,1]}
 if(!m.path)return[m.x,m.y,m.d,0];
 let c=((t*m.v/m.l/2+m.off-(m.col||0)*7/m.l/2)%1+1)%1,back=c>.5,d=(back?2-2*c:2*c)*m.l,i=0;while(i<m.seg.length-1&&d>m.seg[i]){d-=m.seg[i];i++}
 const f=d/m.seg[i],p=m.path,x=lerp(p[i*2],p[i*2+2],f),y=lerp(p[i*2+1],p[i*2+3],f),dx=(p[i*2+2]-p[i*2])*(back?-1:1);return[x+(m.id%3-1)*2,y+(m.id%4-1.5)*2,dx<0?-1:1,1]}
const PS=.31,cv=$('map');let cw=1,ch=1,dpr=1,cam={x:800,y:500,s:.6},fly=null,sel=null,mt=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const minS=()=>Math.max(cw/W,ch/H)*.98;
const clampCam=()=>{cam.s=Math.min(20,Math.max(minS(),cam.s));const a=cw/2/cam.s,b=ch/2/cam.s;cam.x=Math.min(Math.max(cam.x,Math.min(a,W/2)),Math.max(W-a,W/2));cam.y=Math.min(Math.max(cam.y,Math.min(b,H/2)),Math.max(H-b,H/2))};
function field([x,y,k],i){sd=i*900+50;const p=[x-66,y-14,x+8,y-36,x+70,y-10,x-6,y+16];P(p,{c:1,w:.9});for(let r=0;r<9;r++){const q=(r+.7)/9.4,ax=lerp(x-66,x-6,q),ay=lerp(y-14,y+16,q),bx=lerp(x+8,x+70,q),by=lerp(y-36,y-10,q);if(k==0)L([ax+2,ay,bx-2,by],{w:.7});else if(k==1)for(let j=0;j<15;j++){const f=(j+.6)/15.5,u=lerp(ax,bx,f),v=lerp(ay,by,f);L([u,v,u+.6+sin(mt*1.6+u*.05)*.9,v-4],{w:.6})}else if(r%3==1)for(let j=0;j<5;j++){const f=(j+.5)/5.2+rnd(r+j)*.08;L([lerp(ax,bx,f),lerp(ay,by,f),lerp(ax,bx,f)+2,lerp(ay,by,f)-1.4],{w:.6})}}}
function drawMap(){
 g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.lineCap=g.lineJoin='round';g.fillStyle='#fff';g.fillRect(0,0,cw,ch);S=cam.s;
 const vx=cam.x-cw/2/S,vy=cam.y-ch/2/S,x1=vx+cw/S,y1=vy+ch/S;g.save();g.scale(S,S);g.translate(-vx,-vy);
 const inn=(x,y,r,h=r)=>x>vx-r&&x<x1+r&&y>vy-8&&y-h<y1;
 for(const e of[-11,11]){sd=70+e;const p=[];for(let i=0;i<river.length;i+=2)p.push(river[i]+e,river[i+1]);g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length-2;i+=2)g.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);g.lineTo(p[p.length-2],p[p.length-1]);g.strokeStyle=INK;g.lineWidth=Math.max(1,.75/S);g.stroke()}
 for(let y=5;y<H;y+=13){const yy=(y+mt*6)%H,x=rx(yy)+(rnd(y)-.5)*11;if(inn(x,yy,9)&&y>0){sd=y;L([x-2,yy,x,yy-.9,x+3,yy],{w:.55})}}
 g.fillStyle=INK;for(const r of roads)for(let i=2;i<r.length;i+=2){const d=Math.hypot(r[i]-r[i-2],r[i+1]-r[i-1]);for(let k=0;k<d;k+=6){const x=lerp(r[i-2],r[i],k/d),y=lerp(r[i-1],r[i+1],k/d);if(inn(x,y,3)){const z=Math.max(.55,.55/S);g.fillRect(x+(rnd(k+i)-.5)*1.6,y,z*1.5,z)}}}
 fields.forEach(field);
 const list=[];for(const o of obj)if(inn(o.x,o.y,o.w||60*o.s,o.h||100*o.s))list.push(o);
 for(const m of men){const p=pos(m,mt);if(inn(p[0],p[1],20))list.push({m,p,x:p[0],y:p[1]+(m.up?(m.n==2?1:41):0)})}
 list.sort((a,b)=>a.y-b.y);
 for(const o of list){
  if(o.m){const{m,p}=o,t=mt+m.ph;if(m.an){sd=m.id;at(p[0],p[1],PS*p[2],()=>beast(m.an,t,p[3]));continue}
   const px=PS*40*S;if(px<15){const h=PS*32,w=PS*13,yy=p[1]-abs(sin(t*6))*.5;g.fillStyle=m.n==1?INK:'#fff';g.strokeStyle=INK;g.lineWidth=Math.max(.8,.7/S);g.beginPath();g.moveTo(p[0]-w/2,yy);g.lineTo(p[0]-w*.35,yy-h*.6);g.lineTo(p[0],yy-h);g.lineTo(p[0]+w*.35,yy-h*.6);g.lineTo(p[0]+w/2,yy);g.closePath();g.fill();g.stroke();continue}
   let a=m.a;if(m.fl&&(t*.16)%1>.62)a='fall';
   if(m==sel){g.strokeStyle=RED;g.lineWidth=Math.max(.5,2/S);g.beginPath();g.ellipse(p[0],p[1],5,1.7,0,0,T);g.stroke()}
   at(p[0],p[1],PS*p[2],()=>unit(m.u,t,{a,n:m.n,mv:p[3],id:m.id}))}
  else if(o.k=='mt'){sd=o.id*77;at(o.x,o.y,1,()=>mount(o.w,o.h))}
  else{sd=o.id*77;at(o.x,o.y,o.s*(o.fx||1),()=>BLD[o.k](mt+o.id,o.t2))}}
 // 화살
 for(let i=0;i<14;i++){const q=(mt*.42+i*.071)%1,e=i%2,a=e?1296:1100,b=e?1175:1225,y=440+i*6,x=lerp(a,b,q),yy=y-sin(q*3.14)*46;if(inn(x,yy,9)){const s=(b-a)/abs(b-a),m=-cos(q*3.14)*2.6;sd=i;L([x-s*3,yy-m,x+s*3,yy+m],{w:.7,j:.1})}}
 for(let i=0;i<5;i++){const x=(300+i*31+mt*13)%W,y=120+i*16+sin(mt*.5+i)*12,f=sin(mt*7+i)*2.6;sd=i;L([x-5,y-f,x,y,x+5,y-f],{w:.8})}
 g.restore()}
// 카메라
const flyTo=(x,y,s,ms=1500)=>{if(!playing)ms=1;fly={a:{...cam},b:{x,y,s:Math.max(s,minS())},t0:performance.now(),ms}};
const fmt=o=>{o=o.b;return o};
const pick=m=>{sel=m;const w=$('who');if(!m){w.hidden=true;return}w.hidden=false;w.innerHTML=`<b>${NA[m.n||0].n} ${m.u.n}</b>${m.a=='fight'?'지금 싸우는 중':m.a=='talk'&&m.u.id=='farmer'?'이웃과 수다를 떤다':m.u.role}.`};
const zoomAt=(f,x=cw/2,y=ch/2)=>{fly=null;const s0=cam.s,wx=cam.x+(x-cw/2)/s0,wy=cam.y+(y-ch/2)/s0;cam.s*=f;cam.s=Math.min(20,Math.max(minS(),cam.s));cam.x=wx-(x-cw/2)/cam.s;cam.y=wy-(y-ch/2)/cam.s;clampCam();drawMap()};
const pt=new Map();let moved=0,pd=0;const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,loc(e));if(pt.size==1)moved=0;else moved=99;pd=0;fly=null});
cv.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;const o=pt.get(e.pointerId),n=loc(e);pt.set(e.pointerId,n);
 if(pt.size==1){moved+=abs(n[0]-o[0])+abs(n[1]-o[1]);if(moved>6){if(sel)pick(null);cam.x-=(n[0]-o[0])/cam.s;cam.y-=(n[1]-o[1])/cam.s;clampCam()}}
 else if(pt.size==2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoomAt(d/pd,(a[0]+b[0])/2,(a[1]+b[1])/2);pd=d}drawMap()});
const up=e=>{if(!pt.delete(e.pointerId))return;pd=0;if(e.type=='pointerup'&&moved<=6&&!pt.size){const[x,y]=loc(e),wx=cam.x+(x-cw/2)/cam.s,wy=cam.y+(y-ch/2)/cam.s;let best=null,bd=Math.max(24/cam.s,5);for(const m of men)if(m.u){const p=pos(m,mt),d=Math.hypot(p[0]-wx,p[1]-4-wy);if(d<bd){bd=d;best=m}}pick(best);if(best){const p=pos(best,mt);flyTo(p[0],p[1]-4,Math.max(cam.s,6),900)}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(e.deltaY>0&&cam.s<=minS()*1.01)return;e.preventDefault();zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.012:.0018)),...loc(e))},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){e.preventDefault();pick(null);fly=null;cam.x+=k[0]*60/cam.s;cam.y+=k[1]*60/cam.s;clampCam();drawMap()}else if(e.key=='+'||e.key=='=')zoomAt(1.3);else if(e.key=='-')zoomAt(1/1.3)});
$('zin').onclick=()=>zoomAt(1.5);$('zout').onclick=()=>zoomAt(1/1.5);
const pl=()=>$('play').textContent=playing?'멈춤':'재생';$('play').onclick=()=>{playing=!playing;pl()};pl();
const spots=[['전체 지도',800,500,.1],['마을',757,522,3.4],['밭',720,755,2.6],['성 공사',692,335,3.6],['제사터',250,608,3.8],['전쟁터',1190,480,2.7],['검은 두건 성',1445,385,3],['이웃 나라 공성전',1248,215,3.6],['늑대 부족',95,500,3.6],['초원 부족',1235,905,3.6],['터번 상인국',330,890,3.6]];
$('go').innerHTML=spots.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('');
$('go').onclick=e=>{const b=e.target.closest('button');if(b){pick(null);const s=spots[b.dataset.i];flyTo(s[1],s[2],s[3])}};
const size=()=>{const r=$('stage');cw=r.clientWidth;ch=r.clientHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=cw*dpr;cv.height=ch*dpr;clampCam();drawMap()};
const sro=new ResizeObserver(size);
