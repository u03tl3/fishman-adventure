/* Fishman v36: original WebGL world, sharing v35's story/combat/reward engine.
   X/Z map the existing playfield; Y is real jump/platform height. No remote assets. */
(()=>{'use strict';
const T=window.THREE;if(!T)return;
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const themes=[
 ['The Fishman Experiment',0x91d5dd,0xa7cec4,0x537b83],['Naughty’s Secret Power',0xa3dfcc,0x78bf82,0x866653],
 ['Underwater Allies',0x368fc5,0x72c6c6,0x397d91],['Roxy’s City Battle',0x9ed8e6,0x94bca6,0x6a849b],
 ['The Three Trials',0x38456f,0x9489b5,0x5c577b],['The Yellow Submarine',0x267ead,0x61b2b1,0x356d8d],
 ['The Sunken Library',0x2d507d,0x8db7ce,0x515e92],['Whirlpool Caverns',0x3c73a8,0x86b9c9,0x5a77aa],
 ['Barky’s Root Fortress',0x6b7896,0x94a98d,0x685e7b],['The Final Boss Arena',0x242d62,0xaca1cc,0x5b4b8e]
];
const names={fish:'Fishman',kai:'Kai',roxy:'Roxy',humpty:'Humpty',gozilla:'Gozilla',sub:'Submarine'};
const colors={fish:0x32d4ce,kai:0x3887da,roxy:0x4abf8c,humpty:0xffe6b5,gozilla:0x38afc6,sub:0xffcf4b};
const sx=x=>x/32,sz=y=>(y-350)/24;
const materials=new Map(),geometries={};
function mat(color,glow=false,alpha=1){const key=[color,glow,alpha].join(':');if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:.56,metalness:.09,emissive:glow?color:0,emissiveIntensity:glow?.4:0,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));return materials.get(key);}
function geo(type){if(!geometries[type])geometries[type]=type==='sphere'?new T.SphereGeometry(1,24,18):type==='box'?new T.BoxGeometry(1,1,1):type==='cone'?new T.ConeGeometry(1,1,6):type==='crystal'?new T.OctahedronGeometry(1):type==='ring'?new T.TorusGeometry(1,.08,6,40):new T.CylinderGeometry(1,1,1,16);return geometries[type];}
function mesh(parent,type,color,x=0,y=0,z=0,a=1,b=1,d=1,glow=false,alpha=1){const m=new T.Mesh(geo(type),mat(color,glow,alpha));m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=alpha===1;m.receiveShadow=true;parent.add(m);return m;}
function group(parent){const g=new T.Group();parent.add(g);return g;}
function ring(parent,color,x,y,z,r,alpha=1){const m=mesh(parent,'ring',color,x,y,z,r,r,r,true,alpha);m.rotation.x=-Math.PI/2;return m;}
function eyes(parent,y,z,w=.27){for(const side of [-1,1]){mesh(parent,'sphere',0xffffff,side*w,y,z,.22,.28,.14);mesh(parent,'sphere',0x142c42,side*w,y,z+.13,.105,.15,.07);mesh(parent,'sphere',0xffffff,side*w-.03,y+.06,z+.19,.035,.045,.02);}}
function heroModel(hero){const root=new T.Group(),body=group(root),col=colors[hero]||0x79c6d6;root.userData.body=body;
 if(hero==='sub'){
  mesh(body,'sphere',col,0,1.05,0,.98,.85,1.8);mesh(body,'box',col,0,1.9,-.3,.8,.65,.8);
  mesh(body,'cylinder',0xffeaa0,0,2.4,-.3,.1,.8,.1);mesh(body,'box',0xffeaa0,0,2.8,-.05,.2,.17,.6);
  for(const z of [-.9,0,.9])for(const x of [-.92,.92])mesh(body,'sphere',0x5ee7f5,x,1.1,z,.1,.28,.28,true);
  const prop=group(body);prop.position.set(0,1,-1.85);mesh(prop,'box',0xffb94a,0,0,0,1.5,.15,.15);mesh(prop,'box',0xffb94a,0,0,0,.15,1.5,.15);root.userData.prop=prop;eyes(body,1.4,1.45,.32);
 }else if(hero==='fish'){
  mesh(body,'sphere',col,0,.85,-.35,.58,.55,1.05);const tail=group(body);tail.position.set(0,.65,-1.3);for(const x of [-.38,.38]){const fin=mesh(tail,'sphere',0x47e3df,x,0,-.3,.57,.12,.55);fin.rotation.y=x;}root.userData.tail=tail;
  mesh(body,'sphere',0xffc89f,0,1.95,.35,.64,.65,.57);for(let i=-1;i<=1;i++)mesh(body,'cone',0x623b36,i*.29,2.64,.15,.27,.68,.32);
  eyes(body,2.05,.86);mesh(body,'sphere',0xffc89f,0,1.82,.91,.19,.15,.15);
  mesh(body,'sphere',0xef4965,0,1.43,.34,.65,.13,.5);mesh(body,'box',0xf45c72,-.63,1.25,-.1,.2,.6,.7);
  const pod=group(root);mesh(pod,'sphere',0xe8f7ed,0,.25,-.1,.92,.3,1.15);ring(pod,0x5feee6,0,.12,-.1,.82);root.userData.pod=pod;
 }else if(hero==='kai'){
  mesh(body,'sphere',col,0,1,0,.6,.7,.42);mesh(body,'sphere',0xffc89f,0,2.03,0,.62,.65,.55);
  for(let i=-1;i<=1;i++)mesh(body,'cone',0x373247,i*.29,2.72,-.12,.3,.65,.35);
  eyes(body,2.1,.5);for(const x of [-.31,.31])mesh(body,'sphere',0x73edec,x,2.57,.35,.29,.2,.15,true);
  mesh(body,'sphere',0x9c6dff,.72,.92,.45,.22,.34,.22,true);
 }else if(hero==='humpty'){
  mesh(body,'sphere',col,0,1.4,0,.81,1.14,.67);eyes(body,1.7,.61,.29);mesh(body,'sphere',0xe29577,0,1.22,.65,.18,.08,.08);
  mesh(body,'box',0x885bbd,0,.66,0,1.25,.25,1.05);
 }else{
  mesh(body,'sphere',col,0,1.05,-.2,.83,.94,.72);mesh(body,'sphere',0xb7e6bd,0,1.03,.39,.57,.63,.24);
  mesh(body,'sphere',col,0,2.03,.4,.73,.7,.7);mesh(body,'sphere',col,0,1.85,.94,.68,.36,.65);eyes(body,2.28,.94,.37);
  const tail=group(body);tail.position.set(0,.7,-.75);const tm=mesh(tail,'cone',col,0,0,-.8,.47,1.9,.45);tm.rotation.x=-Math.PI/2;root.userData.tail=tail;
  for(let i=0;i<5;i++){mesh(body,'cone',hero==='gozilla'?0x9ff5e3:0x218b71,0,1.9-i*.24,-.48-i*.27,.24,.52,.24,true);}
  if(hero==='roxy')for(const x of [-.35,0,.35]){const tooth=mesh(body,'cone',0xfffae1,x,1.56,1.35,.1,.22,.1);tooth.rotation.z=Math.PI;}
 }
 if(hero!=='sub'){
  const legs=[];for(const x of [-.43,.43]){if(hero!=='fish'){const leg=group(body);leg.position.set(x,.44,-.06);mesh(leg,'sphere',hero==='humpty'?0xc48760:col,0,-.12,.1,.25,.35,.4);legs.push(leg);}mesh(body,'sphere',hero==='kai'||hero==='fish'?0xffc89f:col,x*1.6,1.12,.23,.21,.38,.22);}
  root.userData.legs=legs;
 }
 const weapon=group(body);weapon.position.set(.9,1.15,.35);mesh(weapon,'cylinder',0xe7fff1,0,0,.3,.22,.65,.22).rotation.x=Math.PI/2;mesh(weapon,'ring',0x5de9ed,0,0,.66,.23,.23,.23,true);root.userData.weapon=weapon;
 const shield=mesh(root,'sphere',0x66e8f7,0,1.25,0,1.6,1.8,1.7,true,.2);shield.visible=false;root.userData.shield=shield;
 window.FishmanV35Cast?.attach(root,hero);return root;
}
function enemyModel(type,elite=false,boss=false,phase=0){const r=new T.Group(),col=elite?0xd486ed:type==='root'?0x987457:type==='mine'?0x52647e:0xd08be6;
 mesh(r,'sphere',col,0,.8,0,.65,.7,.65);eyes(r,1,.53,.26);
 if(type==='root'||type==='tree'||type==='barky'||type==='naughty'){mesh(r,'cylinder',0x7d5c48,0,.7,0,.47,1.35,.47);eyes(r,1,.47);for(const x of [-.75,0,.75])mesh(r,'sphere',0x65a478,x,1.9,0,.75,.73,.62);for(const x of [-.65,.65]){const limb=mesh(r,'box',0x987457,x,.8,0,.22,.8,.22);limb.rotation.z=-x;}}
 else if(type==='mine'||type==='robot'||type==='guardian'){for(let i=0;i<6;i++){const a=i*Math.PI/3,m=mesh(r,'cone',0xffa99c,Math.sin(a)*.78,.8+Math.cos(a)*.78,0,.15,.55,.15);m.rotation.z=-a;}ring(r,0xff796f,0,.15,0,.75);}
 else if(type==='shark'||type==='fish'||type==='leviathan'){mesh(r,'sphere',0x70c7dd,0,.7,-.55,.65,.6,1.3);mesh(r,'cone',0x6ac9e0,0,1.5,-.4,.4,.9,.4);}
 else for(let i=0;i<5;i++)mesh(r,'sphere',col,Math.cos(i*1.25)*.5,.2,Math.sin(i*1.25)*.5,.13,.45,.13);
 const key=type+':'+boss+':'+phase+':'+bridge?.state().level;
 let art=enemyArt.get(key);if(!art){const canvas=bridge?.portrait(type,boss,phase);if(canvas){const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;const material=new T.MeshStandardMaterial({map,transparent:true,alphaTest:.1,side:T.DoubleSide,roughness:.7,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.3});const geometry=new T.PlaneGeometry(3.5,3.5,24,24),pos=geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,.35*Math.max(0,1-Math.pow(pos.getX(i)/1.8,2)-Math.pow(pos.getY(i)/1.8,2)));geometry.computeVertexNormals();art={geometry,material};enemyArt.set(key,art);}}
 if(art){r.clear();const m=new T.Mesh(art.geometry,art.material);m.position.y=1.6;m.castShadow=true;r.add(m);r.userData.illustrated=true;}
 return r;
}
const enemyArt=new Map();
let renderer,world,camera,scenery,dynamic,effects,ui,bridge,stage,active=false,lastG=null,sceneKey='',time=0,lastHUD='',platforms=[],skyGems=[],entities=new Map(),jumps=new WeakMap(),heldJump=new Set(),gamepadJump=[],frame=0,lastSize='';
const focus=new T.Vector3(),desired=new T.Vector3(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
let skyMessage='',skyMessageTime=0;
function init(){stage=$('.stage-wrap');if(!stage)return false;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){console.warn('3D unavailable; using original renderer.',e.message);return false;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
 renderer.domElement.id='fishman-3d';renderer.domElement.setAttribute('aria-label','Fishman 3D world. Use movement controls, Z to jump and Space to fire.');stage.append(renderer.domElement);
 world=new T.Scene();camera=new T.PerspectiveCamera(48,1,.1,350);scenery=group(world);dynamic=group(world);effects=group(world);
 world.add(new T.HemisphereLight(0xc8f6ff,0x627878,1.2));const sun=new T.DirectionalLight(0xffeed3,2.6);sun.position.set(-15,28,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:90});sun.shadow.bias=-.001;world.add(sun);world.add(sun.target);world.userData.sun=sun;
 ui=document.createElement('div');ui.className='world3d-ui';ui.innerHTML='<div class="world3d-top"><div><div class="world3d-title">FISHMAN • V35 CHECKPOINT ADVENTURE</div><div class="world3d-chapter"></div><div class="world3d-party"></div></div><div class="world3d-tools"><button data-world="orbit">Rotate camera ↻</button><button data-world="camera">Camera: Follow</button></div></div><div class="world3d-boss" hidden></div><div class="world3d-message" role="status" aria-live="polite"></div><div class="world3d-bottom"><div class="world3d-objective"></div><div class="world3d-jumps"></div></div>';stage.append(ui);
 ui.querySelector('[data-world="orbit"]').onclick=()=>{orbit+=Math.PI/4;};
 ui.querySelector('[data-world="camera"]').onclick=e=>{overhead=!overhead;e.target.textContent='Camera: '+(overhead?'High':'Follow');};
 const toggle=document.createElement('button');toggle.id='world3d-switch';toggle.textContent='3D ON';toggle.onclick=()=>setActive(!active);$('.top-actions')?.prepend(toggle);
 renderer.domElement.addEventListener('pointerdown',e=>{if(bridge?.state().scene!=='playing')return;const rect=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);if(ray.ray.intersectPlane(ground,hit)){bridge.aim(hit.x*32,hit.z*24+350);bridge.attack();}e.preventDefault();});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setActive(false);bridge?.notify('3D graphics paused. Original view is active; use 3D ON to retry.',6);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{sceneKey='';});
 document.addEventListener('keydown',e=>{const i=['z','c','u','/'].indexOf(e.key.toLowerCase());if(i>=0&&!e.repeat&&!/input|textarea|select/i.test(e.target.tagName)&&active&&bridge?.state().scene==='playing'){e.preventDefault();jump(i);}});
 return true;
}
let overhead=false,orbit=.18;
function setActive(value){active=!!value;document.documentElement.classList.toggle('world3d-enabled',active);stage?.classList.toggle('world3d',active);if(renderer)renderer.domElement.hidden=!active;if(ui)ui.hidden=!active;if($('#world3d-switch'))$('#world3d-switch').textContent=active?'3D ON':'3D OFF';try{localStorage.setItem('fishman3d',active?'on':'off');}catch{}if(!active&&bridge)for(const p of bridge.state().players){p.jumpHeight=0;jumps.delete(p);} }
function addTree(x,z,seed=0){const r=group(scenery);r.position.set(x,-.1,z);mesh(r,'cylinder',0x92755e,0,1.6,0,.35,3.3,.35);for(let i=0;i<3;i++)mesh(r,'sphere',[0x6ab18b,0x7dc293,0x90d29c][i],Math.sin(i*2.7)*.8,3.2+i*.55,Math.cos(i*2.7)*.4,1.55,1.3,1.4);r.scale.setScalar(.85+seed*.4);}
function crystal(parent,x,y,z,s=1,col=0x9ceeff){const r=group(parent);r.position.set(x,y,z);for(let i=0;i<3;i++){const m=mesh(r,'crystal',i===1?0xc0adff:col,(i-1)*.4,i===1?.9:.5,0,.35,i===1?1.5:1,.45,true);m.rotation.z=(i-1)*-.28;}r.scale.setScalar(s);return r;}
function releaseLabels(object){object.traverse(o=>{if(o.userData.ownedTexture){o.userData.ownedTexture.dispose();o.material.dispose();}});}
function instanceScenery(){const batches=new Map();scenery.updateMatrixWorld(true);scenery.traverse(o=>{if(!o.isMesh)return;const key=o.geometry.uuid+o.material.uuid;let b=batches.get(key);if(!b){b={geometry:o.geometry,material:o.material,matrices:[],shadow:o.castShadow};batches.set(key,b);}b.matrices.push(o.matrixWorld.clone());});scenery.clear();for(const b of batches.values()){const m=new T.InstancedMesh(b.geometry,b.material,b.matrices.length);b.matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.castShadow=b.shadow;m.receiveShadow=true;m.computeBoundingSphere();scenery.add(m);}}
function build(s){sceneKey=s.level+':'+s.g?.wave+':'+!!s.g?.challenge+':'+s.online+':'+(s.g.dungeon?.room??'story');lastG=s.g;releaseLabels(scenery);scenery.traverse(o=>{if(o.isInstancedMesh)o.dispose();});scenery.clear();releaseLabels(dynamic);dynamic.clear();effects.clear();entities.clear();platforms=[];skyGems=[];lastHUD='';
 const theme=themes[s.level],arena=s.level===4||!!s.g?.challenge,length=arena?31.25:(s.g?.runLength||4000)/32;world.background=new T.Color(theme[1]);world.fog=new T.Fog(theme[1],50,155);
 // Layered terrain has physical thickness and a fully traversable top surface.
 for(let x=0;x<length;x+=8){const w=Math.min(8,length-x),water=s.terrain((x+w/2)*32)==='water';mesh(scenery,'box',theme[3],x+w/2,-1.6,0,w-.06,3.1,16);mesh(scenery,'box',water?0x4dbec7:theme[2],x+w/2,-.12,0,w-.08,.3,15.95);for(let j=0;j<3;j++){const z=-5+j*5.2;mesh(scenery,'box',water?0x87d9d4:0xc2d6b7,x+w/2,.045,z,w-.6,.035,.055,false,.5);}}
 mesh(scenery,'box',0x74c9cf,length/2,-3.3,0,length+120,.15,150,false,.65);
 for(let x=3,i=0;x<length+10;x+=6,i++){
  const f=(Math.sin(i*71.3)+1)/2;
  if([1,8].includes(s.level)){addTree(x,-11-f*4,f);if(i%2===0)addTree(x,12+f*2,f);}
  else if([0,3,6].includes(s.level)){
   const col=s.level===3?0xa9bbc0:s.level===6?0x839db9:0xe4ebe2;
   mesh(scenery,'box',col,x,1.9+f*3,-12,3,4+f*6,3);mesh(scenery,'box',0x75b39d,x,4.1+f*6,-12,3.3,.3,3.3);
   for(let j=0;j<3;j++)mesh(scenery,'box',0xffedb5,x-.8+j*.8,1.9+f*3,-10.45,.4,.7,.05,true);
   if(i%3===0)addTree(x+1.5,11,f);
  }else{mesh(scenery,'sphere',theme[3],x,-1,-11,2.3,3+f*4,2.1);crystal(scenery,x,0,10+f*3,.7+f,0x87eadd);}
  // Flowers and rounded stones keep the route edge readable.
  for(const z of [-7.7,7.7]){mesh(scenery,'sphere',0x8ab4a0,x,.2,z,.42,.3,.37);if(i%2)mesh(scenery,'sphere',0xffd48c,x+.6,.3,z,.12,.17,.12);}
 }
 if(s.level===0){for(const x of [3,20,36]){mesh(scenery,'cylinder',0xe3eee6,x,.4,-6,1.1,.8,1.1);mesh(scenery,'cylinder',0x61efc5,x,2,-6,.8,2.7,.8,true,.55);ring(scenery,0xffe59b,x,3.4,-6,.9);}}
  if(!arena&&!s.online){for(let route=0;route<3;route++){const base=10+route*34;for(let i=0;i<3;i++){const p={x:base+i*2.8,z:-5.5,w:2.6,d:3,height:.7+i*.7};platforms.push(p);mesh(scenery,'box',theme[3],p.x,p.height/2,p.z,p.w,p.height,p.d);mesh(scenery,'box',theme[2],p.x,p.height,p.z,p.w+.08,.1,p.d+.08);for(const dx of [-1,1])mesh(scenery,'box',0x88e9e9,p.x+dx*1.24,p.height/2,p.z,.07,p.height,2.7,true);}
    skyGems.push({id:'sky-'+s.level+'-'+s.g?.wave+'-'+route,x:base+5.6,z:-5.5,height:2.1});
  }}
 decorateStage(s,length,arena);
 instanceScenery();addV35Backdrop(s,length);focus.set(sx(s.g?.x||116)+5,0,0);camera.position.set(focus.x,22,27);camera.lookAt(focus);
}
function addV35Backdrop(s,length){
 if(!window.FishmanVisuals?.paint)return;
 const c=document.createElement('canvas');c.width=1000;c.height=625;const ctx=c.getContext('2d');
 try{window.FishmanVisuals.paint(ctx,s.level,0,0);}catch{return;}
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map:texture,fog:true,toneMapped:false});
 const geometry=geometries.backdrop??=new T.PlaneGeometry(1,1);
 for(let x=0;x<length;x+=40){const m=new T.Mesh(geometry,material);m.position.set(x+20,8,-23);m.scale.set(40,25,1);scenery.add(m);if(x===0)m.userData.ownedTexture=texture;}
}

