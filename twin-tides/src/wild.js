modules.wild=(()=>{
// The Prism Sea. These data are also used by the chart, terrain, and art.
const biomes=['bloom','sky','brass','moon'];
const guardians=[
 ['Petal Coast',-242,0,'Empress Plume','plume','petal','She hid the pink light inside a whirling fan of petals. Slip between the flowers and shoot when she opens her fan.','Weave through the petal spirals'],
 ['Cloudfall',0,-238,'Zephyr Roc','roc','gale','A bird caught the blue light and forgot how to land. When the sand turns red, dash across its flight path.','Dodge the diving roc'],
 ['Clockwork Atoll',242,0,'Admiral Clamp','clamp','nova','The Admiral welded the amber light inside his furnace. Blast his two cooling coils first. Watch your feet!','Break the coils, then hit the furnace'],
 ['Mooncap Hollow',0,238,'Moth of Midnight','moth','lunar','The violet light is trapped in a moth’s dream. Pop its glowing cocoons before they can heal it.','Destroy the healing cocoons']
];
const trials=[
 ['Kite Steps',-214,-211,'Ride the updraft to the sky altar'],
 ['Drift Circuit',217,-211,'Surf all eight wind gates'],
 ['Star Choir',219,212,'Play the crystal melody'],
 ['Firefly Fen',-214,211,'Guide the lost lanterns home']
];
const ports=[...guardians,...trials].map(([name,x,z],k)=>({name,x,z,r:k<4?30:20,dock:[x,z+(k<4?19:13)],color:['#fb85a9','#75ddfc','#ffa644','#bb98ff'][k%4]}));
const lands=ports.map(({x,z,r},k)=>[x,z,r,r-2,k<4?2:1.55,biomes[k%4]]);
const satellites=[
 [-198,38],[-224,87],[-265,126],[-202,-56],[-255,-88],[-220,-139],
 [-142,-220],[-82,-258],[-53,-196],[61,-227],[113,-190],[147,-244],
 [203,-123],[267,-90],[196,-48],[202,60],[256,89],[213,139],
 [-143,244],[-100,194],[-55,237],[53,198],[103,249],[159,208]
];
satellites.forEach(([x,z],k)=>lands.push([x,z,10+(k*5)%7,9+(k*3)%7,1.3+(k%5)*.24,biomes[Math.floor(k/6)]]));
const treasures=[...ports.map(p=>[p.x+9,p.z-8]),...satellites.map(([x,z])=>[x+2,z-1])];
const altar=k=>({x:ports[k].x,z:ports[k].z+(k<4?12:7)});
const post=(k,dx,dz)=>({x:ports[k].x+dx,z:ports[k].z+dz});
const towers=[[-221,-210,6,6,4.1,'kite'],[-216,-213,6,6,6.45,'kite'],[-211,-216,6,6,8.8,'kite'],[-205,-219,7,7,11.1,'kite']];
const gusts=[[-225,-206],[-214,-204],[-253,16],[13,-222],[224,9],[-14,226],[34,41],[-64,-52],[88,-109],[-93,91]].map(([x,z])=>({x,z}));
const gates=[[12,8],[21,-4],[9,-19],[-5,-22],[-22,-9],[-19,7],[-13,21],[0,12]].map(a=>post(5,...a));
const bells=[post(6,-10,-3),post(6,0,-10),post(6,10,-3)];
const fireflies=[post(7,-13,1),post(7,4,-12),post(7,14,3)];
const notes=['Rose','Sun','Sea'],tune=[1,0,2,1],dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const methods={
 initWild(){
  const q=this.s.progress;
  this.trial=null;
  for(let k=0;k<4;k++){
   if(this.s.defeated.includes(guardians[k][4]))q[10+k]=3;
   else if(q[10+k]===1)this.wakeGuardian(k);
   if(q[k+14]!==3)q[k+14]=0;
  }
  satellites.forEach(([x,z],j)=>{
   const kind=['crab','jelly','urchin','crab'][j%4];
   this.spawn('wildsea-'+j,kind,x-3,z-3,13+j%3*3,0,'',1.22);
   if(j%2===1)this.spawn('wildwing-'+j,'jelly',x+5,z+4,10,0,'',.98);
  })
 },
 wildGoal(i,job){
  const k=i-10,q=this.s.progress[i],a=altar(k);
  if(q===3)return job(ports[k],k<4?'Colour restored · Explore the islands':'Trial complete · Explore the islands');
  if(k<4){
   const b=guardians[k],e=this.enemies.find(v=>v.id===b[4]&&v.hp>0);
   const part=this.enemies.find(v=>v.zone===i&&!v.boss&&v.hp>0);
   return job(part||e||a,e?b[7]:'Wake '+b[3]+' at the compass')
  }
  if(!this.trial||this.trial.i!==i)return job(a,trials[k-4][3]);
  const tr=this.trial;
  if(i===14)return job({x:-205,z:-219},'Land on the highest gold platform');
  if(i===15)return job(gates[tr.n],'Gate '+(tr.n+1)+'/8 · '+Math.ceil(tr.time)+' s');
  if(i===16)return job(bells[tune[tr.n]],'Play '+notes[tune[tr.n]]+' · '+tr.n+'/4');
  return job(fireflies.find((_,n)=>!tr.got.includes(n))||a,tr.got.length<3?'Find the fireflies · '+tr.got.length+'/3':'Return to the lantern')
 },
 wildPrompt(p){
  const near=(a,r)=>p?dst(p,a)<r:this.near(a,r);
  if(this.trial?.i===16){
   const j=bells.findIndex(a=>near(a,3.8));
   if(j>=0)return ['crystal','Play '+notes[j],j]
  }
  for(let k=0;k<8;k++)if(!this.s.progress[10+k]&&near(altar(k),4))
   return ['wild',k<4?'Wake '+guardians[k][3]:'Begin '+trials[k-4][0],k]
 },
 wildUse(id,k){
  if(id==='crystal'){
   const tr=this.trial;
   if(tune[tr.n]===k){this.effect('bell',bells[k].x,bells[k].z,k);if(++tr.n===4)this.winTrial();else this.notice(notes[k]+'! Next, play '+notes[tune[tr.n]])}
   else{tr.n=0;this.notice('Try again · Sun, Rose, Sea, Sun')}
   return
  }
  this.leaveTrial();this.s.waypoint=null;this.hunt=null;this.track(10+k,true);
  this.s.progress[10+k]=1;
  if(k<4){
   this.s.hp=this.maxHP;this.wakeGuardian(k);
   this.talk('kai',guardians[k][3],guardians[k][6]+' Free all four lights to bring the aurora back to the Prism Sea.')
  }else{
   this.trial={i:10+k,n:0,time:25,got:[]};
   this.talk('humpty',ports[k].name,[
    'The wind spirals will lift you up. Steer towards the highest gold platform. Jump between the steps or hold jump to glide.',
    'Either player can cross each gate. Follow the gold marker through all eight in 25 seconds. Dash on the long turns!',
    'Wake the singing crystals. Play Sun, Rose, Sea, Sun. Stand next to each crystal and press Use. You can play together.',
    'Find three little fireflies sleeping under the giant mushrooms. Get close and they’ll follow you. Bring them to the central lantern.'
   ][k-4])
  }
 },
 leaveTrial(){
  if(!this.trial)return;
  if(this.s.progress[this.trial.i]!==3)this.s.progress[this.trial.i]=0;
  this.trial=null;
 },
 winTrial(){
  const i=this.trial.i;this.s.progress[i]=3;this.trial=null;this.s.hp=this.maxHP;
  this.addStars(4);this.effect('win',this.lead.x,this.lead.z);
  this.talk('humpty',ports[i-10].name+' complete','Four skill stars for each hero! Open Skills & gear from Pause to choose an upgrade. Your hearts are full again.');
 },
 wildStep(dt){
  const tr=this.trial;if(!tr)return;
  if(!this.near(ports[tr.i-10],52)){this.leaveTrial();this.notice('Trial paused · return to start again');return}
  if(tr.i===14&&this.party.some(p=>p.ground&&p.y>=11&&dst(p,{x:-205,z:-219})<4))this.winTrial();
  if(tr.i===15){
   tr.time-=dt;
   if(this.near(gates[tr.n],3.7)){
    const a=gates[tr.n++];this.effect('bell',a.x,a.z,tr.n);
    if(tr.n===8)this.winTrial()
   }else if(tr.time<=0){this.leaveTrial();this.notice('Time up! Return to the compass to retry.')}
  }
  if(tr.i===17){
   fireflies.forEach((v,j)=>{if(!tr.got.includes(j)&&this.near(v,3.5)){tr.got.push(j);this.effect('shell',v.x,v.z);this.notice('Fireflies · '+tr.got.length+'/3')}});
   if(tr.got.length===3&&this.near(altar(7),4))this.winTrial()
  }
 },
 wakeGuardian(k){
  const [,x,z,name,kind]=guardians[k];
  const e=this.spawn(kind,kind,x,z-3,[126,148,174,158][k],10+k,name,2.1);
  if(!e)return;
  e.stage=this.s.phases?.[k]||0;e.hp=e.max*(3-e.stage)/3;e.cool=1.5;
  if(k===2&&e.stage<2)this.growCoils(e);
 },
 growCoils(e){
  for(const s of [-1,1])this.spawn('coil'+e.stage+'-'+(s+1),'coil',e.home.x+s*7,e.home.z+1,14,12,'',1.35)
 },
 armoured(e){return e.kind==='clamp'&&this.enemies.some(a=>a.kind==='coil'&&a.hp>0)},
 wildPhase(e){
  if(e.stage>=2||e.hp>e.max*(2-e.stage)/3)return;
  e.stage++;e.hp=e.max*(3-e.stage)/3;this.s.phases[e.zone-10]=e.stage;
  if(e.kind==='clamp'&&e.stage===1)this.growCoils(e);
  this.hazards=[];this.bullets=this.bullets.filter(b=>!b.evil);e.cool=1;
  this.immune=Math.max(this.immune,1.2);this.effect('twin',e.x,e.z);this.notice(e.stage===1?'The guardian is changing tactics!':'One last push!');this.checkpoint()
 },
 wildEnemy(e,p,dt){
  if(e.kind==='coil')return;
  if(e.kind==='pod'){
   if(e.cool<0){const parent=this.enemies.find(a=>a.id==='moth'&&a.hp>0);
    if(parent){parent.hp=Math.min(parent.max*(3-parent.stage)/3,parent.hp+8);this.effect('pop',e.x,e.z)}
    e.hp=0
   }return
  }
  const k=e.zone-10,h=e.home,s=e.stage,cycle=e.seq,t=e.t;
  if(k===0){e.x=h.x+6*Math.sin(t*.66);e.z=h.z+4*Math.cos(t*.55)}
  if(k===1){
   if(e.dive){
    const u=Math.min(1,(t-e.dive.t)/.64);
    if(u>=0){
     e.x=e.dive.x+(e.dive.tx-e.dive.x)*u;e.z=e.dive.z+(e.dive.tz-e.dive.z)*u;
     for(const a of this.party)if(dst(a,e)<3.1)this.wound(a);
     if(u===1)e.dive=null
    }
   }else{e.x+=(h.x-e.x)*dt*1.4;e.z+=(h.z-e.z)*dt*1.4}
  }
  if(k===3){e.x=h.x+Math.sin(t*.54)*8;e.z=h.z+Math.sin(t*1.08)*4}
  if(e.cool>0)return;
  e.seq++;e.cool=2.8-.37*s;
  const fan=(n,offset,speed)=>{for(let j=0;j<n;j++)this.orb(e,offset+j*2*Math.PI/n,speed)};
  if(k===0){
   fan(9+3*s,t,6+s);
   if(s>0)fan(8,-t,4);
   if(cycle%2)this.hazard('ring',e.x,e.z,21,2.75)
  }else if(k===1){
   const a=Math.atan2(p.x-h.x,p.z-h.z),r=Math.min(18,dst(p,h)+4);
   e.dive={x:e.x,z:e.z,tx:h.x+Math.sin(a)*r,tz:h.z+Math.cos(a)*r,t:t+.99};
   for(let j=1;j<=6;j++)this.hazard('blast',e.x+(e.dive.tx-e.x)*j/6,e.z+(e.dive.tz-e.z)*j/6,2.25,1.44+j*.085);
   if(s)fan(7+s,a,6)
  }else if(k===2){
   this.hazard('ring',e.x,e.z,26,2.95-.32*s);
   for(const a of this.party)this.hazard('blast',a.x,a.z,3.2,1.65);
   if(s===2)fan(10,t,8)
  }else{
   fan(8+s*3,t,5.4+s);
   if(cycle%2===0)for(let j=0;j<=s;j++){
    if(this.enemies.some(b=>b.id==='silk'+j&&b.hp>0))continue;const a=t+j*2.094;const pod=this.spawn('silk'+j,'pod',h.x+Math.sin(a)*8,h.z+Math.cos(a)*8,6,13,'',1);
    if(pod)pod.cool=5
   }
   for(const a of this.party)this.hazard('blast',a.x,a.z,3,1.96)
  }
 },
 restoreColour(e){
  this.s.progress[e.zone]=3;this.s.hp=this.maxHP;
  const count=this.s.progress.slice(10,14).filter(v=>v===3).length;
  this.effect('win',e.x,e.z);
  this.talk('fish',count===4?'The aurora returns':ports[e.zone-10].name+' restored',
   'Both heroes received '+this.weaponTitle(guardians[e.zone-10][5])+' and four skill stars each. '+(count===4?'Four ribbons of light race across the sky. From now on, every island has its own dancing lights.':'The compass shines with '+count+' of its four colours. Choose the next guardian on the chart.'))
 }
};
const wild={ports,lands,treasures,guardians,altar,towers,gusts,gates,bells,notes,fireflies,methods};

return {wild}})();
