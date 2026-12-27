const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx=vm.createContext({console,Math});
for(const f of ['bootstrap','wild','combat','saves','frontier','expeditions','engine','campaign'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),ctx,{filename:f});
const {Adventure,surface,blocks}=vm.runInContext('modules.engine',ctx),campaign=vm.runInContext('modules.campaign',ctx),readSave=vm.runInContext('modules.saves.readSave',ctx);
let passed=0;function test(name,fn){fn();passed++;console.log('PASS',name)}
function game(i=0,act=0,remix=false){campaign.deactivate();const g=new Adventure(2);g.s.campaign=campaign.clean();g.s.campaign.clears.fill(true);g.s.campaign.clears[i]=remix;g.beginCampaign(i,act,remix);g.immune=999;return g}
function at(p,x,z,y=surface(x,z)){Object.assign(p,{x,z,y,vx:0,vz:0,vy:0,ground:true,guard:0,dash:0})}
function tick(g,seconds,inputs=[{x:0,z:0},{x:0,z:0}]){for(let n=0;n<Math.ceil(seconds*60);n++)g.step(1/60,inputs.map(a=>({...a})))}
function exit(g){g.party.forEach(p=>at(p,p.id?-2:0,-75));g.use(g.lead)}
function kill(g){for(const e of [...g.enemies])if(e.hp>0)g.hurt(e,10000)}
test('Ten chapters contain thirty acts and eleven distinct challenge types',()=>{assert.equal(campaign.chapters.length,10);assert.equal(campaign.chapters.flatMap(c=>c.acts).length,30);assert(new Set(campaign.chapters.flatMap(c=>c.acts)).size>=11);for(let i=0;i<10;i++)for(let a=0;a<3;a++){const g=game(i,a);assert(g.objective().goal);assert.equal(g.campaign.chapter,i);assert.equal(g.campaign.act,a);assert(g.enemies.length<=24);assert.equal(surface(0,10),1.2);assert(surface(26,-30)<0)}});
test('New campaign locks later chapters and keeps existing gear',()=>{campaign.deactivate();const g=new Adventure(2);g.s.armory[1].owned.push('electric');g.beginCampaign(9,0);assert.equal(g.campaign.chapter,0);assert(g.s.armory[1].owned.includes('electric'));assert(!g.modal)});
test('Sequence requires Moon Wave Sun; either player can activate consoles',()=>{const g=game();at(g.party[1],6,-27);g.use(g.party[1]);assert.equal(g.campaign.sequence,0);for(const [x,z] of [[-3,-40],[-7,-18],[6,-27]]){at(g.party[1],x,z);g.use(g.party[1])}assert(g.campaign.done);g.party.forEach(p=>at(p,0,-75));g.use(g.party[1]);assert.equal(g.campaign.act,1);assert.equal(g.s.campaign.act,1)});
test('Exits require the challenge and both heroes',()=>{const g=game();exit(g);assert.equal(g.campaign.act,0);g.finishAct();at(g.lead,0,-75);at(g.party[1],0,-60);g.use(g.lead);assert.equal(g.campaign.act,0);exit(g);assert.equal(g.campaign.act,1)});
test('Reactor and rescue cannot finish while a lock is alive',()=>{for(const [i,a] of [[0,1],[2,0]]){const g=game(i,a);g.chapterTick(.1);assert(!g.campaign.done);kill(g);g.chapterTick(.1);if(i===2){assert(!g.campaign.done);at(g.party[1],0,-33);g.use(g.party[1])}assert(g.campaign.done)}});
test('Defence is idempotent and all three waves must be defeated',()=>{const g=game(1,0);at(g.lead,0,-30);for(let n=0;n<50;n++)g.use(g.lead);tick(g,.1);assert.equal(g.campaign.waves,1);assert.equal(g.enemies.filter(e=>!e.supply).length,4);for(let i=0;i<1600&&!g.campaign.done;i++){kill(g);g.step(1/60,[{x:0,z:0},{x:0,z:0}])}assert(g.campaign.done);assert.equal(g.campaign.waves,3)});
test('Escort waits for players, spawns two ambushes and responds to a shield',()=>{const g=game(2,1),c=g.campaign;tick(g,1);assert.equal(c.escort.z,-13);for(let i=0;i<800&&!c.done;i++){for(const p of g.party)at(p,p.id?-2:0,c.escort.z+2);kill(g);g.step(1/60,[{x:0,z:0},{x:0,z:0}])}assert(c.done);assert.equal(c.waves,2);const h=game(2,1),d=h.campaign;at(h.lead,0,-13);h.castSkill(h.lead);const e=h.chapterEnemy('crab',1,-13,10,{boarder:true});e.cool=0;h.chapterEnemyStep(e,.1);assert.equal(d.hull,7)});
test('Both relay inputs in the same frame are honoured and expire if late',()=>{const g=game(4,1);at(g.lead,-4,-17);at(g.party[1],4,-17);g.step(1/60,[{x:0,z:0,use:true},{x:0,z:0,use:true}]);assert.equal(g.campaign.phase,1);at(g.lead,0,-70,4.2);for(let i=0;i<310;i++)g.chapterTick(1/60);assert(g.campaign.done);const h=game(4,1);at(h.lead,-4,-17);h.use(h.lead);h.chapterTick(8.1);at(h.lead,4,-17);h.use(h.lead);assert.equal(h.campaign.phase,0)});
test('Stealth requires both panels, guards block alarms, sentries are bounded',()=>{const g=game(5,0),c=g.campaign,l=c.lights[0];c.elapsed=0;at(g.lead,l.x+Math.sin(l.phase)*5,l.z+Math.cos(l.phase)*5);g.lead.guard=4;g.chapterTick(.01);assert.equal(c.alarm,0);g.lead.guard=0;g.chapterTick(.01);assert.equal(c.alarm,1);for(let i=0;i<100;i++){c.alarmCd=0;c.elapsed=0;g.chapterTick(.001)}assert(g.enemies.filter(e=>e.hp>0).length<=24);for(const [x,z] of [[-7,-28],[7,-52]]){at(g.party[1],x,z);g.use(g.party[1])}assert(c.done)});
test('Current rings have to be crossed in order; escape timeout restarts only its act',()=>{const g=game(7,0);at(g.lead,0,-65);g.chapterTick(.1);assert.equal(g.campaign.ring,0);for(const [x,z] of g.campaign.rings){at(g.lead,x,z);g.chapterTick(.1)}assert(g.campaign.done);const h=game(7,1);h.campaign.started=true;h.campaign.remaining=.01;h.chapterTick(.1);assert.equal(h.campaign.act,1);assert.equal(h.campaign.remaining,45)});
test('All bosses have gated phases, breakable shields, and a finishable encounter',()=>{for(let i=0;i<10;i++){const g=game(i,2),e=g.enemies.find(e=>e.campaignBoss);g.hurt(e,1e5);assert.equal(e.stage,1);assert(e.shield);const hp=e.hp;g.hurt(e,1e5);assert.equal(e.hp,hp);for(const a of g.enemies.filter(a=>a.shieldCore))g.hurt(a,1e5);g.hurt(e,1e5);assert.equal(e.stage,2);g.hurt(e,1e5);g.chapterTick(.01);assert(g.campaign.done);exit(g);assert(g.campaign.result);assert(g.s.campaign.clears[i]);assert(g.s.armory.every(a=>a.owned.includes(campaign.chapters[i].weapon)))}});
test('Boss archetypes produce different attack signatures',()=>{const patterns=new Set();for(const i of [0,1,2,4,5,6,8]){const g=game(i,2),e=g.enemies[0];at(g.lead,0,-30);e.cool=0;for(let j=0;j<3;j++){e.cool=0;g.chapterEnemyStep(e,.01)}patterns.add(g.hazards.length+':'+g.bullets.length)}assert(patterns.size>=4)});
test('Crests, medals and first-clear rewards cannot be farmed by retrying',()=>{const g=game(),c=g.campaign;at(g.party[1],20,-43,5.1);g.chapterTick(.01);const stars=g.s.mastery[0].stars;g.loadChapterAct();at(g.party[1],20,-43,5.1);g.chapterTick(.01);assert.equal(g.s.mastery[0].stars,stars);g.beginCampaign(0,2);g.campaign.done=true;exit(g);const earned=g.s.mastery[0].stars;g.beginCampaign(0,2);g.campaign.done=true;exit(g);assert.equal(g.s.mastery[0].stars,earned)});
test('Death and falls keep equipment and crests and use a safe checkpoint',()=>{const g=game(1,1);g.s.campaign.crests[4]=true;g.s.armory[0].levels.basic=4;g.campaign.checkpoint=[0,-45];at(g.lead,27,-45,-6);g.chapterTick(.01);assert.equal(g.lead.z,-45);assert.equal(g.lead.y,1.2);g.immune=0;g.lead.guard=0;g.s.hp=1;g.wound(g.lead);assert.equal(g.campaign.act,1);assert(g.s.campaign.crests[4]);assert.equal(g.s.armory[0].levels.basic,4);assert(g.s.hp>0)});
test('Moving platform carries both players equally without frame-order dependence',()=>{const g=game(4,0),b=blocks.find(b=>b[5]==='moving');g.party.forEach((p,i)=>at(p,i?1:-1,b[1],b[4]));const before=g.party.map(p=>p.x);g.step(.05,[{x:0,z:0},{x:0,z:0}]);assert(Math.abs((g.party[0].x-before[0])-(g.party[1].x-before[1]))<1e-8)});
test('Campaign backups retain chapter checkpoints and bound malformed progress',()=>{const g=game(6,1);g.s.campaign.crests[19]=true;g.s.campaign.time=22;const s=readSave(g.saveData());campaign.deactivate();const h=new Adventure(2,s);h.beginCampaign();assert.equal(h.campaign.chapter,6);assert.equal(h.campaign.act,1);assert(h.s.campaign.crests[19]);assert.equal(h.s.campaign.time,22);const a=campaign.clean({chapter:999,act:-2,best:[Infinity],medals:[999],crests:[1,true],time:NaN});assert.equal(a.chapter,9);assert.equal(a.act,0);assert.equal(a.best[0],0);assert.equal(a.medals[0],7);assert.equal(a.crests[0],false)});
test('Remix raises enemy health and adds timed pulse hazards',()=>{const a=game(0,1),hp=a.enemies[0].hp,b=game(0,1,true);assert(b.enemies[0].hp>hp);b.chapterTick(8.1);assert(b.hazards.some(h=>h.kind==='ring'))});
test('Ordinary movement and single jumps cross the chapter platform route',()=>{
 const g=game(1,1);g.enemies=[];at(g.lead,-6,-21);at(g.party[1],-8,-21);
 function leap(x,z){let landed=false;for(let frame=0;frame<180;frame++){const p=g.lead,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),speed=d<.2?0:Math.min(1,d/1.5);g.move(p,{x:dx/Math.max(.01,d)*speed,z:dz/Math.max(.01,d)*speed,jump:frame===0,glide:false},1/60);if(frame>15&&p.ground&&Math.hypot(x-p.x,z-p.z)<.55){landed=true;break}}assert(landed,'unreachable '+x+','+z+' at '+JSON.stringify(g.lead));}
 leap(-6,-25);assert(g.lead.y>=2.4);leap(-4,-30);assert(g.lead.y>=3.8);leap(1,-35);assert(g.lead.y>=3.2);leap(0,-42);assert.equal(g.lead.y,1.2);
});
test('Elite caches give separate P1/P2 drops and preserve an uncollected reward after reload',()=>{
 const g=game(1,1),e=g.enemies.find(e=>e.bonusWeapon);g.hurt(e,10000);at(g.lead,18.7,-47);at(g.party[1],0,-45);g.chapterTick(.01);assert(g.armory(g.lead).owned.includes('charge'));assert(!g.armory(g.party[1]).owned.includes('charge'));const data=readSave(g.saveData());campaign.deactivate();const h=new Adventure(2,data);h.beginCampaign();assert(!h.enemies.some(e=>e.bonusWeapon));at(h.party[1],21.3,-47);h.chapterTick(.01);assert(h.armory(h.party[1]).owned.includes('charge'));assert(h.s.campaign.caches[0].every(Boolean));
});
test('Stages use distinct finite layouts and skill chambers without unlocking later chapters',()=>{
 const layouts=new Set();for(let i=0;i<10;i++)for(let a=0;a<3;a++){const g=game(i,a);layouts.add(JSON.stringify([g.campaign.floors,g.campaign.solid]));assert.equal(surface(-19,-16),1.2);assert.equal(g.campaign.trial.solved,false)}assert(layouts.size>=12);
});
test('All four hero skills solve their matching trial, with a physical Shell Dash impact',()=>{
 for(let k=0;k<4;k++){const g=game(k,0),t=g.campaign.trial;g.setPartner(k||1);const p=k?g.party[1]:g.lead;at(p,t.x,t.z);p.skillCd=0;g.castSkill(p);if(k===3){assert(!t.solved);g.chapterTick(.01)}assert(t.solved);assert.equal(surface(-19,-30),2.4);assert(g.s.campaign.trials[k*3])}
});
test('Wrong skills and a skill on cooldown cannot solve trials',()=>{
 const g=game(0,0),t=g.campaign.trial;at(g.party[1],t.x,t.z);g.castSkill(g.party[1]);assert(!t.solved);at(g.lead,t.x,t.z);g.lead.skillCd=4;g.castSkill(g.lead);assert(!t.solved);
});
test('Trial rewards, raised shortcuts, and old saves survive reload without farming',()=>{
 const g=game();at(g.lead,-19,-16);g.castSkill(g.lead);const stars=g.s.mastery[0].stars,s=readSave(g.saveData());campaign.deactivate();const h=new Adventure(2,s);h.beginCampaign();assert(h.campaign.trial.solved);assert.equal(surface(-19,-30),2.4);h.solveTrial();assert.equal(h.s.mastery[0].stars,stars);assert.equal(campaign.clean({}).trials.length,30)
});
test('Alternative weapon hits solve a skill trial exactly once',()=>{
 const g=game(2,0),t=g.campaign.trial;for(let i=0;i<4;i++){g.bullets.push({weapon:'fuse',x:t.x,z:t.z,y:2.8,life:1});g.chapterTick(.01)}assert(t.solved);const stars=g.s.mastery[0].stars;g.chapterTick(.1);assert.equal(g.s.mastery[0].stars,stars)
});
test('Supply crates heal without becoming mandatory objective locks',()=>{
 const g=game(0,1);const box=g.enemies.find(e=>e.supply);g.s.hp=3;g.hurt(box,100);assert.equal(g.s.hp,4);for(const e of g.enemies.filter(e=>e.campaignProp&&!e.supply))g.hurt(e,1000);g.chapterTick(.01);assert(g.campaign.done);assert(g.enemies.some(e=>e.supply&&e.hp>0))
});
test('Chargers and snipers telegraph before attacking and cancel windups on stagger',()=>{
 for(const kind of ['crab','jelly']){const g=game(),e=g.chapterEnemy(kind,0,-12,100);at(g.lead,0,-6);e.cool=0;g.chapterEnemyStep(e,.01);assert(e.warn>0);assert(!e.rush);assert.equal(g.bullets.length,0);g.chapterEnemyStep(e,1.1);assert(kind==='crab'?e.rush>0:g.bullets.length===3);g.hurt(e,8);g.hurt(e,8);assert(e.stagger>0);const x=e.x,z=e.z;g.chapterEnemyStep(e,.1);assert.equal(e.x,x);assert.equal(e.z,z)}
});
test('A perfect dash rewards skill recovery once, while guarding alone does not',()=>{
 const g=game();g.immune=0;g.lead.skillCd=9;g.lead.guard=2;g.wound(g.lead);assert.equal(g.lead.skillCd,9);g.lead.dash=.2;g.wound(g.lead);assert.equal(g.lead.skillCd,6);g.wound(g.lead);assert.equal(g.lead.skillCd,6);assert.equal(g.s.hp,g.maxHP)
});
test('Every supply crate sits on real stage ground',()=>{
 for(let i=0;i<10;i++)for(let a=0;a<3;a++){const g=game(i,a);for(const e of g.enemies.filter(e=>e.supply))assert(surface(e.x,e.z)>=1.2,i+':'+a)}
});
test('The shifted platform routes remain reachable with ordinary single jumps',()=>{
 for(let i=0;i<10;i++)for(let a=0;a<2;a++){
  const g=game(i,a);if(!['climb','relay','escape'].includes(g.campaign.type))continue;
  g.enemies=[];const steps=blocks.filter(b=>b[5]==='step').slice(0,3);at(g.lead,steps[0][0],-21);
  for(const target of [...steps.map(b=>[b[0],b[1]]),[0,-42]]){let landed=false;for(let frame=0;frame<180;frame++){const p=g.lead,dx=target[0]-p.x,dz=target[1]-p.z,d=Math.hypot(dx,dz),speed=d<.2?0:Math.min(1,d/1.5);g.move(p,{x:dx/Math.max(.01,d)*speed,z:dz/Math.max(.01,d)*speed,jump:frame===0,glide:false},1/60);if(frame>15&&p.ground&&d<.55){landed=true;break}}assert(landed,'chapter '+i+' act '+a+' target '+target)}
 }
});
console.log(`\n${passed} chapter gameplay tests passed`);
