#!/usr/bin/env python3
# 들것 교착 고침 (밀밭과 왕관 0.56.3 기준).
#   python3 0.56.3-litter.py <소스 폴더나 파일> [<내보낼 파일>]
# 폴더를 주면 그 안의 .js 가운데 해당 글이 있는 파일을 찾아 그 자리에서 고친다.
# 묶인 index.html 하나를 주면 그 파일을 고친다(둘째 인자가 있으면 거기에 쓴다).
# 글자가 한 군데라도 맞지 않으면 아무것도 쓰지 않고 멈춘다.
import sys,os
EDITS=[
('들 사람을 못 구하면 함께 싸운 병사들이 멘다 (handleTransport 앞에 borrowHands)',
"""function handleTransport(e,v,t){
 // A pre-0.32 save can have a litter in motion without assigned residents.
 if(!e.waiting&&!e.crew&&t<e.arrive){""",
"""// 반나절이 지나도 마을에서 들 사람 둘을 못 구하면 함께 싸운 병사들이 들것을 멘다.
// 주민을 묶지 않는 손이다. 작은 마을의 부상자와 전사자가 싸움터에 몇 해씩 누워 있던 것을 막는다.
const litterWait=20,litterLimit=96,riteWait=40;
function borrowHands(e,v,t){
 if(t<e.t+litterWait)return false;
 const d=estates[e.b],away=e.b!==e.home;
 if(t<e.t+litterLimit){
  // 한 해까지는 싸움이 가시고 길이 열리기를 기다린다.
  if(away&&sealed(v))return false;
  const line=conflict(e.b)?.war?.line;
  if(line?.units.some(u=>u.hp&&u.attack!==e.attack&&u.enter<=t&&dist(u.pt,e.pt)<75))return false
 }
 const path=footway(d,e.pt,away?d.exit:e.bed);
 if(!path?.nodes?.length)return false;
 e.borrowed=t;e.sent=t;e.path=path;e.lift=t+1.4;e.pickup=e.lift+1.16;
 e.leave=e.pickup+Math.max(3,path.total/64);e.arrive=e.leave+(e.back?3+e.back.total/64:0);
 delete e.crew;delete e.waiting;delete e.retry;
 atVillage(e.home,()=>add(e.name+(e.dead?' · 함께 싸운 병사들이 메고 돌아왔다.':' · 들 사람이 없어 함께 싸운 병사들이 들것을 멨다.'),e.dead?'추모':'치료'));
 return true
}
function handleTransport(e,v,t){
 // A pre-0.32 save can have a litter in motion without assigned residents.
 if(!e.waiting&&!e.crew&&!e.borrowed&&t<e.arrive){"""),
('다시 해 볼 때 borrowHands를 부른다',
"""  if(t>=(e.retry||0)&&!transportPlan(e,t))e.retry=t+1;""",
"""  if(t>=(e.retry||0)&&!transportPlan(e,t)&&!borrowHands(e,v,t))e.retry=t+1;"""),
('장례: 관을 멜 어른 둘이 없으면 하루를 기다린 뒤 치른다 (serviceFor)',
"""function serviceFor(v,e,t){
 const d=estates[v.i],nav=paths(d);
 const adults=v.people.filter(p=>able(p)&&ageOf(p,t)>=18&&!limitedWork(p));
 if(adults.length<2)return;""",
"""function serviceFor(v,e,t){
 const d=estates[v.i],nav=paths(d);
 const adults=v.people.filter(p=>able(p)&&ageOf(p,t)>=18&&!limitedWork(p));
 // 어른 둘이 없는 마을에서는 하루를 기다린 뒤 남은 사람과 병사들이 장례를 치른다.
 if(adults.length<2){if(t<(e.diedAt??e.arrive)+riteWait)return;e.quiet=true}"""),
('장례: 포위와 습격도 한 해까지만 기다린다 (aidTick)',
"""   if(sealed(v)||v.raid||world.aid.some(o=>o!==e&&o.home===v.i&&o.mourners&&t<o.end))return true;""",
"""   if((sealed(v)||v.raid)&&t<(e.diedAt??e.arrive)+litterLimit||world.aid.some(o=>o!==e&&o.home===v.i&&o.mourners&&t<o.end))return true;"""),
('그림: 명단에 없는 손은 같은 편 병사의 투구와 겉옷으로 그린다 (bearers)',
"""  const person=kin(V(e.home),coffin?e.pall?.[side===1?0:1]:e.crew?.find(m=>m.sign===side)?.uid);
  if(!person)return;""",
"""  const person=kin(V(e.home),coffin?e.pall?.[side===1?0:1]:e.crew?.find(m=>m.sign===side)?.uid);
  if(!person){
   // borrowHands와 조용한 장례가 부른 손. 명단에 없는 같은 편 병사를 투구와 겉옷만으로 그린다.
   if(coffin?e.quiet:e.borrowed)local(33*side*cos(angle),30*side*sin(angle),.9,()=>{
    const coat=e.attack?ink:paper,trim=e.attack?paper:ink;
    c.scale(-side,1);c.translate(0,8*(1-up));
    for(const k of [-1,1])line([k*3,-12,k*(5+4*sway),-8*(1-up)],2.5);
    c.rotate(.32*(1-up));
    path('M-8 -28L7 -27L10 -8L-9 -7Z',2.35,coat);helm(e.home,coat,trim);line([-6,-15,7,-15],1.5,trim);
    line([1,-21,7,-14,10,-13-4*(1-up)],2.2)
   });
   return
  }"""),
]
def main():
    src=sys.argv[1]
    files=[os.path.join(r,f) for r,_,fs in os.walk(src) for f in fs if f.endswith('.js')] if os.path.isdir(src) else [src]
    text={f:open(f,encoding='utf8').read() for f in files}; touched=set()
    for what,a,b in EDITS:
        hit=[f for f in files if a in text[f]]
        if len(hit)!=1 or text[hit[0]].count(a)!=1: sys.exit('맞는 자리를 못 찾음(또는 여러 곳): '+what+' '+str(hit))
        text[hit[0]]=text[hit[0]].replace(a,b); touched.add(hit[0]); print('고침:',what,'→',os.path.relpath(hit[0],src) if os.path.isdir(src) else hit[0])
    for f in touched:
        out=sys.argv[2] if len(sys.argv)>2 and not os.path.isdir(src) else f
        open(out,'w',encoding='utf8').write(text[f])
main()
