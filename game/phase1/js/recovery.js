// The same recovery rules apply to all seven settlements.
const ruins=new WeakMap();
function ruinLabel(v){return ruins.has(v)?'폐허 '+(ruins.get(v)+1)+'년째':''}
function aidFor(v){
 if(sealed(v))return;
 const i=v.i,overlord=SIM.top(st,leader(i)).seat;
 const donors=world.roads.filter(r=>involved(r,i)&&!blocked(r)).map(r=>V(partner(r,i)))
  .filter(u=>!ruins.has(u)&&!sealed(u)&&!u.raid&&u.order>=45&&u.food>3*count(u)+6);
 donors.sort((a,b)=>Number(b.i===overlord)-Number(a.i===overlord)||(b.food-3*count(b))-(a.food-3*count(a)));
 const u=donors[0];
 if(!u)return;
 const food=Math.min(count(v),u.food-3*count(u)),coins=Math.min(5,Math.max(0,u.gold-36));
 u.food-=food;v.food+=food;u.gold-=coins;v.gold+=coins;
 calm(v,9);
 broadcast(SIM.josa(villages[u.i]+'이(가) '+villages[i]+'에 곡식'+(coins?'과 금화':'')+'을(를) 보냈다.'),'이웃의 도움',u.i,i);
 v.hardSeasons=0;
}
function recover(v,f){
 const n=count(v);
 if(ruins.has(v)){v.hardSeasons=0;return}
 if(v.order<38&&v.food>=2*n&&!v.hunger){
  v.food-=Math.ceil(n/4);calm(v,7);
 }
 v.hardSeasons=v.order<20?(v.hardSeasons||0)+1:0;
 if(v.hardSeasons>=3)aidFor(v);
 // Forest households can sell surplus timber locally after setting aside winter fuel.
 if(v.i===3&&v.gold<22&&v.wood>=Math.ceil(n/3)+8){
  v.wood-=6;v.gold+=4;v.sold+=4;
  if(f===2)add('숲에서 벤 나무로 널빤지를 만들어 팔았다.','장사');
 }
}
