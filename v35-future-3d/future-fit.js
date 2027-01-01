/* One full-window stage for the adventure, the lab and Rider World. */
(()=>{'use strict';
const doc=document,root=doc.documentElement,byId=id=>doc.getElementById(id);
const head=doc.querySelector('.shell > .head'),tools=head?.querySelector('.top-actions'),overlay=byId('overlay');
if(!head||!tools||!overlay)return;
const reset=()=>{window.dispatchEvent(new Event('fishman-reset-input'));window.FishmanGamepad?.release?.()};
const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
const fullIcon=icon('<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>');
const gamepad=icon('<path d="M7 5h10c3 0 5 7 5 12 0 3-3 3-5 0l-2-2H9l-2 2c-2 3-5 3-5 0C2 12 4 5 7 5Z"/><path d="M6 10h4M8 8v4m7-1h.1m2.8-2h.1"/>');
const nav=doc.createElement('nav');
nav.id='displayBar';nav.setAttribute('aria-label','Game and display');
nav.innerHTML='<button type="button" data-fullscreen>'+fullIcon+'<span data-fs-label>Full screen</span></button>'+
 '<button type="button" id="toolsToggle" aria-expanded="false" aria-controls="gameTools" title="Tools" aria-label="Tools">'+
 icon('<path d="M3 6h6m4 0h8M3 18h10m4 0h4M3 12h1m4 0h13"/><circle cx="11" cy="6" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>')+'<span>Tools</span></button>';
const menu=byId('menuBtn');
menu.innerHTML=icon('<path d="M8 5v14M16 5v14" stroke-width="4"/>')+'<span>Menu</span>';
menu.setAttribute('aria-label','Menu');menu.title='Menu';
nav.prepend(menu);
head.prepend(nav);tools.id='gameTools';
const toggle=byId('toolsToggle');
const padBtn=doc.createElement('button');padBtn.type='button';padBtn.setAttribute('data-pad-options','');
padBtn.innerHTML=gamepad+'Touch controls';
tools.prepend(padBtn);
function showTools(open){
 tools.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
}
const roomy=matchMedia('(min-width:520px)');
function syncAddPlayer(){
 const add=byId('addPlayerBtn');
 if(roomy.matches&&!root.classList.contains('is-playing'))nav.prepend(add);
 else tools.insertBefore(add,byId('removePlayerBtn'));
}
roomy.addEventListener?.('change',syncAddPlayer);
function syncScene(){
 const playing=overlay.classList.contains('hidden');
 root.classList.toggle('is-playing',playing);
 syncAddPlayer();
 menu.title=playing?'Pause game':'Menu';
 menu.setAttribute('aria-label',menu.title);
 showTools(false);
}
new MutationObserver(syncScene).observe(overlay,{attributes:true,attributeFilter:['class']});syncScene();
toggle.addEventListener('click',()=>showTools(tools.hidden));
doc.addEventListener('pointerdown',e=>{if(!tools.hidden&&!head.contains(e.target))showTools(false)},true);
tools.addEventListener('click',e=>{
 if(e.target.closest('button,a')&&!e.target.closest('#soundBtn,#addPlayerBtn,#removePlayerBtn,#jukeboxOff'))showTools(false);
});
const notice=doc.createElement('div');notice.id='displayNotice';notice.setAttribute('role','status');notice.hidden=true;
let noticeTimer;
function notify(msg){
 clearTimeout(noticeTimer);
 (doc.querySelector('#rider[open]')||doc.body).append(notice);
 notice.textContent=msg;notice.hidden=false;
 noticeTimer=setTimeout(()=>{notice.hidden=true},5000);
}
// The launcher owns the same-origin frame. Promoting it keeps the Rider and
// Workshop dialogs above the game on browsers with a separate fullscreen layer.
const frame=window.frameElement;
const surface=frame?.id==='game-frame'?frame:root;
const owner=surface.ownerDocument;
const isFull=()=>!!(owner.fullscreenElement||owner.webkitFullscreenElement||owner.webkitIsFullScreen);
function updateButton(b){
 const active=isFull(),label=active?'Exit full screen':'Full screen';
 b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-label',label);b.title=label;
 const text=b.querySelector('[data-fs-label]');if(text&&text.textContent!==label)text.textContent=label;
}
function syncFull(){
 doc.querySelectorAll('[data-fullscreen]').forEach(updateButton);
 reset();requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
}
owner.addEventListener('fullscreenchange',syncFull);owner.addEventListener('webkitfullscreenchange',syncFull);
window.addEventListener('pagehide',()=>{
 owner.removeEventListener('fullscreenchange',syncFull);owner.removeEventListener('webkitfullscreenchange',syncFull);
});
window.addEventListener('pageshow',e=>{
 if(e.persisted){owner.addEventListener('fullscreenchange',syncFull);owner.addEventListener('webkitfullscreenchange',syncFull);syncFull()}
});
doc.querySelectorAll('[data-fullscreen]').forEach(updateButton);
// Rider recreates its card on pause and between races. Only observe those containers.
function watchRider(rider){
 const card=rider.querySelector('.rwCard');
 const update=()=>rider.querySelectorAll('[data-fullscreen]').forEach(updateButton);
 update();if(card)new MutationObserver(update).observe(card,{childList:true});
}
new MutationObserver(changes=>{
 for(const change of changes)for(const child of change.addedNodes)if(child.id==='rider')watchRider(child);
}).observe(doc.body,{childList:true});
async function fullscreen(){
 showTools(false);notice.hidden=true;
 try{
  if(isFull())await (owner.exitFullscreen||owner.webkitExitFullscreen||owner.webkitCancelFullScreen).call(owner);
  else if(surface.requestFullscreen)await surface.requestFullscreen({navigationUI:'hide'});
  else await (surface.webkitRequestFullscreen||surface.webkitRequestFullScreen).call(surface);
 }catch(err){
  console.warn('Fullscreen unavailable',err?.name,err?.message,owner.fullscreenEnabled);
  const mac=/Mac/.test(navigator.platform),touch=matchMedia('(pointer:coarse)').matches;
  const tip=touch?'Use Add to Home Screen, then open Fishman there for a larger view.':
    mac?'Try Control + Command + F to hide the browser toolbar.':'Try F11 to hide the browser toolbar.';
  notify(isFull()?'Use your browser’s exit full screen control.':'The game already fills this window. '+tip);
 }
}
const prefs=doc.createElement('dialog');prefs.id='touchPrefs';prefs.setAttribute('aria-labelledby','touchTitle');
prefs.innerHTML='<h2 id="touchTitle">'+gamepad+' Touch controls</h2>'+
 '<label class="padCheck"><input id="showPads" type="checkbox" checked>Show on-screen controls</label>'+
 '<label class="padLevel" for="padOpacity">Opacity <output id="padStrength" for="padOpacity"></output></label>'+
 '<input id="padOpacity" type="range" min="15" max="100" step="5" value="70">'+
 '<div class="padSample" aria-hidden="true"><i>B</i><i>A</i></div>'+
 '<footer><button type="button" id="padReset">Reset</button><button type="button" id="padDone">Done</button></footer>';
doc.body.append(prefs);
const slider=byId('padOpacity'),show=byId('showPads'),percent=byId('padStrength');
const saveKey='fishman-touch-visibility';
try{
 const s=JSON.parse(localStorage.getItem(saveKey));
 if(Number.isFinite(s?.opacity))slider.value=s.opacity;
 show.checked=s?.visible!==false;
}catch{}
function apply(save){
 const strength=Number(slider.value);
 root.style.setProperty('--pad-opacity',String(strength/100));
 root.classList.toggle('pads-hidden',!show.checked);
 percent.textContent=strength+'%';slider.disabled=!show.checked;
 if(save)try{localStorage.setItem(saveKey,JSON.stringify({opacity:strength,visible:show.checked}))}catch{}
}
apply(false);
slider.oninput=()=>apply(true);show.onchange=()=>apply(true);
byId('padReset').onclick=()=>{show.checked=true;slider.value=70;apply(true)};
byId('padDone').onclick=()=>prefs.close();
// The Rider lobby can open this dialog with a physical controller.
const hint=doc.createElement('small');hint.textContent='A · Show or hide    ← → · Opacity    B · Done';
hint.style.cssText='display:block;color:#a6e3f7;text-align:center;margin:0 0 12px;white-space:pre-wrap';
prefs.querySelector('footer').before(hint);
let poll=0;
function tuneWithPad(){
 if(!prefs.open)return;
 const slot=window.FishmanGamepad?.playSeats?.().findIndex(Boolean)??-1;
 hint.hidden=slot<0;
 if(slot>=0){
  const k=window.FishmanGamepad.pollSeat(slot).pressed;
  if(k.includes('b')||k.includes('menu')){prefs.close();return}
  if(k.includes('a')){show.checked=!show.checked;apply(true)}
  if(k.includes('left')||k.includes('right')){
   slider.value=Number(slider.value)+(k.includes('left')?-5:5);
   show.checked=true;apply(true);
  }
 }
 poll=requestAnimationFrame(tuneWithPad);
}
prefs.addEventListener('close',()=>{cancelAnimationFrame(poll);reset()});
doc.addEventListener('click',e=>{
 const button=e.target.closest?.('[data-fullscreen],[data-pad-options]');
 if(!button)return;
 e.preventDefault();e.stopPropagation();
 if(button.hasAttribute('data-fullscreen')){fullscreen();return}
 showTools(false);reset();if(!prefs.open){prefs.showModal();tuneWithPad()}
},true);
for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
 if(prefs.open){e.stopImmediatePropagation();return}
 if(event==='keydown'&&e.key==='Escape'&&!tools.hidden){
  e.stopImmediatePropagation();e.preventDefault();showTools(false);toggle.focus();
 }
},true);
})();
