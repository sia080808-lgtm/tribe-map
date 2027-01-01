// Grade the parchment, then add small pools of candlelight in world coordinates.
function candle(x,y,r,wide=4,high=6){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,'#ffbd61b0');glow.addColorStop(.33,'#ec9a4547');glow.addColorStop(1,'#efa34900');
 c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
 c.fillStyle='#ffdf92';c.fillRect(x-wide/2,y-high/2,wide,high);
 c.fillStyle='#fff3c0';c.fillRect(x-wide/2+1,y-high/2+1,Math.max(1,wide-2),Math.max(1,high-2))
}
function twilight(map,visible){
 const t=clock()+acc,shade=darkness(t);
 if(shade<=.001)return;
 c.save();
 const alpha=c.globalAlpha;
 c.save();c.setTransform(dpr,0,0,dpr,0,0);
 const night=limit((shade-.59)*2.5,0,1);
 // Move a soft edge across the valley. A uniform inversion would briefly
 // turn every stroke on the entire map into the same middle grey.
 if(night>0){
  const x=(1.42*night-.21)*w;
  const wash=(rgb,op)=>{
   const ramp=c.createLinearGradient(x-.21*w,0,x+.21*w,0);
   ramp.addColorStop(0,'rgba('+rgb+',1)');ramp.addColorStop(1,'rgba('+rgb+',0)');
   c.globalCompositeOperation=op;c.fillStyle=ramp;c.fillRect(0,0,w,h)
  };
  wash('255,255,255','difference');wash('33,54,81','screen')
 }
 c.globalCompositeOperation='multiply';
 const g=c.createRadialGradient(w*.48,h*.50,0,w*.5,h*.5,Math.hypot(w,h)*.53);
 g.addColorStop(0,'#f4f8ff');g.addColorStop(.54,'#d6e4f6');g.addColorStop(1,'#829db8');
 c.globalAlpha=alpha*shade;c.fillStyle=g;c.fillRect(0,0,w,h);
 const sky=c.createLinearGradient(0,0,w,h*.18),dawn=dayTime(t)>35;
 sky.addColorStop(dawn?0:1,'#ffb36d');sky.addColorStop(dawn?1:0,'#9287ae');
 c.globalAlpha=alpha*shade*(1-shade)*2.85;c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.restore();
 c.globalAlpha=alpha*limit(shade*1.5-.43,0,1);
 const event=world.dusk.records[0];
 if(map){
  const lights=[[[706,469],[830,469],[768,498],[871,513]],[[295,340],[243,356],[354,358]],[[862,202],[885,201],[803,228],[943,225]],[[1400,283],[1337,313],[1453,308]],[[1207,602],[1156,696],[1103,708]],[[469,729],[402,750],[524,742]],[[196,497],[196,529]]];
  for(const [i,set] of lights.entries())for(const [j,[x,y]] of set.entries())candle(x,y,(i===event?.i&&t-event.t<6?53:29)+sin(t*2.4+i+j)*2,6,8);
 }else{
  const d=estate(),i=chosen;
  for(const [key,[x,y]] of Object.entries(d.sites)){
   if(s.abandoned[key]||!s.b[key]||key[0]!=='h'||!visible(x,y,60,64))continue;
   const n=Number(key.slice(1)),family=s.people.filter(p=>p.house===key&&indoors(s,p));
   if(!family.length)continue;
   const sleepingHouse=family.every(p=>homeAct(s,p,t)==='sleep');
   const [dx,dy]=i===5?[12,-26]:i===3?[13,-14]:i===2?[23,-11]:[13,-12];
   candle(x+dx,y+dy,sleepingHouse?13:31+sin(t*2+n)*2,sleepingHouse?2.8:5.7,sleepingHouse?3:5.6)
  }
  const hallLights=[[[0,-12],[-62,-43],[61,-43]],[[24,-22],[-63,-10],[88,-12]],[[24,-27],[-35,-27],[0,-15]],[[27,-27]],[[0,-124],[-44,-10]],[[21,-46]],[[0,-17],[-60,-39],[60,-39]]];
  if(visible(...d.hall,130,200))for(const pt of hallLights[i])candle(...offset(d.hall,...pt),i===4?67:35,6,10);
  if(visible(...d.shrine,35,90))candle(...offset(d.shrine,0,-53),25,4,7);
  for(const p of s.people)if(p.job===8&&visible(p.x,p.y,70,80)&&!p.station&&!(s.raid&&dist([p.x,p.y],d.gate)<102))candle(interpolate(p).x+11*(p.phase===1?estate().out[0]||estate().out[1]:p.dir||1),interpolate(p).y-18,28+2*sin(t*4+p.id),4,6);
  for(const f of Object.values(s.damage||{}))if(!f.out){
   const [x,y]=site(f.key);
   if(visible(x,y,150,180)){
    const q=1-.66*f.water/f.need;
    candle(x,y-54,(116+9*sin(15*t))*q,7,15);
    candle(x-15,y-42,(74+11*cos(9*t))*q,5,9)
   }
  }
  if(s.b.fence)for(const a of [d.walls[0][0],d.walls.at(-1).at(-1)])candle(...offset(a,0,s.b.wall?-23:-13),25,4,6);
  if(event?.i===chosen&&t-event.t<=6){
   const [x,y]=event.pt;
   candle(x,y-12,64+6*sin(t*3));
   if(event.kind==='화재'||event.kind==='불씨')for(let j=0;j<6;j++)dot(x+8*sin(t*3+j),y-44-((t*12+j*6)%37),2,'#ffbb6c')
  }
 }
 c.restore()
}
function timeBadge(){
 const phase=hourName(clock()),night=phase==='밤',day=phase==='낮';
 const symbol=night?'M20 3A13 13 0 1 0 29 22Q10 24 20 3ZM26 5V12M22.5 8.5H29.5':day?'M23 16A7 7 0 1 1 9 16A7 7 0 1 1 23 16M16 2V6M16 26V30M2 16H6M26 16H30M6 6L9 9M23 23L26 26M6 26L9 23M23 9L26 6':'M2 21H30M8 20A8 8 0 1 1 24 20M7 26H24M16 3V7M4 8L7 11M28 8L25 11';
 return '<svg viewBox="0 0 32 32"><path d="'+symbol+'"/></svg>'+phase
}
function lightHUD(){
 const d=darkness(clock()+acc);
 main.style.setProperty('--shade',d);
 main.classList.toggle('moonlit',d>.78);
 if(!$('sundial'))$('date').innerHTML='<button id="sundial" aria-label="시간과 야간 기록"></button><i><b></b></i>';
 $('sundial').innerHTML=date(s.t)+'　'+timeBadge();
 $('date').querySelector('b').style.width=(dayTime(clock())/dayLength*100)+'%'
}
