import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('v35-future-3d/game.html'),v16=read('v16-4p/index.html');
function engine(html){return [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function setupArea('));}
const src=engine(html),reference=engine(v16);
function fn(s,name){const start=s.indexOf('function '+name+'(');assert.ok(start>=0,name);let n=s.indexOf('{',start),depth=1,end=n+1;for(;depth;end++){if(s[end]==='{')depth++;if(s[end]==='}')depth--;}return s.slice(start,end);}
const noop=()=>{};
function make(source,current=true){
 const c={W:1000,scene:'playing',g:null,level:0,hardMode:false,night:false,t:0,cameraX:0,localCount:1,localTeam:[],coopAimOverride:null,keys:{},held:{},stick:{x:0,y:0},progress:{picked:{},weaponLevels:{basic:3},weaponsOwned:['basic','rapid'],activeWeapon:'rapid'},partyLoadouts:{},window:{FishmanHeroMotionV35:{reset:noop},setTimeout:noop},net:()=>({role:'local',connected:false}),nightmare:()=>c.night,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),sfx:noop,burst:noop,say:m=>c.message=m,resetStrikes:noop,createWeaponDrops:noop,startEnemyScenes:noop,saveExpedition:noop,resetStick:noop,hideScreen:noop,updateHeroSwitch:noop,switchEl:{style:{}},startChapterArena:(final,index)=>{c.bossIndex=index;c.g.challenge={index,final}},initRewards(){Object.assign(c.g,{stars:[],awards:[],skillCrystals:[]})}};
 vm.createContext(c);
 for(const prefix of ['const areaA=','const extraA=','const lastA=','const gates=','const RUN_SECTORS=']){let a=source.indexOf(prefix);vm.runInContext(source.slice(a,source.indexOf(';',a)+1),c);}
 let names=['item','hazard','itemType','worldGate','makeLongRun','setupArea','setupSub','near','gateReady'];
 if(current)names.push('zoneWidth','spaceFutureStage','setupAdventureMission','storyObjective','collectStoryItems','interactAdventureMission','interact','withCoopPlayer','localWith','saveRunCheckpoint','restoreRunCheckpoint','resumeExpedition','localPrepare');
 if(current)vm.runInContext(source.match(/const COOP_FIELDS=([^;]+);/)[0],c);
 vm.runInContext(names.map(n=>fn(source,n)).join('\n'),c);return c;
}
function fresh(){return {hero:'fish',x:116,y:425,hp:6,maxHp:6,lives:4,maxLives:5,items:[],hazards:[],stars:[],awards:[],skillCrystals:[],weaponLevels:{basic:3},weaponsOwned:['basic','rapid'],weapon:'rapid',upgrades:{fish:2},skillUpgrades:{fish:3},deadline:190,timer:85,proj:[],shots:[]};}
const core=make(src),old=make(reference,false),chapters=[0,1,2,3,5,6,7,8];let layouts=0,seatRuns=0;
for(const difficulty of ['classic','expert','nightmare'])for(const level of chapters)for(const wave of [0,1]){
 for(const c of [core,old]){c.level=level;c.hardMode=difficulty!=='classic';c.night=difficulty==='nightmare';c.g=fresh();(level===5?c.setupSub:c.setupArea)(wave);}
 assert.equal(core.g.runLength,old.g.runLength*1.5);assert.equal(core.g.total,old.g.total);
 assert.deepEqual(JSON.parse(JSON.stringify(core.g.items)).map(i=>({...i,x:i.x/1.5})),JSON.parse(JSON.stringify(old.g.items)),`v16 item positions and types: ${difficulty}/${level}/${wave}`);
 assert.equal(core.g.adventureMission,null);assert.equal(core.g.storyRules,'v16');
 for(let zone=0;zone<4;zone++)assert.ok(core.g.hazards.filter(h=>Math.floor(h.bx/1500)===zone).length<=(core.hardMode?2:1),'roaming enemy cap');
 assert.ok(core.g.hazards.length<=Math.max(old.g.hazards.length,4),'gentle guards in the lab/library; other chapters retain reduced enemy counts');
 if(core.hardMode)assert.equal(core.g.timer,old.g.timer*1.5,'more travel time for the longer run');
 layouts++;
 const initial=JSON.parse(JSON.stringify(core.g));
 for(let seat=1;seat<=4;seat++){
  core.g=structuredClone(initial);core.bossIndex=null;core.localCount=4;
  const actor=seat===1?core.g:{...fresh(),hero:core.g.hero};
  const act=f=>seat===1?f():core.localWith(actor,f);
  const move=(x,y)=>{actor.x=x;actor.y=y;};
  // An empty gate cannot advance, even with repeated B presses.
  const gate=core.worldGate();move(gate.x,gate.y);act(()=>core.interact());act(()=>core.interact());assert.equal(core.g.wave,wave);assert.equal(core.bossIndex,null);
  if(level===5&&wave===0){
   const pass=core.g.items.find(i=>i.type==='pass');move(pass.x,pass.y);act(()=>core.collectStoryItems());assert.equal(core.g.collect,0,'passes require captured Naughty');
   const prisoner=core.g.items.find(i=>i.type==='naughty');move(prisoner.x,prisoner.y);act(()=>core.interact());assert.equal(core.g.captured,true);assert.equal(core.g.collect,1);
  }
  for(const item of core.g.items){if(item.got)continue;move(item.x,item.y);act(()=>core.collectStoryItems());if(level===3){assert.equal(item.got,false,'bombs require B');act(()=>core.interact());}assert.equal(item.got,true);const count=core.g.collect;act(()=>core.collectStoryItems());if(level===3)act(()=>core.interact());assert.equal(core.g.collect,count,'one shared credit per item');}
  assert.equal(core.g.collect,core.g.total);assert.equal(core.gateReady(),true);
  // Teammate interactions must never run a transition while P1 fields are swapped.
  if(seat>1){move(gate.x,gate.y);act(()=>core.interact());assert.equal(core.g.wave,wave);assert.equal(core.bossIndex,null);}
  core.g.exitConfirmUntil=0;core.g.x=gate.x;core.g.y=gate.y;core.interact();assert.equal(core.g.wave,wave);assert.equal(core.bossIndex,null,'first P1 B confirms exit');core.interact();
  assert.equal(core.g.weapon,'rapid','B exits keep the equipped weapon');
  if(wave===0){assert.equal(core.g.wave,1);assert.equal(core.g.collect,0);assert.equal(core.g.adventureMission,null);assert.equal(core.g.x,level===5?167:116);}else assert.equal(core.bossIndex,level);
  seatRuns++;
 }
}
// Checkpoint retries preserve mission item state and restore full health.
core.level=3;core.hardMode=false;core.night=false;core.g=fresh();core.setupArea(0);const first=core.g.items[0];core.g.x=first.x;core.g.y=first.y;core.interact();core.g.x=1650;core.saveRunCheckpoint();assert.equal(core.g.checkpointState.collect,1);core.g.collect=9;core.g.hp=1;core.restoreRunCheckpoint();assert.equal(core.g.collect,1);assert.equal(core.g.items[0].got,true);assert.equal(core.g.hp,core.g.maxHp);
// Old six-zone puzzle saves migrate; already-restored saves keep exact progress.
core.RUN_KEY='save';core.start=()=>{core.g=fresh()};core.window.FishmanLocal={count:4};core.localCreate=()=>fresh();core.localWorld=null;core.localWave=0;core.localArena=false;
for(const legacy of [true,false]){
 core.level=5;core.g=fresh();core.setupSub(0);core.g.items[0].got=true;core.g.captured=true;core.g.collect=1;core.g.x=1130;core.g.y=300;
 const snapshot={version:1,level:5,difficulty:'classic',count:4,g:structuredClone(core.g),party:[null,...Array.from({length:3},()=>({...fresh(),x:5700,y:400,localLevel:5}))]};
 if(legacy){delete snapshot.g.storyRules;snapshot.g.adventureMission={nodes:[{}],progress:0};snapshot.g.items=[];snapshot.g.runLength=6000;}
 core.localStorage={getItem:()=>JSON.stringify(snapshot)};
 assert.equal(core.resumeExpedition(),true);assert.equal(core.g.storyRules,'v16');assert.equal(core.g.adventureMission,null);assert.equal(core.g.runLength,6000);assert.equal(core.localCount,4);assert.equal(core.g.weapon,'rapid');assert.equal(core.g.weaponLevels.basic,3);assert.equal(core.g.upgrades.fish,2);
 if(legacy){assert.equal(core.g.collect,0);assert.equal(core.g.captured,false);for(const p of core.localTeam.slice(1))assert.ok(p.x<400,'migrated team must start inside the current area');}else{assert.equal(core.g.collect,1);assert.equal(core.g.captured,true);assert.equal(core.g.x,1130);}
}
// Existing 4,000-unit checkpoints migrate once, retaining pickups and all party positions.
core.hardMode=false;core.g={...fresh(),runLength:4000,storyRules:'v16',x:1100,timer:60,maxTimer:90,items:[{x:1200,y:300,got:true,key:'kept',claimedBy:{p1:true}}],hazards:[{enemyId:1,x:300,bx:300,y:300,hunter:true},{enemyId:2,x:550,bx:550,y:300},{enemyId:3,x:800,bx:800,y:300}],weaponPickups:[{x:3790,y:400,type:'gold',got:false}],checkpointState:{x:1085,items:[{x:1200,y:300,got:true}],hazards:[],timer:60}};
core.g.enemyBlueprints=[core.g.hazards.map(h=>({...h})),[],[],[]];const party=[null,{x:1150,y:410}];
assert.equal(core.spaceFutureStage(party,true),true);assert.equal(core.g.runLength,6000);assert.equal(core.g.x,1650);assert.equal(party[1].x,1725);assert.equal(core.g.items[0].x,1800);assert.equal(core.g.items[0].got,true);assert.equal(core.g.items[0].claimedBy.p1,true);assert.equal(core.g.weaponPickups[0].x,5685);assert.equal(core.g.timer,90);assert.equal(core.g.checkpointState.x,1627.5);assert.equal(core.g.hazards.length,1);assert.ok(core.g.hazards.some(h=>h.hunter),'named tracker reward remains');
assert.equal(core.spaceFutureStage(party,true),false);assert.equal(core.g.x,1650,'migration is idempotent');
assert.ok(!fn(src,'tick').includes('setupSub(1)'),'walking near the dock must not bypass passes or B');
assert.ok(fn(src,'setupDungeonRoom').includes('FishmanAdventureV35.create'),'optional workshop dungeons retained');
console.log(`PASS: ${layouts} V16 mission sequences match the original across 50% longer zones; ${seatRuns} all-player mission completions and exits; submarine capture/pass/cell requirements; city B interactions; checkpoints and old-save migration.`);
// The ten picture cards launch playable mission scenes, never empty walking demos.
const missionScenes=make(src);missionScenes.musicStart=()=>{};missionScenes.clearAllInput=()=>{};missionScenes.localWorld=null;missionScenes.localWave=0;missionScenes.localArena=false;missionScenes.localCount=4;
missionScenes.window.FishmanPicturePaths={enabled:s=>!!s.g&&!s.g.challenge&&!s.g.arena&&!s.g.dungeon&&s.scene==='playing',spawn(p,slot,g){p.x=g.x+slot*100;p.y=350}};
missionScenes.localCreate=slot=>({...fresh(),hero:['fish','kai','roxy','humpty'][slot],localLevel:missionScenes.level});
missionScenes.partyActors=()=>[missionScenes.g,...missionScenes.localTeam.slice(1)];
missionScenes.start=()=>{missionScenes.g=fresh();if(missionScenes.level===4)missionScenes.g.arena={phase:0};else if(missionScenes.level===9)missionScenes.g.challenge={final:true};else (missionScenes.level===5?missionScenes.setupSub:missionScenes.setupArea)(0)};
vm.runInContext(['startPictureLevel','continuePicturePart','finishPicturePart'].map(n=>fn(src,n)).join('\n'),missionScenes);
let transitions=0;
for(let chapter=0;chapter<10;chapter++)for(let seat=0;seat<4;seat++){
 missionScenes.startPictureLevel(chapter);const m=missionScenes.g;
 assert.equal(m.pictureLevel??missionScenes.level,chapter,'each card uses its own scene');
 assert.ok(m.items.length>0&&m.total>0,'every scene has mission objectives');assert.ok(m.hazards.length>0,'every approach/level has enemies');assert.equal(m.runLength,6000);assert.equal(m.pictureWalk,undefined,'mission simulation cannot be bypassed');
 const gate=missionScenes.worldGate(),actor=missionScenes.partyActors()[seat];actor.x=gate.x;actor.y=gate.y;
 assert.equal(missionScenes.continuePicturePart(),false,'locked gate cannot skip unfinished mission');assert.equal(missionScenes.g,m);
 m.collect=m.total;if(chapter===5)m.captured=true;
 assert.equal(missionScenes.continuePicturePart(),true,'every local player can enter an open exit');
 assert.equal(missionScenes.g.weapon,'rapid','part transitions retain the weapon');
 if(chapter===4)assert.ok(missionScenes.g.arena,'Three Trials approach enters original boss');
 else if(chapter===9)assert.ok(missionScenes.g.challenge.final,'castle approach enters original gauntlet');
 else {
  assert.equal(missionScenes.g.wave,1,'part two mission starts');assert.equal(missionScenes.g.collect,0);assert.ok(missionScenes.g.items.length);assert.equal(missionScenes.g.checkpointIndex,0);
  missionScenes.g.collect=missionScenes.g.total;missionScenes.g.captured=true;const gate2=missionScenes.worldGate(),p=missionScenes.partyActors()[seat];p.x=gate2.x;p.y=gate2.y;
  assert.equal(missionScenes.continuePicturePart(),true);assert.equal(missionScenes.bossIndex,chapter);
 }
 transitions++;
}
console.log(`PASS ${transitions} picture-scene launches: all ten chapters have enemies, missions and checkpoints; every player can enter completed-part exits; both boss approaches enter the original fights.`);

// A death before the first boss-path checkpoint must retry that approach, not chapter 9.
vm.runInContext(fn(src,'command'),missionScenes);
for(const chapter of [4,9]){missionScenes.startPictureLevel(chapter);missionScenes.g.lives=2;missionScenes.g.checkpointState=null;missionScenes.command('retry');assert.equal(missionScenes.g.pictureLevel,chapter);assert.equal(missionScenes.g.pictureBossApproach,chapter);assert.ok(missionScenes.g.items.length&&missionScenes.g.hazards.length);}
console.log('PASS: early retries retain both boss approach scenes and their missions.');
