modules.chapterArt=(()=>{
'use strict';
const T=THREE,{group,orb,ball,box,cyl,hoop,line,pack,shark}=modules.models;
const {surface,blocks,distance}=modules.engine;
const themes={
 lab:{sky:0x9fbccc,fog:0xb1ced8,floor:0x788f98,stone:0x334a60,accent:0x37edda,leaf:0x286f68,sun:0xffe6c6},
 forest:{sky:0x96bec3,fog:0xacc7b5,floor:0x71704b,stone:0x4c5740,accent:0xffd26c,leaf:0x39734b,sun:0xffedb5},
 reef:{sky:0x599aaf,fog:0x75b5c5,floor:0xc2b190,stone:0x578c94,accent:0xff9dba,leaf:0x269c89,sun:0xb0f9ff},
 city:{sky:0xc8b3a5,fog:0xd9bdad,floor:0x727c87,stone:0x65768d,accent:0xffb76a,leaf:0x417e64,sun:0xffd6a1},
 sky:{sky:0x83a9ce,fog:0xc0d8e3,floor:0xd6c6a9,stone:0x7f9cb5,accent:0x56f7ed,leaf:0x3f8f8c,sun:0xffe7be},
 prison:{sky:0x12283c,fog:0x173b4c,floor:0x496371,stone:0x223e51,accent:0xffc64a,leaf:0x377b7a,sun:0x9fcddd},
 library:{sky:0x443f69,fog:0x68608a,floor:0x978aaa,stone:0x514b70,accent:0xbf9cff,leaf:0x6178a1,sun:0xdbccff},
 cavern:{sky:0x27495a,fog:0x466975,floor:0x637681,stone:0x394b59,accent:0x52e6f4,leaf:0x388b8c,sun:0xc2e8fc},
 fortress:{sky:0x555f70,fog:0x7a818a,floor:0x7d7772,stone:0x41494e,accent:0xffbc69,leaf:0x4b5e46,sun:0xffd3aa},
 crown:{sky:0x202c58,fog:0x435b80,floor:0x829aac,stone:0x354967,accent:0xb7eaff,leaf:0x607ca5,sun:0xe9dbff}
};
const materials=new Map(),geos=new Map(),converted=new Map();
const rnd=n=>{const f=Math.sin(n*127.1+31.7)*43758.5453;return f-Math.floor(f)};
function geo(k,fn){if(!geos.has(k))geos.set(k,fn());return geos.get(k)}
function mat(color,kind='stone'){return modules.stagecraft.material(color,kind)}

function shape(parent,geometry,material,x,y,z,sx=1,sy=sx,sz=sx){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const cube=(g,m,x,y,z,w,h,d)=>shape(g,geo('box',()=>new T.BoxGeometry()),m,x,y,z,w,h,d);
const sphere=(g,m,x,y,z,w,h=w,d=w)=>shape(g,geo('sphere',()=>new T.SphereGeometry(1,24,16)),m,x,y,z,w,h,d);
const tube=(g,m,x,y,z,r,h)=>shape(g,geo('cylinder',()=>new T.CylinderGeometry(1,1,1,20)),m,x,y,z,r,h,r);
const ring=(g,m,x,y,z,r,t=.1)=>shape(g,geo('torus'+t,()=>new T.TorusGeometry(1,t,10,40)),m,x,y,z,r,r,r);
function text(g,str,x,y,z,width=4){
 const c=document.createElement('canvas');c.width=512;c.height=100;const a=c.getContext('2d');a.font='700 36px Arial';a.textAlign='center';a.textBaseline='middle';a.strokeStyle='#132334';a.lineWidth=7;a.strokeText(str,256,50);a.fillStyle='#ffefc6';a.fillText(str,256,50);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const material=new T.SpriteMaterial({map,depthWrite:false}),m=new T.Sprite(material);m.userData.disposable=true;g.add(m);m.position.set(x,y,z);m.scale.set(width,width/5.12,1);return m
}
function realistic(node){
 node.traverse(o=>{if(!o.isMesh||!o.material?.isMeshLambertMaterial||o.material.transparent)return;
  const src=o.material,key=src.uuid;
  if(!converted.has(key)){const m=new T.MeshPhysicalMaterial({color:src.color,vertexColors:src.vertexColors,side:src.side,roughness:.38,metalness:.03,clearcoat:.22,clearcoatRoughness:.4,envMapIntensity:.5});converted.set(key,m)}
  o.material=converted.get(key);o.castShadow=o.receiveShadow=true
 })
}
// Merge immutable scenery per material. Detail density should not mean one draw
// call for every window, paving seam, branch or pipe on a laptop GPU.
function batchStatic(root,animated){
 const excluded=new Set(animated.filter(Boolean)),buckets=new Map();root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert();
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return;
  for(let p=o;p&&p!==root;p=p.parent)if(excluded.has(p))return;
  const key=o.material.uuid;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o)
 });
 for(const objects of buckets.values()){
  let count=0,total=0;for(const o of objects){count+=o.geometry.attributes.position.count;total+=o.geometry.index?.count||o.geometry.attributes.position.count}
  const ps=new Float32Array(count*3),ns=new Float32Array(count*3),idx=new Uint32Array(total),v=new T.Vector3();let base=0,at=0;
  for(const o of objects){const m=inv.clone().multiply(o.matrixWorld),n=new T.Matrix3().getNormalMatrix(m),a=o.geometry.attributes,i=o.geometry.index;
   for(let j=0;j<a.position.count;j++){v.fromBufferAttribute(a.position,j).applyMatrix4(m).toArray(ps,(base+j)*3);v.fromBufferAttribute(a.normal,j).applyNormalMatrix(n).toArray(ns,(base+j)*3)}
   for(let j=0;j<(i?.count||a.position.count);j++)idx[at++]=base+(i?i.getX(j):j);base+=a.position.count;o.removeFromParent()
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(ps,3));geometry.setAttribute('normal',new T.BufferAttribute(ns,3));geometry.setIndex(new T.BufferAttribute(idx,1));geometry.computeBoundingSphere();
  const m=shape(root,geometry,objects[0].material,0,0,0);m.userData.own=true
 }
}
function dispose(root){root.traverse(o=>{if(o.userData.own)o.geometry?.dispose();if(o.userData.disposable){o.material?.map?.dispose();o.material?.dispose();o.geometry?.dispose()}});root.removeFromParent()}
function leave(w){
 if(w.chapterScene)dispose(w.chapterScene.root);
 for(const [o,v] of w.chapterLegacy||[])o.visible=v;
 w.chapterScene=null;w.chapterLegacy=null;w.renderer.toneMapping=T.NoToneMapping;w.sun.intensity=2.72;w.hemi.intensity=1.77;
}
function tree(g,x,z,size,palette,theme){
 const r=group(g,x,1.2,z);r.scale.setScalar(size);
 const bark=mat(theme==='cavern'?0x48586b:0x685043),leaf=mat(palette.leaf);
 if(['reef','cavern'].includes(theme)){
  for(let j=0;j<5;j++){const stem=tube(r,mat(j%2?palette.accent:palette.leaf),Math.sin(j)*.7,1.3+j*.25,Math.cos(j)*.7,.16,2.6+j*.5);stem.rotation.z=Math.sin(j)*.5;sphere(r,mat(palette.accent),Math.sin(j)*.8,2.5+j*.5,Math.cos(j)*.8,.34,.65,.34)}
 }else{
  tube(r,bark,0,3,0,.52,6);
  for(let j=0;j<5;j++){const a=j*Math.PI*.4;const branch=tube(r,bark,Math.sin(a),4.3,Math.cos(a),.2,3);branch.rotation.z=Math.sin(a)*.7;branch.rotation.x=Math.cos(a)*.7;
   sphere(r,leaf,Math.sin(a)*1.6,6+rnd(j+x),Math.cos(a)*1.6,2.3,1.5,2.5)}
 }
}
function build(w,g){
 if(!w.chapterLegacy)w.chapterLegacy=w.scene.children.map(o=>[o,o.visible]).filter(([o])=>!o.isLight&&o!==w.sun.target&&!w.particles.includes(o));
 if(w.chapterScene)dispose(w.chapterScene.root);
 const c=g.campaign,p=themes[c.data.theme],root=group(w.scene),data={root,serial:c.serial,props:[],relays:[],consoles:[],lights:[],rings:[],moving:null,palette:p};w.chapterScene=data;
 const stone=mat(p.stone,['lab','prison'].includes(c.data.theme)?'alloy':'stone'),floor=mat(p.floor,['forest','fortress'].includes(c.data.theme)?'grass':['reef','cavern'].includes(c.data.theme)?'sand':['lab','prison'].includes(c.data.theme)?'alloy':'paving'),metal=mat(0xc8b282,'metal'),accent=mat(p.accent,'glow'),dark=mat(0x243b50,'metal');
 // Union the floor rectangles before capping them to avoid coplanar faces at junctions.
 const xs=[...new Set(c.floors.flatMap(r=>[r[0]-r[2]/2,r[0]+r[2]/2]))].sort((a,b)=>a-b),zs=[...new Set(c.floors.flatMap(r=>[r[1]-r[3]/2,r[1]+r[3]/2]))].sort((a,b)=>a-b);
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
  const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2,r=c.floors.find(r=>Math.abs(x-r[0])<r[2]/2&&Math.abs(z-r[1])<r[3]/2);if(!r)continue;
  cube(root,stone,x,r[4]-2.9,z,xs[i+1]-xs[i],5.4,zs[j+1]-zs[j]);cube(root,floor,x,r[4]-.1,z,xs[i+1]-xs[i],.2,zs[j+1]-zs[j]);
 }

 for(const b of blocks){
  if(b[5]==='shortcut')continue;
  const [x,z,width,depth,height,kind]=b,r=group(root,x,0,z);cube(r,stone,0,(height-1.2)/2,0,width,height+.8,depth);cube(r,mat(kind==='secret'?0xb69b77:p.floor,'ground'),0,height-.1,0,width+.1,.2,depth+.1);
  for(const s of [-1,1])cube(r,metal,s*(width/2-.15),height-.18,0,.14,.12,depth);
  if(kind==='moving'){data.moving={r,b};ring(r,accent,0,height-.5,depth/2+.03,1.1);}
 }
 data.craft=modules.stagecraft.decorate(w,root,c,p);
 // Entrance and exit arches, with layered stonework and inset luminous channels.
 for(const z of [16,-78]){
  for(const x of [-9,9]){tube(root,stone,x,4.4,z,.95,8.8);tube(root,metal,x,7.7,z,1.12,.28);cube(root,accent,x,4.6,z+.88,.08,4.5,.04)}
  if(z<0){cube(root,stone,0,8.7,z,20,1,1.6);cube(root,metal,0,8.13,z,18,.12,1.7)}
 }
 const exit=group(root,0,1.23,-75);ring(exit,metal,0,2.25,0,2.4,.065);data.portal=ring(exit,accent,0,2.25,0,2.23,.035);text(exit,'NEXT ACT',0,5.2,0,4.5);data.exit=exit;
 const cp=group(root,-10,1.2,-44);tube(cp,metal,0,1,0,.16,2);data.check=sphere(cp,accent,0,2.2,0,.4,.6,.4);
 data.secret=shape(root,geo('diamond',()=>new T.OctahedronGeometry(1)),mat(0xffcc59,'metal'),c.secret.x,c.secret.y+1,c.secret.z,.65,1,.65);
 const trial=group(root,c.trial.x,1.2,c.trial.z);data.trial=trial;
 const tc=[0x67dcf5,0xa7befb,0xffa966,0xf4da83][c.trial.kind];
 tube(trial,stone,0,.2,0,1.8,.4);ring(trial,mat(tc,'glow'),0,.43,0,1.7,.04).rotation.x=Math.PI/2;
 data.trialCore=group(trial,0,1,0);
 if(c.trial.kind===0){tube(data.trialCore,metal,0,.5,0,.65,1.1);sphere(data.trialCore,mat(tc,'glass'),0,1.7,0,1.1,1.2,1.1);for(const x of [-1,1])tube(data.trialCore,metal,x,.7,0,.17,1.4)}
 if(c.trial.kind===1){const rotor=ring(data.trialCore,metal,0,1.3,0,1.35,.1);data.rotor=rotor;for(let i=0;i<6;i++){const a=i*Math.PI/3,m=cube(rotor,mat(tc,'metal'),Math.sin(a)*.55,Math.cos(a)*.55,0,.3,1,.2);m.rotation.z=-a}}
 if(c.trial.kind===2){for(let i=0;i<6;i++){const a=i*Math.PI/3,m=tube(data.trialCore,mat(0x69724b,'wood'),Math.sin(a),1,Math.cos(a),.12,2.4);m.rotation.z=Math.sin(a)*.4}sphere(data.trialCore,mat(tc,'glow'),0,1.2,0,.6)}
 if(c.trial.kind===3){data.crystal=shape(data.trialCore,geo('trialcrystal',()=>new T.OctahedronGeometry(1)),mat(tc,'glass'),0,1.3,0,1.1,1.7,1.1);ring(data.trialCore,metal,0,1.3,0,1.2,.04).rotation.y=.5}
 text(trial,['BUBBLE FOUNTAIN','TIME ROTOR','EMBER BRAMBLES','SHELL CRYSTAL'][c.trial.kind],0,4.6,0,5.3);
 text(trial,'SKILL TRIAL · +2 ★',0,3.8,0,4.7);
 data.shortcut=group(root);
 for(const [x,z,bw,bd,h] of c.shortcut){cube(data.shortcut,stone,x,h-.55,z,bw,1.1,bd);cube(data.shortcut,mat(p.floor,'wood'),x,h-.06,z,bw,.12,bd);for(const side of [-1,1])cube(data.shortcut,metal,x+side*(bw/2-.2),h+.15,z,.13,.3,bd)}
 const name=text(root,c.data.name,0,9.8,16,10);name.visible=false;
 const board=(x,z,title)=>{const a=group(root,x,1.2,z);tube(a,metal,0,.7,0,.55,1.4);const screen=cube(a,accent,0,1.6,.18,1.5,.9,.16);ring(a,metal,0,1.6,.3,.43,.09);text(a,title,0,2.8,0,3.8);return {a,screen}};
 if(c.type==='sequence')for(const [i,[x,z]] of [[-7,-18],[6,-27],[-3,-40]].entries())data.consoles.push(board(x,z,['WAVE ≋','SUN ☀','MOON ☾'][i]));
 if(c.type==='relay')for(let i=0;i<2;i++){const a=board(i?4:-4,-17,'RELAY '+(i+1));data.relays.push(a)}
 if(c.type==='relay'){data.lens=ring(root,accent,0,6.5,-70,1.4,.09);ring(root,metal,0,6.5,-70,1.65,.08)}
 if(c.type==='stealth'){
  for(let i=0;i<2;i++)data.consoles.push(board(i?7:-7,i?-52:-28,'SECURITY '+(i+1)));
  for(const l of c.lights){const a=group(root,l.x,1.2,l.z);tube(a,metal,0,2.5,0,.15,5);const head=group(a,0,5,0);cube(head,dark,0,0,.2,1.2,1,1.4);sphere(head,accent,0,0,.95,.43,.38,.07);
   const pts=[0,0,0],idx=[];for(let n=0;n<=32;n++){const angle=-.43+n*.86/32;pts.push(Math.sin(angle)*14,0,Math.cos(angle)*14);if(n)idx.push(0,n,n+1)}
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));geometry.setIndex(idx);geometry.computeVertexNormals();
   const cone=shape(a,geometry,new T.MeshBasicMaterial({color:0xffcd6c,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}),0,.03,0);cone.userData.disposable=true;cone.castShadow=false;data.lights.push({a,head,cone})
  }
 }
 if(c.type==='escort'||c.type==='rescue'){
  data.friend=shark(root,.8);realistic(data.friend);
  if(c.type==='rescue'){data.cage=group(root,0,1.2,-33);for(let n=0;n<12;n++){const a=n*Math.PI/6;tube(data.cage,metal,Math.sin(a)*2,1.5,Math.cos(a)*2,.07,3)}for(const y of [.2,3])ring(data.cage,metal,0,y,0,2,.08).rotation.x=Math.PI/2}
 }
 if(['defend','gauntlet'].includes(c.type)){data.heart=sphere(root,accent,0,3,-30,1,1.35,1);ring(root,metal,0,3,-30,1.6).rotation.x=.4;tube(root,stone,0,1.7,-30,1.6,1)}
 if(c.type==='run')for(const [i,[x,z]] of c.rings.entries()){const r=ring(root,mat(i?0x80b6c8:0xffd477,'glow'),x,3,z,2.1,.05);data.rings.push(r)}
 if(c.type==='boss'){
  const r=ring(root,metal,0,1.23,-38,11,.015);r.rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){const a=i*Math.PI/6;sphere(root,accent,Math.sin(a)*11,1.4,-38+Math.cos(a)*11,.13)}
 }
 // Repeated tiny details use instancing so they do not multiply draw calls.
 const rubble=new T.InstancedMesh(geo('pebble',()=>new T.IcosahedronGeometry(1,0)),stone,180),matrix=new T.Matrix4(),q=new T.Quaternion(),sc=new T.Vector3(),v=new T.Vector3();
 for(let i=0;i<180;i++){const side=i%2?1:-1;v.set(side*(11.7+rnd(i)*1.7),1.25,12-rnd(i+600)*88);sc.set(.08+rnd(i)*.14,.08+rnd(i+1)*.12,.09+rnd(i+2)*.2);matrix.compose(v,q,sc);rubble.setMatrixAt(i,matrix)}root.add(rubble);rubble.receiveShadow=true;
 for(const node of data.craft.chunks){batchStatic(node,[]);data.craft.occluders.push({node,box:new T.Box3().setFromObject(node)})}
 batchStatic(root,[...data.craft.chunks,data.craft.atmosphere.m,data.craft.painting,data.craft.liquid,data.trial,data.shortcut,data.moving?.r,data.exit,data.check,data.secret,...data.consoles.map(p=>p.a),...data.relays.map(p=>p.a),...data.lights.map(p=>p.a),...data.rings,data.friend,data.cage,data.heart,data.lens]);
 w.snap=true;w.yaw=0;w.pitch=.20;w.renderer.toneMapping=T.ACESFilmicToneMapping;w.renderer.toneMappingExposure=1.05;
 w.scene.background=new T.Color(p.sky);w.scene.fog=new T.Fog(p.fog,50,160);w.sun.color.setHex(p.sun);w.sun.intensity=3.1;w.hemi.intensity=.95;w.hemi.color.setHex(p.sky).lerp(new T.Color(0xffffff),.7);w.hemi.groundColor.setHex(p.stone);w.rim.color.setHex(p.accent);w.rim.intensity=.75;
 return data
}
function render(w,g,dt,paused){
 const c=g.campaign,t=w.clock=(w.clock||0)+dt;
 const a=w.chapterScene?.serial===c.serial?w.chapterScene:build(w,g);
 w.cameraStep(g,dt);modules.stagecraft.animate(w,a,t,g);a.shortcut.visible=c.trial.solved;a.trialCore.visible=!c.trial.solved;if(a.rotor)a.rotor.rotation.z=c.trial.solved?0:t*2.7;for(const [o] of w.chapterLegacy)o.visible=false;
 w.timer+=dt;w.wake=w.timer>.05;if(w.wake)w.timer=0;
 for(const m of w.actors.values())m.visible=false;
 w.people.forEach(b=>b.m.visible=b.s.visible=b.beacon.visible=false);
 for(const p of g.party){w.playerStep(p,g,t,paused?0:dt);realistic(w.people[p.kind].m)}
 for(const {r,s,bar,ward} of w.enemies.values())r.visible=s.visible=bar.visible=ward.visible=false;
 for(const e of g.enemies)if(e.hp>0){w.enemyStep(e,g,t);const model=w.enemies.get(e.id);realistic(model.r);if(e.campaignBoss)model.ward.visible=!!e.shield}
 w.combatArt(g,t);
 for(const e of g.enemies){
  if(e.hp<=0)continue;
  if(e.supply){const m=w.enemies.get(e.id);m.r.visible=false;const supply=w.thing('supply'+e.id,()=>{const r=group(w.scene);cube(r,mat(0x719997,'metal'),0,.6,0,1.2,1.2,1.2);cube(r,mat(0xffe6a7,'glow'),0,.6,.62,.65,.15,.035);cube(r,mat(0xffe6a7,'glow'),0,.6,.63,.15,.65,.035);return r});supply.position.set(e.x,surface(e.x,e.z),e.z)}
  if(e.warn>0){const warn=w.thing('warn'+e.id,()=>cube(w.scene,mat(0xff7c58,'glow'),0,0,0,.08,.04,1));const dx=e.aimX-e.x,dz=e.aimZ-e.z;warn.position.set((e.x+e.aimX)/2,surface(e.x,e.z)+.09,(e.z+e.aimZ)/2);warn.rotation.y=Math.atan2(dx,dz);warn.scale.set(e.kind==='crab'?.42:.08,.035,Math.hypot(dx,dz));}
  if(e.stagger>0){const r=w.thing('stagger'+e.id,()=>ring(w.scene,mat(0xffda73,'glow'),0,0,0,.8,.05));r.position.set(e.x,surface(e.x,e.z)+e.size*2.7,e.z);r.rotation.set(.5,t*4,0)}
 }

 a.secret.visible=!g.s.campaign.crests[c.chapter*3+c.act];a.secret.rotation.y=t*1.3;a.secret.position.y=c.secret.y+1+Math.sin(t*2)*.2;
 a.portal.material=mat(c.done?0x7bffdb:0x7a838d,'glow');a.portal.rotation.z=t*.15;
 a.check.material=mat(c.check?0x72ffd3:0x788c9a,'glow');
 if(a.moving)a.moving.r.position.x=a.moving.b[0];
 for(const [i,r] of a.relays.entries())r.screen.material=mat(c.phase||c.relays[i]>0?0x73ffe1:0xffa45a,'glow');
 for(const [i,r] of a.consoles.entries()){const lit=c.type==='stealth'?c.panels[i]:[2,0,1].slice(0,c.sequence).includes(i);r.screen.material=mat(lit?0x78ffdc:a.palette.accent,'glow')}
 for(const [i,l] of a.lights.entries()){l.head.rotation.y=l.cone.rotation.y=c.elapsed*.7+c.lights[i].phase;l.cone.visible=!c.done}
 if(a.lens)a.lens.rotation.y=t*.4;
 if(a.friend){const p=c.type==='escort'?c.escort:{x:0,z:-33};a.friend.position.set(p.x,1.4+Math.sin(t*2)*.08,p.z);a.friend.rotation.y=Math.PI;if(a.cage)a.cage.visible=!c.done}
 if(a.heart){a.heart.scale.setScalar(1+Math.sin(t*3)*.035);a.heart.rotation.y=t*.4}
 for(const [i,r] of a.rings.entries()){r.visible=i>=c.ring;r.material=mat(i===c.ring?0xffd477:0x80b6c8,'glow')}
 for(const item of c.loot)for(let seat=0;seat<2;seat++){
  if(g.s.campaign.caches[item.cache][seat])continue;
  const pickup=w.thing('chapter-cache'+item.cache+'-'+seat,()=>{const r=group(w.scene),metal=mat(0xdbb874,'metal'),paint=mat(modules.combat.colors[item.weapon],'polish');cube(r,paint,0,0,0,.7,.5,1.1);tube(r,metal,0,0,.6,.23,.8).rotation.x=Math.PI/2;ring(r,paint,0,0,1.03,.22);cube(r,metal,0,-.4,-.2,.2,.6,.25);text(r,'P'+(seat+1),0,1.1,0,2.4);return r});
  pickup.position.set(item.x+(seat?1.3:-1.3),surface(item.x,item.z)+1.2+Math.sin(t*2)*.1,item.z);pickup.rotation.y=t*.7
 }
 for(const [j,b] of g.bullets.entries()){
  const m=w.thing('chapter-bullet'+j,()=>sphere(w.scene,mat(0xffffff,'glow'),0,0,0,.23));m.position.set(b.x,b.y,b.z);m.material=mat(b.evil?0xff596c:b.color,'glow');m.scale.setScalar(b.evil?.32:(b.size||1)*.23);
  const trail=w.thing('chapter-tail'+j,()=>sphere(w.scene,mat(b.color,'glow'),0,0,0,.1));trail.position.set(b.x-b.dx*.025,b.y,b.z-b.dz*.025);trail.material=m.material;trail.scale.set(.12,.12,.6);trail.rotation.y=Math.atan2(b.dx,b.dz)
 }
 for(const [j,h] of g.hazards.entries()){
  const ringMesh=w.thing('chapter-hazard'+j,()=>ring(w.scene,mat(0xff5d68,'glow'),0,0,0,1,.025));ringMesh.rotation.x=-Math.PI/2;ringMesh.position.set(h.x,surface(h.x,h.z)+.09,h.z);ringMesh.scale.setScalar(h.kind==='ring'?h.r*(1-h.life/h.max):h.r);
  if(h.kind!=='ring'){const disk=w.thing('chapter-disk'+j,()=>shape(w.scene,geo('disk',()=>new T.CircleGeometry(1,32)),new T.MeshBasicMaterial({color:0xff3f55,transparent:true,opacity:.2,depthWrite:false}),0,0,0));disk.rotation.x=-Math.PI/2;disk.position.copy(ringMesh.position);disk.scale.setScalar(h.r*(1-h.life/h.max))}
 }
 for(const f of w.particles){if(!f.visible)continue;const d=f.userData;d.t-=dt;d.vy-=12*dt;f.position.x+=d.vx*dt;f.position.y+=d.vy*dt;f.position.z+=d.vz*dt;f.scale.setScalar(d.r*Math.min(1,d.t*4));if(d.t<0)f.visible=false}
 w.renderer.render(w.scene,w.camera)
}
return {render,leave,themes};
})();
