(()=>{'use strict';
const modules={ocean:{names:{fish:'Fishman',roxy:'Roxy',humpty:'Humpty',kai:'Kai',gozilla:'Titan',sub:'Submarine'}}};
modules.physics=(()=>{
// The adventure and the bench share part ratings and a tiny, data-only rule
// interpreter. No player text runs as code. Sensors are read once per step.
const gravity=26, earth=9.81, moon=1.62, cockpit=36, displacement=55, rotor=43;
const solarRate=seals=>seals===7?10:5;
const wingRatio=(wings,speed,mass)=>Math.min(1.38,wings*.076*Math.max(0,speed)**2/mass);
const springSpeed=(count,mass)=>Math.min(22,Math.sqrt(2*9250*count/mass));
const sensors=[
 {name:'Speed',unit:'m/s',levels:[2,5,10,15,20,25,30],step:2},
 {name:'Battery',unit:'%',levels:[10,20,30,40,50,60,70,80,90],step:10},
 {name:'Height',unit:'m',levels:[1,3,5,8,10,12,15],step:1}
];
const actions=['Light','Boost','Lift'];
function validate(v){
 if(!v||!Number.isInteger(v.sensor)||!sensors[v.sensor]?.levels?.includes(v.limit)||
    !Number.isInteger(v.output)||!actions[v.output]||!['<','>'].includes(v.op))return null;
 return {sensor:v.sensor,op:v.op,limit:v.limit,output:v.output}
}
function check(rule,input){
 return rule.op==='<'?input<rule.limit:input>rule.limit
}
function processRule(rule,p,r,floor,gas){
 const level=[Math.hypot(p.vx,p.vz),100*r.power/r.a.capacity,Math.max(0,p.y-floor)][rule.sensor];
 // The controller sees the same integer reading as its display.
 const value=Math.round(level),signal=check(rule,value);
 const enabled=signal&&(rule.output===0||gas>.12);
 return {value,signal,lamp:signal&&rule.output===0,boost:enabled&&rule.output===1,lift:enabled&&rule.output===2}
}
const physics={gravity,earth,moon,cockpit,displacement,rotor,solarRate,wingRatio,springSpeed,sensors,actions,validate,check,processRule};

return {physics}})();
modules.engineering=(()=>{
const {physics}=modules.physics;
// A square is one metre. Rows run from bow to stern. Codes 1..9 are
// parts on original vehicles. Their tens digit is a clockwise quarter-turn.
// Additional modules use four consecutive codes each, starting at 40.
const parts=[
 null,
 ['Wheel',8,6,'Motorised tyre. More driven wheels give better grip on land.'],
 ['Float',4,4,'Supports 55 kg in water. Put one on each side for balance.'],
 ['Fan',7,4,'Pushes in the arrow direction. Turn it to steer the thrust.'],
 ['Rotor',10,4,'Lifts 43 kg. Hold Jump to fly, then release to land.'],
 ['Spring',5,2,'Jump from a surface. A lighter build bounces higher.'],
 ['Cell',6,3,'Adds power for flight, sustained boost and automatic fire.'],
 ['Magnet',6,1,'Draws in nearby shells and spare parts as you travel.'],
 ['Ram',11,2,'Hit an enemy with this plate at speed. Mass and speed increase damage.'],
 ['Turret',9,2,'Fires at enemies in the indicated direction. Uses power.'],
 ['Track',12,4,'Grips steep mountain trails. Fit two or more on the lower deck.'],
 ['Jet',9,2,'Water jet. Powerful thrust in the ocean, no thrust on land.'],
 ['Wing',4,4,'Lift grows with forward speed. A pair softens the descent.'],
 ['Solar',4,3,'Produces charge in daylight. Leave the space above it clear.'],
 ['Rocket',8,2,'Fast directional thrust. Needs power and works best in air.'],
 ['Gyro',5,1,'Reduces spin from uneven engines and steadies heavy roofs.']
];
const equipment=['Free swim','Jetboard','Reef sub','Paddle ring','Manta jets'];
const templates=[
 ['Rover',{6:1,7:8,8:1,11:6,13:7,16:1,17:3,18:1}],
 ['Skiff',{6:2,7:9,8:2,11:2,13:2,16:3,17:6,18:3}],
 ['Flyer',{5:48,9:48,6:4,7:7,8:4,11:3,13:3,16:4,17:6,18:4}],
 ['Amphibian',{6:1,7:7,8:1,11:2,13:2,16:1,17:3,18:1}],
 ['Jetpack',{7:6,11:4,13:4,17:3}],
 ['Wavejet',{6:2,7:7,8:2,11:2,13:2,16:44,17:6,18:44,41:52,43:52}],
 ['Climber',{6:40,7:8,8:40,11:5,13:5,16:40,17:6,18:40,41:3,42:60,43:3}],
 ['Skywing',{16:3,18:3,5:48,6:4,7:6,8:4,9:48,10:48,11:6,13:6,14:48,17:60,32:52,36:56,38:56,42:52}]
];
const pattern=n=>Array.from({length:n>=5?50:25},(_,j)=>templates[n]?.[1][j]||0);
const kind=n=>n>=40?10+Math.floor((n-40)/4):n%10;
const rotation=n=>n>=40?n%4:Math.floor(n/10);
const encode=(k,r=0)=>!k?0:k<10?k+10*(r&3):40+(k-10)*4+(r&3);
const rotatable=k=>[1,3,8,9,10,11,14].includes(k);
const padGrid=a=>a.length===25?a.concat(Array(25).fill(0)):a.slice();
const trimGrid=a=>a.slice(25).some(Boolean)?a.slice():a.slice(0,25);
function reflect(a){
 const b=a.slice();a.forEach((v,j)=>b[j+4-2*(j%5)]=encode(kind(v),-rotation(v)));return b
}
const coords=j=>[2-j%5,2-Math.floor((j%25)/5)];
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const {sin,cos,hypot,abs,min,max}=Math;
const thrust=[[0,1],[-1,0],[0,-1],[1,0]];
function linked(a){
 const seen=new Set([12]);
 for(const j of seen)for(const d of [5,-5,1,-1,25,-25]){
  const i=j+d;
  if(a[i]&&(abs(d)===25||Math.floor(i/25)===Math.floor(j/25)&&(abs(d)===5||Math.floor(i/5)===Math.floor(j/5))))seen.add(i)
 }
 return seen
}
function stats(grid){
 const count=Array(parts.length).fill(0),arms=[];
 let m=physics.cockpit,mx=0,mz=0,inertia=18,span=1,roof=0,solar=0,shaded=0,misplaced=0;
 grid.forEach((v,j)=>{
  if(!v)return;
  const k=kind(v),[x,z]=coords(j),kg=parts[k][1],[dx,dz]=thrust[rotation(v)];
  count[k]++;m+=kg;mx+=kg*x;mz+=kg*z;inertia+=kg*(x*x+z*z+.16);
  if(j>=25){roof+=kg;if([1,2,5,10,11].includes(k))misplaced++}
  if(k===13){if(j<25&&grid[j+25])shaded++;else solar++}
  arms.push({k,j,x,z,dx,dz,y:j>=25?1.32:0});span=max(span,abs(x),abs(z))
 });
 mx/=m;mz/=m;inertia-=m*(mx*mx+mz*mz);
 let jx=0,jz=0,jm=0,ex=0,ez=0,em=0,fx=0,fz=0,moment=0,wx=0,wz=0,wheelMoment=0,rx=0,rz=0,bx=0,bz=0;
 for(const p of arms){
  const {x,z,dx,dz,k}=p,X=x-mx,Z=z-mz;
  if(k===1||k===10){const c=k===10?1.17:1;wx+=dx*c;wz+=dz*c;wheelMoment+=(Z*dx-X*dz)*c}
  if(k===11){jx+=dx;jz+=dz;jm+=Z*dx-X*dz}
  if(k===14){ex+=dx;ez+=dz;em+=Z*dx-X*dz}
  if(k===3){fx+=dx;fz+=dz;moment+=Z*dx-X*dz}
  if(k===2){bx+=X;bz+=Z}
  if(k===4){rx+=X;rz+=Z}
 }
 const [,tyres,floats,fans,rotors,springs,cells,magnets,rams,guns,tracks,jets,wings,,rockets,gyros]=count;
 const wheels=tyres+tracks;
 return {grid,count,arms,roof,solar,shaded,misplaced,tracks,jets,wings,rockets,gyros,jx,jz,jm,ex,ez,em,m,mx,mz,inertia,span,fx,fz,moment,wx,wz,wheelMoment,rx,rz,bx,bz,wheels,floats,fans,rotors,springs,cells,magnets,rams,guns,
  climb:fans&&wings?(6+fans*5+wings*1.6+rotors*1.3)/(1+(m-7*fans)*.002):0,
  lift:physics.rotor*rotors,buoy:physics.displacement*floats,capacity:100+cells*65,
  pull:magnets?Math.min(16,6+3*magnets):0,connected:linked(grid).size===arms.length+1}
}
// Reusable vehicles and one-time salvage. Keys stay stable if more are added.
const scrap=[],depots=[],methods={},realms={inside:()=>false};
function stock(s){
 const a=parts.map(p=>p?.[2]||0);
 for(const id of s.found)a[scrap[id].k]++;
 for(let k=0;k<12;k++)if((s.caches>>k)&1)a[10+k%6]++;
 return a.map(v=>Math.max(25,v))
}
function validGrid(grid,store){
 if(!Array.isArray(grid)||![25,50].includes(grid.length)||grid[12]!==0||grid[37]!==undefined&&grid[37]!==0||
   !grid.every(v=>Number.isInteger(v)&&(v===0||v>0&&v<64&&kind(v)>0)))return false;
 const a=stats(grid);return !a.misplaced&&a.connected&&a.arms.length>0&&a.count.every((v,k)=>v<=store[k])
}
function clean(s){
 const found=[...new Set((Array.isArray(s?.found)?s.found:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<scrap.length))];
 const save={found,badges:(Number.isInteger(s?.badges)?s.badges:0)&15,slots:[],seals:(Number.isInteger(s?.seals)?s.seals:0)&7,caches:(Number.isInteger(s?.caches)?s.caches:0)&4095,course:[0,1,2].includes(s?.course)?s.course:0,mark:0},available=stock(save);
 save.mark=clamp(s?.mark|0,0,4);
 save.times=[0,1,2].map(n=>Number.isFinite(s?.times?.[n])?clamp(s.times[n],0,9999):0);
 save.built=(s?.built|0)&7;
 for(const id of [0,1,2,3]){
  const data=s?.slots?.[id],ok=validGrid(data?.grid,available),park=data?.park;
  const grid=ok?data.grid.slice():pattern([3,0,2,1][id]);
  const preset=Number.isInteger(data?.rental)&&templates[data.rental]?data.rental:null;
  const plans=Array.from({length:3},(_,n)=>validGrid(data?.plans?.[n],available)?data.plans[n].slice():null);
  save.slots.push({grid,plans,explored:(data?.explored|0)&255,rule:physics.validate(data?.rule),pack:ok&&data.pack===true,active:ok&&data.active===true,rental:preset,
   power:Number.isFinite(data?.power)?clamp(data.power,0,1800):1000,
   park:ok&&!data.active&&Array.isArray(park)&&park.length===3&&park.every(Number.isFinite)&&realms.inside(park[0],park[1])?park.slice():null})
 }
 return save
}
const trials=['Reach 20 m/s on land','Sail 35 m with floats','Climb 7 m with rotors','Ram a foe at 9 m/s'];
const tech={physics,rotation,encode,rotatable,padGrid,trimGrid,reflect,parts,templates,pattern,kind,coords,linked,stats,stock,validGrid,clean,methods,equipment,depots,scrap,trials};

return {tech}})();
modules.models=(()=>{
// Dimensional models based on the Fishman cast. All units in metres.
const T=THREE;
const {sin,cos,PI}=Math, TAU=2*PI;
let low=false;
function economy(value){low=value}
const mats=new Map(),geos=new Map(),baked=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function stylize(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
  'float rimLight = pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.4);',
  'outgoingLight += rimLight * (0.075+0.105*smoothstep(-.25,.84,normal.y)) * vec3(.79,.92,1.);',
  'float glint = max(0.,dot(normal,normalize(vec3(-.36,.62,.7))));',
  'outgoingLight += vec3(1.,.865,.656) * (.13 * pow(glint,32.) + .037 * pow(glint,9.));',
  'outgoingLight = mix(outgoingLight,outgoingLight/(1.0+.24*max(outgoingLight-.67,vec3(0.))),.57);',
  '#include <opaque_fragment>'
 ].join('\n'));
}
baked.onBeforeCompile=stylize;
function group(g,x=0,y=0,z=0){const r=new T.Group();g?.add(r);r.position.set(x,y,z);return r}
function material(c){if(c?.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
const geo=(id,fn)=>{if(!geos.has(id))geos.set(id,fn());return geos.get(id)};
function mesh(g,geometry,color,x,y,z,w=1,h=1,d=1){
 const obj=new T.Mesh(geometry,material(color));obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj);return obj
}
const orb=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo('s'+low,()=>new T.SphereGeometry(1,low?8:14,low?5:9)),c,x,y,z,w,h,d);
const ball=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo('b'+low,()=>new T.SphereGeometry(1,low?16:32,low?12:22)),c,x,y,z,w,h,d);
const rock=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo('r'+low,()=>low?new T.IcosahedronGeometry(1,0):new T.DodecahedronGeometry(1,0)),c,x,y,z,w,h,d);
const box=(g,c,x,y,z,w,h,d)=>mesh(g,geo('x',()=>new T.BoxGeometry()),c,x,y,z,w,h,d);
const cyl=(g,c,x,y,z,r,h,scale=1,n=14)=>mesh(g,geo('y'+scale+'-'+n+low,()=>new T.CylinderGeometry(scale,1,1,low?Math.min(n,9):n)),c,x,y,z,r,h,r);
const spike=(g,c,x,y,z,r,h)=>cyl(g,c,x,y,z,r,h,0,9);
const hoop=(g,c,x,y,z,r,t=.1,flat=false)=>{
 const o=mesh(g,geo('t'+t+low,()=>new T.TorusGeometry(1,t,low?5:7,low?24:32)),c,x,y,z,r,r,r);if(flat)o.rotation.x=-PI/2;return o
};
function line(g,c,path,width,n=7){
 const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
 return mesh(g,new T.TubeGeometry(curve,n,width,6,false),c,0,0,0)
}
// Merge static geometry using local transforms. One draw call per prop, limb or terrain sector.
function pack(g){
 const list=[];let nv=0,ni=0;
 g.updateWorldMatrix(true,true);const inv=g.matrixWorld.clone().invert();
 g.traverse(o=>{if(o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.transparent){
  list.push(o);const geo=o.geometry;nv+=geo.attributes.position.count;ni+=geo.index?.count||geo.attributes.position.count
 }});
 if(!nv)return g;
 const geom=new T.BufferGeometry(),ps=new Float32Array(nv*3),ns=new Float32Array(nv*3),cs=new Float32Array(nv*3),indices=nv>65534?new Uint32Array(ni):new Uint16Array(ni);
 let base=0,at=0;
 const v=new T.Vector3();
 for(const o of list){
  const m=inv.clone().multiply(o.matrixWorld),n=new T.Matrix3().getNormalMatrix(m),a=o.geometry.attributes,c=o.material.color,idx=o.geometry.index;
  for(let i=0;i<a.position.count;i++){
   const k=(i+base)*3;v.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(ps,k);
   v.fromBufferAttribute(a.normal,i).applyNormalMatrix(n).toArray(ns,k);
   if(a.color)v.fromBufferAttribute(a.color,i).toArray(cs,k);else c.toArray(cs,k)
  }
  for(let i=0;i<(idx?.count||a.position.count);i++)indices[at++]=base+(idx?idx.getX(i):i);
  base+=a.position.count;o.removeFromParent()
 }
 for(let [key,data] of [['position',ps],['normal',ns],['color',cs]])geom.setAttribute(key,new T.BufferAttribute(data,3));
 const prune=o=>{for(let i=o.children.length-1;i>=0;i--){const sub=o.children[i];if(sub.isGroup){prune(sub);if(!sub.children.length)o.remove(sub)}}};
 prune(g);
 geom.setIndex(new T.BufferAttribute(indices,1));const merged=mesh(g,geom,baked,0,0,0);merged.userData.own=true;return g
}
const cream=0xfff2d3,blue=0x143965,scarlet=0xff3838,gold=0xffb11e,skin=0xffb182;
function grid(g,m,n,fn,wrap=false,flip=false){
 const pos=[],rgb=[],idx=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=(wrap?m-1:m);i++){
  const [x,y,z,c]=fn(i/m,j/n);
  pos.push(x,y,z);rgb.push(c.r,c.g,c.b);
  if(j>0&&(wrap||i<m)){
   const size=wrap?m:m+1,a=(j-1)*size+i,b=(j-1)*size+(i+1)%size;
   if(flip)idx.push(a,a+size,b,b,a+size,b+size);
   else idx.push(a,b,a+size,b,b+size,a+size)
  }
 }
 const geo=new T.BufferGeometry();
 for(const [key,data] of [['position',pos],['color',rgb]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 return mesh(g,geo,0xffffff,0,0,0)
}
// The iris and reflections stay round behind the lids. A blink clips each
// layer against two moving edges, exposing the actual face underneath.
const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function movingEyes(g,depth,y,sep,w,h,iris,light,tilt,lids){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,u)=>new T.Color(a).lerp(new T.Color(b),u);
 for(const side of [-1,1]){
  const lid=group(g,sep*side,y,0);
  lids.push(lid);
  // Cache a small patch of the skin so changing the gaze needs no ray tests.
  const n=32,pitch=n+1,z=new Float32Array(pitch*pitch);
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)z[j*pitch+i]=depth(lid.position.x+w*(2*i/n-1),y+h*(3.3*j/n-1.65));
  function skin(x,v){
   const u=clamp((x+1)*n*.5,0,n-.0001),t=clamp((v+1.65)*n/3.3,0,n-.0001);
   const i=u|0,j=t|0,b=j*pitch+i,l=u-i,f=t-j;
   return (1-f)*(z[b]*(1-l)+z[b+1]*l)+f*(z[b+pitch]*(1-l)+z[b+pitch+1]*l)
  }
  const columns=[];
  let index=0;
  function layer(k,rows,shade,cx=0,cy=0,rx=1,ry=0){
   const segments=k==='shine'?12:24,step=segments+1;
   for(let i=0;i<=segments;i++){
    const u=sin((i/segments-.5)*PI);
    columns.push({k,rows,step,x:cx+rx*u,cy,dy:ry*Math.sqrt(Math.max(0,1-u*u)),offset:index+i})
   }
   index+=step*(rows+1);
   grid(lid,segments,rows,(u,v)=>[u,v,0,shade(v)])
  }
  layer('white',5,t=>mix(0xfff8ec,0x826984,.51*t**3+.14*(1-t)**4));
  layer('rim',6,t=>mix(0x36203a,0x15162b,t),0,.068,.656,.924);
  layer('iris',7,t=>mix(light,iris,clamp(.074+t*1.15,0,1)),0,.062,.589,.841);
  layer('pupil',6,t=>mix(0x291734,0x0d1026,t),0,.093,.422,.588);
  layer('shine',5,t=>mix(0xdffcff,0xffffff,t),-.211,.42,.14,.164);
  layer('shine',4,t=>mix(0xfff3d9,0xffffff,t),.232,-.358,.058,.07);
  layer('lower',1,t=>mix(0xab5840,0x6a3441,t));
  layer('upper',2,t=>mix(0x2d1b32,0x532734,t));
  pack(lid);
  const surface=lid.children[0],geo=surface.geometry,points=geo.attributes.position;
  surface.material=enamel;points.setUsage(T.DynamicDrawUsage);
  let prev=-1,oldX,oldY,oldCurve;
  const heightOrder={white:.006,rim:.01,iris:.013,pupil:.016,shine:.019,lower:.021,upper:.024};
  lid.userData.open=(amount,lookX=0,lookY=0,curve=0)=>{
   const a=clamp(amount,.035,1.115);
   if(a===prev&&lookX===oldX&&lookY===oldY&&curve===oldCurve)return;
   prev=a;oldX=lookX;oldY=lookY;oldCurve=curve;
   lid.scale.y=a;
   const closed=a<.1,dx=clamp(lookX-.086*side,-.27,.27),dy=clamp(lookY,-.185,.161);
   for(const c of columns){
    const moving=c.k==='rim'||c.k==='iris'||c.k==='pupil'||c.k==='shine';
    const x=clamp(c.x+(moving?dx:0),-1,1),span=Math.sqrt(Math.max(0,1-x*x));
    const arch=span*(1-.285*x*x),base=tilt*side*x;
    // The upper lid travels further. The cheeks lift the seam during a laugh.
    const seam=base+(-.239+curve*.85)*arch;
    const top=seam+(base+.984*arch-seam)*(closed?0:a);
    const bottom=seam+(base-.821*arch-seam)*(closed?0:a);
    let lo=bottom,hi=top;
    if(moving){
     lo=clamp(c.cy+dy-c.dy,bottom,top);hi=clamp(c.cy+dy+c.dy,bottom,top)
    }else if(c.k==='upper'){
     lo=top-(closed?.113:.034)*span;hi=top+(.122+.039*x*side)*span
    }else if(c.k==='lower'){
     hi=bottom;lo=bottom-(closed?0:.053)*span
    }
    for(let j=0;j<=c.rows;j++){
     const v=lo+(hi-lo)*j/c.rows;
     points.setXYZ(c.offset+j*c.step,x*w,h*v/a,skin(x,v)+heightOrder[c.k])
    }
   }
   points.needsUpdate=true
  };
  lid.userData.open(1);geo.computeVertexNormals();
  geo.computeBoundingSphere();geo.boundingSphere.radius+=.42
 }
}

