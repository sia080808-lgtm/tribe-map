// Paint within the window's own transformation, before closer objects.
// Twilight inverts this cool ink to amber. Never anchor a lamp to a lot.
function pane49(x,y,w,h){
 if(darkness(clock()+acc)<.99)return false;
 c.save();
 const r=Math.max(9,2.6*h),g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#004bbab0');g.addColorStop(.44,'#0068d53a');g.addColorStop(1,'#0068d500');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 c.fillStyle='#002577';c.fillRect(x-w/2,y-h/2,w,h);
 c.restore();return true
}
// Grade the parchment, then add small pools of candlelight in world coordinates.
function candle(x,y,r,wide=4,high=6){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,'#ffbd61b0');glow.addColorStop(.33,'#ec9a4547');glow.addColorStop(1,'#efa34900');
 c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
 if(!wide||!high)return;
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
 if(!map){
  for(const f of Object.values(s.damage||{}))if(!f.out){
   const [x,y]=site(f.key);
   if(visible(x,y,150,180)){
    const q=1-.66*f.water/f.need;
    candle(x,y-54,(116+9*sin(15*t))*q,0,0);
    candle(x-15,y-42,(74+11*cos(9*t))*q,0,0)
   }
  }
  if(event?.i===chosen&&t-event.t<=6){
   const [x,y]=event.pt;
   if(event.kind==='화재'||event.kind==='불씨')candle(x,y-12,64+6*sin(t*3),0,0);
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

// Draw inside the hand transform and before the next person/roof. At night the
// parchment and interior canvases are inverted; cool underpainting yields a warm light.
function handLantern(x,y,t,step=0){
 const outside=c===ctx||main.classList.contains('moonlit');
 const gold=outside?'#006cca':'#f6ad4a',heart=outside?'#001873':'#fff5bb';
 const pulse=sin(t*8.7)*.05+cos(t*5.1)*.055;
 local(x,y,1,()=>{
  c.rotate(step*.125+.024*sin(t*2.6));
  const glow=c.createRadialGradient(0,11,0,0,11,20+15*pulse);
  glow.addColorStop(0,gold+'cd');glow.addColorStop(.42,gold+'48');glow.addColorStop(1,gold+'00');
  c.fillStyle=glow;c.beginPath();c.arc(0,11,24,0,Math.PI*2);c.fill();
  path('M-3 6Q-4 -1 0 0Q4 0 3 6',1.45);
  path('M-5 8L0 4L5 8L4 16H-4ZM-5 8H5M-5 16H5',1.35,gold);
  path('M-5 8L0 4L5 8Z',1.3,ink);
  line([-2.8,9,-2.8,15],.9);
  line([.4,14,.4,15],1.7,heart);
  local(.5,13,1+pulse,()=>path('M0 0Q-2 -1 .6 -4Q2 -1 0 0Z',.6,heart,heart))
 })
}
function watchLamp(t){return dayTime(t)>=25.6&&dayTime(t)<36.2}
