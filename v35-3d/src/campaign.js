modules.campaign=(()=>{
'use strict';
const {Adventure,blocks,distance,clamp,surface}=modules.engine;
const chapters=[
 {name:'Kai’s Laboratory',theme:'lab',tag:'THE FIRST TRANSFORMATION',acts:['sequence','reactor','boss'],goals:['Mix Moon → Wave → Sun at the three consoles','Shatter the three runaway reactor cores','Defeat the Reactor Sentinel'],boss:'Reactor Sentinel',kind:'bot',weapon:'rapid',par:210},
 {name:'Naughty’s Forest',theme:'forest',tag:'ROOTS ON THE RUN',acts:['defend','climb','boss'],goals:['Protect the woodland heart through three waves','Climb the broken canopy and cross the gap','Break the Thorn Guardian’s armour'],boss:'Thorn Guardian',kind:'titan',weapon:'thorn',par:240},
 {name:'Shark Family Rescue',theme:'reef',tag:'A FAMILY REUNITED',acts:['rescue','escort','boss'],goals:['Break the cage locks and free Pip','Stay beside Pip and guide him through the ambushes','Drive the Reef Marauder out of the nursery'],boss:'Reef Marauder',kind:'manta',weapon:'spread',par:230},
 {name:'Roxy’s City Battle',theme:'city',tag:'THE PUFFER EXPRESS',acts:['climb','escort','boss'],goals:['Cross the broken boulevard and rooftop bridge','Escort the puffer fish to the bomb factory','Stop the Bomb Captain before the final blast'],boss:'Bomb Captain',kind:'bot',weapon:'fuse',par:230},
 {name:'Cloudrail Crossing',theme:'sky',tag:'ABOVE THE STORM',acts:['platform','relay','boss'],goals:['Ride the moving bridge over the cloud chasm','Latch both relays, then climb to the sky lens','Bring down the Zephyr Roc'],boss:'Zephyr Roc',kind:'roc',weapon:'gale',par:210},
 {name:'Yellow Submarine Prison',theme:'prison',tag:'BREAK THE LOCKDOWN',acts:['stealth','sequence','boss'],goals:['Avoid searchlights and disable both security panels','Override security: Moon → Wave → Sun','Break Admiral Clamp’s shield coils'],boss:'Admiral Clamp',kind:'clamp',weapon:'electric',par:220},
 {name:'Sunken Library',theme:'library',tag:'THE LIVING STAR CHART',acts:['sequence','relay','boss'],goals:['Decode the archive: Moon → Wave → Sun','Power both mirrors and reach the upper observatory','Unravel the Moth of Midnight'],boss:'Moth of Midnight',kind:'moth',weapon:'lunar',par:210},
 {name:'Whirlpool Caverns',theme:'cavern',tag:'RACE THE RISING TIDE',acts:['run','escape','boss'],goals:['Dash through the five current rings in order','Escape the cavern before the tide rises','Outrun the Tempest Eel’s electric waves'],boss:'Tempest Eel',kind:'manta',weapon:'ray',par:190},
 {name:'Barky’s Root Fortress',theme:'fortress',tag:'BEHIND THE THORN WALL',acts:['stealth','reactor','boss'],goals:['Slip past the sentries and cut both surveillance feeds','Destroy the three root engines','Free Barky from the Crown’s guardian'],boss:'Crown Guardian',kind:'plume',weapon:'petal',par:230},
 {name:'The Star-Crowned Heart',theme:'crown',tag:'THE LAST LIGHT',acts:['gauntlet','escape','boss'],goals:['Defeat the Crown’s three elite waves','Cross the collapsing star bridge','Break the Star-Crowned Titan and restore the light'],boss:'Star-Crowned Titan',kind:'titan',weapon:'nova',par:250}
];
const originalBlocks=blocks.map(b=>b.slice());
const bools=(a,n)=>Array.from({length:n},(_,i)=>a?.[i]===true);
function clean(a){
 const integer=(n,max,fallback=0)=>Number.isInteger(n)?clamp(n,0,max):fallback;
 const finite=(n,max)=>Number.isFinite(n)?clamp(n,0,max):0;
 return {chapter:integer(a?.chapter,9),act:integer(a?.act,2),remix:a?.remix===true,
  clears:bools(a?.clears,10),remixes:bools(a?.remixes,10),crests:bools(a?.crests,30),trials:bools(a?.trials,30),elites:bools(a?.elites,2),caches:[bools(a?.caches?.[0],2),bools(a?.caches?.[1],2)],
  medals:Array.from({length:10},(_,i)=>integer(a?.medals?.[i],7)),
  best:Array.from({length:10},(_,i)=>finite(a?.best?.[i],99999)),time:finite(a?.time,99999),hurt:integer(a?.hurt,9999)}
}
let active=null,serial=0;
function deactivate(){active=null;blocks.splice(0,blocks.length,...originalBlocks.map(b=>b.slice()))}
function terrain(x,z){
 if(!active)return 0;
 let h=-16;
 for(const r of active.floors)if(Math.abs(x-r[0])<=r[2]/2&&Math.abs(z-r[1])<=r[3]/2)h=Math.max(h,r[4]);
 return h
}
function layout(type,chapter=0,act=0){
 const floors=[[0,8,24,18,1.2],[0,-72,26,22,1.2],[19,-42,12,14,1.2]],solid=[];
 const jumping=['climb','platform','relay','escape'].includes(type);
 if(jumping){
  floors.push([0,-14,24,24,1.2],[0,-48,24,22,1.2]);
  solid.push([-6,-25,7,5,2.4,'step'],[-4,-30,6,5,3.8,'step'],[1,-35,7,6,3.2,'step'],[3,-57,8,5,2.5,'step'],[1,-62,7,6,3.8,'step']);
  if(type==='platform')solid[2]=[0,-35,7,7,3.2,'moving'];
 }else if(type==='boss'){
  floors.push([0,-8,14,24,1.2],[0,-38,26,34,1.2],[0,-60,14,22,1.2]);
 }else if(chapter===0){
  floors.push([-4,-12,16,30,1.2],[0,-32,24,20,1.2],[4,-52,16,28,1.2]);
 }else if(chapter===1||chapter===8){
  floors.push([0,-9,16,20,1.2],[0,-31,26,30,1.2],[3,-55,18,24,1.2]);
 }else if(chapter===5||chapter===6){
  floors.push([0,-13,22,28,1.2],[-3,-37,18,24,1.2],[1,-56,24,20,1.2]);
 }else floors.push([0,-30,24,64,1.2]);
 // A finite optional skill chamber and raised shortcut; the exit is always fixed.
 floors.push([-18,-16,12,12,1.2],[-11,-16,8,7,1.2]);
 if(type!=='boss'&&!jumping){
  solid.push([-8,-7,3.8,4,2.4,'cover'],[8,-58,4,4,2.8,'cover']);
  if(chapter===5)solid.push([-1,-25,3,7,4.2,'cover'],[3,-45,3,6,3.6,'cover']);
 }
 if(jumping&&chapter!==1){
  const offset=[0,0,-1.3,1.5,0,-1,1.1,-.8,1.8,-1.3][chapter];
  for(const b of solid)if(b[5]!=='moving')b[0]+=offset;
 }
 floors.push([12,-42,12,8,1.2]);
 solid.push([12,-41,4,5,2.5,'secret'],[16,-42,4,5,3.8,'secret'],[20,-43,5,5,5.1,'secret']);
 if(type==='relay')solid.push([0,-70,5,5,4.2,'lens'],[5,-65,5,5,2.7,'step']);
 return {floors,solid}
}
const base={};for(const key of ['objective','prompt','use','advanceWorld','hurt','wound','enemyStep','move','saveData','step'])base[key]=Adventure.prototype[key];
const methods={
 beginCampaign(chapter,act,remix){
  this.s.campaign=clean(this.s.campaign);const c=this.s.campaign;
  chapter=Number.isInteger(chapter)?clamp(chapter,0,9):c.chapter;
  if(chapter>0&&!c.clears[chapter-1])chapter=c.clears.findIndex(v=>!v);if(chapter<0)chapter=9;
  const resuming=act==null&&chapter===c.chapter;
  act=Number.isInteger(act)?clamp(act,0,2):resuming?c.act:0;
  if(!resuming){c.time=0;c.hurt=0}
  c.chapter=chapter;c.act=act;c.remix=(remix??c.remix)&&c.clears[chapter];
  this.loadChapterAct();
 },
 loadChapterAct(){
  const c=this.s.campaign,data=chapters[c.chapter],type=data.acts[c.act],map=layout(type,c.chapter,c.act);
  this.campaign={chapter:c.chapter,act:c.act,remix:c.remix,type,data,...map,serial:++serial,
   elapsed:0,done:false,phase:0,sequence:0,relays:[0,0],checkpoint:[0,10],check:false,
   waves:0,waveAt:0,hold:0,hull:7,escort:{x:0,z:-13},started:false,alarm:0,alarmCd:0,panels:[false,false],
   secret:{x:20,z:-43,y:5.1},rings:[[-5,-12],[4,-25],[-6,-38],[5,-52],[0,-65]],ring:0,remaining:45,
   lights:[{x:-8,z:-20,phase:.7},{x:8,z:-43,phase:2.4}],cores:[],loot:[],dodgeCd:0,
   trial:{x:-19,z:-16,kind:(c.chapter+c.act)%4,solved:c.trials[c.chapter*3+c.act]},
   shortcut:[[-19,-28,6,16,2.4,'shortcut'],[-15,-39,10,7,2.4,'shortcut']]};
  active=this.campaign;blocks.splice(0,blocks.length,...map.solid,...(this.campaign.trial.solved?this.campaign.shortcut:[]));
  this.modal=null;this.deciding=false;this.enemies=[];this.bullets=[];this.hazards=[];this.zones=[];this.effects=[];
  this.race=this.trial=this.defence=this.voyage=null;this.hunt=this.voyagePin=null;this.s.waypoint=null;this.s.drops=[];
  this.s.hp=this.maxHP;this.teleport(0,10);this.party.forEach(p=>{p.skillCd=0;p.double=false});
  const spawn=(kind,x,z,hp,prop=false)=>this.chapterEnemy(kind,x,z,hp,{campaignProp:prop});
  if(type==='boss'){
   const e=this.chapterEnemy(data.kind,0,-38,(110+c.chapter*15)*(c.remix?1.35:1),{boss:data.boss,size:2.15,campaignBoss:true});e.stage=0;e.zone=['roc','clamp','moth','plume'].includes(data.kind)?20:0;
  }else if(type==='reactor'||type==='rescue'){
   const points=type==='rescue'?[[-5,-30],[5,-30]]:[[-6,-18],[6,-34],[0,-52]];
   for(const [x,z] of points){const e=spawn('bot',x,z,16+c.chapter*2,true);this.campaign.cores.push(e.id)}
   spawn('crab',-5,-12,10);spawn('jelly',6,-45,10);
  }else if(!['defend','gauntlet','escort'].includes(type)){
   spawn(c.chapter%2?'crab':'jelly',-5,-16,10+c.chapter);spawn('urchin',6,-50,12+c.chapter);
  }
  if(c.act===1&&[1,2].includes(c.chapter)){
   const cache=c.chapter-1,weapon=cache?'homing':'charge';
   if(c.elites[cache])this.campaign.loot.push({x:20,z:-47,cache,weapon});
   else this.chapterEnemy(cache?'crab':'urchin',20,-47,42,{bonusWeapon:weapon,cache,size:1.55})
  }
  if(type!=='boss')for(const [x,z] of [[7,-8],[-8,-53]])this.chapterEnemy('bot',x,z,7,{campaignProp:true,supply:true});
  this.effect('chapter',0,0);this.notice('CHAPTER '+(c.chapter+1)+' · '+data.name+' · Act '+(c.act+1)+'/3');this.checkpoint();
 },
 chapterEnemy(kind,x,z,hp,extra={}){
  if(this.enemies.filter(e=>e.hp>0).length>=24)return null;
  if(this.campaign.remix&&!extra.campaignBoss)hp*=1.3;
  const e={id:'stage-'+this.campaign.serial+'-'+this.enemies.length,kind,x,z,hp,max:hp,hit:0,t:0,home:{x,z},zone:0,boss:'',size:1,cool:1.6,seq:0,angle:0,stage:0,active:false,campaignEnemy:true,...extra};
  this.enemies.push(e);return e;
 },
 chapterObjective(){
  const c=this.campaign,d=c.data;let target={x:0,z:-72},goal=d.goals[c.act];
  if(c.done)goal='Act clear! Both heroes: reach the glowing exit';
  else if(c.type==='sequence'){const coords=[[-7,-18],[6,-27],[-3,-40]],order=[2,0,1];target={x:coords[order[c.sequence]][0],z:coords[order[c.sequence]][1]};goal+=' · '+c.sequence+'/3'}
  else if(c.type==='reactor'||c.type==='rescue'){const alive=this.enemies.find(e=>e.campaignProp&&!e.supply&&e.hp>0);target=alive||{x:0,z:-33};goal+=(alive?' · '+this.enemies.filter(e=>e.campaignProp&&!e.supply&&e.hp>0).length+' locks left':' · Press Use at Pip’s cage')}
  else if(c.type==='defend'||c.type==='gauntlet'){target={x:0,z:-30};goal+=c.started?' · Wave '+c.waves+'/3 · '+Math.max(0,Math.ceil(24-c.hold))+'s':' · Press Use at the beacon'}
  else if(c.type==='escort'){target=c.escort;goal+=' · Hull '+c.hull+'/7 · '+Math.round(clamp((-c.escort.z-13)/53,0,1)*100)+'%'}
  else if(c.type==='stealth'){const j=c.panels[0]?1:0;target=c.panels.every(Boolean)?{x:0,z:-72}:{x:j?7:-7,z:j?-52:-28};goal+=' · '+c.panels.filter(Boolean).length+'/2 · Alarms '+c.alarm}
  else if(c.type==='relay'){target=c.phase?{x:0,z:-70}:{x:c.relays[0]>0?4:-4,z:-17};goal+=c.phase?' · Charge the upper lens: '+Math.floor(c.hold)+'/5s':' · '+c.relays.filter(x=>x>0).length+'/2 active'}
  else if(c.type==='run'){const p=c.rings[Math.min(c.ring,4)];target={x:p[0],z:p[1]};goal+=' · '+c.ring+'/5'}
  else if(c.type==='escape')goal+=' · '+Math.ceil(c.remaining)+'s';
  else if(c.type==='boss'){target=this.enemies.find(e=>e.campaignBoss)||target;if(target.shield)goal='Break both glowing shield cores, then attack the boss'}
  return {...target,id:-1,title:(c.remix?'REMIX · ':'')+(c.chapter+1)+'–'+(c.act+1)+' '+d.name,goal,chapter:true,boss:c.type==='boss'}
 },
 chapterPrompt(actor){
  const c=this.campaign,near=(x,z,r=3.2)=>actor?distance(actor,{x,z})<r:this.near({x,z},r);
  if(c.done&&near(0,-75,5))return ['chapter-exit','Finish act together'];
  if(!c.trial.solved&&near(c.trial.x,c.trial.z,5))return ['chapter-trial',['Use Bubble Dome on the fountain','Use Time Flask on the rotor','Use Thunder Roar on the brambles','Shell Dash into the cracked crystal'][c.trial.kind]];
  if(c.done)return null;
  if(c.type==='sequence')for(let i=0;i<3;i++){const [x,z]=[[-7,-18],[6,-27],[-3,-40]][i];if(near(x,z))return ['chapter-sequence',['Wave console','Sun console','Moon console'][i],i]}
  if(c.type==='rescue'&&near(0,-33)&&!this.enemies.some(e=>e.campaignProp&&!e.supply&&e.hp>0))return ['chapter-rescue','Free Pip'];
  if(['defend','gauntlet'].includes(c.type)&&!c.started&&near(0,-30,5))return ['chapter-defend','Start the defence'];
  if(c.type==='relay'&&!c.phase)for(let i=0;i<2;i++)if(near(i?4:-4,-17))return ['chapter-relay','Latch relay '+(i+1),i];
  if(c.type==='stealth')for(let i=0;i<2;i++)if(!c.panels[i]&&near(i?7:-7,i?-52:-28))return ['chapter-panel','Disable security panel '+(i+1),i];
  return null
 },
 chapterUse(actor){
  const a=this.chapterPrompt(actor),c=this.campaign;if(!a)return;
  if(a[0]==='chapter-trial'){this.notice(['Fishman’s Bubble Dome fills the fountain · H / LT','Kai’s Time Flask stops the rotor · change partner in Controllers','Roxy’s Thunder Roar burns the brambles · change partner in Controllers','Humpty’s Shell Dash breaks the crystal · change partner in Controllers'][c.trial.kind]);return}
  if(a[0]==='chapter-exit'){
   if(!this.party.every(p=>distance(p,{x:0,z:-75})<8)){this.notice('Bring both heroes to the exit · RB to regroup');return}
   if(c.act<2){this.s.campaign.act++;this.loadChapterAct()}else this.completeChapter();return
  }
  if(a[0]==='chapter-sequence'){
   if(a[2]!==[2,0,1][c.sequence]){c.sequence=0;this.notice('The formula reset: Moon → Wave → Sun');this.hazard('ring',actor?.x||0,actor?.z||-28,8,2)}
   else{c.sequence++;this.effect('bell',actor?.x||0,actor?.z||-28);if(c.sequence===3)this.finishAct()}
  }
  if(a[0]==='chapter-rescue')this.finishAct();
  if(a[0]==='chapter-defend'){c.started=true;c.waveAt=0}
  if(a[0]==='chapter-relay'){c.relays[a[2]]=8;if(c.relays.every(t=>t>0)){c.phase=1;this.notice('Relays locked! Reach the upper lens.')}}
  if(a[0]==='chapter-panel'){c.panels[a[2]]=true;this.effect('bell',actor?.x||0,actor?.z||-28);if(c.panels.every(Boolean))this.finishAct()}
 },
 solveTrial(){
  const c=this.campaign,t=c.trial;if(t.solved)return;
  t.solved=true;blocks.push(...c.shortcut);this.s.campaign.trials[c.chapter*3+c.act]=true;
  this.addStars(2);this.s.hp=Math.min(this.maxHP,this.s.hp+1);this.chargeWave(12);
  this.effect('win',t.x,t.z);this.notice('Skill trial mastered · raised shortcut opened · +2 stars for every hero');this.checkpoint()
 },
 finishAct(){const c=this.campaign;if(c.done)return;c.done=true;this.hazards=[];this.bullets=this.bullets.filter(b=>!b.evil);this.effect('win',this.lead.x,this.lead.z);this.notice('Challenge complete · find the glowing exit');this.checkpoint()},
 completeChapter(){
  const c=this.campaign,s=this.s.campaign;if(c.result)return;c.result=true;
  const id=c.chapter,first=!s.clears[id],time=s.time,crestCount=s.crests.slice(id*3,id*3+3).filter(Boolean).length;
  const earned=1|(crestCount===3?2:0)|(time<=c.data.par&&s.hurt===0?4:0),fresh=earned&~s.medals[id];
  s.medals[id]|=earned;s.clears[id]=true;if(c.remix)s.remixes[id]=true;
  s.best[id]=s.best[id]?Math.min(s.best[id],time):time;
  if(first){for(const a of this.s.armory){if(!a.owned.includes(c.data.weapon))a.owned.push(c.data.weapon);a.weapon=c.data.weapon;a.levels[a.weapon]=Math.max(2,a.levels[a.weapon])}}
  const count=[1,2,4].filter(bit=>fresh&bit).length;this.addStars(count*2+(first?2:0));
  c.resultData={first,time,earned,crestCount,newStars:count*2+(first?2:0),weapon:c.data.weapon};
  s.chapter=Math.min(9,id+1);s.act=0;s.remix=false;s.time=0;s.hurt=0;
  this.effect('chapter-clear',0,0);this.checkpoint()
 },
 chapterTick(dt){
  const c=this.campaign,s=this.s.campaign;if(c.result)return;
  c.elapsed+=dt;s.time+=dt;s.chapter=c.chapter;s.act=c.act;c.alarmCd=Math.max(0,c.alarmCd-dt);c.dodgeCd=Math.max(0,c.dodgeCd-dt);
  if(!c.trial.solved){
   const t=c.trial;
   if(t.kind===3&&this.party.some(p=>p.shellDash>0&&distance(p,t)<2.7))this.solveTrial();
   const matches=[['basic','spread','ray'],['lunar'],['nova','fuse'],['charge','thorn']][t.kind];
   for(const b of this.bullets)if(b.life>0&&!b.evil&&matches.includes(b.weapon)&&distance(b,t)<2.1&&Math.abs(b.y-2.8)<2.2){
    t.hits=(t.hits||0)+1;b.life=0;if(t.hits>=4){this.solveTrial();break}
   }
  }
  if(!c.check&&this.party.some(p=>p.z<-40&&p.ground&&p.y>0)){c.check=true;c.checkpoint=[0,-45];this.notice('Checkpoint reached');this.checkpoint()}
  for(const p of this.party)if(p.y<-5||Math.abs(p.x)>27||p.z>22||p.z<-91){
   s.hurt++;this.s.hp=Math.max(1,this.s.hp-1);Object.assign(p,{x:c.checkpoint[0]+(p.id?-2:0),z:c.checkpoint[1],y:surface(...c.checkpoint),vx:0,vz:0,vy:0,ground:true,guard:2});this.effect('pop',p.x,p.z);this.notice('Back to the checkpoint · jump, then hold Jump to glide')
  }
  const crest=c.chapter*3+c.act;
  if(!s.crests[crest]&&this.party.some(p=>distance(p,c.secret)<1.9&&Math.abs(p.y-c.secret.y)<1.2)){
   s.crests[crest]=true;this.addStars(1);this.effect('shell',c.secret.x,c.secret.z);this.notice('Hidden crest found · '+s.crests.slice(c.chapter*3,c.chapter*3+3).filter(Boolean).length+'/3');this.checkpoint()
  }
  for(const item of c.loot)for(const p of this.party){
   const x=item.x+(p.id?1.3:-1.3);
   if(!s.caches[item.cache][p.id]&&distance(p,{x,z:item.z})<1.6&&Math.abs(p.y-surface(x,item.z))<1.5){
    s.caches[item.cache][p.id]=true;const a=this.armory(p);if(!a.owned.includes(item.weapon))a.owned.push(item.weapon);a.weapon=item.weapon;
    this.effect('shell',x,item.z);this.notice('P'+(p.id+1)+' found '+modules.combat.labels[item.weapon]);this.checkpoint()
   }
  }
  if(c.done)return;
  if(c.remix&&c.type!=='boss'&&Math.floor(c.elapsed/8)!==Math.floor((c.elapsed-dt)/8))this.hazard('ring',0,-35,32,3.8);
  if(c.type==='reactor'&&!this.enemies.some(e=>e.campaignProp&&!e.supply&&e.hp>0))this.finishAct();
  if(c.type==='boss'&&!this.enemies.some(e=>e.campaignBoss&&e.hp>0))this.finishAct();
  if(['climb','platform'].includes(c.type)&&this.near({x:0,z:-72},5))this.finishAct();
  if(c.type==='run'){const [x,z]=c.rings[c.ring];if(this.party.some(p=>distance(p,{x,z})<3.1)){c.ring++;this.effect('bell',x,z);if(c.ring===5)this.finishAct()}}
  if(c.type==='escape'){
   if(this.party.some(p=>p.z<4))c.started=true;
   if(c.started)c.remaining-=dt;
   if(c.remaining<=0){this.loadChapterAct();this.notice('The tide caught up! Try the escape again.');return}
   if(Math.floor(c.elapsed/3)!==Math.floor((c.elapsed-dt)/3))for(const p of this.party)this.hazard('blast',p.x,p.z,2.6,1.5);
   if(this.party.every(p=>p.z<-68))this.finishAct()
  }
  if(c.type==='relay'){
   if(!c.phase)c.relays=c.relays.map(v=>Math.max(0,v-dt));
   if(c.phase&&this.party.some(p=>distance(p,{x:0,z:-70})<3&&p.y>=4.1)){c.hold+=dt;if(c.hold>=5)this.finishAct()}
  }
  if(['defend','gauntlet'].includes(c.type)&&c.started){
   c.hold+=dt;
   if(c.waves<3&&c.hold>=c.waveAt){
    c.waves++;c.waveAt=c.hold+8;
    for(let i=0;i<4;i++){const a=i*Math.PI/2+c.waves*.6;this.chapterEnemy(i%2?'jelly':'crab',Math.sin(a)*9,-30+Math.cos(a)*10,10+c.chapter*2,{defender:true})}
    this.notice('Wave '+c.waves+'/3 · protect the heart')
   }
   if(c.hold>=24&&!this.enemies.some(e=>e.hp>0&&!e.supply))this.finishAct();
   if(c.hull<=0){this.loadChapterAct();this.notice('The heart needs another try · use shields and area skills');return}
  }
  if(c.type==='escort'){
   if(this.near(c.escort,9)){c.escort.z-=dt*4.3;c.started=true}
   const wave=c.escort.z<-47?2:c.escort.z<-26?1:0;
   if(wave>c.waves){c.waves=wave;for(let i=0;i<3;i++)this.chapterEnemy(i?'jelly':'crab',(i-1)*7,c.escort.z-7,12+c.chapter,{boarder:true});this.notice('Ambush! Stay beside your friend')}
   if(c.escort.z<=-67)this.finishAct();
   if(c.hull<=0){this.loadChapterAct();this.notice('Your friend is safe. Retry the escort from here.');return}
  }
  if(c.type==='stealth'){
   for(const p of this.party)for(const l of c.lights){const dx=p.x-l.x,dz=p.z-l.z,d=Math.hypot(dx,dz),a=c.elapsed*.7+l.phase;
    if(d<14&&d>1&&p.y<3&&p.guard<=0&&Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-a),Math.cos(Math.atan2(dx,dz)-a)))<.43&&c.alarmCd===0){
     c.alarm++;s.hurt++;c.alarmCd=4;this.notice('Spotted! Clear the sentries or shield through the lights');for(let i=0;i<2;i++)this.chapterEnemy('crab',p.x+(i?3:-3),p.z-4,10+c.chapter)
    }
   }
  }
 },
 chapterHurt(e,n){
  if(e.hp<=0||!Number.isFinite(n)||n<=0)return;
  if(e.campaignBoss&&e.shield&&this.enemies.some(a=>a.shieldCore&&a.hp>0))return;
  if(!e.campaignProp){
   if(e.stagger>0)n*=1.35;
   else if(n>=4){e.balance=(e.balance||0)+Math.min(n,12);if(e.balance>=(e.campaignBoss?36:14)){e.balance=0;e.stagger=2.2;e.warn=0;this.effect('bell',e.x,e.z);this.notice('BREAK! Heavy hits stagger enemies · attack now')}}
  }
  e.shield=false;e.hp-=n;e.hit=.12;this.chargeWave(Math.min(2.4,n*.65));
  if(e.campaignBoss&&e.stage<2&&e.hp<=e.max*(2-e.stage)/3){
   e.hp=e.max*(2-e.stage)/3;e.stage++;e.cool=1;this.hazards=[];this.bullets=[];
   if(e.stage===1){e.shield=true;for(const x of [-7,7])this.chapterEnemy('bot',x,e.z+4,18+this.campaign.chapter*2,{shieldCore:true,campaignProp:true});this.notice('Armour phase · break both shield cores!')}
   else this.notice('Final phase · jump the rings and dodge the marked blasts');
  }
  if(e.hp>0)return;e.hp=0;this.effect('burst',e.x,e.z,e.kind);
  if(e.supply){this.s.hp=Math.min(this.maxHP,this.s.hp+1);this.chargeWave(5);this.effect('shell',e.x,e.z)}
  if(e.bonusWeapon){this.s.campaign.elites[e.cache]=true;this.campaign.loot.push({x:20,z:-47,weapon:e.bonusWeapon,cache:e.cache});this.notice('Elite defeated · collect your separate P1 and P2 weapon drops');this.checkpoint()}
  if(e.campaignBoss){this.hazards=[];this.bullets=[];for(const a of this.enemies)if(a!==e)a.hp=0;this.s.hp=this.maxHP}
 },
 chapterEnemyStep(e,dt){
  if(e.campaignProp){e.hit=Math.max(0,e.hit-dt);return}
  if(e.stagger>0){e.stagger=Math.max(0,e.stagger-dt);e.hit=Math.max(0,e.hit-dt);return}
  if(e.frozen>0){e.frozen=Math.max(0,e.frozen-dt);e.hit=Math.max(0,e.hit-dt);return}
  const c=this.campaign,p=this.nearest(e,this.party),d=distance(e,p);e.t+=dt;e.hit=Math.max(0,e.hit-dt);
  if(d>32){e.active=false;return}e.active=true;e.angle=Math.atan2(p.x-e.x,p.z-e.z);e.cool-=dt;
  if(e.campaignBoss){
   e.shield=this.enemies.some(a=>a.shieldCore&&a.hp>0);if(e.cool>0)return;
   e.seq++;e.cool=(e.stage===2?1.45:2.35)*(c.remix?.82:1);
   if(e.seq%3===0){
    const fan=['roc','manta'].includes(e.kind),count=fan?7+e.stage*2:8+e.stage*3;
    for(let j=0;j<count;j++)this.orb(e,fan?e.angle+(j-(count-1)/2)*.17:j*Math.PI*2/count+e.t*.1,fan?10:6.8+e.stage)
   }else if(e.seq%3===1){
    this.hazard('ring',e.x,e.z,25,2.5-e.stage*.2);
    if(e.kind==='titan')for(const x of [-7,7])this.hazard('blast',x,e.z+10,3.2,1.7);
    if(e.kind==='moth')this.hazard('ring',e.x,e.z+8,18,3.4);
    if(e.kind==='clamp')for(const x of [-8,8])for(let n=0;n<3;n++)this.hazard('blast',x,e.z+4+n*5,2.5,1.7)
   }else{
    for(const h of this.party)this.hazard('blast',h.x,h.z,e.kind==='bot'?4.1:3.2,1.6);
    if(e.kind==='plume')for(let j=0;j<6;j++)this.orb(e,e.angle+j*Math.PI/3,5.6);
    if(e.kind==='roc')for(const z of [-20,-29,-38])this.hazard('blast',0,z,2.8,1.8)
   }
   if(e.stage===2&&e.seq%4===0)for(let j=0;j<2;j++)this.chapterEnemy('jelly',j?8:-8,-36,10+c.chapter);
  }else{
   if(e.defender||e.boarder){
    const target=e.defender?{x:0,z:-30}:c.escort,dd=distance(e,target);
    if(dd>1.8){e.x+=(target.x-e.x)/dd*1.9*dt;e.z+=(target.z-e.z)/dd*1.9*dt}
    if(dd<2.8&&e.cool<=0){if(!this.zones.some(z=>z.kind==='dome'&&distance(z,target)<z.r))c.hull--;e.cool=2.1;this.effect('danger',target.x,target.z)}
   }else if(e.warn>0){
    e.warn-=dt;
    if(e.warn<=0){
     if(e.kind==='crab'){e.rush=.65;e.rushAngle=Math.atan2(e.aimX-e.x,e.aimZ-e.z)}
     else for(let j=-1;j<=1;j++)this.orb(e,Math.atan2(e.aimX-e.x,e.aimZ-e.z)+j*.16,e.kind==='urchin'?6:11);
     e.cool=e.kind==='crab'?2.8:3.3
    }
   }else if(e.rush>0){
    e.rush-=dt;const nx=e.x+Math.sin(e.rushAngle)*dt*13,nz=e.z+Math.cos(e.rushAngle)*dt*13;
    if(terrain(nx,nz)>.2){e.x=nx;e.z=nz}else e.rush=0;
    if(e.rush<=0)e.stagger=.9
   }else if(e.cool<=0){
    e.warn=e.kind==='crab'?.8:1.05;e.aimX=p.x;e.aimZ=p.z;
   }else if(e.kind!=='urchin'){
    const wanted=e.kind==='jelly'?10:4,dir=d>wanted?1:d<wanted-2?-1:0;
    if(d>.1){const nx=e.x+(p.x-e.x)/d*2.7*dt*dir,nz=e.z+(p.z-e.z)/d*2.7*dt*dir;if(terrain(nx,nz)>.2){e.x=nx;e.z=nz}}
   }
   if(d<1.6)this.wound(p)
  }
 }
};
Object.assign(Adventure.prototype,methods);
Adventure.prototype.objective=function(...a){return this.campaign?this.chapterObjective():base.objective.apply(this,a)};
Adventure.prototype.prompt=function(...a){return this.campaign?this.chapterPrompt(...a):base.prompt.apply(this,a)};
Adventure.prototype.use=function(...a){return this.campaign?this.chapterUse(...a):base.use.apply(this,a)};
Adventure.prototype.advanceWorld=function(dt){return this.campaign?this.chapterTick(dt):base.advanceWorld.call(this,dt)};
Adventure.prototype.hurt=function(e,n){return this.campaign?this.chapterHurt(e,n):base.hurt.call(this,e,n)};
Adventure.prototype.enemyStep=function(e,dt){return this.campaign?this.chapterEnemyStep(e,dt):base.enemyStep.call(this,e,dt)};
Adventure.prototype.wound=function(p){
 if(!this.campaign)return base.wound.call(this,p);
 if(this.immune>0||p.y-surface(p.x,p.z)>1.05)return;
 if(p.dash>0){
  if(!this.campaign.dodgeCd){this.campaign.dodgeCd=2;p.skillCd=Math.max(0,(p.skillCd||0)-3);this.chargeWave(7);for(const e of this.enemies)if(e.hp>0&&distance(e,p)<6)e.stagger=1.2;this.effect('bell',p.x,p.z);this.notice('Perfect dodge · skill cooldown -3s · nearby foes staggered')}
  return
 }
 if(p.guard>0)return;
 this.s.campaign.hurt++;this.s.hp--;this.heal=0;this.immune=1.45;this.effect('hit',p.x,p.z);
 if(this.s.hp<=0){this.loadChapterAct();this.notice('Retry from this act · your upgrades and crests are safe')}
};
Adventure.prototype.step=function(dt,inputs){
 if(this.campaign?.result)return;
 if(this.campaign){const b=blocks.find(b=>b[5]==='moving');if(b){const old=b[0],now=Math.sin((this.time+dt)*.85)*3;b[0]=now;for(const p of this.party)if(p.ground&&Math.abs(p.x-old)<3.8&&Math.abs(p.z-b[1])<3.8&&Math.abs(p.y-b[4])<.15)p.x+=now-old}}
 return base.step.call(this,dt,inputs)
};
const cast=Adventure.prototype.castSkill;
Adventure.prototype.castSkill=function(p){
 const ready=!(p.skillCd>0),c=this.campaign;cast.call(this,p);
 if(c&&ready&&p.skillCd>0&&!c.trial.solved&&c.trial.kind===p.kind&&p.kind!==3&&distance(p,c.trial)<6)this.solveTrial()
};
return {chapters,clean,layout,deactivate,terrain,get active(){return active}};
})();
