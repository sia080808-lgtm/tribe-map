// Drawing state belongs to the renderer. None of these records enter a save.
const previousStep=new WeakMap(),routs=new Map();
let visualWorld=null;
function animateTick(){
 if(visualWorld!==world){visualWorld=world;routs.clear()}
 for(const p of s.people)previousStep.set(p,[p.x,p.y]);
 const battles=world.roads.filter(r=>r.war&&r.war.end<=clock()+.11).map(r=>[r.war,V(r.war.b).def]);
 const before=world.fights;
 worldTick();
 if(before!==world.fights)for(const [z,def] of battles){
  if(clock()<z.end||V(z.b).raid)continue;
  routs.set(z.b,{z,at:clock(),held:V(z.b).def>def,from:z.a,size:z.size,plan:z.plan});
 }
}
function interpolate(p){
 const q=previousStep.get(p);
 if(!q||Math.hypot(p.x-q[0],p.y-q[1])>22)return p;
 return {...p,x:tween(q[0],p.x,acc*10),y:tween(q[1],p.y,acc*10)}
}
function figures(){
 const list=[];
 for(const person of s.people){
  if(civicOf(s,person)||packingSalt(person)||person.flight||person.call||person.rescue||person.station||atPost(person)||inChapel(person)||indoors(s,person))continue;
  const p=townPose(estate(),interpolate(person));
  list.push(p)
 }
 return list
}
function currents(map,visible){
 const time=clock()+acc;
 const ripple=(x,y,d=0)=>{
  if(visible&&!visible(x,y,14,10))return;
  local(x,y,1,()=>{c.rotate(d);path('M-7 0q3 -2 7 0t8 0M-3 4h4',1.36,'','#7d9189')})
 };
 if(map){
  for(let i=0;i<12;i++){
   const x=1360+(i*109+time*9)%292,y=634+i*19+2*sin(i+time*.66);
   ripple(x,y)
  }
  // River strokes follow the same cubic curves as the underlying ink.
  streamMarks(atlasStream,14,time,21,true);return
 }
 if(chosen===0)streamMarks(elmStream,14,time,19,false);
 if(chosen===4)for(let i=0;i<27;i++){
  let y=110+i*26+3*sin(time+i),x=coastline(y)+70+(i*97+time*11)%336;
  if(x<1570)ripple(x,y)
 }
 if(chosen===5)for(const [u,v,w] of wetChannels)for(let j=0;j<10;j++){
  let y=(time*17+j*91+u*.41)%910;
  if(Math.abs(y-v)>49)ripple(streamX(u,y)+sin(j*32)*w*.52,y,1.4)
 }
}
const elmStream='M1253 -20C1271 115 1137 96 1176 229S1292 335 1252 455S1203 559 1251 637S1202 777 1068 923';
const atlasStream='M602 112 C578 162 665 162 665 198 L'+crossings[0].join(' ')+' L665 257 C666 297 750 279 785 314 S810 363 898 366 C994 370 915 433 915 475 L'+crossings[1].join(' ')+' L915 524 C915 561 851 562 879 611 S932 632 932 679 L'+crossings[2].join(' ')+' L932 725 C932 786 979 814 1054 805 S1173 819 1242 798';
const currentSamples=new Map();
function streamMarks(d,n,t,v,map){
 if(!currentSamples.has(d)){
  const spline=document.createElementNS('http://www.w3.org/2000/svg','path');
  spline.setAttribute('d',d);
  const len=spline.getTotalLength(),points=[];
  for(let j=0;j<=len;j+=2)points.push(spline.getPointAtLength(j));
  currentSamples.set(d,points)
 }
 const pts=currentSamples.get(d);
 for(let j=0;j<n;j++){
  const u=(t*v/2+j*pts.length/n)%pts.length,a=pts[Math.floor(u)],b=pts[Math.floor(u)+7];
  if(!b||(!map&&Math.abs(a.y-512)<60)||(map&&crossings.some(([x,y])=>Math.hypot(a.x-x,a.y-y)<31)))continue;
  const x=map?0:sin(j*34.3)*16;
  line([a.x+x,a.y,b.x+x,b.y],map?1.35:1.62,'#81968c')
 }
}
function smoke(x,y){
 const t=clock()+acc;
 for(let j=0;j<3;j++){
  const a=(t*.32+j/3+x*.012)%1;
  local(x+a*(24*gust(t-a)+5*sin(a*8)),y-a*49,1,()=>{
   c.globalAlpha*=(1-a)*.66;
   path('M0 0q-4 -4 1 -9t2 -9',1.38)
  })
 }
}
function carter(dir,distance){
 local(23*dir,0,.68,()=>{
  c.scale(dir,1);
  const step=sin(distance/4.6);
  line([-3,-7,-3+step*5,1],2.6);line([3,-7,3-step*5,1],2.6);
  c.translate(0,-1.5*Math.abs(step));
  path('M-7 -21L4 -22L7 -6L-7 -7Z',1.7,ink);
  path('M-6 -25Q0 -32 5 -25V-21Q0 -18 -5 -21Z',2,paper);
  path('M-11 -25L-5 -29L-3 -33L5 -32L9 -25Z',1.8,ink);
  line([-3,-15,-10,-9,-6,-3],2);line([3,-17,10,-10+step*2],2.3)
 })
}
function handCart(t){
 local(-31,-2,1,()=>{
  path('M-16 -5L-12 -17Q0 -34 12 -16L14 -5Z M-15 -10L13 -10L25 -11',1.9,paper);
  for(const a of [-8,8])local(a,0,1,()=>{
   dot(0,0,5);dot(0,0,3.3,paper);c.rotate(t);line([-3,0,3,0],1.3);line([0,-3,0,3],1.3)
  })
 })
}
function villager(p){
 if(p.uid&&(p.job===8||p.job===13||p.job===20))return guardFigure(p,p.phase===1,p.dir||1,(s.t+acc)*11);
 if(limitedWork(p)&&(p.phase!==1||p.job===9))return survivorInk(p,p.x,p.y,s.t+acc,p.phase!==1,p.dir||1);
 if(p.job===4&&dwellingKey(p.task)&&s.build?.key===p.task)return workInk.builder(p);
 if(p.outwork?.kind==='mason'&&p.job===4)return workInk.mason(p);
 if(p.job===4&&p.phase===1&&s.build?.timber>0&&p.sawAt!=null)return workInk.saw(p);
 if(p.outwork&&p.job===p.outwork.job&&workInk.draw(p))return;
 const j=p.job,t=s.t+acc,f=p.phase===1,work=(t*(.70+.043*(p.id%4))+p.id*.376)%1;
 const pr=f&&j===7,child=p.child>s.t,dir=j===3&&f?(p.x<estate().hunt[0]?1:-1):p.dir||1;
 const phase=t*(10.4+p.id%5*.55)+p.id*3.71,step=f?0:sin(phase);

 const chop=f&&(j===1||j===2||j===4||j===12||j===14&&[1,2,5].includes(p.home));
 workDetail(p,t,work);
 const harvest=j===0&&season()===2,swipe=smooth(.24,.5,work)-smooth(.57,.94,work);
 if(f&&[7,9,10,11].includes(j)&&wonder48(p,t))return;
 const bow=pr?(.5-.5*cos(t*3+p.id*.23)):0;
 local(p.x,p.y,child?.74:1,()=>{
  c.scale(dir,1);
  if(j===10&&f)c.translate(3+4*sin(t*7),0);
  if(j===5)handCart(f?0:phase);
  if(pr){
   line([-4,-4,-9,-1,4,0,6,-4],2.5);c.translate(0,6);c.rotate(.12+.38*bow)
  }else{
   for(let d of [-1,1]){
    const x=d*(5+step*4),y=f?0:Math.min(0,d*cos(phase)*3);
    line([d*4,-9,x,y,x+2.7,y],2.35)
   }
   c.translate(0,-Math.abs(step)*2);
   c.rotate((p.uid&&ageOf(p)>=60?.17:0)+(chop?-.13+.54*swipe:f&&j===0?.16+.4*swipe:j===5?.13:step*.025))
  }
  dressResident(p,true);
  if(whisper48(p,t))return;
  if(pr){line([-6,-20,4,-14,12,-23,7,-20,11,-16],2.1);return}
  line([-6,-22,-12,-14+step*3],1.95);
  if(p.phase===2&&j!==5){
   path('M-8 -25Q-20 -27 -18 -13L-10 -12Z',1.7,paper);line([-17,-21,-10,-18],1.3);
   if(harvest)path('M-16 -20l-6 -13M-15 -20l-3 -15M-13 -20l1 -14',1.8,'','#8f622e')
  }
  let grip=chop?-23+swipe*12:f&&j===0?-12+swipe*4:-14+step*2;
  line([6,-22,12,grip],2);
  if(p.phase===2)return;
  if(j===0||[1,2,4,12].includes(j)||chop){
   local(12,grip,1,()=>{
    if(harvest){
     c.rotate(f?1.1*swipe:0);
     path('M0 5V-3Q14 0 6 -13Q19 -1 1 0',1.8,paper)
    }else if(j===0){
     c.rotate(f?.15+.36*swipe:.19);
     path('M0 -15V9L7 11L7 13L0 11',1.9)
    }else{
     c.rotate(chop?-.57+2.45*swipe:.28);
     line([0,8,.5,-17],2);
     path(j===2?'M-9 -13Q0 -23 10 -14Q1 -18 -9 -13Z':'M-3 -17L8 -21L9 -13L-4 -13Z',1.55,ink);
     if(chop&&work>.47&&work<.57)path('M6 -24l3 -6M13 -15l5 -2',1.6)
    }
   })
  }else if(j===3){
   path('M10 -28Q28 -14 12 -5Z',1.7);
   if(f){const k=(t/1.65+p.id*.47)%1;if(k<.55){c.globalAlpha*=1-k;line([7+88*k,-17,28+88*k,-17]);line([24+88*k,-20,28+88*k,-17,24+88*k,-14])}}
  }else if(j===6){path('M5 -17L17 -21L20 -11L9 -8Z',1.5,paper);if(f)line([14+sin(t*8)*2,-15,21,-25],1.5)}
  else if(j===10&&f)path('M8 -47L12 -54M15 -41L22 -44',2)
 })
}