// Fit the eyelids, pupils and highlights to a shared facial surface.
function fittedEyes(g,depth,y,sep,w,h,iris,light,tilt,lids=null){
 if(lids)return movingEyes(g,depth,y,sep,w,h,iris,light,tilt,lids);
 const lerp=(a,b,t)=>a+(b-a)*t;
 const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
 for(const s of [-1,1]){
  const lid=group(g,sep*s,y,0);if(lids)lids.push(lid);
  const arch=x=>Math.sqrt(Math.max(0,1-x*x))*(1-.3*x*x);
  const slant=x=>(tilt)*s*x;
  const upper=x=>slant(x)+(tilt>.2?.762:.937)*arch(x);
  const lower=x=>slant(x)-.85*arch(x);
  // A soft ivory sclera with a subtle shadow underneath the upper lid.
  const strip=(n,bottom,top,layer,shade,center=0,radius=1)=>{
   grid(lid,16,Math.min(3,n),(u,t)=>{
    const a=sin((u-.5)*PI),x=center+radius*a;
    return [w*x,h*lerp(bottom(x,a),top(x,a),t),layer,mix(...shade(t))]
   })
  };
  strip(6,lower,upper,0,t=>[0xfffcf6,0xb7afbe,t**4*.88+.251*(1-t)**3]);
  const oval=(cx,cy,rx,ry,z,shades,n=6)=>{
   const edge=u=>ry*Math.sqrt(Math.max(0,1-u*u));
   strip(n,(x,u)=>Math.min(upper(x),Math.max(lower(x),cy-edge(u))),(x,u)=>Math.min(upper(x),cy+edge(u)),z,shades,cx,rx)
  };
  const centre=-s*.112;
  oval(centre,.126,.683,.889,.0029,t=>[0x392239,0x16132b,t]);
  oval(centre,.116,.574,.784,.0058,t=>[light,iris,Math.min(1,t*1.55)]);
  oval(centre,.154,.417,.601,.0087,t=>[0x251931,0x0f1026,t]);
  oval(centre-.192,.45,.145,.149,.0116,t=>[0xf5ffff,0xffffff,t],4);
  oval(centre+.191,-.258,.057,.058,.0116,t=>[0xfff1de,0xffffff,t],3);
  // Taper the top line to the corners and keep the bottom outline light.
  strip(1,x=>lower(x)-.052*arch(x),lower,.0023,t=>[0x814340,0x4a2d37,t]);
  strip(2,x=>upper(x)-.025*arch(x),x=>upper(x)+(tilt>.2?.261+.098*x*s:.144+.049*x*s)*arch(x),.008,t=>[0x2e1728,0x492637,t]);
  pack(lid);
  const geo=lid.children[0].geometry,position=geo.attributes.position;
  for(let j=0;j<position.count;j++){
   const x=position.getX(j),v=position.getY(j);
   position.setZ(j,depth(lid.position.x+x,y+v)+.005+position.getZ(j))
  }
  geo.computeVertexNormals();
 }
}

// Shell, snout and brow volumes can overlap. Use whichever is closest to the viewer.
function envelope(...parts){
 return (x,y)=>{
  let z=0;
  for(const [cy,cz,w,h,d] of parts){
   const f=1-(x/w)**2-((y-cy)/h)**2;
   if(f>=0)z=Math.max(z,cz+d*Math.sqrt(f))
  }
  return z
 }
}
function eyes(g,y,gap,w,h,angry,...volumes){
 fittedEyes(g,envelope(...volumes),y,gap,w,h,0x74341a,0xffac49,angry?.253:.076)
}
function shark(g,s=1){
 const r=group(g);r.scale.setScalar(s);
 ball(r,0x3398de,0,.71,0,1,.95,1.53);ball(r,cream,0,.45,.28,.92,.676,1.315);
 eyes(r,1.025,.439,.183,.178,false,[.71,0,1,.95,1.53],[.45,.28,.92,.676,1.315]);
 orb(r,0x451b40,0,.52,1.54,.48,.225,.067);
 spike(r,0x2380c5,0,1.78,-.31,.45,.99).rotation.x=-.42;
 for(let i of [-1,1]){
  orb(r,0x2f99dc,i*1.13,.584,-.11,.61,.12,.35).rotation.z=i*.23;
  spike(r,cream,i*.206,.66,1.598,.088,.164).rotation.z=PI;
  orb(r,0x2479c3,0,.69+i*.33,-1.61,.24,.63,.24).rotation.x=-i*.73;
 }
 return pack(r)
}
function sub(g){
 const r=group(g);
 orb(r,gold,0,.695,0,1.09,.881,1.936);orb(r,0xffde46,0,.819,.066,1.08,.844,1.916);
 hoop(r,blue,0,1.496,-.09,.818,.136,true);hoop(r,0xffce33,0,1.531,-.09,.804,.073,true);
 line(r,0xd4e7e8,[[-.659,1.25,-.851],[-.823,2.054,-.739],[-.823,2.17,-.478]],.11);
 for(let i of [-1,1])for(let j of [-1,0,1]){
  hoop(r,blue,i*.993,.832,j*.75,.248,.251).rotation.y=PI/2;
  orb(r,0x26ceec,i*1.014,.832,j*.75,.093,.239,.239)
 }
 hoop(r,blue,0,.8,1.653,.513,.209);orb(r,0x34cdef,0,.805,1.708,.549,.521,.205);
 const prop=group(r,0,.69,-1.982);box(prop,0xff7225,0,0,0,1.68,.22,.12);box(prop,0xff7225,0,0,0,.22,1.68,.12);
 r.remove(prop);pack(r);r.add(pack(prop));r.userData.prop=prop;return r
}
function enemy(g,kind){
 const r=group(g);
 if(kind==='manta'){
  const base=group(r),wings=[],armour=[];
  ball(base,0x354397,0,1.455,0,1.52,.823,1.923);ball(base,0x6ae8ee,0,1.247,.354,1.411,.569,1.761);
  eyes(base,1.672,.55,.249,.229,false,[1.455,0,1.52,.823,1.923],[1.247,.354,1.411,.569,1.761]);
  line(base,0x444898,[[0,1.43,-1.2],[0,1.2,-2.86],[.785,.416,-3.589],[1.36,1.31,-4.477]],.092,16);
  rock(base,0x4efff7,1.364,1.213,-4.44,.32,.412,.303);
  for(const s of [-1,1]){
   line(base,0xa9ffff,[[s*1.14,1.304,1.12],[s*1.413,1.424,1.856],[s*1.123,2.1,2.065]],.147,10);
   const v=group(r,s*1.07,1.53,.1);wings.push(v);
   for(let j=0;j<7;j++){
    const a=group(v,s*.503*j,.084*Math.cos(j),-.311*j);
    orb(a,[0x4855b6,0x607bf2,0x6399f5,0x2dcede,0x577ddd,0x39e3fd,0x68fff9][j],0,0,0,.643-j*.047,.312-j*.031,1.326-j*.16);
    orb(a,0xc0feff,0,.322-j*.03,.41-j*.056,.099)
   }pack(v);
  }
  pack(base);
  for(let i=0;i<3;i++){
   const k=group(r,0,2.01,1.052-i*1.026);armour.push(k);
   rock(k,0x683793,0,0,0,1.528,.614,.709);
   rock(k,0xff448e,0,.536,0,.356,.568,.336);
   for(let s of [-1,1])spike(k,0xffb345,s*.725,.55,0,.196,1.324).rotation.z=-s*.474;
   pack(k)
  }
  r.userData={wings,armour};return r
 }else if(kind==='urchin'){
  ball(r,0x642e91,0,.967,0,.831,.812,.818);
  for(let j=0;j<12;j++){const v=group(r,0,.957,0);v.rotation.z=j*PI/6;spike(v,j%2?0xec589b:0xff9f64,0,1.039,0,.203,.735)}
  eyes(r,1.094,.314,.174,.159,true,[.967,0,.831,.812,.818]);
  for(let j of [-1,1])orb(r,0x642799,j*.468,.198,.39,.33,.23,.481)
 }else if(kind==='jelly'){
  ball(r,0xd552cf,0,1.137,0,.85,.814,.85);
  orb(r,0xff93e8,0,.905,0,.928,.288,.92);
  for(let i=0;i<7;i++){
   const a=i/7*TAU;
   orb(r,i%2?0xff93ee:0x8946c2,sin(a)*.518,.473,cos(a)*.518,.15,.456,.15).rotation.z=.266*cos(i);
   orb(r,0xffafd7,sin(a)*.44,1.808,cos(a)*.441,.104,.051,.103)
  }eyes(r,1.315,.307,.157,.144,true,[1.137,0,.85,.814,.85])
 }else if(kind==='crab'){
  ball(r,0xf55032,0,.682,0,.916,.598,.723);eyes(r,.918,.314,.18,.153,true,[.682,0,.916,.598,.723]);
  for(let i of [-1,1]){
   orb(r,0xff531e,i*.936,.831,.45,.385,.43,.392);
   spike(r,0xff9075,i*1.117,1.183,.519,.198,.421).rotation.z=-i*.43;
   for(let j=-1;j<2;j++)orb(r,0xe14b32,i*.806,.317,j*.452,.139,.41,.111).rotation.z=i*.832
  }
 }else if(kind==='bot'){
  ball(r,0x37436b,0,1.371,0,1.155,1.168,1.126);hoop(r,gold,0,1.374,0,1.126,.092,true);
  orb(r,0x122239,0,1.42,.854,1.02,.581,.433);
  for(let i of [-1,1]){
   orb(r,0xff2a40,i*.331,1.505,1.264,.233,.103,.069).rotation.z=i*.36;
   orb(r,blue,i*.65,.359,.018,.48,.382,.529);
   orb(r,0xff7834,i*1.265,.984,.002,.421,.484,.443);
   hoop(r,blue,i*1.265,.984,.387,.301,.348)
  }cyl(r,gold,0,2.493,0,.364,.26);orb(r,0xff2937,0,2.647,0,.304)
 }else if(kind==='vine'){
  for(let i=0;i<5;i++){const a=i/5*TAU;spike(r,0x974496,sin(a)*.5,1.13,cos(a)*.5,.316,2.65).rotation.z=-sin(a)*.38}
  rock(r,0xff275a,0,2.386,0,.843,1.23,.843);hoop(r,0xffd959,0,2.6,0,1,.063,true)
 }else{
  cyl(r,0x6a393a,0,1.489,0,1.222,2.966,.703,9);
  for(let j=0;j<9;j++){
   const a=j/9*TAU;rock(r,j%2?0x784132:0x884434,sin(a),.634,cos(a),.477,.85,.461);
   rock(r,j%2?0x3a6e51:0x499f48,sin(a)*.974,3.015,cos(a)*.844,.941,.67,.794);
   spike(r,0x562b77,sin(a)*1.17,3.9,cos(a)*1.17,.329,1.7)
  }hoop(r,0xfaa42a,0,3.797,0,1.28,.157,true);rock(r,0xff2856,0,3.907,1.367,.461,.667,.43);
  for(let i of [-1,1]){
   orb(r,0xff5338,i*.467,2.186,.94,.339,.112,.147).rotation.z=i*.353;
   orb(r,0x743c2e,i*1.574,1.537,.012,.633,1.186,.641).rotation.z=i*.395;
   rock(r,0x5b3035,i*1.93,.984,.31,.681)
  }
  rock(r,0xffad27,0,1.367,1.1,.312,.523,.281)
 }
 return pack(r)
}

