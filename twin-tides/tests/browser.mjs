import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const out=process.env.REVIEW_DIR||'/tmp/twin-tides-review';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.error('GAME ERROR',e)});
await page.addInitScript(()=>{window.mockPads=[];Object.defineProperty(navigator,'getGamepads',{value:()=>window.mockPads});});
await page.goto((process.env.GAME_URL||'http://127.0.0.1:8765/twin-tides/')+'?qa=1',{waitUntil:'networkidle'});
await page.waitForFunction(()=>window.fishQA);
await page.screenshot({animations:'disabled',path:out+'/01-title.png'});
await page.evaluate(async()=>{await fishQA.start(true);fishQA.game.modal=null;fishQA.resume()});
await page.waitForFunction(()=>fishQA.game.time>.3,{timeout:60000});
await page.screenshot({animations:'disabled',path:out+'/02-start.png'});
assert.equal(await page.locator('.stick').first().isVisible(),true);
assert.equal(await page.locator('.stick').count(),2);
assert.equal(await page.locator('[data-act="skill"]').count(),2);
assert.equal(await page.locator('[data-act="cycle"]').count(),2);
const before=await page.evaluate(()=>fishQA.game.party.map(p=>({x:p.x,z:p.z})));
const startTime=await page.evaluate(()=>fishQA.game.time);
await page.keyboard.down('KeyW');await page.keyboard.down('ArrowRight');
await page.waitForFunction(t=>fishQA.game.time>t+1.1,startTime,{timeout:60000});
await page.keyboard.up('KeyW');await page.keyboard.up('ArrowRight');
const after=await page.evaluate(()=>fishQA.game.party.map(p=>({x:p.x,z:p.z})));
console.log('MOVEMENT',JSON.stringify({before,after,mode:await page.evaluate(()=>fishQA.mode)}));
assert(after[0].z<before[0].z-2);assert(after[1].x>before[1].x+2);
await page.screenshot({animations:'disabled',path:out+'/02-open-world.png'});
await page.evaluate(()=>{fishQA.action('gear')});
assert.equal(await page.locator('.gearCard').count(),2);
await page.screenshot({animations:'disabled',path:out+'/03-gear.png'});
await page.evaluate(()=>fishQA.action('play'));
await page.evaluate(()=>{const g=fishQA.game,c=modules.combat.champions[0],e=g.enemies.find(e=>e.id===c.id);g.hurt(e,1000);g.teleport(c.x,c.z);g.party[0].x=c.x-1.7;g.party[1].x=c.x+8;g.party.forEach(p=>p.y=modules.ocean.surface(p.x,p.z));g.modal=null;});
await page.waitForFunction(()=>fishQA.game.s.drops[0]?.got[0],null,{timeout:60000});
const drops=await page.evaluate(()=>({got:fishQA.game.s.drops[0].got,a:fishQA.game.s.armory,first:fishQA.view.actors.get('lootchamp-rapid0')?.visible,second:fishQA.view.actors.get('lootchamp-rapid1')?.visible}));
assert.deepEqual(drops.got,[true,false]);assert(drops.a[0].owned.includes('rapid'));assert(!drops.a[1].owned.includes('rapid'));assert(!drops.first);assert(drops.second);
await page.screenshot({animations:'disabled',path:out+'/04-p2-reward.png'});
await page.evaluate(()=>{const g=fishQA.game,c=modules.combat.champions[0];g.party[1].x=c.x+1.7;g.party[1].z=c.z;g.party[1].y=modules.ocean.surface(c.x,c.z)});
await page.waitForFunction(()=>fishQA.game.s.armory[1].owned.includes('rapid'),null,{timeout:60000});
await page.evaluate(()=>{const g=fishQA.game;g.teleport(60,12);g.setPartner(2);for(const a of g.s.armory){a.owned=[...modules.combat.weapons];a.levels=Object.fromEntries(a.owned.map(w=>[w,5]))}g.s.armory[0].weapon='electric';g.s.armory[1].weapon='charge';g.modal=null;g.immune=120;});
await page.keyboard.press('KeyH');await page.keyboard.press('Semicolon');await page.waitForFunction(()=>fishQA.game.party.every(p=>p.skillCd>0),null,{timeout:60000});
assert(await page.evaluate(()=>fishQA.game.party.every(p=>p.skillCd>0)));
await page.screenshot({animations:'disabled',path:out+'/05-city-powers.png'});
// Synthetic gamepad events test device assignment and live routing, not physical hardware.
await page.evaluate(()=>{const pad=(index)=>({index,id:'Xbox test '+index,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))});window.mockPads=[pad(4),pad(11)]});
await page.waitForFunction(()=>fishQA.ports.slots[0]===4&&fishQA.ports.slots[1]===11,null,{timeout:60000});
assert.deepEqual(await page.evaluate(()=>fishQA.ports.slots),[4,11]);
await page.evaluate(()=>{fishQA.game.party[1].skillCd=0;mockPads[1].buttons[6]={pressed:true,value:1}});await page.waitForFunction(()=>fishQA.game.party[1].skillCd>0,null,{timeout:60000});
assert(await page.evaluate(()=>fishQA.game.party[1].skillCd>0));
await page.evaluate(()=>mockPads[1].buttons[6]={pressed:false,value:0});
// Hold both players away from each other through the old 25 m stopping point.
await page.evaluate(()=>{
 const g=fishQA.game;g.teleport(0,-28);g.immune=999;g.modal=null;g._regroups=0;
 const regroup=g.regroup;g.regroup=function(i){this._regroups++;return regroup.call(this,i)};
});
await page.keyboard.down('KeyD');await page.keyboard.down('ArrowLeft');
await page.waitForFunction(()=>fishQA.game._regroups>0,null,{timeout:60000});
const regroupTime=await page.evaluate(()=>fishQA.game.time);
await page.waitForFunction(t=>fishQA.game.time>t+.7,regroupTime,{timeout:60000});
await page.keyboard.up('KeyD');await page.keyboard.up('ArrowLeft');
const reunion=await page.evaluate(()=>({mode:fishQA.mode,distance:modules.ocean.distance(...fishQA.game.party),heroes:fishQA.game.party.map(p=>({x:p.x,z:p.z})),points:fishQA.game.party.flatMap(p=>[p.y,p.y+2.8].map(y=>fishQA.view.pos(p.x,y,p.z)))}));
assert.equal(reunion.mode,'play');assert(reunion.distance<=25.001);assert(reunion.points.every(p=>!p.behind&&Math.abs(p.x)<.96&&Math.abs(p.y)<.96));
await page.screenshot({animations:'disabled',path:out+'/09-regroup.png'});
// Real browser touch events: two sticks remain independent and release on cancellation.
await page.setViewportSize({width:1024,height:768});
const cdp=await page.context().newCDPSession(page);
await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
const stickPoints=await page.locator('.stick').evaluateAll(nodes=>nodes.map((n,i)=>{const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:i+11}}));
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:stickPoints});
await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:stickPoints.map((p,i)=>({...p,x:p.x+(i?0:35),y:p.y+(i?-35:0)}))});
assert(await page.evaluate(()=>fishQA.fingers[0].x>.3&&fishQA.fingers[1].z<-.3));
await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
assert(await page.evaluate(()=>fishQA.fingers.every(f=>f.x===0&&f.z===0&&f.pointer===null)));
const firePoints=await page.locator('[data-act="fire"]').evaluateAll(nodes=>nodes.map((n,i)=>{const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:i+21}}));
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:firePoints});
assert(await page.evaluate(()=>fishQA.fingers.every(f=>f.hold)));
await page.evaluate(()=>fishQA.game.party[1].charge=.7);
await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
assert(await page.evaluate(()=>fishQA.fingers.every(f=>!f.hold)&&fishQA.game.party[1].charge===0));
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:stickPoints});
await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:stickPoints.map(p=>({...p,x:p.x+30}))});
await page.setViewportSize({width:768,height:1024});
await page.waitForFunction(()=>fishQA.fingers.every(f=>f.x===0&&f.z===0&&f.pointer===null));
await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
await cdp.detach();

