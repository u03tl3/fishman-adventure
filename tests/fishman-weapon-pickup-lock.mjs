import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v35-future-3d/game.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const src=scripts.find(s=>s.includes('function weaponFire()'));
function fn(s,n){const i=s.indexOf('function '+n+'(');assert.ok(i>=0,n);let d=1,j=s.indexOf('{',i)+1;for(;d;j++){if(s[j]==='{')d++;else if(s[j]==='}')d--;}return s.slice(i,j);}
const noop=()=>{};
const c={g:null,scene:'playing',coopAimOverride:null,net:()=>({role:'local'}),WEAPON_LABEL:{rapid:'Rapid Blaster',charge:'Charge Cannon',basic:'Basic'},WEAPON_POWER_INFO:{rapid:'rapid',charge:'heavy'},progress:{},saveProgress:noop,say:noop,sfx:noop,burst:noop,weaponVisual:noop,canClaimPickup:p=>!p.got,claimPickup:p=>{p.got=true;}};
vm.createContext(c);vm.runInContext(['freshWeaponState','ensureWeaponState','persistWeaponProgress','cycleWeapon','penalizeWeapon','upgradeWeapon','collectWeapons','shopEquip'].map(n=>fn(src,n)).join('\n'),c);
for(let seat=1;seat<=4;seat++){
 c.coopAimOverride=seat===1?null:{x:1,y:0};c.g={...c.freshWeaponState(),x:120,y:300,weapon:'rapid',weaponsOwned:['basic','rapid','charge'],weaponLevels:{basic:1,rapid:3,charge:1},weaponPickups:[]};
 for(let i=0;i<5;i++){c.cycleWeapon();c.penalizeWeapon(c.g);assert.equal(c.g.weapon,'rapid','buttons/damage cannot replace a weapon');}
 assert.equal(c.g.weaponLevels.rapid,1);assert.ok(c.g.weaponsOwned.includes('rapid'));
 c.scene='workshop';c.partyActors=()=>[c.g];assert.equal(c.shopEquip(1,'charge'),false);assert.equal(c.g.weapon,'rapid');c.scene='playing';
 c.g.weaponPickups=[{x:500,y:300,type:'charge',got:false}];c.collectWeapons();assert.equal(c.g.weapon,'rapid','a distant pickup cannot equip');
 c.g.x=500;c.collectWeapons();assert.equal(c.g.weapon,'charge','only touching a different pickup replaces the weapon');
 c.g.weaponPickups=[{x:500,y:300,type:'gold',got:false}];c.collectWeapons();assert.equal(c.g.weapon,'charge','upgrade core retains weapon type');
}
// Exercise the real primary gamepad polling function: physical B must call interact.
const pad={connected:true,left:{x:0,y:0},right:{x:0,y:0},fire:false,pressed:['b']};let interactions=0,weaponDetails=0;
const input={scene:'playing',g:{},window:{FishmanGamepad:{poll:()=>pad,rumble:noop}},gamepadConnected:true,gamepadOwnsMove:false,gamepadOwnsAim:false,gamepadFire:false,stick:{pointerId:null},rightStick:{pointerId:null},pressedAim:new Set(),aim:{},interact:()=>interactions++,cycleWeapon:()=>weaponDetails++,useSpecialSkill:noop,gamepadNextHero:noop,say:noop};
vm.createContext(input);vm.runInContext(fn(src,'pollXboxController'),input);input.pollXboxController();assert.equal(interactions,1);assert.equal(weaponDetails,0);
pad.pressed=['rb'];input.pollXboxController();assert.equal(interactions,1);assert.equal(weaponDetails,1);
// B touch controls for P2–P4 queue interaction, not weapon swapping.
const localSrc=scripts.find(s=>s.includes('function makeButton(slot,key,label)'));
for(let seat=2;seat<=4;seat++){
 const p={input:{}},handlers={};const local={document:{createElement:()=>({classList:{add:noop,remove:noop},setAttribute:noop,setPointerCapture:noop,addEventListener(k,f){handlers[k]=f}})},room:()=>p,buttonEnds:new Map(),window:{addEventListener:noop,FishmanMultiplayerBridge:{getScene:()=> 'playing'}},fireHeld:new Map()};vm.createContext(local);vm.runInContext(fn(localSrc,'makeButton'),local);local.makeButton(seat,'interact','USE');handlers.pointerdown({preventDefault:noop,pointerId:1});assert.equal(p.input.interact,true);assert.equal(p.input.weapon,undefined);
}
assert.match(src,/padState\?\.pressed\.includes\('a'\)\|\|padState\?\.pressed\.includes\('b'\)\)localWith\(p,\(\)=>interact\(\)\)/);
assert.ok(!fn(src,'cycleWeapon').includes("sendAction"));
console.log('PASS: pickup-only weapon changes for P1–P4; damage and workshop keep weapons; physical B interacts; RB only shows details; teammate touch B queues use.');
