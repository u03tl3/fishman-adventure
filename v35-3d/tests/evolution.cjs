const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({console,Math});
for(const f of ['bootstrap','wild','combat','saves','frontier','expeditions','engine'])vm.runInContext(fs.readFileSync(path.join(root,'src',f+'.js'),'utf8'),ctx,{filename:f});
const {Adventure,surface,places,islands}=vm.runInContext('modules.engine',ctx),{combat}=vm.runInContext('modules.combat',ctx),{readSave}=vm.runInContext('modules.saves',ctx),ex=vm.runInContext('modules.expeditions',ctx);
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS',name)}
function game(){const g=new Adventure(2);g.modal=null;g.enemies=[];g.effects=[];g.immune=999;return g}
function at(g,x,z){g.teleport(x,z);g.modal=null}
function foe(g,x,z,hp=100){return g.spawn('target-'+g.enemies.length,'crab',x,z,hp)}
function begin(g,i){at(g,ex.routes[i].x,ex.routes[i].z);g.use(g.lead);g.modal=null;assert.equal(g.voyage.i,i)}
test('Expanded world keeps 18 story areas and adds three accessible adventures',()=>{const g=game();assert.equal(places.length,18);assert.equal(islands.length,68);for(let i=0;i<18;i++)assert(g.objective(i).goal);assert.equal(combat.weapons.length,13);for(const r of ex.routes)assert(surface(r.x,r.z)>=0)});
test('All expedition boards can start with the full original enemy population',()=>{
 for(let i=0;i<3;i++){const g=new Adventure(2);g.modal=null;begin(g,i);assert(g.voyage);assert.equal(g.voyage.i,i)}
});
test('Plotting a different expedition cleanly leaves the active run',()=>{const g=game();begin(g,0);assert(g.enemies.some(e=>e.voyageProp));g.plotVoyage(2);assert.equal(g.voyage,null);assert.equal(g.voyagePin,2);assert(!g.enemies.some(e=>e.voyageEnemy))});
test('Every relic produces finite, distinct projectiles',()=>{for(const w of combat.weapons){const g=game();at(g,0,-28);foe(g,2,-28);g.fireWeapon(g.lead,w,5,0,1.3);assert(g.bullets.length||g.zones.length,w);for(const b of g.bullets)assert([b.dx,b.dz,b.damage,b.life].every(Number.isFinite),w)}});
test('All four heroes can buy five ranks and keep their chosen specialisation',()=>{const g=game();for(let i=0;i<4;i++){g.s.mastery[i].stars=30;for(let j=0;j<4;j++)assert(g.upgrade(i));g.s.mastery[i].path=1;assert(!g.upgrade(i))}const loaded=new Adventure(2,readSave(g.saveData()));assert(loaded.s.mastery.every(m=>m.level===5&&m.path===1));for(const kind of [1,2,3]){loaded.setPartner(kind);assert.equal(loaded.armory(loaded.party[1]).skill,5)}});
test('Guardian phase gates, armour and boss rewards survive save/load',()=>{const g=game();g.s.progress[12]=1;g.wakeGuardian(2);let e=g.enemies.find(e=>e.id==='clamp');assert(g.armoured(e));g.hurt(e,10000);assert.equal(e.stage,0);for(let phase=0;phase<3;phase++){for(const coil of [...g.enemies])if(coil.kind==='coil')g.hurt(coil,1000);g.hurt(e,10000)}assert.equal(e.hp,0);assert(g.s.armory.every(a=>a.owned.includes('nova')));assert.equal(g.s.progress[12],3);const loaded=new Adventure(2,readSave(g.saveData()));assert(!loaded.enemies.some(e=>e.id==='clamp'&&e.hp>0));assert(loaded.s.armory.every(a=>a.owned.includes('nova')))});
test('Convoy cannot skip its locks; escort and captain complete one persistent reward',()=>{
 const g=game();begin(g,0);g.voyageStep(.1);assert.equal(g.voyage.stage,0);for(const e of [...g.enemies])if(e.voyageProp)g.hurt(e,100);
 g.voyageStep(.1);assert.equal(g.voyage.stage,1);
 for(let n=0;n<1000&&g.voyage?.stage===1;n++){const v=g.voyage;for(const p of g.party){p.x=v.boat.x;p.z=v.boat.z}for(const e of g.enemies)if(!e.voyageProp)e.hp=0;g.voyageStep(.1)}
 assert.equal(g.voyage.stage,2);const captain=g.enemies.find(e=>e.voyageBoss);assert(captain);g.hurt(captain,1000);g.voyageStep(.1);assert.equal(g.voyage,null);assert.equal(g.s.voyages[0].medal,3);assert.equal(g.s.armory[0].levels.basic,2);
 assert(!g.s.defeated.some(id=>id.startsWith('voy-')));const saved=readSave(g.saveData());assert.equal(saved.voyages[0].medal,3);assert(saved.voyages[0].best>0)
});
test('Dome protects the rescue boat and distant players do not move it',()=>{const g=game();begin(g,0);g.enemies=[];g.voyage.stage=1;g.voyage.cool=100;const b=g.voyage.boat,x=b.x;g.party.forEach(p=>{p.x=60;p.z=27});g.voyageStep(.1);assert.equal(b.x,x);g.party.forEach(p=>Object.assign(p,b));g.castSkill(g.lead);const e=g.voyageEnemy('near','crab',b.x,b.z,50);g.voyageStep(.1);assert.equal(g.voyage.hull,6);g.zones=[];g.voyageStep(.1);assert.equal(g.voyage.hull,5)});
test('Stealth consoles, escape timer and bounded alarms work',()=>{const g=game();begin(g,1);const l=ex.lights[0];g.time=0;g.party.forEach(p=>{p.x=l.x;p.z=l.z+5;p.guard=0});for(let i=0;i<90;i++)g.voyageStep(.1);assert(g.voyage.alarms>=2);assert(g.enemies.filter(e=>e.voyageEnemy&&e.hp>0).length<=8);for(let k=0;k<2;k++){const [x,z]=ex.routes[1].points[k];g.lead.x=x;g.lead.z=z;g.use(g.lead)}assert.equal(g.voyage.stage,1);const [x,z]=ex.routes[1].points[2];g.lead.x=x;g.lead.z=z;g.voyageStep(.1);assert.equal(g.s.voyages[1].medal,1)});
test('Foundry requires overlapping relays, a real climb and lens charging',()=>{const g=game();begin(g,2);g.voyageUse('voyage-relay',0);g.voyageStep(6.1);g.voyageUse('voyage-relay',1);g.voyageStep(.1);assert.equal(g.voyage.stage,0);g.voyageUse('voyage-relay',0);g.voyageStep(.1);assert.equal(g.voyage.stage,1);const [x,z]=ex.routes[2].points[2];Object.assign(g.lead,{x,z,y:1});g.voyageStep(.1);assert.equal(g.voyage.stage,1);g.lead.y=surface(x,z);assert.equal(g.lead.y,7.3);for(let i=0;i<85&&g.voyage;i++)g.voyageStep(.1);assert.equal(g.voyage,null);assert.equal(g.s.voyages[2].medal,3)});
test('Both players can press Use in the same simulation frame',()=>{
 const g=game();begin(g,2);g.party.forEach((p,i)=>{const [x,z]=ex.routes[2].points[i];Object.assign(p,{x,z,y:surface(x,z)})});
 g.step(1/60,[{x:0,z:0,use:true},{x:0,z:0,use:true}]);assert(g.voyage.relays.every(v=>v>0));
 g.step(1/60,[{x:0,z:0},{x:0,z:0}]);assert.equal(g.voyage.stage,1)
});
test('Foundry platforms can be climbed with ordinary movement and single jumps',()=>{
 const g=game();at(g,-119,46);const goals=[[-119,41,3.8],[-115,36,5.6],[-109,33,7.3]];let n=0;
 for(let f=0;f<1200&&n<3;f++){
  const p=g.lead,[x,z,y]=goals[n],d=Math.hypot(x-p.x,z-p.z);
  if(d<1.6&&p.ground&&p.y>=y-.03){n++;continue}
  g.step(1/60,[{x:(x-p.x)/Math.max(1,d),z:(z-p.z)/Math.max(1,d),jump:p.ground&&d<5.4},{x:0,z:0}]);g.modal=null;
 }
 assert.equal(n,3)
});
test('Replaying a medal cannot duplicate stars or first-clear upgrades',()=>{const g=game();begin(g,2);g.voyage.elapsed=40;g.finishVoyage();const stars=g.s.mastery[0].stars,level=g.armory(g.lead).levels.basic;g.modal=null;begin(g,2);g.voyage.elapsed=35;g.finishVoyage();assert.equal(g.s.mastery[0].stars,stars);assert.equal(g.armory(g.lead).levels.basic,level);assert.equal(g.s.voyages[2].best,35)});
test('Storm Surge needs wet enemies and respects its reaction cooldown',()=>{const g=game();at(g,0,-28);const e=foe(g,2,-28);g.castSkill(g.lead);g.combatStep(.01);assert(e.wet>0);g.fireWeapon(g.lead,'electric',1,0,0);assert(g.s.reactions.includes('storm'));const hp=e.hp;g.reaction('storm',e,20);assert.equal(e.hp,hp)});
test('Icebreak damages a group; Gale Cutter ignites a persistent fire spiral',()=>{const g=game();at(g,0,-28);const e=foe(g,2,-28),other=foe(g,3,-28);e.frozen=3;g.combatImpact({weapon:'charge',damage:10,owner:0},e);assert(other.hp<100);assert(g.s.reactions.includes('shatter'));g.zones.push({kind:'ember',x:0,z:-28,r:4,life:2,max:2});g.fireWeapon(g.lead,'gale',1,0,0);g.combatStep(.01);assert(g.zones.some(z=>z.kind==='spiral'));assert(g.s.reactions.includes('spiral'));const saved=readSave(g.saveData());assert(saved.reactions.includes('spiral'))});
test('Malformed medal data is bounded and abandoned runs remove their enemies',()=>{const g=game();g.s.voyages=[{medal:99,best:-1,clears:10000}];const safe=readSave(g.saveData());assert.equal(safe.voyages[0].medal,0);assert.equal(safe.voyages[0].best,null);assert.equal(safe.voyages[0].clears,99);g.initVoyages();begin(g,0);g.leaveVoyage();assert(!g.enemies.some(e=>e.voyageEnemy));assert.equal(g.voyage,null)});
console.log(`${passed} evolution tests passed`);