return {grid,envelope,fittedEyes,economy,group,mesh,orb,ball,box,rock,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,blue,cream,scarlet,gold,sub,shark,enemy}})();
modules.raster=(()=>{
// CPU renderer for browsers without WebGL. It shares the complete scene,
// perspective camera, geometry, animations, and collision model with WebGL.
const T=THREE;
const {floor,ceil,min,max,sin,cos,abs,sqrt}=Math;
const gamma=new Float32Array(4096);
for(let i=0;i<4096;i++)gamma[i]=255*min(1,i<13?i/4095*12.92:1.055*(i/4095)**(1/2.4)-.055);
function encode(c){return gamma[(c<0?0:c>1?4095:c*4095)|0]}
function rgba(r,g,b){return 0xff000000|(b<<16)|(g<<8)|r}
const sine=Float32Array.from({length:4096},(_,i)=>sin(i*Math.PI/2048));
function wave(a){return sine[(a*651.8986469)&4095]}
const seaRamp=new Uint32Array(1024);
for(let i=0;i<1024;i++){
 let h=i/1023,shallows=max(0,(h-.44)/.56);
 seaRamp[i]=rgba(6+41*shallows,87+h*139,174+h*45)
}
class BayRasterizer{
 constructor(canvas){
  this.domElement=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
  this.normal=new T.Matrix3();this.transform=new T.Matrix4();this.view=new T.Matrix4();this.frustum=new T.Frustum();
  this.pos=new Float32Array(6*65540);this.staticShade=new WeakMap();this.software=true;
 }
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){
  const budget=this.rider?8294400:[606000,1580000,288000][this.quality||0];
  const k=min(sqrt(budget/(w*h)),max(.58,min(this.ratio,this.quality===1?1.32:1)));
  this.w=this.domElement.width=Math.max(2,Math.round(w*k/2)*2);this.h=this.domElement.height=Math.round(h*k);
  this.bytes=this.ctx.createImageData(this.w,this.h);this.pix=new Uint32Array(this.bytes.data.buffer);
  this.depth=new Float32Array(this.pix.length)
 }
 background(camera,env){
  const {w,h,pix,depth}=this,aspect=w/h,m=camera.matrixWorld.elements,field=env.shore.value.image.data;
  const region=this.region=env.realm?.value??-1;
  const time=env.t.value*.94,night=env.festival.value!==0||region===0,fy=camera.projectionMatrix.elements[5];
  const north=m[14]< -245,shoal=env.northShore?.value.image.data;
  const cameraY=m[13],{x:ice,y:fire,z:storm}=env.climate.value;
  const step=this.rider?(w%3?2:3):this.quality===1?1:2;
  for(let y=0;y<h;y++){
   if(y%step){pix.copyWithin(y*w,(y-1)*w,y*w);depth.copyWithin(y*w,(y-1)*w,y*w);continue}
   const sy=(1-2*(y+.5)/h)/fy,dy=sy*m[5]-m[9],d=-cameraY/dy,row=y*w;
   if(region===1){
    const l=max(0,min(1,.56+dy*.933));depth.fill(0,row,row+w);
    for(let x=0;x<w;x+=this.rider?step:1){
     const v=x/w+.143*dy+.103*m[8],beam=(.5+.5*sin(v*51+cos(v*19+.123*time)+.47*sin(v*98)))**3*(8+13*l);
     pix[row+x]=rgba(5+32*l+beam,52+144*l+beam*1.6,117+94*l+beam);if(this.rider)pix[row+x+1]=pix[row+x+step-1]=pix[row+x]
    }
    continue
   }
   if(d<0||d>(north?645:255)){
    const t=min(1,max(0,dy*3.43)),{x:a,y:b,z:c,w:e}=env.tint.value;
    const glow=max(0,1-t*1.52),bloom=a*.97,blue=b*.65,gold=c*.83;
    const mix=(base,petal,gale,brass,moon)=>base*(1-bloom-blue-gold-e)+petal*bloom+gale*blue+brass*gold+moon*e;
    const r=mix(night?249-136*t:156-131*t+fire*(69+39*t)+ice*38-storm*21*(1-t),255-107*t,128-68*t,255-99*t,98-79*t)+glow*24;
    const g=mix(night?162-78*t:233-91*t-fire*54-storm*83,178-43*t,239-48*t,163-57*t,68-49*t)+glow*11;
    const b0=mix(night?152+44*t:255-7*t-fire*74-storm*46,173+82*t,255,108+87*t,162-68*t);
    const heading=Math.atan2(-m[8],-m[10]),pot=env.aurora.value;
    for(let x=0;x<w;x+=step){
     const sx=(x*2/w-1)*aspect/fy,angle=heading-sx,bright=(.68*m[0]+m[2]);
     const dif=sx+bright,yy=dy-.163;
     const sun=max(0,1-dif*dif*3-yy*yy*17)*max(0,m[10])*(1-e);
     let rays=7*wave(angle*10+dy*62+wave(angle*17+time*.19)*2)+.18*wave(angle*200+dy*215);
     rays+=sun*sun*88+max(0,sun-.965)*4200;
     let light=0;
     if(e>.01||pot>.01){
      const band=.169+.079*wave(4*angle+time*.41)+.034*wave(angle*10-time*.27);
      const sh=max(0,1-abs(dy-band)*7.4);
      light=sh*sh*(e+.38*pot)*(.73+.184*wave(angle*91+wave(angle*22))+.086*wave(angle*37));
      if(((Math.imul(x+599,y+1037)*43991) & 8191)<5)rays+=107
     }
     pix[row+x+step-1]=pix[row+x]=rgba(min(255,r+rays+light*(76+61*wave(angle*7))),min(255,g+.78*rays+light*143),min(255,b0+rays*.34+light*87));if(this.rider)pix[row+x+1]=pix[row+x]
    }
    depth.fill(0,row,row+w);continue
   }
   depth.fill(1/d,row,row+w);
   const dx=d*2*aspect/fy*m[0]/w,dz=d*2*aspect/fy*m[2]/w;
   let px=m[12]+d*(sy*m[4]-m[8])-dx*w*.5,pz=m[14]+d*(sy*m[6]-m[10])-dz*w*.5;
   const fog=min(1,max(0,(d-63)/(north?495:145))),fade=1-fog;
   const waveA=sin(y*.074+time)*.8,dyBand=sin(y*.19-time*.6);
   for(let x=0;x<w;x+=2,px+=dx*2,pz+=dz*2){
    const ix=(px*2+640)|0,iz=(pz*2+640)|0,f=pz< -300&&shoal&&abs(px)<=384&&pz>=-1544?shoal[(floor(-pz-299.5)*769)+floor(px+384.5)]:(ix<1280&&ix>=0&&iz>=0&&iz<1280)?field[(iz*1280)+ix]:0;
    const u=wave(pz*.45+px*.26+time),drift=wave(px*.67-pz*.33+u+time*.74),v=wave(px*1.52+pz*3.57+u*3.36+time*1.83+drift*2.166);
    const c=seaRamp[min(1023,((f*3)+286+u*104+waveA*47+v*39+drift*96)|0)];
    let spark=dyBand*3+v*5+max(0,wave(px*.68+time+pz*.48)+v-1.75)*180;
    if(v>.925&&d<55){
     const t=sin(pz*8+px*.6-time*2.7+waveA*.53);
     if(t>.84)spark+=(v-.925)*1880
    }
    if(f>121&&d<38){
     const foam=f+v*4+u*2+drift*4;
     if(foam>249)spark+=148;else if(foam>213&&wave(.5*foam+time*2.6)>.82)spark+=59;
     if(abs(drift-v)<.057)spark+=23
    }
    const l=max(0,1-4*(x/w-.5+.28*m[0]+.37*m[2])**2)*max(0,m[10]);
    spark+=max(0,(l-.62)*2.65)*max(0,(v+u*.36+drift*.36-.84)*1.58)*132;
    const R=(c&255)*fade+177*fog+spark+ice*32+fire*50+storm*29,G=((c>>8)&255)*fade+230*fog+spark-fire*24-storm*68,B=((c>>16)&255)*fade+250*fog+spark-fire*20-storm*27;
    const tint=env.tint.value;pix[row+x+1]=pix[row+x]=tint.w>.33?rgba(min(255,28+.63*R),min(255,.5*G),min(255,.91*B+22)):night?rgba(min(255,47+.74*R),min(255,.64*G),min(255,.95*B+15)):rgba(max(0,min(255,R)),min(255,G),min(255,B))
   }
  }
 }
 render(scene,camera){
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  const vp=this.view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  this.frustum.setFromProjectionMatrix(vp);
  const opaque=[],transparent=[],labels=[];let env;
  scene.traverseVisible(o=>{
   if(o.isSprite){labels.push(o);return}
   if(!o.isMesh)return;
   if(o.material.isShaderMaterial){env=o.material.uniforms;return}
   if(!this.frustum.intersectsObject(o))return;
   (o.material.transparent?transparent:opaque).push(o)
  });
  if(scene.userData.vault&&scene.userData.parkSky){
   const {x,y,w,h,W,H,pixels,wet}=scene.userData.parkSky;
   this.night=0;this.tint={x:0,w:0};this.region=-1;this.depth.fill(0);
   if(!this.skyX||this.skyX.length!==this.w)this.skyX=new Uint16Array(this.w);
   const skyX=this.skyX;
   for(let j=0;j<this.w;j++)skyX[j]=(x+w*j/this.w)%W;
   let lastRow=-1;
   for(let i=0;i<this.h;i++){
    const row=(y+h*i/this.h|0)*W,start=i*this.w;
    if(row===lastRow)this.pix.copyWithin(start,start-this.w,start);
    else for(let j=0;j<this.w;j++)this.pix[start+j]=pixels[row+skyX[j]];
    lastRow=row
   }
  }else if(scene.userData.vault){
   this.night=0;this.tint={x:0,w:0};this.region=-1;this.depth.fill(0);
   const c=scene.background;
   for(let j=0;j<this.h;j++){
    const scale=1-.80*(j/this.h)**2;
    this.pix.fill(rgba(encode(c.r)*scale,encode(c.g)*scale,encode(c.b)*scale),(j*this.w),(j+1)*this.w)
   }
  }else{
   this.background(camera,env);
   this.night=env.festival.value;
   this.tint=env.tint.value
  }
  const c=scene.fog.color;
  this.horizon=scene.fog.far;
  this.haze=[encode(c.r),encode(c.g),encode(c.b)];
  for(const o of opaque)this.draw(o);
  for(const o of transparent)this.draw(o);
  this.ctx.putImageData(this.bytes,0,0);
  for(const o of labels){
   const p=new T.Vector3().setFromMatrixPosition(o.matrixWorld),v=p.clone().project(camera);
   if(v.z<0||v.z>1||abs(v.x)>1.2||abs(v.y)>1.2||p.distanceTo(camera.position)>48)continue;
   const w=o.scale.x*this.h*.5*camera.projectionMatrix.elements[5]/p.distanceTo(camera.position),h=w/2.56;
   this.ctx.drawImage(o.material.map.image,(v.x+1)*this.w/2-w/2,(1-v.y)*this.h/2-h/2,w,h)
  }
 }
 draw(o){
  const m=this.transform.multiplyMatrices(this.view,o.matrixWorld).elements,w=this.w,h=this.h,hw=w/2,hh=h/2;
  const {attributes:a,index}=o.geometry,src=a.position.array,norm=a.normal?.array,col=a.color?.array,mat=o.material;
  const count=src.length/3,idx=index?.array,alpha=mat.opacity,raw=mat.isMeshBasicMaterial;
  const world=o.matrixWorld.elements;
  if(count*6>this.pos.length)this.pos=new Float32Array(count*6);
  const v=this.pos;
  const r=mat.color.r,g=mat.color.g,b=mat.color.b;
  const hold=count>1460&&(!raw||this.rider&&!!col),soft=mat.userData.soft,hero=o.userData.hero;
  let cached=hold?this.staticShade.get(o):null;
  const fresh=!cached||cached.angle!==world[0]||cached.roll!==world[2]||cached.up!==world[5];
  if(hold&&fresh){
   cached={angle:world[0],roll:world[2],up:world[5],color:cached?.color||new Uint8Array(src.length)};this.staticShade.set(o,cached)
  }
  const shade=cached?.color;
  const [fr,fg,fb]=this.haze;
  const moon=this.tint.w,rose=this.tint.x;
  const nm=this.normal.getNormalMatrix(o.matrixWorld).elements;
  for(let i=0,k=0;i<src.length;i+=3,k+=6){
   const x=src[i],y=src[i+1],z=src[i+2];
   const d=m[3]*x+m[7]*y+m[11]*z+m[15];
   if(d<.15){v[k+2]=-1;if(!hold||!fresh)continue}
   const rd=1/d;
   v[k]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*rd)*hw;
   v[k+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*rd)*hh;
   v[k+2]=d>.15?rd:-1;
   let red,green,cyan;
   if(fresh){
    let glow=0,cr=1,cg=1,cb=1;
    if(!raw&&norm){
     const xx=norm[i],yy=norm[i+1],zz=norm[i+2];
     let nx=nm[0]*xx+nm[3]*yy+nm[6]*zz,ny=nm[1]*xx+nm[4]*yy+nm[7]*zz,nz=nm[2]*xx+nm[5]*yy+nm[8]*zz;
     const inv=1/sqrt(nx*nx+ny*ny+nz*nz+.000001);nx*=inv;ny*=inv;nz*=inv;
     const day=max(0,-.538*nx+.733*ny+.414*nz),rim=max(0,.182*nx+.372*ny-.908*nz);
     cr=.365+.16*ny+.795*day+.125*rim;cg=.391+.142*ny+.716*day+.269*rim;cb=.544+.054*ny+.55*day+.407*rim;
     if(o.userData.softFace){cr=.51+.52*cr;cg=.41+.59*cg;cb=.34+.62*cb}
     else if(hero){
      const gl=max(0,-.39*nx+.57*ny+.718*nz),gleam=gl*gl*gl*gl,high=gleam*gleam*gleam*gleam;
      glow=.033*gleam+.21*high*high+.098*rim*rim*rim;
      cr+=.077;cg+=.057;cb+=.034
     }
    }
    red=encode(cr*(col?col[i]:r)+glow);green=encode(cg*(col?col[i+1]:g)+glow*.91);cyan=encode(cb*(col?col[i+2]:b)+glow*.86);
    if(hold){shade[i]=red;shade[i+1]=green;shade[i+2]=cyan}
   }else{red=shade[i];green=shade[i+1];cyan=shade[i+2]}
   const haze=this.region===1?max(0,(d-9)/(this.rider?245:71)):this.region>=0?max(0,(d-16)/114):this.horizon>220?max(0,(d-41)/this.horizon):max(0,(d-31)/174),fog=.879*min(1,haze*(1.71-.71*min(1,haze)));
   if(!raw){
    const dusk=hero?.32*moon:moon;
    red=min(255,red*(1-.17*dusk+.03*rose));green*=1-.18*dusk-.055*rose;cyan=cyan+(255-cyan)*dusk*.124
   }
   if(soft){v[k+3]=x;v[k+4]=y;continue}
   v[k+3]=red+(fr-red)*fog;v[k+4]=green+(fg-green)*fog;v[k+5]=cyan+(fb-cyan)*fog
  }
  const zbuffer=this.depth,pix=this.pix,inv=1-alpha;
  const total=idx?idx.length:count;
  for(let i=0;i<total;i+=3){
   const A=(idx?idx[i]:i)*6,B=(idx?idx[i+1]:i+1)*6,C=(idx?idx[i+2]:i+2)*6;
   const az=v[A+2],bz=v[B+2],cz=v[C+2];
   if(az<0||bz<0||cz<0)continue;
   const ax=v[A],ay=v[A+1],bx=v[B],by=v[B+1],cx=v[C],cy=v[C+1];
   const x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)));
   if(x1<x0)continue;
   const y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)));
   if(y1<y0)continue;
   const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
   if(abs(area)<.058)continue;
   const ux=(cy-ay)/area,uy=(ax-cx)/area,vx=(ay-by)/area,vy=(bx-ax)/area;
   const ar=v[A+3],ag=v[A+4],ab=v[A+5];
   const dr=v[B+3]-ar,dg=v[B+4]-ag,db=v[B+5]-ab;
   const er=v[C+3]-ar,eg=v[C+4]-ag,eb=v[C+5]-ab;
   for(let y=y0;y<=y1;y++){
    let u=(x0-ax)*ux+(y-ay)*uy,f=(x0-ax)*vx+(y-ay)*vy,k=y*w+x0;
    for(let x=x0;x<=x1;x++,k++,u+=ux,f+=vx){
     if(u<-.00001||f<-.00001||u+f>1.00001)continue;
     const d=az+(bz-az)*u+(cz-az)*f;
     if(d<zbuffer[k])continue;
     const rr=ar+dr*u+er*f,gg=ag+dg*u+eg*f,bb=ab+db*u+eb*f;
     if(soft){
      const fall=max(0,1-rr*rr-gg*gg),a=fall*fall*alpha,dst=pix[k];
      pix[k]=rgba(24*a+(dst&255)*(1-a),23*a+((dst>>8)&255)*(1-a),67*a+((dst>>16)&255)*(1-a))
     }else if(alpha===1){zbuffer[k]=d;pix[k]=rgba(rr,gg,bb)}
     else{const dst=pix[k];pix[k]=rgba(rr*alpha+(dst&255)*inv,gg*alpha+((dst>>8)&255)*inv,bb*alpha+((dst>>16)&255)*inv)}
    }
   }
  }
 }
}

