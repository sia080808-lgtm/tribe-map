// The keep and the street ask for the same assignment at the same simulation
// time. A crest identifies a house, not a particular person or generation.
function rulerLocation(t=clock()+acc,part=currentScene(t)){
 const chief=leader(chosen),host=chief.seat===chosen&&!chief.regent&&!ruins.has(s);
 const here=(place,reason='')=>({place,reason,id:chief.id,host});
 const o=s.occupation,l=o?.lord;
 if(o){
  if(!l)return here('absent','관리인 항복');
  if(l.fate==='escape'&&t>=l.start)return here(t<l.arrival?'escape':'absent',fateLabel(l.fate));
  if(l.fate!=='escape'&&t>=l.contact&&!l.released)return here('held',fateLabel(l.fate));
  return here('hall')
 }
 const r=s.lordReturn,p=s.returnParade;
 if(host&&r&&r.id===chief.id&&t>=r.t&&t<r.end)return here('return','귀환 중');
 if(host&&p&&t>=p.t&&t<p.end&&(p.rulerId==null||p.rulerId===chief.id))return here('parade','귀환 중');
 if(!host||s.alarm||s.raid||!part||part.action||part.family)return here('hall');
 const reason=lordOuting(part,t);
 return reason?here('visit',reason):here('hall')
}
// One holder of the staff on the village map, even when animation tracks
// overlap at the handover. Portrait plates are independent of live scenes.
let liveRuler=null;
function showRuler(source,draw){
 if(!liveRuler||liveRuler.drawn||liveRuler.place!==source)return;
 liveRuler.drawn=true;draw()
}
function exileSign(arm,t){
 // A displaced lord carries a rolled charter and the old shield, no staff.
 civilian(arm,1);
 path('M-8 -22Q-17 -21 -16 -5L-9 -8L-5 -22Z',1.65,ink);
 shield(arm,-10,-14,.48);
 line([4,-21,11,-16,13,-19],2);
 local(13,-20,.86,()=>{c.rotate(-.42);path('M-3 -8H3V7H-3Z',1.5,paper);line([-3,0,3,0],2,verm)});
 local(0,-52,.86,()=>{path('M-11 0V-15H12L7 -8L12 -2H-11',1.7,paper);device(arm,-1,-8,.47,verm)})
}
