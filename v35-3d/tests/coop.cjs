const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({console,Math});
for(const f of ['three','bootstrap','wild','combat','saves','frontier','expeditions','engine','models','cast','detail','raster','scenery','isleart','prism','expedition-art','world','pads'])vm.runInContext(fs.readFileSync(path.join(root,'src',f+'.js'),'utf8'),ctx,{filename:f});
const {Adventure,places,surface,blocks,distance}=vm.runInContext('modules.engine',ctx),T=vm.runInContext('THREE',ctx),World=vm.runInContext('modules.world.World',ctx);
let passed=0,failed=0;
function test(name,fn){try{fn();passed++;console.log('PASS',name)}catch(e){failed++;console.error('FAIL',name,e.message)}}
function game(){const g=new Adventure(2);g.modal=null;g.effects=[];g.enemies=[];g.immune=999;return g}
function place(p,x,z){Object.assign(p,{x,z,y:surface(x,z),vx:0,vz:0,vy:0,ground:true,dash:0})}
function outsideSolids(p){return !blocks.some(([x,z,w,d,h,k])=>k!=='pier'&&h>p.y+.45&&Math.abs(p.x-x)<w/2+.62&&Math.abs(p.z-z)<d/2+.62)}
test('Volcano boundary always selects a real player',()=>{
 const g=game(),c=places[7];place(g.party[0],c.x-21.5,c.z);place(g.party[1],c.x-24,c.z);
 g.frontierStep(1/60);
 const h=g.hazards.find(h=>h.kind==='blast');assert(h);assert(Number.isFinite(h.x)&&Number.isFinite(h.z));assert.equal(h.x,g.party[0].x);
});
test('Both active heroes keep moving after reaching the separation limit',()=>{
 const g=game();g.teleport(0,-28);let lateMoving=0;
 for(let f=0;f<600;f++){
  const before=g.party.map(p=>({x:p.x,z:p.z}));
  g.step(1/60,[{x:1,z:0},{x:-1,z:0}]);
  assert(distance(...g.party)<=25.001,'heroes escaped the shared-camera range');
  if(f>480&&g.party.every((p,i)=>distance(p,before[i])>.015))lateMoving++;
 }
 assert(lateMoving>100,`only ${lateMoving} late frames allowed both heroes to move`);
 assert(g.time>9.9);
});
test('A moving P2 leads when P1 is blocked by a wall',()=>{
 const g=game();place(g.party[0],48.4,10);place(g.party[1],23.5,10);
 for(let f=0;f<30;f++){g.step(1/60,[{x:1,z:0},{x:-1,z:0}]);if(distance(...g.party)<4)break}
 assert(g.party[0].x<30,'P1 was not brought to P2');assert(g.party[1].x<23.5,'P2 lost forward movement');
});
test('RB reunites safely beside a building and keeps both inventories',()=>{
 const g=game();place(g.party[0],30,17);place(g.party[1],55.2,17);
 g.s.armory[0].owned.push('homing');g.s.armory[0].weapon='homing';g.s.armory[0].levels.homing=4;
 const inventory=JSON.stringify(g.s.armory),anchorHeight=surface(g.party[1].x,g.party[1].z,g.party[1].y);
 g.party[0].charge=1.2;g.party[0].shellDash=.7;
 g.twin(1/60,[{recall:true},{}]);
 assert(distance(...g.party)<=2.5);assert(g.party[0].y<=anchorHeight+.45);assert(outsideSolids(g.party[0]));
 assert.equal(JSON.stringify(g.s.armory),inventory);assert.equal(g.party[0].charge,0);assert.equal(g.party[0].shellDash,0);assert(g.party[0].guard>0);
});
test('Catch-up chooses clear ground over a live blast',()=>{
 const g=game();place(g.party[0],0,-28);place(g.party[1],35,-28);g.hazard('blast',-2.4,-28,3,1);
 g.regroup(1);const h=g.hazards[0];assert(distance(g.party[1],h)>h.r+.3);assert(distance(...g.party)<2.5);assert(outsideSolids(g.party[1]));
});
test('Catch-up can land on the partner’s elevated platform',()=>{
 const g=game();place(g.party[0],144,-77);place(g.party[1],100,-77);g.regroup(1);
 assert.equal(g.party[0].y,10.35);assert.equal(g.party[1].y,10.35);assert(outsideSolids(g.party[1]));
});
test('A save made with distant players resumes together with upgrades',()=>{
 const g=game();g.teleport(0,-28);g.party[1].x=28;g.party[1].z=-28;g.s.armory[1].owned.push('electric');g.s.armory[1].levels.electric=5;
 const loaded=new Adventure(2,g.saveData());assert(distance(...loaded.party)<4);assert.equal(loaded.s.armory[1].levels.electric,5);
});
test('Camera frames both heroes through a reunion in wide and tall layouts',()=>{
 for(const [w,h] of [[1280,800],[1024,768],[844,390],[390,844]]){
  for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const g=game();place(g.party[0],-12.4,-28);place(g.party[1],12.4,-28);
   const view={center:new T.Vector3(),camera:new T.PerspectiveCamera(w<h?64:53,w/h,.135,380),yaw:angle,pitch:0,snap:true,frameRadius:0,dist:12,land:{palms:[],opaque:[]},renderer:{software:true}};
   World.prototype.cameraStep.call(view,g,1/60);
   const inspect=()=>{for(const p of g.party)for(const y of [p.y,p.y+2.8]){const v=new T.Vector3(p.x,y,p.z).project(view.camera);assert(v.z>-1&&v.z<1);assert(Math.abs(v.x)<.96&&Math.abs(v.y)<.96,`clipped ${w}x${h} yaw ${angle}: ${v.toArray()}`)}};
   inspect();g.regroup(1);for(let f=0;f<45;f++){g.party[0].x+=.15;g.party[1].x+=.15;World.prototype.cameraStep.call(view,g,1/60);inspect()}
  }
 }
});
console.log(`${passed} co-op regression tests passed; ${failed} failed`);if(failed)process.exitCode=1;
