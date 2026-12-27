import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const out=process.env.REVIEW_DIR||'/tmp/v35-3d-review';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.error('CHAPTER ERROR',e)});page.on('console',m=>{if(m.type()==='error')console.error('BROWSER CONSOLE',m.text());if(/Shader Error|VALIDATE_STATUS|GL_INVALID/.test(m.text()))errors.push(m.text())});
await page.goto((process.env.GAME_URL||'http://127.0.0.1:8765/v35-3d/')+'?qa=1',{waitUntil:'networkidle'});
await page.waitForFunction(()=>window.fishQA);
await page.waitForFunction(()=>modules.stagecraft.assets.surfaces&&modules.stagecraft.assets.scenes,null,{timeout:60000});
await page.screenshot({path:out+'/20-chapter-title.png'});
await page.locator('#start').click();
await page.waitForTimeout(1200);console.log('AFTER START',await page.evaluate(()=>({mode:fishQA.mode,issue:document.querySelector('#issue')?.textContent,time:fishQA.game?.time,chapter:fishQA.game?.campaign?.chapter})));await page.screenshot({path:out+'/startup-check.png'});
await page.waitForFunction(()=>fishQA.mode==='error'||fishQA.game?.campaign&&fishQA.mode==='play'&&fishQA.game.time>.1,null,{timeout:120000});
console.log('START STATE',await page.evaluate(()=>({mode:fishQA.mode,issue:document.querySelector('#issue')?.textContent})));
await page.screenshot({path:out+'/startup.png'});assert.equal(await page.evaluate(()=>fishQA.mode),'play');
assert.equal(await page.evaluate(()=>fishQA.game.campaign.chapter),0);
assert.equal(await page.evaluate(()=>fishQA.view.chapterScene.craft.painting.visible),true);
assert.equal(await page.locator('.stick').count(),2);
assert.equal(await page.locator('.stick').first().isVisible(),true);
assert(await page.evaluate(()=>[...fishQA.view.actors].every(([key,o])=>!key.startsWith('champ-base')||!o.visible)),'retired world pedestals must be absent');
await page.screenshot({path:out+'/21-laboratory.png'});
await page.evaluate(()=>fishQA.action('chapters'));
assert.equal(await page.locator('.chapterCard').count(),10);assert.equal(await page.locator('.chapterCard button:disabled').count(),9);
assert.equal(await page.getByText('Sea chart',{exact:true}).count(),0);
await page.screenshot({path:out+'/22-chapter-select.png'});
await page.locator('[data-do="play"]').click();
const before=await page.evaluate(()=>fishQA.game.party.map(p=>({x:p.x,z:p.z}))),time=await page.evaluate(()=>fishQA.game.time);
await page.keyboard.down('KeyW');await page.keyboard.down('ArrowRight');
await page.waitForFunction(t=>fishQA.game.time>t+.7,time,{timeout:60000});
await page.keyboard.up('KeyW');await page.keyboard.up('ArrowRight');
const after=await page.evaluate(()=>fishQA.game.party.map(p=>({x:p.x,z:p.z})));assert(after[0].z<before[0].z-2);assert(after[1].x>before[1].x+2);
// Use the shipped Fishman skill input to open the optional raised route.
await page.evaluate(()=>{const g=fishQA.game;g.teleport(-19,-16);g.lead.skillCd=0;g.immune=999});
await page.keyboard.press('KeyH');
await page.waitForFunction(()=>fishQA.game.campaign.trial.solved,null,{timeout:60000});
assert.equal(await page.evaluate(()=>modules.engine.surface(-19,-30)),2.4);
await page.waitForTimeout(300);await page.screenshot({path:out+'/26-skill-shortcut.png'});
// Rotate around a side room; scenery cutaways preserve the line to each hero.
await page.evaluate(()=>{fishQA.view.yaw=-Math.PI/2});
await page.waitForTimeout(350);await page.screenshot({path:out+'/27-side-room-camera.png'});
assert(await page.evaluate(()=>{
 const w=fishQA.view,g=fishQA.game,ray=new THREE.Ray(),hit=new THREE.Vector3();
 return w.chapterScene.craft.occluders.every(e=>!e.node.visible||g.party.every(p=>{const target=new THREE.Vector3(p.x,p.y+1.6,p.z),length=target.distanceTo(w.camera.position);ray.set(w.camera.position,target.sub(w.camera.position).normalize());return !ray.intersectBox(e.box,hit)||hit.distanceTo(w.camera.position)>=length-.5}))
}));
await page.evaluate(()=>{fishQA.game.teleport(20,-43);fishQA.view.yaw=-Math.PI/2});
await page.waitForTimeout(350);await page.screenshot({path:out+'/28-crest-camera.png'});
await page.evaluate(()=>{fishQA.view.yaw=0});
// P2 uses actual keyboard interaction at all three formula consoles.
for(const [step,[x,z]] of [[-3,-40],[-7,-18],[6,-27]].entries()){
 await page.evaluate(([x,z])=>{const g=fishQA.game;g.teleport(x,z);g.party[1].x=x;g.party[1].z=z;g.immune=999},[x,z]);
 await page.keyboard.press('KeyP');
 await page.waitForFunction(n=>fishQA.game.campaign.sequence===n,step+1,{timeout:60000});
}
assert.equal(await page.evaluate(()=>fishQA.game.campaign.done),true);
await page.evaluate(()=>{const g=fishQA.game;g.teleport(0,-75);g.immune=999});await page.keyboard.press('KeyE');
await page.waitForFunction(()=>fishQA.game.campaign.act===1,null,{timeout:60000});
await page.waitForFunction(()=>fishQA.view.chapterScene.serial===fishQA.game.campaign.serial,null,{timeout:60000});
assert.equal(await page.evaluate(()=>fishQA.game.campaign.type),'reactor');
// Save and reload a checkpoint through the shipped UI.
await page.evaluate(()=>fishQA.action('chapters'));await page.locator('[data-do="play"]').click();
await page.keyboard.press('Escape');
await page.locator('[data-do="menu"]').click();
await page.locator('#start').click();
await page.waitForFunction(()=>fishQA.game?.campaign?.act===1&&fishQA.mode==='play',null,{timeout:60000});
// Each chapter renders its own scenery; no old world remains visible.
for(const [i,act,name] of [[1,1,'forest'],[2,1,'reef'],[3,0,'city'],[4,0,'sky'],[5,0,'prison'],[6,1,'library'],[7,0,'cavern'],[8,0,'fortress'],[9,2,'crown']]){
 await page.evaluate(([i,a])=>{const g=fishQA.game;g.s.campaign.clears.fill(true);g.beginCampaign(i,a,false);g.teleport(0,i===9?-24:-12);g.immune=999;fishQA.resume()},[i,act]);
 await page.waitForFunction(i=>fishQA.view.chapterScene?.serial===fishQA.game.campaign.serial&&fishQA.game.campaign.chapter===i,i,{timeout:60000});
 await page.screenshot({path:out+'/chapter-'+name+'.png'});
 const stats=await page.evaluate(()=>({calls:fishQA.view.renderer.info.render.calls,triangles:fishQA.view.renderer.info.render.triangles,programs:fishQA.view.renderer.info.programs.length}));console.log('SCENE',name,JSON.stringify(stats));assert(stats.calls<300,'excessive draw calls in '+name);
 const hidden=await page.evaluate(()=>fishQA.view.chapterLegacy.every(([node])=>!node.visible));assert(hidden,'legacy world visible in '+name);
}
// Browser touch events and simulated Xbox devices route independently in chapter mode.
await page.setViewportSize({width:1024,height:768});
const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
const fingers=await page.locator('.stick').evaluateAll(nodes=>nodes.map((n,i)=>{const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:i+11}}));
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers});
await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers.map((p,i)=>({...p,x:p.x+(i?0:30),y:p.y+(i?-30:0)}))});
assert(await page.evaluate(()=>fishQA.fingers[0].x>.3&&fishQA.fingers[1].z<-.3));
await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
assert(await page.evaluate(()=>fishQA.fingers.every(f=>f.x===0&&f.z===0&&f.pointer===null)));
await cdp.detach();await page.setViewportSize({width:1440,height:900});
await page.evaluate(()=>{window.mockPads=[4,11].map(index=>({index,id:'Xbox QA '+index,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))}));Object.defineProperty(navigator,'getGamepads',{value:()=>window.mockPads});});
await page.waitForFunction(()=>fishQA.ports.slots[0]===4&&fishQA.ports.slots[1]===11,null,{timeout:60000});
assert.equal(await page.locator('.stick').first().isVisible(),true);
await page.evaluate(()=>{fishQA.game.party[1].skillCd=0;mockPads[1].buttons[6]={pressed:true,value:1}});
await page.waitForFunction(()=>fishQA.game.party[1].skillCd>0,null,{timeout:60000});
await page.evaluate(()=>{mockPads[1].buttons[6]={pressed:false,value:0}});
const renderStats=await page.evaluate(()=>({...fishQA.view.renderer.info.render,geometries:fishQA.view.renderer.info.memory.geometries}));console.log('Chapter render statistics',JSON.stringify(renderStats));
// All four sculpted heroes and weapon upgrade UI.
for(const kind of [1,2,3]){
 await page.evaluate(k=>{const g=fishQA.game;g.beginCampaign(0,0,false);g.setPartner(k);g.s.mastery.forEach(m=>m.stars=20);g.teleport(0,-5);g.immune=999;fishQA.resume()},kind);
 await page.waitForTimeout(200);await page.screenshot({path:out+'/crew-'+kind+'.png'});
}
await page.evaluate(()=>fishQA.action('gear1'));const beforeLevel=await page.evaluate(()=>fishQA.game.s.armory[1].levels.basic);
await page.locator('[data-do="forge:1"]').click();assert.equal(await page.evaluate(()=>fishQA.game.s.armory[1].levels.basic),beforeLevel+1);
await page.screenshot({path:out+'/23-workshop.png'});
await page.evaluate(()=>{const g=fishQA.game;g.beginCampaign(4,1,false);g.setPartner(1);g.teleport(-4,-17);Object.assign(g.party[1],{x:4,z:-17,y:1.2});g.immune=999;fishQA.resume()});
await page.keyboard.down('KeyE');await page.keyboard.down('KeyP');
await page.waitForFunction(()=>fishQA.game.campaign.phase===1,null,{timeout:60000});
await page.keyboard.up('KeyE');await page.keyboard.up('KeyP');
// Phase gate and completion overlay use the real browser render/UI path.
await page.evaluate(()=>{const g=fishQA.game;g.s.campaign.clears[0]=false;g.beginCampaign(0,2,false);g.teleport(0,-27);g.immune=999;g.hurt(g.enemies.find(e=>e.campaignBoss),10000);fishQA.resume()});
await page.waitForTimeout(200);await page.screenshot({path:out+'/24-boss-shield.png'});
await page.evaluate(()=>{const g=fishQA.game,b=g.enemies.find(e=>e.campaignBoss);for(const e of g.enemies.filter(e=>e.shieldCore))g.hurt(e,10000);g.hurt(b,10000);g.hurt(b,10000)});
await page.waitForFunction(()=>fishQA.game.campaign.done,null,{timeout:60000});
await page.evaluate(()=>fishQA.game.teleport(0,-75));await page.keyboard.press('KeyE');
await page.waitForFunction(()=>fishQA.mode==='chapter-clear',null,{timeout:60000});
assert.equal(await page.locator('.resultMedals').count(),1);
await page.screenshot({path:out+'/25-clear.png'});
await page.locator('[data-do="next-chapter"]').click();
assert.equal(await page.evaluate(()=>fishQA.game.campaign.chapter),1);
for(const [name,width,height] of [['phone',844,390],['portrait',390,844]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(200);
 const bounds=await page.locator('.stick,#touch .tc,#touch .skills button').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}}));
 assert(bounds.every(r=>r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1));
 await page.evaluate(()=>fishQA.action('chapters'));await page.waitForTimeout(500);await page.screenshot({path:out+'/chapter-'+name+'.png'});await page.evaluate(()=>fishQA.action('play'));
}
assert.equal(errors.length,0,errors.join('\n'));
// Offline download defaults to the chapter campaign too.
await page.goto('file:///tmp/v35-offline/Fishman_V35_3D.html?qa=1',{waitUntil:'load'});
await page.waitForFunction(()=>window.fishQA,null,{timeout:60000});await page.evaluate(()=>fishQA.start(true));
await page.waitForFunction(()=>fishQA.game?.campaign&&fishQA.mode==='play',null,{timeout:120000});
await page.waitForFunction(()=>modules.stagecraft.assets.surfaces&&modules.stagecraft.assets.scenes,null,{timeout:60000});
assert.equal(await page.evaluate(()=>fishQA.view.chapterScene.craft.painting.visible),true);
assert.equal(await page.evaluate(()=>fishQA.view.renderer.software),undefined);
assert.equal(errors.length,0,errors.join('\n'));
await fs.writeFile(out+'/chapters-result.json',JSON.stringify({passed:true,errors,checks:['chapter default and ten-card progression','actual hero skill opens a raised shortcut','both keyboards','real multi-touch and cancellation','simulated Xbox seat routing','P2 formula consoles','act transition and checkpoint reload','ten distinct chapter scenes','four sculpted heroes','weapon forge','simultaneous co-op relays','boss shield and clear rewards','responsive chapter book','offline chapter build']},null,2));
await browser.close();console.log('Chapter browser checks passed');
