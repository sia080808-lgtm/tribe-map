// A strike is composed of a wind-up, contact and recoil. It never decides a battle.
function exchangeBeat(t,i){
 const f=(t*.82+i*.367)%1;
 return {f,draw:smooth(.06,.27,f)-smooth(.27,.43,f),
  thrust:smooth(.28,.43,f)-smooth(.45,.73,f),
  recoil:smooth(.43,.54,f)-smooth(.57,.89,f)}
}
function sparks(x,y,t,i){
 const {f}=exchangeBeat(t,i);
 if(f<.405||f>.56)return;
 local(x,y,.75+(f-.4)*3,()=>path('M0 -3l1 -9M5 -1l7 -6M-5 -1l-6 -7',2.05))
}
function troop(x,y,enemy,hit,i,phase=(s.t+acc)*9,arm=armsOf(chosen),pose='march',lantern=false){
 const t=phase+i*1.6,still=pose==='watch'||pose==='halt',step=still?0:sin(t);
 const {draw,thrust,recoil}=exchangeBeat(s.t+acc,i),striker=enemy===!!(Math.floor((s.t+acc)*.82+i*.367)%2);
 const push=hit?(striker?thrust*6-draw*4:-recoil*6):0;
 local(x,y,1,()=>{
  if(enemy)c.scale(-1,1);
  const coat=enemy?ink:paper,trim=enemy?paper:ink;
  for(const d of [-1,1]){
   const dx=d*(hit?6:4+step*4),dy=hit||still?0:Math.min(0,d*cos(t)*3);
   line([d*3,-10,dx,dy,dx+2.7,dy],2.45)
  }
  c.translate(push,hit?0:-Math.abs(step)*1.8);
  c.rotate(hit?.041*push:pose==='run'?.2:step*.05);
  path('M-8 -27L7 -28L9 -8L-9 -7Z',2.3,coat);
  local(0,-27,1,()=>{
   if(pose==='watch'&&sin(t*.19+i)>.54)c.scale(-1,1);
   c.translate(0,27);helm(arm,coat,trim)
  });
  line([-6,-15,7,-15],1.5,trim);
  if(lantern){
   line([6,-21,12,-17,17,-22],2.3);handLantern(17,-22,s.t+acc,step)
  }else line([6,-21,13,-16,16,-19],2.2);
  if(hit){
   local(14,-18,1,()=>{
    c.rotate(striker?-.97*draw+.55*thrust:-.21+.26*recoil);
    path('M-3 5L9 -16L12 -19L11 -14L0 1M-4 -4L5 1',2.2,paper)
   })
  }else if(!lantern&&pose!=='run'){
   line([14,-4,18,-50],2);
   path('M14 -46L19 -59L23 -46L19 -48Z',1,ink);
   if(i%3===0){
    const wave=gust(s.t+acc)*3;
    path('M18 -43Q29 -45 40 '+(-41+wave)+'l-5 5 4 6L18 -32Z',1.45,coat);
    device(arm,26,-37,.46,trim)
   }
  }
  shield(arm,-8,-16,.53,enemy)
 })
}
function guardFigure(p,f,dir,phase){
 const d=estate(),fight=p.job===8&&s.raid&&f&&s.t-s.raid.at>9&&!conflict(chosen)?.war?.line;
 const face=f?(d.out[0]||d.out[1]):dir,idx=Math.abs(Math.round(((p.y-d.gate[1])*d.out[0]-(p.x-d.gate[0])*d.out[1])/26)+1)%3;
 local(p.x,p.y,1,()=>{
  if(face<0)c.scale(-1,1);
  const lantern=p.job===8&&!p.call&&!fight&&!s.raid&&!p.mission&&!p.rescue&&watchLamp(s.t+acc);
  dutyFigure50(p,s.t+acc,!f,1,lantern,fight?(phase/8+idx*.2)%.86:5)
 })
}