return {BayRasterizer}})();
modules.machines=(()=>{
const {tech}=modules.engineering;
const {group,orb,ball,box,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,cream}=modules.models;
const {BayRasterizer}=modules.raster;
// Interchangeable parts are instanced from one set of models. Separate pivots
// keep the hubs, paddle wheels, impellers and suspension live.
const T=THREE;
const ink=0x112644,steel=0x395678,rim=0x86bdd8,white=0xf5fbfe,ice=0x76ffff,teal=0x00b8bc,gold=0xffac20,red=0xff4829,black=0x0d1832,lemon=0xffe252;
const axis=(o,k='z')=>{o.rotation[k]=PI*.5;return o};
const cap=(g,c,x,y,z,r,h)=>axis(cyl(g,c,x,y,z,r,h),'x');
const bolt=(g,x,y,z)=>cyl(g,ice,x,y,z,.045,.04,1,6);
function fan(r,y,z,vertical=false){
 const t=group(r,0,y,z);if(vertical)t.rotation.x=-PI/2;
 const g=group(t),prop=group(t);
 hoop(g,ink,0,0,0,.409,.205);hoop(g,gold,0,0,.076,.403,.073);
 hoop(g,ice,0,0,-.071,.41,.054);
 cap(g,steel,0,0,-.055,.377,.055);cap(g,black,0,0,-.013,.349,.04);
 for(let i=0;i<5;i++){
  const h=group(prop);h.rotation.z=i*TAU/5;
  orb(h,i%2?white:ice,.045,.207,.042,.084,.144,.038).rotation.z=-.42
 }
 cap(prop,ink,0,0,.078,.131,.1);orb(prop,gold,0,0,.168,.104,.104,.069);
 pack(g);pack(prop);prop.userData.motion=vertical?'rotor':'fan';
 return t
}
const cache=[];
function unit(k){
 if(cache[k])return cache[k].clone();
 const r=group(),g=group(r);
 const seat=k===0;
 if(k!==1&&k!==10){
  box(g,ink,0,.417,0,.849,.242,.844);
  box(g,steel,0,.566,0,.84,.114,.83);
  for(const s of [-1,1]){
   box(g,seat?gold:rim,s*.424,.48,0,.04,.091,.614);
   box(g,ice,s*.31,.437,.429,.169,.054,.047)
  }
 }
 if(seat){
  // Diving bell console and a low, curved safety rail.
  cyl(g,teal,0,.665,0,.65,.195,1,12);hoop(g,lemon,0,.77,0,.605,.085,true);
  box(g,ink,0,.903,.507,.98,.438,.28);
  box(g,teal,0,.997,.652,.86,.206,.093);
  for(let i=-1;i<=1;i++)box(g,ice,i*.21,1,.706,.103,.08,.037);
  for(const s of [-1,1]){
   orb(g,gold,s*.494,.875,.518,.147,.225,.151);
   line(g,steel,[[s*.55,.57,-.428],[s*.55,1.065,-.377],[s*.55,1.114,.236],[s*.55,.587,.42]],.058);
   orb(g,white,s*.497,.953,.642,.084,.106,.066)
  }
 }else if(k===1){
  box(g,steel,0,.486,0,1.04,.23,.39);
  const a=group(r,0,.5,0);
  axis(cyl(a,black,0,0,0,.466,.617,1,18));
  for(let i=0;i<12;i++){
   const h=group(a);h.rotation.x=i*TAU/12;
   box(h,ink,0,.461,0,.606,.066,.132).rotation.y=(i%2?.14:-.14)
  }
  for(const s of [-1,1]){
   axis(cyl(a,steel,s*.316,0,0,.358,.051));
   axis(cyl(a,gold,s*.353,0,0,.29,.066,1,10));
   axis(cyl(a,ink,s*.384,0,0,.185,.077,1,8));
   axis(cyl(a,ice,s*.429,0,0,.105,.052,1,6));
   for(let j=0;j<5;j++)axis(cyl(a,white,s*.39,.226*sin(j*TAU/5),.226*cos(j*TAU/5),.029,.023))
  }
  pack(a);a.userData.motion='wheel'
 }else if(k===2){
  orb(g,gold,0,.464,0,.489,.384,.569);
  cap(g,lemon,0,.475,0,.412,.787);
  for(const s of [-1,1]){
   cap(g,ink,0,.475,s*.264,.422,.116);cap(g,white,0,.475,s*.267,.427,.071)
  }
  cap(g,teal,0,.475,.428,.301,.124);orb(g,ice,0,.475,.507,.205,.211,.075);
  cyl(g,ink,0,.917,0,.157,.082);bolt(g,0,.967,0)
 }else if(k===3){
  box(g,ink,0,.747,0,.435,.386,.362);fan(r,1.092,.014);
  for(const s of [-1,1]){
   orb(g,teal,s*.362,.756,0,.135,.178,.334);
   cap(g,ice,s*.362,.748,-.303,.094,.114)
  }
 }else if(k===4){
  cyl(g,teal,0,.791,0,.246,.33,.79);cyl(g,ink,0,.98,0,.151,.24);
  hoop(g,lemon,0,.836,0,.22,.11,true);fan(r,1.102,0,true)
 }else if(k===5){
  const spring=group(r,0,.191,0);
  cyl(g,ink,0,1.089,0,.4,.131);cyl(g,0x88e254,0,1.174,0,.345,.056);
  cyl(spring,ink,0,.025,0,.35,.148);cyl(spring,steel,0,.36,0,.127,.65);
  line(spring,0xb6f334,Array.from({length:48},(_,j)=>[.278*cos(j*.571),.114+j*.016,.278*sin(j*.571)]),.051,55);
  pack(spring);spring.userData.motion='spring'
 }else if(k===6){
  for(const s of [-1,1]){
   const x=s*.175;
   cyl(g,0x72f4ba,x,.947,0,.179,.644);
   for(const y of [.688,.855,1.037,1.196])cyl(g,y===.688||y>1.1?teal:0x0fc28c,x,y,0,.192,.059);
   cyl(g,lemon,x,1.268,0,.12,.061)
  }
  box(g,ink,0,.865,-.231,.749,.599,.11);
  box(g,ink,0,.878,.177,.594,.148,.053);box(g,lemon,0,.874,.211,.427,.06,.021)
 }else if(k===7){
  line(g,red,[[-.267,1.287,0],[-.263,.84,0],[0,.733,0],[.263,.84,0],[.267,1.287,0]],.152,14);
  for(const s of [-1,1]){
   box(g,ink,s*.269,1.219,0,.317,.143,.314);
   box(g,white,s*.269,1.343,0,.318,.118,.313);box(g,ice,s*.269,1.41,0,.23,.024,.216)
  }
 }else if(k===8){
  box(g,ink,0,.724,0,.67,.53,.678);
  box(g,gold,0,.662,.346,.98,.746,.247);
  for(let j=-1;j<=1;j++){
   box(g,ink,j*.287,.68,.481,.148,.663,.04).rotation.z=-.35;
   const tip=spike(g,rim,j*.298,.573,.604,.131,.33);tip.rotation.x=PI*.5
  }
  box(g,red,0,1.063,.348,.928,.065,.285)
 }else if(k===9){
  cyl(g,ice,0,.743,0,.341,.174);cyl(g,ink,0,.839,0,.391,.113);
  orb(g,red,0,.987,-.076,.393,.35,.337);
  cap(g,steel,0,1.026,.24,.209,.536);cap(g,ink,0,1.026,.501,.235,.215);
  cap(g,gold,0,1.026,.59,.226,.069);cap(g,black,0,1.026,.634,.161,.035);
  cap(g,ice,0,1.026,.655,.097,.022);
  for(const s of [-1,1])axis(cyl(g,gold,s*.361,1.039,0,.138,.11))
 }else if(k===10){
  // Each rubber belt sits on three geared bogies.
  box(g,steel,0,.444,0,1.035,.311,.612);
  box(g,black,0,.411,0,.734,.71,.991);
  for(let i=0;i<6;i++)for(const y of [.05,.766])box(g,steel,0,y,i*.177-.449,.821,.084,.093);
  for(const z of [-.314,0,.314]){
   const w=group(r,0,z?.394:.48,z);
   axis(cyl(w,ink,0,0,0,.246,.807,1,12));
   for(const s of [-1,1]){
    axis(cyl(w,gold,s*.41,0,0,.178,.035,1,10));
    axis(cyl(w,black,s*.43,0,0,.107,.04,1,6));
    box(w,ice,s*.46,0,.017,.036,.105,.04)
   }
   pack(w);w.userData.motion='wheel'
  }
  box(g,gold,0,.84,0,.691,.118,.864)
 }else if(k===11){
  cap(g,teal,0,.609,0,.432,.935);cap(g,ink,0,.609,-.425,.447,.174);
  for(const z of [-.54,-.27,.33])hoop(g,z<0?ice:gold,0,.609,z,.418,.087);
  for(const s of [-1,1])box(g,white,s*.421,.688,0,.126,.086,.78);
  const a=group(r,0,.609,-.557);
  for(let i=0;i<4;i++){const b=group(a);b.rotation.z=i*PI/2;orb(b,ice,0,.208,0,.063,.149,.042).rotation.z=.34}
  orb(a,gold,0,0,0,.122);pack(a);a.userData.motion='fan';
  cap(g,steel,0,.609,.462,.32,.107);cap(g,ice,0,.609,.529,.24,.055)
 }else if(k===12){
  // A swept aerofoil and two endplates.
  const a=group(g,0,.89,0);a.rotation.x=-.11;
  for(const s of [-1,1]){
   const f=group(a,s*.279,0,0);f.rotation.y=-s*.293;
   box(f,white,0,0,0,.654,.122,.81);
   box(f,teal,0,0,.383,.685,.158,.17);
   box(f,gold,s*.194,.065,0,.094,.041,.836);
   orb(f,red,s*.301,.077,0,.061,.162,.491)
  }
  cyl(g,ink,0,.712,0,.135,.316)
 }else if(k===13){
  cyl(g,gold,0,.792,0,.126,.33);const a=group(g,0,1,0);a.rotation.x=.248;
  box(a,white,0,0,0,.979,.095,.948);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   box(a,i===j?0x4e83ef:0x263eaf,i*.313,.062,j*.294,.289,.054,.265);
   box(a,0x72ddff,i*.313,.094,j*.294,.018,.009,.265)
  }
 }else if(k===14){
  cap(g,white,0,.955,.011,.317,.808);
  orb(g,red,0,.955,.36,.308,.308,.42);
  cap(g,ink,0,.955,-.381,.343,.215);
  cap(g,0xff6a24,0,.955,-.546,.262,.248);
  cap(g,lemon,0,.955,-.679,.211,.059);
  for(const s of [-1,1])box(g,red,.335*s,.95,-.275,.171,.124,.446).rotation.y=-s*.36;
  hoop(g,gold,0,.955,.196,.32,.07)
 }else if(k===15){
  const ring=group(r,0,1.011,0);
  hoop(g,ink,0,1.011,0,.449,.121);hoop(ring,ice,0,0,0,.358,.082).rotation.y=.89;
  hoop(ring,gold,0,0,0,.27,.15).rotation.x=.74;
  orb(ring,teal,0,0,0,.202);orb(ring,white,-.066,.054,.169,.066);pack(ring);ring.userData.motion='gyro'
 }
 pack(g);cache[k]=r;return r.clone()
}
function craft(data,seat=0){
 const r=group(),body=group(r);
 // Pipes between each pair of neighbouring sockets follow the exact draft.
 const frame=data.grid.slice();frame[12]=-1;
 frame.forEach((v,j)=>{
  if(!v)return;
  const [x,z]=tech.coords(j),y=j>=25?1.32:0,part=unit(v<0?0:tech.kind(v));r.add(part);part.position.set(x,y,z);part.rotation.y=-PI/2*(v<0?0:tech.rotation(v));
  if(j>=25&&frame[j-25]){
   for(const s of [-1,1]){
    cyl(body,ink,x+.378*s,1.08,z,.074,1.396,1,6);
    cyl(body,gold,x+.378*s,1.38,z,.079,.255,1,6)
   }
  }
  part.userData.index=j;
  for(const d of [1,5]){
   if(!frame[j+d]||j<25&&j+d>=25||d===1&&j%5===4)continue;
   const bar=group(body,x,y+.47,z);bar.rotation.y=d===1?PI/2:0;
   box(bar,ink,0,0,-.5,.4,.253,1.105);box(bar,[teal,0xff9836,0xff50ab,0xb7ff38][seat%4],0,.126,-.5,.309,.056,.654);
   bolt(bar,0,.165,-.475)
  }
 });
 pack(body);
 // Distinct racing hardware stays with each pilot even on identical blueprints.
 const tint=[0x16e6fa,0xff7623,0xff3592,0xbcfc28][seat%4];
 for(const d of [-1,1]){
  const rail=group(body,d*1.52,.42,-.45);
  box(rail,ink,0,0,0,.32,.38,2.52);
  box(rail,tint,0,.21,0,.35,.15,2.6);
  if(seat===0){
   const fin=group(rail,0,.4,-.78);fin.rotation.x=-.48;
   box(fin,tint,0,.24,0,.16,.98,.59)
  }else if(seat===1){
   for(const z of [-.79,.81]){
    const tire=group(rail,d*.31,-.27,z);tire.rotation.z=Math.PI/2;
    cyl(tire,ink,0,0,0,.66,.55,1,10);cyl(tire,tint,0,-d*.29,0,.44,.08,1,10)
   }
  }else if(seat===2){
   const wing=group(rail,d*.24,.57,-.9);wing.rotation.z=d*.34;
   box(wing,tint,0,0,0,1.79,.16,.83);box(wing,ink,d*.82,.13,0,.14,.53,.76)
  }else{
   box(rail,tint,d*.3,-.24,0,.78,.62,3.55);box(rail,ink,d*.3,-.21,-1.7,.58,.45,.28)
  }
 }
 if(seat===1)box(body,tint,0,1.45,-1.52,3.65,.18,.55);
 const moving=[];r.traverse(a=>{if(a.userData.motion)moving.push(a)});
 r.userData={moving,frame:body};
 return r
}
function animate(r,spin,speed,t,air){
 for(const a of r.userData.moving){
  const m=a.userData.motion;
  if(m==='wheel')a.rotation.x=spin;
  if(m==='gyro')a.rotation.y=t*4.68;
  if(m==='fan')a.rotation.z=t*4+spin*1.6;
  if(m==='rotor')a.rotation.z=air?t*36:t*3+spin*.31;
  if(m==='spring')a.scale.y=.94+sin(t*5+speed*.04)*.085
 }
}
function dispose(r){
 r.userData.frame?.traverse(o=>{if(o.userData.own)o.geometry.dispose()});
 r.removeFromParent()
}
function viewer(canvas,w=440,h=340){
 canvas.getContext('2d',{alpha:true});
 const renderer=new BayRasterizer(canvas),scene=new T.Scene(),camera=new T.PerspectiveCamera(32,w/h,.05,110);
 scene.fog=new T.Fog(0xffffff,40,120);scene.add(new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({uniforms:{festival:{value:0},tint:{value:new T.Vector4()}}})));
 renderer.quality=1;renderer.setPixelRatio(1);renderer.setSize(w,h);
 renderer.background=()=>{renderer.depth.fill(0);renderer.region=-1;renderer.pix.fill(0)};
 let car;
 return {renderer,show(obj,angle,dist,el=.495,high=.595){
  if(car!==obj){if(car)scene.remove(car);scene.add(obj);car=obj}
  const y=dist*sin(el),radius=dist*cos(el);
  camera.position.set(sin(angle)*radius,high+y,cos(angle)*radius);camera.lookAt(0,high,0);renderer.render(scene,camera)
 }}
}
const machines={unit,craft,animate,viewer,dispose};

