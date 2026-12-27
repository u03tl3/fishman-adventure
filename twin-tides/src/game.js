modules.game=(()=>{
const {wild}=modules.wild;
const {combat}=modules.combat;
const {readSave}=modules.saves;
const {touchSeats,TwinPads,label,padButton,caps,vibrate,padDiagram,translatePad}=modules.pads;
const {Adventure,places,islands,contour,distance,TAU,shells,surface,clamp,names,heroColors}=modules.ocean;
const {World}=modules.world;
const $=s=>document.querySelector(s),byId=id=>document.getElementById(id);
const {abs,sin,cos,min,max,hypot}=Math;

const icon=(name)=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const slot='fishman.twintides.chapters.1',store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},load=k=>{try{return JSON.parse(localStorage.getItem(k)??localStorage.getItem(k.replace('duo.4.','duo.3.'))??localStorage.getItem(k.replace('duo.4.','duo.2.')))}catch{return null}};
let game,view,saved=load(slot)||load('fishman.twintides.duo.4')||load('fishman.twintides.duo.3')||load('fishman.twintides.duo.2'),partner=load(slot+'.mate')||saved?.partner||1,mode='menu',from='menu',pick=-1,usingPad=false,muted=!!load(slot+'.mute'),lastSave=0,saving=true;
const overlay=$('#overlay'),panel=$('#panel'),canvas=$('#ocean'),hud=$('#hud');
const ports=new TwinPads(!!load(slot+'.swap'),load(slot+'.padcfg')||[]);
let remap=null,remapUntil=0,glass=load(slot+'.glass')??.20;
document.documentElement.style.setProperty('--glass',glass);
let pair=[null,null],quality=load(slot+'.graphics')||0,rumble=load(slot+'.feedback')!==false,touchMode=load(slot+'.touch')??1;
const tracks=['tide','storm'].map((title,i)=>{const a=new Audio(assets[title]);a.loop=true;a.preload='auto';a.volume=i?.303:.264;return a});
let music=tracks[0];
function score(){
 const target=tracks[game&&(game.boss||game.defence)?1:0];
 if(target!==music){music.pause();music=target;sound()}
}
function soundUI(){
 $('#sound').innerHTML=icon(muted?'mute':'sound');
 $('#sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
 if(muted)music.pause()
}
let soundEngine,clip;
function sound(){
 if(muted)return;
 if(music.paused)music.play().catch(()=>{});
 if(!window.AudioContext)return;
 if(!soundEngine){
  try{
   soundEngine=new AudioContext();
   soundEngine.decodeAudioData(Uint8Array.from(atob(soundData),c=>c.charCodeAt(0)).buffer).then(o=>clip=o).catch(()=>{})
  }catch{return}
 }
 if(soundEngine.state==='suspended')soundEngine.resume().catch(()=>{})
}
const effects={
 fire:[.157,.19,1.58,.087],jump:[5.54,.414,1.5,.18],land:[2.327,.68,1.22,.16],
 dash:[8.556,.94,2.4,.22],hit:[8.86,.74,1.58,.5],burst:[.152,.66,.68,.37],
 shell:[5.552,.73,1.26,.39],bell:[.15,.84,1.19,.47],twin:[8.508,1.32,.82,.62],
 win:[8.56,1.28,1.28,.47],pop:[2.33,.81,1.03,.22]
};
const lastFx={};
function playEffect(key){
 if(muted||!clip||!effects[key]||soundEngine.state!=='running')return;
 const [start,duration,rate,vol]=effects[key],now=soundEngine.currentTime;
 if(now-(lastFx[key]??-2)<(key==='fire'?.19:.097))return;
 lastFx[key]=now;
 const src=soundEngine.createBufferSource(),gain=soundEngine.createGain();
 src.buffer=clip;src.playbackRate.value=rate;
 gain.gain.setValueAtTime(vol,now);
 gain.gain.linearRampToValueAtTime(vol,now+.68*duration/rate);
 gain.gain.linearRampToValueAtTime(0,now+duration/rate);
 src.connect(gain);gain.connect(soundEngine.destination);src.start(now,start,duration)
}
soundUI();
$('#sound').onclick=()=>{muted=!muted;store(slot+'.mute',muted);soundUI();sound()};
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}};
if(!document.fullscreenEnabled)$('#full').hidden=true;
document.onfullscreenchange=()=>$('#full').innerHTML=icon(document.fullscreenElement?'small':'full');
for(let i=0;i<32;i++){
 const a=document.createElement('i');a.style.cssText='left:'+(i*47.18%98)+'%;top:'+(i%3?58+(i*39.62%41):11+(i*32.67%69))+'%;animation-delay:-'+i*1.382+'s;width:'+(8+i*7%14)+'px';$('#twinkles').append(a)
}
function save(){
 if(!game)return;
 saved=game.saveData();saving=store(slot,saved);lastSave=game.time
}
const portraits=['fish','kai','roxy','humpty'];
const titles=['Auto','High','Performance'];
const portSymbols=['⚓','1','2','3','4','★','5','6','7','8','P','C','A','M','K','D','S','F'];
function menuUI(){
 $('#crew span').textContent='Controllers';
 $('#start span').textContent=saved?'Continue together':'Play together';
 $('#mate').className='face '+portraits[partner]
}
function padSources(){
 return pair.map((p,i)=>p?'Pad '+(p.index+1):useTouch()?'Touch '+(i+1):i?'Arrows':'WASD')
}
function padUI(){
 const sources=padSources();
 if(mode==='menu'){
  const str=sources.join('-')+'-'+partner;
  if($('#seats').dataset.s!==str){
   $('#seats').dataset.s=str;
   $('#seats').innerHTML=sources.map((source,i)=>'<div><span class="face '+portraits[i?partner:0]+'"></span><span><b>P'+(i+1)+' · '+names[i?partner:0]+'</b><small>'+icon('game')+' '+source+'</small></span></div>').join('')
  }
 }
 if(mode==='crew'){
  for(let i=0;i<2;i++){
   const node=$('#pad'+i),pad=pair[i];
   set($('#device'+i),pad?pad.g.id.slice(0,90):(i?'Arrows + K L O P':'WASD + J Space Shift E'));
   node.parentNode.classList.toggle('connected',!!pad);
   node.querySelectorAll('[data-b]').forEach(o=>o.classList.toggle('pushed',!!pad?.down[o.dataset.b]));
   node.querySelectorAll('[data-s]').forEach((o,j)=>o.setAttribute('transform','translate('+((j?pad?.turn:pad?.x)||0)*8+' '+((j?pad?.look:pad?.z)||0)*8+')'));
   const state=pad?label.filter((_,k)=>pad.down[k]).join(' + '):'';
   set($('#padtest'+i),state||(!pad?'Press a pad button to connect':'Ready'))
  }
 }
}
function menu(){
 if(game)save();game=null;mode='menu';clearInput();pick=-1;
 $('#title').hidden=false;$('#pause').hidden=hud.hidden=overlay.hidden=true;
 $('#tools').hidden=false;menuUI();music.pause();music=tracks[0];$('#start').blur()
}
menuUI();
const btn=(str,id,style='blue')=>'<button class="'+style+'" data-do="'+id+'">'+str+'</button>';
const row=s=>'<div class="row">'+s+'</div>';
function show(m,title,html,close=true){
 clearInput();mode=m;pick=-1;overlay.hidden=false;overlay.className=m==='story'?'story':'';
 panel.className=m==='gear'?'gear':m==='chart'?'map':m==='crew'?'duos':m==='help'?'manual':'';
 panel.innerHTML=(close?'<button class="circle close" data-do="back" aria-label="Close">'+icon('close')+'</button>':'')+(title?'<h2 id="heading">'+title+'</h2>':'')+html;
 panel.scrollTop=0;hud.hidden=true;$('#tools').hidden=true;
 if(usingPad&&m!=='help')select(0)
}
function resume(){
 if(game?.campaign?.result){chapterResult();return}
 if(!game){menu();return}
 mode='play';pick=-1;overlay.hidden=true;$('#tools').hidden=hud.hidden=false;$('#pause').hidden=false;clearInput();canvas.focus({preventScroll:true});sound()
}
function back(){
 if(mode==='story'){next();return}
 if(mode==='decision')return;
 if(mode==='chapter-clear'){chapterMenu();return}
 if(mode==='gear'){resume();return}
 if(mode==='remap'){remap=null;partyMenu();return}
 if(mode==='backup'||mode==='loadbackup'||mode==='confirm'||(['crew','help'].includes(mode)&&from==='pause')){pause();return}
 if(game)resume();else menu()
}
function pause(lostPad=false){
 if(!game||game.modal)return;
 if(game.campaign){save();return show('pause','Chapter paused','<p>'+game.campaign.data.name+' · Act '+(game.campaign.act+1)+'/3</p><div class="stack">'+btn('Resume','play','gold')+btn('Chapters & medals','chapters')+btn('Skills & gear','gear')+btn('Controllers','crew')+btn('Field guide','help')+btn('Retry this act','retry-act')+btn('Save files','backup')+btn('Title screen','menu')+'</div><small>Checkpoints save between acts. Upgrades and hidden crests are kept.</small>')}
 save();show('pause',lostPad===true?'Pad disconnected':'Adventure paused',
 (lostPad===true?'<p>Reconnect and press a button, or use the keyboard. Check Controllers to see both players.</p>':'')+'<small>'+game.clues+'/3 calls · '+game.keys+'/3 beacons · '+game.s.shells.length+' / 74 shells</small><div class="stack">'+
 btn('Resume','play','gold')+btn(icon('map')+'Sea chart','chart')+btn(icon('game')+'Controllers','crew')+btn(icon('map')+'Field guide','help')+btn('Skills & gear','gear')+btn('Expeditions & reactions','voyages')+
 btn('Save files','backup')+btn('Title screen','menu')+btn('Restart story','restart','cream')+'</div><small style="text-align:center">'+(saving?'Progress saved on this device.':'Storage unavailable. Progress lasts until you quit.')+'</small>')
}
function how(){
 from=mode;
 const rows=[
 ['Move','Left stick','WASD','Arrows'],['Jump','A','Space','L'],['Dash','B','Shift','O'],['Shoot','X / RT','J','K'],['Hero skill','LT','H',';'],['Weapon','LS or ← →','G',']'],['Skills & gear','D-pad ↓','V','V'],['Use','Y','E','P'],['Twin Tide','LB','U','I'],['Rejoin','RB','T','N'],['Look','Right stick','Q / R','Drag'],['Map','View','M','M'],['Pause','Menu','Esc','Esc']
 ];
 show('help','Field guide','<p>Ten focused chapters, each with three acts. Complete the challenge and bring both heroes to the glowing exit. Choose chapters with M or View. Cleared chapters unlock a harder Remix.</p>'+
 '<table><tr><th>Action</th><th>Xbox</th><th>P1</th><th>P2</th></tr>'+rows.map(([t,b,p,q])=>'<tr><td>'+t+'</td><td>'+(b.length<3?padButton(b):b)+'</td><td>'+p+'</td><td>'+q+'</td></tr>').join('')+'</table>'+
 '<h3>Flying & skill upgrades</h3>Hold jump to glide. Ride white wind spirals to climb higher. Swim in open water to pick up speed. Open Skills & gear to spend stars on each hero and choose a specialisation at level 3. Defeat bosses to earn a relic for both players.'+
 '<h3>Fight together</h3>Hold X or RT to fire at the nearest enemy. Hold and release to charge the Charge Cannon. Press LT for your hero’s special power. Press LS or D-pad left/right to switch weapons. Hit enemies to charge Twin Tide. When full, both press LB within four seconds to heal, shield and fire faster. RB brings you back to your partner if you stray over 9 m away. Beyond 25 m, your crew automatically catches up without stopping movement.'+
 '<h3>Chapters & medals</h3>Each act hides a crest on an optional raised route. Completing a chapter awards a weapon to both players. Medals reward first clear, all three crests, and a fast clear without taking damage. Each new medal grants stars once. Bosses change attacks twice; destroy their shield cores before attacking again. You can spend stars to upgrade weapons as well as hero skills.'+
 '<h3>Controller tips</h3>Connect one or two Xbox controllers to your device and press a button on each. Use the D-pad or left stick to select, A to confirm and B to go back. Press the right stick to centre the camera.'+
 '<h3>Touch</h3>Each half of a wide touch screen has its own stick and action buttons. Drag the sea to look around. The portraits and controller settings identify your partner.'+
 row(btn('Back','back','gold')))
}
function partyMenu(){
 if(mode!=='crew')from=mode;
 const pad=(i)=>'<div class="port"><div class="pilot"><div class="face '+portraits[i?partner:0]+'"></div><div><span>P'+(i+1)+'</span> '+names[i?partner:0]+'<small id="device'+i+'"></small></div></div>'+padDiagram(i)+'<small id="padtest'+i+'"></small></div>';
 show('crew','Controllers','<div class="ports">'+pad(0)+pad(1)+'</div><p class="small">Press a button on each connected controller. Xbox pads use the layout below. A paired Joy-Con set is one pad; separate Joy-Con can be two players if your computer exposes two devices. Choose a sideways profile and Remap if needed.</p>'+
 '<div class="padlegend">'+caps([['A','Jump'],['B','Dash'],['X','Shoot'],['Y','Use'],['LB','Twin Tide'],['RB','Rejoin'],['LT','Skill'],['LS','Weapon']])+'</div>'+
 '<div class="config">'+btn('Done','back','gold')+btn('Swap pads','swap')+btn('P2 · '+names[partner],'partner')+btn('Graphics · '+titles[quality],'quality')+btn('Touch · '+['Auto','On','Off'][touchMode],'touch')+btn('Opacity · '+Math.round(glass*100)+'%','glass')+btn('Vibration · '+(rumble?'On':'Off'),'rumble')+ [0,1].map(i=>btn('P'+(i+1)+' · '+['Standard','Joy-Con L','Joy-Con R'][ports.config[i].profile],'profile'+i)+btn('Remap P'+(i+1),'remap'+i)).join('')+'</div>'+
 '<small class="description">'+['','Kai splashes nearby enemies with potions.','Roxy fires quickly and pilots a submarine.','Humpty jumps higher and fires homing eggs.'][partner]+'</small>');
 padUI()
}

