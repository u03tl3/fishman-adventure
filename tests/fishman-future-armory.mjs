import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../v35-future-3d/',import.meta.url),html=readFileSync(new URL('game.html',root),'utf8');
const scripts=Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]);
const sandbox={console:{warn(){},error(){}},Image:class{complete=false;naturalWidth=0}};sandbox.window=sandbox;vm.createContext(sandbox);
vm.runInContext(scripts.find(s=>s.includes('const e="160"')),sandbox);
vm.runInContext(readFileSync(new URL('future-armory.js',root),'utf8'),sandbox);
const {THREE:T,FishmanArmory:a}=sandbox;
const shapes=[];
for(const key of a.keys){const m=a.create(T,key);m.updateMatrixWorld(true);const box=new T.Box3().setFromObject(m),size=box.getSize(new T.Vector3());assert.ok(size.x>0&&size.y>0&&size.z>0);const geometry=[];m.traverse(o=>{if(o.isMesh)geometry.push([o.geometry.type,...o.position.toArray(),...o.scale.toArray()])});shapes.push(JSON.stringify(geometry));assert.ok(geometry.length<70,'weapon draw-call budget');assert.equal(m.userData.weaponType,key);a.animate(m,2,true);for(const anim of m.userData.animated)assert.ok(Number.isFinite(anim.node.rotation[anim.axis]));a.dispose(m);}
assert.equal(new Set(shapes).size,6,'all six weapons need different geometry, not only different colours');
const rapid=a.create(T,'rapid'),rotor=rapid.getObjectByName('six-barrel-rotor');assert.ok(rotor);assert.equal(rotor.children.filter(c=>c.geometry.type==='TorusGeometry').length,7,'six muzzle rings plus rotating collar');const prev=rotor.rotation.z;a.animate(rapid,2,true);assert.notEqual(rotor.rotation.z,prev);
const ctxCalls=[];const ctx=new Proxy({}, {get(target,key){if(key in target)return target[key];return (...args)=>ctxCalls.push([key,...args]);},set(target,key,value){target[key]=value;return true;}});
for(const hero of ['fish','kai','roxy','humpty','gozilla','sub'])for(const weapon of a.keys){assert.equal(a.shot(ctx,{kind:hero,weapon,x:100,y:100,r:12,vx:1,vy:1},2),true);}
for(const key of a.keys)assert.equal(a.drawPickup(ctx,key,100,100,2),true);
assert.ok(existsSync(new URL('assets/photon-armory.png',root)));
// Check the runtime uses these models for drops and equipped weapons, preserving hero combat.
assert.match(html,/gun=window\.FishmanArmory\.create\(T,type\)/);
assert.match(html,/gun=window\.FishmanArmory\?\.create\(T,type\)/);
assert.match(html,/fish:\[\.32,640,16\],kai:\[\.72,510,39\],roxy:\[\.12,900,5\],humpty:\[\.64,610,23\],gozilla:\[\.42,540,19\]/);
assert.match(html,/if\(h==='gozilla'\)\{sp.radius\*=2.15/);
assert.match(html,/ricochet/);
assert.match(html,/shopEquip\(slot,type\)/);
assert.match(html,/if\(!p\|\|!p.weaponsOwned\?\.includes\(type\)\)return false/);
// Budget the stage after measuring the v16 panels, for portrait, tablet and desktop.
const fit={document:{documentElement:{},querySelector(){return null}},window:{}};vm.runInNewContext(readFileSync(new URL('future-fit.js',root),'utf8'),fit);const budget=fit.window.FishmanScreenFit.stageBudget;
for(const [vh,head,board,gaps,width] of [[936,70,164,30,1080],[768,80,374,30,1080],[390,54,190,20,844],[844,112,250,25,380],[600,60,184,30,800]]){const h=budget(vh,head,board,gaps,width*.62);assert.ok(h+head+board+gaps<=vh);assert.ok(h>=100);}
console.log('PASS: six distinct 3D silhouettes; six-barrel rotor; 36 hero/projectile renders; owned-only armory equip; v16 controller height budgets.');
