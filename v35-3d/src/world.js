modules.world=(()=>{
const {hero,expression}=modules.cast;
const {guardian,animateGuardian,prismArt}=modules.prism;
const {combat}=modules.combat;
const {frontierArt}=modules.isleart;
const {BayRasterizer}=modules.raster;
const {surface,terrain,stones,rings,shells,landmarks:L,distance,clamp,heroColors}=modules.engine;
const {economy,group,mesh,orb,box,rock,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,blue,cream,scarlet,gold,sub,shark,enemy}=modules.models;
const {lit,shadow,landscape,atmosphere}=modules.scenery;
const T=THREE;
const {abs,min,max}=Math;
const gemColors=[0xf45248,0x269cec,0xffbb39,0x9843cb];
function sprite(g,str,color='#fff',wide=2,size=62){
 const c=document.createElement('canvas');c.width=256;c.height=100;
 const a=c.getContext('2d');a.font='bold '+size+'px Arial,sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillStyle=color;a.strokeStyle='#032e52';a.lineWidth=10;a.lineJoin='round';a.strokeText(str,128,50);a.fillText(str,128,50);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 const o=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));g.add(o);o.scale.set(wide,wide/2.56,1);return o
}
function weaponModel(parent,w,level=1){
 const r=group(parent),color=combat.colors[w];
 if(level>=3){for(const x of [-.42,.42]){const fin=orb(r,level>=5?0xffdc74:0xd9edff,x,.13,.18,.1,.24,.38);fin.rotation.z=x>0?-.3:.3}hoop(r,level>=5?gold:cream,0,0,.45,.36,.08)}
 if(level>=5){for(let j=0;j<3;j++){const a=j*TAU/3;rock(r,color,sin(a)*.37,cos(a)*.37,.1,.12,.19,.12)}}

 // A hand-held shell blaster with lacquered housing, brass fins and a recessed pearl.
 box(r,0x2a3050,0,-.183,.025,.201,.47,.246).rotation.x=.29;
 orb(r,0x112f57,0,0,.159,.246,.25,.486);
 orb(r,color,0,.014,.194,.228,.255,.396);
 hoop(r,gold,0,0,.401,.224,.15);
 for(const side of [-1,1]){
  orb(r,0xffcf4b,side*.198,.019,.119,.062,.153,.161);
  orb(r,blue,side*.234,.019,.119,.061,.116,.128);
  orb(r,color,side*.266,.021,.119,.043,.073,.082)
 }
 if(w==='basic'){
  for(const s of [-1,1]){
   const fin=orb(r,0x1f9fd5,s*.172,.17,-.057,.069,.189,.226);fin.rotation.x=-.57;fin.rotation.z=-s*.473
  }
  cyl(r,0x175896,0,0,.72,.181,.511).rotation.x=PI/2;
  for(let n=0;n<3;n++)hoop(r,n===2?gold:cream,0,0,.55+n*.123,.178,.128)
 }
 const count=w==='spread'?3:w==='rapid'?2:1;
 for(let i=0;i<count;i++){
  const barrel=cyl(r,color,(i-(count-1)/2)*.28,0,.66,w==='charge'?.28:.12,w==='charge'?.95:.65);barrel.rotation.x=PI/2;
 }
 if(['thorn','gale','ray','lunar','petal'].includes(w)){
  for(const s of [-1,1])for(let n=0;n<3;n++){
   const a=orb(r,n===0?gold:color,s*(.33+.064*n),n*.12-.05,.47,.12,.134,.49-n*.048);
   a.rotation.y=s*(.75-n*.19)
  }
  hoop(r,gold,0,0,.33,.32,.11);
 }
 if(w==='nova'||w==='fuse'){
  for(let n=0;n<4;n++)hoop(r,n%2?color:gold,0,0,.53+n*.153,.32+n*.04,.17);
  cyl(r,0x283851,0,0,.75,.32,.76).rotation.x=PI/2
 }
 if(w==='electric')for(const x of [-.3,.3]){box(r,0xffef99,x,0,.75,.07,.07,.95);orb(r,0xffffff,x,0,1.22,.13)}
 if(w==='homing')for(const x of [-.28,.28]){const rocket=spike(r,0xddffee,x,.2,.9,.16,.5);rocket.rotation.x=PI/2}
 const width=w==='charge'?.31:.18;
 hoop(r,blue,0,0,.99,width,.28);hoop(r,0xffc545,0,0,1.034,width,.184);
 hoop(r,color,0,0,1.048,width*.78,.147);
 orb(r,0x163154,0,0,1.037,width*.709,width*.709,.026);
 orb(r,color,0,0,1.067,width*.443,width*.443,.042);
 orb(r,0xfbffff,-width*.145,width*.143,1.112,.024);
 pack(r);return r
}
function clam(g){
 const r=group(g);
 for(let i=-3;i<=3;i++){
  const t=group(r,0,-.34,0);t.rotation.z=i*.305;
  orb(t,i%2?0xffb722:0xffe642,0,.427,0,.171,.472,.205);
  orb(t,0xfff7a4,0,.483,.184,.042,.301,.033)
 }
 orb(r,gold,0,-.34,0,.384,.145,.179);return pack(r)
}
function sceneStory(g){
 const p={};
 const kai=hero(g,1);kai.position.set(3.76,terrain(3.76,30.5),30.5);kai.rotation.y=-1.52;
 p.kai=kai;
 const roxy=hero(g,2);roxy.position.set(54.5,1.67,6);roxy.rotation.y=1.69;p.roxy=roxy;
 const humpty=hero(g,3);humpty.position.set(-50,1.46,-50);p.humpty=humpty;
 const naughty=hero(g,4);naughty.position.set(-1.32,terrain(-1.32,-79),-79);p.naughty=naughty;
 p.pip=shark(g,.81);p.mum=shark(g,1.67);p.mum.position.set(-78,.04,10);p.mum.rotation.y=1.25;
 const jail=group(g,-57,0,10);
 for(let i=0;i<10;i++){const a=i*TAU/10;cyl(jail,0x61365a,1.89*cos(a),1.287,1.89*sin(a),.089,3.126)}
 for(const y of [.25,2.669,3.01])hoop(jail,0xbb5c42,0,y,0,1.9,.079,true);
 box(jail,gold,0,1.62,1.97,.767,.679,.237);hoop(jail,gold,0,2.026,1.954,.221,.348);p.jail=pack(jail);
 const bomb=group(g,69,1.67,4);
 cyl(bomb,blue,0,.219,0,1.216,.426);orb(bomb,0x3f254e,0,1.21,0,1.14);
 hoop(bomb,scarlet,0,1.13,0,1.115,.118,true);cyl(bomb,gold,0,2.332,0,.34,.414);
 line(bomb,0x66323a,[[0,2.36,0],[.04,2.86,0],[.574,2.748,0]],.102);
 orb(bomb,lit(0xffcc00),.575,2.772,0,.22);p.bomb=pack(bomb);
 p.puffer=group(g,56,3,7);
 orb(p.puffer,0xffb516,0,0,0,.504);
 for(let j=0;j<9;j++)spike(p.puffer,0xffd566,sin(j*.698)*.512,cos(j*.698)*.512,0,.088,.281).rotation.z=-j*.698;
 for(const i of [-1,1]){orb(p.puffer,cream,.411,.04,.161*i,.134);orb(p.puffer,blue,.531,.04,.161*i,.061)}pack(p.puffer);
 const tablet=group(g,L.speaker.x,1.42,L.speaker.z);
 box(tablet,0x186c87,0,.98,0,2.296,2.018,.693);box(tablet,gold,0,1.013,.337,2.034,1.623,.125);
 box(tablet,blue,0,1.029,.405,1.864,1.469,.083);pack(tablet);sprite(tablet,'☾ ≋ ☀','#ffdf81',2.45,51).position.set(0,1,.61);
 p.bells=stones.map(([x,z,str,label,col],i)=>{
  const o=group(g,x,1.425,z);
  cyl(o,blue,0,.245,0,1.3,.52,.79);cyl(o,gold,0,.527,0,1.227,.133);
  for(const f of [-1,1])cyl(o,0x236e84,f*1.013,1.838,0,.157,2.639);
  box(o,blue,0,3.163,0,2.794,.23,.47);
  const bell=group(o,0,2.962,0);
  orb(bell,col,0,-.633,0,.605,.71,.605);cyl(bell,col,0,-1.052,0,.789,.823,.732);
  cyl(bell,gold,0,-1.436,0,.862,.143);orb(bell,gold,0,-1.675,0,.232);
  pack(o);
  sprite(o,str,'#ffffff',3.981,46).position.y=4.07;
  const litRing=hoop(o,lit(0xffee63),0,.794,0,1.361,.052,true);
  return {o,litRing}
 });
 const engine=group(g,0,2,-102);cyl(engine,blue,0,1.55,0,.39,3.047);
 hoop(engine,gold,0,2.283,.428,1.341,.143);
 for(let j=0;j<4;j++)box(engine,0xb04435,0,2.275,.423,.157,3.49,.136).rotation.z=j*PI/4;
 rock(engine,0x2fe1ef,0,2.284,.618,.455);p.engine=pack(engine);
 const vortex=group(g,57,.064,-55);
 for(let j=0;j<5;j++){
  const path=[];
  for(let k=0;k<23;k++){const a=k*.142+j*1.257,r=.56+k*.356;path.push([r*cos(a),.147*sin(k*.43),r*sin(a)])}
  line(vortex,0x91f6fa,path,.127,24)
 }p.vortex=pack(vortex);
 p.rings=rings.map(([x,z],i)=>{
  const [nx,nz]=rings[(i+1)%rings.length];
  const o=group(g,x,1.336,z);o.rotation.y=Math.atan2(nx-x,nz-z);
  const b=hoop(o,lit(0xffaf1f),0,0,0,2.997,.059);
  hoop(o,lit(0xfffca9),0,0,0,2.86,.022);return {o,b}
 });
 const sample=clam(null);
 p.loot=shells.map(([x,z])=>{const obj=sample.clone();g.add(obj);obj.position.set(x,surface(x,z)+1.4,z);return obj});
 const party=group(g);p.lanterns=party;
 for(let j=0;j<145;j++){
  const a=j*2.399,r=18+(j*13.8)%104,x=sin(a)*r,z=cos(a)*r,y=6+j%24;
  orb(party,j%2?0xffad39:0xff7174,x,y,z,.585,.87,.595);cyl(party,cream,x,y-.644,z,.415,.194)
 }
 pack(party);
 const tree=group(g,0,0,-110);p.flower=tree;
 for(let i=0;i<60;i++){
  const a=i*2.4,r=7+i%11;orb(tree,i%3?0xffbc2c:0xff7050,cos(a)*r,24+i%9,sin(a)*r,2.754,2.728,2.773)
 }
 pack(tree);
 const foam=group(g,0,.05,0);p.swell=foam;
 for(let i=0;i<4;i++)hoop(foam,lit(0xa6ffff,.49),0,.023,0,26+i*7,.009,true);
 return p
}
const sharedMats=new Map();
function bright(c,opacity=1){
 const id=c+'-'+opacity;if(!sharedMats.has(id))sharedMats.set(id,lit(c,opacity));return sharedMats.get(id)
}
class World{
 constructor(canvas,chapters=false){
  this.chapterOnly=chapters;
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});const renderer=context?new T.WebGLRenderer({canvas,context,antialias:true,alpha:false}):new BayRasterizer(canvas);
  this.renderer=renderer;this.quality=0;renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=this.scene=new T.Scene();scene.background=new T.Color(0x75d3f4);scene.fog=new T.Fog(0xb0e1fc,36,207);
  this.camera=new T.PerspectiveCamera(54,1,.135,380);
  const hemi=this.hemi=new T.HemisphereLight(0xf6f7ff,0xa79bcf,1.77);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffebce,2.72);sun.position.set(-40,80,40);scene.add(sun);this.sun=sun;
  if(!renderer.software){
   scene.add(sun.target);
   sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00022;sun.shadow.normalBias=.044;sun.shadow.radius=3;
   Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:175});sun.shadow.camera.updateProjectionMatrix();
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  }
  const rim=this.rim=new T.DirectionalLight(0x96edff,1.41);rim.position.set(14,32,-62);scene.add(rim);
  economy(!!renderer.software);
  if(!chapters){this.env=atmosphere(scene);this.land=landscape(scene);this.story=sceneStory(scene);this.outer=frontierArt(scene,lit,shadow);this.prism=prismArt(scene,this);this.expeditionArt=modules.expeditionArt.create(scene);
  this.sunlight(scene);
  this.flyer=enemy(scene,'manta');this.flyer.userData.armour.forEach(k=>k.visible=false);
  this.buoy=group(scene,3.54,terrain(3,30),30);this.buoy.scale.setScalar(.78);
  cyl(this.buoy,0xf94d47,0,.719,0,.814,1.32);cyl(this.buoy,cream,0,.79,0,.831,.486);
  orb(this.buoy,gold,0,1.769,0,.527);hoop(this.buoy,cream,0,1.444,0,.86,.117,true);pack(this.buoy);
  }else this.land={palms:[],opaque:[],roots:[]};
  this.actors=new Map();this.fx=[];this.center=new T.Vector3();this.yaw=0;this.pitch=0;this.angle=0;this.snap=true;
  this.people=[];this.enemies=new Map();this.resize();
  this.birds=Array.from({length:chapters?0:18},(_,j)=>{
   const bird=group(scene),w=[];
   for(let f of [-1,1]){
    const a=group(bird);line(a,0xfef5e2,[[0,0,0],[.44*f,.283,-.072],[.973*f,.153,-.256]],.069);w.push(a)
   }return {bird,w}
  });
  this.particles=Array.from({length:155},()=>{const p=rock(scene,bright(0xffffff),0,0,0,.087);p.visible=false;return p});
  this.fizz=0;this.timer=0;this.detail=1;
 }
 sunlight(node){
  if(this.renderer.software)return;
  node.traverse(obj=>{if(obj.isMesh&&obj.material?.isMeshLambertMaterial){obj.castShadow=true;obj.receiveShadow=true}})
 }
 qualityMode(q){
  this.quality=q;this.renderer.quality=q;this.detail=1;
  if(!this.renderer.software)this.renderer.shadowMap.enabled=q!==2;
  this.resize()
 }
 resize(){
  const view=this.renderer.domElement,w=view.clientWidth||innerWidth,h=view.clientHeight||innerHeight;
  this.camera.aspect=w/h;this.camera.fov=w<h?64:53;this.camera.updateProjectionMatrix();
  this.renderer.setPixelRatio(Math.min((window.devicePixelRatio||1)*(this.quality===1?1.32:1),2,Math.sqrt([window.navigator?.maxTouchPoints>0?2250000:3981312,8294400,1105920][this.quality]/(w*h)))*(this.detail||1));this.renderer.setSize(w,h,false);
 }
 // Reuse temporary objects for wakes, projectiles, and warning zones.
 thing(k,fn){let o=this.actors.get(k);if(!o){o=fn();this.actors.set(k,o)}o.visible=true;return o}
 scatter(x,y,z,c,n,s=1){
  for(let j=0;j<n;j++){
   const p=this.particles[(this.fizz++)%this.particles.length],a=Math.random()*TAU,r=(.36+Math.random())*s;
   p.visible=true;p.position.set(x,y,z);p.material=bright(j%4?c:0xffffed);
   p.userData={vx:r*cos(a)*2.1,vy:r*3.13+1.5,vz:r*sin(a)*2.1,t:.45+Math.random()*.24,r:.139*r}
  }
 }
 effect({type,x,z,extra}){
  if(type==='focus'){this.snap=true;this.yaw=0;this.pitch=0;return}
  const out={twin:[0x47f9ff,32,1.31],burst:[0xff6680,22,1.8],shell:[0xffe04a,18,1.3],pop:[0x74ffff,10,1],win:[0xffe641,55,2.5],
   danger:[0xff4933,25,2],land:[0xddffff,14,1],hit:[0xff2e5e,17,1.3],splash:[0xaaffff,7,1],bell:[0xffe053,15,2],dash:[0x75ffff,13,1.15],jump:[0xf2ffff,9,.86]};
  if(out[type])this.scatter(x,surface(x,z)+.79,z,...out[type]);
 }
 cameraStep(game,dt){
  const center=this.center;
  const shot=this.photo,p=shot&&shot.focus>=0?[game.party[shot.focus]]:game.party;let x=0,z=0;
  for(let o of p){x+=o.x;z+=o.z}
  x/=p.length;z/=p.length;
  const floors=p.map(o=>surface(o.x,o.z,o.y));
  const focus=new T.Vector3(x,Math.min(9,Math.max(...floors)*.58+Math.min(...floors)*.42),z);
  if(this.snap)center.copy(focus);
  center.lerp(focus,1-Math.exp(-dt*9));
  // Fit both heroes around the actual camera target, including the few
  // frames when the target is still travelling after a dash or reunion.
  const radius=Math.max(...p.map(o=>Math.max(distance(o,center),Math.abs(o.y-center.y)*.87)));
  const lift=Math.max(...p.map(o=>o.y-focus.y));
  if(lift>4)center.y+=(lift-4)*.36*(1-Math.exp(-dt*12));
  const breadth=this.frameRadius=this.snap?radius:max(radius,(this.frameRadius??radius)-dt*7);
  const fight=game.boss;
  const spread=clamp((breadth-2.25)/9,0,1);
  const widthFit=(breadth+2.25)/(Math.tan(this.camera.fov*PI/360)*this.camera.aspect*.8);
  const desired=clamp(max((game.campaign?14.1:9.9)+max(0,breadth-1)*1.79+(fight?5.56:0),p.length>1?widthFit:0),10.2,82);
  if(this.snap){this.dist=desired;this.snap=false}
  this.dist+=(desired-this.dist)*(1-Math.exp(-dt*(desired>this.dist?9:4)));
  if(p.length>1)this.dist=max(this.dist,radius*2.42,widthFit*.94);
  const dist=this.dist,cs=cos(this.yaw),sn=sin(this.yaw),elev=.48+this.pitch+(fight?.338:0)+(p.length-1)*.063;
  if(shot){
   const high=Math.max(...p.map(o=>o.y)),low=Math.min(...p.map(o=>o.y));
   const span=Math.max(.5*(high-low)+2.12,(Math.max(...p.map(o=>distance(o,{x,z})))+1.35)/this.camera.aspect);
   const length=clamp((span/Math.tan(this.camera.fov*PI/360)+1.55)/shot.zoom,2.77,85);
   const y=(high+low)*.5+1.79,alt=.206+this.pitch;
   this.dist=length;center.set(x,low,z);
   this.camera.position.set(x+sn*length,y+length*alt,z+cs*length);
   this.camera.lookAt(x,y,z)
  }else{
   this.camera.position.set(center.x+sn*dist,center.y+dist*elev,center.z+cs*dist);
   this.camera.lookAt(center.x,center.y+dist*((fight?.19:.241)-spread*.23),center.z)
  }
  this.camera.updateMatrixWorld();
  for(const entry of this.land.palms){
   const {o,u,v}=entry;
   const nearCamera=distance({x:u,z:v},this.camera.position)<5.4;
   const front=(u-x)*sn+(v-z)*cs,side=(u-x)*cs-(v-z)*sn;
   o.visible=!nearCamera&&!(front>1&&front<dist+1&&abs(side)<3.2&&center.y+front*elev<7.3);
  }
  if(!this.renderer.software&&this.renderer.shadowMap.enabled){
   const mx=Math.round(x*4)/4,mz=Math.round(z*4)/4;
   this.sun.position.set(mx-40,80,mz+40);this.sun.target.position.set(mx,0,mz)
  }
  for(const {o,b} of this.land.opaque){
   const along=(b[0]-x)*sn+(b[1]-z)*cs,across=(b[0]-x)*cs-(b[1]-z)*sn;
   const h=b[5]==='beacon'?18:b[4],w=b[2]/2;
   o.visible=!(along>0&&along<dist+w&&abs(across)<w+1.1&&h>center.y+max(.73,(along-w)*elev))
  }
 }
 pos(x,y,z){
  const v=new T.Vector3(x,y,z).project(this.camera);
  return {x:v.x,y:v.y,behind:v.z>1||v.z< -1}
 }
 playermodel(id,kind){
  const m=group(this.scene),o=hero(m,kind),boat=kind===2?sub(m):null;
  const s=shadow(this.scene,0,0,0,1.028,.813);
  const beacon=sprite(this.scene,'P'+(id+1),heroColors[id],3.24,56);
  const gear=group(m,.67,1.12,.33);this.sunlight(m);return {m,o,s,boat,beacon,gear}
 }
 playerStep(p,game,t,dt){
  const i=p.kind??p.id;
  const {m,o,s,boat,beacon,gear}=this.people[i]??(this.people[i]=this.playermodel(p.id,i)),d=o.userData;
  const arm=game.armory(p);
  if(gear.userData.weapon!==arm.weapon){
   gear.traverse(o=>{if(o.userData.own)o.geometry.dispose()});gear.clear();weaponModel(gear,arm.weapon);gear.userData.weapon=arm.weapon;this.sunlight(gear)
  }
  gear.rotation.x=p.arm>0?-.14:0;gear.scale.setScalar(.9+(p.charge||0)*.20);gear.visible=true;

  if(p.gliding||p.lift){
   const sail=this.thing('wing'+p.id,()=>{
    const r=group(this.scene);
    for(const s of [-1,1]){
     for(let j=0;j<5;j++){
      const pen=orb(r,j%2?0xffffef:p.id?0xc585ff:0x25e5df,s*(1.34+.1*j),0,j*.32-.6,1.3-j*.17,.127,.254);
      pen.rotation.z=s*.28;pen.rotation.y=s*.3
     }
     line(r,gold,[[.39*s,-1,.19],[.77*s,-.22,.16],[2.43*s,.36,-.18]],.044)
    }
    return pack(r)
   });
   sail.position.set(p.x,p.y+2.86,p.z);sail.rotation.y=p.angle;sail.rotation.z=sin(t*3)*.07
  }
  if(p.shellDash>0){
   const burst=this.thing('roll',()=>hoop(this.scene,bright(0xffcb38,.72),0,0,0,1.56,.078));
   burst.position.set(p.x,p.y+1.23,p.z);burst.rotation.y=t*11
  }
  if(p.guard>0){const dome=this.thing('hero-dome'+p.id,()=>orb(this.scene,bright(0x71eeff,.13),0,0,0,1.9,2,1.9));dome.position.set(p.x,p.y+1.1,p.z)}
  const floor=surface(p.x,p.z,p.y),sea=terrain(p.x,p.z)<.25&&floor<.26;
  const speed=Math.hypot(p.vx,p.vz),cycle=p.step*1.46,run=min(1,speed*.128);
  const y=p.y+.106+sin(t*3+i)*.068;
  m.position.set(p.x,y,p.z);m.rotation.y=p.angle;m.visible=true;
  if((game.immune>0&&game.immune<=1.45)||game.surge>0){
   const guard=this.thing('guard'+i,()=>hoop(this.scene,bright(0xc0fbff,.71),0,0,0,1.3,.037,true));
   guard.position.set(p.x,y+.75+sin(t*8)*.319,p.z)
  }
  const scale=p.dash>0?1.08:1;m.scale.set(.98,1,scale);
  if(boat){
   boat.visible=sea;boat.userData.prop.rotation.z=t*(3+speed);
   const cockpit=sea&&!p.gliding;
   o.position.y=cockpit?.18:0;o.scale.setScalar(cockpit?.864:1);
   boat.position.set(0,-.196,.06);boat.rotation.z=.072*sin(t*3);
   d.legs.forEach(v=>v.visible=!cockpit);d.tail.visible=!cockpit
  }
  expression(d,t,run,p.arm);
  if(this.photo){
   for(const eye of d.eyes)eye.scale.y=1;
   if(this.photo.face)m.rotation.y=this.yaw
  }
  if(d.pod){d.pod.visible=!sea;d.pod.rotation.z=.057*sin(t*4);d.pod.rotation.x=p.dash>0?-.159:0}
  if(d.tail){d.tail.rotation.y=(i===0?-.63:.59)*(1-run)+sin(t*4+cycle*.45)*(.127+run*.269);d.tail.rotation.x=.018+.127*sin(t*4+cycle*.33);if(d.fins)d.fins.rotation.x=.17+sin(t*7+cycle*.44)*.37}
  if(d.scarf)d.scarf.rotation.x=sin(t*6)*.19;
  d.arms.forEach((v,j)=>{v.rotation.x=-(p.arm>0?1.35:run*.53)+sin(cycle+j*PI)*.332*run;v.rotation.z=(j?1:-1)*(.58+.42*run)});
  d.legs.forEach((v,j)=>v.rotation.x=sin(cycle+j*PI)*.72*run);
  d.b.rotation.x=p.shellDash>0?t*16:i===0?(sea?.164+.545*run:.18*run):.121*run;
  d.b.position.y=i===0?(sea?-.064:.144):abs(sin(cycle))*.13*run;
  if(i===3)d.b.rotation.z=.125*sin(cycle)*run;
  if(i>0)d.b.rotation.y=run<.08&&p.angle===0?.193+.031*sin(t):0;
  if(i===0){d.b.position.z=-.38*run;d.b.rotation.y=run<.08&&p.angle===0?-.37:0}
  if(this.photo?.face)d.b.rotation.y=i?.186:-.217;
  // Keep the receiver in the character's hand through every gait, attack and pose.
  const hand=d.arms[1];hand.updateMatrix();d.b.updateMatrix();o.updateMatrix();
  gear.position.set(0,i===2?-.417:i===3?-.404:-.624,i===2?.265:i===3?.089:.314);
  gear.position.applyMatrix4(hand.matrix).applyMatrix4(d.b.matrix).applyMatrix4(o.matrix);
  gear.position.y+=i===2?.053:.161;gear.position.z+=.063;gear.visible=!(p.shellDash>0);
  if(boat&&sea)gear.position.set(.89,1.06,.77);
  s.position.set(p.x,floor+.054,p.z);
  s.visible=true;s.scale.set(1.49,1.31+run*.28,1);
  beacon.position.set(p.x,y+(i===0?4:i===1?3.9:3.47),p.z);beacon.visible=game.party.length>1&&!this.photo;
  if(sea&&run>.44&&p.ground&&this.wake&&dt>0){
   for(let j of [-1,1])this.scatter(p.x-1.11*sin(p.angle)+j*.687*cos(p.angle),.163,p.z-1.11*cos(p.angle)-j*.687*sin(p.angle),0xebffff,p.dash>0?3:1,.412);
  }
  if(sea&&p.ground){
   const r=this.thing('ripple'+i,()=>hoop(this.scene,bright(0xc0fbff,.71),0,0,0,1,.022,true));
   r.position.set(p.x,.047,p.z);r.scale.setScalar(1.056+.099*sin(t*4));r.scale.y*=1+run*.21
  }
 }
 enemyStep(e,game,t){
  if(!this.enemies.has(e.id)){
   const r=(e.voyageProp||e.campaignProp)?modules.expeditionArt.prop(this.scene):e.zone>=10?guardian(this.scene,e.kind):enemy(this.scene,e.kind),s=shadow(this.scene,0,0,0,.872*e.size);
   const bar=group(this.scene),bg=box(bar,bright(0x22234a),0,0,0,2.37,.238,.12),fg=box(bar,bright(0xff6473),0,0,.071,2.21,.153,.083);
   const ward=orb(this.scene,bright(0xe65afa,.25),0,0,0,4.87);
   this.sunlight(r);this.enemies.set(e.id,{r,s,bar,fg,ward})
  }
  const {r,s,bar,fg,ward}=this.enemies.get(e.id),floor=surface(e.x,e.z),visible=e.hp>0&&distance(e,game.lead)<81;
  r.visible=s.visible=visible;bar.visible=visible&&!this.photo&&!e.boss&&(e.active||e.hp<e.max);ward.visible=visible&&(e.kind==='titan'&&game.hasVines()||game.armoured(e));
  if(!visible)return;
  r.position.set(e.x,floor+(e.kind==='jelly'?.45:.06)+sin(e.t*3)*.116,e.z);
  r.scale.setScalar(e.size*(e.hit>0?.91:1));r.rotation.y=e.angle;r.rotation.z=sin(t*2.3)*.064+(e.hit>0?.132:0);
  if(e.zone>=10)animateGuardian(r,e,t);
  if(e.kind==='manta'){
   r.position.y+=1.48+sin(t*3)*.51;
   r.userData.wings.forEach((v,i)=>v.rotation.z=sin(t*3.47)*(i?.386:-.386));
   r.userData.armour.forEach((v,i)=>v.visible=i>=e.stage)
  }
  if(e.champion){
   const crown=this.thing('champ-crown'+e.id,()=>{const r=group(this.scene);for(let i=0;i<5;i++){const a=i*TAU/5;spike(r,gold,sin(a)*.5,0,cos(a)*.5,.18,.65)}return r});
   crown.position.set(e.x,floor+e.size*2.7,e.z);crown.rotation.y=t*.7;
  }
  if(e.frozen>0){const ice=this.thing('ice'+e.id,()=>hoop(this.scene,bright(0x94ecff),0,0,0,1,.1,true));ice.position.set(e.x,floor+.4,e.z);ice.scale.setScalar(e.size*1.3)}
  s.position.set(e.x,floor+.067,e.z);
  bar.quaternion.copy(this.camera.quaternion);bar.position.set(e.x,floor+e.size*(e.kind==='vine'?4.039:2.86),e.z);
  fg.scale.x=2.21*e.hp/e.max;fg.position.x=(fg.scale.x-2.21)/2;
  ward.position.set(e.x,floor+4,e.z);
 }

 render(game,dt,paused=false){
  if(game.campaign)return modules.chapterArt.render(this,game,dt,paused);
  if(this.chapterScene)modules.chapterArt.leave(this);
  const t=this.clock=(this.clock||0)+dt;
  this.timer+=dt;this.wake=this.timer>.049;if(this.wake)this.timer=0;
  this.cameraStep(game,dt);
  const scene=this.scene,p=this.story,s=game.s,q=s.progress;
  const proximity=(x,z)=>clamp((72-distance(game.lead,{x,z}))/38,0,1);
  const frost=proximity(-133,-97),heat=proximity(136,-72),storm=q[9]===3?0:proximity(67,129);
  this.env.uni.climate.value.set(frost,heat,storm);
  const night=game.won&&distance(game.lead,{x:0,z:30})<95?1:0;this.env.sky.position.copy(this.camera.position);this.env.uni.t.value=t;
  this.env.uni.festival.value=night;scene.fog.color.setHex(night?0xffb697:0x9fe5fc);
  if(!night)scene.fog.color.lerp(new T.Color(0xffcb93),heat).lerp(new T.Color(0x958cdc),storm);
  this.outer(game,t,this);this.prism(game,t);this.expeditionArt(game,t);
  const mood=this.env.uni.tint.value;
  this.hemi.color.setHex(0xf6f7ff).lerp(new T.Color(0x9c92ff),mood.w*.83);
  this.sun.color.setHex(0xffefd7).lerp(new T.Color(0xffc9ef),mood.x*.34).lerp(new T.Color(0xc3ceff),mood.w*.94);
  this.rim.color.setHex(0x95e3ff).lerp(new T.Color(0xffade7),mood.x*.72+mood.w*.99);
  this.flyer.visible=q[9]===3;
  if(this.flyer.visible){
   this.flyer.position.set(game.lead.x+27*sin(t*.17),10+2*sin(t*.57),game.lead.z+27*cos(t*.17));
   this.flyer.rotation.y=t*.17+PI/2;this.flyer.scale.setScalar(1.64);
   this.flyer.userData.wings.forEach((v,i)=>v.rotation.z=sin(t*2)*(i?.446:-.446))
  }
  // Keep the cloud ring on the horizon, even over high islands and updrafts.
  this.land.clouds.position.copy(this.camera.position);this.land.hills.position.copy(this.camera.position);
  this.land.clouds.rotation.y=this.renderer.software?0:t*.003;
  p.flower.visible=s.choice===2;p.lanterns.visible=game.won;p.lanterns.position.y=sin(t)*1.3;
  p.swell.visible=s.choice===1;p.swell.scale.setScalar(1+((t*.074)%1));
  this.land.roots.forEach((v,i)=>v.visible=q[i+1]<3);
  for(const a of this.actors.values())a.visible=false;
  this.people.forEach(b=>b.m.visible=b.s.visible=b.beacon.visible=false);
  game.party.forEach(h=>this.playerStep(h,game,t,paused?0:dt));
  this.birds.forEach(({bird,w},j)=>{
   const a=j*2.35+t*.138,r=33+(j*13)%64;
   bird.position.set(sin(a)*r,9+(j*5)%11+sin(t*.673+j),cos(a)*r);bird.rotation.y=a+PI/2;
   w.forEach((m,k)=>m.rotation.z=(k?1:-1)*sin(5*t+j)*.5)
  });
  const a=q[1]===3?-75:game.pup.x,b=q[1]===3?10:game.pup.z;
  p.pip.position.set(a,surface(a,b)+.16+.11*sin(t*3),b);
  const keeper=game.party[s.pipLeader||0]||game.lead;
  p.pip.rotation.y=q[1]===2?Math.atan2(keeper.x-a,keeper.z-b):.57*sin(t);
  p.mum.position.y=.2*sin(t*1.72)+.23;p.jail.visible=q[1]<2;p.bomb.visible=q[2]<3;p.puffer.visible=q[2]<3;
  p.puffer.position.y=3+.241*sin(t*2.8);
  p.naughty.visible=q[4]!==1;p.engine.visible=q[4]>=2;
  for(let m of [p.kai,p.roxy,p.humpty,p.naughty]){
   const d=distance(m.position,game.lead);m.userData.b.rotation.z=d>33?0:.074*sin(t*2.3);if(d<65)expression(m.userData,t);
   m.visible=d<64&&(m!==p.naughty||q[4]!==1)
  }
  p.kai.visible=false;
  if(s.partner===2)p.roxy.visible=false;if(s.partner===3)p.humpty.visible=false;
  p.vortex.rotation.y=-t*.73;
  const [a1,a2]=game.party;
  if(a2&&(game.calls||game.surge>0)){
   const link=this.thing('bond',()=>box(scene,bright(0x90ffff,.78),0,0,0,1,1,1));
   link.position.set((a1.x+a2.x)/2,1.17+(a1.y+a2.y)/2,(a1.z+a2.z)/2);
   link.scale.set(.115,.115,Math.hypot(distance(a1,a2),a1.y-a2.y));link.lookAt(a2.x,a2.y+1.17,a2.z);
   if(game.surge>0&&this.wake)for(const h of game.party)this.scatter(h.x,h.y+.64,h.z,0x37e9ff,3,.568)
  }
  p.bells.forEach(({litRing},i)=>litRing.visible=q[3]>=3-i);
  p.rings.forEach(({o,b},i)=>{
   const ix=game.race?.index||0;o.visible=i===ix||!!game.race&&i===ix+1;
   b.material.color.setHex(i===ix?0xffb733:0x51b2fe);o.position.y=1.36+sin(t*3)*.131
  });
  p.loot.forEach((o,i)=>{
   o.visible=!s.shells.includes(i);if(o.visible){o.rotation.y=t*1.866+i;o.position.y=surface(o.position.x,o.position.z)+1.326+.213*sin(t*3+i)}
  });
  for(const {r,s,bar,ward} of this.enemies.values())r.visible=s.visible=bar.visible=ward.visible=false;
  for(const e of game.enemies)if(e.hp>0&&distance(e,game.lead)<81)this.enemyStep(e,game,t);
  this.combatArt(game,t);
  game.bullets.forEach((b,j)=>{
   const m=this.thing('bullet'+j,()=>{
    const r=group(scene);orb(r,bright(0xffffff),0,0,0,.231);
    orb(r,bright(0x74e9ff,.59),0,0,0,.389);hoop(r,bright(0xffffff,.82),0,0,0,.38,.034);
    return r
   });
   m.position.set(b.x,b.y,b.z);m.scale.setScalar(b.evil?1.31:b.size||1);m.quaternion.copy(this.camera.quaternion);
   m.children[1].material=bright(b.color,.67);m.children[0].material=bright(b.evil?0xff3049:b.color);if(b.weapon==='rapid')m.scale.set(.55,.55,1.7);if(b.weapon==='homing')m.rotation.y=t*8;
   if(['petal','thorn','gale'].includes(b.weapon)){
    m.rotation.set(0,Math.atan2(b.dx,b.dz),b.weapon==='petal'?t*7:0);
    if(b.weapon==='thorn')m.scale.set(.6,.65,2.4);else m.scale.set(b.weapon==='petal'?1.54:3.85,.56,1.14)
   }
  });
  game.hazards.forEach((h,j)=>{
   const r=this.thing('fear'+j,()=>hoop(scene,bright(0xff244e),0,0,0,1,.028,true));
   const radial=h.kind==='ring';
   r.position.set(h.x,h.y??surface(h.x,h.z)+.336,h.z);r.scale.setScalar(radial?h.r*(1-h.life/h.max):h.r);
   if(!radial){
    const disk=this.thing('danger'+j,()=>mesh(scene,new T.CircleGeometry(1,32),bright(0xff2961,.411),0,0,0));disk.rotation.x=-PI/2;
    disk.position.set(h.x,r.position.y-.035,h.z);disk.scale.setScalar(h.r*(1-h.life/h.max))
   }
  });
  for(const f of this.particles){
   if(!f.visible)continue;
   const d=f.userData;d.t-=dt;d.vy-=12*dt;f.position.x+=d.vx*dt;f.position.y+=d.vy*dt;f.position.z+=d.vz*dt;
   f.scale.setScalar(d.r*min(1,d.t*4));if(d.t<0)f.visible=false
  }
  this.env.reflection(this.renderer,this.camera,this.quality===1);
  this.renderer.render(scene,this.camera)
 }
 combatArt(game,t){
  for(const [j,z] of game.zones.entries()){
   if(z.kind==='arc'){
    const r=this.thing('zone-arc'+j,()=>box(this.scene,bright(0xffed78),0,0,0,1,1,1));
    const dx=z.toX-z.x,dz=z.toZ-z.z;r.position.set((z.x+z.toX)/2,surface(z.x,z.z)+1.4,(z.z+z.toZ)/2);r.rotation.y=Math.atan2(dx,dz);r.scale.set(.12,.12,Math.hypot(dx,dz));continue
   }
   const color=z.color||({dome:0x5de9ed,freeze:0xa9dfff,roar:0xffbd63,ember:0xff8c35,wave:0x53e6ff,blast:0xcfa0ff})[z.kind];
   const r=this.thing('zone-'+z.kind+j,()=>{const g=group(this.scene);hoop(g,bright(color,.84),0,0,0,1,.045,true);orb(g,bright(color,.10),0,.1,0,1,.18,1);return g});
   r.position.set(z.x,surface(z.x,z.z)+.22,z.z);r.scale.setScalar(z.r*(z.kind==='blast'||z.kind==='roar'||z.kind==='wave'?1-z.life/z.max:1));r.rotation.y=t*.5;
   if(z.kind==='spiral'){for(let k=0;k<4;k++){const a=this.thing('flame-swirl'+j+'-'+k,()=>hoop(this.scene,bright(k%2?0xffca63:0xff7250,.7),0,0,0,1,.045,true));a.position.set(z.x+sin(t*3+k)*.4,r.position.y+k*.65,z.z+cos(t*3+k)*.4);a.scale.setScalar(z.r*(.25+k*.18));a.rotation.z=sin(t*4+k)*.15}}
   if(['freeze','dome','wave','storm','shatter'].includes(z.kind)){
    for(let i=0;i<8;i++){
     const a=t*1.72+i*PI/4;
     const n=this.thing('spin'+z.kind+j+'-'+i,()=>rock(this.scene,bright(color),0,0,0,.24,.47,.24));
     n.position.set(z.x+r.scale.x*cos(a),r.position.y+.45+sin(t*4+i)*.33,z.z+r.scale.x*sin(a));n.rotation.y=a*2;
    }
   }
  }
  if(game.campaign)return;
  for(const c of combat.champions){
   if(distance(c,game.lead)>74)continue;
   const d=game.s.drops.find(d=>d.id===c.id),enemy=game.enemies.find(e=>e.id===c.id&&e.hp>0);
   const pedestal=this.thing('champ-base'+c.id,()=>{
    const r=group(this.scene);cyl(r,0x244367,0,.14,0,2.1,.28);hoop(r,bright(combat.colors[c.weapon]),0,.3,0,2.0,.07,true);
    const title=sprite(r,c.name,'#ffe792',5.5,30);title.position.y=5;return r
   });pedestal.position.set(c.x,surface(c.x,c.z),c.z);
   if(!enemy&&d){
    for(let i=0;i<2;i++)if(!d.got[i]){
     const loot=this.thing('loot'+c.id+i,()=>{
      const r=group(this.scene);weaponModel(r,c.weapon).scale.setScalar(1.7);
      const tag=sprite(r,'P'+(i+1),i?'#ddbbff':'#8cffff',2.4,48);tag.position.y=1.6;return r
     });loot.position.set(c.x+(i?1.7:-1.7),surface(c.x,c.z)+1.3+sin(t*3)*.2,c.z);loot.rotation.y=t;
    }
   }
  }
 }

 reset(){
  for(const {r,s,bar,ward} of this.enemies.values())for(const o of [r,s,bar,ward]){
   this.scene.remove(o);o.traverse(v=>{if(v.userData.own)v.geometry.dispose()})
  }
  this.enemies.clear();this.snap=true;this.yaw=this.pitch=0
 }
}



return {World}})();