function decorateStage(s,length,arena){
 const L=s.level,theme=themes[L];
 if(!arena){for(const x of [3.625,34,65.25,96.5]){if(x>length)continue;const r=group(scenery);r.position.set(x,0,6);mesh(r,'cylinder',0x355d64,0,.2,0,.8,.4,.8);mesh(r,'cylinder',0xffd77e,0,1.2,0,.13,2.4,.13,true);mesh(r,'sphere',0xffedb5,0,2.5,0,.55,.55,.55,true);ring(r,0xffdb89,0,.1,0,1.1);}}
 for(let x=6,i=0;x<length;x+=13,i++){
  const z=-9.2;
  if(L===0){ // V35 experiment: copper pipes, gauges, glass formula tanks.
   mesh(scenery,'cylinder',0xd1a373,x,2.4,z,.15,4.8,.15);mesh(scenery,'cylinder',0xd1a373,x+2,4.7,z,.14,4,.14).rotation.z=Math.PI/2;
   mesh(scenery,'cylinder',0x3e7481,x+1.5,.4,z,1.1,.7,1.1);mesh(scenery,'cylinder',0x80e6ce,x+1.5,2,z,.86,2.6,.86,true,.36);ring(scenery,0xffdd94,x+1.5,3.4,z,.97);
   for(let j=0;j<5;j++)mesh(scenery,'sphere',0xc6ffea,x+1.3+Math.sin(j)*.35,1+j*.35,z+.1,.13,.13,.13,true);
  }else if(L===1||L===8){
   for(let j=0;j<3;j++){const branch=mesh(scenery,'cylinder',0x745a3a,x+j*.6,1+j*.7,z,.23,3.2,.23);branch.rotation.z=.5-j*.4;}
   for(let j=0;j<5;j++)mesh(scenery,'sphere',L===8?0x556b57:0xffe6a3,x+j*.3,1.7+j*.2,z+2,.13,.13,.13,true);
   if(L===8){mesh(scenery,'box',0x647066,x,2.4,z-1,4,4.8,2);for(let j=0;j<4;j++)mesh(scenery,'box',0x788876,x-1.6+j,5.1,z-1,.6,.7,2.2);mesh(scenery,'box',0xf3ae5e,x,2,z+.05,.4,.5,.08,true);}
  }else if(L===2||L===5||L===7){
   for(let j=0;j<5;j++){const coral=mesh(scenery,'cylinder',[0xef9c87,0x9c83d6,0xe7be8f][j%3],x+j*.4,.65+j*.25,z,.13,1.5+j*.5,.13);coral.rotation.z=Math.sin(j)*.5;mesh(scenery,'sphere',0xffc7b1,x+j*.4,1.5+j*.5,z,.28,.3,.28);}
   if(L===5){mesh(scenery,'box',0xc4b38a,x,1.4,z,5,.3,2);for(const a of [-2,2])mesh(scenery,'cylinder',0x737b70,x+a,.8,z,.2,2.4,.2);}
   if(L===7){mesh(scenery,'sphere',0x527b86,x,2,z-3,3,6,3);mesh(scenery,'box',0x8ddfdf,x,3,z-.05,1.1,5.8,.12,true,.5);}
  }else if(L===3){
   mesh(scenery,'box',0x7d8f8e,x,0,0,1,.05,14);for(let j=-5;j<=5;j+=2)mesh(scenery,'box',0xe8e5ce,x,.08,j,2,.02,.7);
   for(const a of [-1,1]){mesh(scenery,'cylinder',0x556574,x,2.3,a*8,.08,4.6,.08);mesh(scenery,'sphere',0xffe3a8,x,4.6,a*8,.3,.4,.3,true);}
   mesh(scenery,'box',0xe1b487,x+4,1,z,3.3,1.6,1.7);mesh(scenery,'box',0x8ab2b8,x+4,2,z,2.1,1.1,1.5);for(const dx of [-1,1])mesh(scenery,'sphere',0x344656,x+4+dx,.45,z+.8,.4,.4,.2);
  }else if(L===6){
   for(const dx of [-3,3]){mesh(scenery,'cylinder',0x8ca5b5,x+dx,3.2,z,.55,6.4,.55);mesh(scenery,'box',0xd2c7a6,x+dx,6.4,z,1.3,.35,1.2);}mesh(scenery,'box',0xb7b9b1,x,6.8,z,7,.6,1.4);
   mesh(scenery,'box',0x64527a,x,2.4,z,4.3,4.8,.9);for(let row=0;row<4;row++)for(let j=0;j<9;j++)mesh(scenery,'box',[0xa69ac6,0xd6ac82,0x7dafb2][j%3],x-1.8+j*.44,.65+row*1.05,z+.5,.3,.75,.3);
  }else{for(let j=0;j<3;j++)mesh(scenery,'cylinder',0x8d7a70,x+j,2+j*.4,z,.5,4+j*.8,.5);}
 }
}
function renderWorkshop(s,dt){
 renderer.domElement.hidden=false;ui.hidden=true;stage.classList.add('world3d');
 if(sceneKey!=='workshop'){
  sceneKey='workshop';releaseLabels(scenery);releaseLabels(dynamic);dynamic.clear();entities.clear();scenery.clear();effects.clear();
  world.background=new T.Color(0x173b46);world.fog=new T.Fog(0x173b46,35,90);
  for(let x=-10;x<12;x+=1.2)mesh(scenery,'box',x%2?0xa38b64:0x9a805c,x,-.2,0,1.16,.4,18);
  mesh(scenery,'box',0x3d6668,0,3,-7,22,6,.45);
  for(const x of [-9,-3,3,9]){mesh(scenery,'box',0x806847,x,3,-6.5,.5,6,.6);mesh(scenery,'box',0xc4b48a,x,5.7,-6.3,5.8,.3,.7);}
  for(let x=-7;x<10;x+=5){mesh(scenery,'box',0xc1a478,x,1.1,-3,4.2,.45,2);for(const dx of [-1.6,1.6])mesh(scenery,'box',0x6a6e5b,x+dx,.5,-3,.23,1,.23);for(let i=0;i<3;i++){mesh(scenery,'box',0x42778a,x-1+i,.35,-5.7,.8,.7,1);const gear=mesh(scenery,'ring',0xf1cf88,x-1+i,3,-6.15,.42,.42,.42);gear.rotation.x=.25;}}
  const sign=label('FISHMAN’S WORKSHOP','#ffe2a0');sign.scale.set(8,2,1);sign.position.set(-2,4.4,-5.8);dynamic.add(sign);
  const forge=mesh(scenery,'cylinder',0x496d75,-6,.6,1,1.5,1.2,1.5);ring(scenery,0xffbd66,-6,1.3,1,1.2);mesh(scenery,'sphere',0xffc267,-6,1.6,1,.7,.5,.7,true);
  const sun=world.userData.sun;sun.position.set(-4,12,7);sun.target.position.set(0,0,0);lastSize='';
 }
 frame++;time+=dt;
 for(let i=0;i<s.players.length;i++){const p=s.players[i],m=entity('shop-p'+i,p.hero,()=>heroModel(p.hero));m.position.set(-3+i*1.6,0,1.8+(i%2)*1.3);m.userData.body.rotation.y=.05;equip(m,p.weapon||'basic');m.userData.body.position.y=Math.sin(time*2+i)*.04;}
 for(const [k,m] of entities)if(m.userData.seen!==frame){dynamic.remove(m);entities.delete(k);}
 const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();camera.position.set(-1,11,18);camera.lookAt(3.5,1,-1);renderer.render(world,camera);
}

