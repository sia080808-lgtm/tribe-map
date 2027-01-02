// The docket belongs to the court. One serial joins it to the physical custody
// record. A resident keeps the same uid, address and relatives while detained.
const gaolName=v=>['','영주관 구금실','목책 경비실','성탑 지하 감옥','내성 지하 감옥','내성 지하 감옥'][fortLevel(v)];
const gaolBeds=v=>[0,1,2,3,4,6][fortLevel(v)];
const custody=v=>v.gaol?.list||[];
const cellCount=v=>custody(v).filter(e=>e.exit==null).length;
const gaolDoor=v=>offset(estates[v.i].hall,-22,29);
function gaolRecord(v,c,at,options={}){
 const g=v.gaol??={serial:0,list:[],ledger:[],purse:0,meals:0,short:0};
 if(c.writ)return g.list.find(e=>e.id===c.writ);
 const t=clock(),d=estates[v.i],id=c.writ=++g.serial;
 const start=options.start??t;
 const path=at?footway(d,at,gaolDoor(v)):null;
 const inside=path?start+limit(path.total/105,1.6,9.5):t-5;
 // Allow arrival, descent and a full hearing before the verdict.
 if(path)c.due=Math.max(c.due,Math.ceil((inside+7.5)/8));
 const e={id,a:c.a,name:c.name,crime:c.crime,kind:c.kind,at:t,start,inside,path,due:c.due,
  uid:options.uid,agentUid:c.agentUid,independent:options.independent,proof:options.proof,source:c.source,
  ruler:leader(v.i).house,slot:0};
 while(g.list.some(x=>x.exit==null&&x.slot===e.slot))e.slot++;
 g.list.push(e);return e
}
function gaolEntry(v,e,kind,text){
 const g=v.gaol;
 g.ledger.unshift({i:v.i,t:clock(),kind,text:e.name+' · '+text});
 g.ledger.length=Math.min(g.ledger.length,14);
 minute(v.i,kind,e.name+' · '+text,-1)
}
function gaolVerdict(v,e,proved,overrule){
 if(!e||e.judged!=null)return;
 const serious=['strike','arson','treason'].includes(e.kind);
 const local=e.uid!=null;
 const t=clock(),g=v.gaol;
 e.judged=t;e.proved=proved;
 if(overrule)e.outcome=overrule;
 else if(!proved)e.outcome='증거 부족 · 석방';
 else if(serious)e.outcome='중죄 혐의 · 순회 재판관에게 인계';
 else if(local)e.outcome='피해 배상 약속 · 이웃 보증으로 귀가';
 else if(e.kind==='scout')e.outcome='압수한 밀서를 봉인하고 영지 밖으로 추방';
 else{
  const fine=e.kind==='fund'?3:1;
  e.fine=fine;g.purse+=fine;e.outcome='벌금 '+fine+'닢 징수 후 석방'
 }
 e.release=t+(proved&&serious?16:proved&&!local?8:2);
 if(proved&&serious)e.transfer=true;
 const theft=v.thefts?.find(z=>z.writ===e.id);
 if(proved&&local&&e.kind==='theft'){
  const q=kin(v,e.uid),paid=Math.min(q?.coins||0,e.loss||0);
  if(q){q.coins-=paid;v.gold+=paid;q.renown=Math.max(0,q.renown-3)}
  e.outcome=(paid?'배상 '+paid+'닢':'이웃 보증')+' · 근신 후 귀가';e.release=t+6
 }
 if(proved&&e.bailiff&&!overrule){
  const q=kin(v,e.uid),fine=Math.min(q?.coins||0,2);
  if(q){q.coins-=fine;v.gold+=fine;q.renown=Math.max(0,q.renown-3)}
  e.fine=fine;e.release=t+(fine===2?3:8);
  e.outcome=fine===2?'난동 벌금 2닢 · 귀가':'벌금 '+fine+'닢 · 단기 구금'
 }
 if(theft)theft.outcome=e.outcome;
 gaolEntry(v,e,'판결',e.outcome);
 const p=local?kin(v,e.uid):e.agentUid&&kin(V(e.a),e.agentUid);
 if(p)noteLife(p,e.outcome,t)
}
// Captured saboteurs already caused the incident's diplomatic effects. Do
// not issue a second grievance or consume another roll of the foreign court.
function bookLocal(v,a,kind,name,crime,at,extra={}){
 const due=st.t+2+(clock()%8>3?1:0);
 const e=gaolRecord(v,{a,name,crime,kind,due},at,{...extra,independent:true});
 gaolEntry(v,e,'구금',crime+' 혐의로 심리 대기');
 return e
}
function detainBrawler(v){
 if(v.t<192||!v.b.fence||v.alarm||v.raid||v.occupation||v.order>50||cellCount(v)>=gaolBeds(v)||ruins.has(v))return;
 const group=v.people.filter(p=>p.job===10&&p.phase===1&&able(p)&&ageOf(p,v.t)>=18);
 if(group.length<2||!watchStrength(v)||activeLaw(v,'court'))return;
 const p=group[0];cancelTask(v,p);
 const e=bookLocal(v,v.i,'affray',p.name,'장터 난동',[p.x,p.y],{uid:p.uid,proof:watchStrength(v)>=3});
 p.custody=e.id;p.rescue='구금 중';p.job=9;p.path=[];p.phase=0;p.task='';
 noteLife(p,'다툼이 커져 경비대에 연행됐다.',v.t)
}
function departGaol(v,e,t){
 const d=estates[v.i],local=e.uid!=null,p=local&&!e.transfer&&kin(v,e.uid);
 e.exit=t;
 e.back=footway(d,gaolDoor(v),p?doorOf(v,p):d.exit);
 e.end=t+limit(e.back.total/96,1.6,13);
 if(p)p.rescue='석방 후 귀가 중';
 gaolEntry(v,e,e.transfer?'인계':'석방',e.transfer?'호송대가 재판관에게 데려간다.':p?'이웃과 집으로 돌아간다.':'성문을 나선다.')
}
function gaolTick(v){
 const now=clock(),q=v.council;
 // Restore old pending cases on the first tick, with the original court date.
 for(const c of q.cases)if(!c.writ)gaolRecord(v,c);
 const g=v.gaol;if(!g?.list.length)return;
 const blocked=sealed(v)||!!v.occupation||!!v.rising||ruins.has(v);
 for(const e of g.list){
  if(!e.done)escortDuty(v,e,now);
  const p=e.uid!=null&&kin(v,e.uid);
  if(e.done)continue;
  if(e.exit!=null){
   if(now>=e.end){
    if(p&&p.custody===e.id){
     delete p.custody;
     if(e.transfer){
      delete p.rescue;noteLife(p,'순회 재판관에게 인계됐다.',now);leaveResident(v,p,'재판관 인계')
     }else{
      setFoot(p,tread(e.back,1));releaseCrew(v,p);
      if(e.exile47){
       const file=book47(v).files.find(x=>x.id===e.exile47);
       const msg=banish42(v,p).replace(/^ · /,'')||'추방 감형 · 영지에 남았다.';
       if(file){file.result=msg;report47(v,file,msg,'판결')}
      }
     }
    }
    if(e.agentUid){
     const home=V(e.a),q=kin(home,e.agentUid);
     if(e.transfer&&q?.mission==='prisoner'){
      q.mission='';q.station=false;
      noteLife(q,'순회 재판관에게 인계됐다.',now);
      leaveResident(home,q,'재판관 인계')
     }else returnResident(home,e.agentUid,'prisoner',villages[v.i]+'에서 풀려나 고향에 돌아왔다.')
    }
    e.done=true
   }
   continue
  }
  if(e.bailiff&&!e.escorted){
   const guard=kin(v,e.bailiff);
   if(now>=e.inside){
    e.escorted=true;
    if(guard){setFoot(guard,tread(e.path,1));releaseCrew(v,guard)}
   }else if(guard&&e.path)setFoot(guard,tread(e.path,(now-e.start)/(e.inside-e.start)-37/Math.max(1,e.path.total)))
  }
  if(e.path&&now>=e.inside){
   if(p)setFoot(p,tread(e.path,1));
   delete e.path
  }
  if(e.ruler!==leader(v.i).house&&!e.reviewed){
   e.reviewed=true;
   q.cases=q.cases.filter(c=>c.writ!==e.id);
   if(e.judged==null)gaolVerdict(v,e,false,'새 통치자의 재심 · 석방');
   else {delete e.exile47;e.release=now+2;e.transfer=false;e.outcome='통치자 교체 · 사면';gaolEntry(v,e,'사면',e.outcome)}
  }
  if(e.charge&&e.judged==null&&current47(v)?.id!==e.charge)gaolVerdict(v,e,false,'심리 취소 · 석방');
  if(e.independent&&e.judged==null&&e.due<=st.t){
   gaolVerdict(v,e,!!e.proof||e.kind!=='theft'&&activeLaw(v,'court'))
  }
  if(e.judged!=null&&now>=e.release&&now>=e.inside+2&&!blocked)departGaol(v,e,now)
 }
 if(now%8===0){
  // The keeper uses the court purse to supplement the ordinary bread ration.
  for(const e of g.list)if(now>=e.inside&&e.exit==null){
   const scarce=v.food<count(v)||v.hunger>0;
   if(scarce&&g.purse)g.purse--;
   else if(scarce){e.short=true;g.short++;continue}
   e.short=false;g.meals++
  }
 }
 if(g.list.some(e=>e.done))g.list=g.list.filter(e=>!e.done)
}
