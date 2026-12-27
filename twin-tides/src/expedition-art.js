modules.expeditionArt=(()=>{
const T=THREE,{routes,locks,lights,platforms}=modules.expeditions;
const {surface,distance}=modules.ocean;
const {group,mesh,orb,ball,box,cyl,hoop,spike,line,pack,sin,cos,PI,TAU}=modules.models;
const {lit,shadow}=modules.scenery;
const ink=0x203858,gold=0xffc15b,ivory=0xfff3d9;
function label(g,text,color='#fff0c1',width=7){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
 const c=canvas.getContext('2d');c.font='bold 34px Arial';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#183552';c.lineWidth=7;c.strokeText(text,256,48);c.fillStyle=color;c.fillText(text,256,48);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const s=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));s.scale.set(width,width*96/512,1);g.add(s);return s
}
function crystal(g,c,x,y,z,r){return mesh(g,new T.OctahedronGeometry(1),c,x,y,z,r,r*1.6,r)}
function prop(g){
 const r=group(g);cyl(r,ink,0,.2,0,1.05,.4);cyl(r,0x5979a1,0,1.1,0,.65,1.7);
 for(let j=0;j<4;j++)hoop(r,gold,0,.5+j*.35,0,.77,.1,true);
 for(const x of [-.8,.8]){box(r,ink,x,1.3,0,.21,1.8,.3);orb(r,0xff7564,x,2.1,0,.25)}
 crystal(r,0x65f4ff,0,2.05,0,.6);return pack(r)
}
function create(scene){
 const boards=routes.map((r,i)=>{
  const g=group(scene,r.x,surface(r.x,r.z),r.z),core=group(g);
  cyl(core,ink,0,.18,0,2.5,.36);cyl(core,gold,0,.42,0,2.25,.16);
  for(const x of [-1.4,1.4]){cyl(core,ink,x,1.5,0,.15,2.8);orb(core,gold,x,2.96,0,.26)}
  box(core,ink,0,2.3,0,2.9,1.7,.3);box(core,r.color,0,2.3,.19,2.6,1.4,.15);
  for(let n=0;n<3;n++)hoop(core,ivory,(n-1)*.73,2.3,.3,.2,.2);
  pack(core);const diamond=crystal(g,lit(r.color),0,4.2,0,.5);label(g,r.name,'#fff2ca',8).position.y=5.1;
  return {g,diamond}
 });
 const boat=group(scene),hull=group(boat);
 ball(hull,0x1e6898,0,.65,0,1.8,.75,2.7);ball(hull,ivory,0,1,0,1.75,.36,2.55);
 box(hull,0xff9768,0,1.7,-.4,1.8,1.2,1.6);box(hull,ink,0,2.37,-.4,2.1,.17,1.9);
 for(const x of [-1.01,1.01]){orb(hull,0x7be6ff,x,1.8,-.4,.07,.29,.45);hoop(hull,gold,x,1.8,-.4,.34,.1).rotation.y=PI/2}
 cyl(hull,ink,0,2.9,-1.2,.09,1.7);box(hull,0xffe779,.4,3.3,-1.2,.8,.55,.06);
 for(const x of [-1.65,1.65])hoop(hull,0xff744b,x,.8,.9,.42,.3).rotation.y=PI/2;
 pack(hull);const boatBar=box(boat,lit(0x66ffcb),0,3.9,0,3,.17,.1);label(boat,'RESCUE BOAT','#c9ffff',6).position.y=4.5;
 const consoles=routes[1].points.slice(0,2).map(([x,z])=>{
  const g=group(scene,x,surface(x,z),z);cyl(g,ink,0,.7,0,.75,1.4);const screen=box(g,lit(0xfa7267),0,1.5,.25,.95,.64,.15);hoop(g,gold,0,1.5,.35,.3,.08);return {g,screen}
 });
 const cones=lights.map(l=>{
  const g=group(scene,l.x,surface(l.x,l.z),l.z),tower=group(g);
  cyl(tower,ink,0,2.3,0,.23,4.6);hoop(tower,gold,0,.15,0,.8,.1,true);cyl(tower,0x576a99,0,4.65,0,.6,.4);pack(tower);
  const head=group(g,0,4.6,0);box(head,ink,0,0,.25,.9,.8,1.3);orb(head,lit(0xffcb65),0,0,.96,.4,.32,.12);pack(head);
  const vs=[0,.07,0];for(let j=0;j<=32;j++){const a=-.535+j*1.07/32;vs.push(sin(a)*11,.07,cos(a)*11)}
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vs,3));const idx=[];for(let j=1;j<=32;j++)idx.push(0,j,j+1);geom.setIndex(idx);geom.computeVertexNormals();
  const cone=mesh(g,geom,new T.MeshBasicMaterial({color:0xff9d55,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}),0,0,0);
  return {g,head,cone}
 });
 const relays=routes[2].points.slice(0,2).map(([x,z],i)=>{
  const g=group(scene,x,surface(x,z),z);cyl(g,ink,0,.22,0,1.6,.44);cyl(g,gold,0,.49,0,1.4,.12);const ring=hoop(g,lit(0xff9169),0,.62,0,1.15,.12,true);
  for(let n=0;n<4;n++){const a=n*PI/2;spike(g,0x7bece0,sin(a)*1.1,1,cos(a)*1.1,.2,.7)}
  label(g,'RELAY '+(i+1),'#d0fff5',3.3).position.y=2;return {g,ring}
 });
 const stairs=group(scene);
 for(const [x,z,w,d,h] of platforms){box(stairs,0x2a7196,x,h/2,z,w,h,d);box(stairs,gold,x,h-.14,z,w+.14,.28,d+.14);box(stairs,0xa7f0e2,x,h+.025,z,w-.3,.07,d-.3);for(const side of [-1,1])box(stairs,0x165578,x+side*(w/2+.01),h/2,z,.06,h-.7,d-.4)}
 pack(stairs);
 const lens=group(scene,-109,7.3,33),lensCore=group(lens);
 cyl(lensCore,ink,0,.45,0,.75,.9);for(const s of [-1,1])line(lensCore,gold,[[s*.65,.3,0],[s*1.4,2,0],[s*.75,3.3,0]],.12);
 pack(lensCore);const lensRing=hoop(lens,lit(0x69edff),0,2.4,0,1.25,.09);const gem=crystal(lens,lit(0x6cebe2),0,2.4,0,.55);
 lens.position.set(routes[2].points[2][0],7.3,routes[2].points[2][1]);
 const finish=group(scene,-36,surface(-36,-112),-112);cyl(finish,ink,0,.5,0,.55,1);orb(finish,lit(0x65eaff),0,1.5,0,.65);hoop(finish,gold,0,1.5,0,.8,.09);label(finish,'EXIT','#b9ffff',3).position.y=3;
 const garden=group(scene);
 // Small silhouettes and curved leaves give the old bay the same finish as Prism Sea.
 for(let j=0;j<65;j++){
  const a=j*2.399,x=sin(a)*(12+j%4),z=45+cos(a)*(11+j%4),y=surface(x,z);
  if(y<1.2||y>2)continue;
  const g=group(garden,x,y,z);g.rotation.y=a;
  for(const s of [-1,1])orb(g,0x368d62,s*.22,.25,0,.14,.5,.12).rotation.z=-s*.6;
  for(let k=0;k<5;k++){const b=k*TAU/5;orb(g,j%3?0xffbd9b:0xafb8ff,sin(b)*.23,.7,cos(b)*.23,.24,.1,.2)}
  orb(g,gold,0,.75,0,.14)
 }
 pack(garden);
 return (game,t)=>{
  boards.forEach(({g,diamond},i)=>{g.visible=distance(routes[i],game.lead)<95;diamond.rotation.y=t;diamond.position.y=4.2+sin(t*2)*.18});
  const v=game.voyage;boat.visible=v?.i===0;
  if(boat.visible){boat.position.set(v.boat.x,surface(v.boat.x,v.boat.z)+sin(t*2)*.09,v.boat.z);const next=routes[0].points[Math.min(v.n,4)];boat.rotation.y=Math.atan2(next[0]-v.boat.x,next[1]-v.boat.z);boatBar.scale.x=v.hull/6}
  cones.forEach(({g,head,cone},j)=>{g.visible=distance(g.position,game.lead)<85;head.rotation.y=cone.rotation.y=t*.68+lights[j].phase;cone.visible=v?.i===1&&v.stage===0&&!v.switches[j]});
  consoles.forEach(({g,screen},j)=>{g.visible=distance(g.position,game.lead)<85;screen.material.color.setHex(v?.i===1&&v.switches[j]?0x65ffbf:0xff9c66)});
  relays.forEach(({g,ring},j)=>{g.visible=distance(g.position,game.lead)<85;ring.material.color.setHex(v?.i===2&&(v.stage>0||v.relays[j]>0)?0x63ffe5:0xff9d65);ring.scale.setScalar(1+sin(t*4)*.03)});
  stairs.visible=lens.visible=distance(lens.position,game.lead)<90;finish.visible=distance(finish.position,game.lead)<90;
  lensRing.rotation.y=t*.7;gem.rotation.y=-t;gem.scale.setScalar(v?.i===2?.55+v.charge*.045:.55);
 }
}
return {create,prop}
})();
