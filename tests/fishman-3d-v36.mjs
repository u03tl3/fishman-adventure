import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
fs.mkdirSync('/tmp/fishman-v36',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:960}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error'&&/Fishman 3D/.test(m.text()))errors.push(m.text());});
try{
 await page.goto('http://127.0.0.1:8765/?test=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.fishmanTest&&window.Fishman3D);
 await page.evaluate(()=>{fishmanTest.intro(0);fishmanTest.start(0);FishmanMultiplayerBridge.getG().inv=999;});
 await page.waitForFunction(()=>Fishman3D.inspect().drawCalls>0);
 assert.equal(await page.evaluate(()=>Fishman3D.active),true);
 await page.screenshot({path:'/tmp/fishman-v36/chapter-1.png'});
 // Jump must rise, reject mid-air repeats, then land on the same ground.
 await page.keyboard.press('z');
 await page.waitForFunction(()=>Fishman3D.inspect().players[0].height>.6);
 assert.equal(await page.evaluate(()=>Fishman3D.jump(0)),false);
 await page.waitForFunction(()=>Fishman3D.inspect().players[0].height===0);
 console.log('PASS actual vertical jump, no mid-air jump, ground landing');
 // Ground collision blocks a raised platform, jumping enables landing on top.
 await page.evaluate(()=>{fishmanTest.teleport(250,218);fishmanTest.steer(1,0);});
 await page.waitForTimeout(1000);
 const blockedX=await page.evaluate(()=>fishmanTest.get().position.x);
 assert.ok(blockedX<280,'cannot walk through the side of a raised platform');
 await page.evaluate(()=>{Fishman3D.jump(0);});
 await page.waitForFunction(()=>fishmanTest.get().position.x>305);
 await page.evaluate(()=>fishmanTest.steer(0,0));
 await page.waitForFunction(()=>Math.abs(Fishman3D.inspect().players[0].height-.7)<.02);
 console.log('PASS solid crystal platform collision and landing');
 await page.evaluate(()=>{Fishman3D.jump(0);fishmanTest.steer(1,0);});
 await page.waitForFunction(()=>Object.keys(FishmanMultiplayerBridge.getG().skyCollected||{}).length===1);
 await page.evaluate(()=>fishmanTest.steer(0,0));
 const skyLevel=await page.evaluate(()=>fishmanTest.get().skillUpgrades.fish);
 await page.waitForTimeout(300);
 assert.equal(await page.evaluate(()=>fishmanTest.get().skillUpgrades.fish),skyLevel);
 console.log('PASS climbing to a sky crystal grants one persistent skill upgrade');
 // Collected reward disappears while the player's upgrade remains.
 await page.evaluate(()=>{const g=FishmanMultiplayerBridge.getG();fishmanTest.teleport(700,400);g.weaponPickups=[{key:'test-v36',x:700,y:400,type:'rapid'}];});
 await page.waitForFunction(()=>FishmanMultiplayerBridge.getG().weapon==='rapid');
 const weapon=await page.evaluate(()=>FishmanMultiplayerBridge.getG().weapon);
 assert.equal(weapon,'rapid');
 console.log('PASS v35 collectible grants weapon in 3D');
 // All chapters and every hero use real meshes without an exception.
 for(let chapter=0;chapter<10;chapter++){
  await page.evaluate(n=>{fishmanTest.intro(n);fishmanTest.start(0);FishmanMultiplayerBridge.getG().inv=999;},chapter);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(()=>Fishman3D.active),true,'3D active chapter '+chapter);
  assert.ok(await page.evaluate(()=>Fishman3D.inspect().triangles>1000));
  if([1,2,3,4,6,9].includes(chapter))await page.screenshot({path:`/tmp/fishman-v36/chapter-${chapter+1}.png`});
 }
 await page.evaluate(()=>{fishmanTest.intro(1);fishmanTest.start(0);FishmanMultiplayerBridge.getG().inv=999;});
 for(const hero of ['fish','kai','roxy','humpty','gozilla']){await page.evaluate(h=>fishmanTest.selectHero(h),hero);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>Fishman3D.active),true);}
 // Shared-screen players retain separate entities, jump and equipment.
 for(let i=0;i<3;i++)await page.locator('#addPlayerBtn').click();
 await page.waitForFunction(()=>Fishman3D.inspect().players.length===4);
 assert.equal(await page.locator('.world3d-jumps button').count(),4);
 await page.getByRole('button',{name:'Player 4 jump',exact:true}).click();
 await page.waitForFunction(()=>Fishman3D.inspect().players[3].height>.3);
 assert.equal(await page.evaluate(()=>Fishman3D.inspect().players[0].height),0);
 await page.screenshot({path:'/tmp/fishman-v36/four-player.png'});
 console.log('PASS ten chapters, hero switching and four independent players');
 // Pause freezes the 3D simulation too; renderer toggles leave story state intact.
 await page.keyboard.press('Escape');
 await page.waitForFunction(()=>fishmanTest.get().scene==='paused');
 const pausedHeight=await page.evaluate(()=>Fishman3D.inspect().players[3].height);
 await page.waitForTimeout(250);
 assert.equal(await page.evaluate(()=>Fishman3D.inspect().players[3].height),pausedHeight);
 await page.getByRole('button',{name:'Resume',exact:true}).click();
 await page.waitForFunction(()=>fishmanTest.get().scene==='playing');
 const before=await page.evaluate(()=>fishmanTest.get().level);
 await page.locator('#world3d-switch').click();assert.equal(await page.evaluate(()=>Fishman3D.active),false);
 await page.locator('#world3d-switch').click();assert.equal(await page.evaluate(()=>Fishman3D.active),true);
 assert.equal(await page.evaluate(()=>fishmanTest.get().level),before);
 await page.getByRole('button',{name:'✦ Cosmic ON',exact:true}).click();
 await page.waitForFunction(()=>Fishman3D.inspect().platforms.length===0);
 await page.getByRole('button',{name:'✦ Cosmic OFF',exact:true}).click();
 await page.waitForFunction(()=>Fishman3D.inspect().platforms.length===9);
 // Compact UI at both mobile orientations; no horizontal overflow.
 for(const size of [{width:844,height:390},{width:390,height:844}]){
  await page.setViewportSize(size);await page.waitForTimeout(300);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const padsFit=await page.locator('#localControllerBoard').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+2);
  assert.ok(padsFit,'All four control panels must fit on screen');
  await page.screenshot({path:`/tmp/fishman-v36/mobile-${size.width}.png`});
 }
 assert.deepEqual(errors,[]);
 console.log('PASS camera/theme switches, mobile layout and no rendering exceptions');
 console.log(JSON.stringify(await page.evaluate(()=>Fishman3D.inspect())));
}finally{
 await page.screenshot({path:'/tmp/fishman-v36/last-state.png'}).catch(()=>{});
 fs.writeFileSync('/tmp/fishman-v36/errors.json',JSON.stringify(errors,null,2));
 await browser.close();
}