function jump(slot=0){if(!active||!bridge)return false;const s=bridge.state(),p=s.players[slot];if(s.scene!=='playing'||!p||s.online)return false;let j=jumps.get(p);if(!j){j={h:0,v:0,ground:0,x:p.x,y:p.y};jumps.set(p,j);}if(j.h>j.ground+.04||j.v>0)return false;j.v=p.hero==='humpty'?11:10;j.h+=.015;return true;}
function physics(s,dt){if(s.scene!=='playing')return;let pads=[];try{pads=navigator.getGamepads?.()||[];}catch{}
 for(let i=0;i<s.players.length;i++){const p=s.players[i];if(!p)continue;let j=jumps.get(p);if(!j){j={h:0,v:0,ground:0,x:p.x,y:p.y};jumps.set(p,j);}
  const pad=window.FishmanGamepad?.seat(i),down=!!pad?.buttons?.[6]?.pressed;if(down&&!gamepadJump[i])jump(i);gamepadJump[i]=down;
  if(s.online){j.h=0;j.v=0;p.jumpHeight=0;continue;}
  if(Math.hypot(p.x-j.x,p.y-j.y)>350){j.h=0;j.v=0;}
  const oldH=j.h;j.v-=22*dt;j.h+=j.v*dt;let floor=0;
  for(const plat of platforms){if(Math.abs(sx(p.x)-plat.x)<plat.w/2+.24&&Math.abs(sz(p.y)-plat.z)<plat.d/2+.24){
   if(oldH>=plat.height-.12)floor=Math.max(floor,plat.height);
   else if(j.h<plat.height-.05){p.x=j.x;p.y=j.y;}
  }}
  j.ground=floor;if(j.h<=floor){j.h=floor;j.v=0;}p.jumpHeight=j.h;j.x=p.x;j.y=p.y;
  // Platform rewards have height checks; passing underneath cannot collect them.
  for(const gem of skyGems){if(!s.g.skyCollected?.[gem.id]&&Math.hypot(sx(p.x)-gem.x,sz(p.y)-gem.z)<.9&&j.h>gem.height-.22){s.g.skyCollected??={};s.g.skyCollected[gem.id]=true;bridge.skyReward(i);skyMessage='P'+(i+1)+' found a platform crystal — skill upgraded!';skyMessageTime=3.5;}}
 }
}
function entity(key,kind,factory){let r=entities.get(key);if(r&&r.userData.kind!==kind){releaseLabels(r);dynamic.remove(r);entities.delete(key);r=null;}if(!r){r=factory();r.userData.kind=kind;entities.set(key,r);dynamic.add(r);}r.userData.seen=frame;r.visible=true;return r;}
function at(r,x,y,height=0){r.position.set(sx(x),height,sz(y));return r;}
function rewardModel(kind,type){const r=new T.Group();if(kind==='weapon'){mesh(r,'box',0x5774b2,0,.85,0,.55,.5,.75);mesh(r,'cylinder',type==='fire'?0xff9870:0x8de8eb,0,.93,.6,.19,1.1,.19,true).rotation.x=Math.PI/2;}
 else if(kind==='star'){const shape=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,rad=i%2?.28:.65;const x=Math.cos(a)*rad,y=Math.sin(a)*rad;if(!i)shape.moveTo(x,y);else shape.lineTo(x,y);}shape.closePath();if(!geometries.star)geometries.star=new T.ExtrudeGeometry(shape,{depth:.19,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.06,bevelThickness:.05});const m=new T.Mesh(geometries.star,mat(0xffd66a,true));m.position.y=1.1;r.add(m);}
 else if(kind==='skill'||kind==='sky')crystal(r,0,.6,0,.48,0x8fffee);
 else if(type==='shark'){r.add(enemyModel('shark'));r.scale.setScalar(.6);}
 else if(type==='bomb'){mesh(r,'sphere',0x485572,0,.6,0,.6,.6,.6);mesh(r,'cylinder',0xff9a78,0,1.3,0,.07,.45,.07,true);}
 else{mesh(r,'sphere',kind==='food'?0xffb591:0xffe9ad,0,.8,0,.4,.45,.4);mesh(r,'box',0x6dd6c2,0,1.3,0,.4,.15,.25);}
 return r;
}
function equip(model,type){const holder=model.userData.weapon;if(holder.userData.equipped===type)return;holder.clear();holder.userData.equipped=type;const col={rapid:0x79dfff,spread:0xffbc76,charge:0xb89bff,homing:0x91f7b9,electric:0xffeb73}[type]||0x92efe4;
 mesh(holder,'box',0x57728e,0,0,.1,.42,.4,.7);mesh(holder,'sphere',col,0,0,.26,.28,.3,.38,true);
 const barrels=type==='spread'?3:type==='rapid'?2:1;for(let i=0;i<barrels;i++){const x=(i-(barrels-1)/2)*.28;mesh(holder,'cylinder',col,x,0,.62,type==='charge'?.3:.12,type==='charge'?.85:.6,type==='charge'?.3:.12,true).rotation.x=Math.PI/2;}
 if(type==='electric')for(const x of [-.3,.3]){mesh(holder,'box',0xffef99,x,0,.72,.08,.08,.9,true);mesh(holder,'sphere',0xffffff,x,0,1.15,.13,.13,.13,true);}
 if(type==='homing')for(const x of [-.28,.28])mesh(holder,'cone',0xd7fff0,x,.17,.85,.14,.5,.14).rotation.x=Math.PI/2;
}
function label(text,color='#ffffff'){const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#15364bdf';ctx.beginPath();ctx.roundRect(2,2,252,60,16);ctx.fill();ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,128,33);const texture=new T.CanvasTexture(c),m=new T.SpriteMaterial({map:texture,depthTest:false});const sprite=new T.Sprite(m);sprite.scale.set(3.2,.8,1);sprite.userData.ownedTexture=texture;return sprite;}
function missionModel(n){const r=new T.Group();ring(r,0xffd575,0,.12,0,1.25);
 if(n.kind==='ring'||n.kind==='escape'){const m=mesh(r,'ring',0x84f6ed,0,1.6,0,1.3,1.3,1.3,true);m.rotation.y=.35;}
 else if(n.kind==='align'){mesh(r,'cylinder',0x6677a3,0,.22,0,1.1,.4,1.1);const dial=group(r);dial.position.y=.48;const needle=mesh(dial,'box',0xffdc77,0,0,.5,.12,.12,1,true);r.userData.dial=dial;const target=group(r);target.position.y=.5;mesh(target,'box',0x80ffc7,0,0,.9,.4,.1,.3,true);r.userData.target=target;}
 else if(['rescue','escort'].includes(n.kind)){const m=enemyModel('shark');m.scale.setScalar(.7);r.add(m);for(const x of [-.85,.85])mesh(r,'box',0xaab9c5,x,.8,0,.07,1.7,1.3);}
 else if(n.kind==='bomb')r.add(rewardModel('item','bomb'));
 else{mesh(r,'box',0x768ca7,0,.55,0,1.2,1.1,1.2);crystal(r,0,1.15,0,.45,n.kind==='shoot'||n.kind==='hunt'?0xffa396:0x91ffcc);}
 const title=label(n.kind==='shoot'||n.kind==='hunt'?'FIRE':n.kind==='ring'||n.kind==='escape'?'GO':'USE / E');title.position.y=3.1;r.add(title);return r;
}
function effectRing(x,y,r,color,height=.1){const m=ring(effects,color,sx(x),height,sz(y),r/32,.72);m.scale.y=r/24;return m;}
function warningRect(x,y,w,h,color){mesh(effects,'box',color,sx(x),.09,sz(y),w/32,.06,h/24,true,.38);}
function renderWarnings(s){const a=s.g.challenge,b=s.g.arena,p=a?.pattern||b?.attack;if(!p)return;const warn=p.state==='warning'||p.state==='warn',col=warn?0xff6484:0xffcc79,kind=p.kind,xx=p.aimX||500,yy=p.aimY||p.aim||350;
 if(['roots','spikes','cross'].includes(kind))for(const off of kind==='spikes'?[-145,0,145]:[0])warningRect(xx+off,350,kind==='cross'?78:96,385,col);
 if(['dash','beam','charge','cross','boomerang'].includes(kind))for(const off of kind==='boomerang'?[-100,100]:[0])warningRect(490,yy+off,920,kind==='cross'?78:kind==='boomerang'?60:112,col);
 if(kind==='maze')for(let c=0;c<3;c++){const x=250+c*150,opening=((c+(b.attackIndex%2))%2===0?273:431);warningRect(x,(170+opening-57)/2,86,opening-57-170,col);warningRect(x,(opening+57+544)/2,86,544-opening-57,col);}
 if(kind==='portals')for(let row=0;row<5;row++){const m=mesh(effects,'ring',0xc395ff,sx(row%2?943:58),1,sz(204+row*74),.85,.85,.85,true);m.rotation.y=Math.PI/2;}
 if(!['roots','spikes','cross','dash','beam','charge','boomerang','maze','portals'].includes(kind))effectRing(a?.x||(kind==='vortex'?490:b?.bossX)||490,a?.y||(kind==='vortex'?351:b?.bossY)||350,kind==='vortex'?130:100,col);
}
function updateEntities(s,dt){frame++;const g=s.g;effects.clear();
 for(let i=0;i<s.players.length;i++){const p=s.players[i],m=entity('p'+i,p.hero,()=>{const r=heroModel(p.hero),tag=label('P'+(i+1)+' · '+(names[p.hero]||p.hero),['#8dfff0','#ffd57c','#efacff','#a0d4ff'][i]);tag.position.y=3.8;r.add(tag);return r;});at(m,p.x,p.y,p.jumpHeight||0);const data=m.userData,body=data.body;
  const move=Math.min(1,p.moveIntensity||0),phase=p.stepPhase||time*3;body.position.y=Math.sin(phase*2)*.07*move+(p.hero==='fish'||p.hero==='sub'?.12+Math.sin(time*3)*.07:0);
  const angle=data.illustrated?Math.atan2(camera.position.x-m.position.x,camera.position.z-m.position.z):Math.atan2(p.lastAim?.x||p.facing||1,p.lastAim?.y||0);let delta=Math.atan2(Math.sin(angle-body.rotation.y),Math.cos(angle-body.rotation.y));body.rotation.y+=delta*Math.min(1,dt*12);
  for(let j=0;j<(data.legs?.length||0);j++)data.legs[j].rotation.x=Math.sin(phase+j*Math.PI)*.65*move;
  if(data.tail)data.tail.rotation.y=Math.sin(phase)*.3;if(data.prop)data.prop.rotation.z=time*15;
  if(data.pod)data.pod.visible=s.terrain(p.x)==='land';if(data.shield)data.shield.visible=(p.shield||0)>0||(p.skillEffect||0)>0;
  equip(m,p.weapon||'basic');data.weapon.visible=p.hero!=='sub';data.weapon.scale.setScalar((p.attackFlash||0)>0?1.3:1);
  if(p.hero==='humpty')body.rotation.z=data.illustrated?Math.sin(phase)*.2*move:0;
  body.scale.setScalar(p.inv>0?1+Math.sin(time*16)*.035:1);if(p.hp<=0)body.rotation.z=.8;if(data.illustrated)body.scale.x*=(p.facing||1)<0?-1:1;ring(effects,[0x55ecd9,0xffd377,0xe9a1f6,0x96cfff][i],sx(p.x),.08,sz(p.y),.85,.65);
  for(const [key,col,radius] of [['uniqueVortex',0x8affe7,220],['uniqueAlchemy',0xbf9cff,255],['uniqueGravity',0xb0ff7a,270],['uniqueSonar',0xffe38b,280]])if(p[key])effectRing(p[key].x??p.x,p[key].y??p.y,radius*(.8+Math.sin(time*5)*.1),col);
  for(const f of p.uniqueFlames||[])mesh(effects,'cone',0xffa459,sx(f.x),.9,sz(f.y),.55,1.8,.55,true,.8);
 }
 for(const h of g.hazards||[]){if(h.defeated)continue;const m=entity(h,h.type+(h.elite?'elite':''),()=>enemyModel(h.type,h.elite||h.hunter));at(m,h.x,h.y,.1+Math.sin(time*3+h.x)*.1);m.rotation.y=m.userData.illustrated?Math.atan2(camera.position.x-m.position.x,camera.position.z-m.position.z):Math.atan2(g.x-h.x,(g.y-h.y)*1.3);m.scale.setScalar(h.elite||h.hunter?1.35:1);if(h.hunter){const tag=entity('tracker-'+h.enemyId,'tracker',()=>label('TRACKER · '+({root:'ELECTRIC',jelly:'HOMING',mine:'CHARGE'}[h.type]||'UPGRADE'),'#ffdf89'));at(tag,h.x,h.y,3.8);}if(h.stun>0)effectRing(h.x,h.y,25,0xffed8a);}
 for(const [key,kind] of [['items','item'],['stars','star'],['awards','food'],['skillCrystals','skill'],['weaponPickups','weapon']])for(const r of g[key]||[]){if(r.got||(kind!=='item'&&!s.pickupVisible(r)))continue;const m=entity(r,kind+':'+r.type,()=>rewardModel(kind,r.type));at(m,r.x,r.y,.15+Math.sin(time*2+r.x)*.12);m.rotation.y=time*.8;}
 for(const gem of skyGems){if(g.skyCollected?.[gem.id])continue;const m=entity(gem.id,'sky',()=>rewardModel('sky'));m.position.set(gem.x,gem.height+.4+Math.sin(time*2)*.12,gem.z);m.rotation.y=time;}
 for(const n of g.adventureMission?.nodes||[]){if(n.done)continue;const m=entity(n,'mission:'+n.kind,()=>missionModel(n));const pos=window.FishmanAdventureV35.targetPosition(n);at(m,pos.x,pos.y);if(m.userData.dial){m.userData.dial.rotation.y=n.angle;m.userData.target.rotation.y=n.goalAngle;}if(n.kind==='escort'&&n.active){at(m,n.escortX,n.escortY);effectRing(n.escortGoal,n.y,45,0xa0ffcd);}}
 const gate=s.gate;if(gate&&!g.challenge&&s.level!==4){const m=entity('gate','gate',()=>{const r=new T.Group();mesh(r,'box',0xe5dcb6,-1.4,1.9,0,.5,3.8,.6);mesh(r,'box',0xe5dcb6,1.4,1.9,0,.5,3.8,.6);mesh(r,'box',0xe5dcb6,0,3.8,0,3.3,.45,.7);const tag=label('EXIT · USE');tag.position.y=4.5;r.add(tag);return r;});at(m,gate.x,gate.y);mesh(effects,'box',s.gateReady?0x8cffcc:0x9c86cd,sx(gate.x),1.8,sz(gate.y),2.3,3.2,.14,true,.4);}
 const boss=g.challenge||g.arena;if(boss){const type=boss.def?.type||(boss.phase===0?'barkship':'naughty'),m=entity('boss',type+':'+(boss.phase||0),()=>enemyModel(type,true,true,boss.phase||0));at(m,boss.x??boss.bossX,boss.y??boss.bossY);m.scale.setScalar(2.4+(boss.phase||0)*.15);m.rotation.y=m.userData.illustrated?Math.atan2(camera.position.x-m.position.x,camera.position.z-m.position.z):-.75;if(boss.barrier>0||boss.shield>0)mesh(effects,'sphere',0xc2aaff,m.position.x,2,m.position.z,3.5,4,3.5,true,.18);}
 for(const [key,list,col] of [['shot',g.proj,0x9afaf5],['hostile',g.challenge?.bullet||g.arena?.orbs||g.shots,0xff8f91]])for(const p of list||[]){const m=mesh(effects,'sphere',p.color||col,sx(p.x),.9,sz(p.y),Math.max(.15,(p.r||9)/32),Math.max(.15,(p.r||9)/32),Math.max(.15,(p.r||9)/24),true);if(key==='shot')m.scale.z*=1.6;}
 if(g.strike)effectRing(g.strike.x,g.strike.y,g.strike.r||55,0xff4c80);
 for(const p of (s.particles||[]).slice(-65)){const size=Math.max(.035,(p.r||4)/27*Math.min(1,p.life*2));mesh(effects,'sphere',p.color||0xb9ffee,sx(p.x),.5+p.life,sz(p.y),size,size,size,true);}
 for(const f of (g.weaponFX||[]).slice(-45)){
  const color={electric:0xffeaa0,charge:0xbf8dff,homing:0x9bffd7,spread:0xffb565,rapid:0x65e5ff}[f.weapon]||0xaaffef;
  if(f.kind==='beam'&&f.points){for(let j=1;j<f.points.length;j++){const a=f.points[j-1],b=f.points[j],start=new T.Vector3(sx(a.x),1,sz(a.y)),end=new T.Vector3(sx(b.x),1,sz(b.y)),delta=end.clone().sub(start);const m=mesh(effects,'cylinder',color,0,0,0,.065,delta.length(),.065,true);m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());}}
  else if(['shock','pulse','upgrade','impact'].includes(f.kind))effectRing(f.x,f.y,(f.radius||35)*(1.2-f.life/f.ttl*.7),color);
 }
 renderWarnings(s);
 for(const [k,m] of entities){if(m.userData.seen!==frame){if(typeof k==='object'&&k.defeated){m.userData.deathAt??=time;const age=time-m.userData.deathAt;if(age<.45){m.position.y=age*3;m.rotation.z+=dt*8;m.scale.setScalar(Math.max(.02,1-age/.45));continue;}}dynamic.remove(m);m.traverse(o=>{if(o.userData.ownedTexture){o.userData.ownedTexture.dispose();o.material.dispose();}});entities.delete(k);}}
}
function updateHUD(s){const g=s.g,party=s.players.map((p,i)=>'<div class="world3d-player">'+(window.FishmanV35Cast.files[p.hero]?'<img alt="" src="'+window.FishmanV35Cast.files[p.hero]+'">':'')+'<b>P'+(i+1)+' '+names[p.hero]+'</b> '+Math.ceil(p.hp)+'/'+p.maxHp+' ♥<small>'+String(p.weapon||'basic').toUpperCase()+' L'+(p.weaponLevels?.[p.weapon||'basic']||1)+' · '+((p.skillCooldown||0)>0?'Skill '+Math.ceil(p.skillCooldown)+'s':'Skill ready')+'</small></div>').join('');
 const boss=g.challenge||g.arena,mission=g.adventureMission?window.FishmanAdventureV35.message(g.adventureMission):boss?'Watch the pink warnings. Aim, fire and dodge!':s.gateReady?'Exit is open — go to the arch and USE.':'Complete the chapter objectives · '+g.collect+'/'+g.total;
 const signature=party+'|'+mission+'|'+s.level+'|'+s.players.length+'|'+Math.ceil(g.timer)+'|'+(boss?.hp??g.boss);
 if(signature!==lastHUD){lastHUD=signature;ui.querySelector('.world3d-chapter').textContent=(s.level+1)+' / '+themes[s.level][0]+(g.dungeon?' · DUNGEON '+(g.dungeon.room+1)+'/3':' · Checkpoint '+(g.checkpointIndex||0)+'/3');ui.querySelector('.world3d-party').innerHTML=party;const o=ui.querySelector('.world3d-objective');o.textContent=mission+(g.timer>0?' · '+Math.ceil(g.timer)+'s':'');const help=document.createElement('small');help.textContent=s.online?'Online co-op · shared ground movement':('Z / LT jump · Space fire · E use · Shift skill · Tap world to aim'+' · Golden beacons = workshop');o.append(help);
  const b=ui.querySelector('.world3d-boss');b.hidden=!boss;if(boss){b.textContent=boss.def?.name||'Naughty McTreeFace';const meter=document.createElement('meter');meter.max=boss.maxHp||s.bossMax||100;meter.value=boss.hp??g.boss;b.append(meter);}
  const jumpsUI=ui.querySelector('.world3d-jumps');if(jumpsUI.childElementCount!==s.players.length){jumpsUI.replaceChildren();s.players.forEach((p,i)=>{const b=document.createElement('button');b.textContent='P'+(i+1)+' JUMP';b.setAttribute('aria-label','Player '+(i+1)+' jump');b.onpointerdown=e=>{e.preventDefault();jump(i);};jumpsUI.append(b);});}jumpsUI.hidden=s.online;
 }
 ui.querySelector('.world3d-message').textContent=skyMessageTime>0?skyMessage:s.toast||'';
}
function render(dt){if(!active||!bridge)return false;const s=bridge.state();if(s.scene==='workshop'){renderWorkshop(s,dt);return true;}if(!s.g||!['playing','paused','gameOver','chapterWin','gameWin'].includes(s.scene)){renderer.domElement.hidden=true;ui.hidden=true;stage.classList.remove('world3d');return false;}renderer.domElement.hidden=false;ui.hidden=s.scene!=='playing';stage.classList.add('world3d');
 const key=s.level+':'+s.g.wave+':'+!!s.g.challenge+':'+s.online+':'+(s.g.dungeon?.room??'story');if(lastG!==s.g||key!==sceneKey)build(s);const live=s.scene==='playing'?dt:0;time+=live;skyMessageTime=Math.max(0,skyMessageTime-live);physics(s,live);updateEntities(s,live);updateHUD(s);
 const rect=stage.getBoundingClientRect(),size=Math.round(rect.width)+':'+Math.round(rect.height);if(size!==lastSize){lastSize=size;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/Math.max(rect.height,1);camera.updateProjectionMatrix();}
 const ps=s.players,xx=ps.map(p=>sx(p.x)),zz=ps.map(p=>sz(p.y)),arena=s.g.challenge||s.g.arena;if(arena){xx.push(sx(arena.x??arena.bossX));zz.push(sz(arena.y??arena.bossY));}
 const minX=Math.min(...xx),maxX=Math.max(...xx),minZ=Math.min(...zz),maxZ=Math.max(...zz),spread=Math.max(0,maxX-minX),distance=Math.max(rect.height<260?15:22,(maxZ-minZ+7)*1.25,(spread+8)/(Math.tan(camera.fov*Math.PI/360)*camera.aspect));
 const edge=Math.min(14,(s.g.runLength||1000)/64,distance*1.35*Math.tan(camera.fov*Math.PI/360)*camera.aspect*.72),cx=clamp((minX+maxX)/2+(arena?0:4),edge,Math.max(edge,(s.g.runLength||1000)/32-edge));desired.set(cx,0,(minZ+maxZ)/2-1);focus.lerp(desired,1-Math.exp(-dt*4));camera.position.lerp(new T.Vector3(focus.x+Math.sin(orbit)*distance*(overhead?.65:1.08),overhead?distance*1.35:distance*.82,focus.z+Math.cos(orbit)*distance*(overhead?.65:1.08)),1-Math.exp(-dt*5));camera.lookAt(focus.x,0,focus.z);
 const sun=world.userData.sun;sun.position.set(focus.x-10,28,focus.z+12);sun.target.position.copy(focus);renderer.render(world,camera);return true;
}
window.Fishman3D={screenMove(x,y){return {x:Math.cos(orbit)*x+Math.sin(orbit)*y,y:-Math.sin(orbit)*x+Math.cos(orbit)*y};},attach(b){bridge=b;if(!init())return false;let preferred=true;try{preferred=true;}catch{}if(new URLSearchParams(location.search).get('view')==='classic')preferred=false;setActive(preferred);return true;},render(dt){try{return render(dt);}catch(e){console.error('Fishman 3D rendering error:',e);setActive(false);bridge?.notify('Original view restored after a 3D graphics error.',5);return false;}},jump,setActive,isPickupRendered(pickup){return active&&entities.get(pickup)?.visible===true;},get active(){return active;},inspect(){return{active,platforms:platforms.map(p=>({...p})),gems:skyGems.map(p=>({...p})),entities:entities.size,drawCalls:renderer?.info.render.calls,triangles:renderer?.info.render.triangles,geometries:renderer?.info.memory.geometries,textures:renderer?.info.memory.textures,players:bridge?.state().players.map(p=>({x:p.x,y:p.y,height:p.jumpHeight||0})),camera:camera?.position.toArray()};}};
})();
