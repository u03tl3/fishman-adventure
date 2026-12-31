/* Rider World · workshop time trial */
window.launchRider=function({slot,grid,stats,machines,Raster,api,exit}){
 const T=window.THREE, {sin,cos,hypot,atan2,PI}=Math, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const ui=document.createElement('dialog');ui.id='rider';ui.setAttribute('aria-label','Rider World');
 ui.innerHTML=`<canvas aria-label="Rider World flight"></canvas>
 <div class="rwTop"><button data-act="exit">‹ Workshop</button><b id="rwZone"></b><span id="rwClock"></span><button data-act="height">Auto height</button><button data-act="pause">Pause</button></div>
 <div class="rwGuide"></div><div class="rwBottom"><div><button data-key="Left">◀</button><button data-key="Right">▶</button></div>
 <div><button data-act="reset">Rejoin +3s</button><button data-key="Boost">Boost</button></div>
 <div><button data-key="Down">↓</button><button data-key="Up">↑</button></div></div>
 <section class="rwCard"></section>`;
 document.body.append(ui);ui.showModal();
 const $=s=>ui.querySelector(s),canvas=$('canvas'),card=$('section'),zone=$('#rwZone'),clock=$('#rwClock'),guide=$('.rwGuide');
 const world=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.15,1150),renderer=new Raster(canvas);
 renderer.quality=2;renderer.setPixelRatio(1);
 world.fog=new T.Fog(0xade9ff,110,650);
 const env={shore:{value:{image:{data:new Uint8Array(1280*1280)}}},t:{value:0},climate:{value:new T.Vector3()},tint:{value:new T.Vector4(0,0,0,0)},festival:{value:0},aurora:{value:.65}};
 world.add(new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({uniforms:env})));
 const start=[0,5,-340],route=[
 [0,6,-426],[18,10,-565],[104,17,-699],[174,9,-826],[185,27,-968],
 [122,65,-1090],[-10,110,-1150],[-173,156,-1110],[-293,132,-990],[-338,88,-825],
 [-279,55,-670],[-210,85,-534],[-181,53,-401],[-107,22,-290],[0,9,-246]
 ];
 const regions=['Prism Sea','Frostspire Pass','Sky Gardens'];
 const ship=machines.craft({grid},slot-1),body=new T.Group();body.add(ship);ship.rotation.y=PI;ship.position.y=-.75;world.add(body);
 const shapes=new Map(),paint=new Map();
 function obj(parent,kind,color,x,y,z,w,h,d,lit=false){
  if(!shapes.has(kind))shapes.set(kind,kind==='ring'?new T.TorusGeometry(1,.052,6,56):kind==='cone'?new T.CylinderGeometry(.02,1,1,9):kind==='rock'?new T.IcosahedronGeometry(1,0):kind==='post'?new T.CylinderGeometry(1,1,1,12):new T.BoxGeometry());
  const id=color+':'+lit;
  if(!paint.has(id))paint.set(id,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
  const o=new T.Mesh(shapes.get(kind),paint.get(id));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 const jets=[];
 for(const side of [-1,1]){
  const pod=new T.Group();body.add(pod);pod.position.set(side*1.03,-.52,1.5);
  for(const [color,r,z] of [[0x183359,.34,0],[0xffb523,.31,.36],[0x37edff,.25,.49]]){
   obj(pod,'post',color,0,0,z,r,z?.18:.65,r,z>.4).rotation.x=PI/2
  }
  const fire=obj(pod,'cone',0x71ffff,0,0,1,.20,1,.2,true);fire.rotation.x=PI/2;jets.push(fire)
 }
 const peaks=[];
 function mountain(x,z,r,h){
  peaks.push({x,z,r,h});
  obj(world,'cone',0x234574,x,h*.5-2,z,r,h+4,r);
  obj(world,'cone',0x5f8cbb,x,h*.67,z,r*.68,h*.66,r*.68);
  obj(world,'cone',0xedffff,x,h*.876,z,r*.27,h*.26,r*.27);
  obj(world,'post',0x42d7d4,x,1,z,r*1.03,3,r*1.03);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   obj(world,'rock',0x27778e,x+cos(a)*r*.86,3,z+sin(a)*r*.86,r*.24,h*.15,r*.24)
  }
 }
 [[-106,-485,60,117],[145,-527,70,146],[288,-774,85,191],[38,-900,97,195],[295,-1068,85,258],[109,-1245,106,267],[-126,-1320,148,290],[-177,-972,97,211],[-456,-1060,99,235],[-502,-783,121,201],[-61,-703,70,125],[-339,-401,70,98],[147,-210,64,100]].forEach(v=>mountain(...v));
 let seed=814;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<38;i++){
  const a=i*2.4,x=cos(a)*850,z=-760+sin(a)*820;
  obj(world,'cone',0x375795,x,0,z,116,200+rand()*520,116);
  obj(world,'rock',0xffffff,x*.74,165+rand()*120,z,85,9,38)
 }
 function palace(x,y,z,r){
  obj(world,'cone',0x284078,x,y-r*.61,z,r,r*1.24,r).rotation.z=PI;
  obj(world,'post',0xffc460,x,y,z,r,2,r);
  obj(world,'post',0x39e8e4,x,y+1.6,z,r*.97,1.3,r*.97,true);
  obj(world,'post',0x188c80,x,y+3,z,r*.94,2,r*.94);
  for(let j=0;j<7;j++){
   const a=j*2.4,X=x+cos(a)*r*.63,Z=z+sin(a)*r*.63,h=r*(.45+rand());
   obj(world,'post',0xe8f7ff,X,y+h/2+3,Z,r*.12,h,r*.12);
   obj(world,'cone',0x18b9ff,X,y+h+r*.19+3,Z,r*.15,r*.4,r*.15,true);
   obj(world,'post',0xffb449,X,y+h+3,Z,r*.16,2,r*.16)
  }
  obj(world,'ring',0xffe177,x,y+r*.73,z,r*1.1,r*1.1,r*.56,true).rotation.x=PI*.44
 }
 for(const v of [[-65,1,-390,25],[95,1,-458,30],[76,1,-790,32],[-368,46,-564,49],[-112,88,-570,34],[-275,112,-443,41],[-87,55,-361,29],[65,1,-279,29],[-27,188,-1007,38]])palace(...v);
 const gates=route.map(([x,y,z],i)=>{
  const g=new T.Group(),prev=route[i-1]||start;g.position.set(x,y,z);g.rotation.y=atan2(prev[0]-x,prev[2]-z);world.add(g);
  const r=10;
  obj(g,'ring',0x17224a,0,0,0,r+1.1,r+1.1,17);
  obj(g,'ring',0x24eeff,0,0,.7,r-.4,r-.4,7,true);
  const rim=obj(g,'ring',0xffc441,0,0,.85,r+.9,r+.9,10,true);
  const marks=new T.Group();g.add(marks);
  for(let k=0;k<8;k++){
   const a=k*PI/4;
   obj(marks,'box',0xfff9c5,cos(a)*11.5,sin(a)*11.5,1.2,2.4,.74,1,true).rotation.z=a
  }
  return {g,rim,marks,nx:sin(g.rotation.y),nz:cos(g.rotation.y)}
 });
 const base=28+Math.min(11,stats.fans*2+stats.rockets*3+stats.wings+stats.jets),
 climb=23+Math.min(18,stats.rotors*3+stats.wings*2),turnRate=1.38+Math.min(.6,stats.gyros*.18+stats.wheels*.05);
 const held=new Set(),pointers=new Map(),sign=a=>atan2(sin(a),cos(a)),frameKeys={KeyA:'Left',KeyD:'Right',KeyW:'Up',KeyS:'Down',ArrowLeft:'Left',ArrowRight:'Right',ArrowUp:'Up',ArrowDown:'Down',Space:'Boost',ShiftLeft:'Boost'};
 let assisted=true,boosting=false,x,y,z,yaw,bank,idx=0,elapsed=0,time=0,speed=0,boost=100,spin=0,flash=0,mode='ready',last=0,frame,closed=false,manual=0,best=0;
 const fmt=n=>Math.floor(n/60)+':'+(n%60).toFixed(1).padStart(4,'0');
 function align(){
  const a=route[idx-1]||start,b=route[idx];
  [x,y,z]=a;yaw=atan2(b[0]-x,z-b[2]);bank=0;speed=0;manual=0
 }
 function clear(){held.clear();pointers.clear();ui.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
 function button(act,title){return '<button data-act="'+act+'">'+title+'</button>'}
 function menu(next){
  mode=next;clear();card.hidden=mode==='fly';ui.classList.toggle('flying',card.hidden);
  if(card.hidden){last=performance.now();canvas.focus();return}
  const a=api.riderReward(slot);best=a.best;
  const done=mode==='finish',pause=mode==='pause';
  card.innerHTML='<small>P'+slot+' &nbsp; / &nbsp; '+stats.arms.length+' PARTS &nbsp; / &nbsp; '+(best?'BEST '+fmt(best):'FIRST FLIGHT')+'</small><h2>'+(done?'Circuit complete!':pause?'Flight paused':'Rider World')+'</h2>'+
   (done?'<p>'+fmt(elapsed)+' · 15 rings · +1 weapon upgrade</p>':'<p>Fly through 15 gold rings for a free weapon upgrade. Cruise and auto height are on. Switch to manual height to explore.</p><p>Steer with ◀ ▶ or A / D. Override height with ↑ ↓ or W / S. Hold Space to boost.</p>')+
   (a.credits?'<div class="rwShop"><b>'+a.credits+' upgrade'+(a.credits===1?'':'s')+' available</b><br>'+a.weapons.filter(w=>w.rank<5).map(w=>button('upgrade-'+w.key,w.name+' · Lv '+w.rank+' → '+(w.rank+1))).join('')+(a.weapons.every(w=>w.rank>=5)?'Saved for your next weapon.':'')+'</div>':'')+
   '<div>'+button('fly',pause?'Resume':done?'Race again':'Launch')+button('exit','Workshop')+'</div>';
  card.querySelector('[data-act=fly]').focus()
 }
 function close(){
  if(closed)return;closed=true;cancelAnimationFrame(frame);clear();events.abort();
  machines.dispose(ship);shapes.forEach(a=>a.dispose());paint.forEach(a=>a.dispose());ui.close();ui.remove();exit()
 }
 function action(act){
  if(act==='exit')return close();
  if(act==='height'){assisted=!assisted;$('[data-act=height]').textContent=assisted?'Auto height':'Manual height';return}
  if(act==='pause')return menu('pause');
  if(act==='reset'&&mode==='fly'){elapsed+=3;align();return}
  if(act==='fly'){if(mode!=='pause'){idx=0;elapsed=0;boost=100;align()}menu('fly')}
  if(act?.startsWith('upgrade-')){api.riderReward(slot,'upgrade',act.slice(8));menu(mode);card.querySelector('h2').textContent=(window.FishmanArmory?.names?.[act.slice(8)]||'Weapon')+' upgraded!'}
 }
 const events=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{capture:true,signal:events.signal});
 ui.onclick=e=>{e.stopPropagation();action(e.target.closest('button')?.dataset.act)};
 ui.oncancel=e=>{e.preventDefault();mode==='fly'?menu('pause'):close()};
 for(const type of ['keydown','keyup'])on(window,type,e=>{
  e.stopImmediatePropagation();
  if(mode!=='fly')return;
  e.preventDefault();
  if(type==='keyup')held.delete(e.code);
  else if(e.code==='Escape'||e.code==='KeyP')menu('pause');
  else if(e.code==='KeyR'&&!e.repeat)action('reset');
  else held.add(e.code)
 });
 on(window,'blur',e=>{if(e.target===window)clear()});
 on(document,'visibilitychange',()=>{if(document.hidden&&mode==='fly')menu('pause')});
 for(const b of ui.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key);b.classList.add('pressed')};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{pointers.delete(e.pointerId);b.classList.remove('pressed')}
 }
 const down=k=>[...held].some(c=>frameKeys[c]===k)||[...pointers.values()].includes(k);
 function step(dt){
  elapsed+=dt;flash=Math.max(0,flash-dt);
  const target=route[idx],dx=target[0]-x,dz=target[2]-z,d=hypot(dx,dz),err=sign(atan2(dx,-dz)-yaw);
  const pads=navigator.getGamepads?.()||[],pad=pads[slot-1]||pads[0];
  const axis=i=>Math.abs(pad?.axes[i]||0)>.16?pad.axes[i]:0;
  const steer=down('Right')-down('Left')||axis(0),lift=down('Up')-down('Down')||-axis(1);
  const request=down('Boost')||pad?.buttons[0]?.pressed;
  const turbo=boosting=!!request&&boost>0;
  boost=clamp(boost+(turbo?-29:request?0:10)*dt,0,100);
  const water=y<10?Math.min(7,stats.floats+stats.jets):0;
  speed+=((base+water+(turbo?20:0))-speed)*Math.min(1,dt*3);
  yaw+=dt*(steer?steer*turnRate:Math.abs(err)<.23?err*4:0);
  bank+=(-steer*.42-bank)*Math.min(1,dt*6);
  const ox=x,oz=z;
  x+=speed*dt*sin(yaw);z-=speed*dt*cos(yaw);
  if(lift)manual=1.25;else manual=Math.max(0,manual-dt);
  y+=dt*(lift?lift*climb:manual||!assisted?0:clamp((target[1]-y)*speed/Math.max(4,d-10),-climb,climb));
  let floor=2;
  for(const a of peaks)floor=Math.max(floor,a.h*(1-hypot(x-a.x,z-a.z)/a.r)+5);
  y=clamp(y,floor,330);
  if(Math.abs(x)>1000||Math.abs(z+750)>950){align();return}
  spin+=dt*speed;
  const {nx,nz}=gates[idx];
  const before=(ox-target[0])*nx+(oz-target[2])*nz,after=(x-target[0])*nx+(z-target[2])*nz;
  if(before*after<=0&&before!==after&&hypot(target[0]-x,target[1]-y,target[2]-z)<9.6){
   idx++;boost=100;flash=.65;
   if(idx===route.length){api.riderReward(slot,'finish',elapsed);menu('finish')}
  }
 }
 function resize(){
  const w=ui.clientWidth,h=ui.clientHeight;
  camera.aspect=w/h;camera.fov=w<h?74:61;camera.updateProjectionMatrix();const k=Math.min(1,1050/Math.max(w,h));renderer.setSize(w*k,h*k)
 }
 function render(){
  const i=Math.min(idx,route.length-1),[gx,gy,gz]=route[i],dist=hypot(gx-x,gz-z),err=sign(atan2(gx-x,z-gz)-yaw);
  const sector=Math.floor(i/5);
  zone.textContent=regions[sector]+'  ·  '+idx+'/15';
  clock.textContent=fmt(elapsed);
  guide.textContent=flash>0?'Ring cleared!  + Boost':(Math.abs(err)<.23?'◆ ':err<0?'◀ Left  ':'Right ▶  ')+Math.round(dist)+' m'+(Math.abs(gy-y)>6?(gy>y?'   ↑ ':'   ↓ ')+Math.round(Math.abs(gy-y))+' m':'');
  $('[data-key="Boost"]').textContent='Boost '+Math.round(boost);
  body.position.set(x,y+sin(time*3)*.10,z);body.rotation.set(0,-yaw,bank,'YXZ');
  machines.animate(ship,spin,speed,time,true);
  for(const jet of jets){jet.scale.y=(boosting?3.5:1.2)+.16*sin(time*42);jet.position.z=.53+jet.scale.y/2}
  gates.forEach(({g,marks,rim},j)=>{
   g.visible=j>=idx&&j<=idx+3;
   marks.rotation.z=time*(j===idx?.85:.19);
   rim.visible=marks.visible=j===idx
  });
  const reach=camera.aspect<1?13:9,dy=clamp((gy-y)/Math.max(dist,28),-.42,.42)*Math.max(0,cos(err));
  camera.position.set(x-sin(yaw)*reach,Math.max(3,y+3.4-dy*reach),z+cos(yaw)*reach);
  camera.lookAt(x+sin(yaw)*16,y+1+dy*16,z-cos(yaw)*16);
  env.t.value=time;env.climate.value.x=clamp(y/135,0,1);
  renderer.render(world,camera);
  // North-up course radar and live heading.
  const ctx=renderer.ctx,w=canvas.width,h=canvas.height,r=Math.min(w*.11,h*.132);
  ctx.save();ctx.translate(w-r-12,h*.43);
  ctx.beginPath();ctx.arc(0,0,r,0,PI*2);ctx.fillStyle='#061738bd';ctx.fill();
  ctx.strokeStyle='#c2fbff99';ctx.lineWidth=1;ctx.stroke();ctx.clip();
  ctx.scale(r/565,r/565);ctx.translate(73,700);
  ctx.beginPath();ctx.moveTo(start[0],start[2]);
  for(const [a,,b] of route)ctx.lineTo(a,b);
  ctx.strokeStyle='#acffff90';ctx.lineWidth=11;ctx.stroke();
  route.forEach(([a,,b],j)=>{
   ctx.fillStyle=j===idx?'#ffcd44':j<idx?'#42ffc5':'#63abde';
   ctx.beginPath();ctx.arc(a,b,j===idx?51:20,0,PI*2);ctx.fill()
  });
  ctx.translate(x,z);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-62);ctx.lineTo(41,49);ctx.lineTo(0,30);ctx.lineTo(-41,49);ctx.closePath();
  ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#061738';ctx.lineWidth=8;ctx.stroke();ctx.restore()
 }
 let prevButtons=Array.from((navigator.getGamepads?.()[slot-1]||navigator.getGamepads?.()[0])?.buttons||[],b=>b.pressed);
 function gamepadMenu(){
  const pads=navigator.getGamepads?.()||[],pad=pads[slot-1]||pads[0];
  if(!pad){prevButtons=[];return}
  const tapped=pad.buttons.map((b,i)=>b.pressed&&!prevButtons[i]);
  prevButtons=pad.buttons.map(b=>b.pressed);
  if(mode==='fly'){
   if(tapped[9]||tapped[1])menu('pause');
   else if(tapped[2])action('reset');
   else if(tapped[3])action('height')
  }else{
   const buttons=Array.from(card.querySelectorAll('button')),i=buttons.indexOf(document.activeElement);
   if(tapped[1])return close();
   if(tapped[0])buttons[i]?.click();
   if(tapped[12]||tapped[14])buttons[(i+buttons.length-1)%buttons.length]?.focus();
   if(tapped[13]||tapped[15])buttons[(i+1)%buttons.length]?.focus()
  }
 }
 function loop(now){
  gamepadMenu();if(closed)return;
  const dt=Math.max(0,Math.min(.10,(now-last)/1000));last=now;
  if(mode==='fly'){
   time+=dt;
   for(let left=dt;left>0&&mode==='fly';left-=.016)step(Math.min(.016,left));
   render()
  }
  frame=requestAnimationFrame(loop)
 }
 align();resize();menu('ready');render();on(window,'resize',()=>{resize();render()});
 frame=requestAnimationFrame(loop);return {close}
};
