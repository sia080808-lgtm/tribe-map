const $=k=>document.getElementById(k),canvas=$('land'),ctx=canvas.getContext('2d'),main=$('main'),ink='#27231e',paper='#fcf8f0',W=1600,H=900;
let c=ctx,seed=18,surface=null,cache='',rot=false,dpr=1,w,h,sc,zoom=1,cx=800,cy=450,focus=-1;
const fr=()=>((seed=(seed*16807)%2147483647)/2147483647),sin=Math.sin,cos=Math.cos;
function local(x,y,size,fn){c.save();c.translate(x,y);c.scale(size,size);fn();c.restore()}
function path(d,b=1.85,f='',k=ink){let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(b){c.strokeStyle=k;c.lineWidth=b;c.stroke(a)}}
function dot(x,y,r=1.2,k=ink){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(a,b=1.7,k=ink){c.lineWidth=b;c.beginPath();c.strokeStyle=k;c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
function tuft(x,y,d=1){local(x,y,d,()=>path('M-8 0l-3 -4M-4 0q-5 -14 -6 -10M-1 0q-1 -9 3 -13M3 0q2 -7 6 -6M9 0l3 -2',1.3))}
function pine(x,y,size){local(x,y,size,()=>{
 let t=(fr()-.5)*4;line([0,0,-.7,-22,t,-56],1.9)
 for(let i=0;i<5;i++){let y=-55+i*8.4,w=5+i*2.5+2*fr();
 for(let d of [-1,1]){let yy=y+fr()*2;line([t*.5,yy,d*w*.5,yy+7,d*w,yy+10+fr()*2],1.7+fr()*.55);if(i>0)line([d*w*.4,yy+5,d*w*.7,yy+12],1.25)}}
})}
function hill(x,y,size){local(x,y,size,()=>{
 path('M-153 0l29 -16 11 -5 17 -22 14 -8 20 -26 12 -6 9 -12 12 -4 23 -31 7 -4 15 24 9 8 21 31 11 4 35 39 16 8 17 13 17 6',1.9,paper)
 path('M1 -131l-6 24 -8 9 -6 18 -17 12 -3 12 -16 10 -9 12 -23 13M-22 -78l6 7 -1 7 8 2 9 17 15 9M1 -129l10 38 11 12 7 18 26 21M18 -66l-9 -5 -7 -11M-72 -54l-18 22 -15 8M65 -40l17 18 13 5M-52 -26l-9 10 -22 9M-28 -46l-8 15 -14 6M-20 -38l-3 5M-40 -69l3 -3',1.35)
 for(let i=0;i<10;i++){let a=fr()*46;line([4+a*.7,-108+a,10+a*.72,-99+a],1)}
})}
function water(){
 for(let d of [-1,1]){local(31*d,0,1,()=>{
 path('M1253 -20C1271 115 1137 96 1176 229S1292 335 1252 455S1203 559 1251 637S1202 777 1068 923',2)
 path('M1248 -20Q1251 42 1205 80M1170 139q-19 43 3 95M1197 277q16 18 33 32M1263 369q9 66 -32 134M1220 584q1 15 14 32M1260 672q1 55 -64 118M1159 822l-34 33',.9)
 })}
 for(let [x,y] of [[1222,75],[1179,136],[1178,215],[1211,282],[1259,350],[1264,399],[1247,460],[1226,569],[1257,664],[1249,721],[1194,792],[1139,853]])local(x,y,1,()=>path('M-5 -14q-5 8 -5 16M-3 -4l-2 10M6 4l-3 12',1.3))
 for(let p of [[1117,179],[1152,306],[1215,424],[1170,599],[1297,615],[1296,731],[1349,687],[1172,742],[1046,818],[1287,226],[1161,666]])tuft(...p,1.3)
 local(1225,520,1,()=>{path('M-59 -13Q-4 -29 58 -14L58 16Q4 0 -59 17Z',2,paper);
 for(let x=-50;x<55;x+=10){let y=x*x/430;line([x,-20+y,x+1,9+y],1)}
 for(let y of [-13,17]){path('M-60 '+(y-12)+'q55 -18 120 0',2);for(let x of [-58,-30,0,30,58]){let b=y-9+x*x/390;line([x,b,x+.6,b-17],3)}}})
}
function flag(x,y,t,z=1){local(x,y,z,()=>{line([0,0,.7,-42],2.3);let u=sin(t*3)*3;path('M1 -39Q13 -45 25 -38T47 '+(-38+u)+'L43 '+(-30+u)+'L47 '+(-23+u)+'Q36 -18 24 -23T1 -23Z',2,paper);dot(0,-44,2)})}
function keep(x,y,z=1){local(x,y,z,()=>{
 path('M-29 -37L-30 -95L29 -95L28 -32Z M-35 -94L-22 -108L0 -136L32 -95Z',2.45,paper)
 path('M0 -135L13 -95M13 -95L14 -51M-22 -90L-21 -52M-26 -54L-26 -66L-16 -66L-16 -57L-7 -57L-7 -67L5 -67L5 -57L15 -57L15 -67L26 -67L26 -50L65 -44L65 0Q0 -3 -66 1L-65 -52Z',2.2,paper)
 path('M-48 -50L-48 -40L-37 -40L-37 -50L-26 -50L-26 -41L-16 -41L-16 -50L-5 -50L-5 -40L6 -40L6 -51L16 -51L16 -40L26 -40L26 -50L36 -50L36 -40L48 -40L48 -54L57 -54L56 1L-52 0Z',2.2,paper)
 for(let a of [-58,58])local(a,0,1,()=>{
 path('M-18 1L-14 -55L-19 -59L-19 -73L-11 -73L-11 -66L-4 -66L-4 -73L4 -73L4 -66L11 -66L11 -74L18 -74L18 -59L14 -56L19 1Q0 -2 -18 1Z',2.3,paper)
 path('M-14 -56L14 -57M-1 -45L-1 -36M12 -19l-5 4M11 -14l-3 2',1.9);line([-1,-45,-1,-38],3.6);path("M-12 -18l7 0M-15 -24l8 0M-10 -24v6M5 -32l6 -1M9 -29l3 -1",1.15)})
 path('M-10 0L-10 -14C-10 -30 10 -30 10 -14L10 0Z',1.8,ink)
 path('M-15 -1Q-18 -30 0 -30Q18 -28 15 -1M-27 -10L-33 -10M23 -28L30 -28M-9 -85l0 10M22 -84l0 9',2.3)
})}
function house(x,y,size=1,kind=''){local(x,y,size,()=>{
 let barn=kind==='barn',book=kind==='book',forge=kind==='forge';
 if(!barn)path('M12 -34L12 -55L20 -56L21 -30',1.7,paper)
 path('M-31 -23L-31 -2L-2 1L35 -4L35 -28L-11 -43Z',2,paper)
 path('M-37 -22L-16 -49L20 -51L41 -28L-2 -23L-16 -48L-37 -22L-30 -23',2.1,paper)
 path('M-16 -48L-2 -23L-1 0M-22 0L-22 -14Q-17 -19 -12 -15L-12 0',1.8)
 path('M-22 -1L-22 -14Q-17 -18 -12 -15L-12 0Z',1,ink)
 path('M11 -16L17 -16L17 -10L11 -10Z',1.5,ink)
 path('M24 -43l11 12M23 -39l5 6M-32 -18l5 -1M-4 -26l-11 -17',1.15)
 path('M-29 -7l5 0M-26 -11l3 0M25 -10l6 -1M0 -39l-4 -7M-5 -45l10 14M-7 -38l6 10',1.05)
 if(book){path('M-11 -49L-10 -66L13 -67L14 -49Z M-15 -65L1 -81L17 -66Z',1.8,paper);line([1,-60,1,-54],3)}
 if(barn)path('M1 -22L34 -4M34 -25L1 0M2 -22L34 -25M22 -49l9 14',1.6)
 if(forge)path('M6 -31L5 -66L19 -66L20 -34Z M3 -66L22 -67L22 -61L3 -60Z',1.9,paper)
})}
function altar(){local(...estate().shrine,1,()=>{
 path('M-38 1L-32 -5L-20 -6L-19 -13L18 -14L19 -7L33 -7L39 0Z M-11 -15L-8 -50L0 -58L9 -52L11 -15Z',2,paper)
 path('M0 -43L0 -23M-6 -32L6 -33M-27 -6L-28 -33M28 -7L28 -36M-32 -31Q-28 -36 -29 -42Q-22 -36 -26 -31Z M25 -34Q24 -36 28 -44L31 -35Z',1.8)
 for(let i=0;i<8;i++)dot(cos(i*.785)*51,sin(i*.785)*12+4,1.9)
})}
function blade(x,y){local(x,y,1,()=>{
 path('M-24 0L-15 -64L14 -64L23 -1Z M-20 -62L0 -86L21 -61Z',2,paper)
 path('M-5 0L-6 -14q6 -8 11 0L5 0ZM-2 -33l0 6',2,ink)
 c.translate(0,-56);c.rotate(s.t*.69);
 for(let i=0;i<4;i++){c.rotate(Math.PI/2);path('M0 0L-1 -48L-12 -48L-10 -18L0 -16',1.9,paper);for(let j=0;j<4;j++)line([0,-23-j*6,-10,-24-j*6],1)}dot(0,0,4)
})}
function wall(stone){for(let q of estate().segments){
 let [x,y,u,v]=q,n=Math.ceil(Math.hypot(u-x,v-y)/(stone?22:11));
 for(let i=0;i<n;i++)local(x+(u-x)*i/n,y+(v-y)*i/n,1,()=>{let a=(u-x)/n,b=(v-y)/n;
 if(stone&&[2,3,5].includes(chosen)){
   const high=chosen===3?32:chosen===5?17:21;
   if(chosen!==5)path('M0 0V-8l'+a+' '+b+'v8Z',1.3,paper);
   for(const t of [0,.5])local(a*t,b*t,1,()=>{
    line([0,-3,0,-high],2.1);
    if(chosen===3)path('M-3 -8L-3 -29L0 -35L3 -29L3 -9Z',1.45,paper)
   });
   for(const h of [9,high-4])line([0,-h,a,b-h],1.5);
   if(chosen===2&&i%3===0)line([0,-8,a,b-high+3],1.3)
 }else if(stone&&Math.abs(a)<7){
   path('M-5 0l'+a+' '+b+'h9l'+(-a)+' '+(-b)+'Z',1.5,paper);
   line([-4,-20,a-4,b-20],1.9);line([0,0,0,-21],1.4)
 }else if(stone){path('M0 0L'+a+' '+b+'v-29l'+(-a/2)+' '+(-b/2)+'v7l'+(-a/2)+' '+(-b/2)+'Z',1.4,paper);line([0,-10,a,b-10],1)}
 else{line([0,-7,a,b-7],1.5);line([0,1,1,-19],2);line([-1,-17,1,-21,3,-17],1)}
 })}}
function field(x,y,i){
 local(x,y,.93,()=>{path('M-72 0L-11 -38L69 -9L10 32Z',1.2,paper);
 for(let j=0;j<10;j++){
 let ax=-64+j*7.5,ay=j*3;line([ax,ay,ax+51,ay-33],1.3)
 if(season()!==3&&s.crops>i*5)for(let k=0;k<6;k+=2){let xx=ax+k*9,yy=ay-k*5.7;let size=season()===0?.48:season()===1?.8:1.15;
 local(xx,yy,size,()=>{path('M0 0L1 -13M0 -3L-4 -9M1 -6L5 -10',1.5);if(season()===2)dot(1,-14,1.8)})}
 }})
}
function build(k){
 let [x,y]=site(k);
 if(k==='wall'||k==='fence'||k==='mill')return;
 if(k==='tower')return local(x,y,1,()=>path('M-18 1L-12 -57L13 -57L18 0M-17 -6L11 -52M14 -6L-12 -52M-16 -54L-16 -75L16 -75L16 -54Z M-23 -74L0 -95L23 -75Z M-6 -64L6 -65',2,paper))
 if(k==='market')return local(x,y,1,()=>{path('M-32 -34L-31 0M30 -35L29 -1M-35 -16L34 -16L34 0L-35 0Z M-38 -31L-26 -51L26 -51L38 -31Z',1.9,paper);for(let j=-3;j<=3;j++)line([j*10,-32,j*7,-50],j%2?4:1);for(let j=-2;j<3;j++)dot(j*9,-19,3.7)})
 if(k[0]==='h'){
  if(chosen===2)return tent(x,y,.9);
  if(chosen===3)return lodge(x,y,.82);
  if(chosen===5)return stilts(x,y,.96);
  if(chosen===6)path('M'+(x-33)+' '+y+'l-2 8 37 4 32 -6v-10',1.6,paper);
 }
 if(chosen===2&&(k==='barn'||k==='book')){
   tent(x,y,1.09);if(k==='book')flag(x-3,y-67,s.t,.62);return;
 }
 if(chosen===3&&k==='barn')return lodge(x,y,1.05);
 house(x,y,k[0]==='h'?.93:1.09,k)
}
function makeGround(){
 groundId=chosen;seed=4332+chosen*137;let a=document.createElement('canvas');a.width=W*1.6;a.height=H*1.6;c=a.getContext('2d');c.scale(1.6,1.6);c.lineCap=c.lineJoin='round';c.fillStyle=paper;c.fillRect(0,0,W,H);
 for(let i=0;i<43000;i++){c.globalAlpha=.024+fr()*.04;dot(fr()*W,fr()*H,fr()*.94)}c.globalAlpha=1;
 const d=estate();
 for(let q of d.hills)hill(...q);
 for(let q of d.trees)grove(...q);
 for(let i=0;i<185;i++){
  const x=fr()*1580,y=fr()*700+104;
  if(waterAt(chosen,x,y)||dist([x,y],d.square)<160||dist([x,y],d.hall)<106||
   Object.values(d.sites).some(pt=>dist([x,y],pt)<60)||d.fields.some(pt=>dist([x,y],pt)<65))continue;
  if(fr()>.75)tuft(x,y,.46+fr()*.44);
  else for(let j=0;j<4;j++)dot(x+fr()*18,y+fr()*6,.7+fr()*.5)
 }
 terrain(d);surface=a;c=ctx
}
function villager(p){
 let j=p.job,t=s.t+p.id*4,f=p.phase===1,ang=f?0:sin(t*12),work=f?sin(t*6):0,pr=f&&j===7,dir=p.dir||1;
 if(p.station)return;
 if(j===13||j===8)return local(p.x,p.y,1,()=>{
  if((j===8&&f?estate().out[0]:dir)<0)c.scale(-1,1);
  troop(0,0,false,j===8&&!!s.raid&&s.t-s.raid.at>10,p.id);
 })
 local(p.x,p.y,p.child>s.t?.69:.93,()=>{
 if(j===3&&f)dir=p.x<estate().hunt[0]?1:-1;
 if(j===10&&f){dir=p.x<estate().square[0]?1:-1;c.translate(dir*(4+4*sin(t*7)),0)}
 c.scale(dir,1);let kneel=pr?7+sin(t*3)*2:0;
 line([-5,-8+kneel*.6,-6+ang*4,0],2.35);line([4,-9+kneel*.55,4-ang*4,0],2.25)
 c.translate(0,kneel-Math.abs(ang)*2);c.rotate(f&&[0,1,2,4,7,12].includes(j)?.13+work*.11:0)
 path('M-8 -8L-6 -26L6 -27L9 -8Z',2,paper)
 path('M-6 -26Q-5 -18 3 -22L6 -26',1.6)
 path('M-12 -26L-1 -37L12 -27Q0 -25 -12 -26Z',2,j===3?ink:paper)
 line([-6,-22,-12,-14+ang*3],1.95)
 line([6,-22,12,-14-work*4+ang*2],2)
 if(p.phase===2){path('M-8 -25Q-20 -27 -18 -13L-10 -12Z',1.7,paper);line([-17,-21,-10,-18],1.3)}
 else if([0,1,2,4,12].includes(j)){c.translate(12,-15-work*4);c.rotate(f?work*.72+.3:.24);line([0,10,.5,-17],1.8);path(j===0?'M0 8L6 10L5 12L0 10':'M-3 -17L7 -20L8 -14L-4 -13Z',1.5,ink)}
 else if(j===3){path('M10 -28Q28 -14 12 -5Z',1.7);if(f){let v=(t%1.8)/1.8;if(v<.68){c.globalAlpha=1-v;line([7+70*v,-17,28+70*v,-17]);line([24+70*v,-20,28+70*v,-17,24+70*v,-14]);c.globalAlpha=1}}}
 else if(j===6)path('M5 -17L17 -21L20 -11L9 -8Z',1.5,paper)
 else if(j===10&&f)path('M8 -47L12 -54M15 -41L22 -44',2)
 else if(j===5){local(-31,-2,1,()=>{path('M-16 -5L-12 -17Q0 -34 12 -16L14 -5Z M-15 -10L13 -10L23 -8',1.9,paper);dot(-8,0,5);dot(8,0,5);dot(8,0,2.5,paper);dot(-8,0,2.5,paper)})}
 })
}
// Feet are the pivot. The dark party faces the defenders across the bridge.
function troop(x,y,enemy,hit,i,phase=(s.t+acc)*9){
 const t=phase+i*1.6,step=sin(t),push=hit?Math.max(0,step)*6:0;
 local(x,y,1,()=>{
  if(enemy)c.scale(-1,1);
  const coat=enemy?ink:paper,trim=enemy?paper:ink;
  for(const d of [-1,1]){
   const dx=d*(hit?6:4+step*4),dy=hit?0:Math.min(0,d*cos(t)*3);
   line([d*3,-10,dx,dy,dx+2,dy],2.45);
  }
  c.translate(push,hit?0:-Math.abs(step)*1.8);
  c.rotate(hit?.045*push:step*.05);
  path('M-8 -27L7 -28L9 -8L-9 -7Z',2.3,coat);
  line([-7,-9,6,-24],1.9,trim);
  path(enemy?'M-10 -26Q-7 -40 -1 -42Q6 -41 11 -27Z':'M-10 -27L1 -46L9 -27Z',2.4,coat);
  line([1,-24,6,-24],2,trim);
  line([6,-21,13,-16,16,-19],2.2);
  if(hit){
   line([12,-14,24+push,-34],2.7);
   line([11,-21,19,-16],2);
  }else{
   line([14,-4,18,-47],2);
   path('M15 -43L19 -52L21 -43Z',1,ink);
   if(i%3===0)path('M18 -42Q25 -44 32 -38L25 -38L29 -33L18 -36Z',1.4,ink);
  }
  path('M-13 -22L-4 -23Q-2 -15 -9 -10Q-14 -15 -13 -22Z',2,coat);
 })
}
function deer(x,y,size){local(x,y,size,()=>{let walk=sin(s.t*2.7+x)*2;
 path('M-19 -17L-25 -24L-17 -21Q-4 -20 10 -23L16 -37L28 -34L23 -30L18 -29L15 -15Q-4 -10 -19 -17Z',1.85,paper)
 path('M17 -36L11 -41L10 -50M12 -41L6 -45M20 -36L21 -47L24 -51M21 -45L17 -49',1.7)
 for(let i of [-1,1]){line([-14,-16,-13+i*4+walk,0]);line([10,-16,10-i*4+walk,0])}
})}
function smoke(x,y){local(x,y,1,()=>{for(let i=0;i<3;i++){let v=(s.t*.34+i/3)%1;c.globalAlpha=(1-v)*.72;path('M'+(v*12)+' '+(-v*44)+'q-5 -5 3 -10t4 -9',1.3)}})}
function localRender(factor){
 c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=paper;c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(sc*zoom*factor,sc*zoom*factor);c.translate(-cx,-cy);c.lineJoin=c.lineCap='round';
 const d=estate();
 c.drawImage(surface,0,0,W,H);
 if(s.b.fence)wall(!!s.b.wall)
 for(let i=0;i<4;i++)field(...d.fields[i],i);
 if(s.b.mill)blade(...d.mill);
 townCenter(chosen);altar();
 for(let k in s.b){build(k);let [x,y]=site(k);if(k[0]==='h'&&(season()===3||k==='h1'||k==='h3'))smoke(x+14,y-49)}
 if(s.b.tower)flag(...offset(d.tower,0,-95),s.t,.77)
 if(s.build){
 let {x,y,done,need}=s.build;local(x,y,1,()=>{path('M-32 -2L-32 -31M30 -4L30 -39M-31 -23L31 -26M-30 -2L30 -4M-20 -1L-18 -29M25 -4L-16 -21',1.7);for(let j=0;j<done/need*6;j++)line([-31,-3-j*4,29,-4-j*4],2)})
 }
 for(let i=0;i<3;i++)deer(d.hunt[0]-55+i*50+sin(s.t*.32+i)*17,d.hunt[1]+i%2*24,.63+i*.08)
 for(let i=0;i<4;i++)local((s.t*12+i*37+272)%1550,122+sin(s.t*.7+i)*13+i*4,.85,()=>{let v=sin(s.t*3+i)*4;path('M-12 '+(v-3)+'Q-5 -7 0 0Q4 -6 12 '+(v-4),1.7)})
 for(let p of s.people.slice().sort((a,b)=>a.y-b.y))villager(p)
 if(s.feud>s.t){local(...offset(d.square,0,-30),1,()=>path('M0 -1L-2 -12M7 1L13 -6M-10 0L-17 -7',2.1))}
 if(s.ritual>s.t){for(let j=0;j<12;j++){let f=(s.t*.37+j*.33)%1;c.globalAlpha=.89-f*.8;dot(d.shrine[0]+sin(j*32+f*4)*19,d.shrine[1]-48-f*70,1.9)}c.globalAlpha=1}
 if(s.raid)drawAssault(d);
 if(season()===3||s.bless==='rain'&&s.t<s.until){let snow=season()===3;
 if(snow){c.fillStyle='#e4eef52b';c.fillRect(0,0,W,H)}
 for(let i=0;i<190;i++){let x=(i*71.42+sin(i*31)*7+sin(s.t+i)*15)%W,y=(i*i*71.37+s.t*(snow?29:199))%H;c.globalAlpha=.3;if(snow)dot(x,y,1.9,'#797e82');else line([x,y,x-3,y+11],1,'#817866')}
 c.globalAlpha=1}
 if(focus>=0){let p=s.people.find(p=>p.id===focus);if(p){c.textAlign='center';c.font='21px Book';c.fillStyle=paper;c.fillRect(p.x-69,p.y-78,138,32);c.fillStyle=ink;c.fillText(p.name+' · '+jobs[p.job],p.x,p.y-55)}}
}
function bound(){cx=limit(cx,W/(2*zoom),W-W/(2*zoom));cy=limit(cy,H/(2*zoom),H-H/(2*zoom))}
function resize(){
 rot=innerWidth<innerHeight;w=rot?innerHeight:innerWidth;h=rot?innerWidth:innerHeight;sc=Math.min(w/W,h/H);dpr=Math.min(2.6,devicePixelRatio);
 main.style.width=w+'px';main.style.height=h+'px';main.style.transform=rot?'translateX('+h+'px) rotate(90deg)':'none';
 main.style.setProperty('--u',Math.min(w/1600,h/900)*(h<580?1.32:1.04)+'px');
 canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';bound();if(ready)render()
}
