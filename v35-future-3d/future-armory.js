/* Fishman Photon Armory: distinct dimensional weapons and original generated artwork. */
(()=>{'use strict';
const keys=['basic','rapid','spread','charge','homing','electric'];
const names={basic:'Plasma Caster',rapid:'Rapid Blaster',spread:'Triple Barrel',charge:'Charge Cannon',homing:'Homing Pod',electric:'Electric Arc'};
const colors={basic:0x20f5e6,rapid:0x35ccff,spread:0xff9a32,charge:0xbe64ff,homing:0x6fff85,electric:0xffda28};
const descriptions={basic:'Crescent emitter · photon pulses',rapid:'Six rotating barrels · rapid laser bursts',spread:'Three wide nozzles · fan of plasma shards',charge:'Floating magnetic rails · heavy crystal blast',homing:'Four guided missiles · tracking thrusters',electric:'Twin Tesla prongs · chain lightning'};
const atlas=new Image();atlas.src='assets/photon-armory.png';
const caches=new WeakMap();
function create(T,type='basic'){
 if(!keys.includes(type))type='basic';
 let cache=caches.get(T);if(!cache){cache={geo:{},mat:new Map()};caches.set(T,cache);}
 const r=new T.Group();r.name='weapon-'+type;r.userData.weaponType=type;r.userData.animated=[];
 const dark=0x172b4e,white=0xc8e6f2,gold=0xdba94c,col=colors[type];
 function geo(k){return cache.geo[k]??=(k==='box'?new T.BoxGeometry(1,1,1):k==='ring'?new T.TorusGeometry(1,.095,6,24):k==='crystal'?new T.OctahedronGeometry(1):k==='cone'?new T.ConeGeometry(1,1,8):new T.CylinderGeometry(1,1,1,12));}
 function material(c,lit){const key=c+':'+lit;if(!cache.mat.has(key))cache.mat.set(key,lit?new T.MeshBasicMaterial({color:c,toneMapped:false}):new T.MeshStandardMaterial({color:c,roughness:.27,metalness:.72}));return cache.mat.get(key);}
 function part(k,c,x,y,z,a,b,d,lit=false,parent=r){const m=new T.Mesh(geo(k),material(c,lit));m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=!lit;parent.add(m);return m;}
 const box=(c,x,y,z,a,b,d,lit=false,parent=r)=>part('box',c,x,y,z,a,b,d,lit,parent);
 function tube(c,x,y,z,rad,len,lit=false,parent=r){const m=part('tube',c,x,y,z,rad,len,rad,lit,parent);m.rotation.x=Math.PI/2;return m;}
 function ring(c,x,y,z,size,parent=r){return part('ring',c,x,y,z,size,size,size,true,parent);}
 function tip(c,x,y,z,rad,len,parent=r){const m=part('cone',c,x,y,z,rad,len,rad,true,parent);m.rotation.x=Math.PI/2;return m;}
 box(dark,0,-.12,-.22,.55,.44,.72);box(white,0,.13,-.26,.66,.15,.78);const grip=box(dark,0,-.48,-.42,.25,.58,.32);grip.rotation.x=-.25;box(gold,0,-.74,-.48,.29,.12,.34);
 for(const x of [-.29,.29])box(col,x,.02,-.26,.035,.16,.37,true);
 if(type==='rapid'){
  const rotor=new T.Group();rotor.name='six-barrel-rotor';r.add(rotor);r.userData.animated.push({node:rotor,axis:'z',speed:2.2,fireSpeed:22});
  tube(dark,0,0,.2,.43,.42);ring(col,0,0,.43,.43);ring(gold,0,0,1.45,.42,rotor);
  for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*.29,y=Math.sin(a)*.29;tube(dark,x,y,.96,.105,1.38,false,rotor);tube(0x426582,x,y,1.56,.12,.12,false,rotor);ring(col,x,y,1.63,.092,rotor);tube(0x051023,x,y,1.64,.073,.025,false,rotor);}
  tube(gold,0,-.48,0,.34,.56);tube(dark,0,-.48,.04,.30,.62);ring(col,0,-.48,.37,.27);box(gold,0,.45,-.12,.6,.1,.7);for(const x of [-.25,.25])box(gold,x,.3,-.4,.08,.28,.09);
 }else if(type==='spread'){
  box(dark,0,0,.3,1.25,.48,.65);for(let i=-1;i<=1;i++){const q=new T.Group();q.position.x=i*.48;q.rotation.y=i*.16;r.add(q);box(white,0,.10,.65,.38,.38,1.05,false,q);box(gold,0,.1,1.2,.43,.43,.14,false,q);box(0x071c37,0,.1,1.29,.31,.29,.045,false,q);for(const dx of [-.075,.075])box(col,dx,.1,1.32,.055,.23,.025,true,q);}
 }else if(type==='charge'){
  for(const x of [-.4,.4]){box(white,x,0,.68,.19,.28,2.1);box(col,x,.17,.72,.045,.045,2.0,true);box(gold,x,0,1.78,.24,.34,.14);}
  for(const z of [.2,.7,1.2]){const n=ring(col,0,0,z,.33);r.userData.animated.push({node:n,axis:'z',speed:z+1.5,fireSpeed:8});}
  const core=part('crystal',col,0,0,1.53,.22,.22,.56,true);r.userData.animated.push({node:core,axis:'z',speed:2,fireSpeed:9});tube(dark,0,0,0,.35,.3);
 }else if(type==='homing'){
  box(white,0,0,.35,1.03,.82,.95);for(const x of [-.26,.26])for(const y of [-.23,.23]){tube(dark,x,y,.85,.23,.18);tube(white,x,y,.98,.145,.45);tip(col,x,y,1.30,.16,.35);}
  for(const side of [-1,1]){const wing=box(white,side*.73,.15,.05,.6,.09,.8);wing.rotation.z=side*-.3;box(col,side*.82,.23,.05,.38,.045,.12,true);}
  const radar=ring(col,0,.76,0,.3);radar.rotation.x=-.65;box(dark,0,.51,0,.08,.3,.08);r.userData.animated.push({node:radar,axis:'y',speed:.7,fireSpeed:1.5});
 }else if(type==='electric'){
  tube(gold,0,0,.25,.29,.65);for(const z of [0,.16,.32,.48])ring(0xf09e39,0,0,z,.30);
  for(const side of [-1,1]){box(white,side*.43,0,.8,.18,.23,1.3);box(col,side*.43,.14,.83,.06,.035,1.05,true);const hook=box(gold,side*.33,0,1.43,.35,.17,.16);hook.rotation.y=side*.45;}
  const bolt=new T.Group();bolt.name='tesla-bolt';r.add(bolt);for(let i=0;i<5;i++){const p=box(col,(i%2?.09:-.09),0,.59+i*.16,.07,.07,.24,true,bolt);p.rotation.y=i%2?.8:-.8;}r.userData.animated.push({node:bolt,axis:'z',speed:.7,fireSpeed:11});
 }else{
  tube(dark,0,0,.05,.3,.55);ring(col,0,0,.36,.33);
  for(const side of [-1,1]){const arc=part('ring',white,0,0,.78,.58,.58,.58);arc.geometry=new T.TorusGeometry(.58,.12,6,14,Math.PI*.78);arc.rotation.z=side===1?.12:Math.PI+.12;arc.userData.ownedGeometry=true;const fin=box(gold,side*.43,0,1.0,.22,.12,.24);fin.rotation.y=side*.35;}
  const core=part('crystal',col,0,0,.85,.24,.36,.24,true);r.userData.animated.push({node:core,axis:'y',speed:2,fireSpeed:8});
 }
 return r;
}
function animate(r,time,firing=false){for(const a of r?.userData.animated||[])a.node.rotation[a.axis]=time*(firing?a.fireSpeed:a.speed);}
function dispose(r){r?.traverse(o=>{if(o.userData.ownedGeometry)o.geometry.dispose();});}
function drawPickup(ctx,type,x,y,t=0,scale=1,held=false){const i=keys.indexOf(type);if(i<0)return false;const color='#'+colors[type].toString(16).padStart(6,'0');ctx.save();ctx.translate(x,y+(held?0:Math.sin(t*2.7+x*.01)*4));ctx.scale(scale,scale);ctx.shadowBlur=14;ctx.shadowColor=color;
 if(atlas.complete&&atlas.naturalWidth){const sw=atlas.naturalWidth/3,sh=atlas.naturalHeight/2;ctx.drawImage(atlas,(i%3)*sw,Math.floor(i/3)*sh,sw,sh,-55,-43,110,73);}
 else {ctx.fillStyle='#cee5f3';ctx.fillRect(-28,-17,40,25);ctx.fillStyle=color;const n=type==='rapid'?6:type==='spread'?3:type==='homing'?4:2;for(let j=0;j<n;j++){ctx.fillRect(2,-23+j*7,type==='charge'?47:30,4);}ctx.fillStyle='#173653';ctx.fillRect(-20,5,9,20);}
 ctx.shadowBlur=0;if(!held){ctx.strokeStyle=color;ctx.globalAlpha=.6;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-44,36);ctx.lineTo(-34,42);ctx.lineTo(34,42);ctx.lineTo(44,36);ctx.stroke();}ctx.restore();return true;}
