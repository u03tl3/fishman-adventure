modules.frontier=(()=>{
// The Outer Sea is accessible from the first minute. The two stories can interleave.
const outerPorts=[
 {name:'Glacier Sound',x:-133,z:-97,r:22,dock:[-133,-81]},
 {name:'Cinder Peak',x:136,z:-72,r:23,dock:[123,-58]},
 {name:'Windmill Reach',x:-105,z:104,r:23,dock:[-101,85]},
 {name:'Storm Vault',x:67,z:129,r:24,dock:[67,108]}
];
const outerIslands=[
 [-133,-97,22,19,1.7,'ice'],[-148,-130,9,10,1.7,'ice'],[-106,-138,15,12,2.1,'ice'],[-143,-39,12,10,1.6,'ice'],[-57,-141,8,7,1.5,'ice'],
 [136,-72,23,20,1.7,'ember'],[144,-122,10,14,2,'ember'],[91,-119,12,10,1.7,'ember'],[149,-17,9,12,1.4,'ember'],
 [-105,104,23,20,1.65,'meadow'],[-144,68,11,12,2.1,'meadow'],[-55,131,12,9,1.6,'meadow'],[-151,13,9,12,2,'meadow'],
 [67,129,24,20,1.8,'storm'],[121,108,10,9,1.25,'storm'],[137,52,15,12,1.6,'storm'],[0,142,8,8,1.5,'storm']
];
const climbs=[[125,-63,5,5,3.35],[130,-66,5,5,5.1],[135,-69,5,5,6.85],[140,-72,5,5,8.6],[144,-77,6,6,10.35]];
const highlands=climbs.map(b=>[...b,'basalt']);
const finds=[[-133,-109],[-148,-130],[-106,-138],[-143,-39],[-57,-141],[125,-63],[135,-69],[144,-77],[144,-122],[91,-119],[149,-17],[-119,108],[-144,68],[-55,131],[-151,13],[60,134],[121,108],[137,52],[0,142],[102,19],[-100,28]];
const lights=[{x:-139,z:-97},{x:-127,z:-97}],winch={x:-133,z:-88},valve={x:144,z:-77},mill={x:-105,z:103},horn={x:67,z:117};
const dst=(p,b)=>Math.hypot(p.x-b.x,p.z-b.z);
const portal=i=>outerPorts[i-6];
const TAU=Math.PI*2;
const quests={
 get keys(){return this.s.progress.slice(6,9).filter(a=>a===3).length},
 get finished(){return this.won&&this.s.progress[9]===3},
 setPartner(kind){
  if(![1,2,3].includes(kind))kind=1;
  this.s.partner=kind;const p=this.party[1];
  if(p&&p.kind!==kind){
   p.kind=kind;p.charge=p.shellDash=p.dash=p.guard=p.haste=0;
   p.dashHits=null;p.echo=0;p.wasRolling=false;
   if(this.s.mastery)this.syncRanks()
  }
 },
 seedFrontier(){
  this.meter=this.s.meter??100;this.surge=0;this.charge=0;this.call=0;this.calls=0;
  this.setPartner(this.s.partner);
  this.s.progress[8]=this.s.progress[8]===3?3:0;
  if(this.s.progress[9]===1)this.storm();
  [[-119,-56],[-90,-113],[103,-80],[119,-16],[138,42],[-97,35],[-77,103],[13,123],[108,103],[-83,129],[-140,-119],[76,-110],[128,96],[136,8],[42,-131],[-133,12],[-52,110],[-106,-19]].forEach(([x,z],i)=>this.spawn('roamer'+i,i%3===0?'urchin':i%3===1?'crab':'jelly',x,z,i%3===0?13:8,0,'',i%3===0?1.32:1));
 },
 outerObjective(i,job){
  const k=this.s.progress[i];
  if(k===3)return job(portal(i),this.finished?'Both seas are safe. Hunt for shells!':'Island restored. Choose a new course.');
  if(i===6){
   if(!k)return job(winch,'Inspect the frozen lighthouse');
   const empty=lights.find(b=>!this.near(b,2.55));
   return job(empty||lights[0],empty?'Stand on one light each':'Hold the lights · '+Math.ceil(Math.max(0,4-this.charge))+' s')
  }
  if(i===7){
   const h=Math.max(...this.party.map(p=>p.y));
   const b=climbs.find(c=>c[4]>h+.1)||climbs[4];
   return job({x:b[0],z:b[1]},h>10?'Close the valve on the summit':'Jump up the five gold steps. Dodge eruptions!');
  }
  if(i===8){
   if(!this.defence)return job(mill,'Start the windmill');
   const alive=this.enemies.filter(e=>e.zone===8&&e.hp>0);
   return job(this.nearest(this.lead,alive)||mill,'Guard the mill · Wave '+this.defence.wave+'/3 · '+this.defence.hp+' sails');
  }
  if(i===9){
   if(this.keys<3)return job(horn,'Restore the outer beacons · '+this.keys+'/3');
   if(k===0)return job(horn,'Sound the storm horn');
   if(k===1)return job(this.enemies.find(e=>e.id==='ray')||horn,'Dodge the rings and break the storm armour');
   return job(horn,'Call the sky ray home');
  }
 },
 outerPrompt(){
  const q=this.s.progress;
  if(!q[6]&&this.near(winch,3.5))return ['ice','Inspect lanterns'];
  if(q[7]<3&&this.party.some(p=>dst(p,valve)<3.15&&p.y>=10.3&&p.ground))return ['lava','Seal the vent'];
  if(!q[8]&&!this.defence&&this.near(mill,4.2))return ['mill','Start windmill'];
  if(q[9]!==1&&q[9]!==3&&this.near(horn,3.7))return ['horn',q[9]===2?'Call the sky ray':'Sound storm horn']
 },
 outerUse(id){
  const q=this.s.progress;
  if(id==='ice'){
   q[6]=1;this.track(6);
   this.talk('kai','Kai','Two frozen lanterns, two pairs of feet! Stand on a glowing circle each. Hold both for four seconds to wake the lighthouse. The sky ray needs its light.')
  }
  if(id==='lava'){
   this.complete(7);
   this.talk('roxy','Roxy','You turned the volcano into a giant steam whistle! Our second signal is a sound the sky ray can follow. Those warm updrafts will give you both a second jump in mid-air.')
  }
  if(id==='mill'){
   this.track(8);this.defence={wave:0,hp:6,delay:1};q[8]=1;
   this.talk('humpty','Humpty','The windmill can blow the storm away, but the thorn crabs are after its six sails. Stop three waves before they reach the mill. Cover opposite sides and use your Team Burst together!')
  }
  if(id==='horn'){
   const k=[6,7,8].find(i=>q[i]<3);
   if(k){this.track(k);this.talk('kai','Kai','A sky ray is trapped in that suit of storm armour. To call her down we need the light of Glacier Sound, the whistle of Cinder Peak and the wind from Windmill Reach.');return}
   if(q[9]===2){
    this.complete(9);
    this.talk('fish','The sky goes quiet','The last bolt falls into the sea. The great ray dips one wing. On its underside, Finn sees a map of the bay drawn in tiny lights.',[['kai','Kai',this.won?'Both seas are safe! Look up. She’s flying above the festival, carrying our lanterns to the stars.':'That map shows roots under the bay! We’ve saved the Outer Sea. Let’s follow the lights back to Beacon Cay and bring the tide home.']]);return
   }
   q[9]=1;this.s.hp=this.maxHP;this.track(9);this.storm();
   this.talk('fish','Fishman','Those purple plates are hurting her. Break the armour, not the ray. Dash through the rings and jump the blasts. Press both left bumpers together when our Team Burst is full!')
  }
 },
 wave(){
  const n=++this.defence.wave;this.defence.delay=1.6;
  for(let i=0;i<3+n*2;i++){
   const a=TAU*i/(3+n*2)+n*.73;
   const tough=n>1&&i%3===0;
   const e=this.spawn('raider'+n+'-'+i,tough?'urchin':'crab',mill.x+20*Math.sin(a),mill.z+20*Math.cos(a),tough?9:4+n*.66,8,'',tough?1.32:.95);
   if(e)e.speed=1.24+n*.17+(i%3)*.14
  }
  this.notice('Wave '+n+' of 3  ·  Protect the sails!')
 },
 endDefence(won){
  this.defence=null;this.enemies=this.enemies.filter(e=>e.zone!==8);
  if(won){this.complete(8);this.talk('humpty','Humpty','The sails are spinning! The wind has carried the black clouds out to sea. Your Team Burst will charge twice as fast now.')}
  else{this.s.progress[8]=0;this.notice('The mill stopped. Return to restart the defence.')}
 },
 storm(){
  const e=this.spawn('ray','manta',67,132,165,9,'Tempest Ray',2.08);
  if(e){e.stage=this.s.flags.storm||0;e.hp=165-55*e.stage}
 },
 stormStep(e,dt){
  e.x=67+9*Math.sin(e.t*.61);e.z=132+5*Math.sin(e.t*1.22);
  if(e.cool>0)return;
  e.cool=2.35-.31*e.stage;e.seq++;
  if(e.seq%3===1||e.stage===2)this.hazard('ring',e.x,e.z,24,2.42);
  if(e.seq%3===2||e.stage===1)for(const p of this.party)this.hazard('blast',p.x,p.z,3.6,1.67);
  if(e.seq%3===0)for(let i=0;i<9+e.stage*3;i++)this.orb(e,e.angle+i*TAU/(9+3*e.stage),7.4)
 },
 chargeWave(n){if(this.surge<=0)this.meter=Math.min(100,this.meter+n*(this.s.progress[8]===3?2:1))},
 twin(dt,inputs){
  if(this.party.length!==2)return;
  this.surge=Math.max(0,this.surge-dt);this.call-=dt;
  if(this.call<=0)this.calls=0;
  this.chargeWave(dt*1.8);
  inputs.forEach((v,i)=>{
   if(v.recall&&dst(this.lead,this.party[1])>9)this.regroup(i);
   if(!v.link)return;
   if(this.meter<100){this.notice('Team Burst is charging. Land shots to fill it.');return}
   this.calls|=1<<i;this.call=4;
   if(this.calls!==3)this.notice('P'+(2-i)+' · Press LB to unleash Team Burst!')
  });
  if(this.calls===3){
   this.call=this.calls=this.meter=0;this.surge=4.5;
   this.immune=Math.max(4.5,this.immune);this.s.hp=Math.min(this.maxHP,this.s.hp+2);
   for(const p of this.party)this.effect('twin',p.x,p.z);
   this.hazards=[];this.bullets=this.bullets.filter(b=>!b.evil);
   for(const e of [...this.enemies])if(e.hp>0&&this.near(e,18))this.hurt(e,e.boss?14:10);
   this.notice('Team Burst! Shield and rapid fire for both players')
  }
 },
 frontierStep(dt){
  const q=this.s.progress;
  if(q[6]===1){
   if(lights.every(b=>this.near(b,2.55)))this.charge+=dt;
   else this.charge=Math.max(0,this.charge-dt*1.5);
   if(this.charge>=4){
    this.complete(6);
    this.talk('kai','Kai','See the flash across the bay? The sky ray has seen our light! The ice prisms gave us two more hearts. We can face stronger storms together.')
   }
  }
  if(q[7]!==3&&this.near(portal(7),22)){
   this.vent=(this.vent||0)-dt;
   if(this.vent<=0){
    this.vent=3.55;
    const p=this.nearest(portal(7),this.party);
    this.hazard('blast',p.x,p.z,2.9,1.95)
   }
  }
  const d=this.defence;
  if(d){
   if(d.hp<=0||!this.near(mill,34)){this.endDefence(false);return}
   if(!this.enemies.some(e=>e.zone===8&&e.hp>0)){
    d.delay-=dt;
    if(d.delay<=0){if(d.wave===3)this.endDefence(true);else this.wave()}
   }
  }
 }
};

return {outerPorts,outerIslands,highlands,finds,quests,mill,lights,winch,horn,valve}})();
