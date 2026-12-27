modules.expeditions=(()=>{
// Optional, replayable v35-style adventures in the shared open world.
const routes=[
 {name:'Rescue Convoy',x:100,z:35,color:0xffae57,kind:'Escort',par:100,tip:'Break the two anchor locks, escort the rescue boat, then defeat its pursuers.',steps:['Break both glowing anchor locks','Stay beside the boat · protect its hull','Defeat the boarding captain'],points:[[100,35],[111,28],[116,12],[108,-5],[95,-13]]},
 {name:'Moonlit Infiltration',x:-33,z:-76,color:0xbe9bff,kind:'Stealth',par:65,tip:'Avoid the rotating searchlights, disable two consoles, then escape along the lantern trail.',steps:['Disable both consoles · avoid the searchlights','Escape to the blue lantern'],points:[[-36,-87],[-30,-101],[-36,-112]]},
 {name:'Tideglass Foundry',x:-113,z:58,color:0x5de9dd,kind:'Co-op / platforming',par:60,tip:'Latch both relays within six seconds. Climb the platforms, then charge the sky lens while dodging pulses.',steps:['Latch both relays within six seconds','Jump up the three steps to the sky lens','Stay near the lens · jump the pulse rings'],points:[[-119,49],[-107,49],[-109,33]]}
];
const lands=[[-33,-96,11,24,1.55,'moon'],[-113,44,18,19,1.55,'sky']];
const platforms=[[-119,41,4.4,4.4,3.8,'kite'],[-115,36,4.4,4.4,5.6,'kite'],[-109,33,6,6,7.3,'kite']];
const locks=[[88,20],[96,17]],lights=[{x:-29,z:-86,phase:0},{x:-37,z:-101,phase:2.2}];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),point=([x,z])=>({x,z});
function clean(value){return routes.map((_,i)=>({medal:[1,2,3].includes(value?.[i]?.medal)?value[i].medal:0,best:Number.isFinite(value?.[i]?.best)&&value[i].best>0?Math.min(9999,value[i].best):null,clears:Number.isInteger(value?.[i]?.clears)?Math.max(0,Math.min(99,value[i].clears)):0}))}
const methods={
 initVoyages(){this.s.voyages=clean(this.s.voyages);this.voyage=null;this.voyagePin=null},
 plotVoyage(i){if(!routes[i])return;if(this.voyage&&this.voyage.i!==i)this.leaveVoyage();this.voyagePin=i;this.s.waypoint=null;this.hunt=null;this.notice('Follow the diamond to '+routes[i].name)},
 voyageGoal(){
  const v=this.voyage,i=v?.i??this.voyagePin;if(i==null)return null;const r=routes[i];let p=r,goal='Find the compass · '+r.kind;
  if(v){goal=r.steps[v.stage];
   if(i===0){p=v.stage===0?this.enemies.find(e=>e.voyageProp&&e.hp>0)||r:v.stage===1?v.boat:this.enemies.find(e=>e.voyageBoss&&e.hp>0)||v.boat;goal+=' · Hull '+v.hull+'/6'}
   if(i===1){p=point(r.points[v.stage===1?2:v.switches[0]?1:0]);goal+=' · Alarm '+Math.round(v.alert*100/3)+'%'}
   if(i===2){p=point(r.points[v.stage===0?(v.relays[0]>0?1:0):2]);if(v.stage===2)goal+=' · '+Math.floor(v.charge*100/8)+'%'}
  }
  return {...p,id:this.s.tracked,title:r.name,goal,champion:true}
 },
 voyagePrompt(actor){
  const near=(p,r)=>actor?distance(actor,p)<r:this.near(p,r),v=this.voyage;
  if(v){const r=routes[v.i];
   if(v.i===1&&v.stage===0)for(let k=0;k<2;k++)if(!v.switches[k]&&near(point(r.points[k]),2.8))return ['voyage-switch','Disable searchlight console',k];
   if(v.i===2&&v.stage===0)for(let k=0;k<2;k++)if(near(point(r.points[k]),2.8))return ['voyage-relay','Latch relay · 6 seconds',k];
   return null
  }
  for(let i=0;i<routes.length;i++)if(near(routes[i],3.8))return ['voyage-start',(this.s.voyages[i].medal?'Replay ':'Begin ')+routes[i].name,i];
  return null
 },
 voyageUse(id,k){
  if(id==='voyage-start')return this.startVoyage(k);
  const v=this.voyage;if(!v)return;
  if(id==='voyage-switch'&&v.i===1&&v.stage===0){v.switches[k]=true;this.effect('bell',...routes[1].points[k]);if(v.switches.every(Boolean)){v.stage=1;v.escape=30;this.notice('Lights off! Reach the blue lantern in 30 seconds.')}}
  if(id==='voyage-relay'&&v.i===2&&v.stage===0){v.relays[k]=6;this.effect('bell',...routes[2].points[k]);this.notice('Relay latched! Activate its partner before the glow fades.')}
 },
 voyageEnemy(id,kind,x,z,hp,size=1){
  if(this.enemies.filter(e=>e.voyageEnemy&&e.hp>0).length>=8)return;
  const e=this.spawn('voy-'+id,kind,x,z,hp,0,'',size);if(e)e.voyageEnemy=true;return e
 },
 startVoyage(i){
  if(!routes[i]||this.boss||this.race||this.defence||this.trial){this.notice('Finish the current challenge first.');return false}
  this.leaveVoyage();this.plotVoyage(i);this.s.hp=this.maxHP;
  this.voyage={i,stage:0,elapsed:0,hull:6,hurt:0,alert:0,alarms:0,switches:[false,false],relays:[0,0],charge:0,cool:2,n:1,boat:point(routes[0].points[0]),escape:30};
  if(i===0)locks.forEach(([x,z],k)=>{const e=this.voyageEnemy('lock'+k,'urchin',x,z,9,1.1);e.voyageProp=true;e.title='Anchor lock'});
  this.talk('kai',routes[i].name,routes[i].tip+' Earn bronze for finishing, silver for a clean run, and gold for a clean run under '+routes[i].par+' seconds. Better medals award skill stars to every hero.');return true
 },
 leaveVoyage(){if(this.voyage){this.hazards=[];this.bullets=this.bullets.filter(b=>!b.evil)}this.enemies=this.enemies.filter(e=>!e.voyageEnemy);this.voyage=null},
 finishVoyage(){
  const v=this.voyage;if(!v)return;const r=routes[v.i],old=this.s.voyages[v.i];
  const cleanRun=v.i===0?v.hull>=5:v.i===1?v.alarms===0:v.hurt===0;
  const medal=cleanRun?(v.elapsed<=r.par?3:2):1,gain=Math.max(0,medal-old.medal),first=old.clears===0;
  old.medal=Math.max(old.medal,medal);old.best=old.best?Math.min(old.best,v.elapsed):v.elapsed;old.clears=Math.min(99,old.clears+1);
  if(gain)this.addStars(gain*2);
  if(first)for(const a of this.s.armory)a.levels[a.weapon]=Math.min(5,a.levels[a.weapon]+1);
  const seconds=v.elapsed.toFixed(1);this.leaveVoyage();this.s.hp=this.maxHP;this.effect('win',this.lead.x,this.lead.z);this.checkpoint();
  this.talk('fish',r.name+' · '+['','Bronze','Silver','Gold'][medal],seconds+' seconds! '+(gain?'Each hero earned '+gain*2+' skill stars. ':'Your best medal is already saved. ')+(first?'Both equipped weapons gained a level. ':'Replay to beat your best time.'))
 },
 voyageStep(dt){
  const v=this.voyage;if(!v)return;const r=routes[v.i];v.elapsed+=dt;v.cool-=dt;
  if(!this.near(r,100)){this.leaveVoyage();this.notice('Expedition ended · return to its compass to retry.');return}
  if(v.i===0){
   if(v.stage===0&&!this.enemies.some(e=>e.voyageProp&&e.hp>0)){v.stage=1;v.cool=1;this.notice('Anchors released! Stay near the boat to escort it.')}
   if(v.stage===1){
    const next=point(r.points[v.n]),d=distance(v.boat,next),close=this.near(v.boat,10);
    if(close){const f=Math.min(1,dt*4.4/Math.max(.01,d));v.boat.x+=(next.x-v.boat.x)*f;v.boat.z+=(next.z-v.boat.z)*f;if(d<.6&&++v.n===r.points.length){v.stage=2;const e=this.voyageEnemy('captain','crab',v.boat.x+7,v.boat.z-5,58,1.8);e.voyageBoss=true;e.title='Boarding Captain';e.phase=0}}
    if(v.cool<=0){v.cool=4.5;const t=v.elapsed*1.6;this.voyageEnemy('raider'+Math.floor(v.elapsed),'jelly',v.boat.x+Math.sin(t)*10,v.boat.z+Math.cos(t)*10,7,1)}
   }
   v.hullCd=Math.max(0,(v.hullCd||0)-dt);
   if(v.stage>0&&!v.hullCd&&this.enemies.some(e=>e.voyageEnemy&&e.hp>0&&distance(e,v.boat)<3.1)){
    const shield=this.zones.some(z=>z.kind==='dome'&&distance(z,v.boat)<z.r);
    if(!shield){v.hull--;v.hullCd=1.5;this.effect('hit',v.boat.x,v.boat.z)}
   }
   if(v.hull<=0){this.leaveVoyage();this.talk('kai','Rescue boat returned','The safety buoy brought everyone home. Restart at the compass. Bubble Dome also protects the boat!');return}
   if(v.stage===2&&!this.enemies.some(e=>e.voyageBoss&&e.hp>0))this.finishVoyage()
  }else if(v.i===1){
   if(v.stage===0){
    const seen=lights.some((l,j)=>!v.switches[j]&&this.party.some(p=>{const d=distance(l,p),a=Math.atan2(p.x-l.x,p.z-l.z)-(this.time*.68+l.phase);return d<11&&d>1.3&&Math.cos(a)>.86&&!(p.guard>0)}));
    v.alert=Math.max(0,Math.min(3,v.alert+dt*(seen?1:-.7)));
    if(v.alert>=3){v.alarms++;v.alert=0;this.notice('Spotted! Clear the sentries or keep moving.');for(let j=0;j<2;j++)this.voyageEnemy('sentry'+v.alarms+'-'+j,'crab',this.lead.x+(j?5:-5),this.lead.z-5,10,1.1)}
   }else{v.escape-=dt;if(this.near(point(r.points[2]),3)){this.finishVoyage();return}if(v.escape<=0){this.leaveVoyage();this.notice('The escape window closed. Return to the compass to retry.')}}
  }else{
   v.relays=v.relays.map(n=>Math.max(0,n-dt));
   if(v.stage===0&&v.relays.every(n=>n>0)){v.stage=1;this.effect('win',r.x,r.z);this.notice('Sky lens powered! Jump up the gold-edged platforms.')}
   const top=point(r.points[2]),onTop=this.party.some(p=>p.y>=7.25&&distance(p,top)<3.4);
   if(v.stage===1&&onTop){v.stage=2;v.cool=1.7;this.notice('Charge the lens for eight seconds. Jump the pulse rings!')}
   if(v.stage===2){
    if(onTop)v.charge+=dt;
    if(v.cool<=0){v.cool=2.6;this.hazard('ring',top.x-6,top.z,15,2.1);this.hazards.at(-1).y=7.6}
    if(v.charge>=8)this.finishVoyage()
   }
  }
 },
 voyageEnemyStep(e,dt){
  if(e.voyageProp){e.active=false;return true}
  if(!e.voyageBoss)return false;
  e.cool-=dt;e.t+=dt;e.hit=Math.max(0,e.hit-dt);const p=this.nearest(e,this.party),d=distance(e,p);
  e.active=true;e.angle=Math.atan2(p.x-e.x,p.z-e.z);
  if(e.frozen>0){e.frozen=Math.max(0,e.frozen-dt);return true}
  if(d>2){e.x+=Math.sin(e.angle)*dt*2.9;e.z+=Math.cos(e.angle)*dt*2.9}
  if(e.hp<e.max/2&&!e.phase){e.phase=1;this.notice('Captain’s armour cracked! Watch the double shockwave.')}
  if(e.cool<=0){e.cool=e.phase?1.8:2.7;this.hazard('ring',e.x,e.z,13,2.2);if(e.phase)this.hazard('blast',p.x,p.z,2.6,1.25)}
  return true
 }
};
return {routes,lands,platforms,locks,lights,point,clean,methods}
})();
