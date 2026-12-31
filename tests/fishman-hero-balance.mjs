import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v35-future-3d/game.html',import.meta.url),'utf8');const src=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function weaponFire()'));
function fn(name){const start=src.indexOf('function '+name+'(');assert.ok(start>=0,name);let n=src.indexOf('{',start),depth=1,end=n+1;for(;depth;end++){if(src[end]==='{')depth++;if(src[end]==='}')depth--;}return src.slice(start,end);}
const c={g:null,scene:'playing',level:0,W:1000,aim:{manual:true},coopAimOverride:null,window:{Fishman3D:{walls:()=>[]}},net:()=>({role:'local'}),progress:{upgrades:{}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),aimVector:()=>({x:1,y:0}),weaponVisual(){},sfx(){},fireElectric(sp){c.electric=sp;}};vm.createContext(c);const fields=src.match(/const COOP_FIELDS=([^;]+);/)[0],profiles=src.match(/window.FishmanHeroAttacks=\{[\s\S]*?\n\};/)[0];vm.runInContext(profiles+'\n'+fields+'\n'+['heroUpgrade','freshWeaponState','ensureWeaponState','weaponTier','weaponFire','bounceShot','withCoopPlayer','localWith'].map(fn).join('\n'),c);
const heroes=['roxy','kai','fish','humpty','gozilla'],weapons=['basic','rapid','spread','charge','homing','electric'];
function player(hero,weapon='basic',wl=1,hl=1){return {hero,weapon,weaponLevels:Object.fromEntries(weapons.map(w=>[w,wl])),weaponsOwned:weapons,upgrades:{[hero]:hl},x:300,y:300,cool:0,inv:0,shield:0,sonarTime:0,basicShotCount:2,lastAim:{x:1,y:0},hazards:[],proj:[],shots:[],arena:{bossX:800,bossY:300}}}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);let count=0;
for(const stage of [0,4,9])for(const seat of [1,2,3,4])for(const weapon of weapons)for(const wl of [1,2,3,4,5])for(const hl of [1,5]){
 let baseline;
 for(const hero of heroes){c.level=stage;c.g=player(seat===1?hero:'fish',weapon,wl,hl);c.progress.upgrades={[hero]:hl};c.electric=null;const actor=seat===1?c.g:player(hero,weapon,wl,hl);if(seat===1)c.weaponFire();else c.localWith(actor,()=>c.weaponFire());const shots=stage===4?c.g.shots:c.g.proj;const damage=c.electric?.damage??shots.reduce((a,p)=>a+p.damage,0),dps=damage/actor.cool;if(baseline===undefined)baseline=dps;else close(dps,baseline);if(weapon==='basic'&&wl===1&&hl===1)close(dps,50);assert.ok(actor.cool>=.06);if(hero==='humpty')for(const p of shots)assert.equal(p.ricochet,6);if(hero==='roxy'&&weapon==='basic')assert.ok(shots[0].r<10);if(hero==='gozilla'&&weapon==='basic')assert.ok(shots[0].r>28);if(seat>1){assert.equal(c.g.hero,'fish');assert.equal(c.g.cool,0);}count++;}
}
const roles=c.window.FishmanHeroAttacks;
assert.ok(roles.roxy.interval<roles.fish.interval&&roles.fish.interval<roles.humpty.interval&&roles.humpty.interval<roles.kai.interval);
assert.ok(roles.roxy.damage<roles.fish.damage&&roles.fish.damage<roles.gozilla.damage&&roles.gozilla.damage<roles.humpty.damage&&roles.humpty.damage<roles.kai.damage);
for(const [x,y,vx,vy,oldx,oldy] of [[15,300,-100,0,40,300],[985,300,100,0,960,300],[300,140,0,-100,300,170],[300,570,0,100,300,540]]){const p={x,y,vx,vy,r:14,ricochet:6,bounces:0,hitIndices:[2]};c.bounceShot(p,20,980,145,565,oldx,oldy);assert.equal(p.bounces,1);assert.equal(p.ricochet,5);if(vx)assert.equal(Math.sign(p.vx),-Math.sign(vx));if(vy)assert.equal(Math.sign(p.vy),-Math.sign(vy));}
c.window.Fishman3D.walls=()=>[{x1:400,x2:450,y1:200,y2:400}];const p={x:390,y:300,vx:100,vy:0,r:14,ricochet:6,bounces:0};c.bounceShot(p,20,980,145,565,380,300);assert.equal(p.vx,-100);assert.equal(p.bounces,1);
assert.ok(!src.includes('Math.max(.15,power/19)'),'small shots must not receive a disproportionate damage floor');
console.log(`PASS: ${count} actual hero/weapon/upgrade/seat/stage attack cases have equal sustained direct damage; distinct speeds, damage, shot sizes; five wall reflections.`);

// Simulate held fire with real frame steps and long-path speed scaling.
const advance=vm.runInContext('(dt)=>{'+src.match(/g\.cool=g\.cool>0\?g\.cool-dt:0;/)[0]+'}',c);
c.level=0;c.progress.upgrades={};
for(const fps of [30,60,120])for(const hero of heroes){
 c.g=player(hero);c.g.runLength=5000;
 let total=0;
 for(let frame=0;frame<60*fps;frame++){
  advance(1/fps);
  if(c.g.cool>0)continue;
  c.weaponFire();
  const shot=c.g.proj.pop();
  total+=shot.damage;
  assert.ok(c.g.inv<roles[hero].interval&&c.g.shield<roles[hero].interval);
  if(hero==='roxy')assert.ok(shot.vx>1420);
  if(hero==='kai')assert.ok(shot.vx<1420);
 }
 assert.ok(Math.abs(total-3000)<=roles[hero].damage+1e-6,hero+' at '+fps+' fps: '+total);
}
console.log('PASS held fire over 60 seconds at 30, 60 and 120 fps, long-path speed differences and no continuous firing shield.');