function next(){
 if(game?.modal){game.advance();events();if(game.modal)story();else if(mode==='story')resume()}
}
function story(){
 const m=game.modal,[face,name,msg]=m.pages[m.at];
 show('story','','<div class="talk">'+(face?'<div class="face '+face+'"></div>':'')+
 '<div><h2 id="heading">'+name+'</h2><p>'+msg+'</p></div></div>'+
 row(btn(m.at===m.pages.length-1?m.action:'Next','next','gold')),false)
}
function decision(){
 show('decision','The last turn','<p>The pump has stopped. Barky and Naughty are safe. How will Fishman bring the water home?</p><div class="stack">'+btn('Open the floodgates','end1','gold')+btn('Water the great tree','end2')+'</div>',false)
}
function board(canvas,mini=false){
 if(game.campaign)return chapterBoard(canvas);
 const c=canvas.getContext('2d'),n=canvas.width,sz=n/256,z0=mini?game.lead.z:0,x0=mini?game.lead.x:0;
 const scale=mini?1.6:.4,angle=mini?view.yaw:0;
 c.setTransform(sz,0,0,sz,0,0);const sea=c.createLinearGradient(0,0,0,256);
 sea.addColorStop(0,'#00639e');sea.addColorStop(1,'#0799b3');c.fillStyle=sea;c.fillRect(0,0,256,256);
 c.save();c.translate(128,128);c.rotate(angle);c.scale(scale,scale);c.translate(-x0,-z0);
 const circle=(x,z,r,fill,border='#083456',lw=1)=>{c.beginPath();c.arc(x,z,r,0,TAU);c.fillStyle=fill;c.fill();if(border){c.lineWidth=lw;c.strokeStyle=border;c.stroke()}};
 c.lineWidth=.44;c.strokeStyle='#ccfbff38';
 for(let i=-320;i<=320;i+=24){c.beginPath();c.moveTo(i,-320);c.lineTo(i,320);c.moveTo(-320,i);c.lineTo(320,i);c.stroke()}
 for(const [x,z,w,d,h,k] of islands){
  c.beginPath();for(let i=0;i<=58;i++){const a=i/58*TAU,f=contour(a,x);c.lineTo(x+w*cos(a)*f,z+d*sin(a)*f)}
  c.closePath();c.strokeStyle='#7becdb80';c.lineWidth=8;c.stroke();c.strokeStyle='#ffde88';c.lineWidth=3.4;c.stroke();
  c.fillStyle=({bloom:'#f887ab',sky:'#9ef4f2',moon:'#ab84ee',brass:'#fc8d49',city:'#ffad72',fort:'#ba79ba',storm:'#8272d8',meadow:'#b2de4a',ice:'#a6f2ff',ember:'#ea6542'})[k]||'#64c176';c.fill()
 }
 for(const ch of combat.champions){circle(ch.x,ch.z,mini?2.8:5.4,game.s.medals.includes(ch.id)?'#90efae':'#dc97ff','#f4e3ff',.7)}
 for(const r of modules.expeditions.routes){c.save();c.translate(r.x,r.z);c.rotate(.785);c.fillStyle='#ffbc68';c.fillRect(-4,-4,8,8);c.restore()}
 const q=game.s.progress,job=game.objective();
 c.setLineDash([2.24,2.77]);c.strokeStyle='#ffe057';c.lineWidth=1.44;
 c.beginPath();c.moveTo(game.lead.x,game.lead.z);c.lineTo(job.x,job.z);c.stroke();c.setLineDash([]);
 for(let i=0;i<shells.length;i++)if(!game.s.shells.includes(i)&&(mini||game.won))circle(...shells[i],1.78,'#ffe062','#fff1ac',.52);
 for(let [i,p] of places.entries()){
  const here=game.s.tracked===i;
  const r=mini?6.55:15.5;
  circle(p.x,p.z,r,here?'#ffdf55':q[i]===3?'#98ffd0':'#123e69',here?'#fff':'#fff7dd',here?1.88:1);
  c.save();c.translate(p.x,p.z);c.rotate(-angle);c.textAlign='center';c.textBaseline='middle';
  c.font='900 '+(r*1.44)+'px Bay, sans-serif';c.fillStyle=here||q[i]===3?'#0c3156':'#fff';c.fillText(q[i]===3?'✓':portSymbols[i],0,.6);c.restore()
 }
 if(mini){
  for(const e of game.enemies)if(e.hp>0)circle(e.x,e.z,e.boss?4.6:2.22,'#ff496b','#641738',.65);
  circle(job.x,job.z,3.54,'#ffdc35','#fff',1.2)
 }
 if(game.s.waypoint){const a=game.s.waypoint;c.save();c.translate(a.x,a.z);c.rotate(.785);c.fillStyle='#56eaff';c.strokeStyle='#fff';c.lineWidth=2;c.fillRect(-6,-6,12,12);c.strokeRect(-6,-6,12,12);c.restore()}
 for(const p of game.party.slice().reverse()){
  c.save();c.translate(p.x,p.z);c.rotate(-p.angle);c.beginPath();c.moveTo(0,6);c.lineTo(4,-4.75);c.lineTo(0,-2.8);c.lineTo(-4,-4.75);c.closePath();
  c.fillStyle=p.id?heroColors[p.id]:'#ffffff';c.fill();c.strokeStyle='#00345c';c.lineWidth=1.15;c.stroke();c.restore()
 }
 c.restore();c.textAlign='center';c.textBaseline='middle';c.font='900 19px Bay, sans-serif';
 const ax=mini?128+sin(angle)*108:23,az=mini?128-cos(angle)*108:21;
 c.strokeStyle='#033456';c.lineWidth=3;c.strokeText('N',ax,az);c.fillStyle='white';c.fillText('N',ax,az)
}
let mapPage=0;
function chart(page){
 if(game?.campaign)return chapterMenu();
 if(!game||game.modal)return;
 if(typeof page!=='number')page=Number(game.s.tracked>=10);
 mapPage=page;
 const q=game.s.progress,j=game.s.tracked,active=game.race,selected=(page===1)===(j>=10)&&!game.s.waypoint&&!game.hunt;
 const travel=selected&&(game.s.visited[j]||j>=10&&j<14)&&!game.boss&&!active&&!game.defence;
 const goals=['Restore hearts','Rescue Pip','Save the city','Ring the bells',game.clues<3?'Answer 3 calls':'Save Barky',game.s.best?'Best '+game.s.best.toFixed(1)+' s':'Ring race','Pair the lights','Climb the peak','Guard the mill',game.keys<3?'Restore 3 beacons':'Free the ray',
  'Lotus Fan','Gale Cutter','Solar Mortar','Lunar Swarm','Glide to the altar','Surf the gates','Play the crystals','Find the fireflies'];
 const list=arr=>arr.map(i=>'<button data-do="track'+i+'" class="'+(selected&&i===j?'sel':'')+'"><b>'+(q[i]===3?'✓':portSymbols[i])+'</b><span>'+places[i].name+'<small>'+(q[i]===3&&i!==5?'Restored':goals[i])+' · '+Math.round(distance(game.lead,places[i]))+' m</small></span></button>').join('');
 const caption=game.boss?'Leave the battle area to travel.':game.defence?'Finish guarding the mill to travel.':active?'Track another port to leave the race.':game.s.waypoint?'Blue diamond placed. Choose Sail to follow it.':'Tap open water to drop a pin. Purple dots mark weapon champions; amber diamonds mark expeditions.';
 const selection=page?'<h3>Guardians <small>'+q.slice(10,14).filter(v=>v===3).length+'/4 colours</small></h3>'+list([10,11,12,13])+
 '<h3>Island trials <small>'+q.slice(14,18).filter(v=>v===3).length+'/4</small></h3>'+list([14,15,16,17])+'<p class="small">Ride a current to any guardian, even on your first trip.</p>':
 '<h3>The Stolen Tide <small>'+game.clues+'/3 calls</small></h3>'+list([1,2,3,4])+'<h3>Song of the Storm <small>'+game.keys+'/3 beacons</small></h3>'+list([6,7,8,9])+'<h3>Free sailing</h3>'+list([5,0]);
 show('chart','Sea chart','<div class="chart"><div><canvas id="chart" width="960" height="960" aria-label="Map of all three seas"></canvas><p class="small">'+caption+'</p></div><div class="list"><div class="switcher"><button class="'+(!page?'on':'')+'" data-do="seas0">Bay & Outer Sea</button><button class="'+(page?'on':'')+'" data-do="seas1">Prism Sea</button></div>'+selection+'</div></div>'+
 row((travel?btn(j>=10&&j<14?'Ride current':'Fast travel','travel','gold'):'')+btn(icon('pin')+(game.s.waypoint?'Sail to pin':selected?'Track '+places[j].name:'Set sail'),'go',travel?'blue':'gold')+btn(game.s.waypoint?'Remove pin':'Back',game.s.waypoint?'unpin':'back')));
 board($('#chart'));
 $('#chart').onclick=e=>{
  const r=e.currentTarget.getBoundingClientRect(),a={x:clamp(((e.clientX-r.left)/r.width-.5)*640,-300,300),z:clamp(((e.clientY-r.top)/r.height-.5)*640,-300,300)};
  const route=game.nearest(a,modules.expeditions.routes);if(distance(a,route)<10){action('voyage:'+modules.expeditions.routes.indexOf(route));return}
  const p=game.nearest(a,places),ch=game.nearest(a,combat.champions);
  if(distance(a,ch)<9){action('hunt:'+ch.id);return}
  if(distance(p,a)<22)action('track'+places.indexOf(p));
  else{game.hunt=null;game.s.waypoint=a;game.s.pin=null;save();chart(page)}
 }
}
function voyagesMenu(){
 if(!game)return;
 const cards=modules.expeditions.routes.map((r,i)=>{const a=game.s.voyages[i];return '<section class="voyageCard"><small>'+r.kind+'</small><h3>'+r.name+'</h3><p>'+r.tip+'</p><div class="medal">'+['○ ○ ○','● ○ ○','● ● ○','● ● ●'][a.medal]+' '+['Uncharted','Bronze','Silver','Gold'][a.medal]+'</div><small>'+(a.best?'Best '+a.best.toFixed(1)+' s · ':'')+'Gold target '+r.par+' s</small>'+btn('Plot a course','voyage:'+i,'gold')+'</section>'}).join('');
 show('voyages','Expeditions & reactions','<p>New adventures inside the open world. Reach a compass and press Use to begin. Better medals award each hero skill stars; the first finish upgrades both equipped weapons. Active runs restart when you leave or reload.</p><div class="voyageGrid">'+cards+'</div><h3>Combine your powers</h3><div class="reactionGrid">'+[
 ['Storm Surge','Fishman’s dome soaks enemies. Hit them with Electric Arc to release a lightning burst.'],
 ['Icebreak','Freeze enemies with Kai’s Time Flask, then hit them with Charge, Fuse or Solar Mortar.'],
 ['Fire Spiral','Shoot Gale Cutter through Roxy’s Ember Trail or a burning pool to leave a fiery vortex.']
 ].map(([n,t],i)=>'<section><b>'+(game.s.reactions.includes(['storm','shatter','spiral'][i])?'✓ ':'')+n+'</b><p>'+t+'</p></section>').join('')+'</div>'+row((game.voyage?btn('Leave current expedition','leave-voyage'):'')+btn('Back to adventure','play','gold')))
}
function chapterMenu(){
 if(!game?.campaign)return;
 const c=game.s.campaign;
 show('chapters','Star Chapters','<p>Follow the story through ten chapters. Each contains three acts, one boss and three hidden crests.</p><div class="chapterGrid">'+modules.campaign.chapters.map((d,i)=>{
  const open=i===0||c.clears[i-1],cleared=c.clears[i],stars=[1,2,4].filter(bit=>c.medals[i]&bit).length;
  return '<section class="chapterCard theme-'+d.theme+' '+(!open?'locked':'')+'"><small>'+String(i+1).padStart(2,'0')+' · '+d.tag+'</small><h3>'+d.name+'</h3><p>'+d.acts.map(a=>({sequence:'Rune puzzle',reactor:'Break the cores',defend:'Defend',climb:'Platform climb',rescue:'Rescue',escort:'Escort',platform:'Moving bridge',relay:'Co-op relays',stealth:'Stealth',run:'Current race',escape:'Escape',gauntlet:'Elite waves',boss:'Boss battle'})[a]).join(' → ')+'</p><span>'+('★'.repeat(stars)+'☆'.repeat(3-stars))+' · '+c.crests.slice(i*3,i*3+3).filter(Boolean).length+'/3 crests'+(c.best[i]?' · Best '+Math.round(c.best[i])+'s':'')+'</span><div class="row"><button data-do="chapter:'+i+'" '+(!open?'disabled':'')+' class="'+(open?'gold':'blue')+'">'+(open?cleared?'Replay chapter':'Start chapter':'Finish chapter '+i)+'</button>'+(cleared?btn((c.remixes[i]?'✓ ':'')+'Remix','remix:'+i):'')+'</div></section>';
 }).join('')+'</div>'+row(btn(game.campaign.result?'Back to title':'Continue current act',game.campaign.result?'menu':'play','gold')+btn('Skills & gear','gear')));
}
function chapterResult(){
 const c=game.campaign,r=c.resultData;
 show('chapter-clear',c.chapter===9?'The light is restored!':'Chapter complete!','<p>'+c.data.name+' · '+Math.round(r.time)+' seconds</p><div class="resultMedals">'+[['CLEAR',1],['ALL CRESTS',2],['FAST & FLAWLESS',4]].map(([label,bit])=>'<span class="'+(r.earned&bit?'won':'')+'">★<small>'+label+'</small></span>').join('')+'</div><p>'+(r.first?combat.labels[r.weapon]+' unlocked for both heroes. ':'')+'+'+r.newStars+' skill stars for each hero.</p><p>Remix is unlocked: tougher enemies and faster boss patterns.</p>'+row(btn(c.chapter===9?'Chapter select':'Next chapter','next-chapter','gold')+btn('Replay chapter','chapter:'+c.chapter)+btn('Skills & gear','gear')+btn('All chapters','chapters')),false);
}
function chapterBoard(canvas){
 const a=canvas.getContext('2d'),n=canvas.width,c=game.campaign;a.clearRect(0,0,n,n);a.fillStyle='#153348';a.fillRect(0,0,n,n);
 const px=x=>n*(.5+x/65),pz=z=>n*(.88+(z-16)/120);
 a.fillStyle='#648494';for(const [x,z,w,d] of c.floors)a.fillRect(px(x-w/2),pz(z-d/2),n*w/65,n*d/120);
 a.fillStyle='#cbb68c';for(const [x,z,w,d] of blocksForChart())a.fillRect(px(x-w/2),pz(z-d/2),n*w/65,n*d/120);
 const dot=(x,z,r,color)=>{a.fillStyle=color;a.beginPath();a.arc(px(x),pz(z),r,0,Math.PI*2);a.fill()};
 const o=game.objective();dot(o.x,o.z,n*.027,'#ffd56b');for(const p of game.party)dot(p.x,p.z,n*.022,p.id?'#dcaaff':'#8cffff');
 a.fillStyle='#fff7d9';a.font='bold '+Math.round(n*.065)+'px Arial';a.textAlign='center';a.fillText('ACT '+(c.act+1)+' / 3',n/2,n*.97);
}
function blocksForChart(){return modules.ocean.blocks}
let gearPage=0;
const weaponNotes={basic:'Bubble shots split at Lv.3 and explode at Lv.5.',rapid:'Twin pulses split at Lv.3 and pierce at Lv.5.',spread:'A wide volley of five, seven or nine shots.',charge:'Hold fire and release to launch an explosive shot.',homing:'Rockets chase nearby foes.',electric:'Lightning jumps between enemies.'};
for(const [id,title,tint,tip] of Object.values(combat.relics))weaponNotes[id]=tip;
function gearMenu(page=0,focus){
 if(!game)return;
 gearPage=page;
 const {weapons,labels,skills,passives,champions,ranks,prices,paths,relics}=combat;
 const nav='<div class="switcher gearTabs">'+['Hero skills','Weapons','Boss rewards'].map((name,i)=>'<button data-do="gear'+i+'" class="'+(page===i?'on':'')+'">'+name+'</button>').join('')+'</div>';
 const cards=game.party.map(p=>{
  const a=game.armory(p),k=p.kind,m=game.s.mastery[k],lv=m.level,cost=prices[lv];
  const head='<section class="skillcard"><header><i class="face '+portraits[k]+'"></i><div><h3>P'+(p.id+1)+' · '+names[k]+'</h3><span>'+(page===0?'★ '+m.stars+(m.stars===1?' star':' stars'):a.owned.length+' / '+weapons.length+' weapons')+'</span></div></header>';
  if(page===1){
   return head+'<div class="weaponList">'+a.owned.map(w=>'<button data-do="equip:'+p.id+':'+w+'" class="'+(a.weapon===w?'equipped':'')+'"><span><i style="background:#'+combat.colors[w].toString(16).padStart(6,'0')+'"></i>'+labels[w]+'</span><b>Lv.'+a.levels[w]+'</b></button>').join('')+'</div><small>'+weaponNotes[a.weapon]+'</small>'+(game.campaign&&a.levels[a.weapon]<5?(m.stars>=3?btn('Upgrade weapon · 3 ★','forge:'+p.id,'gold'):'<small>Need '+(3-m.stars)+' more ★ to upgrade</small>'):'')+'</section>'
  }
  return head+'<div class="skillname">'+skills[k]+' <b>Lv.'+lv+'</b></div><div class="rankDots">'+[1,2,3,4,5].map(i=>'<i class="'+(lv>=i?'lit':'')+'"></i>').join('')+'</div>'+
  '<p>'+ranks[k][0]+'</p><small>'+passives[k]+'</small>'+
  (lv>=3?'<div class="paths">'+paths[k].map((s,i)=>'<button class="'+(m.path===i?'on':'')+'" data-do="path'+k+i+'">'+s+'</button>').join('')+'</div><small>'+ranks[k][2]+'</small>':'')+
  '<p class="nextRank"><b>'+(lv<5?'Next · Lv.'+(lv+1):'Mastered')+'</b> '+ranks[k][Math.min(4,lv)]+'</p>'+
  (lv===5?'':m.stars>=cost?btn('Upgrade · '+cost+' ★','level'+k,'gold'):'<small class="needed">Earn '+(cost-m.stars)+' more ★ to upgrade</small>')+
  '<details><summary>All five levels</summary>'+ranks[k].map((r,i)=>'<small>'+(i<lv?'✓ ':'')+(i+1)+' · '+r+'</small>').join('')+'</details></section>'
 }).join('');
 const bosses=[['Clockwork Bomb Bot',2,'bot'],['Root Titan',4,'titan'],['Tempest Ray',9,'ray'],...wild.guardians.map((a,i)=>[a[3],10+i,a[4]])];
 let hunts='<h3>Boss relics</h3><div class="bounties">'+bosses.map(([title,i,id])=>{
  const [w,name,,desc]=relics[id],has=game.s.armory[0].owned.includes(w);
  return '<button data-do="boss'+i+'" class="'+(has?'owned':'')+'"><strong>'+(has?'✓ ':'')+name+'</strong><span>'+title+'</span><small>'+desc+'</small></button>'
 }).join('')+'</div><h3>Weapon champions</h3><div class="bounties">'+champions.map(c=>'<button data-do="hunt:'+c.id+'"><strong>'+(game.s.medals.includes(c.id)?'✓ ':'')+labels[c.weapon]+'</strong>'+c.name+'</button>').join('')+'</div>';
 if(game.campaign)hunts='<div class="chapterRewards">'+modules.campaign.chapters.map((c,i)=>'<section><b>'+(game.s.campaign.clears[i]?'✓ ':'')+(i+1)+' · '+c.boss+'</b><p>'+combat.labels[c.weapon]+' · awarded to both heroes</p></section>').join('')+'</div>';
 const guide=['Stars from shells, discoveries and battles go to each hero. Pick a specialisation at Lv.3 and switch it here for free.',
  'Choose a weapon for each player. Every five shells raise both equipped weapons by one level, up to Lv.5.',
  'Select a boss to plot a route. Boss weapons go straight to both players. Pick up each champion drop and replay to upgrade.'][page];
 show('gear','Skills & gear',nav+'<p class="gearTip">'+(game.campaign?['Hidden crests and chapter medals award stars to every hero. Choose a specialisation at Lv.3.','Choose equipment separately for each hero. Spend three stars to improve the equipped weapon, up to Lv.5.','Each chapter boss awards its weapon to both heroes.'][page]:guide)+'</p>'+(page===2?hunts:'<div class="gearGrid">'+cards+'</div>')+row(btn('Back to adventure','play','gold')+btn('Change partner','mate')));
 if(focus&&usingPad){
  const n=buttons().findIndex(el=>el.dataset.do===focus);select(n<0?page:n)
 }
}
function updateGearHud(){
 for(const p of game.party){
  const a=game.armory(p),el=$('#loadout'+p.id),m=game.s.mastery[p.kind];
  const name=combat.skills[p.kind],cd=p.skillCd>0?Math.ceil(p.skillCd)+'s':'Ready';
  const up=m.stars>=combat.prices[m.level];
  const summary='P'+(p.id+1)+' · '+name+' '+m.level+' · '+cd;
  const content='<b>'+summary+(up?' ★':'')+'</b><small>'+combat.labels[a.weapon]+' Lv.'+a.levels[a.weapon]+'</small>';
  if(el.dataset.text!==content){el.dataset.text=content;el.innerHTML=content}
  set($('#info'+p.id),summary+(up?' ★':''));el.classList.toggle('canUpgrade',up);
  const skill=document.querySelector('[data-seat="'+p.id+'"][data-act="skill"]');
  set(skill,p.skillCd>0?Math.ceil(p.skillCd)+'s':'Skill');
  skill.classList.toggle('cooling',p.skillCd>0)
 }
}
const remapLabels=['Jump','Dash','Shoot','Use','Hero skill','Change weapon'];
const remapActions=[0,1,2,3,6,10];
function beginRemap(seat){
 if(ports.slots[seat]===null){show('remap','Connect P'+(seat+1),'<p>Connect the controller to your computer and press a button, then open Remap again.</p>'+row(btn('Back','cancel-remap','gold')));return}
 remap={seat,at:0,previous:[],armed:false,map:{...ports.config[seat].map}};drawRemap()
}
function drawRemap(){
 show('remap','Remap P'+(remap.seat+1),'<div class="remapPrompt">Release all buttons, then press the button for<br><b>'+remapLabels[remap.at]+'</b><p class="small">'+(remap.at+1)+' / 6 · Keyboard Esc cancels</p></div>'+row(btn('Cancel','cancel-remap')))
}
function captureRemap(raw){
 const g=Array.from(raw).find(p=>p?.index===ports.slots[remap.seat]);if(!g)return;
 const down=Array.from(g.buttons,b=>!!b?.pressed||(b?.value||0)>.54);
 if(!down.some(Boolean)){remap.armed=true;return}
 if(!remap.armed)return;
 const button=down.findIndex(Boolean),action=remapActions[remap.at];
 // One physical button must not trigger two remapped gameplay actions.
 if(remapActions.slice(0,remap.at).some(a=>remap.map[a]===button))return;
 remap.map[action]=button;remap.armed=false;remap.at++;
 if(remap.at===remapActions.length){
  ports.config[remap.seat].map=remap.map;ports.previous.clear();store(slot+'.padcfg',ports.config);remap=null;remapUntil=performance.now()+400;partyMenu()
 }else drawRemap()
}

