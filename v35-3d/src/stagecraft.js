modules.stagecraft=(()=>{
'use strict';
const T=THREE,cache=new Map(),geos=new Map(),environments=new Map();
// Original generated atlases are shared by all ten chapters. World-space mapping
// keeps their grain at a fixed scale on merged geometry and uneven platforms.
const assets={surfaces:false,scenes:false},surfaceReady={value:0};
const surfaceAtlas=new T.TextureLoader().load('assets/crafted-surfaces.webp',()=>{assets.surfaces=true;surfaceReady.value=1});
const sceneAtlas=new T.TextureLoader().load('assets/crafted-scenes.webp',()=>{assets.scenes=true});
for(const t of [surfaceAtlas,sceneAtlas]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8}
const swatches={grass:[0,.5,.92,.19],leaf:[0,.5,.52,.25],stone:[.5,.5,.28,.18],paving:[.5,.5,.88,.18],sand:[0,0,.87,.17],alloy:[.5,0,.94,.13]};
const rnd=n=>{const f=Math.sin(n*127.1+31.7)*43758.5453;return f-Math.floor(f)};
function geometry(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key)}
// World-space PBR detail survives batching without seams or giant stretched UVs.
function material(color,kind='stone'){
 const key=color+':'+kind;if(cache.has(key))return cache.get(key);
 const shiny=['metal','glass','wet'].includes(kind);
 const m=new T.MeshStandardMaterial({color,roughness:kind==='alloy'?.52:kind==='metal'?.32:kind==='glass'?.13:kind==='wet'?.25:kind==='leaf'?.8:.88,metalness:kind==='alloy'?.24:kind==='metal'?.72:kind==='glass'?.3:0,
  emissive:kind==='glow'?color:0,emissiveIntensity:kind==='glow'?1.5:0});
 if(!['glow','glass','metal'].includes(kind)){
  m.onBeforeCompile=s=>{
   s.uniforms.craftAtlas={value:surfaceAtlas};s.uniforms.craftReady=surfaceReady;
   s.vertexShader='varying vec3 craftP;varying vec3 craftN;\n'+s.vertexShader;
   s.vertexShader=s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvec4 cp=vec4(transformed,1.);\nvec3 cn=normal;\n#ifdef USE_INSTANCING\ncp=instanceMatrix*cp;cn=mat3(instanceMatrix)*cn;\n#endif\ncraftP=(modelMatrix*cp).xyz;craftN=normalize(mat3(modelMatrix)*cn);');
   s.fragmentShader=`varying vec3 craftP;varying vec3 craftN;uniform sampler2D craftAtlas;uniform float craftReady;
vec3 craftSample(vec2 uv,vec2 cell){vec2 tile=1.-abs(fract(uv*.5)*2.-1.);return texture2D(craftAtlas,cell+vec2(.003)+tile*.494).rgb;}
vec3 craftSurface(vec3 p,vec2 cell){vec3 w=pow(abs(normalize(craftN)),vec3(4.));w/=max(.001,w.x+w.y+w.z);return craftSample(p.yz,cell)*w.x+craftSample(p.xz,cell)*w.y+craftSample(p.xy,cell)*w.z;}
float hashCraft(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noiseCraft(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hashCraft(i),hashCraft(i+vec3(1,0,0)),f.x),mix(hashCraft(i+vec3(0,1,0)),hashCraft(i+vec3(1,1,0)),f.x),f.y),mix(mix(hashCraft(i+vec3(0,0,1)),hashCraft(i+vec3(1,0,1)),f.x),mix(hashCraft(i+vec3(0,1,1)),hashCraft(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader;
   const k=kind;
   const pattern=k==='wood'?`float detail=noiseCraft(craftP*vec3(11.,.38,11.));float seam=pow(.5+.5*sin(craftP.y*.5+detail*11.),4.);diffuseColor.rgb*=.72+.35*detail;diffuseColor.rgb-=seam*.055;`:
    k==='grass'?`float detail=noiseCraft(craftP*2.7);diffuseColor.rgb=mix(diffuseColor.rgb*.61,diffuseColor.rgb*1.25,detail);`:
    k==='ground'?`vec2 uv=craftP.xz*.38;vec2 cell=abs(fract(uv)-.5);float grout=smoothstep(.467,.49,max(cell.x,cell.y));float detail=noiseCraft(craftP*4.);diffuseColor.rgb*=.82+.25*detail;diffuseColor.rgb*=1.-grout*.28;`:
    k==='sand'?`float detail=noiseCraft(craftP*22.);diffuseColor.rgb*=.86+.25*detail+.035*sin(craftP.z*5.+sin(craftP.x*1.7));`:
    `float detail=noiseCraft(craftP*2.4);float micro=noiseCraft(craftP*22.);diffuseColor.rgb*=.72+.33*detail+.1*micro;`;
   const tile=swatches[k],finish=tile?`vec3 painted=craftSurface(craftP*${tile[3]},vec2(${tile[0].toFixed(1)},${tile[1].toFixed(1)}));diffuseColor.rgb=mix(diffuseColor.rgb,painted*mix(vec3(1.),diffuseColor.rgb,.14),${tile[2]}*craftReady);`:'';
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+pattern+'\n'+finish);
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat relief=noiseCraft(craftP*12.);normal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.)*.26);');
  };m.customProgramCacheKey=()=>'illustrated-v1:'+kind;
 }
 cache.set(key,m);return m
}
function mesh(g,geo,mat,x,y,z,sx=1,sy=sx,sz=sx){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const box=(g,c,x,y,z,w,h,d,k='stone')=>mesh(g,geometry('box',()=>new T.BoxGeometry()),material(c,k),x,y,z,w,h,d);
const orb=(g,c,x,y,z,w,h=w,d=w,k='stone')=>mesh(g,geometry('sphere',()=>new T.SphereGeometry(1,20,12)),material(c,k),x,y,z,w,h,d);
const rock=(g,c,x,y,z,w,h=w,d=w,kind='stone')=>mesh(g,geometry('rock',()=>{
 const a=new T.IcosahedronGeometry(1,2),p=a.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.1*Math.sin(x*9+y*11+z*13);p.setXYZ(i,x*n,y*n,z*n)}a.computeVertexNormals();return a
}),material(c,kind),x,y,z,w,h,d);
const cyl=(g,c,x,y,z,r,h,k='metal')=>mesh(g,geometry('cylinder',()=>new T.CylinderGeometry(1,1,1,16)),material(c,k),x,y,z,r,h,r);
const tor=(g,c,x,y,z,r,k='metal')=>mesh(g,geometry('torus',()=>new T.TorusGeometry(1,.08,8,32)),material(c,k),x,y,z,r,r,r);
function beam(g,c,a,b,r=.1,kind='metal'){
 const va=new T.Vector3(...a),vb=new T.Vector3(...b),v=vb.clone().sub(va),m=cyl(g,c,...va.clone().add(vb).multiplyScalar(.5).toArray(),r,v.length(),kind);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
function group(g,x=0,y=0,z=0){const r=new T.Group();r.position.set(x,y,z);g.add(r);return r}
function tree(g,x,z,seed,scale=1){
 const r=group(g,x,0,z);r.scale.setScalar(scale);const bark=0x594638,leaf=[0x28573a,0x3c7040,0x587a3b];
 const trunk=cyl(r,bark,0,4,0,.65,8,'wood');trunk.rotation.z=.08*Math.sin(seed);
 for(let j=0;j<7;j++){const a=j*2.4+seed,tip=[Math.sin(a)*(2+j*.24),6.2+rnd(j+seed)*3,Math.cos(a)*(2+j*.24)];
  beam(r,bark,[0,3+j*.35,0],tip,.2,'wood');
  for(let n=0;n<6;n++){const q=a+n*2.3;rock(r,leaf[(n+j)%3],tip[0]+Math.sin(q)*1.1,tip[1]+rnd(n+seed),tip[2]+Math.cos(q)*1.2,1.7,1.1,1.6,'leaf')}
 }
 for(let j=0;j<5;j++){const a=j*1.256;beam(r,bark,[Math.sin(a)*2.1,-.3,Math.cos(a)*2.1],[0,2,0],.22,'wood')}
}
function ferns(g,x,y,z,seed,size=1){
 const r=group(g,x,y,z);r.scale.setScalar(size);
 for(let i=0;i<5;i++){const a=i*1.256+seed,dx=Math.sin(a),dz=Math.cos(a);
  beam(r,0x658047,[0,0,0],[dx*.7,.8,dz*.7],.025,'leaf');
  for(let j=1;j<=4;j++){const t=j/5;for(const side of [-1,1]){
   const leaf=mesh(r,geometry('leaf',()=>new T.SphereGeometry(1,8,4)),material(i%2?0x3d7142:0x507e43,'leaf'),dx*t*.7+dz*side*.17,.8*t,dz*t*.7-dx*side*.17,.24,.045,.09);leaf.rotation.y=a+side*.4;leaf.rotation.z=side*.2
  }}
 }
}
function arch(g,x,z,wide,height,c){
 for(const side of [-1,1]){box(g,c,x+side*wide/2,height/2,z,1.1,height,1.3);box(g,0xb19d78,x+side*wide/2,.45,z,1.5,.9,1.7);box(g,0xb19d78,x+side*wide/2,height-.3,z,1.4,.4,1.6)}
 const a=tor(g,c,x,height,z,wide/2);a.scale.y*=.4;box(g,c,x,height,z,wide,.55,1.2)
}
function lantern(g,x,y,z,c){
 cyl(g,0x354752,x,y/2,z,.085,y);box(g,0x354752,x,y,z,.7,.12,.7);
 box(g,c,x,y-.45,z,.38,.7,.38,'glow');box(g,0x354752,x,y-.85,z,.65,.1,.65)
}
function facade(g,x,z,h,theme,seed,p){
 const side=x>0?1:-1,r=group(g,x,-2,z),paint=theme==='city'?[0x71777d,0x8c8172,0x667d82][seed%3]:p.stone;
 box(r,paint,0,h/2,0,7,h,8,['lab','prison'].includes(theme)?'alloy':'paving');box(r,0xb7af9c,0,h+.25,0,7.6,.5,8.6);
 for(let y=2;y<h-1;y+=3){box(r,0x9e9a87,-side*3.53,y-.95,0,.18,.18,8.2);
  for(let j=-1;j<=1;j++){const xx=-side*3.57;box(r,0x263e48,xx,y,j*2.2,.18,1.85,1.4,'glass');box(r,seed%3?0xacc9d5:0xe6bb78,xx-side*.13,y,j*2.2,.045,1.55,1.1,'glass');box(r,0x514f47,xx-side*.17,y,j*2.2,.035,1.65,.065);box(r,0x514f47,xx-side*.17,y,j*2.2,.035,.065,1.2)}
 }
 if(theme==='city'){
  box(r,seed%2?0xa1644b:0x426f68,-side*4,3.8,0,2,.22,6);
  for(let j=0;j<8;j++)box(r,0xd3bb87,-side*4,3.93,-2.8+j*.8,1.9,.05,.35);
  for(let j of [-1,1]){box(r,0x4a534e,-side*3.8,1.3,j*2.3,.5,1.9,1.5);box(r,0x263e48,-side*3.6,2.4,j*2.3,.2,.3,1.6,'glass')}
  cyl(r,0x4a514f,1,h+.9,0,.75,1.8);box(r,0x454e56,-2,h+.6,2,1.8,1.2,2)
 }else if(theme==='lab'||theme==='prison'){
  for(let j=0;j<2;j++){const xx=-side*4,z0=-2+j*4;cyl(r,0x68828d,xx,3.5,z0,.23,7);tor(r,0xd6ac60,xx,2+j*2,z0,.43).rotation.y=Math.PI/2;box(r,p.accent,xx-side*.3,4,z0,.08,2.6,.07,'glow')}
 }
}
function sky(w,root,p,theme){
 const dark=['prison','cavern','library','crown'].includes(theme),uniforms={top:{value:new T.Color(dark?p.sky:0x548fb8)},horizon:{value:new T.Color(p.fog)},sunColor:{value:new T.Color(p.sun)},time:{value:0},night:{value:dark?1:0}};
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir;uniform vec3 top,horizon,sunColor;uniform float time,night;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
void main(){vec3 n=normalize(dir);float h=max(0.,n.y);vec3 c=mix(horizon,top,pow(h,.48));vec2 uv=n.xz/max(.08,h)*.6;float cloud=noise(uv*1.9+time*.004)*.6+noise(uv*4.1)*.27+noise(uv*8.2)*.13;float mask=smoothstep(.53,.73,cloud)*smoothstep(0.,.16,h)*(1.-night*.75);c=mix(c,sunColor*.88,mask*.73);float light=max(0.,dot(n,normalize(vec3(-.43,.57,-.62))));c+=sunColor*(pow(light,180.)*.8+pow(light,12.)*.15)*(1.-night*.6);if(n.y<0.)c=mix(horizon*.48,horizon,exp(n.y*4.));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 const m=new T.Mesh(geometry('sky',()=>new T.SphereGeometry(230,32,20)),material);m.frustumCulled=false;m.userData.disposable=true;root.add(m);
 if(!w.renderer.software){
  if(!environments.has(theme)){
   const c=document.createElement('canvas');c.width=512;c.height=256;const a=c.getContext('2d'),gr=a.createLinearGradient(0,0,0,256);gr.addColorStop(0,dark?'#6c83a5':'#acc5e2');gr.addColorStop(.48,'#d8dcdd');gr.addColorStop(.52,'#7c8079');gr.addColorStop(1,'#333b40');a.fillStyle=gr;a.fillRect(0,0,512,256);
   a.fillStyle='#fff7e2';a.fillRect(68,45,65,20);a.fillStyle='#c1eaf2';a.fillRect(330,50,100,35);
   const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;
   const gen=new T.PMREMGenerator(w.renderer),target=gen.fromEquirectangular(t);environments.set(theme,target);gen.dispose();t.dispose()
  }
  w.scene.environment=environments.get(theme).texture;
  w.scene.environmentIntensity=.38;
 }
 return {m,uniforms}
}
function edge(c,z,side){
 const r=c.floors.find(r=>Math.abs(r[0])<8&&Math.abs(z-r[1])<r[3]/2);return r?r[0]+side*(r[2]/2-.8):null
}
function landscape(root,theme,p,c){
 const chunks=[];
 // The surrounding scenery closes each stage into a finite place.
 for(let side of [-1,1])for(let i=0;i<10;i++){
  const z=16-i*11,sideRoom=side<0?z>-51&&z<8:z>-61&&z< -17,x=side*((sideRoom?33:21)+rnd(i+21)*5),seed=i+(side+1)*20,g=group(root);chunks.push(g);
  if(theme==='lab'||theme==='city'||theme==='prison')facade(g,x,z,theme==='prison'?11:8+rnd(i+3)*17,theme,i,p);
  else if(theme==='forest'||theme==='fortress'){
   rock(g,0x59644b,x,-4,z,10,7,9);tree(g,x,z,seed,.8+rnd(seed)*.55);
   if(theme==='fortress'&&i%2===0)arch(g,x,z,5,8,p.stone);
  }else if(theme==='library'){
   arch(g,x,z,5,10,0x65566f);
   for(let y=2;y<9;y+=1.8){box(g,0x79614b,x,y,z,5.6,.17,5);for(let n=0;n<9;n++)box(g,[0x697b7d,0x8b5254,0x9b8659][n%3],x-2+n*.5,y+.7,z+2.55,.36,1.1,.55)}
  }else if(theme==='reef'||theme==='cavern'){
   rock(g,theme==='reef'?0x928c72:0x435565,x,-1,z,6,6+rnd(seed)*9,6);
   for(let j=0;j<5;j++){const a=j*1.25,sx=x+Math.sin(a)*3,sz=z+Math.cos(a)*3;beam(g,p.accent,[sx,.5,sz],[sx+Math.sin(a),3+rnd(j)*3,sz+.5],.15,'stone');orb(g,p.accent,sx+Math.sin(a),3+rnd(j)*3,sz+.5,.4,.7,.5,'glass')}
  }else{
   rock(g,p.stone,x,-8,z,6,13,6);box(g,p.floor,x,2.3,z,9,1,8);arch(g,x,z,5,9,p.stone);
   if(theme==='crown'){const gem=mesh(g,geometry('crystal',()=>new T.OctahedronGeometry(1)),material(p.accent,'glass'),x,6,z,1.4,3,1.4);gem.rotation.z=.3}
  }
 }
 const g=root;
 if(theme==='lab'){
  // Layered laboratory walls, observation glass, overhead conduits and experiment vessels.
  for(let i=0;i<7;i++){const z=9-i*13;
   for(const side of [-1,1]){if(side<0&&z<1&&z>-52||side>0&&z<-23&&z>-62)continue;box(g,0x324d61,side*13.4,2.3,z,1,4.6,7);box(g,0x86b9c9,side*12.85,3.1,z,.08,1.8,5.3,'glass');box(g,0x9cbbbe,side*12.8,1.3,z,.12,.14,6);
    for(let n=-1;n<=1;n++){cyl(g,0x879a9b,side*14.1,3.6,z+n*1.8,.4,7.2);tor(g,0x6de5de,side*14.1,5.3,z+n*1.8,.48,'glow').rotation.x=Math.PI/2}
   }
  }
  const reactor=group(g,0,0,-94);cyl(reactor,0x4f7280,0,4,0,5,8);cyl(reactor,0x72dad6,0,7,0,3.8,9,'glass');for(let y of [2,6,10])tor(reactor,0x88ffe9,0,y,0,5.2,'glow').rotation.x=Math.PI/2;
 }else if(theme==='forest'||theme==='fortress'){
  for(let i=0;i<48;i++){const side=i%2?1:-1,z=13-rnd(i+800)*90,x=edge(c,z,side);if(x!==null)ferns(g,x,1.25,z,i,.7+rnd(i+90)*.5)}
  for(let i=0;i<7;i++){const side=i%2?1:-1;rock(g,0x6d735a,side*12.5,1,-7-i*11,1.6,1,2.5)}
  // A fallen trunk frames the destination without crossing the playable camera.
  beam(g,0x69513c,[-18,4,-86],[16,8,-88],1.5,'wood');
 }else if(theme==='city'){
  for(let i=0;i<7;i++)for(let side of [-1,1]){
   const z=8-i*13;lantern(g,side*11,5.5,z,0xffcf88);
   box(g,0x5c655c,side*11.5,1.6,z-3,1.5,1,2.4);ferns(g,side*11.5,2.1,z-3,i,.9);
   const bench=group(g,side*10.6,1.2,z-6);for(let j=0;j<4;j++)box(bench,0x8a6746,0,.6,-.6+j*.4,2.4,.15,.25,'wood');for(let j of [-1,1])box(bench,0x3e4c4e,j*.9,.3,0,.1,.6,1.5,'metal')
  }
  // Small parked vehicles carry the city story beyond repeated building blocks.
  for(let i=0;i<5;i++){const side=i%2?1:-1,r=group(g,side*15.3,1.2,-4-i*18);box(r,i%2?0xa96651:0x4d7e8d,0,.65,0,2,1.1,4.1,'metal');box(r,0x6c9aa8,0,1.5,-.4,1.7,.8,2,'glass');for(let x of [-1,1])for(let z of [-1.2,1.2])cyl(r,0x243440,x,.35,z,.4,.25).rotation.z=Math.PI/2;for(let x of [-.65,.65])box(r,0xffde9d,x,.8,2.1,.4,.25,.08,'glow')}
 }else if(theme==='prison'){
  for(let i=0;i<8;i++){const z=5-i*11;for(let side of [-1,1]){if(side<0&&z<1&&z>-52||side>0&&z<-23&&z>-62)continue;
   box(g,0x2d4857,side*12.8,3,z,.6,5.5,8);for(let j=0;j<7;j++)cyl(g,0x8c9693,side*12.2,3.4,z-3+j,.055,4.2);lantern(g,side*11.5,5.8,z,0xf4b969);
  }}
 }else if(theme==='library'){
  for(let i=0;i<7;i++)for(let side of [-1,1]){const z=8-i*14;arch(g,side*14,z,4,8,0x766781);lantern(g,side*10.8,4.5,z,0xd0aaf6)}
  const globe=orb(g,0x6da6b6,0,8,-92,5,5,5,'glass');for(let j=0;j<3;j++){const r=tor(g,0xb9a376,0,8,-92,6);r.rotation.y=j; r.rotation.z=.7*j}
 }else if(theme==='reef'||theme==='cavern'){
  for(let i=0;i<40;i++){const side=i%2?1:-1;const r=group(g,side*(11.7+rnd(i)*2),1.2,12-rnd(i+80)*90);for(let j=0;j<4;j++){const a=j*1.57;beam(r,i%3?0x54968b:0xbe9b8e,[0,0,0],[Math.sin(a)*.6,1+rnd(j+i)*1.4,Math.cos(a)*.6],.11,'leaf')}}
 }else{
  for(let i=0;i<9;i++)for(let side of [-1,1]){const z=11-i*12;box(g,0xb9ad91,side*12.3,1.5,z,.7,.7,5.2);cyl(g,0xbbaf8e,side*12.3,2.4,z,.15,1.7);orb(g,p.accent,side*12.3,3.3,z,.2,.2,.2,'glow')}
 }
 return chunks
}
function water(root,p,theme){
 if(!['reef','cavern','city'].includes(theme))return null;
 const material=new T.ShaderMaterial({uniforms:{time:{value:0},deep:{value:new T.Color(theme==='city'?0x347e8c:0x2592ac)},shallow:{value:new T.Color(theme==='city'?0x94c9cc:0x9de8e1)}},side:T.DoubleSide,vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 pos;uniform float time;uniform vec3 deep,shallow;void main(){float a=sin(pos.x*1.7+time*.7+cos(pos.y*1.2))*sin(pos.y*2.1-time*.5);float b=pow(max(0.,a),12.);float swell=.5+.5*sin(pos.x*.3+pos.y*.5+time);vec3 c=mix(deep,shallow,.10+.16*swell+b*.16);c+=vec3(.06,.08,.08)*b;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 const m=new T.Mesh(geometry('water',()=>new T.PlaneGeometry(130,160)),material);m.rotation.x=-Math.PI/2;m.position.set(0,-4,-35);m.userData.disposable=true;root.add(m);return m
}
function backdrop(root,p,theme){
 const cell=['forest','fortress'].includes(theme)?[0,.5]:['reef','cavern','sky'].includes(theme)?[.5,.5]:theme==='city'?[0,0]:[.5,0];
 const dark=['prison','cavern','library','crown'].includes(theme);
 const material=new T.ShaderMaterial({depthWrite:true,uniforms:{art:{value:sceneAtlas},cell:{value:new T.Vector2(...cell)},haze:{value:new T.Color(p.fog)},shade:{value:dark?.52:1}},vertexShader:'varying vec2 artUV;void main(){artUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 artUV;uniform sampler2D art;uniform vec2 cell;uniform vec3 haze;uniform float shade;
void main(){vec3 c=texture2D(art,cell+vec2(.001)+artUV*.498).rgb*shade;float edge=smoothstep(0.,.09,artUV.x)*smoothstep(0.,.09,1.-artUV.x)*smoothstep(0.,.08,artUV.y)*smoothstep(0.,.08,1.-artUV.y);c=mix(haze,mix(c,haze,.15),edge);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 // This matte sits beyond the bounded stage. All platforms, actors and props
 // remain real 3D geometry with their own depth, shadows and moving camera.
 const m=new T.Mesh(new T.PlaneGeometry(300,150),material);m.position.set(0,30,-133);m.userData.disposable=true;m.visible=assets.scenes;root.add(m);return m
}
function decorate(w,root,c,p){
 const chunks=landscape(root,c.data.theme,p,c);
 const atmosphere=sky(w,root,p,c.data.theme),liquid=water(root,p,c.data.theme),painting=backdrop(root,p,c.data.theme);
 // Repeated ground accents: actual blades rather than flat green rectangles.
 const natural=['forest','fortress','reef','cavern'].includes(c.data.theme);
 if(natural){
  const geo=geometry('blade',()=>new T.ConeGeometry(.045,.65,3)),m=new T.InstancedMesh(geo,material(c.data.theme==='reef'?0x519f8a:0x61834c,'leaf'),620),matrix=new T.Matrix4(),q=new T.Quaternion(),sc=new T.Vector3(),v=new T.Vector3();
  let count=0;for(let i=0;i<620;i++){const side=i%2?1:-1,z=12-rnd(i+100)*90,x=edge(c,z,side);if(x===null)continue;v.set(x-side*rnd(i+70)*.6,1.45,z);q.setFromEuler(new T.Euler(rnd(i)*.3,rnd(i+2)*6,rnd(i+3)*.4));sc.set(1,.55+rnd(i)*1.1,1);matrix.compose(v,q,sc);m.setMatrixAt(count++,matrix)}m.count=count;root.add(m);m.receiveShadow=true
 }
 const motes=new T.BufferGeometry(),coords=new Float32Array(240*3);
 for(let i=0;i<240;i++){coords[i*3]=(rnd(i)-.5)*34;coords[i*3+1]=1+rnd(i+240)*12;coords[i*3+2]=15-rnd(i+480)*105}
 motes.setAttribute('position',new T.BufferAttribute(coords,3));const dust=new T.Points(motes,new T.PointsMaterial({color:p.accent,size:.06,transparent:true,opacity:.5,depthWrite:false}));dust.userData.disposable=true;root.add(dust);
 return {atmosphere,liquid,painting,dust,chunks,occluders:[]}
}
const ray=new T.Ray(),hit=new T.Vector3(),target=new T.Vector3();
function animate(w,a,t,g){
 const f=a.craft;if(!f)return;f.atmosphere.m.position.copy(w.camera.position);f.atmosphere.uniforms.time.value=t;f.painting.visible=assets.scenes;
 for(const entry of f.occluders){
  entry.node.visible=true;
  for(const p of g.party){
   target.set(p.x,p.y+1.6,p.z);const length=w.camera.position.distanceTo(target);
   ray.set(w.camera.position,target.sub(w.camera.position).normalize());
   if(ray.intersectBox(entry.box,hit)&&hit.distanceTo(w.camera.position)<length-.5){entry.node.visible=false;break}
  }
 }
 if(f.liquid)f.liquid.material.uniforms.time.value=t;f.dust.position.y=Math.sin(t*.3)*.15;
}
return {material,decorate,animate,box,orb,tor,cyl,beam,group,assets};
})();
