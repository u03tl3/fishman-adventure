modules.engine=(()=>{
const {wild}=modules.wild;
const expedition=modules.expeditions;
const {combat}=modules.combat;
const {outerPorts,outerIslands,highlands,finds,quests,mill}=modules.frontier;
// The Stolen Tide · simulation, world coordinates, and persistent story state.
// Y is height above the tide. North is -Z. Distances are in metres.
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)), PI=Math.PI, TAU=2*PI;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
const places=[
 {name:'Beacon Cay',x:0,z:43,r:19,dock:[0,23],person:'Kai',color:'#f59f4f'},
 {name:'Shark Family Reef',x:-65,z:9,r:19,dock:[-45,17],person:'Pip',color:'#ff6e9a'},
 {name:'Roxy’s City',x:66,z:5,r:22,dock:[45,16],person:'Roxy',color:'#f49650'},
 {name:'Sunken Library',x:-48,z:-56,r:17,dock:[-39,-38],person:'Humpty',color:'#9979ff'},
 {name:'Root Fortress',x:0,z:-95,r:23,dock:[0,-70],person:'Naughty',color:'#d3634a'},
 {name:'Whirlpool Run',x:57,z:-55,r:18,dock:[45,-36],person:'Time trial',color:'#39ddb7'},...outerPorts,...wild.ports
];
const islands=[
 [0,45,19,17,1.45,'home'],[-78,-6,10,9,1.3,'reef'],[-59,26,8,7,1.15,'reef'],[-85,23,6,5,1.2,'reef'],
 [66,5,22,21,1.6,'city'],[-48,-56,17,17,1.45,'library'],[0,-95,24,23,2,'fort'],
 [32,49,9,9,1.3,'cay'],[-34,54,10,9,1.7,'cay'],[32,-24,7,6,1.4,'cay'],[-23,-13,7,8,1,'cay'],[84,-58,7,13,1.2,'reef'],
 [-83,-71,10,11,1.4,'cay'],[71,58,14,10,1.3,'cay'],[41,-88,9,8,1.5,'cay'],[-40,-96,8,7,1.4,'reef'],[0,86,17,10,1.4,'cay'],...outerIslands,...wild.lands,...expedition.lands
];
const contour=(a,x)=>1+.051*Math.sin(a*3+x)+.042*Math.cos(a*5-x)+.026*Math.cos(a*9);
function slope(r,h){return h*clamp((1.03-r)*3.95,0,1)-Math.max(0,r-1.03)*6}
function terrain(x,z){
 if(modules.campaign?.active)return modules.campaign.terrain(x,z);
 let top=0;
 for(const [a,b,w,d,h] of islands){
  if(Math.abs(x-a)>1.2*w||Math.abs(z-b)>1.2*d)continue;
  const u=(x-a)/w,v=(z-b)/d;
  top=Math.max(top,slope(Math.hypot(u,v)/contour(Math.atan2(v,u),a),h))
 }
 return top;
}
// Solid platforms can be landed on from above or walked around.
const blocks=[
 [0,26,5,15,1.45,'pier'],[-9,40,5,5,7,'beacon'],[9,41,7,6,5,'hut'],[1,51,7,6,4,'hut'],
 [54,-4,5,6,7,'house'],[61,-8,6,5,9,'house'],[71,-8,6,6,11,'house'],[79,-3,5,7,8,'house'],[80,7,5,6,6,'house'],[59,17,6,4,5.1,'house'],[74,17,5,4,8,'house'],
 [51,10,3.8,4,2.9,'box'],[54.5,14,4,4,4.35,'box'],[63,19,3,3,3,'box'],
 [-37,53,4,4,2.9,'rock'],[-34,50,4,4,4.6,'rock'],[-30,50,4,4,6.35,'rock'],
 [33,50,4,4,2.65,'rock'],[36,50,3,4,4.35,'rock'],
 [-58,-63,3,3,5,'column'],[-38,-63,3,3,5,'column'],[-58,-49,3,3,4,'column'],[-38,-49,3,3,4,'column'],
 [0,-110,10,7,9,'tree'],[11,-103,4,4,7,'tower'],[-11,-103,4,4,7,'tower'],[-14,-87,4,4,5,'tower'],[14,-87,4,4,5,'tower'],...highlands,...wild.towers,...expedition.platforms
];
function surface(x,z,y=99){
 let f=terrain(x,z);
 for(const [a,b,w,d,h] of blocks)if(h<=y+.45&&Math.abs(x-a)<w*.5+.28&&Math.abs(z-b)<d*.5+.28)f=Math.max(f,h);
 return f;
}
const shells=[[0,19],[15,9],[-18,15],[-30,50],[-38,59],[36,50],[73,57],[3,86],[-82,-72],[-74,-6],[-86,23],[-57,26],[-48,-67],[59,17],[85,6],[31,-23],[83,-55],[39,-88],[-41,-95],[0,-58],[0,-13],...finds,...wild.treasures];
const rings=[[45,-39],[56,-43],[70,-50],[72,-64],[61,-72],[48,-68],[43,-55],[53,-50],[63,-59]];
const stones=[[-56,-57,'Sun','☀',0xffb620],[-48,-64,'Wave','≋',0x00caff],[-40,-57,'Moon','☾',0xbb77ff]];
const runes=[2,1,0];
const landmarks={cage:point(-57,10),mum:point(-78,10),bomb:point(69,4),speaker:point(-48,-50),root:point(0,-79),engine:point(0,-102),home:point(3,30)};
const names=['Fishman','Kai','Roxy','Humpty'];
const heroColors=['#45f8ff','#b3acff','#ffae5f','#ffe86e'];
const maxParty=2;
const teamRange=25;
const fresh=()=>({version:2,partner:1,hp:6,progress:[1,0,0,0,0,0,0,0,0,0],visited:[true,false,false,false,false,false,false,false,false,false],shells:[],defeated:[],tracked:1,pos:[0,27],best:0,choice:0,flags:{},pup:null});
const live=(x,z,hp)=>({x,z,hp,max:hp,hit:0,t:0});
class Adventure{
 constructor(count=2,save){
  const valid=save?.version===2&&[10,18].includes(save.progress?.length);
  this.s=valid?JSON.parse(JSON.stringify(save)):fresh();
  while(this.s.progress.length<18){this.s.progress.push(0);this.s.visited.push(false)}
  this.s.phases??=[0,0,0,0];
  this.time=0;this.effects=[];this.enemies=[];this.bullets=[];this.hazards=[];this.race=null;this.modal=null;
  this.party=[];this.team(count);this.teleport(...this.s.pos);
  this.s.hp=clamp(this.s.hp,1,this.maxHP);
  this.immune=valid?3:0;this.entered=-1;if(!valid)this.s.hp=this.maxHP;this.heal=0;this.pup=this.s.pup||{...landmarks.cage};
  this.seedEnemies();this.seedFrontier();this.initCombat();this.initWild();this.initVoyages();
  if(valid&&this.party[1]&&this.s.other){
   if(distance(point(...this.s.other),this.lead)<=teamRange){
    const b=this.party[1];[b.x,b.z]=this.s.other;b.y=surface(b.x,b.z)
   }else this.regroup(1)
  }
  if(!valid)this.talk('kai','Kai','Finn! The tide just ran out. The festival boats are stuck in the trees. Three crews called for help. Then I heard a song coming from the storm.',[
   ['fish','Fishman','We can rescue our friends in the bay, follow the Outer Sea’s song or ride a current into the Prism Sea. Four guardians stole the colours of the sky! Where to first?']
  ],'Choose a course');
 }
 floorAt(x,z){return surface(x,z)}
 get maxHP(){return 5+(this.s.progress[6]===3?2:0)+(this.s.progress[3]===3?1:0)+Math.floor(this.s.shells.length/7)+Math.min(2,this.party.length-1)}
 get clues(){return this.s.progress.slice(1,4).filter(n=>n===3).length}
 get won(){return this.s.choice>0}
 get lead(){return this.party[0]}
 get boss(){return this.enemies.find(e=>e.boss&&e.hp>0&&this.near(e,35))}
 get power(){return 1+Math.floor(this.s.shells.length/5)}
 team(n){
  n=clamp(n,1,maxParty);const a=this.party.length;
  this.party.length=Math.min(a,n);
  while(this.party.length<n){
   const id=this.party.length,x=(this.lead?.x||0)+[0,-2.8,2.8,4.7][id],z=(this.lead?.z||0)+(id===3?2.45:.4);
   this.party.push({id,kind:id?(this.s.partner||1):0,x,z,y:surface(x,z),vx:0,vz:0,vy:0,angle:0,dash:0,dashCd:0,fireCd:0,step:0,jump:0,ground:true})
  }
  if(a)this.s.hp=clamp(this.s.hp+n-a,1,this.maxHP)
 }
 teleport(x,z){
  const xy=[[0,0],[-2.65,.3],[2.65,.3],[4.7,2.45]];
  this.party.forEach((p,i)=>{
   p.x=x+xy[i][0];p.z=z+xy[i][1];p.y=surface(p.x,p.z);p.vx=p.vz=p.vy=p.dash=0;p.ground=true;p.angle=p.cruise=p.guard=p.haste=p.echo=p.shellDash=p.charge=0;p.gliding=p.lift=p.wasRolling=false
  });this.zones=[];this.immune=2;this.bullets=[];this.hazards=[];this.effect('focus',x,z)
 }
 // RB and automatic regroup share the same collision-aware landing rules.
 regroup(i){
  const p=this.party[i],anchor=this.party[1-i];
  if(!p||!anchor)return;
  const ground=surface(anchor.x,anchor.z,anchor.y);
  let best=Infinity,spot;
  for(const radius of [2.4,1.35]){
   for(let j=0;j<12;j++){
    const angle=j*TAU/12+(i?PI:0);
    const x=anchor.x+radius*Math.cos(angle),z=anchor.z+radius*Math.sin(angle);
    if(Math.abs(x)>300||Math.abs(z)>300)continue;
    const y=surface(x,z);
    if(y>ground+.45||blocks.some(([a,b,w,d,h,k])=>k!=='pier'&&h>y+.45&&Math.abs(x-a)<w*.5+.62&&Math.abs(z-b)<d*.5+.62))continue;
    const exposed=this.hazards.some(h=>h.kind==='blast'?Math.hypot(x-h.x,z-h.z)<h.r+.3:
     Math.abs(Math.hypot(x-h.x,z-h.z)-h.r*(1-h.life/h.max))<1.2)||
     this.enemies.some(e=>e.hp>0&&Math.hypot(x-e.x,z-e.z)<1.6*e.size+.65)||
     this.bullets.some(b=>b.evil&&Math.hypot(x-b.x,z-b.z)<1.65);
    const score=Math.abs(y-ground)+(exposed?20:0)+(2.4-radius)*.3;
    if(score<best){best=score;spot={x,y,z}}
   }
   if(!best)break;
  }
  this.effect('pop',p.x,p.z);
  Object.assign(p,spot||{x:anchor.x,y:ground,z:anchor.z},{vx:0,vy:0,vz:0,dash:0,ground:true,double:false,charge:0,shellDash:0,dashHits:null,guard:Math.max(p.guard||0,.85)});
  this.effect('pop',p.x,p.z)
 }
 saveData(){
  this.s.pos=[this.lead.x,this.lead.z];this.s.meter=this.meter??100;this.s.other=this.party[1]?[this.party[1].x,this.party[1].z]:null;
  this.s.pup=this.s.progress[1]===2?{...this.pup}:null;
  return JSON.parse(JSON.stringify(this.s))
 }
 near(obj,r){return this.party.some(p=>distance(p,obj)<r)}
 effect(type,x,z,extra){this.effects.push({type,x,z,extra})}
 notice(s){this.effect('toast',0,0,s)}
 checkpoint(){this.effect('save')}
 talk(face,name,msg,more=[],action='Continue'){this.modal={pages:[[face,name,msg],...more],at:0,action};this.checkpoint()}
 advance(){
  const m=this.modal;if(!m)return;
  if(++m.at<m.pages.length)return;
  this.modal=null;this.immune=2;
  if(m.action==='Choose a course')this.effect('map');
  if(m.action==='Decide the tide')this.effect('choice');
  if(m.action==='Back to the bay'){this.teleport(0,27);this.nextJob(4)}
  this.checkpoint()
 }
 spawn(id,kind,x,z,hp,zone=0,boss='',size=1){
  if(zone!==8&&this.s.defeated.includes(id))return;
  const e={...live(x,z,hp),id,kind,home:point(x,z),zone,boss,size,cool:1.6,seq:0,angle:0,stage:0,active:false};
  this.enemies.push(e);return e
 }
 seedEnemies(){
  const q=this.s.progress;
  if(q[1]<2){
   this.spawn('j1','jelly',-53,15,5,1);
   this.spawn('j2','jelly',-61,5,6,1);
   this.spawn('j3','jelly',-61,14,5,1)
  }
  if(q[1]!==3){
   this.spawn('j4','jelly',-70,7,7,1);
   this.spawn('j5','jelly',-70,15,7,1)
  }
  if(q[2]<2){
   this.spawn('bot','bot',66,5,42,2,'Clockwork Bomb Bot',1.8);
   this.spawn('c1','crab',59,3,6,2);
   this.spawn('c2','crab',70,11,6,2)
  }
  if(q[4]===1)this.battle();
  [[-31,-14],[24,4],[-28,-36],[31,41],[65,44],[-52,-23],[-23,-70],[26,-63],[11,71],[-59,64],[20,-19]].forEach(([x,z],i)=>this.spawn('wild'+i,i%2?'crab':'jelly',x,z,5));
 }
 battle(){
  const titan=this.spawn('titan','titan',0,-96,105,4,'Root Titan',2.45);
  if(!titan)return;
  const n=this.s.flags.phase||0;titan.stage=n;titan.hp=[105,70,35][n];
  if(n===1)this.growRoots()
 }
 growRoots(){for(let i=0;i<2;i++)this.spawn('vine'+i,'vine',i*16-8,-94,11,4,'',1.4)}
 track(i,manual=false){
  this.s.pin=manual?i:null;
  if(this.s.tracked!==i){this.s.tracked=i;this.checkpoint()}
 }
 travel(i){
  if((!this.s.visited[i]&&(i<10||i>=14))||this.race||this.boss||this.defence)return false;
  this.leaveVoyage();this.voyagePin=null;this.leaveTrial();this.s.waypoint=null;this.hunt=null;this.teleport(...places[i].dock);this.track(i,true);
  if(this.s.progress[1]===2)this.pup={...landmarks.cage};
  this.checkpoint();return true
 }
 objective(i=this.s.tracked){
  if(i===this.s.tracked&&this.voyageGoal())return this.voyageGoal();
  if(this.s.waypoint&&i===this.s.tracked)return {...this.s.waypoint,id:i,title:'Your pin',goal:'Sail to the blue diamond',champion:true};
  if(this.hunt){
   const c=combat.champions.find(c=>c.id===this.hunt);
   if(c){const alive=this.enemies.some(e=>e.id===c.id&&e.hp>0);return {...c,id:i,champion:true,title:c.name,goal:alive?'Defeat the champion · '+combat.labels[c.weapon]:'Collect both P1 and P2 weapon drops'}}
  }
  const q=this.s.progress,k=q[i],L=landmarks;
  const job=(target,goal,title=places[i].name)=>({...target,title,goal,id:i});
  if(i>=10)return this.wildGoal(i,job);
  if(i>=6)return this.outerObjective(i,job);
  if(i===0)return job(L.home,this.won?'Celebrate with Kai':'Use the red buoy to heal');
  if(i===5){
   const j=this.race?.index||0;
   return job(point(...rings[j]),this.race?'Swim through ring '+(j+1)+' of 9':k===3?'Race again to beat your best':'Start the ring race for a faster dash',this.race?this.race.time.toFixed(1)+' s left':'Whirlpool Run · Bonus')
  }
  if(i===4){
   if(this.won)return job(L.home,'Explore the bay or find the golden shells','Ocean Light Festival');
   if(this.clues<3)return job(L.root,'Help the reef, city and library first');
   if(k===0)return job(L.root,'Meet Naughty on the south beach');
   if(k===1){
    const vine=this.enemies.find(e=>e.kind==='vine'&&e.hp>0);
    const titan=this.enemies.find(e=>e.kind==='titan'&&e.hp>0);
    return job(vine||titan||L.engine,vine?'Break both glowing thorn roots':titan?.stage===2?'Jump the shockwaves and fire!':'Dodge the red circles and fire!');
   }
   return job(L.engine,'Choose how to return the tide')
  }
  if(k===3)return job(places[i],'Distress call answered');
  if(i===1){
   if(k===2){const wait=distance(this.party[this.s.pipLeader||0]||this.lead,this.pup)>10;return job(wait?this.pup:L.mum,wait?'Wait for Pip to catch up':'P'+((this.s.pipLeader||0)+1)+' · Lead Pip west to his mum')}
   const jellies=this.enemies.filter(e=>['j1','j2','j3'].includes(e.id)&&e.hp>0);
   if(k===0&&jellies.length)return job(this.near(L.cage,23)?jellies[0]:L.cage,'Drive off the jellyfish · '+(3-jellies.length)+'/3');
   return job(L.cage,'Open Pip’s cage')
  }
  if(i===2){
   const bot=this.enemies.find(e=>e.id==='bot'&&e.hp>0);
   return k<2?job(bot||L.bomb,'Help Roxy defeat the Bomb Bot'):job(L.bomb,'Send the puffer fish into the gears')
  }
  if(!this.s.flags.read)return job(L.speaker,'Read the tablet with Humpty');
  const st=stones[runes[k]];
  return job(point(st[0],st[1]),'Ring the bells · Moon, Wave, Sun ('+k+'/3)')
 }
 prompt(actor){
  const L=landmarks,q=this.s.progress;
  const expeditionPrompt=this.voyagePrompt(actor);if(expeditionPrompt)return expeditionPrompt;
  const w=this.wildPrompt(actor);if(w)return w;
  const reward=this.rewardPrompt();if(reward)return reward;
  if(this.near(L.home,3.8))return ['hint','Use rescue buoy'];
  if(q[1]===1&&this.near(L.cage,3.7))return ['cage','Free Pip'];
  if(q[2]===2&&this.near(L.bomb,3.9))return ['bomb','Release puffer fish'];
  if(q[3]<3){
   if(this.near(L.speaker,3.6))return ['read','Read the tablet'];
   if(this.s.flags.read){
    const who=actor?[actor]:this.party;
    for(const p of who)for(let i=0;i<3;i++)if(distance(p,point(...stones[i]))<3.55)return ['stone',stones[i][2]+' bell',i]
   }
  }
  if(!this.race&&this.near(point(...rings[0]),4))return ['race','Start ring race'];
  if(!this.won&&q[4]===0&&this.near(L.root,4.4))return ['root','Talk to Naughty'];
  if(!this.won&&q[4]===2&&this.near(L.engine,4.6))return ['end','Turn the tide'];
  return this.outerPrompt()||null
 }
 complete(i){
  this.s.progress[i]=3;this.s.hp=this.maxHP;
  if(i===1||i===3)for(const e of this.enemies)if(e.zone===i&&e.hp>0){e.hp=0;this.effect('burst',e.x,e.z,e.kind)}
  this.effect('win',this.lead.x,this.lead.z);
  this.checkpoint();this.nextJob(i);
 }
 nextJob(i=1){
  const first=i>=6?!this.s.progress[9]||this.s.progress[9]<3:this.won;
  if(this.finished){this.track(0);return}
  const n=(first?[6,7,8]:[1,2,3]).filter(i=>this.s.progress[i]<3).sort((a,b)=>distance(places[a],this.lead)-distance(places[b],this.lead))[0];
  this.track(n||(first?9:4))
 }
 use(actor){
  const act=this.prompt(actor);if(!act)return;
  const [id,,i]=act,q=this.s.progress;
  this.effect('pop',this.lead.x,this.lead.z);
  if(id.startsWith('voyage-')){this.voyageUse(id,i);return}
  if(id==='wild'||id==='crystal'){this.wildUse(id,i);return}
  if(id==='champion'){this.retryChampion(i);return}
  if(['ice','lava','mill','horn'].includes(id))this.outerUse(id);
  switch(id){
   case 'hint':
    this.s.hp=this.maxHP;
    this.talk('kai','Kai',this.finished?'The tree is safe and the sky ray is free! Find the remaining golden shells on your chart.':this.won?'Look at those lanterns! I’ve kept the hover pod charged. See if you can find all 74 golden shells. Follow the storm song to the Outer Sea.':'You’re all healed up! '+(this.clues===3?'Follow the three roots north. Naughty’s waiting at the fortress.':'We’ve traced '+this.clues+' of the three roots. Find the gold markers on your chart. You can jump onto the crates in the city to reach the roofs.'));break;
   case 'cage':
    q[1]=2;this.s.pipLeader=actor&&distance(actor,landmarks.cage)<3.7?actor.id:this.nearest(landmarks.cage,this.party).id;this.pup={...landmarks.cage};this.track(1);
    this.talk('fish','Fishman','Pip! Your mum’s just west of here. Stay close. I’ll pop any jellyfish that get in our way.');break;
   case 'bomb':
    this.complete(2);this.talk('roxy','Roxy','Ha! That spiky little puffer jammed the gears. The bomb is safe. Look at this root. It’s pumping seawater uphill to the fortress.',[['kai','Kai','Roxy’s fitted a fire nozzle to our blasters. Every bubble now hits harder.']]);break;
   case 'read':
    this.s.flags.read=true;this.track(3);this.talk('humpty','Humpty','The tablet says, “The Moon called the Wave. The Wave woke the Sun.” Ring the three bells in that order. One false note wakes the ink jellies!');break;
   case 'stone':
    if(i!==runes[q[3]]){
     q[3]=0;this.notice('The bells reset! Try Moon, Wave, Sun.');
     if(!this.enemies.some(e=>e.zone===3&&e.hp>0)){
      this.enemies=this.enemies.filter(e=>e.zone!==3);
      this.spawn('ink','jelly',-48,-57,5,3)
     }
    }else{
     q[3]++;this.effect('bell',stones[i][0],stones[i][1],q[3]);
     if(q[3]===3){
      this.complete(3);this.talk('humpty','Humpty','The hidden page! Barky built a pump to save his thirsty tree. The Thorn Crown made it drink the whole sea.',[['fish','Fishman','This pearl on the page is beating like a heart. One extra heart for the whole crew!']])
     }else this.notice(stones[i][2]+' bell lit! '+q[3]+' of 3')
    }break;
   case 'race':
    this.race={index:1,time:26};this.track(5);this.notice('Follow the gold rings. Dash through the current!');break;
   case 'root':
    if(this.clues<3){this.talk('','Naughty McTreeFace','My dad’s trapped in there! The Crown feeds on three giant roots. Cut them at the reef, the city and the library, then come back.');this.nextJob();break}
    q[4]=1;this.s.hp=this.maxHP;this.track(4);this.battle();
    this.talk('','Naughty McTreeFace','I stole Kai’s potion to save Dad once. This time I sent the calls. I need your help, Finn. The Crown has grown a Root Titan around him!',[['fish','Fishman','I’ll break the Titan. When its shield lights up, aim at the two glowing roots. Get your dad out as soon as the crown cracks.']]);break;
   case 'end':
    this.talk('','Barky McTreeFace','I just wanted one tree to live. My son saved me and now our bay is dry. One turn of this wheel will send the water back.',[['kai','Kai','We can open the floodgates now, or guide the water through the tree. Both will fill the bay. What do you think, Finn?']],'Decide the tide');break;
  }
  this.checkpoint()
 }
 finish(choice){
  if(this.s.progress[4]!==2)return;
  this.s.choice=choice;this.s.progress[4]=3;this.s.hp=this.maxHP;this.track(4);
  this.effect('win',0,-100);
  this.talk('fish','Ocean Light Festival',choice===1?'The gates swing wide. A wave lifts every boat out of the branches. Pip rides the first crest all the way to Beacon Cay. The tide is home!':'Water flows through the roots. A thousand golden flowers open, spilling streams into the bay. The boats float free and the tree is alive!',[
   ['kai',choice===1?'Ending · The great wave':'Ending · The flowering tree','Naughty and Barky light the first lantern together. You’ve saved the festival! '+(this.finished?'Both seas are safe.':'Follow the song into the Outer Sea.')+' You found '+this.s.shells.length+' of 74 golden shells.']
  ],'Back to the bay')
 }

