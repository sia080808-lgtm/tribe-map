// A dissident congregation meets at a real member's dwelling. No second
// population, fictitious plots or pathfinding obstacles. Arms identify the
// sovereign. These narrower, forked cloths identify a congregation.
const cloth45=['#7b3932','#394565','#805321','#23625e','#305978','#663d5c','#4a5142'];
const emblems45=[
 'M-9 -2Q0 12 9 -2ZM0 5V8M-5 8H5M0 -6V-10M-5 -5L-8 -8M5 -5L8 -8',
 'M0 9V-8M0 4Q-7 4 -7 -1Q0 -1 0 4M0 0Q7 0 7 -5Q0 -5 0 0M0 -2L-4 -7L0 -11L4 -7Z',
 'M-8 9L-1 -9M8 9L1 -9M-8 2L0 -3L8 2M-10 8H10',
 'M-10 5H10M-7 1A7 7 0 0 1 7 1M0 -9V-12M-7 -6L-10 -9M7 -6L10 -9M-4 9H4',
 'M0 -10L-8 -4H8ZM-6 -4L-4 7H4L6 -4M0 -1V3M-6 10H6',
 'M-9 6H9M-6 9H6M0 2L-5 -3L0 -10L5 -3ZM0 1V-4M-10 3V0M10 3V0',
 'M-8 9V-2Q-8 -8 0 -10Q8 -8 8 -2V9H3V-1L0 -4L-3 -1V9ZM-10 9H10'
];
function meeting45(v){
 const m=sectHome56(v);if(!m)return null;
 const {id,host,members,f}=m;
 const settled=v.spire56?.id===id&&v.spire56.key===host.house&&v.spire56.months>=48;
 const hidden=barred45(v),tier=hidden?0:settled&&members.length>=6&&SIM.faithOf(leader(v.i))===id?4:members.length>=4?3:members.length>=2?2:1;
 return {id,key:host.house,host,at:f.at,shade:cloth45[f.at],mark:emblems45[f.at],tier,title:['비밀 집회소','기도처','목조 집회소','공동 예배소','교파 성전'][tier]}
}
function token45(m,x,y,z,color){
 local(x,y,z,()=>path(m.mark,2.45,'',color))
}
function pennon45(m,x,y,z,t){
 if(!m.tier)return;
 local(x,y,z,()=>{
  const gold='#f5d895',silk=m.shade,a=sin(t*3+m.at),b=cos(t*2.4+m.at);
  line([0,0,0,-47],2.15);path('M-2 -48L0 -53L2 -48L0 -45Z',1.35,gold);
  const rim='M1 -44Q11 -47 23 '+(-43+a*2)+'L'+(46+2*b)+' '+(-46+a*4)+'L33 '+(-31+a*3)+'L'+(46+3*b)+' '+(-17+a*4)+'Q22 '+(-14+2*b)+' 1 -18Z';
  path(rim,1.7,silk);path('M4 -43V-19M6 -42Q17 -44 27 '+(-40+a*2)+'L40 '+(-42+a*4)+'M6 -20Q20 -18 39 '+(-20+a*4),1.15,'',gold);
  token45(m,17,-30+a,.84,gold)
 })
}
function meetingFront45(m,h,t){
 if(!m.tier){token45(m,-18,h.i===5?-14:-10,.47,'#d6c6aa');return}
 // Fit the portal to the existing door and put the pole on the ridge.
 const y=h.i===5?-4:0,dy=-h.eave,face=m.shade;
 if(m.tier>=2)local(-18,y,1,()=>{
  path('M-13 0V-20L0 -35L13 -20V0H8V-16Q0 -28 -8 -16V0Z',1.6,paper);
  path('M-16 -18L0 -37L16 -18L13 -16L0 -31L-13 -16Z',1.4,face);
  path('M-12 -3H-8M8 -3H12M-12 -15H-8M8 -15H12M0 0V-18M-6 -10H-3M3 -10H6',1.15,'','#b99753');
  dot(0,-25,5.6,face);token45(m,0,-25,.39,'#f9df9f')
 });
 if(m.tier===4)local(24,-h.cap+16,1,()=>{
  path('M-7 10V-10H7V13ZM-10 -10L0 -34L10 -10ZM0 -32V-40',1.65,paper);
  path('M7 13V-10L0 -34L7 -35L16 -12L14 -11V10ZM7 -10L14 -11',1.45,'#e3d5ba');
  path('M-7 -12L0 -31V-12ZM-4 4V-3Q0 -11 4 -3V4Z',1.2,face);
  dot(0,-40,2.4,face)
 });
 if(m.tier>=3)local(12,dy-8,1,()=>{
  path('M-15 7V-6L0 -19L15 -6V7Z',1.6,paper);
  path('M-18 -5L0 -22L18 -5L15 -3L0 -16L-15 -3Z',1.55,face);
  dot(0,-4,9,ink);dot(0,-4,7.6,face);token45(m,0,-4,.55,'#f9dd95')
 });
 pennon45(m,-14,-h.cap-1,m.tier===1?.71:.96,t)
}
function meetingWall45(m,h){
 if(!m.tier){token45(m,218,88,.62,'#8d7758');return}
 local(h.loft?195:197,h.loft?76:92,h.loft?.81:.76,()=>{
  const gold='#f8d997';
  line([-23,0,23,0],2.8);
  for(const x of [-23,23])dot(x,0,2.45);
  path('M-18 0H18V37L0 51L-18 37Z',1.8,m.shade);
  path('M-15 3H15V35L0 47L-15 35ZM-15 8H15M0 36L3 39L0 42L-3 39Z',1.14,'',gold);
  token45(m,0,23,1.12,gold);
  if(m.tier===4)path('M-14 3H14M-10 5H10M-10 35L0 43L10 35',1.6,'',gold);
  if(m.tier>=3)for(const dir of [-1,1])local(0,0,1,()=>{
   c.scale(dir,1);path('M22 0V19M17 25L22 19L27 25L25 37H19Z',1.55,paper);dot(22,31,2.7,'#a46e2e')
  })
 })
}
function meetingCard45(v){
 const m=meeting45(v);if(!m)return '';
 return '<div class="gather45"><canvas id="sect45" width="292" height="292"></canvas><div><b>'+m.title+' · '+homeName(m.key)+'</b><div>'+esc(m.host.name)+'의 집'+(m.tier?' · '+['','교파 깃발','아치형 현관','박공창과 직물 장식','첨탑과 봉헌등'][m.tier]:' · 깃발을 거두고 표식만 남겼습니다.')+'</div><button data-do="f45:street">위치 보기 ›</button><button data-do="f45:inside">안으로 ›</button></div></div>'
}
function paintMeeting45(v){
 const el=$('sect45'),m=meeting45(v);if(!el||!m)return;
 sketch(el,()=>{
  const h=homeProfile(v,m.key),z=Math.min(1.19,131/(h.cap+54));
  local(70,138,z,()=>{
   line([-56,0,-22,1,31,0,59,1],1.35);tuft(-47,-1,.85);tuft(46,0,.72);
   c.scale(h.wide,1);cottageOutline(h);meetingFront45(m,h,v.t)
  })
 })
}
