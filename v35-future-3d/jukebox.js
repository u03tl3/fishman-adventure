(()=>{
'use strict';
const groups=['Gauntlet','Classic','Aquarium','Twin Tides','Adventure','Overdrive'];
const records=[
 ['Pulse Rush','pulse-rush-reactor'],['Pulse Rush Turbo','pulse-rush-turbo'],['Pulse Rush Classic','pulse-rush'],['Fin Frenzy','fin-frenzy'],['Void Surge','void-surge'],['Nova Overdrive','nova-overdrive'],
 ['Skybolt Rally','skybolt-rally'],['Stellar Breaker','stellar-breaker-v2'],['Photon Sprint','photon-sprint'],
 ['Hyperdrive Tower','hyperdrive-tower'],['Photon Gauntlet','868814eebf0da11b916a'],['Tower Rush','../v35-3d/assets/gauntlet-original'],
 ['Title Screen','menu',1],['Ocean','ocean',1],['Science Lab','science',1],['Jungle','jungle',1],
 ['City','city',1],['Boss Battle','boss',1],['Submarine','submarine',1],['Victory','victory',1],
 ['Aquarium','aquarium',2],['Aquarium Boss','aquarium-boss',2],['Tide','twin-tide',3],['Storm','twin-storm',3],
 ['Harbor Hop','harbor-hop',4],['Canopy Capers','canopy-capers',4],['Coral Current','coral-current',4],
 ['Neon Express','neon-express',4],['Citadel Flight','citadel-flight',4],['Reactor Riot','reactor-riot',4],['Starbound','starbound-overdrive'],['Starbound Classic','starbound',4],['Starbound Turbo','starbound-turbo'],
 ['Hyperdrive Reignition','hyperdrive-reignition',5],
 ['Riftbreaker','riftbreaker',5],
 ['Skyline Champions','skyline-champions',5],
 ['Pixel Panic','pixel-panic',5],
 ['Midnight Dynamo','midnight-dynamo',5],
 ['Inferno Circuit','inferno-circuit',5],
 ['Clockwork Comet','clockwork-comet',5],
 ['Tsunami Strike','tsunami-strike',5],
 ['Supernova Sunrise','supernova-sunrise',5]
].map(([name,key,group=0],i)=>({name,group,version:['V35 3D','V16 · V17 · V19 · V24 · V25 · V35 · V36','V22 · V22.1','Twin Tides','V35 · Adventure','V35 · Overdrive'][group],
 url:(key.startsWith('../')?key:'assets/'+(group===1||group===2?'classics/':'')+key)+'.mp3'+(key==='hyperdrive-reignition'?'?v=39':''),i}));
const box=document.createElement('dialog');
box.id='jukebox';box.setAttribute('aria-label','Fishman jukebox');
box.innerHTML=`
<style>
#jukebox{width:min(720px,96vw);height:min(680px,94dvh);max-height:96vh;max-width:96vw;padding:0;border:1px solid #46ecff;background:#061528;color:white;box-shadow:0 12px 80px #00102a;border-radius:22px;touch-action:pan-y}
#jukebox::backdrop{background:#010818dc;backdrop-filter:blur(6px)}
#jukebox[open]{display:flex;flex-direction:column}
#jukebox *{box-sizing:border-box}
#jukebox header,#jukebox nav,#jukebox footer,#jukebox section{display:flex;align-items:center;gap:8px;flex-shrink:0}
#jukebox header{background:radial-gradient(ellipse at 70% 0%,#39307d,transparent 65%),#0b354a;padding:16px}
#jukebox header div{flex:1}
#jukebox strong{font:900 clamp(19px,4vw,27px)/1.2 system-ui}
#jukebox small{display:block;color:#81f5ef;font:700 11px/1.5 system-ui;letter-spacing:1px}
#jukebox button{background:#132f48;color:white;min-width:0;margin:0;padding:10px 12px;box-shadow:none;border:1px solid #34627a;border-radius:12px;cursor:pointer;font:750 14px system-ui;letter-spacing:0;text-transform:none;touch-action:manipulation;white-space:nowrap;min-height:40px}
#jukebox button:hover,#jukebox button:focus-visible{border-color:#fff}
#jukebox button[aria-pressed=true],#jukebox button[data-cmd=play]{background:#69f7e9;color:#03192d}
#jukebox nav{touch-action:pan-x;overflow-x:auto;padding:10px;gap:5px}
#jukebox nav button{flex:none;padding:7px 10px;font-size:12px}
#jukebox main{overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;flex:1;min-height:56px;padding:0 10px 12px}
#jukebox main button{display:flex;align-items:center;gap:12px;width:100%;margin-bottom:5px;background:#0b2138;border-color:transparent;text-align:left;touch-action:pan-y}
#jukebox main button[aria-current=true]{border-color:#65fbea;background:linear-gradient(100deg,#145560,#222a61)}
#jukebox main span{color:#94bad4;font:700 12px monospace}
#jukebox main b{flex:1;white-space:normal;overflow-wrap:anywhere}
#jukebox main i{color:#add0e4;font:600 11px system-ui}
#jukebox section{padding:10px 16px 0;border-top:1px solid #215471;font:600 12px monospace}
#jukebox input{flex:1;width:40px;accent-color:#69f7e9;touch-action:none}
#jukebox footer{padding:10px 12px 14px;justify-content:center;gap:6px}
#jukebox footer button{font-size:13px;padding:9px}
#jukebox .disc{display:grid;place-items:center;border-radius:50%;height:54px;width:54px;flex:none;background:repeating-radial-gradient(circle,#173650 0 3px,#0b2039 4px 5px);border:2px solid #81f5ef;color:#ffdf83;font-size:26px}
#jukebox.playing .disc{animation:finspin 4s linear infinite}
@keyframes finspin{to{transform:rotate(360deg)}}
@media(max-height:460px){#jukebox header,#jukebox nav,#jukebox footer{padding:4px 10px}#jukebox .disc{display:none}#jukebox header strong{font-size:17px}#jukebox section{padding-top:2px}}
@media(max-width:470px){#jukebox main button{gap:7px}#jukebox footer button{font-size:12px;padding:6px}#jukebox footer{gap:4px}#jukebox main i{font-size:10px}}
#jukebox .choice{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding:0 10px 10px}
#jukebox .choice button{font-size:13px;min-height:36px;padding:7px 10px}
#jukebox .choice button[data-cmd=pin]{background:#ffdc7f;color:#112039}
#jukebox .choice button[data-cmd=auto]{background:#76f6df;color:#092751}#jukebox .choice small{color:#abdfff;letter-spacing:0}
@media(max-height:460px){#jukebox .choice{padding:0 2px 3px}#jukebox .choice button{min-height:30px;padding:4px 8px}}
</style>
<header><span class="disc">♫</span><div aria-live="polite"><small>FISHMAN JUKEBOX</small><strong></strong><small id="jbVersion"></small></div><button data-cmd="exit" aria-label="Close jukebox">✕</button></header>
<nav aria-label="Albums"></nav>
<div class="choice"><button data-cmd="pin">♫ Play in game</button><button data-cmd="auto">Jukebox Off · Level music</button><small id="jbChoice"></small></div><main aria-label="Tracks"></main>
<section><span>0:00</span><input aria-label="Song position" type="range" min="0" max="1" step=".1" value="0"><span>0:00</span></section>
<footer><button data-cmd="shuffle" aria-pressed="false">Shuffle</button><button data-cmd="prev" aria-label="Previous song">◀◀</button><button data-cmd="play">▶ Play</button><button data-cmd="next" aria-label="Next song">▶▶</button><button data-cmd="repeat" aria-pressed="false">Repeat</button></footer>`;
document.body.append(box);
const el=s=>box.querySelector(s),audio=new Audio(),seek=el('input'),list=el('main'),play=el('[data-cmd=play]');
let current=0,album=-1,pool=records,shuffle=false,restore=null,run=0;
const storage='fishman.jukebox.song';
let selected=null,repeat=false,decision='';
try{
 let saved=localStorage.getItem(storage);
 if(!localStorage.getItem(storage+'.r33')){
  if(saved==='assets/starbound.mp3'){
   saved='assets/starbound-turbo.mp3';
   localStorage.setItem(storage,saved);
  }
  localStorage.setItem(storage+'.r33','1');
 }
 // Carry existing Pulse Rush selections forward once. Classic remains selectable.
 if(saved==='assets/pulse-rush.mp3'&&!localStorage.getItem(storage+'.r29')){
  saved='assets/pulse-rush-turbo.mp3';
  localStorage.setItem(storage,saved);
 }
 localStorage.setItem(storage+'.r29','1');
 if(saved==='assets/pulse-rush-turbo.mp3'&&!localStorage.getItem(storage+'.r30')){
  saved='assets/pulse-rush-reactor.mp3';
  localStorage.setItem(storage,saved);
 }
 localStorage.setItem(storage+'.r30','1');
 if(!localStorage.getItem(storage+'.r34')){
  if(saved==='assets/starbound-turbo.mp3'){
   saved='assets/starbound-overdrive.mp3';
   localStorage.setItem(storage,saved);
  }
  localStorage.setItem(storage+'.r34','1');
 }
 selected=records.find(r=>r.url===saved||r.url.split('?')[0]===saved?.split('?')[0])||null;
}catch{}
const offButton=document.getElementById('jukeboxOff');
function updateMode(){if(offButton)offButton.hidden=!selected}
updateMode();
function choose(item){
 selected=item;updateMode();
 try{if(item)localStorage.setItem(storage,item.url);else localStorage.removeItem(storage);}catch{}
}
function off(){
 ++run;audio.pause();audio.loop=false;choose(null);
}
window.FishmanPlaylist={
 off,
 get selected(){return selected;},get open(){return box.open;},
 get playing(){return !audio.paused&&audio.readyState>=2;},
 play(){
  if(!selected||box.open)return;
  if(audio.getAttribute('src')!==selected.url)audio.src=selected.url;
  audio.loop=true;
  if(audio.paused)audio.play().catch(()=>{});
 },
 pause(){if(!box.open)audio.pause();}
};
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function sync(){
 const d=Number.isFinite(audio.duration)?audio.duration:0;
 seek.max=d||1;seek.value=audio.currentTime;seek.disabled=!d;
 el('section span').textContent=time(audio.currentTime);el('section span:last-child').textContent=time(d);
 play.textContent=audio.paused?'▶ Play':'Ⅱ Pause';box.classList.toggle('playing',!audio.paused);
}
function show(){
 const item=records[current];
 el('#jbChoice').textContent=selected?'Pinned · '+selected.name:'Jukebox off · Level music on';
 el('[data-cmd=auto]').setAttribute('aria-pressed',String(!selected));
 el('strong').textContent=item.name;el('#jbVersion').textContent=item.version;
 for(const b of list.children)b.setAttribute('aria-current',String(+b.dataset.song===current));
 sync();
}
function filter(n){
 album=n;pool=records.filter(r=>n<0||r.group===n);
 el('nav').innerHTML=[-1,5,4,0,1,2,3].map(i=>'<button data-group="'+i+'" aria-pressed="'+(i===album)+'">'+(i===-1?'All · '+records.length:groups[i])+'</button>').join('');
 list.innerHTML=pool.map(r=>'<button data-song="'+r.i+'"><span>'+String(r.i+1).padStart(2,'0')+'</span><b>'+r.name+'</b><i>'+groups[r.group]+'</i> ▷</button>').join('');
 list.scrollTop=0;show();
}
function start(i){
 if(!box.open)return;
 const token=++run;
 if(i!==undefined){current=i;audio.src=records[i].url;list.querySelector('[data-song="'+i+'"]')?.scrollIntoView({block:'nearest'});}
 show();audio.play().catch(()=>{if(token===run&&box.open){sync();el('#jbVersion').textContent='Tap Play to retry or choose another tune';}});
}
function skip(step){
 const at=pool.findIndex(r=>r.i===current);
 const delta=shuffle&&pool.length>1?1+Math.floor(Math.random()*(pool.length-1)):step;
 start(pool[at<0?(step<0?pool.length-1:0):(at+delta+pool.length)%pool.length].i);
}
for(const type of ['play','pause','timeupdate','loadedmetadata','durationchange'])audio.addEventListener(type,sync);
audio.onended=()=>{if(box.open)skip(1)};seek.oninput=()=>{audio.currentTime=+seek.value;sync()};
box.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.song!==undefined)return start(+b.dataset.song);
 if(b.dataset.group!==undefined)return filter(+b.dataset.group);
 switch(b.dataset.cmd){
 case 'pin':choose(records[current]);decision='pin';audio.loop=true;if(audio.paused)start();box.close();break;
 case 'auto':{
  // Switch inside the tap event so mobile audio can start immediately.
  const resume=restore;restore=null;decision='auto';box.close();
  if(resume)resume(decision);else off();
  break;
 }
 case 'exit':box.close();break;
 case 'prev':skip(-1);break;
 case 'next':skip(1);break;
 case 'play':if(audio.paused)start();else audio.pause();break;
 case 'shuffle':shuffle=!shuffle;b.setAttribute('aria-pressed',String(shuffle));break;
 case 'repeat':repeat=!repeat;audio.loop=repeat;b.setAttribute('aria-pressed',String(audio.loop));break;
 }
};
box.addEventListener('keydown',e=>e.stopPropagation());
box.onclose=()=>{
 run++;
 if(!selected||current!==selected.i)audio.pause();
 restore?.(decision);restore=null;
};
window.openFishmanJukebox=done=>{restore=done;decision='';audio.loop=repeat;
 if(selected)current=selected.i;
 box.showModal();filter(-1);
 if(selected&&audio.getAttribute('src')===selected.url)start();else start(current);};
})();