 nearest(source,list){
  let near,range=Infinity;
  for(const item of list){const d=distance(item,source);if(d<range){near=item;range=d}}
  return near
 }
 move(p,input,dt){
  p.fireCd-=dt;p.dashCd-=dt;p.dash-=dt;
  const mag=Math.hypot(input.x,input.z),x=input.x/Math.max(1,mag),z=input.z/Math.max(1,mag);
  const swimming=p.y<.46,dir=mag>.08?Math.atan2(x,z):p.angle;
  if(input.jump&&(p.ground||this.s.progress[7]===3&&!p.double)){
   if(!p.ground)p.double=true;
   p.vy=p.kind===3?13.5:12.3;p.ground=false;this.effect('jump',p.x,p.z)}
  if(input.dash&&p.dashCd<=0){
   p.dash=.22;p.dashCd=this.s.progress[5]===3?.67:1.28;p.angle=dir;p.dx=Math.sin(dir);p.dz=Math.cos(dir);this.effect('dash',p.x,p.z)
  }
  const open=swimming&&!this.race&&!this.defence&&!this.enemies.some(e=>e.hp>0&&distance(e,p)<18);
  p.cruise=open&&mag>.75?Math.min(3,(p.cruise||0)+dt):0;
  p.gliding=!!(input.glide&&!p.ground&&p.vy<=0&&p.y>surface(p.x,p.z,p.y)+.5);
  if(p.gliding)p.vy=Math.max(p.vy,p.kind===3?-1.35:-2.15);
  if(!this.campaign&&wild.gusts.some(v=>distance(v,p)<2.35)&&p.y<14.8){
   if(!p.lift)this.effect('twin',p.x,p.z);p.vy=15;p.lift=true;p.ground=false;p.double=false
  }else p.lift=false;
  const speed=(p.gliding?14:swimming?10.7+Math.max(0,p.cruise-1)*4.7:8.7)*(p.kind===2?.94:1)*(p.haste>0?1.35:1);
  if(p.shellDash>0&&mag>.12){p.angle=dir;p.dx=Math.sin(dir);p.dz=Math.cos(dir)}
  const response=1-Math.exp(-dt*(p.ground?13:8));
  if(p.dash>0){p.vx=25*p.dx;p.vz=25*p.dz}
  else{
   p.vx+=(x*speed-p.vx)*response;p.vz+=(z*speed-p.vz)*response;
   if(mag>.08)p.angle+=Math.atan2(Math.sin(dir-p.angle),Math.cos(dir-p.angle))*(1-Math.exp(-dt*15))
  }
  if(!this.campaign&&distance(p,places[5])<19&&swimming){
   const f=this.race?.95:1.5;
   p.vx-=(p.z+55)*dt*f;p.vz+=(p.x-57)*dt*f;
  }
  p.step+=Math.hypot(p.vx,p.vz)*dt;
  const limit=300;
  if((Math.abs(p.x)>299.75||Math.abs(p.z)>299.75)&&(!this.edgeAt||this.edgeAt+6<this.time)){this.edgeAt=this.time;this.notice('Open ocean ahead. Turn back towards the islands.')}
  let xx=clamp(p.x+p.vx*dt,-limit,limit),zz=clamp(p.z+p.vz*dt,-limit,limit);
  for(const [a,b,w,d,h,kind] of blocks){
   if(h<=p.y+.45||kind==='pier')continue;
   const nearX=Math.abs(xx-a)<w*.5+.62,nearZ=Math.abs(zz-b)<d*.5+.62;
   if(nearX&&nearZ){
    if(Math.abs(p.x-a)>=w*.5+.62)xx=p.x;
    else if(Math.abs(p.z-b)>=d*.5+.62)zz=p.z;
    else if(Math.abs(xx-a)-w*.5>Math.abs(zz-b)-d*.5)xx=a+(Math.sign(xx-a)||1)*(w*.5+.63);
    else zz=b+(Math.sign(zz-b)||1)*(d*.5+.63)
   }
  }
  p.x=xx;p.z=zz;
  p.vy-=26*dt;p.y+=p.vy*dt;
  const floor=surface(xx,zz,p.y+.13);
  if(p.y<=floor+.012&&p.vy<=0){
   if(!p.ground&&p.vy<-6)this.effect('land',xx,zz);
   p.y=floor;p.vy=0;p.ground=true;p.double=false
  }else p.ground=false;
  this.combatFire(p,input,dt,mag);p.arm=Math.max(0,(p.arm||0)-dt);
 }
 hasVines(){return this.enemies.some(e=>e.kind==='vine'&&e.hp>0)}
 wound(p){
  if(this.immune>0||p.guard>0||p.dash>0||p.y-surface(p.x,p.z)>1.05)return;
  if(this.voyage)this.voyage.hurt++;
  this.s.hp--;this.heal=0;this.immune=1.45;this.effect('hit',p.x,p.z);
  if(this.s.hp<=0){
   this.race=null;this.leaveVoyage();this.leaveTrial();if(this.defence)this.endDefence(false);this.s.hp=this.maxHP;
   const i=this.s.tracked;
   this.teleport(...places[i].dock);
   if(this.s.progress[1]===2)this.pup={...landmarks.cage};
   this.talk('kai','Kai','My rescue buoy caught you! Your crew is healed and your progress is safe. Jump over shockwaves or dash through them to dodge.',[],'Try again')
  }
 }
 hurt(e,n){
  if(e.hp<=0)return;
  if(e.kind==='titan'&&e.stage===1&&this.hasVines()||this.armoured(e))return;
  e.hp-=n;e.hit=.12;if(e.boss&&e.zone>=10)this.wildPhase(e);this.chargeWave(Math.min(2.4,n*.65));
  if(e.kind==='manta'&&e.stage<2&&e.hp<=110-e.stage*55){
   e.hp=110-e.stage*55;e.stage++;this.s.flags.storm=e.stage;
   e.cool=.6;this.immune=1.5;this.hazards=[];this.bullets=[];this.notice(e.stage===1?'One plate down! Watch for lightning.':'Final plate! Jump the electric rings.');
   this.checkpoint()
  }
  if(e.kind==='titan'&&e.stage<2&&e.hp<=70-e.stage*35){
   e.hp=70-e.stage*35;e.stage++;this.s.flags.phase=e.stage;
   e.cool=1.1;this.bullets=[];this.hazards=[];this.immune=2;
   if(e.stage===1){this.growRoots();this.notice('Thorn shield! Break both glowing roots.')}
   else this.notice('The crown is cracking! Jump the waves.');
   this.checkpoint()
  }
  if(e.hp>0)return;
  e.hp=0;this.effect('burst',e.x,e.z,e.kind);this.championDrop(e);
  if(!e.voyageEnemy&&e.zone!==8&&!e.id.startsWith('ink')&&!e.id.startsWith('silk'))this.s.defeated.push(e.id);
  if(e.id==='ray'){this.s.progress[9]=2;this.notice('Return to the horn! The storm armour is gone.')}
  if(e.id==='bot')this.s.progress[2]=2;
  if(e.kind==='titan'){this.s.progress[4]=2;this.notice('Barky is free! Find the wheel by the great tree.')}
  if(e.boss){
   this.awardBoss(e);
   if(e.zone>=10)this.restoreColour(e);
   this.hazards=[];this.bullets=[];
   this.enemies.filter(k=>k!==e&&k.zone===e.zone&&k.hp>0).forEach(k=>this.hurt(k,1000))
  }
  if(e.kind==='vine'&&!this.hasVines())this.notice('Shield down! Fire at the Titan.');
  if(e.id[0]==='j'&&this.s.progress[1]===0&&['j1','j2','j3'].every(id=>this.s.defeated.includes(id))){
   this.s.progress[1]=1;this.notice('The cage is clear. Swim over to open it!')
  }
  if(e.zone!==8)this.s.hp=Math.min(this.maxHP,this.s.hp+1);this.checkpoint()
 }
 hazard(kind,x,z,r,life=1.25){this.hazards.push({kind,x,z,r,life,max:life,hit:false})}
 enemyStep(e,dt){
  if(e.voyageEnemy&&this.voyageEnemyStep(e,dt))return;
  if(e.frozen>0){e.frozen=Math.max(0,e.frozen-dt);e.hit=Math.max(0,e.hit-dt);return}
  const p=this.nearest(e,this.party),d=distance(e,p);e.hit-=dt;e.t+=dt;
  if(e.zone===8){
   if(!this.defence){e.hp=0;return}
   e.active=true;e.angle=Math.atan2(mill.x-e.x,mill.z-e.z);e.x+=Math.sin(e.angle)*e.speed*dt;e.z+=Math.cos(e.angle)*e.speed*dt;
   if(distance(e,mill)<1.9){this.defence.hp--;e.hp=0;this.effect('danger',e.x,e.z);this.notice('A sail tore! '+Math.max(0,this.defence.hp)+' left')}
   return
  }
  if(d>(e.zone>=10?37:e.boss?29:16)){e.active=false;e.cool=1.45;return}
  e.active=true;e.angle=Math.atan2(p.x-e.x,p.z-e.z);e.cool-=dt;
  if(e.zone>=10)return this.wildEnemy(e,p,dt);
  if(e.kind==='manta')return this.stormStep(e,dt);
  if(e.kind==='vine')return;
  if(!e.boss&&d>1.3){
   const sp=e.kind==='crab'?3.4:2.4,ang=e.angle+Math.sin(e.t*3)*.52;
   const x=e.x+Math.sin(ang)*sp*dt,z=e.z+Math.cos(ang)*sp*dt;
   if(distance({x,z},e.home)<(e.zone?9:15)){e.x=x;e.z=z}
  }
  if(!e.boss){
   for(const other of this.enemies){
    if(e===other||other.hp<=0||other.kind==='vine')continue;
    const dx=e.x-other.x,dz=e.z-other.z,dd=Math.hypot(dx,dz),rad=1.86*other.size;
    if(dd>0&&dd<rad){const f=(rad-dd)*Math.min(.5,dt*8)/dd;e.x+=f*dx;e.z+=f*dz}
   }
  }
  if(d<1.6*e.size&&e.kind!=='titan')this.wound(p);
  if(e.cool>0||this.modal)return;
  e.seq++;
  if(e.boss){
   const titan=e.kind==='titan';
   const cycle=e.seq%3;
   e.cool=titan?[2.1,2.4,1.65][e.stage]:2.65;
   if(cycle===1||e.stage===2)this.hazard('ring',e.x,e.z,titan?23:18,2.3);
   if(cycle===2||e.stage===1)for(const h of this.party)this.hazard('blast',h.x,h.z,3.8,1.55);
   if(cycle===0){
    const count=titan?12:8;
    for(let i=0;i<count;i++)this.orb(e,e.angle+i*TAU/count,6.8);
   }
  }else{
   if(e.kind==='urchin')for(let j=0;j<7;j++)this.orb(e,e.angle+j*TAU/7,6.3);
   else if(e.kind==='jelly')this.orb(e,e.angle,6);
   else this.hazard('blast',p.x,p.z,2.8);
   if(e.champion){this.hazard('ring',e.x,e.z,10,2.1);e.cool=2.2}else e.cool=3.1
  }
 }
 orb(e,a,v){
  this.bullets.push({x:e.x,z:e.z,y:surface(e.x,e.z)+1,dx:Math.sin(a)*v,dz:Math.cos(a)*v,color:0xff3367,age:0,life:3,evil:true})
 }
 fight(dt){
  for(const e of this.enemies)if(e.hp>0)this.enemyStep(e,dt);
  this.enemies=this.enemies.filter(e=>e.hp>0||e.kind!=='pod');
  for(const b of this.bullets){
   b.life-=dt;b.age+=dt;
   if(b.weapon==='petal'&&b.age>.6){
    const hero=this.party[b.seat],d=Math.max(.1,distance(b,hero));
    if(!b.returning){b.returning=true;b.hitIds=[]}
    b.dx=(hero.x-b.x)*34/d;b.dz=(hero.z-b.z)*34/d;
    b.y+=(hero.y+1-b.y)*dt*6;if(d<1)b.life=0
   }else if(b.target&&b.target.hp>0){
    const e=b.target,d=Math.max(.01,distance(e,b)),v=Math.hypot(b.dx,b.dz);
    if(b.seek){b.dx=(e.x-b.x)*v/d;b.dz=(e.z-b.z)*v/d}
    b.y+=(surface(e.x,e.z)+e.size-b.y)*clamp(dt*v/d,0,1)
   }
   b.x+=b.dx*dt;b.z+=b.dz*dt;
   if(b.evil)b.y=surface(b.x,b.z)+1;
   const items=b.evil?this.party:this.enemies;
   for(const e of items){
    if(e.hp<=0||b.hitIds?.includes(e.id)||distance(b,e)>(b.evil?1.2:(b.weapon==='gale'?2:1.16)*e.size))continue;
    if(!b.evil&&e.kind==='titan'&&this.hasVines())continue;
    b.hitIds?.push(e.id);
    if(!b.pierce||b.hitIds.length>=b.pierce)b.life=0;
    if(b.evil)this.wound(e);
    else{
     this.combatImpact(b,e)
    }
    break
   }
  }
  this.bullets=this.bullets.filter(b=>b.life>0);
  for(const h of this.hazards){
   h.life-=dt;const radial=h.kind==='ring';
   if(!radial&&h.life<=.3&&!h.hit){this.effect('danger',h.x,h.z);h.hit=true}
   for(const p of this.party){
    const d=distance(p,h);
    if(radial?Math.abs(d-h.r*(1-h.life/h.max))<.72:(h.hit&&d<h.r))this.wound(p)
   }
  }this.hazards=this.hazards.filter(h=>h.life>0)
 }
 advanceWorld(dt){
  const q=this.s.progress;let entering=-1;
  for(let i=0;i<places.length;i++){
   const k=places[i],here=Math.min(...this.party.map(p=>distance(p,k)));
   if(here<k.r+5&&!this.s.visited[i]){
    this.s.visited[i]=true;this.addStars(1);this.notice('AREA '+(i+1)+' · '+k.name+' discovered');this.checkpoint()
   }
   if(i>0&&i!==5&&here<k.r+3)entering=i
  }
  if(entering!==this.entered){this.entered=entering;if(entering>0&&(this.s.pin==null||this.s.pin===entering)&&!this.race&&!this.defence&&q[entering]<3&&(entering!==4||this.clues===3))this.track(entering)}
  this.frontierStep(dt);if(this.modal)return;
  this.wildStep(dt);if(this.modal)return;
  this.voyageStep(dt);if(this.modal)return;
  if(this.s.waypoint&&this.near(this.s.waypoint,4)){this.s.waypoint=null;this.s.pin=null;this.notice('You reached your pin');this.checkpoint()}
  if(q[1]===2){
   const p=this.party[this.s.pipLeader||0]||this.lead,d=distance(this.pup,p);
   if(d>2){const n=Math.min(d-2,dt*(d>8?15:9));this.pup.x+=(p.x-this.pup.x)*n/d;this.pup.z+=(p.z-this.pup.z)*n/d}
   if(distance(this.pup,landmarks.mum)<5.2&&distance(p,landmarks.mum)<6){
    this.complete(1);
    this.talk('fish','Fishman','Pip’s safe! What’s this tangled round his fin? A strip of Naughty’s sleeve. He tried to cut the root himself.',[['kai','Kai','Pip taught the crew his bubble fan. The Bubble Blaster now fires three shots!']])
   }
  }
  if(this.race){
   const run=this.race;run.time-=dt;
   const [x,z]=rings[run.index];
   if(this.near({x,z},3.45)){
    this.effect('bell',x,z,run.index);
    if(++run.index===rings.length){
     this.s.best=Math.min(this.s.best||100,26-run.time);this.race=null;this.complete(5);
     this.notice('Faster dash unlocked! Best time '+this.s.best.toFixed(1)+' s')
    }
   }else if(run.time<=0||distance(this.lead,places[5])>51){this.race=null;this.notice('Run ended. Return to the first ring to retry.');this.nextJob()}
  }
  shells.forEach(([x,z],i)=>{
   if(this.s.shells.includes(i))return;
   if(this.party.some(p=>distance(p,{x,z})<1.85&&Math.abs(p.y-surface(x,z))<1.45)){
    this.s.shells.push(i);this.addStars(1);this.s.hp=Math.min(this.maxHP,this.s.hp+1);
    this.effect('shell',x,z);
    if(this.s.shells.length%5===0)this.notice('Equipped weapons upgraded · Milestone '+this.power);
    if(this.s.shells.length%7===0){this.s.hp=this.maxHP;this.notice('Seven shells! One more heart.')}
    if(this.s.shells.length===shells.length)this.notice('All 74 shells! Treasure master!')
    this.checkpoint()
   }
  })
 }
 step(dt,inputs){
  if(this.modal||this.deciding)return;
  this.time+=dt;this.immune-=dt;this.heal+=dt;
  if(this.heal>=13&&!this.boss){this.s.hp=Math.min(this.maxHP,this.s.hp+1);this.heal=0}
  this.twin(dt,inputs);
  // Resolve separation only after both moves. Compare the distance each
  // hero gained along the line between them, including dashes and walls.
  const [a,b]=this.party,ax=a.x,az=a.z,bx=b?.x,bz=b?.z;
  for(const [i,p] of this.party.entries())this.move(p,inputs[i]||{x:0,z:0},dt);
  if(b&&distance(a,b)>teamRange){
   const dx=a.x-b.x,dz=a.z-b.z;
   const gainA=(a.x-ax)*dx+(a.z-az)*dz,gainB=(bx-b.x)*dx+(bz-b.z)*dz;
   const follower=gainB>gainA+1e-6?0:1;
   this.regroup(follower);
   if(this.time>=(this.nextRegroupNotice||0)){
    this.notice('P'+(follower+1)+' caught up with P'+(2-follower));
    this.nextRegroupNotice=this.time+10
   }
  }
  this.combatStep(dt);this.fight(dt);if(this.modal)return;
  this.advanceWorld(dt);
  for(let i=0;i<this.party.length&&!this.modal;i++)if(inputs[i]?.use)this.use(this.party[i]);
 }
}


Object.defineProperties(Adventure.prototype,Object.getOwnPropertyDescriptors(quests));
Object.assign(Adventure.prototype,combat.methods,wild.methods,expedition.methods);


return {Adventure,places,islands,blocks,terrain,slope,contour,clamp,surface,stones,rings,shells,landmarks,distance,TAU,heroColors,names}})();
