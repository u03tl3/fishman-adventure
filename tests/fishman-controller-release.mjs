import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v35-future-3d/game.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const src=scripts.find(s=>s.includes('function weaponFire()')),localSrc=scripts.find(s=>s.includes('function makeButton(slot,key,label)'));
function fn(s,n){const i=s.indexOf('function '+n+'(');assert.ok(i>=0,n);let d=1,j=s.indexOf('{',i)+1;for(;d;j++){if(s[j]==='{')d++;else if(s[j]==='}')d--;}return s.slice(i,j);}
const noop=()=>{};
function target(){const listeners=new Map(),captured=new Set(),el={children:[],style:{},dataset:{},classList:{add:noop,remove:noop},setAttribute:noop,append(...x){this.children.push(...x)},appendChild(x){this.children.push(x)},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(k,f){const a=listeners.get(k)||[];a.push(f);listeners.set(k,a)},emit(k,e={}){for(const f of listeners.get(k)||[])f({...e,preventDefault:noop})},setPointerCapture(id){captured.add(id)},hasPointerCapture(id){return captured.has(id)},releasePointerCapture(id){captured.delete(id)}};return el;}
const controls=['action','interact','skill','weapon'].map(k=>{const e=target();e.dataset.key=k;return e});
const window=target(),document=Object.assign(target(),{querySelectorAll:()=>controls,hidden:false}),joystickEl=target(),aimStickEl=target();
const c={window,document,joystickEl,aimStickEl,stickKnob:target(),aimKnob:target(),cv:target(),g:{motionVX:80,motionVY:90},scene:'playing',stick:{x:0,y:0,pointerId:null},rightStick:{x:0,y:0,pointerId:null},aim:{},keys:{right:true},held:{},localHeld:{k:true},pressedAim:new Set(['l']),localTeam:[],gamepadFire:false,attackCount:0,attack(){c.attackCount++},interact:noop,useSpecialSkill:noop,cycleWeapon:noop,W:1000,H:620};
vm.createContext(c);const a=src.indexOf('function clearAllInput()'),b=src.indexOf('// Optional test diagnostics',a);vm.runInContext(src.slice(a,b),c);
const event=(id,x=80,y=50)=>({pointerId:id,clientX:x,clientY:y});
aimStickEl.emit('pointerdown',event(2));joystickEl.emit('pointerdown',event(1));assert.ok(c.stick.x>0);joystickEl.emit('pointerup',event(1));assert.equal(c.stick.x,0);assert.equal(c.rightStick.pointerId,2,'releasing MOVE must not cancel AIM');assert.ok(c.rightStick.x>0);
joystickEl.emit('pointerdown',event(3,20));joystickEl.emit('pointerdown',event(4,80));joystickEl.emit('pointerup',event(4));assert.equal(c.stick.pointerId,3,'second finger cannot steal a stick');window.emit('pointerup',event(3));assert.equal(c.stick.pointerId,null,'window release recovers lost capture');assert.equal(c.stick.x,0);
controls[0].emit('pointerdown',event(8));controls[0].emit('pointerdown',event(9));controls[0].emit('pointerup',event(9));assert.equal(c.held.action,true,'unowned finger cannot release FIRE');window.emit('pointerup',event(8));assert.equal(c.held.action,false);assert.equal(c.attackCount,2,'one aim press and one fire press');
joystickEl.emit('pointerdown',event(11));window.emit('blur');assert.equal(c.stick.x,0);assert.equal(c.rightStick.x,0);assert.equal(c.pressedAim.size,0);assert.equal(c.g.motionVX,0);assert.equal(Object.keys(c.localHeld).length,0);
joystickEl.emit('pointerdown',event(12));document.hidden=true;document.emit('visibilitychange');assert.equal(c.stick.pointerId,null);assert.equal(c.stick.x,0);document.hidden=false;
// P2, P3 and P4 keep independent pointers, held fire and release state.
const rooms=Object.fromEntries([2,3,4].map(i=>[i,{input:{}}]));const win=target();win.FishmanMultiplayerBridge={getScene:()=> 'playing'};win.FishmanV16Adapter={getPlayer:()=>({})};
const l={window:win,document:{createElement:()=>target()},room:i=>rooms[i],sticks:new Map(),fireHeld:new Map(),buttonEnds:new Map()};vm.createContext(l);vm.runInContext(['makeStick','makeButton','resetInputs'].map(n=>fn(localSrc,n)).join('\n'),l);
const pads={};for(const seat of [2,3,4]){pads[seat]={move:l.makeStick(seat,'move').children[0],aim:l.makeStick(seat,'aim').children[0],fire:l.makeButton(seat,'attack','FIRE')};pads[seat].move.emit('pointerdown',event(seat*10));pads[seat].aim.emit('pointerdown',event(seat*10+1));pads[seat].fire.emit('pointerdown',event(seat*10+2));}
pads[2].move.emit('pointerup',event(20));assert.equal(rooms[2].input.x,0);assert.equal(rooms[2].input.fire,true);assert.ok(rooms[3].input.x>0);assert.ok(rooms[4].input.x>0);
win.emit('pointercancel',event(30));assert.equal(rooms[3].input.x,0);assert.ok(rooms[4].input.x>0);l.resetInputs();for(const seat of [2,3,4]){assert.equal(rooms[seat].input.x,0);assert.equal(rooms[seat].input.y,0);assert.equal(rooms[seat].input.fire,false);assert.equal(rooms[seat].input.fireQueued,false);pads[seat].move.emit('pointerdown',event(seat*10+4));assert.ok(rooms[seat].input.x>0,'controls work again after reset');}
console.log('PASS: independent move/aim/fire pointers; ignored second fingers; capture-loss safety; blur/visibility reset; all four seats release and re-engage correctly.');