let pendingSave;
function backups(){
 show('backup','Save files','<p>Progress saves automatically on this device. Make a backup before moving the game or switching browsers.</p><div class="stack">'+btn('Save a backup','export','gold')+btn('Load a backup','import')+btn('Back','back')+'</div><small id="result" role="status"></small>')
}
function action(id){
 if(id==='chapters')return chapterMenu();
 if(id==='retry-act'){game.loadChapterAct();events();resume();return}
 if(id.startsWith('forge:')){const p=game.party[+id.split(':')[1]],a=game.armory(p),m=game.s.mastery[p.kind];if(m.stars>=3&&a.levels[a.weapon]<5){m.stars-=3;a.levels[a.weapon]++;save()}return gearMenu(1)}
 if(id.startsWith('chapter:')||id.startsWith('remix:')){const i=+id.split(':')[1];if(i>0&&!game.s.campaign.clears[i-1])return;if(id.startsWith('remix:')&&!game.s.campaign.clears[i])return;game.beginCampaign(i,0,id.startsWith('remix:'));events();resume();return}
 if(id==='next-chapter'){const i=game.campaign.chapter+1;if(i<10){game.beginCampaign(i,0,false);events();resume()}else chapterMenu();return}
 if(id==='gear')return gearMenu();
 if(id==='mate'){mode='pause';return partyMenu()}
 if(id.startsWith('gear'))return gearMenu(+id.at(-1),id);
 if(id.startsWith('level')){if(game.upgrade(+id.at(-1))){save();playEffect('bell')}return gearMenu(0,id)}
 if(id.startsWith('path')){const m=game.s.mastery[+id.at(-2)];if(m.level>=3){m.path=+id.at(-1);save()}return gearMenu(0,id)}
 if(id.startsWith('seas')){chart(+id.at(-1));if(usingPad)select(+id.at(-1));return}
 if(id==='unpin'){game.s.waypoint=null;save();return chart(mapPage)}
 if(id.startsWith('boss'))return action('track'+id.slice(4));
 if(id.startsWith('equip:')){const [,seat,w]=id.split(':');const p=game.party[+seat],a=game.armory(p);if(a.owned.includes(w)){a.weapon=w;p.charge=0;p.fireCd=0;save()}return gearMenu(1,id)}
 if(id.startsWith('hunt:')){game.voyagePin=null;game.leaveVoyage();game.s.waypoint=null;game.hunt=id.slice(5);resume();notice('Follow the gold marker to '+combat.champions.find(c=>c.id===game.hunt).name);return}
 if(id.startsWith('profile')){const i=+id.at(-1);ports.config[i].profile=(ports.config[i].profile+1)%3;store(slot+'.padcfg',ports.config);partyMenu();return}
 if(id.startsWith('remap')){beginRemap(+id.at(-1));return}
 if(id==='cancel-remap'){remap=null;partyMenu();return}
 if(id==='reset-pads'){ports.config=[{profile:0,map:{}},{profile:0,map:{}}];store(slot+'.padcfg',ports.config);partyMenu();return}
 if(id==='backup')return backups();
 if(id==='export'){
  save();const u=URL.createObjectURL(new Blob([JSON.stringify(saved)],{type:'application/json'})),a=document.createElement('a');
  a.href=u;a.download='Twin_Tides_Save.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);
  $('#result').textContent='Look for Twin_Tides_Save.json in your downloads.';return
 }
 if(id==='import'){
  const f=document.createElement('input');f.type='file';f.accept='.json,application/json';
  f.onchange=async()=>{
   try{
    if(!f.files.length||f.files[0].size>30000)throw new Error();
    const next=readSave(JSON.parse(await f.files[0].text()));if(mode!=='backup')return;
    pendingSave=next;show('loadbackup','Load this adventure?','<p>Fishman and '+names[next.partner]+' · '+next.shells.length+'/74 shells</p><p>Loading this backup will replace the current progress on this device.</p>'+row(btn('Cancel','backup','gold')+btn('Load','apply')))
   }catch{if($('#result'))$('#result').textContent='Choose a valid Twin Tides backup. Your current progress is safe.'}
  };
  f.click();return
 }
 if(id==='apply'&&pendingSave){
  partner=pendingSave.partner;store(slot+'.mate',partner);saved=pendingSave;pendingSave=null;
  store(slot,saved);menuUI();return start(false)
 }

 if(id==='reload')return location.reload();if(id==='back')return back();
 if(id==='menu')return menu();
 if(id==='crew')return partyMenu();
 if(id==='help')return how();
 if(id==='chart')return chart();
 if(id==='voyages')return voyagesMenu();
 if(id.startsWith('voyage:')){game.plotVoyage(+id.split(':')[1]);resume();return}
 if(id==='leave-voyage'){game.leaveVoyage();game.voyagePin=null;resume();return}
 if(id==='next')return next();
 if(id==='restart')return show('confirm','Start over?','<p>This starts a new chapter campaign on this device.</p>'+row(btn('Keep playing','back','gold')+btn('Restart','new')));
 if(id==='new'){save();return start(true)}
 if(id==='travel'){if(game.travel(game.s.tracked)){game.entered=game.s.tracked;events();resume()}return}
 if(id==='go'&&!game.s.waypoint)game.track(game.s.tracked,true);
 if(id==='go'||id==='play'){resume();return}
 if(['swap','partner','quality','touch','rumble','glass'].includes(id)){
  if(id==='swap'){ports.switch();store(slot+'.swap',ports.swap);store(slot+'.padcfg',ports.config)}
  if(id==='partner'){partner=partner%3+1;store(slot+'.mate',partner);game?.setPartner(partner);menuUI();if(game)save()}
  if(id==='quality'){quality=(quality+1)%3;store(slot+'.graphics',quality);view?.qualityMode(quality)}
  if(id==='touch'){touchMode=(touchMode+1)%3;store(slot+'.touch',touchMode);applyTouch()}
  if(id==='glass'){glass=glass<.3?.35:glass<.45?.5:.2;store(slot+'.glass',glass);document.documentElement.style.setProperty('--glass',glass)}
  if(id==='rumble'){rumble=!rumble;store(slot+'.feedback',rumble);if(rumble)vibrate(pair,.48,200)}
  const last=pick;partyMenu();if(last>=0)select(last);return
 }
 if(id.startsWith('track')){game.voyagePin=null;game.leaveVoyage();
  game.s.waypoint=null;game.hunt=null;const i=Number(id.slice(5));if(i!==5)game.race=null;game.track(i,true);save();chart();
  if(usingPad){const b=buttons();select(b.findIndex(e=>e.dataset.do===id))}return
 }
 if(id.startsWith('end')){game.finish(Number(id.at(-1)));events();story()}
}
panel.onclick=e=>{const b=e.target.closest('button');if(b)action(b.dataset.do)};
overlay.onclick=e=>{if(e.target===overlay&&mode!=='story')back()};
$('#help').onclick=how;$('#crew').onclick=partyMenu;$('#mini').onclick=$('#objective').onclick=chart;$('#pause').onclick=pause;
$('#start').onclick=()=>start(false);$('#prism').onclick=()=>start(false,true);$('#skills').onclick=()=>gearMenu();
async function start(fresh,explore=false,legacy=false){
 if(mode==='loading')return;
 sound();mode='loading';clearInput();const fade=$('#fade');fade.textContent='Preparing the next chapter…';fade.hidden=false;
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 try{
  modules.campaign.deactivate();
  if(view&&view.chapterOnly!==!legacy){view.renderer.dispose?.();view=null}
  if(!view)view=new World(canvas,!legacy);else view.reset();toastUntil=miniAt=0;$('#toast').hidden=true;
  game=new Adventure(2,fresh?null:saved);game.setPartner(partner);if(!legacy)game.beginCampaign();view.qualityMode(quality);lastInput='';applyTouch();
  lastSave=0;events();view.render(game,.016);$('#title').hidden=true;
  if(game.campaign){if(explore)chapterMenu();else resume()}else if(explore){
   game.modal=null;game.hunt=null;
   if(game.s.tracked<10&&!game.s.waypoint)game.track(10,true);
   chart(1)
  }else if(game.modal)story();else resume();
  updateHud(true)
 }catch(e){
  console.error(e);game=null;
  show('error','Couldn’t open the game','<p>'+(/WebGL/i.test(String(e))?'This browser could not start WebGL. Use Chrome, Edge or Safari with hardware acceleration enabled.':'Please reload the game and try again.')+'</p><small id="issue"></small>'+row(btn('Back','back','gold')));
  $('#issue').textContent=e.message
 }finally{fade.hidden=true}
}