for(const [name,width,height] of [['tablet',1024,768],['landscape',844,390],['portrait',390,844]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(250);
 const bounds=await page.locator('.stick,#touch .tc,#touch .skills button').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}}));
 for(const r of bounds){assert(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,JSON.stringify({name,r}))}
 await page.screenshot({animations:'disabled',path:out+'/06-'+name+'.png'});
}
await page.setViewportSize({width:1280,height:800});
await page.evaluate(()=>fishQA.action('crew'));await page.screenshot({animations:'disabled',path:out+'/07-controllers.png'});
assert.equal(errors.length,0,errors.join('\n'));

// The downloadable HTML must also run directly from disk, with all assets embedded.
await page.goto('file:///tmp/twin-offline/Fishman_Twin_Tides_Open_Adventure.html?qa=1',{waitUntil:'load'});
await page.waitForFunction(()=>window.fishQA,null,{timeout:60000});
await page.evaluate(async()=>{await fishQA.start(true);fishQA.game.modal=null;fishQA.resume()});
await page.waitForFunction(()=>fishQA.game.time>.3,null,{timeout:60000});
assert.equal(await page.locator('.stick').first().isVisible(),true);
assert.equal(await page.evaluate(()=>fishQA.game.s.armory.length),2);
await page.screenshot({animations:'disabled',path:out+'/08-offline.png'});
assert.equal(errors.length,0,errors.join('\n'));
await fs.writeFile(out+'/result.json',JSON.stringify({passed:true,errors,checks:['rendered 3D','two-player keyboard movement','transparent controls','independent drops and visual removal','gear menu','skills','synthetic Xbox routing','3 responsive layouts','automatic co-op reunion','camera keeps both heroes visible','two independent browser touch sticks','touch cancellation and rotation'],renderer:await page.evaluate(()=>fishQA.view.renderer.software?'software fallback':'WebGL')},null,2));
await browser.close();console.log('Browser gameplay checks passed. Screenshots:',out);
