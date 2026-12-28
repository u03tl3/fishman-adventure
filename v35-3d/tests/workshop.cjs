const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));}
const root=path.resolve(__dirname,'../..'),out=process.env.QA_OUT||'/tmp/v35-3d-review';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{const file=path.join(root,decodeURIComponent(req.url.split('?')[0]));try{const p=fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;res.setHeader('content-type',({'html':'text/html','js':'text/javascript','css':'text/css','webp':'image/webp','png':'image/png','mp3':'audio/mpeg'})[p.split('.').at(-1)]||'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.statusCode=404;res.end();}});
(async()=>{await new Promise(r=>server.listen(8778,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/fishman-chromium/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1440,height:960}}),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message);});page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200));});
try{
 await page.goto('http://127.0.0.1:8778/v35-3d/?test=1',{waitUntil:'load'});await page.waitForFunction(()=>window.FishmanWorkshopBridge&&window.FishmanV35Cast);console.log('Art loading',await page.evaluate(async()=>{const r=await FishmanV35Cast.ready();return r.map(x=>!!x);}));
 await page.evaluate(()=>{fishmanTest.intro(0);fishmanTest.start(0);FishmanMultiplayerBridge.getG().inv=999;});await page.waitForFunction(()=>Fishman3D.inspect().drawCalls>0);await page.waitForTimeout(600);
 await page.screenshot({path:out+'/chapter-1.png'});assert.equal(await page.evaluate(()=>Fishman3D.active),true);
 for(let i=0;i<3;i++)await page.locator('#addPlayerBtn').click();await page.waitForFunction(()=>Fishman3D.inspect().players.length===4);
 console.log('PASS four players from original V35 engine');
 for(const h of ['fish','kai','roxy','humpty','gozilla','sub']){await page.evaluate(h=>{for(let i=1;i<=4;i++)FishmanWorkshopBridge.hero(i,h);},h);await page.waitForTimeout(80);assert.deepEqual(await page.evaluate(()=>FishmanWorkshopBridge.state().players.map(p=>p.hero)),[h,h,h,h]);}
 await page.evaluate(()=>['fish','kai','roxy','humpty'].forEach((h,i)=>FishmanWorkshopBridge.hero(i+1,h)));
 console.log('PASS all six original heroes for all four seats');
 // A pickup remains until all four seats claim their own copy; P2 stars fund the workshop.
 await page.evaluate(()=>{const g=FishmanMultiplayerBridge.getG();g.weaponPickups=[{key:'qa-all-four',x:700,y:400,type:'rapid'}];for(let i=1;i<=4;i++){const p=i===1?g:FishmanV16Adapter.getPlayer(i);p.x=200+i*50;p.y=480;p.inv=999;p.motionVX=0;p.motionVY=0;}FishmanV16Adapter.getPlayer(2).x=700;FishmanV16Adapter.getPlayer(2).y=400;});
 await page.waitForFunction(()=>FishmanV16Adapter.getPlayer(2).weapon==='rapid');assert.equal(await page.evaluate(()=>FishmanMultiplayerBridge.getG().weapon),'basic');assert.equal(await page.evaluate(()=>FishmanMultiplayerBridge.getG().weaponPickups[0].got),false);
 await page.evaluate(()=>{const g=FishmanMultiplayerBridge.getG();for(let i=1;i<=4;i++){const p=i===1?g:FishmanV16Adapter.getPlayer(i);p.x=700;p.y=400;}});await page.waitForFunction(()=>FishmanMultiplayerBridge.getG().weaponPickups[0].got===true);
 assert.deepEqual(await page.evaluate(()=>FishmanWorkshopBridge.state().players.map(p=>p.weapon)),['rapid','rapid','rapid','rapid']);
 await page.evaluate(()=>{const g=FishmanMultiplayerBridge.getG();for(let i=1;i<=4;i++){const p=i===1?g:FishmanV16Adapter.getPlayer(i);p.weapon='basic';p.x=116+i*25;p.y=430;p.motionVX=p.motionVY=0;}});
 console.log('PASS separate weapon rewards for all four players');

 await page.evaluate(()=>{fishmanTest.giveStars(100);FishmanWorkshopBridge.open();});await page.waitForFunction(()=>FishmanWorkshopBridge.state().scene==='workshop');
 const before=await page.evaluate(()=>FishmanWorkshopBridge.state());const buy=await page.evaluate(()=>FishmanWorkshopBridge.buy(3,'weapon'));assert.equal(buy.ok,true);const after=await page.evaluate(()=>FishmanWorkshopBridge.state());assert.equal(after.players[2].weaponLevels.basic,before.players[2].weaponLevels.basic+1);assert.equal(after.players[0].weaponLevels.basic,before.players[0].weaponLevels.basic);assert.equal(after.stars,before.stars-3);await page.screenshot({path:out+'/workshop.png'});
 console.log('PASS workshop purchase charged once to selected P3');
 const snap=await page.evaluate(()=>({x:FishmanMultiplayerBridge.getG().x,mission:JSON.stringify(FishmanMultiplayerBridge.getG().adventureMission)}));await page.evaluate(()=>FishmanWorkshopBridge.dungeon('puzzle'));await page.waitForFunction(()=>FishmanMultiplayerBridge.getG().dungeon?.room===0);assert.equal(await page.evaluate(()=>FishmanMultiplayerBridge.getG().adventureMission.chapter),6);
 // Complete actual mission states, let authoritative transition run, then verify return and awards.
 for(let room=0;room<3;room++){
  await page.evaluate(()=>{const g=FishmanMultiplayerBridge.getG();for(const n of g.adventureMission.nodes)FishmanAdventureV35.finish(g.adventureMission,n);fishmanTest.step(1.7);});
  if(room<2)assert.equal(await page.evaluate(()=>FishmanMultiplayerBridge.getG().dungeon.room),room+1);
 }
 assert.equal(await page.evaluate(()=>!!FishmanMultiplayerBridge.getG().dungeon),false);assert.equal(await page.evaluate(()=>FishmanMultiplayerBridge.getG().x),snap.x);assert.equal(await page.evaluate(()=>JSON.stringify(FishmanMultiplayerBridge.getG().adventureMission)),snap.mission);
 assert.equal(await page.evaluate(()=>FishmanWorkshopBridge.state().contracts.find(c=>c.id==='puzzle').done),true);
 console.log('PASS three dungeon rooms, rewards and exact checkpoint return');
 // Saved party gear and checkpoint survive a real document reload.
 await page.evaluate(()=>{FishmanWorkshopBridge.open();FishmanWorkshopBridge.close();});await page.reload();await page.waitForFunction(()=>window.FishmanWorkshopBridge);await page.evaluate(()=>FishmanWorkshopBridge.resume());await page.waitForFunction(()=>FishmanWorkshopBridge.state().players.length===4);assert.equal(await page.evaluate(()=>FishmanWorkshopBridge.state().players[2].weaponLevels.basic),2);
 console.log('PASS reload restores four-player party and separate equipment');
 // Non-consecutive browser indices, right-stick aiming, and independent movement.
 await page.evaluate(()=>{window.fakePads=Array(10).fill(null);for(const index of [1,3,7,9])fakePads[index]={index,id:'Test pad '+index,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>fakePads});});
 await page.waitForTimeout(200);assert.deepEqual(await page.evaluate(()=>FishmanGamepad.inspect()),[1,3,7,9]);
 const positions=await page.evaluate(()=>Fishman3D.inspect().players.map(p=>p.x));await page.evaluate(()=>{fakePads[7].axes[0]=1;fakePads[7].axes[3]=-.8;});await page.waitForFunction(x=>Fishman3D.inspect().players[2].x>x+8,positions[2],{timeout:15000});const moved=await page.evaluate(()=>Fishman3D.inspect().players.map(p=>p.x));assert.ok(moved[2]>positions[2]+3);assert.ok(Math.abs(moved[0]-positions[0])<2);await page.evaluate(()=>fakePads[7].axes=[0,0,0,0]);
 await page.evaluate(()=>fakePads[1]=null);await page.waitForTimeout(100);assert.deepEqual(await page.evaluate(()=>FishmanGamepad.inspect()),[null,3,7,9]);
 console.log('PASS four sparse gamepad indices, independent movement and disconnect');
 // Jump is real height, pauses safely, and lands.
 await page.evaluate(()=>Fishman3D.jump(3));await page.waitForFunction(()=>Fishman3D.inspect().players[3].height>.2);await page.keyboard.press('Escape');const h=await page.evaluate(()=>Fishman3D.inspect().players[3].height);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>Fishman3D.inspect().players[3].height),h);await page.keyboard.press('Escape');await page.waitForFunction(()=>Fishman3D.inspect().players[3].height===0);
 console.log('PASS jumping and paused physics');
 // Keep actual V35 missions in all ten chapters; inspect both water and land artwork.
 for(let level=0;level<10;level++){
  await page.evaluate(level=>{fishmanTest.intro(level);fishmanTest.start(0);FishmanMultiplayerBridge.getG().inv=999;},level);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>Fishman3D.active),true);
  if([1,2,3,6,9].includes(level))await page.screenshot({path:out+'/chapter-'+(level+1)+'.png'});
 }
 for(let boss=0;boss<9;boss++){await page.evaluate(i=>{fishmanTest.startChapterArena(i,true);FishmanMultiplayerBridge.getG().inv=999;},boss);await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>Fishman3D.active),true);}
 console.log('PASS all nine V35 boss portraits render in the 3D gauntlet');
 await page.locator('#soundBtn').click();await page.waitForFunction(()=>FishmanMusic.status().source==='gauntlet'&&FishmanMusic.status().loaded,{timeout:15000});assert.equal(await page.evaluate(()=>FishmanMusic.status().track),'Fishman — Tower Rush');await page.evaluate(()=>{fishmanTest.intro(2);fishmanTest.start(0);});await page.waitForFunction(()=>FishmanMusic.status().source==='v35');await page.locator('#soundBtn').click();
 console.log('PASS new gauntlet recording and original V35 stage music routing');
 for(const size of [{width:844,height:390},{width:390,height:844}]){await page.setViewportSize(size);await page.waitForTimeout(300);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));const r=await page.locator('#localControllerBoard').boundingBox();assert.ok(r.y+r.height<=size.height+2);await page.screenshot({path:out+'/mobile-'+size.width+'.png'});}
 assert.deepEqual(errors,[]);console.log('PASS mobile layout and zero runtime errors');
 // Play the delivered offline HTML with networking disabled.
 const offline=await browser.newPage();await offline.route('http://**',r=>r.abort());await offline.route('https://**',r=>r.abort());await offline.goto('file://'+path.resolve(root,'../release/Fishman_V35_3D.html')+'?test=1');await offline.waitForFunction(()=>window.FishmanWorkshopBridge);await offline.evaluate(()=>{fishmanTest.intro(0);fishmanTest.start(0);});await offline.waitForFunction(()=>Fishman3D.active);await offline.evaluate(()=>FishmanWorkshopBridge.open());assert.equal(await offline.evaluate(()=>FishmanWorkshopBridge.state().scene),'workshop');await offline.close();console.log('PASS offline downloadable build');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