let toastUntil=0,miniAt=0,lastInput='',tapFire=false,drag=null;
const keys=new Set(),press=new Set();
let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const useTouch=()=>touchMode===1||(!touchMode&&touch&&!pair.every(Boolean));
function applyTouch(){
 const live=touchSeats(touchMode,touch,pair);
 document.body.classList.toggle('touch',live.some(Boolean));
 document.body.classList.toggle('hybrid',live[0]!==live[1]);
 document.querySelectorAll('.deck').forEach((el,i)=>{
  el.hidden=!live[i];
  if(!live[i]){
   const f=fingers[i];Object.assign(f,{x:0,z:0,pointer:null,hold:false,glide:false,taps:{}});
   el.querySelector('i').style.transform=''
  }
 })
}
function notice(str){const toast=$('#toast');toast.textContent=str;toast.hidden=false;toastUntil=game.time+2.7}
function events(){
 for(const e of game.effects.splice(0)){
  if(e.type==='save')save();
  else if(e.type==='stars'){game.starTime=game.time+2.25;game.starCount=e.extra}
  else if(e.type==='treasure'){game.treasureTime=game.time+5;game.treasure=e.extra;playEffect('win')}
  else if(e.type==='toast')notice(e.extra);
  else if(e.type==='chapter-clear')chapterResult();
  else if(e.type==='chapter'){view.reset();view.snap=true}
  else if(e.type==='choice')decision();
  else if(e.type==='map')chart();
  else {
   playEffect(e.type);
   if(rumble&&['hit','win','shell','twin','burst'].includes(e.type))vibrate(pair,e.type==='hit'?.8:e.type==='twin'?.55:.24,e.type==='twin'?320:110);
   view.effect(e)
  }
 }
}
function marker(o){
 const el=$('#markers');let m=el.firstChild;
 const d=distance(game.lead,o);
 if(d<3.36||game.won&&o.id===4){el.hidden=true;return}
 el.hidden=false;
 if(!m){m=document.createElement('div');m.className='marker';m.innerHTML='<b></b><i><span>!</span></i>';el.append(m)}
 const coord=view.pos(o.x,surface(o.x,o.z)+Math.min(5.5,d*.029+3.38),o.z);
 let x=coord.x,y=coord.y;
 const limitX=innerWidth<640?.7:(innerWidth>=920&&d>=25?Math.min(.83,1-310/innerWidth):.82),limitY=.53;
 const edge=coord.behind||abs(x)>limitX||y<-.74||y>.74;
 if(o.boss&&!edge){el.hidden=true;return}
 const offsetX=o.x-game.lead.x,offsetZ=o.z-game.lead.z;
 const u=cos(view.yaw)*offsetX-sin(view.yaw)*offsetZ,v=cos(view.yaw)*offsetZ+sin(view.yaw)*offsetX;
 if(edge){
  const k=Math.max(abs(u)/limitX,abs(v)/limitY);
  x=clamp(u/k,-limitX,limitX);y=clamp(-v/k,-limitY,limitY);
  if(x>.36&&y>.016)y=.016;
  if(x<-.36&&useTouch()&&y>.17)y=.08;
  if(useTouch()&&abs(x)>.3&&y<-.24)y=-.15;
 }
 if(x<-.29)y=Math.min(y,useTouch()?.09:.37);
 if(x>.32&&y>.18)y=.065;
 if(useTouch()&&y<-.24)y=-.17;
 if(!$('#toast').hidden&&y>.42&&Math.abs(x)<.54)y=.32;
 m.className=edge?'marker edge':'marker';
 m.style.left=(50+x*50)+'%';m.style.top=(50-y*50)+'%';
 const title=(innerWidth>=920&&d>=25?(o.chapter?(game.campaign.done?'Exit':'Objective'):o.champion?o.title:places[o.id]?.name||o.title)+' · ':'')+Math.ceil(d)+' m';
 if(m.firstChild.textContent!==title)m.firstChild.textContent=title;
 m.lastChild.style.rotate=edge?Math.atan2(v,u)*180/Math.PI-135+'deg':'-45deg';
 m.lastChild.firstChild.style.rotate=edge?135-Math.atan2(v,u)*180/Math.PI+'deg':'45deg';
}
const heart='<svg viewBox="0 0 24 24"><path d="M12 21C9 19 1 13 1 8C1 .6 9 .2 12 6C15 .2 23 .6 23 8C23 13 15 19 12 21Z"/><path d="M5 8Q5 6 7 6" fill="none"/></svg>';
function set(el,data){if(el.textContent!==data)el.textContent=data}
function updateHud(force){
 const g=game,s=g.s,job=g.objective(),hp=s.hp+'/'+g.maxHP;
 if($('#hearts').dataset.hp!==hp){
  $('#hearts').dataset.hp=hp;$('#hearts').innerHTML=Array.from({length:g.maxHP},(_,i)=>'<i class="'+(i>=s.hp?'empty':'')+'">'+heart+'</i>').join('');
  $('#hearts').setAttribute('aria-label',hp+' hearts')
 }
 set($('#shells'),g.campaign?s.campaign.crests.slice(g.campaign.chapter*3,g.campaign.chapter*3+3).filter(Boolean).length+'/3 crests':s.shells.length+'/74');
 set($('#level'),g.surge>0?'Shield '+g.surge.toFixed(1)+'s':g.calls?'P'+(g.calls===1?'2':'1')+' · '+Math.ceil(g.call)+'s':g.meter>=100?(pair.every(Boolean)||useTouch()?'Both LB':pair[0]?'LB + I':pair[1]?'U + LB':'U + I'):Math.floor(g.meter)+'%');
 $('#duoGauge em').style.width=(g.surge>0?g.surge*100/4.5:g.meter)+'%';
 $('#duoGauge').classList.toggle('ready',g.meter>=100||g.surge>0);
 score();
 const hero=g.s.mastery[0];
 set($('#skill'),'★ '+hero.stars);
 const reward=$('#reward');
 reward.hidden=!(g.treasureTime>g.time||g.starTime>g.time);
 if(!reward.hidden)set(reward,g.treasureTime>g.time?'★ '+g.treasure+' · Equipped by both heroes':'+'+g.starCount+' ★ for every hero');
 updateGearHud();
 set($('#questTitle'),job.title+(job.champion?'':job.id>0&&job.id<4?'  ·  Calls '+g.clues+'/3':job.id>=10&&job.id<14?'  ·  '+g.s.progress.slice(10,14).filter(x=>x===3).length+'/4 colours':job.id>=6&&job.id<=9?'  ·  Beacons '+g.keys+'/3':''));
 set($('#questGoal'),job.goal);
 if(game.time>toastUntil)$('#toast').hidden=true;
 const trigger=g.prompt(),pr=$('#prompt');
 pr.hidden=!trigger;
 if(trigger){
  const first=g.prompt(g.lead),second=g.prompt(g.party[1]);
  if(first?.[0]==='stone'&&second?.[0]==='stone'&&first[2]!==second[2])set(pr,'P1 · '+first[1]+'    P2 · '+second[1]);
  else set(pr,(pair.some(Boolean)?'Y  ·  ':useTouch()?'':'E / P  ·  ')+trigger[1])
 }
 const boss=g.boss;$('#boss').hidden=!boss;
 if(boss){set($('#boss label'),boss.boss+((boss.zone>=10||['titan','manta'].includes(boss.kind))?' · '+(boss.stage+1)+'/3':''));$('#boss i').style.width=max(0,100*boss.hp/boss.max)+'%'}
 if(force||g.time>=miniAt){board($('#miniCanvas'),true);miniAt=g.time+.085}
 marker(job);
 const type=pair.some(Boolean)?'pad':'keys';
 if(type!==lastInput){
  $('#guide').innerHTML=type==='pad'?caps([['A','Jump'],['B','Dash'],['X','Shoot'],['Y','Use'],['LT','Skill'],['↓','Gear'],['View','Map']]):'<span><b>P1</b> WASD · J · Space · Shift · E</span><span><b>P2</b> Arrows · K · L · O · P</span><span>H / ; Skill · V Gear · M Map</span>';
  lastInput=type
 }
}
function buttons(){
 if(mode==='menu')return [...document.querySelectorAll('.actions button')];
 return [...panel.querySelectorAll('button:not(.close):not(:disabled)')]
}
function select(index){
 document.querySelectorAll('.picked').forEach(e=>e.classList.remove('picked'));
 const a=buttons();if(!a.length)return;
 pick=(index+a.length)%a.length;a[pick].classList.add('picked');a[pick].scrollIntoView({block:'nearest'})
}
function navigate(dir,vertical){
 if(pick===-1){select(0);return}
 const btns=buttons();
 if(!btns.length)return;
 if(vertical&&['crew','chart'].includes(mode)){
  const here=btns[pick];if(!here){select(0);return}
  const x=here.offsetLeft+here.offsetWidth*.5,y=here.offsetTop+here.offsetHeight*.5;
  let next=-1,best=Infinity;
  for(let i=0;i<btns.length;i++){
   const b=btns[i],dx=Math.abs(b.offsetLeft+b.offsetWidth*.5-x),dy=(b.offsetTop+b.offsetHeight*.5-y)*dir;
   if(dy<=4)continue;const score=dy+dx*.61;
   if(score<best){best=score;next=i}
  }
  if(next>=0){select(next);return}
 }
 select(pick+dir)
}
function menuKey(code){
 if(mode==='remap'){if(code==='Escape'){remap=null;partyMenu()}return}
 if(code==='Escape'){if(mode!=='menu')back();return}
 if(mode==='help'&&['ArrowDown','ArrowUp'].includes(code)){panel.scrollBy({top:code==='ArrowDown'?110:-110,behavior:'smooth'});return}
 if(['ArrowRight','ArrowDown','ArrowUp','ArrowLeft'].includes(code)){
  navigate(['ArrowRight','ArrowDown'].includes(code)?1:-1,['ArrowDown','ArrowUp'].includes(code));return
 }
 if(['Enter','Space','KeyE'].includes(code)){
  if(mode==='story')return next();
  if(mode==='chart'&&pick!==-1&&buttons()[pick]?.dataset.do==='track'+game.s.tracked)return action('go');
  if(pick===-1&&buttons().includes(document.activeElement)&&document.activeElement.offsetParent)return document.activeElement.click();
  buttons()[Math.max(pick,0)]?.click()
 }
}
const fingers=Array.from({length:2},()=>({x:0,z:0,pointer:null,hold:false,glide:false,taps:{}}));
function clearInput(){
 keys.clear();press.clear();tapFire=false;drag=null;
 game?.party.forEach(p=>p.charge=0);
 fingers.forEach((v,i)=>{Object.assign(v,{x:0,z:0,pointer:null,hold:false,glide:false,taps:{}});const o=$('#joy'+i+' i');if(o)o.style.transform=''});
 document.querySelectorAll('[data-act]').forEach(b=>b._pointerId=null);
}
function makeTouch(){
 $('#touch').innerHTML=fingers.map((v,i)=>'<div class="deck"><div class="stick" id="joy'+i+'"><i>P'+(i+1)+'</i></div><div class="cross">'+['jump','dash','fire','use','link','recall'].map((a,k)=>'<button data-seat="'+i+'" data-act="'+a+'" class="tc tc'+label[k]+'" aria-label="P'+(i+1)+' '+a+'">'+label[k]+'</button>').join('')+'</div><div class="skills"><button data-seat="'+i+'" data-act="skill" aria-label="P'+(i+1)+' special skill">Skill</button><button data-seat="'+i+'" data-act="cycle" aria-label="P'+(i+1)+' change weapon">Swap</button></div><div class="loadout" role="button" tabindex="0" id="loadout'+i+'" aria-label="Open gear"></div></div>').join('');
 fingers.forEach((v,i)=>{
  const move=e=>{
   if(v.pointer!==e.pointerId)return;
   const r=e.currentTarget.getBoundingClientRect(),size=r.width*.356,x=(e.clientX-r.left-r.width/2)/size,z=(e.clientY-r.top-r.height/2)/size;
   const d=max(1,hypot(x,z));v.x=x/d;v.z=z/d;
   $('#joy'+i+' i').style.transform='translate('+v.x*size+'px,'+v.z*size+'px)'
  };
  const b=$('#joy'+i);
  b.onpointerdown=e=>{if(v.pointer!==null)return;v.pointer=e.pointerId;b.setPointerCapture(v.pointer);move(e)};
  b.onpointermove=move;
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(v.pointer===e.pointerId){v.x=v.z=0;v.pointer=null;b.firstChild.style.transform=''}}
 });
 for(const b of document.querySelectorAll('[data-act]')){
  const finger=fingers[+b.dataset.seat],key=b.dataset.act;
  b._pointerId=null;
  b.onpointerdown=e=>{if(b._pointerId!==null)return;b._pointerId=e.pointerId;b.setPointerCapture(e.pointerId);finger.taps[key]=true;if(key==='jump')finger.glide=true;if(key==='fire')finger.hold=true};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
   if(b._pointerId!==e.pointerId)return;b._pointerId=null;
   if(key==='jump')finger.glide=false;if(key==='fire')finger.hold=false;
   if(e.type!=='pointerup'){delete finger.taps[key];if(key==='fire'&&game)game.party[+b.dataset.seat].charge=0}
  }
 }
 document.querySelectorAll('.loadout').forEach(b=>{b.onclick=()=>{if(mode==='play')gearMenu()};b.onkeydown=e=>{if(e.key==='Enter')gearMenu()}});
 $('#prompt').onclick=()=>fingers[game.prompt(game.lead)?0:1].taps.use=true
}
makeTouch();applyTouch();

