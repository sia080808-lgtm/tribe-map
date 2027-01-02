// Read live assignments by resident id. Never overwrite taste, dress or job to draw a uniform.
const fieldDuties50=new Set(['army','relief','restore','post','intercept','parade','escort','lookout']);
function deployment50(p){
 if(!p.uid)return null;
 for(const r of world.roads){
  const z=r.war;if(!z)continue;
  const u=z.line?.units.find(a=>a.uid===p.uid&&a.hp>0);
  if(u)return {u,z,r};
  if(!z.line&&p.mission==='army'&&p.route===r.id){
   const list=V(z.a).people.filter(q=>q.mission==='army'&&q.route===r.id),j=list.findIndex(q=>q.uid===p.uid);
   if(j>=0)return {z,r,u:{i:z.a,j,attack:true,...formationKit50(z.a,j,list.length,true,z.field)}}
  }
 }
 for(const town of world.v){
  const z=town.rising,u=z?.line?.units.find(a=>a.uid===p.uid&&a.hp>0);
  if(u)return {u,z};
  const m=town.occupation?.squad?.find(a=>a.uid===p.uid);
  if(m)return {u:m,occupied:town.i}
 }
 const back=world.returning?.find(a=>a.uid===p.uid);
 return back?{u:back,back}:null
}
function arms49(v,p){
 const age=ageOf(p,v.t);
 if(!p.uid||age<18||p.custody||p.rescue==='부상'||p.mission==='prisoner')return null;
 const officeGuard=v.offices?.watch===p.uid||v.offices?.upper===p.uid||v.offices?.jail===p.uid||v.offices?.relief===p.uid;
 const guard=officeGuard&&['watch','upper','jail','relief'].includes(civicOf(v,p));
 const assigned=p.call||p.job===8||p.job===13||p.job===20||fieldDuties50.has(p.mission)||guard;
 if(!assigned&&!p.rescue&&!v.rising)return null;
 const dep=deployment50(p),u=dep?.u;
 if(!assigned&&!u)return null;
 const i=u?.i??v.i,role=dep?.back?'귀환 중':dep?.occupied!=null?'점령군':u?.special==='rebel'?'봉기군':p.call?'성문 소집':p.mission==='army'?'원정군':p.mission==='relief'?'원군':deploymentNames[p.mission]||p.rescue||(p.job===20?'파수꾼':'경비병');
 const [name,coat,,type]=companies[i],ranged=!!u?.ranged;
 const k=u?.special==='rebel'?'fork':ranged?(['short','cross'].includes(type)?type:'bow'):['short','cross','bow'].includes(type)?'sword':type;
 return {i,k,name:({sword:'보병검',bow:'긴 활',fork:'쇠스랑'})[k]||name,coat,role,u,dep,ranged,
  ride:!!u?.mounted,dark:!!(u?.attack??(dep?.back||dep?.occupied!=null||p.mission==='restore'||p.mission==='escort'||p.mission==='intercept')),
  heavy:u?.armour!=null?u.armour>0:['post','intercept','relief'].includes(p.mission)||working(v,'forge')}
}
function appearance50(v,p){
 const age=ageOf(p,v.t),z=worn(v,p),a=arms49(v,p),civil=!a||a.k==='fork';
 const blade=age>=18&&!p.custody&&p.mission!=='prisoner'&&p.rescue!=='부상'&&civil&&!a?z.blade:null;
 const garment=civil?garment49(p,z,v.t):a.coat;
 const jewel=age<12?'장신구 없음':jewelNames[z.jewel];
 const labels=[garment,a?.name||(blade==null?'무기 없음':bladeNames[blade]),civil?jewel:a.ranged?'화살통':'문장 방패'];
 return {z,a,age,blade,labels,civil}
}
// The four scabbards use the same order as bladeSample. Their length,
// curvature and crossguard distinguish them even without a colour cue.
function belt50(n){
 local(-6,-13,1,()=>{
  c.rotate(.93);
  const L=[18,16,22,11][n],w=[1.65,2.4,1.1,1.8][n],bend=n===1?-4:0;
  path('M-'+w+' 0H'+w+'Q'+w+' '+L*.7+' '+bend+' '+L+'Q'+(-w)+' '+L*.82+' '+(-w)+' 0Z',1.2,ink);
  line([0,0,0,-6],2);dot(0,-6,1.35,leaf48);
  line([-4,-1,0,-.4,4,-1],1.65,leaf48);
  line([-w*.56,2,w*.56,2],1.1,paper)
 })
}
function quiver50(){
 path('M-4 -11L-3 12H3L5 -11Z',1.35,ink);
 for(const x of [-3,0,3])line([x,-9,x*1.6,-20,x*1.6-1,-17],1.15);
 line([-4,-7,4,-7],1.35,wheat48);line([-3,8,3,8],1.25,wheat48)
}
function uniform50(p,a,t,walking=false,dir=1,lantern=false,action=5){
 const u=a.u;
 if(a.k==='fork')return rebelArt({...u,face:dir,walking},t,action);
 fieldSoldier(a.i,a.dark,t,u?.j??p.id,walking,action<.86,a.dark?dir>0:dir<0,a.ranged,a.ride,a.heavy,action,lantern)
}
function dutyFigure50(p,t,walking,dir=1,lantern=false,action=5){
 const a=p&&arms49(V(p.home),p);
 if(a)return uniform50(p,a,t,walking,dir,lantern,action);
 if(p)return indoorWalk(0,0,dir,1,t,walking,()=>{dressResident(p,true,false);line([6,-21,11,-14,8,-11],2)})
}
function model50(p,x,y,scale,t,flip=false){
 const a=p?.uid&&arms49(V(p.home),p);
 if(!a)return false;
 local(x,y,scale*(a.ride?.56:a.k==='fork'?.72:['horse','pike'].includes(a.k)?.77:.93),()=>uniform50(p,a,t,false,flip?-1:1));
 return true
}
function disguise50(u){
 const p=kin(V(u.i),u.uid);
 if(p)dressResident(p,true,false,worn(V(u.i),p));else civilian(u.i,u.j)
}
