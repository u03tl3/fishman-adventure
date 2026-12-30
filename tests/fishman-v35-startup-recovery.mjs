import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../v35-future-3d/',import.meta.url);
const html=readFileSync(new URL('game.html',root),'utf8');
const launcher=readFileSync(new URL('index.html',root),'utf8');
const scripts=Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]);
const boot=launcher.match(/<script>([\s\S]*?)<\/script>/)[1];
for(const [i,s] of [...scripts,boot].entries())new vm.Script(s,{filename:`game-script-${i}`});
for(const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)){const path=m[1].split('?')[0];if(!path.startsWith('http'))new vm.Script(readFileSync(new URL(path,root),'utf8'),{filename:path});}
assert.ok(Buffer.byteLength(launcher)<10000,'entry page must remain small');
const assets=[...new Set(html.match(/assets\/[a-zA-Z0-9-]+\.(?:png|webp|jpg|mp3)/g))];
assert.ok(assets.length>=60,'original character and reward artwork remains local');
for(const path of assets)assert.ok(existsSync(new URL(path,root)),path);
assert.ok(!/data:(?:image|audio)\/[^;]+;base64,/.test(html));
function element(){
 const classes=new Set(),children=[],listeners={};
 return {hidden:false,dataset:{},style:{},children,listeners,
 classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},contains(x){return classes.has(x)},toggle(x,on){on?classes.add(x):classes.delete(x)}},
 append(x){children.push(x)},prepend(x){children.unshift(x)},remove(){this.removed=true},setAttribute(){},addEventListener(n,f){listeners[n]=f},
 querySelector(){return element()},getBoundingClientRect(){return {width:1090,height:678}}};
}
const quiet={log(){},warn(){},error(){}};
// Older Safari: roundRect is optional; the shim must preserve native methods.
for(const hasNative of [false,true]){
 function Context(){};const trace=[];for(const m of ['moveTo','lineTo','quadraticCurveTo','closePath'])Context.prototype[m]=(...args)=>trace.push([m,...args]);
 const native=()=>42;if(hasNative)Context.prototype.roundRect=native;
 const listeners={},doc={getElementById(){return null},documentElement:element()};
 const c={CanvasRenderingContext2D:Context,document:doc,console:quiet,location:{origin:'https://example.test'},addEventListener(n,f){listeners[n]=f}};c.window=c;c.parent=c;
 vm.runInNewContext(scripts[0],c);
 if(hasNative)assert.equal(Context.prototype.roundRect,native);
 else {new Context().roundRect(30,40,-20,-10,[50,4,8,2]);assert.equal(trace.at(-1)[0],'closePath');for(const call of trace)for(const v of call.slice(1))assert.ok(Number.isFinite(v));assert.throws(()=>new Context().roundRect(0,0,10,10,-1));}
 c.FishmanRuntime.ready();assert.equal(doc.documentElement.dataset.fishmanReady,'true');
}
const threeSource=scripts.find(s=>s.includes('const e="160"'));
assert.ok(threeSource,'embedded Three.js must exist');
const worldSource=scripts.find(s=>s.includes('window.Fishman3D={'));
function world(mode,search=''){
 const stage=element(),top=element(),docRoot=element();let constructed=0,renderer;
 const document={documentElement:docRoot,createElement:element,addEventListener(){},querySelector(s){if(s==='.stage-wrap')return stage;if(s==='.top-actions')return top;return [...stage.children,...top.children].find(e=>s==='#'+e.id)||null;}};
 const c={document,console:quiet,location:{search},URLSearchParams,matchMedia(){return {matches:false}},devicePixelRatio:2,localStorage:{setItem(){}},addEventListener(){}};c.window=c;c.self=c;
 vm.createContext(c);vm.runInContext(threeSource,c);
 c.THREE.TextureLoader=class{load(){return new c.THREE.Texture()}};
 c.THREE.WebGLRenderer=class{constructor(){constructed++;if(mode==='constructor')throw Error('GPU unavailable');renderer=this;this.domElement=element();this.debug={};this.shadowMap={};this.lost=false;}
 setPixelRatio(){if(mode==='setup')throw Error('allocation failed')}
 getContext(){return {isContextLost:()=>this.lost}}dispose(){this.disposed=true}
 };
 vm.runInContext(worldSource,c);
 const api=c.Fishman3D,result=api.attach({state(){return {scene:'menu',players:[]}},notify(){}});
 return {api,result,stage,docRoot,top,renderer,constructed};
}
for(const failure of ['constructor','setup']){
 const w=world(failure);assert.equal(w.result,false);assert.equal(w.api.active,false);assert.equal(w.stage.classList.contains('world3d'),false);assert.equal(w.docRoot.classList.contains('world3d-enabled'),false);assert.ok(w.top.children.some(e=>e.textContent==='Compatibility graphics'));
 if(failure==='setup')assert.equal(w.renderer.disposed,true);
}
{
 const w=world('constructor','?view=classic');assert.equal(w.constructed,0,'compatibility mode must not touch WebGL');assert.equal(w.result,false);
}
{
 const w=world('ok');assert.equal(w.result,true);assert.equal(w.stage.classList.contains('world3d'),false,'never hide original before first rendered frame');assert.equal(w.renderer.domElement.hidden,true);assert.equal(w.api.render(.016),false,'menu uses original renderer');
 w.renderer.lost=true;assert.equal(w.api.render(.016),false);assert.equal(w.api.active,false);assert.equal(w.stage.classList.contains('world3d'),false);
}
// Even an unrelated gameplay exception must leave a recovery screen and a live loop.
{
 const main=scripts.find(s=>s.includes('function drawFrame(now)'));
 const source=main.slice(main.indexOf('function drawFrame(now)'),main.indexOf('function command(doit)'));
 let scheduled=0,screen='',disabled=false;
 const c={g:null,frameFaulted:false,musicFault:false,workshopFrame(){throw Error('test frame fault')},window:{FishmanRuntime:{report(){}},Fishman3D:{setActive(v){disabled=!v}}},document:{querySelector(){return element()},getElementById(){return element()}},scene:'playing',resetStick(){},held:{},keys:{},cv:{width:1000,height:620},c:{setTransform(){}},W:1000,H:620,drawSyncedFrame(){},localDraw(){},showScreen(s){screen=s},requestAnimationFrame(){scheduled++}};
 vm.createContext(c);vm.runInContext(source,c);c.drawFrame(16);assert.equal(scheduled,1);assert.equal(c.frameFaulted,true);assert.equal(c.scene,'paused');assert.ok(disabled);assert.match(screen,/Retry checkpoint/);assert.match(screen,/Compatibility mode/);c.drawFrame(32);assert.equal(scheduled,2);
}
// Loader must wait for the real, same-origin game, and offer a GPU-free retry.
{
 const ids=Object.fromEntries(['game-frame','launch','launch-title','launch-status','retry','compatibility','direct'].map(k=>[k,element()]));
 ids['game-frame'].contentWindow={};const listeners={};let cleared=0;
 const c={document:{getElementById(n){return ids[n]}},location:{href:'https://example.test/v35-future-3d/',origin:'https://example.test',search:''},URL,URLSearchParams,clearTimeout(){cleared++},setTimeout(){return 1},addEventListener(n,f){listeners[n]=f}};c.window=c;
 vm.runInNewContext(boot,c);assert.equal(ids.launch.hidden,false);assert.match(ids['game-frame'].src,/game\.html\?build=/);
 const msg={source:ids['game-frame'].contentWindow,origin:c.location.origin,data:{type:'fishman-ready'}};
 listeners.message({...msg,origin:'https://elsewhere.test'});assert.equal(ids.launch.hidden,false);
 listeners.message({...msg,source:{}});assert.equal(ids.launch.hidden,false);
 listeners.message(msg);assert.equal(ids.launch.hidden,true);assert.ok(cleared);
 ids.compatibility.onclick();assert.equal(ids.launch.hidden,false);assert.match(ids['game-frame'].src,/view=classic/);
 listeners.message({...msg,data:{type:'fishman-startup-error'}});assert.equal(ids.launch.hidden,false);assert.equal(ids.launch.className,'error');
}
console.log('PASS: inline and external scripts; local assets; canvas compatibility; WebGL startup/setup/context loss; frame recovery; safe launcher messages.');