window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.code==='Tab')return;
 if(['Space','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Enter','Escape'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 usingPad=false;applyTouch();
 if(mode==='loading')return;
 if(mode!=='menu'&&!muted&&(music.paused||soundEngine?.state==='suspended'))sound();
 if(mode!=='play'){
  if(mode==='chart'&&e.code==='KeyM'||mode==='gear'&&e.code==='KeyV')return resume();
  return menuKey(e.code)
 }
 if(e.code==='Escape')return pause();
 if(e.code==='KeyM')return chart();
 if(e.code==='KeyV')return gearMenu();
 if(e.code==='KeyC'){view.pitch=0;view.yaw=0}
 keys.add(e.code);press.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function onBlur(){clearInput();if(mode==='play')pause();if(document.hidden)music.pause()}
window.addEventListener('blur',onBlur);document.addEventListener('visibilitychange',()=>{if(document.hidden)onBlur()});
window.addEventListener('pagehide',save);
window.addEventListener('resize',()=>{clearInput();view?.resize()});
window.visualViewport?.addEventListener('resize',()=>{clearInput();view?.resize()});
document.addEventListener('contextmenu',e=>{if(mode==='play')e.preventDefault()});
document.addEventListener('gesturestart',e=>{if(mode==='play')e.preventDefault()},{passive:false});
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')touch=true;
 usingPad=false;applyTouch();pick=-1;document.querySelectorAll('.picked').forEach(b=>b.classList.remove('picked'));
 if(mode!=='menu')sound()
},true);
canvas.onpointerdown=e=>{
 if(mode!=='play')return;
 canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
};
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
 if(abs(dx)+abs(dy)>1)drag.moved=true;
 view.yaw-=dx*.0066;view.pitch=clamp(view.pitch+dy*.004,-.18,.88)
};
canvas.onpointerup=e=>{if(drag?.id===e.pointerId&&!drag.moved)tapFire=true;drag=null};
canvas.onpointercancel=()=>drag=null;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();if(game)show('lost','Graphics paused','<p>Reload to restore your last save.</p>'+row(btn('Reload','reload','gold')),false)});
function controllers(){
 let raw=[];try{raw=navigator.getGamepads?.()||[]}catch{}
 const oldPair=pair;pair=ports.read(raw);
 if(oldPair.some((p,i)=>p?.index!==pair[i]?.index))applyTouch();
 if(remap)captureRemap(raw);
 if(ports.active&&!usingPad){usingPad=true;applyTouch();if(!['loading','play','help'].includes(mode)&&pick<0)select(0)}
 if(ports.removed.length){applyTouch();if(mode==='play')pause(true)}
 padUI();return pair
}
function gamepadUI(pads){
 if(remap||performance.now()<remapUntil)return;
 for(const pad of pads){
  if(!pad||pad.newDevice&&mode==='crew')continue;
  const {hit,dir}=pad;
  if(mode==='play'){
   if(hit[9]){pause();return}
   if(hit[8]){chart();return}
   if(hit[13]){gearMenu();return}
   if(hit[11]){view.yaw=view.pitch=0}
  }else if(mode!=='loading'){
   if(mode==='help'&&dir){panel.scrollBy({top:dir*120,behavior:'smooth'});return}
   if(hit[9]&&mode==='pause'){resume();return}
   if(hit[1]||hit[8]){menuKey('Escape');return}
   if(dir){navigate(dir,hit[12]||hit[13]||Math.abs(pad.z)>Math.abs(pad.x));return}
   if(hit[0]||hit[9]){
    if(mode==='chart'&&pick!==-1&&buttons()[pick]?.dataset.do==='track'+game.s.tracked){action('go');return}
    menuKey('Enter');return
   }
  }
 }
}
function inputs(dt,pads){
 const down=k=>keys.has(k),once=k=>press.has(k);
 const pad=pads.find(p=>p&&(p.turn||p.look));
 view.yaw+=((Number(down('KeyQ'))-Number(down('KeyR')))*2.1-(pad?.turn||0)*2.56)*dt;
 view.pitch=clamp(view.pitch+(pad?.look||0)*dt,-.18,.88);
 const c=cos(view.yaw),s=sin(view.yaw);
 const all=game.party.map((p,i)=>{
  const ctrl=translatePad(pads[i]),f=fingers[i],tap=f.taps;
  let x=ctrl.x+f.x,z=ctrl.z+f.z;
  if(!i){x+=down('KeyD')-down('KeyA');z+=down('KeyS')-down('KeyW');
   ctrl.fire||=down('KeyJ')||down('KeyF')||once('KeyJ')||tapFire;
   ctrl.jump||=once('Space')||once('KeyZ');ctrl.dash||=once('ShiftLeft')||once('ShiftRight');ctrl.use||=once('KeyE');
   ctrl.skill||=once('KeyH');ctrl.cycle||=once('KeyG');
   ctrl.link||=once('KeyU');ctrl.recall||=once('KeyT')
  }else{
   x+=down('ArrowRight')-down('ArrowLeft');z+=down('ArrowDown')-down('ArrowUp');
   ctrl.fire||=down('KeyK')||once('KeyK');ctrl.jump||=once('KeyL');ctrl.dash||=once('KeyO');ctrl.use||=once('KeyP');
   ctrl.skill||=once('Semicolon');ctrl.cycle||=once('BracketRight');
   ctrl.link||=once('KeyI');ctrl.recall||=once('KeyN')
  }
  ctrl.glide=!!(f.glide||pads[i]?.down[0]||down(i?'KeyL':'Space')||(!i&&down('KeyZ')));ctrl.fire||=f.hold;for(const k of Object.keys(tap))ctrl[k]=true;
  f.taps={};return {...ctrl,x:c*x+s*z,z:-s*x+c*z}
 });
 tapFire=false;press.clear();return all
}

