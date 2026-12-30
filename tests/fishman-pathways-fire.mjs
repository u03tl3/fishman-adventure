import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas');
const html=readFileSync(new URL('../v35-future-3d/game.html',import.meta.url),'utf8'),code=readFileSync(new URL('../v35-future-3d/future-pathways.js',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]),src=scripts.find(s=>s.includes('function weaponFire()'));
function fn(s,n){const i=s.indexOf('function '+n+'(');assert.ok(i>=0,n);let d=1,j=s.indexOf('{',i)+1;for(;d;j++){if(s[j]==='{')d++;else if(s[j]==='}')d--;}return s.slice(i,j);}
process.chdir(new URL('../v35-future-3d/',import.meta.url).pathname);
const world={Image,window:{FishmanHeroMotionV35:{step(p,dx,dy){p.x+=dx;p.y+=dy}}},document:{getElementById:()=>null}};vm.createContext(world);vm.runInContext(readFileSync(new URL('../v35-future-3d/pictured-worlds.js',import.meta.url),'utf8'),world);vm.runInContext(code,world);const routes=world.window.FishmanPathways;await world.window.FishmanPicturedWorlds.art.decode();
function state(level=0,wave=0,hard=0){const items=[],types={0:wave?'crystal':'flask',1:'seed',2:wave?'pearl':'shark',3:'bomb',5:wave?'battery':'pass',6:'relic',7:'pearl',8:'seed'};for(let zone=0;zone<4;zone++)for(const [x,y] of [[218,267],[429,453],[618,240],[778,447],...hard?[[307,496],[714,288]]:[],...hard===2?[[162,348],[860,373]]:[]])items.push({x:(x+zone*1000)*1.5,y,type:types[level]||'crystal'});const g={x:116,y:425,hero:'fish',hp:6,maxHp:6,lives:5,collect:0,total:items.length,runLength:6000,zoneWidth:1500,wave,items,stars:[{x:350,y:220}],skillCrystals:[],awards:[],weaponPickups:[{x:510,y:261,type:'rapid'}],hazards:[{x:550,y:355,type:'root'}],proj:[{x:400,y:425,vx:650,vy:0,r:14}],weaponFX:[]};if(level===4)g.arena={bossX:810,bossY:340};if(level===9)g.challenge={x:810,y:340,hp:300,maxHp:500,def:{name:'BOSS'}};return {g,level,scene:'playing',players:[g,...['kai','roxy','humpty'].map((hero,i)=>({x:170+i*35,y:425,hero,hp:6}))],gate:{x:5865,y:252},pickupVisible:()=>true,chapter:'FISHMAN — PATHWAY TEST',objective:'COLLECT THE INGREDIENTS',bossMax:500};}
let s=state(),calls=0;routes.attach({state:()=>s,player(c,p,q,z){c.fillStyle='#ffce9d';c.beginPath();c.arc(q.x,q.y-28*z,18*z,0,Math.PI*2);c.fill();},enemy(){},reward(c,it,kind,p){c.fillStyle='#83ffe4';c.fillRect(p.x-5,p.y-25,10,24);},boss(){}});
let checks=0;
for(let level=0;level<10;level++)for(let wave=0;wave<2;wave++)for(let hard=0;hard<3;hard++){
 s=state(level,wave,hard);const r=routes.ensure(s);
 if(!r.arena){assert.ok(r.segments.length>20);for(const item of [...s.g.items,...s.g.weaponPickups,s.gate]){assert.equal(routes.nearest(item,r).inside,true);checks++;}
 // Every branch terminates on the connected main spine.
 for(const seg of r.segments.filter(seg=>seg.width===164)){assert.ok(r.segments.filter(seg=>seg.width===245).some(main=>{const rr={arena:false,pads:[],segments:[main]};return routes.nearest(seg.a,rr).inside;}));}
 }
 const p=s.players[0];for(let i=0;i<80;i++){world.window.FishmanHeroMotionV35.step(p,8,-9);assert.ok(routes.nearest(p,r).inside);}
 const canvas=createCanvas(1000,620),ctx=canvas.getContext('2d');assert.equal(routes.render(ctx,.033),true);
 for(const point of [[116,425],[618,240],[1100,300]]){const a=routes.project(...point),b=routes.inverse(a.x,a.y);assert.ok(Math.hypot(point[0]-b.x,point[1]-b.y)<1e-8);}
 if([0,1,6,9].includes(level)&&wave===0&&hard===0)writeFileSync('/tmp/fishman-world-'+level+'.png',canvas.toBuffer('image/png'));
}
// Build the real Three.js floor and all four pictured-world themes without a GPU.
vm.runInContext(scripts.find(s=>s.includes('const e="160"')),world);const T=world.THREE;T.TextureLoader=class{load(){return new T.Texture();}};
const geometries={};const mesh=(parent,type,color,x=0,y=0,z=0,a=1,b=1,d=1,glow=false,alpha=1)=>{const geometry=geometries[type]||(geometries[type]=type==='sphere'?new T.SphereGeometry(1,12,8):type==='box'?new T.BoxGeometry(1,1,1):type==='cone'?new T.ConeGeometry(1,1,6):type==='crystal'?new T.OctahedronGeometry(1):type==='ring'?new T.TorusGeometry(1,.08,6,16):new T.CylinderGeometry(1,1,1,12));const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,opacity:alpha,transparent:alpha<1}));m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m);return m;};
for(const level of [0,1,6,9]){s=state(level);if(level===9)delete s.g.challenge;const group=new T.Group();routes.build3D(T,group,mesh,s,x=>x/32,y=>(y-350)/24);world.window.FishmanPicturedWorlds.build(T,group,mesh,s,x=>x/32,y=>(y-350)/24);assert.ok(group.children.length>150);group.traverse(o=>{if(o.isMesh){assert.ok(o.scale.toArray().every(Number.isFinite));const positions=o.geometry.getAttribute('position');for(const v of positions.array)assert.ok(Number.isFinite(v));}});const bounds=new T.Box3().setFromObject(group);assert.ok(bounds.max.x>180,'full 6,000-unit promenade');assert.ok(bounds.max.y>4,'dimensional scenery');}
assert.ok(!code.includes('drawImage'),'fallback routes are geometry, not a background image');
// A real pointerdown/up pair remains queued when it occurs between simulation frames.
const noop=()=>{},buttons={};const button={dataset:{key:'action'},classList:{add:noop,remove:noop},setPointerCapture:noop,addEventListener(k,f){buttons[k]=f}};
const c={g:{cool:.8},scene:'playing',net:()=>({role:'solo'}),aim:{},held:{},keys:{},window:{addEventListener:noop},touchButtonResets:[],document:{querySelectorAll:()=>[button]},attackCount:0,weaponFire(){c.attackCount++;c.g.attackQueued=false;c.g.cool=.8},interact:noop,useSpecialSkill:noop,cycleWeapon:noop};vm.createContext(c);vm.runInContext(fn(src,'attack'),c);
const begin=src.indexOf("document.querySelectorAll('.touch [data-key]')"),end=src.indexOf('// Optional test diagnostics',begin);vm.runInContext(src.slice(begin,src.indexOf('window.FishmanTouchInput',begin)),c);
const ev={preventDefault:noop,pointerId:1,clientX:20,clientY:20};buttons.pointerdown(ev);buttons.pointerup(ev);assert.equal(c.held.action,false);assert.equal(c.g.attackQueued,true);c.g.cool=0;if(c.g.attackQueued)c.attack();assert.equal(c.attackCount,1);assert.equal(c.g.attackQueued,false);
buttons.click({detail:0});assert.equal(c.g.attackQueued,true,'keyboard activation also queues fire');
// P2–P4 quick taps are buffered independently from the held-fire state.
for(let seat=2;seat<=4;seat++){
 const inputs={input:{}},handlers={};const local={document:{createElement:()=>({classList:{add:noop,remove:noop},setAttribute:noop,setPointerCapture:noop,addEventListener(k,f){handlers[k]=f}})},room:()=>inputs,buttonEnds:new Map(),window:{addEventListener:noop,FishmanMultiplayerBridge:{getScene:()=> 'playing'}},fireHeld:new Map()};vm.createContext(local);const localSrc=scripts.find(s=>s.includes('function makeButton(slot,key,label)'));vm.runInContext(fn(localSrc,'makeButton'),local);local.makeButton(seat,'attack','FIRE');handlers.pointerdown(ev);handlers.pointerup(ev);assert.equal(inputs.input.fire,false);assert.equal(inputs.input.fireQueued,true);
}
assert.match(src,/g\.attackQueued\|\|held\.action/);assert.match(src,/touch\.fireQueued/);assert.match(src,/oldX\+tx\*along-h\.x/);
console.log(`PASS: ${checks} mission/reward endpoints lie on connected walkable routes; 60 rendered levels and inverse aim mappings; collision steps; P1–P4 buffered taps and keyboard activation.`);
