// Visual milestones are saved on the estate. No second charges for completed
// investment, no coins or job progress from inspecting drawings or the atlas.
const yardNames54={
 barn:['곡물 창고','마루 곳간','별동과 큰 곳간'],mill:['공동 맷돌','제분소','제분소와 곡물 창고'],
 forge:['야외 화덕','대장간','무기 작업장'],book:['필사실','기록관과 글방','학사관과 서고'],
 market:['좌판','정기 장터','상설 시장'],tower:['감시대','성문 경비탑','성벽 망루'],
 salt:['소금 창고','건조장과 창고','항구 소금 창고']
};
function hasMillRace54(v){
 const [x,y]=estates[v.i].sites.mill;
 return v.i===5&&wetChannels.some(([u,bridge,w])=>Math.abs(x-streamX(u,y))<w+112)||
  v.i===0&&Math.abs(x-1235)<160
}
function sectHome56(v){
 if(!v.worship||ruins.has(v))return null;
 const group=believers45(v);
 if(!group.length)return null;
 const sizes={};
 for(const p of group){const k=p.soul.sect;sizes[k]=(sizes[k]||0)+1}
 const id=Object.keys(sizes).sort((a,b)=>sizes[b]-sizes[a])[0];
 const f=st.faiths[id];if(!f)return null;
 const members=group.filter(p=>p.soul.sect===id);
 const candidates=members.filter(p=>dwellingKey(p.house)&&v.b[p.house]&&!v.damage?.[p.house]&&!v.abandoned[p.house]&&v.build?.key!==p.house);
 const host=candidates.find(p=>p.uid===f.uid)||candidates[0];if(!host)return null;
 return {id,host,members,f}
}
function gatheringWorks56(v,pace){
 const m=sectHome56(v);
 if(!m||barred45(v)||m.members.length<6||SIM.faithOf(leader(v.i))!==m.id){
  delete v.spire56;return
 }
 if(v.spire56?.id!==m.id||v.spire56.key!==m.host.house)v.spire56={id:m.id,key:m.host.house,months:0};
 if(pace&&v.spire56.months<48)v.spire56.months++
}
// Physical improvements use local operating time. Work and stored goods remain
// usable during a lean year. Reading the map never advances a building.
function openSite56(v,k){
 if(!yardNames54[k]||k==='market'||k==='salt')return;
 const b=v.wards54??={stage:{},batches:{},full:0};
 b.stage[k]=1;b.batches[k]=0;
 (b.sites??={})[k]={use:0,last:v.t,season:0};
 if(k==='barn')b.full=0
}
function workshopStage54(v,k){
 return k!=='salt'&&!v.b[k]?0:v.wards54?.stage?.[k]||1
}
function goodSeason56(v){
 return !(ruins.has(v)||v.raid||v.occupation||v.rising||sealed(v)||v.hunger||v.gap)&&v.food>=count(v)
}
// A normal month counts as 8 ticks. Surplus, order and treasury determine
// whether a settlement can devote more than half a month to improvements.
function pace56(v){
 if(!goodSeason56(v))return 0;
 if(v.order<50||v.gold<4||v.food<1.5*count(v))return .5;
 return v.gold>=14&&v.order>=70&&v.food>=count(v)*2?1.2:1
}
const workMonths56={barn:[54,108],mill:[30,84],forge:[30,78],book:[36,96],tower:[24,60],salt:[60,132],well:[66,156],stable:[48,120],yard:[54,132]};
function qualifies56(v,k,n,a){
 const b=v.wards54,r=b.batches[k]||0,top=n===2,pop=count(v),h=v.stud,land=v.borough?.land||0;
 switch(k){
 case 'barn':return top?a.season>=4&&r>=22&&(b.full>=2||land>=2||pop>=20):a.season>=2&&r>=8;
 case 'book':return top?v.arts?.school>=3&&r>=24:v.lore>=23&&r>=8;
 case 'forge':return top?r>=16&&(v.b.tower||pop>=22):r>=5;
 case 'mill':return top?r>=18&&pop>=16:r>=5&&a.season>=1;
 case 'tower':return top?r>=16&&fortLevel(v)>=4:r>=5&&v.b.wall;
 case 'salt':return v.commons?.docks>=(top?24:8)&&(!top||v.b.market&&v.exported>=5);
 case 'well':return v.water?.trips>=(top?42:16)&&(pop>=(top?18:12)||land>=(top?2:1));
 case 'stable':return (h?.adults.length||0)>=(top?5:2)&&(h?.trained||0)+(h?.plough||0)+(h?.runs||0)>=(top?12:4)&&a.season>=(top?4:2);
 case 'yard':return v.lore>=(top?56:12)&&v.loads56>=(top?32:10)&&(!top||v.b.wall);
 }
 return false
}
function advanceSite56(v,k,pace,aux=false){
 const b=v.wards54,levels=aux?b:b.stage,n=levels[k]??=1;
 if(n>=3)return;
 const a=b.sites[k]??={use:0,last:v.t,season:0};
 const dt=Math.min(1,Math.max(0,v.t-a.last));a.last=v.t;
 if(!pace||!dt||(!aux&&k!=='salt'&&!working(v,k)))return;
 a.use+=dt*pace;
 if(v.t%96===72){
  if(k==='barn'&&v.food>=foodCapacity(v)*.8)b.full=Math.min(2,b.full+1);
  if(k==='barn'&&v.food>=count(v)*2||k==='mill'&&v.harvest>0||k==='stable'&&v.stud?.adults.length>=2)a.season++
 }
 if(a.use<8*workMonths56[k][n-1]||!qualifies56(v,k,n,a))return;
 levels[k]=n+1;a.use=0;
}
function developSites54(v){
 const b=v.wards54??={stage:{},batches:{},full:0};
 b.sites??={};
 fairClock55(v);
 const pace=pace56(v);
 for(const k in yardNames54){
  if(k==='market'||(k==='salt'?v.i!==4:!v.b[k]))continue;
  advanceSite56(v,k,pace)
 }
 b.land=Math.max(b.land||0,v.borough?.land||0);
 advanceSite56(v,'well',pace,true);
 if(v.i===2)advanceSite56(v,'stable',pace,true);
 if(v.i===1||v.i===3||v.i===6)advanceSite56(v,'yard',pace,true);
 if(v.t%8===0)gatheringWorks56(v,pace)
}
function siteLabel54(v,k,n){
 const title=yardNames54[k][n-1];
 return k==='mill'&&n>1?(hasMillRace54(v)?'물레방아':'풍차')+(n>2?'와 곡물 창고':''):title
}
// The plate, atlas and street share one elevation. Bounds include the crosses,
// pennants and outlying foundations, measured at twice the drawing resolution.
const hallExtent54=[[[63,56],[99,63],[122,67],[149,80],[172,94]],[[69,51],[97,59],[128,66],[155,81],[176,88]],[[63,56],[96,61],[129,66],[145,78],[166,101]],[[73,49],[97,57],[128,62],[146,79],[154,88]],[[59,55],[101,63],[127,75],[145,75],[170,94]],[[73,50],[99,65],[119,72],[152,82],[168,95]],[[77,55],[103,60],[124,63],[149,79],[170,90]]];
const parishExtent54=[[[71,56],[88,63],[133,68],[170,94]],[[70,51],[95,59],[129,74],[162,88]],[[64,56],[86,61],[148,61],[167,88]],[[74,49],[101,57],[146,66],[169,88]],[[60,55],[72,63],[132,71],[169,94]],[[74,50],[92,65],[148,70],[169,94]],[[78,55],[91,60],[132,75],[159,90]]];
// Read the same stocks and seasonal rules as the village. Grain is part of
// food, while flour and sales are historical totals, never new inventory.
function unmilled(v){return Math.max(0,Math.min(v.food,v.stud?.grain||0))}