let then=0,cost=0,frames=0;
function tick(now){
 const dt=Math.max(.001,Math.min(.173,(now-then)*.001));then=now;
 const pads=controllers(),before=mode;if(!document.hidden)gamepadUI(pads);if(before!==mode){requestAnimationFrame(tick);return}
 if(view&&game&&(mode==='play'||mode==='story'||mode==='decision')){
  const playing=mode==='play';
  if(playing){
   const control=inputs(dt,pads),steps=Math.ceil(dt*60);
   for(let i=0;i<steps;i++){
    game.step(dt/steps,control);
    if(game.modal)break;
    for(const a of control){a.jump=a.dash=a.use=a.link=a.recall=a.skill=a.cycle=false}
   }
   events();
   if(game.modal)story();
   if(game.time-lastSave>4)save()
  }
  view.render(game,dt,!playing);
  if(mode==='play')updateHud();
  if(playing&&++frames>24){
   cost+=dt;
   if(frames===65){if(quality===0&&cost>1.15&&view.detail>.65){view.detail*=.76;view.resize()}cost=0;frames=0}
  }
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)


if(new URLSearchParams(location.search).has('qa'))window.fishQA={get game(){return game},get view(){return view},get mode(){return mode},start,action,resume,next,ports,clearInput,inputs,get fingers(){return fingers},get pair(){return pair}};
return {}})();