function shot(ctx,p,t=0){const hero=p.kind||'fish',weapon=p.weapon||'basic',r=p.kind?Math.max(11,Math.min(31,(p.r||8)*1.25)):Math.max(4,p.r||8),hex={fish:'#26eaff',kai:'#bd6eff',roxy:'#ff963b',humpty:'#ffd04d',gozilla:'#4effae',sub:'#54bcff'},col=weapon==='basic'?hex[hero]||'#35eaff':'#'+colors[weapon]?.toString(16).padStart(6,'0');ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy||0,p.vx||1));ctx.shadowColor=col;ctx.shadowBlur=14;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2;
 function line(points,width=2,color=col){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}
 function diamond(a,b){ctx.beginPath();ctx.moveTo(a,0);ctx.lineTo(0,-b);ctx.lineTo(-a*.6,0);ctx.lineTo(0,b);ctx.closePath();ctx.fill();}
 if(p.kind){
  const scale=hero==='gozilla'?.46:hero==='roxy'?.36:.41;
  ctx.scale(scale,scale);
  const reach=Math.min(64,29+r*1.25),phase=t*17+(p.age||0)*12;
  ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowBlur=0;
  // Dark contour keeps ion exhaust readable over sunlit water.
  const trail=[[-reach,0],[-r*.9,0],[r,0]];
  line(trail,12,'#071438c9');line(trail,7,col);line(trail,2.4,'#efffff');
  for(const sign of [-1,1]){
   const y=sign*r*.68;
   line([[-reach*.83,y*.36],[-r*1.65,y],[0,y]],3,col);
   for(let j=0;j<3;j++){
    const u=(j/3+phase*.06)%1,x=-r-reach*u;
    line([[x,y*(1+u)],[x+7,y*(1+u)]],2.5,j===1?'#fff':col);
   }
  }
  ctx.shadowBlur=4;
  if(weapon==='rapid'){
   for(const y of [-5,5]){line([[-36,y],[17,y],[24,0]],6,col);line([[-31,y],[17,y]],2,'#fff');}
  }else if(weapon==='spread'){
   for(const sign of [-1,1])line([[-r,sign*r*1.24],[r*.6,sign*r*.94],[r*1.6,0]],4,'#ffb455');
  }else if(weapon==='basic'&&hero==='fish'){
   for(let j=0;j<2;j++){
    ctx.beginPath();ctx.ellipse(-j*14,0,r*.98,r*1.52,0,-1.92,1.92);ctx.lineWidth=5;ctx.strokeStyle=j?col:'#cbffff';ctx.stroke();
   }
  }
  ctx.fillStyle=col;ctx.lineWidth=3;ctx.strokeStyle=col;
 }
 if(hero==='humpty'){ctx.rotate(t*9);for(let j=0;j<6;j++){const a=j*Math.PI/3;line([[Math.cos(a)*r*.7,Math.sin(a)*r*.7],[Math.cos(a)*r*1.35,Math.sin(a)*r*1.35]],3);}ctx.beginPath();ctx.arc(0,0,r*.8,0,Math.PI*2);ctx.stroke();diamond(r*.48,r*.48);}
 else if(hero==='gozilla'){for(let j=0;j<3;j++){ctx.beginPath();ctx.ellipse(-j*r*.6,0,r*.45,r*(1.3-j*.2),0,-1.7,1.7);ctx.stroke();}diamond(r*1.2,r*.45);}
 else if(weapon==='charge'||hero==='kai'){diamond(r*1.9,r*.65);for(let j=0;j<2;j++){ctx.beginPath();ctx.ellipse(-j*r*.7,0,r*.32,r*(.9+j*.2),-.2,0,Math.PI*2);ctx.stroke();}}
 else if(weapon==='homing'||hero==='sub'){diamond(r*1.65,r*.5);for(const side of [-1,1])line([[-r,side*r],[-r*.25,side*r*.35],[r*.4,side*r*.35]],3);}
 else if(weapon==='electric'){line([[-r*2,0],[-r,-r*.6],[0,r*.5],[r*.5,-r*.2],[r*1.7,0]],4,'#ffe152');}
 else if(weapon==='spread'||hero==='roxy'){diamond(r*1.45,r*.6);line([[-r*2,-r*.4],[-r*.7,0],[-r*2,r*.4]],2);}
 else {diamond(r*1.7,r*.4);line([[-r*2.2,-r*.45],[0,-r*.45]],2);line([[-r*2.2,r*.45],[0,r*.45]],2);}
 if(p.kind){ctx.fillStyle='#edffff';diamond(r*.92,r*.21);}ctx.restore();return true;}
window.FishmanArmory={keys,names,colors,descriptions,atlas,create,animate,dispose,drawPickup,shot};
})();
