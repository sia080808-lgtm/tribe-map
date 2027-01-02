function frontierFixture(seed,mode){
 createWorld(seed);
 for(let i=0;i<80;i++)worldTick();
 const a=V(0),b=V(4),h=V(3);
 Object.assign(a,{wood:32,stone:20,gold:80,food:190});a.b.forge=1;b.b.fence=b.b.wall=1;
 Object.assign(b,{gold:62,food:124,order:52});
 Object.assign(h,{gold:98,food:260});
 function ally(i,n){SIM.tr(st,leader(4).id,leader(i).id).ally=st.t+100;leader(i).op[leader(4).id]=n}
 if(mode.startsWith('aid')){
  const planner=SIM.plan;
  SIM.plan=(state,w)=>{
   w.plan={a:'storm',d:'hold',att:0,def:1,when:'day',gate:'main',battle:true,walls:1,delay:0,env:[],text:''};
   return {P:w.plan,fx:[]}
  };
  SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');
  SIM.plan=planner;readEvents();dispatchPending();
  const z=conflict(4).war;z.size+=16;
  ally(3,93);
  return
 }
 ally(3,76);
 if(mode==='deny'){ally(5,93);V(5).food=0;V(5).gold=0;V(5).order=18}
 const z={id:9999,b:4,a:0},old=oldCourt(z);
 SIM.give(st,st.prov[4],leader(0));prepareProvince(z,old);readEvents();
 const g=b.marchland;
 g.anger=49;
 if(mode==='victory'){a.gold=0;a.food=0;g.anger=37}
 if(mode==='rebel'){detachCourt(g.exile);delete g.exile;g.anger=98;g.cool=clock()+8}
}
