// Exercise the same pose used by the interior renderer, including the seam.
const {read}=require('../pack.cjs'),assert=require('node:assert/strict');
const code=read('js/crafts.js'),brush=read('js/brush.js');
const pose=new Function('limit', 'const {sin,cos}=Math;\n'+
 brush.slice(brush.indexOf('const tween='),brush.indexOf('const gust='))+
 code.slice(code.indexOf('function counterArm561'),code.indexOf('function parcel561'))+
 '\nreturn marketPose561;')((x,a,b)=>Math.max(a,Math.min(b,x)));
let prev=pose(0);
for(let i=1;i<=2000;i++){
 const p=pose(i/400),co=Math.cos(p.lean),sn=Math.sin(p.lean);
 for(const [k,side] of [['left',-1],['right',1]]){
  const a=p[k],b=prev[k];
  assert(Math.hypot(a.x-(p.x+10*side*co+35*sn),a.y-(p.y+10*side*sn-35*co))<1e-7);
  for(const l of [Math.hypot(a.x-a.ex,a.y-a.ey),Math.hypot(a.hx-a.ex,a.hy-a.ey)])assert(l>=7&&l<=16.00001);
  for(const [x,y] of [['x','y'],['ex','ey'],['hx','hy']])assert(Math.hypot(a[x]-b[x],a[y]-b[y])<.5)
 }
 prev=p
}
const first=pose(0);
for(const k of ['left','right'])for(const field of ['x','y','ex','ey','hx','hy'])assert(Math.abs(first[k][field]-prev[k][field])<1e-7);
console.log('PASS 2,000 steps, both shoulders, projected reach, smooth return and loop seam');
