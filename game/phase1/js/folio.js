// UI-only reading state. All coordinates are relative to the same 100-point scale.
let leaf40=null,order40=-2,ascending40=false;
const uses40=['벌목 · 채석 · 검술','검술 · 궁술 · 첩보','농사 · 운반 · 기마술','연구 · 의술 · 기록','농사 · 의술 · 상술','상술 · 외교','지휘 · 외교','궁술 · 연구 · 지휘'];
const gradeKey='<div class="gradeKey">0 미숙　20 기초　40 보통　60 우수　80 탁월　90 비범</div>';
function rose40(a,b){
 const at=(j,r)=>[195+Math.sin(j*Math.PI/4)*r,140-Math.cos(j*Math.PI/4)*r].map(x=>+x.toFixed(2)),points=ar=>ar.map((r,j)=>at(j,r).join(',')).join(' ');
 const poly=(r,cls)=>'<polygon points="'+points(Array.isArray(r)?r:Array(8).fill(r))+'" class="'+cls+'"/>';
 const labels=[[195,17],[307,51],[345,140],[307,229],[195,264],[83,229],[45,140],[83,51]];
 const fig=(arr,cls)=>poly(arr,cls)+arr.map((r,j)=>{const [x,y]=at(j,r);return '<circle cx="'+x+'" cy="'+y+'" r="3.6" class="'+cls+' pin"/>'}).join('');
 return '<svg class="rose40" viewBox="0 0 390 280" role="img" aria-label="'+attributes.map((s,k)=>s+' '+a[k]+(b?' 대 '+b[k]:'')).join(', ')+'">'+
 poly(104,'ring')+poly(100,'rim')+poly(60,'belt')+poly(40,'inside')+[20,40,60,80].map(r=>poly(r,'ring')).join('')+
 attributes.map((_,j)=>'<path d="M195 140L'+at(j,104).join(' ')+'" class="spoke"/><path transform="translate('+at(j,103).join(' ')+') rotate('+j*45+')" d="M0 -6L3 0L0 6L-3 0Z" class="tip"/>').join('')+
 (b?fig(b,'peer'):'')+fig(a,'self')+
 attributes.map((name,k)=>{const [x,y]=labels[k];return '<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle">'+name+' <tspan class="sc">'+a[k]+'</tspan></text>'}).join('')+'</svg>'
}
function top40(a){const k=a.indexOf(Math.max(...a));return attributes[k]+' '+a[k]}
function meter40(label,n){
 return '<div class="meter40'+(n<40?' warn':'')+'"><span>'+label+'</span><i><u style="width:'+n+'%"></u></i><b>'+n+'</b></div>'
}
function census40(v,n,right){
 return ['주민 명부　'+v.people.length+'명','<div class="census40"><div class="head40"><b>'+villages[v.i]+'　·　어른 '+n+'명　아이 '+(v.people.length-n)+'명</b><small>항목을 눌러 정렬　·　100점 만점</small></div><div id="sort40">'+table40(v)+'</div>'+gradeKey+right+'</div>']
}
function table40(v){
 const records=v.people.map(p=>({p,a:abilitiesOf(p,v.t)}));
 const key=r=>order40<0?ageOf(r.p,v.t):r.a[order40];
 if(order40!==-2)records.sort((a,b)=>(key(b)-key(a))*(ascending40?-1:1)||a.p.id-b.p.id);
 const grid='class="grid40"';
 return '<div '+grid+' id="columns40">'+['이름 · 나이',...attributes].map((n,j)=>'<button data-do="sort40-'+j+'" class="'+(order40===j-1?'sel':'')+'">'+n+(order40===j-1?(ascending40?' ↑':' ↓'):'')+'</button>').join('')+'<span>추적</span></div>'+
 records.map(({p,a})=>'<div '+grid+'><button class="id40" data-do="bio'+p.id+'"><b>'+esc(p.name)+'　'+ageOf(p,v.t)+'세</b><small id="duty'+p.id+'">'+duty(p)+'</small></button>'+
 a.map((n,j)=>'<button class="num40 '+(order40===j?'sel ':'')+(n>=80?'hi':'')+'" data-do="stat40-'+p.id+'" aria-label="'+esc(p.name)+' '+attributes[j]+' '+n+' '+scoreBand(n)+'">'+n+'<i><u style="width:'+n+'%"></u></i></button>').join('')+
 '<button class="follow40" data-do="watch'+p.id+'">따라가기</button></div>').join('')
}
function folio40(v,p,activity,records,clothes,nav){
 const a=abilitiesOf(p,v.t),energy=score100(p.ability?.energy??100);
 const skills=crafts40.map((name,j)=>({name,n:craftScore(p,j),j})).sort((a,b)=>b.n-a.n);

 const profile='<section class="summary40"><div class="who40"><canvas id="portrait" width="148" height="128" data-id="'+p.id+'"></canvas><div><strong>'+esc(p.name)+'</strong>　'+p.sex+' · '+ageOf(p,v.t)+'세　'+traits[p.trait]+'<div>'+rankName(p)+' · '+(activity===null?duty(p):esc(activity))+'</div></div></div>'+
 '<div class="meters40">'+meter40('건강',healthScore(v,p))+meter40('기력',energy)+'</div>'+
 summary49(v,p)+faithRow45(p)+'<h3>기본 능력　<small>100점 만점</small></h3><div class="pair40">'+a.map((n,k)=>'<button data-do="detail40-'+k+'"><span>'+attributes[k]+'</span><b>'+n+'</b><small>'+scoreBand(n)+'</small></button>').join('')+'</div><small id="explain40">능력 이름을 누르면 관련 기술을 볼 수 있어요.</small></section>'+
 '<h3 id="skills40">기술 숙련도　<small>기술을 눌러 관련 능력 보기</small></h3><div class="pair40 skills40">'+skills.map(({name,n,j})=>'<button data-do="trade40-'+j+'"><span>'+name+'</span><b>'+n+'</b><small>'+scoreBand(n)+'</small></button>').join('')+'</div>'+gradeKey+
 '<h3>차림과 살림</h3>'+clothes+records;
 leaf40={v,p,a,profile};
 return ['인물 장부 '+starControl50(p)+' <small>'+villages[v.i]+'</small><button class="index40" data-do="folks">주민 명부　›</button>',
 '<section class="folio40"><div class="chart40"><div class="head40" id="legend40">'+legend40()+'</div><div id="plot40">'+rose40(a)+'</div>'+nav+'</div>'+
 '<div class="leaves40"><div class="tabs40">'+[['top','개요'],['skills','기술'],['attire','차림'],['kin','가족'],['life','생애'],['peer','비교']].map(([k,n])=>'<button id="tab40-'+k+'" data-do="tab40-'+k+'">'+n+'</button>').join('')+'</div><div id="info40" class="roster">'+profile+'</div></div></section>']
}
function legend40(peer){
 return '<b>'+esc(leaf40.p.name)+'</b>'+(peer?'<b>'+esc(peer.name)+'</b>':'<small>기본 능력　·　한 칸 20점</small>')
}
function choose40(){
 const {v,p}=leaf40;
 return '<h3>비교할 주민을 골라 주세요</h3>'+v.people.filter(q=>q!==p).map(q=>row(esc(q.name)+' · '+ageOf(q,v.t)+'세',top40(abilitiesOf(q,v.t))+'　›','compare40-'+q.id)).join('')
}
function compare40(q){
 const {v,p,a}=leaf40,b=abilitiesOf(q,v.t);
 $('legend40').innerHTML=legend40(q);$('plot40').innerHTML=rose40(a,b);
 $('info40').innerHTML='<div class="diff40"><strong>능력</strong><b>'+esc(p.name)+'</b><b>'+esc(q.name)+'</b><span>차이</span></div>'+
 attributes.map((n,j)=>'<div class="diff40"><span>'+n+'</span><b>'+a[j]+'</b><b>'+b[j]+'</b><span>'+(a[j]>b[j]?'+':'')+(a[j]-b[j])+'</span></div>').join('')+wide('tab40-peer','다른 주민과 비교');
 $('info40').scrollTop=0
}
function read40(k){
 const [act,id]=k.split('-');
 if(act==='sort40'){
  const n=+id-1;ascending40=n===order40?!ascending40:false;order40=n;
  $('sort40').innerHTML=table40(s);$('pane').scrollTop=0;return
 }
 if(act==='stat40')return command('bio'+id);
 const {v,p,a,profile}=leaf40,box=$('info40');
 if(act==='detail40'){
  box.querySelectorAll(".pair40 button").forEach(b=>b.classList.toggle("chosen40",b.dataset.do===k));
  $('explain40').textContent=attributes[id]+'　›　'+uses40[id];
  $('explain40').scrollIntoView({block:'nearest'});return
 }
 if(act==='trade40'){
  const el=box.querySelector('[data-do="'+k+'"]');
  el.querySelector('small').textContent=el.dataset.open?scoreBand(craftScore(p,+id)):craftAxes[id].map(j=>attributes[j]).join('·');
  el.dataset.open=el.dataset.open?'':'1';return
 }
 if(act==='compare40')return compare40(v.people.find(q=>q.id===+id));
 if(act==='tab40'){
  const focused=id==='attire'?'tab40-attire':k;
  document.querySelectorAll('.tabs40 button').forEach(el=>el.classList.toggle('active',el.id===focused));
  if(id==='attire')return plate49(v,p,Number(k.split('-')[2]||0));
  $('legend40').innerHTML=legend40();$('plot40').innerHTML=rose40(a);
  if(id==='peer')box.innerHTML=choose40();
  else if(!$('portrait')){box.innerHTML=profile;atVillage(v.i,paintRegister)}
  box.scrollTop=['kin','skills','life'].includes(id)?$(id+'40').offsetTop:0;

 }
}
// Mirrored barley sprigs around the point where the two leaves meet.
const ear40='<path d="M7 0Q23 6 53 -3Q71 -8 87 0M20 1Q25 -7 35 -8Q24 -2 20 1M29 1Q35 8 46 6Q36 3 29 1M41 0Q48 -9 56 -10Q48 -4 41 0M54 -3Q62 4 71 2Q62 -1 54 -3"/><circle cx="91" cy="0" r="1.3"/>';
const flourish40='<svg class="flourish40" viewBox="-96 -13 192 26" aria-hidden="true">'+ear40+'<g transform="scale(-1 1)">'+ear40+'</g><path d="M0 -6L5 0L0 6L-5 0Z" fill="var(--red)"/></svg>';
