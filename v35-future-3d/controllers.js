/* Fishman • One assignment table for adventure, the Workshop and Rider World. */
(() => {
 'use strict';
 const names=['a','b','x','y','lb','rb','lt','rt','view','menu','ls','rs','up','down','left','right'];
 const display=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→'];
 const key='fishman.controllerSeats.v1';
 const players=[0,1,2,3],choice=players.map(()=>'auto');
 const seats=players.map(()=>null),recent=players.map(()=>null),states=[],old=[],nav=[],heldBack=[];
 let devices=[],issue='',dirty=true,revision=0,saved=true,panel=null;
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 const ref=p=>({index:p.index,id:String(p.id||'')});
 const same=(a,b)=>a&&b&&a.index===b.index&&a.id===b.id;
 const manual=i=>typeof choice[i]==='object';
 try{
  const prefs=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(prefs))for(const i of players){
   const v=prefs[i];
   if(v==='off'||v&&valid(v.index)&&typeof v.id==='string'&&v.id.length<=1024)choice[i]=v
  }
 }catch{}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(choice));saved=true}catch{saved=false}
 }
 function pressed(p,k){
  const b=p?.buttons?.[k];
  return !!b?.pressed||(typeof b==='number'?b:b?.value||0)>((k===6||k===7) ? .22 : .5)
 }
 function reset(i,p){
  // The press used to wake a pad or close setup must never press Play.
  old[i]=[];nav[i]=0;states[i]=null;
  heldBack[i]=names.map((_,k)=>pressed(p,k))
 }
 function scan(){
  let list=[],reason='';
  try{
   if(typeof navigator.getGamepads!=='function')reason='This browser cannot read controllers. Try a current browser with gamepad support.';
   else list=Array.from(navigator.getGamepads()||[]).filter(p=>p&&p.connected!==false&&valid(p.index)&&p.buttons&&p.axes)
  }catch{reason='Gamepad access is blocked. Open the public game link directly and allow controller access.'}
  if(!dirty&&issue===reason&&devices.length===list.length&&list.every((p,i)=>same(p,devices[i]))){
   devices=list;return
  }
  devices=list;issue=reason;dirty=false;revision++;
  const next=players.map(()=>null),pool=new Map(list.map(p=>[p.index,p]));
  function take(i,p){
   if(next[i]||!p||!pool.has(p.index))return;
   next[i]=ref(p);pool.delete(p.index)
  }
  // Existing connections stay put even when another device disappears.
  for(const i of players)if(seats[i]&&same(seats[i],pool.get(seats[i].index)))take(i,pool.get(seats[i].index));
  // Restore exact slots first. An unplugged pad can come back with a new browser index.
  for(const pinned of [true,false]){
   for(const exact of [true,false])for(const i of players){
    if(next[i]||choice[i]==='off'||manual(i)!==pinned)continue;
    const hint=pinned?choice[i]:recent[i];
    if(hint)take(i,list.find(p=>pool.has(p.index)&&p.id===hint.id&&(!exact||p.index===hint.index)))
   }
  }
  for(const i of players)if(!next[i]&&choice[i]==='auto')take(i,pool.values().next().value);
  let changed=false;
  for(const i of players){
   const link=next[i];
   if(!same(seats[i],link)&&(seats[i]||link))reset(i,link&&list.find(p=>p.index===link.index));
   seats[i]=link;
   if(!link)continue;
   recent[i]=link;
   if(manual(i)&&!same(link,choice[i])){choice[i]=link;changed=true}
  }
  if(changed)persist()
 }
 function raw(i){return seats[i]?devices.find(p=>same(p,seats[i]))||null:null}
 function seat(i){scan();return panel?.open?null:raw(i)}
 function inspect(){scan();return seats.map(p=>p?.index??null)}
 function setSeat(i,value){
  scan();if(!players.includes(i))return false;
  if(value==='auto'||value==='off'){
   // Auto after keyboard-only may reclaim a spare pad from a later auto slot.
   // Never displace a manually selected device or an earlier active player.
   if(value==='auto'&&!seats[i]&&!devices.some(p=>!seats.some(s=>same(s,p)))){
    const j=[3,2,1].find(k=>k>i&&choice[k]==='auto'&&seats[k]);
    if(j!==undefined){seats[i]=seats[j];seats[j]=recent[j]=null;reset(j,null)}
   }
   choice[i]=value;
   if(value==='off')seats[i]=null;
   recent[i]=seats[i];reset(i,raw(i))
  }else{
   const p=devices.find(d=>d.index===value);if(!p)return false;
   const owner=seats.findIndex(s=>same(s,p));
   if(owner>=0&&owner!==i){
    const displaced=raw(i);
    choice[owner]=manual(owner)&&displaced?ref(displaced):'auto';
    seats[owner]=recent[owner]=displaced?ref(displaced):null;
    reset(owner,displaced)
   }
   choice[i]=seats[i]=recent[i]=ref(p);reset(i,p)
  }
  dirty=true;scan();persist();return true
 }
 function automatic(){
  for(const i of players){choice[i]='auto';seats[i]=recent[i]=null;reset(i,null)}
  dirty=true;scan();persist()
 }
 function axis(x=0,y=0){
  const d=Math.hypot(x,y);if(!Number.isFinite(d)||d<.19)return{x:0,y:0};
  const n=Math.min(1,(d-.19)/.81);return{x:x/d*n,y:y/d*n}
 }
 function button(i,p,k){
  const on=pressed(p,k);
  if(!on)heldBack[i][k]=false;
  return on&&!heldBack[i][k]
 }
 function pollSeat(i){
  const p=seat(i);
  if(!p)return states[i]={connected:false,left:axis(),right:axis(),down:{},pressed:[],fire:false,nav:0};
  const down={},taps=[];
  names.forEach((name,k)=>{
   const hit=button(i,p,k);down[name]=hit;
   if(hit&&!old[i][k])taps.push(name);old[i][k]=hit
  });
  const left=axis(p.axes[0],p.axes[1]),right=axis(p.axes[2],p.axes[3]);
  if(Math.hypot(left.x,left.y)<.05){
   left.x=+down.right-+down.left;left.y=+down.down-+down.up;
   const len=Math.max(1,Math.hypot(left.x,left.y));left.x/=len;left.y/=len
  }
  const a=left.y>.6?1:left.y<-.6?-1:0,dir=a!==nav[i]?a:0;nav[i]=a;
  return states[i]={connected:true,index:p.index,id:p.id,left,right,down,pressed:taps,fire:down.rt,nav:dir}
 }
 function release(){
  scan();for(const i of players)reset(i,raw(i))
 }
 function playSeats(){
  scan();
  return players.map(i=>{
   const p=raw(i);if(!p||panel?.open)return null;
   // Rider uses held buttons as well as edges. Do not retain native objects between frames.
   const buttons=names.map((_,k)=>({pressed:button(i,p,k)}));
   return {id:p.id,index:p.index,axes:p.axes,buttons}
  })
 }
 window.FishmanGamepad={
  isDown(i,k){const p=seat(i);return !!p&&button(i,p,k)},
  seat,inspect,axis,pollSeat,poll:()=>pollSeat(0),current:()=>states[0]||{},setSeat,playSeats,release,
  isOpen:()=>!!panel?.open,open:openSetup,version:'v55',
  rumble(kind){try{seat(0)?.vibrationActuator?.playEffect('dual-rumble',{duration:kind==='hit'?180:65,strongMagnitude:.2,weakMagnitude:.25})?.catch(()=>{})}catch{}}
 };
 for(const name of ['gamepadconnected','gamepaddisconnected'])window.addEventListener(name,()=>{
  dirty=true;scan()
 });
 window.addEventListener('focus',release);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)release()});
 // Keep native focus, dropdown navigation and Escape inside the topmost dialog.
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  if(panel?.open)e.stopImmediatePropagation()
 },true);
 function openSetup({player=1,notice='',onDone}={}){
  if(panel?.open)return;
  scan();
  const box=panel=document.createElement('dialog');
  box.id='padSetup';box.setAttribute('aria-labelledby','padHeading');
  box.innerHTML=`
   <div class="padTop"><h2 id="padHeading">Controllers</h2><strong id="padTotal"></strong></div>
   <p>Connect by USB or Bluetooth, then press a button to wake each controller. Pick a device or choose <b>Link</b> and press <b>A</b> on that controller.</p>
   <div class="padRows"></div>
   <p id="padStatus" role="status"></p>
   <div id="padTest"><h3>Live test</h3><div id="padList"></div></div>
   <p class="padHint">D-pad ↑ ↓ selects a player · A links · Menu finishes</p>
   <div class="padActions"><button id="padScan">Rescan</button><button id="padReset">Reset to Auto</button><button id="padDone">Done</button></div>`;
  document.body.append(box);
  const el=s=>box.querySelector(s),line=el('#padStatus'),list=el('#padList');
  const label=p=>'#'+(p.index+1)+' · '+(p.id||'Gamepad');
  let target=-1,cursor=Math.max(0,player-1),view=-1,frame=0,ended=false;
  const before=new Map(),lamps=new Map();
  function note(text){
   line.textContent=text+(!saved?' Changes last until the page closes.':'')
  }
  function arm(i){
   if(i>=0)cursor=i;
   target=i;
   rows.forEach(({row,link},n)=>{
    const active=n===i;
    row.classList.toggle('listening',active);
    link.textContent=active?'Cancel':'Link';
    link.setAttribute('aria-pressed',String(active))
   });
   note(i>=0?'P'+(i+1)+' · Press A on the controller you want.':'Keyboard and touch controls stay available.');
   if(i>=0)rows[i].row.scrollIntoView({block:'nearest'})
  }
  function select(i,v){
   arm(-1);
   if(!setSeat(i,v)){note('That controller has disconnected. Press a button to reconnect.');return}
   update();
   note('P'+(i+1)+' · '+(v==='auto'?'Automatic selection':v==='off'?'Keyboard and touch only':'Linked to '+label(raw(i))))
  }
  const rows=players.map(i=>{
   const row=document.createElement('div');row.className='padRow';
   row.innerHTML='<b>P'+(i+1)+'</b><div><select aria-label="P'+(i+1)+' controller"></select><small></small></div><button aria-label="Link P'+(i+1)+' by pressing A">Link</button>';
   const pick=row.querySelector('select'),link=row.querySelector('button'),status=row.querySelector('small');
   pick.onchange=()=>{if(pick.value!=='wait')select(i,/^\d+$/.test(pick.value)?Number(pick.value):pick.value)};
   link.onclick=()=>arm(i===target?-1:i);
   el('.padRows').append(row);
   return {row,pick,link,status}
  });
  function update(){
   if(view===revision)return;
   view=revision;
   el('#padTotal').textContent=devices.length+' connected';
   for(const i of players){
    const {row,pick,status}=rows[i],pad=raw(i),pin=manual(i);
    pick.replaceChildren();
    function option(v,name){
     const o=document.createElement('option');o.value=String(v);o.textContent=name;pick.append(o)
    }
    option('auto','Auto');option('off','Keyboard / touch only');
    for(const device of devices)option(device.index,label(device));
    if(pin&&!pad)option('wait','Offline · '+choice[i].id);
    pick.value=pin?String(pad?.index??'wait'):choice[i];
    row.classList.toggle('linked',!!pad);
    status.textContent=pad?(pin?'Linked · '+label(pad):label(pad)):pin?'Disconnected · waiting to reconnect':choice[i]==='off'?'No gamepad assigned':'Waiting for a controller';
    status.title=status.textContent
   }
   list.replaceChildren();lamps.clear();
   if(!devices.length)list.textContent=issue||'No controller detected. Press a button while the game is in focus, then choose Rescan.';
   for(const p of devices){
    const tile=document.createElement('div');
    tile.innerHTML='<span></span><strong>Ready</strong>';
    const name=tile.querySelector('span');name.textContent=label(p);name.title=name.textContent;
    list.append(tile);lamps.set(p.index,{tile,text:tile.querySelector('strong'),until:0})
   }
   for(const k of before.keys())if(!devices.some(p=>p.index===k))before.delete(k)
  }
  function finish(){
   if(ended)return;
   ended=true;cancelAnimationFrame(frame);release();
   if(box.open)box.close();
   box.remove();panel=null;onDone?.()
  }
  function watch(now){
   if(ended)return;
   scan();update();
   for(const p of devices){
    const last=before.get(p.index)||[],down=names.map((_,k)=>pressed(p,k));
    const tap=k=>down[k]&&!last[k],lamp=lamps.get(p.index);
    const cmds=display.filter((_,k)=>down[k]);
    if(Math.hypot(p.axes[0]||0,p.axes[1]||0)>.23)cmds.push('L stick');
    if(Math.hypot(p.axes[2]||0,p.axes[3]||0)>.23)cmds.push('R stick');
    if(cmds.length){
     lamp.until=now+380;
     const text=cmds.slice(0,4).join(' + ');if(lamp.text.textContent!==text)lamp.text.textContent=text
    }else if(now>lamp.until&&lamp.text.textContent!=='Ready')lamp.text.textContent='Ready';
    lamp.tile.classList.toggle('testing',now<lamp.until);
    before.set(p.index,down);
    if(tap(9)&&last.length)return finish();
    if(tap(12)||tap(13))arm(target<0?cursor:(target+(tap(13)?1:3))%4);
    else if(target>=0&&tap(0))select(target,p.index);
    else if(target>=0&&tap(1))arm(-1)
   }
   frame=requestAnimationFrame(watch)
  }
  box.oncancel=e=>{e.preventDefault();finish()};
  box.onclose=finish;
  el('#padDone').onclick=finish;
  el('#padReset').onclick=()=>{automatic();arm(-1);update();note('Automatic selection restored for every player.')};
  el('#padScan').onclick=()=>{
   dirty=true;scan();update();
   if(target<0)note(issue||(devices.length?'Scan complete. Press a button to identify each pad.':'Still waiting. Check USB or Bluetooth, then press a button.'))
  };
  for(const p of devices)before.set(p.index,names.map((_,k)=>pressed(p,k)));
  arm(-1);if(notice)note(notice);
  update();box.showModal();
  rows[cursor].pick.focus({preventScroll:true});
  frame=requestAnimationFrame(watch)
 }
})();