return {machines}})();
modules.experiments=(()=>{
const {tech}=modules.engineering;
const {physics:P}=modules.physics;
const {min,max,abs,round}=Math;
const num=(n,d=1)=>(Math.sign(n)*Math.round((Math.abs(n)+Number.EPSILON)*(10**d))/(10**d)).toString();
const topics=['Push','Float','Flight','Springs','Balance','Gears','Power','Code'];
// The ideas below are optional prompts. The player chooses how to test them.
const examples=[
 ['Newton’s second law','A full shopping trolley is harder to start moving. If you double both the total mass and the push, can you match the first distance?'],
 ['Archimedes’ principle','A cargo ship settles deeper as it takes on freight. How many floats does your ride need to carry 150 kg of cargo?'],
 ['Lift and weight','A helicopter spins its wings around a shaft. Can you design a machine that lifts off at zero forward speed?'],
 ['Energy and gravity','A pogo stick turns energy stored in a spring into movement. Pin a jump on Earth. How many times higher will the same spring take you on the Moon?'],
 ['The principle of moments','A crane carries a counterweight behind its tower. Can you use the crate to balance a heavier side of your build?'],
 ['Gear ratio','On a bike, a bigger rear sprocket helps you climb. Which pair of gears will turn the wheel three times for every motor turn?'],
 ['Power and energy','A solar rover can store energy for the night. Can you keep the battery level steady with the light on and a 10 W load?'],
 ['Inputs, decisions and outputs','A street lamp can switch on when a light sensor reads below a limit. Can you make a warning light that comes on below 30% battery?']
];
const lessons=[
 'How far will it roll?', 'Will it float?', 'What makes it fly?', 'How high can it jump?',
 'Can you balance it?', 'Fast or strong?', 'Can sunlight run it?', 'Can a machine decide?'
];
const tips=[
 'Test a two-second push on a smooth track. A heavier load needs a bigger push to get the same start.',
 'A float pushes water aside. The water pushes back up. Try carrying a crate without sinking.',
 'Air moving over wings gives lift. Rotors can lift even at a standstill. Find a take-off speed.',
 'A spring stores energy. It gives the same launch on each world. Gravity decides what happens next.',
 'The stand is the pivot. Try moving the crate, then slide the pivot under the balance point.',
 'The smaller gear turns more times. Swap the gears to trade speed for torque, the turning effect of a force.',
 'Light powers the panels. The battery stores spare energy and fills the gap when the light fades.',
 'A sensor reads a number. The computer checks a rule over and over. A 1 requests the action. A 0 leaves it to you.'
];
function initial(i,a,slot){
 return [
  {force:400,load:0},
  {float:a.floats?0:2,load:0},
  {kit:a.wings||a.rotors?0:3,speed:20},
  {spring:a.springs?0:1,world:0},
  {crate:2,pivot:0},
  {drive:12,driven:24},
  {panels:a.solar?0:2,lit:1,draw:10},
  {...(P.validate(slot?.rule)||{sensor:0,op:'>',limit:10,output:0}),sample:1}
 ][i]
}
// Try out equipment without reserving inventory or touching the live grid.
// Attach from the cockpit outwards. Prefer opposite sides on successive mounts.
function fit(grid,extra){
 const next=tech.padGrid(grid);
 let side=-1;
 for(const k of extra){
  const linked=tech.linked(next),deck=k===13||k===4?25:0;
  let best=-1,score=Infinity;
  for(let n=0;n<50;n++){
   if(n%25===12||next[n]||n>=25&&(k===2||k===5))continue;
   const [x,z]=tech.coords(n);
   const adjacent=[n-5,n+5,...(n%5?[n-1]:[]),...(n%5<4?[n+1]:[])].some(m=>Math.floor(m/25)===Math.floor(n/25)&&linked.has(m))||linked.has(n>=25?n-25:n+25);
   if(!adjacent)continue;
   const s=(deck===(n<25?0:25)?0:8)+abs(z)+abs(x-side*(k===12?2:1))*.87+(k===13&&next[n+25]?20:0);
   if(s<score){score=s;best=n}
  }
  if(best<0)return null;
  next[best]=tech.encode(k);side*=-1
 }
 return next
}
const kits=[[],[12,12],[4,4],[12,12,4,4]];
function extras(i,s){
 if(i===1)return Array(s.float).fill(2);
 if(i===2)return kits[s.kit];
 if(i===3)return Array(s.spring).fill(5);
 if(i===6)return Array(s.panels).fill(13);
 return []
}
function evaluate(i,s,a,seals=0){
 const add=extras(i,s),grid=fit(a.grid,add);
 if(!grid)return null;
 const b=add.length?tech.stats(grid):a;
 const model={i,s:{...s},base:a,b,grid,add,topic:topics[i],title:lessons[i],example:examples[i],tip:tips[i],rows:[],units:'',guide:'',formula:'',detail:''};
 const row=(key,name,labels,values=labels.map((v,j)=>j))=>{
  model.rows.push({name,key,options:labels.map((label,j)=>({label,value:values[j],off:!fit(a.grid,extras(i,{...s,[key]:values[j]}))}))})
 };
 // Each entry includes an unrounded value. Questions compare those, not their displayed strings.
 const metric=(label,value,unit='',digits=1,display)=>({label,value,text:display??num(value,digits)+(unit?' '+unit:'')});
 const metrics=(...m)=>model.metrics=m;
 const note=(guide,formula,detail)=>Object.assign(model,{guide,formula,detail});
 const ask=(key,to,index,text,why,choices)=>Object.assign(model,{ask:{key,to,index,text,why,choices}});
 const m=b.m;
 if(i===0){
  const seconds=2,f=s.force,total=m*(1+s.load),acc=f/total,v=acc*seconds,d=.5*acc*seconds**2;
  row('force','Push',['200 N','400 N','800 N'],[200,400,800]);
  row('load','Extra cargo',['None','+'+num(m*.5)+' kg','+'+m+' kg'],[0,.5,1]);
  Object.assign(model,{total,acc,v,d,force:f});
  metrics(metric('Total mass',total,'kg'),metric('Acceleration',acc,'m/s²',2),metric('Distance in 2 s',d,'m',2));
  note('Every second, speed grows by '+num(acc,2)+' m/s. At the finish it is '+num(v,2)+' m/s.',
   'a = F ÷ m = '+f+' N ÷ '+num(total)+' kg ≈ '+num(acc,2)+' m/s²',
   'Newtons (N) measure force. Kilograms (kg) measure mass. From rest, distance = ½ × acceleration × time². Here we ignore drag and wheel friction. The adventure includes both.');
  ask('load',s.load===1?0:1,2,s.load===1?'Unload all the cargo. How far will it go?':'Make the cargo as heavy as the ride. How far will it go?',
   'The same push gives less acceleration as total mass increases. Double the mass and acceleration halves.',['Less far','As far','Further'])
 }
 if(i===1){
  const total=m+s.load,capacity=b.buoy,spare=capacity-total,water=min(total,capacity);
  const up=water*P.earth,weight=total*P.earth;
  row('float','Trial floats',['None','+1','+2','+3','+4']);
  row('load','Extra cargo',['0 kg','50 kg','150 kg','250 kg'],[0,50,150,250]);
  Object.assign(model,{total,capacity,spare,water,up,weight});
  metrics(metric('Total mass',total,'kg'),metric('Water limit',capacity,'L'),metric('Spare capacity',spare,'kg',1,spare<0?num(-spare)+' kg over':num(spare)+' kg'));
  note(spare<0?'It sinks. Lose '+num(-spare)+' kg or add floats. Each new float can carry 51 kg after its own mass.':
   (spare===0?'Just afloat! ':'It floats! ')+'It pushes aside '+num(water)+' litres of fresh water. The upward push matches its weight.',
   'Upthrust = mass of water moved × g ≈ '+num(up)+' N',
   '1 litre (L) of fresh water has about 1 kg of mass. Each float displaces up to 55 L. On Earth, g ≈ 9.81 m/s². Weight = '+num(total)+' × 9.81 ≈ '+num(weight)+' N. Only the floats provide buoyancy in this model.');
  ask('load',s.load===250?0:250,2,s.load===250?'Remove the cargo. What happens to spare capacity?':'Load 250 kg of cargo. What happens to spare capacity?',
   'The floats can still move the same maximum volume of water. The cargo uses up part of that capacity.')
 }
 if(i===2){
  const v=s.speed,ratio=P.wingRatio(b.wings,v,m),rot=min(1.92,b.lift/m),total=rot+ratio;
  const up=total*m*P.gravity,weight=m*P.gravity;
  row('kit','Trial parts',['None','2 wings','2 rotors','Both']);
  row('speed','Speed in m/s',['0','10','20','30','40'],[0,10,20,30,40]);
  Object.assign(model,{ratio,rot,total,up,weight});
  metrics(metric('Mass',m,'kg'),metric('Lift',up,'N',0),metric('Weight',weight,'N',0));
  note(!b.wings&&!b.rotors?'Add trial wings or rotors. Without them the ride stays on the runway.':
   (abs(total-1)<.00001?'Just balanced.':total>1?'Take-off!':'On the ground.')+' Wings give '+num(ratio*100)+'% of the lift needed. Rotors give '+num(rot*100)+'%.',
   'Game wing lift = 0.076 × '+b.wings+' × '+v+'² × 26 ≈ '+num(ratio*weight)+' N'+(ratio>=1.38?' (capped)':''),
   'Same wing shape and air density. Doubling speed gives four times the wing lift until the game limit. This game uses gravity g = 26 m/s². With Jump held and a charged battery each rotor lifts up to 43 kg. Wing and rotor lift are capped at 138% and 192% of weight.');
  if(b.wings)ask('speed',v>=30?10:30,1,(v>=30?'Slow to 10':'Fly at 30')+' m/s. How does lift change?',
   'The wing contribution grows with speed squared, up to its limit. Rotor lift stays the same.');
  else ask('speed',v>=30?10:30,1,'Change speed to '+(v>=30?10:30)+' m/s. Will lift change without wings?',
   'Only wings use forward speed for lift in this game. Add a pair and try it again.')
 }
 if(i===3){
  const g=[P.gravity,P.earth,P.moon][s.world],v=P.springSpeed(b.springs,m);
  const h=v*v/(2*g),period=2*v/g,earthHeight=v*v/(2*P.earth);
  Object.assign(model,{g,v,h,period,earthHeight});
  row('world','Gravity',['Fishman','Earth','Moon']);
  row('spring','Trial springs',['None','+1','+2']);
  metrics(metric('Gravity',g,'m/s²',2),metric('Peak height',h,'m',2),metric('Air time',period,'s',2));
  note(!v?'Try adding a spring. The bench needs a push to leave the ground.':'The launch speed is '+num(v,2)+' m/s. Change worlds. The mass stays at '+m+' kg but the weight changes to '+num(m*g)+' N.',
   'Height = launch speed² ÷ (2 × gravity) ≈ '+num(h,2)+' m',
   'Each game spring stores 9,250 joules. Energy = ½ × mass × launch speed². The game caps launch speed at 22 m/s. This test ignores drag and lift and lands at the starting height. Gravity on the Moon is about one sixth of Earth’s. The replay adjusts its clock and ruler to fit the jump.');
  if(v)ask('world',s.world===2?1:2,1,'Jump on '+(s.world===2?'Earth':'the Moon')+' instead. What happens to peak height?',
   'Weaker gravity slows your climb more gently. The same launch speed takes you higher.');
  else ask('world',s.world===2?1:2,1,'Change worlds without a spring. How does jump height change?','No spring means no launch energy. Try again with a spring.')
 }
 if(i===4){
  const x=-b.mx,combined=(m*x+20*s.crate)/(m+20);
  const pivot=s.pivot==='auto'?combined:s.pivot;
  const torque=(combined-pivot)*(m+20)*P.earth;
  const place=v=>abs(v)<.0005?'Centre':num(abs(v),2)+' m '+(v<0?'left':'right');
  row('crate','20 kg crate · position in metres',['2 left','1 left','Centre','1 right','2 right'],[-2,-1,0,1,2]);
  row('pivot','Pivot position',['1 m left','Centre','1 m right','Balance'],[-1,0,1,'auto']);
  Object.assign(model,{pivot,combined,torque,x});
  metrics(metric('Centre of mass',combined,'',2,place(combined)),metric('Torque',abs(torque),'N·m',1),metric('Tips towards',Math.sign(torque),'',0,abs(torque)<.005?'Balanced':torque>0?'Right':'Left'));
  note(abs(torque)<.005?'Balanced! The pivot is under the combined centre of mass.':'Try Balance. The closer the pivot gets to the centre of mass, the smaller the turning effect.',
   'Torque = weight × sideways distance ≈ '+num(abs(torque))+' N·m',
   'The ride alone balances at '+place(x).toLowerCase()+'. With the crate, its centre is the mass-weighted average of the two positions. A newton metre (N·m) measures turning effect. The beam is treated as weightless.');
  ask('pivot',s.pivot==='auto'?0:'auto',1,s.pivot==='auto'?'Put the pivot back in the centre. How does torque change?':'Put the pivot at the balance point. How does torque change?',
   'When the combined weight acts straight through the pivot, its turning effect is zero.')
 }
 if(i===5){
  const a=s.drive,b=s.driven,ratio=b/a,rpm=60/ratio,torque=3*ratio;
  row('drive','Motor gear',['12 teeth','24 teeth','36 teeth'],[12,24,36]);
  row('driven','Wheel gear',['12 teeth','24 teeth','36 teeth'],[12,24,36]);
  Object.assign(model,{ratio,rpm,torque});
  metrics(metric('Motor',60,'rpm'),metric('Wheel speed',rpm,'rpm'),metric('Wheel torque',torque,'N·m',2));
  note('The gears turn in opposite directions. '+(ratio>1?'The wheel turns more slowly with more torque. Good for a hill!':ratio===1?'Both turn at the same speed.':'The wheel spins faster but has less torque.'),
   'Wheel speed = 60 × '+a+' ÷ '+b+' = '+num(rpm)+' rpm',
   'The motor turns once per second, or 60 revolutions per minute (rpm), with 3 N·m of torque. Ideal gears trade speed for torque. Ignoring friction, the power in and out is the same. This gearbox is a separate bench model.');
  ask('driven',b===36?12:36,1,'Fit a '+(b===36?12:36)+'-tooth wheel gear. How does its speed change?',
   'The same number of teeth pass the meeting point each second. More teeth mean fewer turns.')
 }
 if(i===6){
  const rate=P.solarRate(seals),solar=b.solar*s.lit*rate,net=solar-s.draw,start=b.capacity*.5,end=max(0,min(b.capacity,start+10*net));
  row('panels','Trial panels',['None','+1','+2','+3']);
  row('lit','Light',['Shade','Sun']);
  row('draw','Test load',['Off','5 W','10 W','20 W'],[0,5,10,20]);
  Object.assign(model,{solar,net,start,end,rate});
  metrics(metric('Solar power',solar,'W'),metric('Net power',net,'W'),metric('After 10 s',end,'J'));
  note(!b.solar?'Try a panel with clear space above it. '+b.shaded+' covered.':b.solar+' clear and '+b.shaded+' covered. '+(net>0?'Spare power charges the battery.':net===0?'Power in matches power out.':'The battery supplies the missing power until empty.'),
   'Energy change before limits = '+net+' W × 10 s = '+num(net*10)+' J',
   'A watt (W) is one joule (J) per second. For this solar-only test each game charge point stands for 1 J. Start half full at '+num(start)+' J, limit '+b.capacity+' J. Each clear panel gives '+rate+' W in sun. Rides also have a built-in charger.');
  ask('lit',1-s.lit,2,(s.lit?'Move into the shade.':'Move into the sun.')+' How does the final charge change?',
   'Panels need light. With no clear panels, or if both batteries hit a limit, the result can stay the same.')
 }
 if(i===7){
  const sensor=P.sensors[s.sensor],value=s.limit+s.sample*sensor.step,signal=P.check(s,value);
  row('sensor','Sensor',P.sensors.map(q=>q.name));
  row('op','Compare',['Below','Above'],['<','>']);
  row('output','Then request',P.actions);
  row('sample','Test reading',[-1,0,1].map(n=>(s.limit+n*sensor.step)+' '+sensor.unit),[-1,0,1]);
  Object.assign(model,{sensor,value,signal,rule:P.validate(s)});
  metrics(metric('Input',value,sensor.unit),metric('Condition',+signal,'',0,signal?'True':'False'),metric('Output',+signal,'',0,signal?'1 · On':'0 · Off'));
  note(['A little light comes on above the pilot. Try stopping and starting.','Boost needs steering, 14 charge and a short cooldown. Keep steering to repeat.','Lift needs steering and rotors or fast wings. Rotors need charge. Height is measured above the surface.'][s.output],
   'IF '+sensor.name+' '+s.op+' '+s.limit+' THEN '+P.actions[s.output]+' ELSE manual',
   'The loop reads the sensor every game step and rounds to a whole number. Below and above both exclude equality. A true signal requests an action. You can still press the controls yourself. Test readings here do not change the world.');
  ask('sample',s.sample===0?(s.op==='<'?-1:1):0,1,s.sample===0?'Move the reading '+(s.op==='<'?'below':'above')+' the limit. What is the signal?':'Match the limit exactly. What is the signal?',
   'Only a reading strictly '+(s.op==='<'?'below':'above')+' the limit makes the condition true.',['0 · Off','1 · On'])
 }
 return model
}
function predict(model,seals){
 const {i,s,base,ask}=model;
 const after=evaluate(i,{...s,[ask.key]:ask.to},base,seals);
 const beforeValue=model.metrics[ask.index],afterValue=after.metrics[ask.index];
 const diff=afterValue.value-beforeValue.value;
 const correct=i===7?Number(after.signal):abs(diff)<1e-7?1:diff<0?0:2;
 return {after,correct,change:beforeValue.label+(beforeValue.text===afterValue.text?' stayed at '+beforeValue.text:' went from '+beforeValue.text+' to '+afterValue.text)+'.',choices:ask.choices||['Less','Same','More']}
}
const science={topics,lessons,num,initial,evaluate,fit,predict};

return {science}})();
modules.labArt=(()=>{
const {science}=modules.experiments;
const {sin,cos,PI,abs,min,max,round,floor,pow}=Math;
const N=science.num,TAU=PI*2,ink='#052d51',white='#ffffff',gold='#ffda54',mint='#72ffcc',aqua='#7befff';
const W=760,H=350;
const bound=n=>max(0,min(1,n));
function drawLab(canvas,m,t,ride,pin){
 const c=canvas.getContext('2d'),{i,s}=m;
 const zoom=canvas.width/W;
 c.setTransform(zoom,0,0,zoom,0,0);c.lineJoin='round';c.lineCap='round';
 const grad=(y,h,a,b)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const box=(x,y,w,h,col,r=0)=>{
  c.fillStyle=col;if(r&&c.roundRect){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
 };
 const oval=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()};
 const dot=(x,y,r,col)=>oval(x,y,r,r,col);
 const poly=(p,col,stroke=false,w=2)=>{
  c.beginPath();c.moveTo(...p[0]);for(const pt of p.slice(1))c.lineTo(...pt);
  if(stroke){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
 };
 const line=(x,y,a,b,col,w=2)=>poly([[x,y],[a,b]],col,true,w);
 const label=(txt,x,y,col=white,size=20,align='center',limit=670)=>{
  c.font='700 '+size+'px Bay, sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(txt,x,y,limit)
 };
 function tag(txt,x,y,col=white,bg='#052b50ec',size=20){
  c.font='700 '+size+'px Bay, sans-serif';
  const w=c.measureText(txt).width+29;
  box(x-w/2,y-18,w,36,bg,13);label(txt,x,y+1,col,size)
 }
 function arr(x,y,X,Y,col,w=7){
  const u=Math.atan2(Y-y,X-x),dx=cos(u),dy=sin(u),l=min(17,Math.hypot(X-x,Y-y)*.48);
  for(const [color,p] of [[ink,3.2],[col,0]]){
   line(x,y,X-dx*l*.8,Y-dy*l*.8,color,w+p*2);
   const v=l*.63+p;
   poly([[X+dx*p*1.6,Y+dy*p*1.6],[X-(l+p)*dx+v*dy,Y-(l+p)*dy-v*dx],[X-(l+p)*dx-v*dy,Y-(l+p)*dy+v*dx]],color)
  }
 }
 function vehicle(x,y,w,alpha=1){
  if(!ride)return;
  const {img,rect:[l,k,a,b]}=ride;
  const h=min(w*(b/a),w*.72);w=h*a/b;
  c.save();c.globalAlpha=alpha;c.drawImage(img,l,k,a,b,x-w/2,y-h,w,h);c.restore()
 }
 function crate(x,y,w=42){
  c.save();c.translate(x,y);c.scale(w/42,w/42);
  box(-21,-42,42,42,'#874222',4);box(-18,-39,36,36,'#ffb639',2);
  box(-13,-34,26,26,'#d47427',1);
  line(-13,-32,13,-8,'#ffcc58',6);line(-13,-10,13,-32,'#ffcc58',6);
  for(const dx of [-16,16])for(const dy of [-37,-5])dot(dx,dy,1.8,ink);
  c.restore()
 }
 function sky(horizon=220,night=false,sunset=false){
  box(0,0,W,H,grad(0,horizon,night?'#0c2054':sunset?'#7977dc':'#32acff',night?'#6152a3':sunset?'#ffcd93':'#c3fbff'));
  if(night){
   for(let j=0;j<68;j++)dot(j*133%W,(j*j*17+62)%horizon,.8+(j%4)*.35,'#f8f6ff');
   dot(597,76,45,'#9bfcff');dot(597,76,39,'#1d91e8');
   oval(582,60,15,12,'#66d497');oval(605,82,17,10,'#66d497');oval(586,98,7,12,'#66d497');
   line(570,67,619,60,'#ffffffaa',6);line(584,88,623,85,'#ffffffaa',5)
  }else{
   dot(629,64,59,'#ffffff29');dot(629,64,45,'#ffffff59');dot(629,64,34,'#fff8bc');
   for(let j=0;j<5;j++){
    const x=(j*218+76+t*(4+j))%985-109,y=43+j*249%95;
    for(const [u,v,r] of [[-33,-7,22],[22,-11,28],[-7,-18,35],[44,0,15]]){
     oval(x+u,y+v,r,r*.75,'#ffffffd6')
    }
    oval(x,y+5,64,13,'#fff')
   }
  }
  for(let k=0;k<2;k++){
   const h=horizon+k*27;
   for(let j=-1;j<6;j++){
    const x=172*j+k*77,a=68+sin(j*3.6+k*2)*28;
    const dark=night?['#7369b1','#584c92'][k]:['#68bccc','#318f9d'][k];
    const peak=h-a;
    poly([[x-115,h+17],[x-75,h-15],[x,peak],[x+110,h+17]],dark);
    poly([[x,peak],[x+110,h+17],[x-11,h+17],[x+16,peak+34]],'#142a6638');
    if(!k&&!night)poly([[x-28,peak+a*.31],[x,peak],[x+26,peak+(a+17)*.236],[x+9,peak+15],[x+5,peak+22],[x-8,peak+13]],'#f6ffff')
   }
   box(0,h+14,W,H,darkFill(k,night))
  }
  function darkFill(k,n){return n?'#575497':k?'#43b0ad':'#6dc8cf'}
 }
 function forest(y){
  for(let j=0;j<39;j++){
   const x=(j*43)%790,h=26+16*cos(j*2.7)+17*(j%3);
   line(x,y,x,y-h*.7,'#465967',6);
   for(const a of [.32,.58])poly([[x-h*.28,y-h*(a-.27)],[x,y-h*(a+.42)],[x+h*.28,y-h*(a-.27)]],j%3?'#1a9790':'#36b290')
  }
 }
 function sea(y){
  box(0,y,W,H-y,grad(y,H-y,'#17dbe8','#086bc6'));
  for(let j=0;j<47;j++){
   const x=(71*j+sin(t+j)*8)%W,v=y+1+j*11%(H-y);
   line(x,v,x+6+j%27,v,'#a4ffff99',.7+j%3)
  }
 }
 function ground(y,night=false){
  box(0,y,W,H-y,grad(y,H-y,night?'#a29bc5':'#dbfa81',night?'#645688':'#3bb979'));
  box(0,y+6,W,8,night?'#cbc6e6':'#85d956');
  for(let j=0;j<27;j++)oval(j*109%W,y+14+(j*13)%(H-y-14),2+(j%9),2,'#183c6433')
 }
 function board(){
  box(0,0,W,H,grad(0,H,'#0e6182','#062d55'));
  for(let x=0;x<W;x+=26)line(x,0,x,H,'#abe9fd16',1);
  for(let y=0;y<H;y+=26)line(0,y,W,y,'#abe9fd16',1);
  for(const dx of [18,W-18])for(const dy of [18,H-18]){dot(dx,dy,6,'#052942');line(dx-2,dy-2,dx+2,dy+2,'#4286ad',2.4)}
 }
 function pulse(x,y,a,b,active){
  line(x,y,a,b,ink,13);line(x,y,a,b,active?'#17cfa6':'#5389a7',7);
  if(active)for(let j=0;j<4;j++){const v=(j*.25+t*.57)%1;dot(x+(a-x)*v,y+(b-y)*v,3.7,'#dcfff6')}
 }
 if(i===0){
  sky(216);forest(239);ground(230);
  const phase=min(2,t%3.35),u=(phase/2)**2;
  const end=max(m.d,pin?.d||0),range=max(10,Math.ceil(end/10)*10),scale=543/range;
  const x=112+scale*m.d*u;
  box(0,252,W,58,'#517491');box(0,251,W,5,'#fff1c8');
  for(let j=0;j<18;j++)box(j*46,267,25,5,white);
  box(0,289,W,61,'#063260');
  for(let j=0;j<=10;j++){
   const a=112+j*54.3;line(a,294,a,j%2?302:309,'#98e6eb',3);
   if(j%2===0)label(N(j*range/10)+' m',a,328,white,18)
  }
  if(pin){
   const b=112+pin.d*scale;
   line(b,103,b,287,'#fff2b0',3);tag('Pin  '+N(pin.d,2)+' m',b,81,gold)
  }
  const flag=112+m.d*scale;
  line(flag,181,flag,277,ink,4);poly([[flag,181],[flag+25,190],[flag,201]],'#ff735d');
  oval(x,261,90,10,'#003b6b55');vehicle(x,261,193);
  if(s.load)crate(x-34,215,s.load===1?41:29);
  const len=51+s.force*.067;
  const f=x>540?x-74-len:x+54;
  arr(f,168,f+len,168,gold);
  tag(m.force+' N',f+len/2,135,white);
  dot(x,291,6,'#ffe273');tag(N(phase,1)+' s',59,36);
  tag('Speed  '+N(phase*m.acc)+' m/s',W-124,36,aqua);
  if(s.load)tag('Cargo  +'+N(m.total-m.base.m)+' kg',W*.48,36,gold)
 }else if(i===1){
  sky(166);sea(180);
  const sink=m.spare<0,progress=sin(min(1,(t%4.5)*.8)*PI/2);
  const y=180+sin(t*3)*3+(sink?137*progress:32*m.water/m.capacity);
  vehicle(385,y,220);if(s.load)crate(385,y-75,44);
  const gap=max(m.weight,m.up,1),k=106/gap;
  arr(144,138,144,138+m.weight*k,'#ff9572');
  if(m.up>0)arr(618,245,618,245-m.up*k,mint);
  tag('Weight',144,77);tag(N(m.weight)+' N',144,110,'#ffdbc6');
  tag('Water push',618,77);tag(N(m.up)+' N',618,110,mint);
  if(sink)for(let j=0;j<12;j++){const a=232+((j*91)%275),v=304-((t*42+j*72)%115);dot(a,v,3+j%3,'#cfffff88')}
  box(0,181,W,180,'#0764db4f');
  for(let j=0;j<34;j++){const a=j*24;line(a,181+sin(a*.07+t*3)*2,a+24,181+sin((a+24)*.07+t*3)*2,'#ddffff',3)}
  tag(sink?'Sinking':m.spare===0?'At the limit':'Floating',380,36,sink?'#ffd3b4':mint);
  tag(N(m.water)+' L displaced',143,310,white)
 }else if(i===2){
  sky(244);forest(278);ground(268);box(0,288,W,44,'#506c85');
  for(let j=0;j<18;j++)box((j*55+820-(t*s.speed*10)%820)%820-31,306,25,5,white);
  const y=296-min(135,max(0,(m.total-1)*250+25)*(m.total>1?1:0)*bound(t*1.18))+(m.total>1?sin(t*3)*3:0);
  oval(380,302,103,10,'#15305755');vehicle(380,y,241);
  const k=108/max(m.weight,m.up);
  if(m.up)arr(182,238,182,238-m.up*k,mint);
  arr(585,145,585,145+m.weight*k,'#ff9368');
  for(let j=0;j<11&&s.speed;j++){
   const x=231-((j*61+t*s.speed*6)%230);line(x,119+j*13,x-8-s.speed,119+j*13,'#ffffff96',3)
  }
  tag('Lift  '+N(m.up,0)+' N',145,78,mint);tag('Weight  '+N(m.weight,0)+' N',606,78,'#ffd3b4');
  tag(m.total>1?'Climbing':m.total===1?'Balanced':'Grounded',380,37,gold);
  tag(s.speed+' m/s',380,321)
 }else if(i===3){
  const night=s.world===2;sky(229,night,s.world===0);if(!night)forest(283);ground(283,night);
  const period=max(.02,m.period),phase=min(1,(t%3.6)/2.86),seconds=phase*period;
  const scale=167/max(4,m.h,m.earthHeight,pin?.h||0),alt=max(0,m.v*seconds-m.g*seconds**2/2);
  const y=282-alt*scale;
  for(let j=0;j<=4;j++){const v=282-167*j/4;line(102,v,118,v,ink,3);label(N(167*j/4/scale,1)+' m',90,v,night?white:ink,18,'right')}
  line(115,115,115,282,ink,3);
  if(!pin&&s.world!==1&&m.v){
   const h=282-m.earthHeight*scale;
   c.setLineDash([6,7]);line(122,h,724,h,night?white:ink);c.setLineDash([]);
   tag('Earth  '+N(m.earthHeight,2)+' m',641,h-21,mint)
  }
  if(pin){
   const h=282-pin.h*scale;
   c.setLineDash([6,7]);line(122,h,724,h,night?white:ink);c.setLineDash([]);tag('Pin  '+N(pin.h,2)+' m',643,h-21,gold)
  }
  oval(375,286,61+(y-115)*.14,9,'#17355e66');
  if(m.h)for(let j=0;j<12;j++)dot(374,282-m.h*scale*j/11,3.9,'#fff8b6');
  vehicle(375,y,155);
  tag(['Fishman','Earth','Moon'][s.world],106,40);tag('Height  '+N(alt)+' m',629,38,aqua);
  tag('Air time  '+N(m.h?seconds:0,2)+' s',378,318)
 }else if(i===4){
  sky(217);forest(261);ground(249);
  const a=Math.atan(m.torque*.004)*.134*bound(t*1.75);
  const px=380+105*m.pivot;
  poly([[px,219],[px-43,285],[px+43,285]],ink);poly([[px,235],[px-23,274],[px+23,274]],'#14acbf');
  c.save();c.translate(px,219);c.rotate(a);c.translate(-px,-219);
  box(97,203,566,24,ink,8);box(99,203,562,13,'#ffd454',6);
  for(let j=-5;j<=5;j++)line(380+j*52.5,204,380+j*52.5,210+(j%2?1:6),ink,2.4);
  vehicle(380,204,150);crate(380+s.crate*105,203,42);
  if(s.crate)tag('20 kg',380+s.crate*105,134);
  const mx=380+m.combined*105;
  c.setLineDash([5,5]);line(mx,62,mx,197,ink,3);c.setLineDash([]);
  dot(mx,207,9,ink);dot(mx,207,5,mint);
  c.restore();
  tag('Centre of mass',px+(mx-px)*cos(a)+157*sin(a),44,mint);
  tag('Pivot',px,311);tag(abs(m.torque)<.005?'Balanced':m.torque>0?'Right down':'Left down',93,38,gold)
 }else if(i===5){
  board();
  const pitch=191/(s.drive+s.driven),ra=pitch*s.drive,rb=pitch*s.driven;
  function gear(x,y,teeth,r,phi,main,edge){
   c.save();c.translate(x,y);c.rotate(phi);const u=TAU/teeth,d=min(11.5,pitch*1.53);
   const tooth=[];
   for(let j=0;j<teeth;j++)for(const [part,z] of [[-.5,-1],[-.335,-1],[-.16,1],[.16,1],[.335,-1]])tooth.push([cos((j+part)*u)*(r+z*d),sin((j+part)*u)*(r+z*d)]);
   poly(tooth,edge);poly([...tooth,tooth[0]],ink,true,3);
   dot(0,0,r-d-3,main);
   for(let j=0;j<6;j++){
    const a=TAU*j/6;
    dot(r*.58*cos(a),r*.58*sin(a),r*.144,edge);
    dot(r*.58*cos(a),r*.58*sin(a),r*.102,ink)
   }
   dot(0,0,r*.26,edge);dot(0,0,r*.19,ink);dot(0,0,r*.125,'#8dc6dd');
   line(0,-r*.32,0,-r*.67,white,6);dot(0,-r*.68,4.4,white);c.restore()
  }
  const u=t*TAU;
  gear(190+ra,174,s.drive,ra,u,'#ffb43c','#ffda7c');
  gear(572-rb,174,s.driven,rb,PI+PI/s.driven-u/m.ratio,'#12acbd','#62f9da');
  label('MOTOR',94,106,gold);label(s.drive+' teeth',94,151,white,24);label('60 rpm',94,191,gold,23);
  label('WHEEL',666,106,mint);label(s.driven+' teeth',666,151,white,24);label(N(m.rpm)+' rpm',666,191,mint,23);
  tag('3 N·m',94,251);tag(N(m.torque,2)+' N·m',666,251)
 }else if(i===6){
  const phase=min(10,t%12),charge=max(0,min(m.b.capacity,m.start+m.net*phase)),pc=charge/m.b.capacity;
  board();
  if(s.lit){
   for(let j=0;j<12;j++){
    const u=j*PI/6+t*.35;line(134+39*cos(u),73+39*sin(u),134+49*cos(u),73+49*sin(u),gold,5)
   }
   dot(134,73,31,gold);dot(128,68,22,'#fff8a4')
  }else{
   for(let j=0;j<4;j++)dot(95+j*24,79-17*sin(j),31,'#91a7c7');
   tag('Shade',133,98)
  }
  pulse(211,179,308,179,m.solar>0);
  pulse(466,179,571,179,!!s.draw&&(charge>0||m.solar>0));
  box(62,136,152,90,'#afdeee',8);box(67,141,142,80,'#123367',4);
  for(let j=0;j<5;j++)for(let n=0;n<3;n++)box(71+j*27,144+n*25,25,23,s.lit&&m.solar?'#2a8ae7':'#23508d',2);
  tag(m.solar+' W',136,270,gold);
  box(360,80,40,24,'#dffbff',5);box(306,94,148,165,'#c5f8ff',15);box(312,100,136,153,ink,10);
  if(pc>.001)box(319,246-139*pc,122,139*pc,grad(106,118,'#80ffe0','#00c197'),5);
  tag(round(pc*100)+'%',380,175);tag(N(charge)+' J',380,288,mint);
  const intense=s.draw?(charge>0?1:min(1,m.solar/s.draw)):0;
  if(intense){dot(625,165,76,'rgba(255,227,94,'+.19*intense+')');dot(625,165,62,'rgba(254,229,125,'+.35*intense+')')}
  dot(625,164,50,intense?gold:'#668ca9');dot(625,161,46,intense?'#fff5b4':'#85a9bc');
  line(607,159,621,208,ink,4);line(643,159,629,208,ink,4);line(607,159,643,159,ink,3);
  for(let j=0;j<3;j++)box(605,201+j*10,40,9,'#82b2c9',3);
  tag('Load  '+s.draw+' W',625,270);tag(N(phase)+' s',380,44)
 }else{
  board();const c1=m.signal?mint:'#b7c8df',v=s.op==='<'?'below':'above';
  const f=(x,n,txt,tone)=>{
   box(x-97,91,194,163,'#052642',21);box(x-92,96,184,153,'#0c4169',18);
   label(n,x,118,tone,19);label(txt,x,218,white,22)
  };
  pulse(223,169,289,169,true);pulse(470,169,541,169,m.signal);
  f(130,'SENSOR',m.value+' '+m.sensor.unit,aqua);
  f(380,'IF',v+' '+s.limit+' '+m.sensor.unit,gold);
  f(630,'THEN',['Light','Boost','Lift'][s.output],c1);
  c.beginPath();c.arc(130,192,42,PI,TAU);c.lineWidth=8;c.strokeStyle=aqua;c.stroke();
  const u=PI*(1.5+s.sample*.29);line(130,192,130+34*cos(u),192+34*sin(u),gold,5);dot(130,192,6,white);
  label(s.op,380,165,gold,62);dot(630,168,30,m.signal?'#52ffae44':'#011f41');dot(630,168,23,c1);label(m.signal?'1':'0',630,169,ink,30);
  label('Read '+m.sensor.name.toLowerCase(),130,56,white,21);label('Compare',380,56,white,21);label(m.signal?'Request action':'Stay manual',630,56,c1,21);
  const z=277;poly([[630,259],[630,z+18],[130,z+18],[130,265]],'#659eb5',true,4);poly([[130,254],[119,271],[141,271]],'#659eb5');
  for(let j=0;j<10;j++)dot(630-((t*.5+j*.1)%1)*500,z+18,3,aqua);
  tag('Repeat',380,295,mint)
 }
}

return {drawLab}})();
modules.lab=(()=>{
const {science}=modules.experiments;
const {physics}=modules.physics;
const {machines}=modules.machines;
const {tech}=modules.engineering;
const {drawLab}=modules.labArt;

const button=(id,label,style='',attrs='')=>'<button data-do="wk-lab-'+id+'" class="'+style+'" '+attrs+'>'+label+'</button>';
const art=[
 '<path d="M4 8h17l4 4v7H4z"/><path d="M1 12h9M4 16h6M16 5h10M22 1l4 4-4 4"/><circle cx="9" cy="21" r="3"/><circle cx="21" cy="21" r="3"/>',
 '<path d="M3 13h22l-5 7H8zM14 2v10H5zM18 5v4h5zM1 24q3 3 6 0t6 0 6 0 6 0"/>',
 '<path d="M14 2q-3 2-3 9L2 17v3l9-2 1 4-4 3h12l-4-3 1-4 9 2v-3l-9-6Q17 4 14 2Z"/>',
 '<path d="M5 26h18M10 23l10-4-12-4 12-4-10-4M7 4h14M14 1v3"/>',
 '<path d="M2 12l24-4M14 12l-6 12h12z"/><rect x="3" y="5" width="6" height="6" rx="1"/><circle cx="21" cy="4" r="3"/>',
 '<circle cx="14" cy="14" r="9"/><circle cx="14" cy="14" r="3"/><path d="M14 1v4m0 18v4M1 14h4m18 0h4M5 5l3 3m12 12 3 3M5 23l3-3M20 8l3-3"/>',
 '<path d="M17 1 5 16h8l-1 11 12-16h-9z"/>',
 '<path d="m8 6-7 8 7 8M20 6l7 8-7 8M17 3l-6 22"/>'
];
const svg=path=>'<svg viewBox="0 0 28 28" aria-hidden="true">'+path+'</svg>';
const marks=['fish','kai','roxy','humpty','brine'];
const flask=svg('<path d="M9 2h10M11 3v8L4 22q-2 4 3 4h14q5 0 3-4l-7-11V3M8 16q3-2 6 0t6 0"/><circle cx="14" cy="21" r="1"/>');
const noExtra=[{}, {float:0},{kit:0},{spring:0},{},{},{panels:0},{}];
const marker=svg('<path d="M18 3l7 7M7 14 17 4l7 7-10 10M5 12l11 11M11 18l-8 8"/>');
const pauseIcon=svg('<path d="M10 6v16M18 6v16" stroke-width="4"/>');
const playIcon=svg('<path d="m8 5 14 9-14 9z" fill="currentColor"/>');
const restart=svg('<path d="M5 10a10 10 0 1 1 0 9M4 3v8h8"/>');
const teach=['Roxy','Kai','Fishman','Humpty','Godzilla','Kai','Roxy','Fishman'];
const teacher=[2,1,0,3,4,1,2,0];
const count=x=>x.toString(2).split('1').length-1;
function intro(a){
 const n=tech.templates.findIndex((v,i)=>tech.padGrid(tech.pattern(i)).join()===tech.padGrid(a.grid).join());
 if(!a.arms.length)return 'Cockpit';
 return n<0?'My build':tech.templates[n][0]
}
function clampIndex(i,n){return Math.max(0,Math.min(n-1,i))}
function claimText(add){
 const pcs=[];
 for(const n of new Set(add))pcs.push(add.filter(k=>k===n).length+' × '+tech.parts[n][0]);
 return pcs.join('  +  ')
}
// A lab is local to one Workshop session. The notebook and the one explicitly
// installed rule are the only lab state written into each pilot's save.
class ScienceLab{
 constructor(host){
  this.host=host;this.el=host.find('#wkLab');this.seats=[0,1].map(()=>({topic:0,states:[],pins:[],math:false}));
  this.reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  this.preview=host.find('.wkHolo canvas')
 }
 get i(){return this.session.topic}
 get slot(){return this.host.g.s.tech.slots[this.host.seat]}
 get seals(){return this.host.g.s.tech.seals}
 get state(){return this.session.states[this.i]}
 get pin(){return this.session.pins[this.i]}
 enter(selected){
  const h=this.host;
  h.reset();h.help='lab';h.el.classList.add('labOpen');this.el.hidden=false;
  this.session=this.seats[h.seat];
  if(selected!==undefined)this.session.topic=selected;
  this.base=tech.stats(h.draft.grid);
  this.change(this.i)
 }
 exit(){
  const h=this.host;this.release();this.el.hidden=true;this.el.replaceChildren();
  h.el.classList.remove('labOpen');h.help=false;h.cursor=null;h.el.scrollTop=0;h.refresh();
  if(h.pad)h.focus('lab')
 }
 release(){if(this.car)machines.dispose(this.car);this.car=this.sprite=this.stage=null}
 defaults(){
  const d=science.initial(this.i,this.base,this.slot);
  if(!science.evaluate(this.i,d,this.base,this.seals))Object.assign(d,noExtra[this.i]);
  return d
 }
 change(n){
  this.session.topic=n;
  if(!this.state||!science.evaluate(n,this.state,this.base,this.seals))this.session.states[n]=this.defaults();
  this.paused=this.reduced;this.feedback=null;this.render('topic'+n,true)
 }
 explore(){
  const mask=1<<this.i;
  if(this.slot.explored&mask)return;
  this.slot.explored|=mask;this.host.savePlan();this.host.fx('bell')
 }
 makeModel(){
  const m=this.model=science.evaluate(this.i,this.state,this.base,this.seals);
  this.challenge=science.predict(m,this.seals);
  return m
 }
 controls(m){
  const rows=m.rows.map(r=>{
   const strip='<div class="labChoice"><b>'+r.name+'</b><div>'+r.options.map((o,j)=>
    button('set-'+r.key+'-'+j,o.label,'labCell','aria-pressed="'+(o.value===this.state[r.key])+'"'+(o.off?' disabled':''))
   ).join('')+'</div></div>';
   if(r.key!=='op')return strip;
   const {sensor,s}=m,levels=sensor.levels;
   return strip+'<div class="labThreshold"><b>Limit</b>'+button('minus','−','','aria-label="Lower limit"'+(s.limit<=levels[0]?' disabled':''))+'<strong>'+s.limit+' '+sensor.unit+'</strong>'+button('plus','+','','aria-label="Raise limit"'+(s.limit>=levels.at(-1)?' disabled':''))+'</div>'
  });
  return '<div class="labKnobs">'+rows.join('')+'</div>'
 }
 fitBar(m){
  if(this.i===7){
   const same=this.slot.rule&&JSON.stringify(m.rule)===JSON.stringify(this.slot.rule);
   const p='P'+(this.host.seat+1);
   const old=this.slot.rule,flag=old?physics.sensors[old.sensor].name+' '+(old.op==='<'?'below':'above')+' '+old.limit+' '+physics.sensors[old.sensor].unit+' · '+physics.actions[old.output]:'';
   return '<div class="labTransfer"><span>'+(old?'On '+p+' · '+flag:'Test only · '+p+' is manual')+'</span>'+
    (old?button('unplug','Unplug','labQuiet'):'')+(!same?button('install',old?'Update rule':'Fit to '+p,'labGo'):'')+'</div>'
  }
  if(![1,2,3,6].includes(this.i))return '';
  const can=tech.validGrid(m.grid,this.host.inventory);
  if(!m.add.length)return '<div class="labTransfer"><span>Trial parts stay in the lab until you fit them.</span></div>';
  return '<div class="labTransfer"><span>'+(can?'Trial · '+claimText(m.add):!m.b.connected||m.b.misplaced?'Test only · Connect the parts first.':'Test only · Find more parts to fit this.')+'</span>'+
    (can?button('fit','Fit to build','labGo'):'')+'</div>'
 }
 quiz(m){
  const a=this.feedback,ask=m.ask;
  return '<div class="labPredict"><span class="face reactive '+marks[teacher[this.i]]+'" data-mood="'+(a?'delight':'wonder')+'" aria-hidden="true"></span>'+
   '<div class="labPrompt" aria-live="polite"><b>'+(a?(a.ok?'You called it!':'Look what happened'):'Predict with '+teach[this.i])+'</b>'+
   '<span>'+(a?a.change+' '+a.why:ask.text)+'</span></div><div class="labAnswers">'+
   (a?button('another','Try again','labQuiet'):this.challenge.choices.map((txt,j)=>button('guess'+j,txt,'labAnswer')).join(''))+'</div></div>'
 }
 render(target,reset=false,keepTime=false){
  const host=this.host,m=this.makeModel(),i=this.i,pin=this.pin;
  const prev=host.el.scrollTop,focused=host.el.contains(document.activeElement);
  const old=this.stage;
  if(!keepTime){this.t=this.paused?this.showTime():0;this.next=0}
  const pinLabel=pin?'Unpin':'Pin readings';
  const base=(i===5?'Gear bench':i===7?'Sensor test':intro(this.base)+' · '+this.base.m+' kg');
  const readout=m.metrics.map((v,j)=>'<div><span>'+v.label+'</span><strong>'+v.text+'</strong>'+
    (pin?'<small>Pin · '+pin.metrics[j].text+'</small>':'')+'</div>').join('');
  const math=this.session.math;
  const hero=host.g.party[host.seat].kind;
  const header='<header class="labHead"><h2 id="labHeading">'+flask+'Science Lab</h2><span class="labPilot"><i class="face reactive '+marks[hero]+'" data-mood="delight"></i>P'+(host.seat+1)+'</span><span class="labDone">'+count(this.slot.explored)+' / 8 explored</span>'+button('back','Back to build','labBack')+'</header>';
  const tabs='<nav class="labTabs" aria-label="Experiments">'+science.topics.map((v,j)=>button('topic'+j,svg(art[j])+v+(this.slot.explored&(1<<j)?'<i aria-label="Explored">✓</i>':''),'labTab','aria-pressed="'+(i===j)+'"')).join('')+'</nav>';
  const tools='<div class="labTools"><b>'+base+'</b>'+button('pin',marker+pinLabel,'labText','aria-pressed="'+!!pin+'"')+button('play',this.paused?playIcon:pauseIcon,'labIcon','aria-label="'+(this.paused?'Play animation':'Pause animation')+'"')+button('replay',restart,'labIcon','aria-label="Replay experiment"')+'</div>';
  const demo='<div class="labDemo">'+tools+'<canvas class="labScene" width="1140" height="525" role="img" aria-label="'+m.title+' '+m.metrics.map(v=>v.label+' '+v.text).join(', ')+'"></canvas><div class="labReadings" aria-live="polite">'+readout+'</div></div>';
  const title='<div class="labTitle"><h3>'+m.title+'</h3>'+button('reset','Reset','labText')+'</div>';
  const info='<div class="labSide">'+title+'<p class="labTip">'+m.tip+'</p>'+this.controls(m)+
   '<div class="labGuide">'+m.guide+'</div>'+this.fitBar(m)+'</div>';
  const maths='<div class="labMath"><div class="labMathHead">'+button('math',(math?'Hide':'Show')+(i===7?' the code':' the maths'),'labQuiet','aria-expanded="'+math+'"')+
   '<span>'+(math?'':pin?'Pinned readings stay as you change the test or edit your build.':i===7?'Your sensor rule only runs on rides if you fit it.':'Pin a result, then change one thing to compare.')+'</span></div>'+
   (math?'<div class="labDetail"><b>'+m.formula.replaceAll('<','&lt;')+'</b><span>'+m.detail+'</span><div class="labExample"><strong>'+m.example[0]+'</strong> '+m.example[1]+'</div></div>':'')+'</div>';
  this.el.innerHTML=header+tabs+'<div class="labLayout'+(i===7?' code':'')+'">'+demo+info+'</div>'+this.quiz(m)+maths;
  this.stage=host.find('.labScene');
  if(old){this.stage.replaceWith(old);old.setAttribute('aria-label',this.stage.getAttribute('aria-label'));this.stage=old}
  this.draw(0,true);
  host.el.scrollTop=reset?0:prev;
  host.cursor=null;
  let b=host.by('lab-'+target);if(!b||b.disabled)b=host.by('lab-topic'+i);
  if(host.pad)host.focus(b.dataset.do.slice(3));
  else if(focused)b.focus({preventScroll:true});
  if(target==='math'&&math)host.find('.labDetail').scrollIntoView({block:'nearest'});
  if(reset)host.el.scrollTop=0
 }
 select(id){
  const h=this.host,i=this.i,m=this.model;
  if(id==='back')return this.exit();
  if(id.startsWith('topic'))return this.change(+id.slice(5));
  if(id==='math'){this.session.math=!this.session.math;return this.render(id,false,true)}
  if(id==='pin'){this.session.pins[i]=this.pin?null:m;h.fx('pop');return this.render(id,false,true)}
  if(id==='play'){this.paused=!this.paused;return this.render(id,false,true)}
  if(id==='replay'){this.paused=false;this.t=0;return this.render(id)}
  if(id==='reset'){
   this.session.states[i]=this.defaults();this.feedback=null;this.session.pins[i]=null;
   return this.render(id)
  }
  if(id==='fit'&&m.add.length&&tech.validGrid(m.grid,h.inventory)){
   h.remember();h.draft.grid=m.grid.slice();h.held=-1;h.tab=Number(m.add[0]>9);
   h.draft.part=m.add[0];h.deck=Number(m.grid.slice(25).some((n,j)=>n!==this.base.grid[25+j]));
   this.session.states[i]=null;this.explore();this.exit();h.fx('win');
   h.find('.wkNote').textContent='Fitted '+claimText(m.add)+'. Use Undo to take them off.';return
  }
  if(i===7&&(id==='install'||id==='unplug')){
   this.slot.rule=id==='install'?physics.validate(this.state):null;
   const p=h.g.party[h.seat];if(p.rig)p.rig.logic=null;
   this.explore();h.savePlan();h.fx(id==='install'?'win':'pop');
   return this.render(id==='install'?'unplug':'install',false,true)
  }
  if(id==='another'){
   if(this.feedback)this.session.states[i]={...this.feedback.before};
   this.feedback=null;this.session.pins[i]=null;return this.render('guess0')
  }
  if(id.startsWith('guess')){
   const {after,correct,change}=this.challenge;
   this.feedback={ok:correct===+id.slice(5),why:m.ask.why,change,before:{...this.state}};
   this.session.pins[i]=m;this.session.states[i]={...after.s};
   this.explore();h.fx(this.feedback.ok?'win':'pop');return this.render('another')
  }
  if(id.startsWith('set-')){
   const [,key,n]=id.split('-'),option=m.rows.find(r=>r.key===key)?.options[+n];
   if(!option||option.off)return;
   this.state[key]=option.value;
   if(key==='sensor')this.state.limit=[10,50,5][option.value]
  }else if(i===7&&(id==='minus'||id==='plus')){
   const a=m.sensor.levels;this.state.limit=a[clampIndex(a.indexOf(this.state.limit)+(id==='plus'?1:-1),a.length)];
   if(this.state.limit===a[0])id='plus';if(this.state.limit===a.at(-1))id='minus'
  }else return;
  this.feedback=null;this.explore();this.render(id)
 }
 showTime(){return [2,1.6,1.16,1.43,1,0,10,0][this.i]}
 draw(dt,force=false){
  if(!this.stage||!force&&this.paused)return;
  this.t+=this.paused?0:dt;
  if(!force&&this.next>this.t)return;
  this.next=this.t+.033;
  const m=this.model,host=this.host;
  if(this.i<5){
   const key=m.grid.join()+':'+this.i;
   if(this.tag!==key||!this.car){
    if(this.car)machines.dispose(this.car);
    this.car=machines.craft(m.b,host.seat);this.tag=key;this.rot=-1
   }
   if(this.t>=this.rot||force){
    const t=this.t,a=m.b,k=this.i;
    machines.animate(this.car,t*4,k===0?m.v:3,t,k===2);
    host.view.show(this.car,k===4?0:-1.19,a.span===2?11.8:a.roof?8.7:7.5,k===4?.32:.41,a.roof?1.12:.72);
    const {pix,w,h}=host.view.renderer;
    if(!this.sprite||this.sprite.key!==key){
     let l=w,r=0,b=0,u=h;
     for(let j=0;j<pix.length;j++)if(pix[j]>>>24){l=Math.min(l,j%w);r=Math.max(r,j%w);u=Math.min(u,Math.floor(j/w));b=Math.max(b,Math.floor(j/w))}
     const rect=r>l?[Math.max(0,l-3),Math.max(0,u-3),r-l+7,b-u+7]:[0,0,w,h];
     this.sprite={img:this.preview,rect,key}
    }
    this.rot=t+(k===4?100:.081)
   }
  }
  drawLab(this.stage,m,this.t,this.sprite,this.pin)
 }
}

return {ScienceLab}})();
modules.workshop=(()=>{
const {ScienceLab}=modules.lab;
const {tech}=modules.engineering;
const {machines}=modules.machines;
const {names}=modules.ocean;
const {templates,parts,stats,kind,pattern}=tech;
const partImage=k=>'<i class="partArt" style="--art:'+k*100/(parts.length-1)+'%"></i>';
const glyph=(id)=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const button=(id,txt,cls='')=>'<button data-do="wk-'+id+'" class="'+cls+'">'+txt+'</button>';
const stat=(key,n,c='')=>'<span class="'+c+'"><b>'+n+'</b>'+key+'</span>';
const arrow=v=>'<i class="motor" style="transform:rotate('+tech.rotation(v)*90+'deg)"></i>';
const flask='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8m-7 0v7L3 19q-1 3 2 3h14q3 0 2-3L15 9V2M7 14q3-2 5 0t5 0"/><circle cx="11" cy="18" r=".7"/></svg>';
const directions=['forward','right','back','left'];
function focusable(panel){return Array.from(panel.querySelectorAll('button[data-do]')).filter(o=>!o.disabled&&o.offsetWidth)}
// Each seat has a separate undo stack. A draft cannot change a moving vehicle
// while inspecting it, or destroy the saved custom design when hiring a buggy.
class Workshop{
 constructor(panel,g,seat,part,finish,fx,pad,savePlan){
  this.el=panel;this.g=g;this.savePlan=savePlan;this.seat=seat;this.finish=finish;this.fx=fx;this.pad=pad;this.fresh=part;
  this.inventory=tech.stock(g.s.tech);this.t=0;this.angle=-.61;this.held=-1;this.highlight=null;this.deck=0;this.tab=part>9?1:0;
  this.plans=g.party.map(p=>{
   const saved=g.s.tech.slots[p.id];
   return {grid:tech.padGrid(p.rig?.a.grid||saved.grid),pack:p.rig?.pack??saved.pack,history:[],part:part||3}
  });
  this.panel();this.refresh();
  if(pad)this.focus('cell7')
 }
 get draft(){return this.plans[this.seat]}
 find(selector){return this.el.querySelector(selector)}
 by(id){return this.find('[data-do="wk-'+id+'"]')}
 panel(){
  const p=this.el;
  p.className='bench';
  p.innerHTML='<header class="wkHead"><h2 id="heading">'+glyph('build')+'Workshop</h2><div class="wkTabs">'+
   this.g.party.map(q=>button('seat'+q.id,'P'+(q.id+1)+' · '+names[q.kind])).join('')+'</div>'+
   button('lab',flask+'Science Lab','wkHelp labLink')+button('plans','Blueprints','wkHelp')+button('help','Guide','wkHelp')+button('close',glyph('close'),'wkClose')+'</header>'+
   '<div class="wkMain"><section class="wkParts"><div class="wkLabel"><div class="wkPair">'+button('tab0','Basics')+button('tab1','Advanced')+'</div><span id="supply"></span></div>'+
   '<div class="wkTray">'+parts.map((p,k)=>p?button('part'+k,partImage(k)+'<b>'+p[0]+'</b><span></span>','wkPart'):'').join('')+
   '</div><div class="wkInfo"></div></section>'+
   '<section class="wkBoard"><div class="wkLabel"><div class="wkPair">'+button('deck0','Chassis')+button('deck1','Upper')+'</div><b>FRONT</b></div>'+
   '<div class="wkDock">'+pattern(-1).map((_,j)=>button('cell'+j,'','socket')).join('')+'</div>'+
   '<div class="wkTools">'+button('rotate','Rotate')+button('remove','Remove')+button('undo','Undo')+button('mirror','Mirror')+button('clear','Clear')+'</div></section>'+
   '<section class="wkLive"><div class="wkLabel">Preview <span id="wkMode"></span></div>'+
   '<div class="wkHolo"><canvas aria-label="Drag to turn your creation"></canvas><span>Drag to turn</span></div>'+
   '<div class="wkData"></div><div class="wkNote" role="status"></div></section></div>'+
   '<div class="wkSketch"><b>Designs</b>'+templates.map(([name],n)=>button('plan'+n,name)).join('')+button('mine','My build')+'</div>'+
   '<footer class="wkEnd"><span class="wkHint"></span><div>'+button('controllers','Controllers','blue')+button('save','Save kart','blue')+button('wear','Wear pack','blue')+button('ride','Ride now','gold')+button('rider','Rider World','gold')+'</div></footer>'+
   '<section id="wkLab" aria-labelledby="labHeading" hidden></section><section id="wkPlans" hidden></section><section id="wkTests" hidden><h3>Science Lab</h3><p>Choose Science Lab, press L or use Xbox View. Try any experiment, pin the readings and change one thing. Show the maths explains how it works. Predict with a hero to test a change. Experiments never cost stars. Your draft stays the same unless you choose Fit to build.</p><p>In Code, make a sensor rule and test it. Fit it to your pilot to run it on rides. Unplug turns it off. Xbox LB and RB change experiments, X pins, Y shows the maths and B returns. On a keyboard use Q and E to change experiments and Esc to return.</p><h3>Field tests</h3><span>Earn two stars for every hero each time you pass a new test.</span>'+
   '<div class="wkTrials">'+tech.trials.map((n,j)=>'<div>'+partImage([1,2,4,8][j])+'<b>'+n+'</b><em>'+((this.g.s.tech.badges&(1<<j))?'Passed':'★ 2')+'</em></div>').join('')+
   '</div><h3>Building on two levels</h3><p>Chassis holds the wheels, tracks, springs, floats and water jets. Use Upper to fit more parts. Join decks with at least one vertical pair. The ghosted icons show the other deck. Tap Mirror to flip the whole design. Save up to three blueprints per pilot.</p>'+
   '<p>Advanced parts include tracks for slopes, jets for the sea, wings for speed-dependent lift, solar panels, rockets and a stabilising gyro. A covered panel produces no power. A heavy upper deck increases lean. A gyro helps hold your altitude on the sky route. Keyboard shortcuts include D to change deck and T to change tray.</p><h3>Build and pilot</h3><p>Drag a part onto the grid or tap the part and then a socket. Connect each part to the centre along an edge. Select an installed part to move, rotate or remove it. Arrows point the way motors push or turrets fire.</p>'+
   '<p>Use a design as a starting point. Ride now drives your machine. Wear pack fits a smaller version to your back and keeps your normal jumps. Save kart stores this player’s build. Select another player to build their kart, then choose Rider World. Tap nearby parts or press Use to expand both kits. Teal diamonds on the mini-map mark spares. Orange diamonds mark rides.</p>'+
   '<p>Move to steer, Dash to boost, Jump for springs, or hold Jump for rotors. Release to recharge. Use parks a vehicle when there’s no other prompt. Portals pack your ride away. Open Workshop to deploy it again.</p>'+
   '<p>Xbox · Select with A, cycle parts with LB / RB, rotate with Y, remove with X and ride with Menu. Keyboard · Arrows and Enter, R rotates, Delete removes. Press Esc to return.</p>'+
   button('return','Back to workshop','gold')+'</section>';
  this.by('close').setAttribute('aria-label','Close workshop');
  this.view=machines.viewer(this.find('canvas'),500,327);
  this.by('lab').setAttribute('aria-label','Science Lab');
  this.lab=new ScienceLab(this);
  p.onpointerdown=e=>this.down(e);p.onpointermove=e=>this.move(e);
  p.onpointerup=e=>this.up(e);p.onpointercancel=()=>this.reset();
  p.oncontextmenu=e=>{e.preventDefault();const n=this.index(e.target);if(n>=0)this.turn(n)}
 }
 refresh(message=''){
  const d=this.draft,a=this.stats=stats(d.grid),links=tech.linked(d.grid);
  const marker=this.held>=0?kind(d.grid[this.held]):d.part;
  const connected=a.connected,valid=connected&&a.arms.length&&!a.misplaced;
  for(let i=0;i<2;i++){
   for(const [name,value] of [['deck',this.deck],['tab',this.tab]]){
    const button=this.by(name+i);button.classList.toggle('sel',i===value);button.setAttribute('aria-pressed',i===value)
   }
  }
  this.find('.wkTray').classList.toggle('second',!!this.tab);
  this.g.party.forEach(p=>this.by('seat'+p.id).classList.toggle('chosen',p.id===this.seat));
  for(let k=1;k<parts.length;k++){
   const el=this.by('part'+k),n=this.inventory[k]-a.count[k];
   el.hidden=Number(k>9)!==this.tab;
   el.classList.toggle('chosen',this.held<0&&k===marker);el.classList.toggle('dry',n<=0);
   el.querySelector('span').textContent=n;el.setAttribute('aria-label',parts[k][0]+', '+n+' available')
  }
  this.find('#supply').textContent='All parts available';
  this.find('#wkMode').textContent='P'+(this.seat+1)+' · '+a.arms.length+' / 48';
  this.by('save').textContent='Save P'+(this.seat+1)+' kart';
  this.by('rider').textContent=this.raceEdit?'Back to race':'Rider World';
  for(let j=0;j<25;j++){
   const index=j+25*this.deck,q=this.by('cell'+j),v=d.grid[index],k=kind(v),other=kind(d.grid[j+25*(1-this.deck)]);
   const nearby=links.has(j+25*(1-this.deck))||[j-5,j+5,...(j%5!==0?[j-1]:[]),...(j%5!==4?[j+1]:[])].some(n=>n>=0&&n<25&&links.has(n+this.deck*25));
   q.className='socket'+(v?' mounted':'')+(this.held===index?' chosen':'')+(j===12?' helm':'')+(nearby?' valid':'')+(v&&(!links.has(index)||this.deck&&[1,2,5,10,11].includes(k))?' loose':'');
   q.innerHTML=j===12?partImage(0):v?partImage(k)+(tech.rotatable(k)?arrow(v):''):other?'<div class="otherDeck">'+partImage(other)+'</div><span>+</span>':'<span>+</span>';
   q.setAttribute('aria-label',j===12?'Cockpit':(this.deck?'Upper row ':'Chassis row ')+(Math.floor(j/5)+1)+' column '+(j%5+1)+(k?' · '+parts[k][0]+' '+directions[tech.rotation(v)]:' · Empty'))
  }
  this.by('rotate').disabled=this.held===-1||!tech.rotatable(marker);
  this.by('remove').disabled=this.held===-1;
  this.by('undo').disabled=!d.history.length;
  for(const id of ['ride','wear','save','rider'])this.by(id).disabled=!valid;
  for(const id of ['ride','wear'])this.by(id).disabled=!valid||this.g.party[this.seat].garageOnly;
  const info=parts[marker]||parts[3];
  const activity=[0,5,1,0,2,3,6,7,0,7,5,1,2,6,0,4][marker]||0;
  const topic=['Push','Float','Flight','Springs','Balance','Gears','Power','Code'][activity];
  this.find('.wkInfo').innerHTML='<b>'+info[0]+' · '+info[1]+' kg '+button('learn'+activity,flask+topic,'wkExplore')+'</b> '+info[3]+' Rider World · '+['','More grip','Faster on water','More lift with wings','Extra lift with fan and wing','Higher jumps and quicker trap recovery','Longer boosts','Wider pickup range','Trap protection','Faster firing','More grip and trap resistance','Water speed','Flight with fans and slower descent','Boost recharge when exposed','Extra boost thrust','Steadier handling'][marker||3]+'.';
  const rule=this.g.s.tech.slots[this.seat].rule;
  this.by('lab').classList.toggle('hasRule',!!rule);
  const yes=ok=>ok?'good':'';
  this.find('.wkData').innerHTML=stat('Mass',a.m+' kg')+stat('Float max',a.buoy+' kg',yes(a.buoy>=a.m))+stat('Rotor max',a.lift+' kg',yes(a.lift>a.m))+stat('Charge',a.capacity)+stat('Solar','+'+(a.solar*tech.physics.solarRate(this.g.s.tech.seals))+'/s',yes(a.solar))+stat('Rider flight',a.climb?a.climb.toFixed(1)+' m/s':'Fan + wing',yes(a.climb));
  const warn=!valid||a.rotors&&a.lift<=a.m||a.floats&&a.buoy<a.m;
  const text=a.misplaced?'Move tracks, wheels, springs, jets and floats to the chassis.':!connected?'Join the red parts to the cockpit.':!a.arms.length?'Start next to the cockpit.':
   a.shaded?'A covered solar panel cannot charge.':a.rotors&&a.lift<=a.m&&!a.wings?'Too heavy to fly. Add rotors or take parts off.':
   a.floats&&a.buoy<a.m?'Too heavy to float. Add floats or remove heavy parts.':
   Math.abs(a.moment)>.45||Math.abs(a.wheelMoment)>.75?'Uneven thrust will turn your ride.':
   a.fans&&!a.fx&&!a.fz?'Those fans cancel each other out.':
   a.wings?'Wings lift at speed. '+(a.rotors?'Hold Jump to climb.':'Accelerate and hold Jump.'):a.tracks>=2?'Mountain ready. Hold the trail on steep drops.':a.jets?'Water jet drive. Use the blue lanes in Needle Strait.':
   a.rotors?'Hold Jump to climb. Release to recharge.':
   a.floats&&a.wheels?'Land and water ready. Dash for a burst of speed.':
   a.floats?'Ready to float. Fit fans to pick up speed.':
   a.wheels?'Land ready. Press Dash to boost.':'Try wearing this build as a pack.';
  const note=this.find('.wkNote');note.textContent=message||text;note.classList.toggle('warn',!!(message||warn));
  this.find('.wkHint').textContent=this.pad?'A · Place    LB / RB · Parts    Y · Rotate    X · Remove    Menu · Ride':
   this.held>=0?'Tap another socket to move the part, or choose Rotate or Remove.':
   this.fresh?'New '+parts[this.fresh][0].toLowerCase()+' for both players! Tap a glowing socket to attach it.':
   'Drag parts onto the grid, or tap a part and then a socket.';
  templates.forEach((v,n)=>this.by('plan'+n).classList.toggle('matched',tech.padGrid(pattern(n)).join()===d.grid.join()));
  if(this.vehicle)machines.dispose(this.vehicle);
  this.vehicle=machines.craft(a,this.seat);this.nextFrame=0;this.draw(0);
  if(this.cursor&&this.pad)this.focus(this.cursor)
 }
 draw(dt){
  if(this.help==='lab')return this.lab.draw(dt);
  this.t+=dt;
  if(this.t<this.nextFrame||this.help)return;
  this.nextFrame=this.t+.049;
  const a=this.stats;
  machines.animate(this.vehicle,this.t*2,4,this.t,!!a.rotors);
  this.view.show(this.vehicle,this.angle+.075*Math.sin(this.t),a.span===2?11.27:a.roof?8.51:7.08,.61,a.roof?1.154:.692)
 }
 focus(id){
  const el=this.by(id);if(!el||el.disabled||!el.offsetWidth)return;
  this.el.querySelectorAll('.picked').forEach(b=>b.classList.remove('picked'));
  this.cursor=id;el.classList.add('picked');el.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 navigate(x,y){
  this.pad=true;
  const origin=this.by(this.cursor);
  if(!origin||!origin.offsetWidth)return this.focus(this.help==='lab'?'lab-topic'+this.lab.i:this.help?'return':'cell7');
  const box=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
  let best=Infinity,which;
  const [u,v]=box(origin);
  for(const el of focusable(this.el)){
   const [px,py]=box(el),dx=px-u,dy=py-v,along=dx*x+dy*y;
   if(along<6)continue;
   const offset=Math.abs(dx*y-dy*x);
   const score=along+offset*2.7;
   if(score<best){best=score;which=el}
  }
  if(which)this.focus(which.dataset.do.slice(3))
 }
 remember(){
  const d=this.draft;
  d.history.push({grid:d.grid.slice(),pack:d.pack});if(d.history.length>36)d.history.shift();
  this.fresh=null;this.fx('pop')
 }
 rotateHere(){this.turn(this.held>=0?this.held:this.cursorCell())}
 turn(n){
  const a=this.draft.grid;if(n<0||!tech.rotatable(kind(a[n])))return;
  this.remember();a[n]=tech.encode(kind(a[n]),tech.rotation(a[n])+1);this.held=n;this.refresh()
 }
 remove(n){
  if(n<0||!this.draft.grid[n])return;
  this.remember();this.draft.grid[n]=0;this.held=-1;this.refresh()
 }
 attach(n,k,src=-1){
  const d=this.draft,grid=d.grid;
  if(n%25===12||n<0)return this.refresh('The cockpit stays in the centre.');
  if(src===n)return;
  if(src<0&&this.stats.count[k]>=this.inventory[k]&&kind(grid[n])!==k)return this.refresh('All fitted. Grab another '+parts[k][0].toLowerCase()+' in the world.');
  this.remember();
  if(src>=0)[grid[n],grid[src]]=[grid[src],grid[n]];
  else grid[n]=tech.encode(k);
  this.held=-1;d.part=k;this.refresh()
 }
 blueprints(){
  const slots=this.g.s.tech.slots[this.seat].plans;
  this.help='plans';this.el.classList.add('testsOpen');
  const list=this.find('#wkPlans');list.hidden=false;
  list.innerHTML='<h3>P'+(this.seat+1)+' · Blueprints</h3><p>Store your current machine or load one into the Workshop. Changes apply when you ride, wear or save.</p>'+
   slots.map((grid,i)=>{
    const a=grid?stats(grid):null;
    return '<div class="fileRow"><b>'+['A','B','C'][i]+'</b><span>'+(a?a.arms.length+' parts · '+a.m+' kg · '+a.capacity+' power':'Empty slot')+'</span>'+
     (grid?button('load'+i,'Load','blue'):'')+button('file'+i,grid?(this.replace===i?'Confirm':'Replace'):'Store','gold')+'</div>'
   }).join('')+button('return','Back to workshop','blue');
  this.el.scrollTop=0;
  if(this.pad)this.focus('file0')
 }
 select(id){
  if(this.skip&&performance.now()<this.skip&&id===this.skipId){this.skip=0;return}
  if(id==='controllers'){this.reset();window.FishmanGamepad?.open({player:this.seat+1});return}
  if(this.help==='lab')return this.lab.select(id.slice(4));
  if(id==='lab'||id.startsWith('learn'))return this.lab.enter(id==='lab'?undefined:+id.at(-1));
  if(id==='close')return this.finish('close');
  if(id==='plans'){this.replace=null;return this.blueprints()}
  if(id.startsWith('file')||id.startsWith('load')){
   const i=+id.at(-1),slots=this.g.s.tech.slots[this.seat].plans;
   if(id.startsWith('file')){
    if(!tech.validGrid(this.draft.grid,this.inventory)){
     this.find('#wkPlans p').textContent='Connect your parts and check the chassis before storing.';return
    }
    if(slots[i]&&this.replace!==i){this.replace=i;return this.blueprints()}
    slots[i]=tech.trimGrid(this.draft.grid);this.savePlan();this.replace=null;this.fx('win');return this.blueprints()
   }
   if(!slots[i])return;
   this.remember();this.draft.grid=tech.padGrid(slots[i]);this.held=-1;this.deck=0;
   this.select('return');this.refresh('Blueprint '+['A','B','C'][i]+' loaded.');return
  }
  if(id==='help'||id==='return'){
   this.find('#wkPlans').hidden=true;
   this.help=id==='help';this.find('#wkTests').hidden=!this.help;
   this.el.classList.toggle('testsOpen',this.help);this.el.scrollTop=0;
   if(this.pad){this.focus(this.help?'return':'help');this.el.scrollTop=0}return
  }
  const d=this.draft,n=+id.replace(/\D/g,'');
  if(id.startsWith('tab')||id.startsWith('deck')){
   if(id.startsWith('tab')){this.tab=n;d.part=n?10:3}
   else this.deck=n;
   this.held=-1;this.refresh();return
  }
  if(id==='mirror'){this.remember();this.held=-1;d.grid=tech.reflect(d.grid);this.refresh();return}
  if(id.startsWith('cell')){
   const j=n+25*this.deck;
   if(n===12){this.held=-1;this.refresh();return}
   const installed=d.grid[j];
   if(this.held>=0&&j!==this.held)return this.attach(j,kind(d.grid[this.held]),this.held);
   if(installed){this.held=this.held===j?-1:j;d.part=kind(installed);this.refresh();return}
   return this.attach(j,d.part)
  }
  if(id.startsWith('part')){this.tab=Number(n>9);this.held=-1;this.fresh=null;d.part=n;this.refresh();return}
  if(id.startsWith('seat')){if(!this.g.party[n])return;this.deck=0;this.seat=n;this.tab=Number(this.draft.part>9);this.held=-1;this.fresh=null;this.refresh();return}
  if(id==='rotate')return this.rotateHere();
  if(id==='remove')return this.remove(this.held);
  if(id==='undo'){
   const prev=d.history.pop();if(prev)Object.assign(d,prev);this.held=-1;this.refresh();return
  }
  if(id==='clear'||id==='mine'||id.startsWith('plan')){
   this.remember();this.held=-1;
   this.deck=0;d.grid=tech.padGrid(id==='mine'?this.g.s.tech.slots[this.seat].grid:pattern(id==='clear'?-1:n));
   this.tab=Number(id.startsWith('plan')&&n>=5);d.part=this.tab?10:3;
   d.pack=id==='mine'?this.g.s.tech.slots[this.seat].pack:id==='plan4';
   this.refresh();return
  }
  if(['ride','wear','save','rider'].includes(id)){
   const p=this.g.party[this.seat],pack=id==='wear'||id==='save'&&d.pack;
   if(id==='rider'){
    this.reset();return startRider(this.seat+1)
   }
   if(!this.g.loadRig(p,d.grid,pack,id!=='save'))return this.refresh('Connect every part to the centre first.');
   if(id==='save'){
    this.g.race.choices[this.seat]=-1;
    this.g.race.count=Math.max(this.g.race.count,this.seat+1);
    return this.refresh('P'+(this.seat+1)+' kart saved. Choose another player or open Rider World.')
   }
   this.finish(id,this.seat)
  }
 }
 index(el){const id=el?.closest?.('button')?.dataset.do;return id?.startsWith('wk-cell')?+id.slice(7)+25*this.deck:-1}
 cursorCell(){return this.index(this.by(this.cursor))}
 down(e){
  this.pad=false;this.cursor=null;if(this.help==='lab')return;if(!this.el||this.drag||e.button>0)return;
  const b=e.target.closest('button'),id=b?.dataset.do?.slice(3)||'',src=this.index(e.target);
  const spin=e.target.tagName==='CANVAS';
  const k=src>=0?kind(this.draft.grid[src]):id.startsWith('part')?+id.slice(4):0;
  if(!k&&!spin)return;
  const el=b||e.target;el.setPointerCapture(e.pointerId);
  this.drag={el,x:e.clientX,y:e.clientY,src,k,id,spin,old:this.angle,pointer:e.pointerId}
 }
 move(e){
  const a=this.drag;if(!a||e.pointerId!==a.pointer)return;
  const dx=e.clientX-a.x,dy=e.clientY-a.y;
  if(a.spin){this.angle=a.old-dx*.017;return}
  if(!a.ghost&&Math.abs(dx)+Math.abs(dy)<7)return;
  if(!a.ghost){
   a.ghost=document.createElement('span');a.ghost.className='wkGhost';a.ghost.innerHTML=partImage(a.k);this.el.appendChild(a.ghost)
  }
  a.ghost.style.transform='translate3d('+(e.clientX-34)+'px,'+(e.clientY-34)+'px,0)';
  const n=this.index(document.elementFromPoint(e.clientX,e.clientY));
  this.highlight?.classList.remove('dropping');
  this.highlight=n>=0&&n%25!==12?this.by('cell'+(n%25)):null;this.highlight?.classList.add('dropping')
 }
 reset(){this.highlight?.classList.remove('dropping');this.drag?.ghost?.remove();this.drag=null}
 up(e){
  const a=this.drag;if(!a||e.pointerId!==a.pointer)return;
  if(a.ghost){
   const el=document.elementFromPoint(e.clientX,e.clientY),n=this.index(el);
   this.skip=performance.now()+240;this.skipId=a.id;
   if(n>=0)this.attach(n,a.k,a.src);
   else if(a.src>=0&&el?.closest('.wkTray'))this.remove(a.src)
  }
  this.reset()
 }
 back(){if(this.help==='lab')return this.lab.exit();if(this.help)return this.select('return');if(this.held>=0){this.held=-1;this.refresh();return}this.finish('close')}
 key(code){
  if(code==='Escape')return this.back();
  if(code==='KeyL'&&!this.help)return this.select('lab');
  if(this.help==='lab'){
   if(code==='KeyL')return this.back();
   if(code==='KeyQ'||code==='KeyE')return this.lab.change((this.lab.i+(code==='KeyQ'?7:1))%8);
   if(code==='Enter'||code==='Space')return this.select(this.cursor||'lab-topic'+this.lab.i);
   if(!code.startsWith('Arrow'))return
  }
  if(code==='KeyD'&&!this.help)return this.select('deck'+(1-this.deck));
  if(code==='KeyT'&&!this.help)return this.select('tab'+(1-this.tab));
  if(this.help===true){
   if(['Enter','Space'].includes(code))this.select('return');
   if(['ArrowDown','ArrowUp'].includes(code))this.el.scrollBy({top:code==='ArrowDown'?100:-100});
   return
  }
  const move={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[code];
  if(move)return this.navigate(...move);
  if(code==='KeyR')return this.rotateHere();
  if(code==='Delete'||code==='Backspace')return this.remove(this.held>=0?this.held:this.cursorCell());
  if(code==='Enter'||code==='Space')return this.select(this.cursor||'ride');
  if(code==='KeyB'||code==='KeyY')this.select('seat'+(code==='KeyY'?1:0))
 }
 input(p){
  const h=p.hit;if(!h)return;
  this.pad=true;
  if(this.help==='lab'){
   if(h[1]||h[8])return this.back();
   if(h[4]||h[5])return this.lab.change((this.lab.i+(h[4]?7:1))%8);
   if(h[2])return this.lab.select('pin');
   if(h[3])return this.lab.select('math');
   if(h[0])return this.select(this.cursor||'lab-topic'+this.lab.i);
   if(p.dir){const vertical=h[12]||h[13]||!h[14]&&!h[15]&&Math.abs(p.z)>Math.abs(p.x);this.navigate(vertical?0:p.dir,vertical?p.dir:0)}
   return
  }
  if(h[8]&&!this.help)return this.select('lab');
  if(h[1]||h[8])return this.back();
  if(this.help==='plans'){if(p.dir){const vertical=h[12]||h[13]||Math.abs(p.z)>Math.abs(p.x);this.navigate(vertical?0:p.dir,vertical?p.dir:0)}else if(h[0])this.select(this.cursor||'return');return}
  if(this.help){if(h[0])this.select('return');else if(p.dir)this.el.scrollBy({top:p.dir*100});return}
  if(h[9])return this.select('ride');
  if(h[4]||h[5]){this.select('part'+(1+(this.draft.part+14+(h[5]?1:-1))%15));return}
  if(h[2])return this.remove(this.held>=0?this.held:this.cursorCell());
  if(h[3])return this.rotateHere();
  if(p.dir){const vertical=h[12]||h[13]||!h[14]&&!h[15]&&Math.abs(p.z)>Math.abs(p.x);this.navigate(vertical?0:p.dir,vertical?p.dir:0);return}
  if(h[0])this.select(this.cursor||'cell7')
 }
 destroy(){
  this.lab.release();this.reset();if(this.vehicle)machines.dispose(this.vehicle);
  this.el.onpointerdown=this.el.onpointermove=this.el.onpointerup=this.el.onpointercancel=this.el.oncontextmenu=null
 }
}

return {Workshop}})();
const api=window.FishmanWorkshopBridge,old=window.FishmanWorkshop,tech=modules.engineering.tech;
const dialog=document.createElement('dialog');dialog.id='bay';
dialog.innerHTML='<section id="panel"></section><button id="bay-extra">Upgrades & dungeon missions</button>';
document.body.append(dialog);
const panel=dialog.firstChild;
let shop,frame,prev,rider;
function startRider(slot){
 if(rider||!shop)return;
 const race=shop.g.race;
 if(!shop.raceEdit)race.count=Math.max(race.count,slot);
 const builds=shop.g.s.tech.slots.map((s,i)=>{
  const draft=shop.plans[i].grid;
  if(!tech.validGrid(draft,shop.inventory))return null;
  const next=tech.trimGrid(draft);
  if(next.join()!==tech.trimGrid(s.grid).join())race.choices[i]=-1;
  s.grid=next.slice();return next
 });
 shop.savePlan();
 shop.raceEdit=false;
 rider=window.launchRider({slot,tech,builds,race,machines:modules.machines.machines,Raster:modules.raster.BayRasterizer,api,exit(edit,reselect){
  rider=null;
  if(!shop)return;
  if(reselect){shop.raceEdit=true;return startRider(slot)}
  shop.raceEdit=!!edit;
  if(edit)shop.select('seat'+(edit-1));
  shop.refresh(edit?'Build P'+edit+'’s kart, then choose Back to race.':'Pick a player to customise their kart.')
 }});
}

function end(){rider?.close();cancelAnimationFrame(frame);shop?.destroy();shop=null;dialog.close();panel.replaceChildren()}
function draw(now){if(!shop)return;if(!rider)shop.draw(Math.min(.05,(now-prev)/1000));prev=now;frame=requestAnimationFrame(draw)}
function open(){
 const players=api.state().players;
 let raw;try{raw=JSON.parse(localStorage.getItem('fishmanBay1'))}catch{}
 const data=tech.clean(raw),save=()=>{try{localStorage.setItem('fishmanBay1',JSON.stringify(data))}catch{}};
 const party=Array.from({length:4},(_,id)=>{const p=players[id]||{hero:["fish","kai","roxy","humpty"][id]};if(p.craft&&!raw?.slots?.[id])data.slots[id].grid=p.craft.slice();return {id,kind:p.hero,garageOnly:!players[id]}});
 const game={s:{tech:data},party,race:{count:Math.max(1,players.length),choices:[-1,-1,-1,-1]},loadRig(p,grid,pack,active){
 const slot=data.slots[p.id];if(!tech.validGrid(grid,tech.stock(data)))return false;
 if(active&&!p.garageOnly&&!api.install(p.id+1,grid).ok)return false;
 Object.assign(slot,{grid:grid.slice(),pack,active});save();return true}};
 dialog.showModal();
 try{shop=new modules.workshop.Workshop(panel,game,0,0,()=>{save();api.close()},()=>{},false,save);prev=performance.now();draw(prev)}
 catch(e){console.error(e);end();old.open()}
}
dialog.lastChild.onclick=()=>{end();old.open()};
dialog.oncancel=e=>{e.preventDefault();api.close()};
panel.onclick=e=>{const code=e.target.closest('button')?.dataset.do;if(code?.startsWith('wk-'))shop?.select(code.slice(3))};
window.addEventListener('keydown',e=>{if(rider||!shop||e.target.matches('input,textarea,select')||e.key==='Tab')return;e.stopImmediatePropagation();e.preventDefault();shop.key(e.code)},true);
window.FishmanWorkshop={...old,open,enterRider(){shop?.select('rider')},close(){if(shop)end();else old.close()},poll(){if(rider)return;if(!shop)return old.poll();const v=window.FishmanGamepad?.poll();if(!v)return;const hit=[];['a','b','x','y','lb','rb','lt','rt','back','menu','ls','rs','up','down','left','right'].forEach((n,i)=>hit[i]=v.pressed?.includes(n));if(hit.some(Boolean))shop.input({hit,dir:hit[12]||hit[14]?-1:hit[13]||hit[15]?1:0})}};
})();