// At a gate the garrison is represented by two pairs in profile. The full
// strengths are still shown in the footer. Lane offsets keep the blades clear.
function gateStage(d){
 const elapsed=clock()+acc-(s.raid?.at??0);
 const r=visualWorld===world?routs.get(chosen):null;
 const end=r?clock()+acc-r.at:Infinity;
 if(!s.raid||conflict(chosen)?.war?.line)return null;
 const plan=s.raid?.plan||r?.plan;
 // Bring the existing duel into the short dawn and night windows.
 const age=elapsed*(plan?.when==='dawn'?4:plan?.when==='night'?3.5:1);
 // On narrow bridges a column must cross in single file.
 const n=Math.min(d.i===5?1:2,s.raid?s.raid.size:r.size);
 const guards=s.people.filter(p=>p.job===8&&able(p)&&!civicOf(s,p)&&dist([p.x,p.y],d.gate)<102)
   .sort((a,b)=>a.id-b.id);
 const along=(d.i===0?42:d.out[0]?52:66)+(plan?.walls===0&&plan.gate==='main'?24:0);
 const dir=d.out[0]||d.out[1],side=d.out[0]?1:-1;
 const lanes=[];
 for(let j=0;j<n;j++){
  const [x,y]=front(d,along,(j-(n-1)*.5)*(d.out[0]?50:76));
  const mark=[x,y+(d.out[0]?0:(j===0?-11:11))];
  const post=[mark[0]-dir*21,mark[1]],enemy=[mark[0]+dir*21,mark[1]];
  const flank=plan?.gate==='both'&&d.i!==5?(j?28:-28):0;
  const origin=offset(d.exit,d.out[0]?0:enemy[0]-d.gate[0]+flank,d.out[0]?enemy[1]-d.gate[1]+flank:0);
  const gate=front(d,-11,side*(j-.5)*28);
  lanes.push({mark,post,enemy,origin,gate,j})
 }
 return {age,dir,lanes,r,end,guards,active:!s.raid||age>=6}
}
function gateBattle(d,state){
 const {age,dir,lanes,r,end,guards}=state;
 const from=s.raid?s.raid.from:r.from;
 const glide=(a,b,q)=>a.map((x,i)=>tween(x,b[i],q));
 for(const {mark,post,enemy,origin,gate,j} of lanes){
  const fall=!s.raid;
  const fight=age>9.2&&!fall;
  const advance=smooth(.2*j,9+j*.19,age);
  const t=limit(end-j*.15,0,3),flee=smooth(0,2.34,t);
  const attack=fall?glide(enemy,r.held?origin:gate,flee):glide(origin,enemy,advance);
  if(d.i===0){
   const spacing=smooth(0,45,Math.abs(attack[0]-1235));
   attack[1]=tween(515+(j-.5)*12,attack[1],spacing)
  }
  const muster=smooth(6,9.05,age);
  const guard=guards[j];
  const defend=fall?glide(post,r.held?gate:front(d,-80,(j-.5)*28),flee):glide(gate,post,muster);
  const hasDefender=fall||guard||s.b.wall||s.b.fence;

  function unit(pt,dark,arm){
   const person=dark?V(from).people.filter(p=>p.mission==='army'&&p.route===conflict(chosen)?.id)[j]:guard;
   if(!person)return;
   const run=fall&&r.held===dark;
   local(...pt,1,()=>{
    if(fall)c.globalAlpha*=1-smooth(1.74,2.31,t);
    if(!fall&&!dark)c.globalAlpha*=smooth(6,6.4,age);
    tagFace({person,i:dark?from:chosen,role:dark?'공격군':'수비군',serial:j+1,military:true,act:fall?'철수 중':fight?'교전 중':'대치 중'});
    if((run?-dir:dir)<0)c.scale(-1,1);
    dutyFigure50(person,s.t+acc,run||!fight,dark?-1:1,false,fight&&hasDefender?(s.t+j*.23)%.86:5)
   })
  }
  if(fall){
   const a=r.held?enemy:post,k=limit(t/.51,0,1);
   local(...a,1,()=>{
    c.globalAlpha*=1-smooth(1.65,2.45,t);
    c.translate(-dir*10*k,-19*(1-k)-17*sin(k*Math.PI));
    c.rotate(1.54*k-.42);
    path('M0 5V-16L2 -20L3 -16L1 0M-4 -1H5',1.8,paper)
   })
  }
  if(hasDefender&&state.active)unit(defend,false,armsOf(chosen));
  unit(attack,true,armsOf(from));
  if(fight&&hasDefender)sparks(mark[0],mark[1]-32,clock()+acc,j)
 }
}
