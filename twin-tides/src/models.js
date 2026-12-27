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
  'outgoingLight += .17 * pow(max(0.,dot(normal,normalize(vec3(-.39,.68,.67)))),28.);',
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
function eyes(g,y,z,gap,r,angry=false){
 for(const i of [-1,1]){
  const o=group(g,i*gap,y,z);o.rotation.y=i*.2;
  ball(o,0xfffcf6,0,0,0,r,r*1.22,r*.54);
  ball(o,0x552d22,-i*r*.08,-r*.015,r*.39,r*.75,r*.98,r*.43);
  orb(o,0x16142a,-i*r*.06,r*.06,r*.62,r*.57,r*.79,r*.31);
  orb(o,0xffffff,r*-.16,r*.43,r*.93,r*.24,r*.26,r*.1);
  orb(o,0xffdfa6,r*.2,-r*.37,r*.9,r*.11);
  if(angry)orb(o,0x381e31,0,r*.96,r*.75,r*1.32,r*.27,r*.31).rotation.z=i*.36;
 }
}
function boy(g,kai=false,bad=false){
 const hair=kai?0x182444:bad?0xa13325:0x552319;
 ball(g,skin,0,0,0,.785,.736,.724);ball(g,0xffb382,0,-.17,.16,.742,.565,.594);
 for(const i of [-1,1]){
  orb(g,skin,i*.74,-.08,.015,.17,.22,.11);orb(g,0xef875d,i*.79,-.08,.094,.084,.112,.04);
  orb(g,0xff9371,i*.48,-.205,.563,.128,.057,.032).rotation.y=i*.57;
  line(g,hair,[[i*.15,.238,.69],[i*.326,.305,.61],[i*.482,.254,.51]],.033,5);
 }
 eyes(g,-.012,.657,.285,.172,bad);
 orb(g,skin,0,-.168,.744,.077,.055,.07);
 line(g,0x762d23,[[-.183,-.285,.727],[-.116,-.338,.735],[0,-.357,.741],[.116,-.338,.735],[.183,-.285,.727]],.024,12);
 ball(g,hair,0,.22,-.164,.856,.756,.738);
 for(let i=0;i<11;i++){
  const a=i/11*TAU;orb(g,i%2?hair:kai?0x252a47:bad?0xb63b23:0x692c19,sin(a)*.624,.22+.31*cos(a),cos(a)*.63-.15,.27,.39,.295).rotation.z=-.42+i*.18
 }
 for(let i=-1;i<=1;i++){
  const l=group(g,i*.385,.68-Math.abs(i)*.08,.466);
  l.rotation.z=i===-1?-.7:-1.002;orb(l,hair,0,0,0,.238,.437,.208);
  spike(l,hair,-.056,-.355,0,.175,.42).rotation.z=2.79
 }
 for(let i=0;i<4;i++){const o=group(g,(i-1.6)*.32,.835,.03);o.rotation.z=-.65-i*.12;orb(o,hair,0,0,0,.25,.42,.29);spike(o,hair,0,.384,0,.166,.33)}
 if(kai){
  hoop(g,0x152640,0,.44,0,.809,.073,true);
  for(const i of [-1,1]){
   const f=group(g,i*.358,.639,.645);f.rotation.x=-.42;f.rotation.y=i*.39;
   hoop(f,gold,0,0,0,.286,.19);orb(f,0x0282e1,0,0,0,.26,.26,.116);orb(f,0x57f7ff,-.061,.066,.094,.115,.132,.029)
  }
 }
 if(bad)for(let i=-2;i<=2;i++){const t=spike(g,0x72b73e,i*.307,.89,.41,.19,.55);t.rotation.z=-.4*i}
}
function tailFin(g){
 for(let f of [-1,1]){
  const fin=group(g,0,0,-.04);fin.rotation.y=-f*.76;
  orb(fin,0x139bdd,0,0,-.5,.255,.11,.73);
  orb(fin,0x18e9f4,f*.076,.026,-.57,.156,.096,.56);
  spike(fin,0x26ecf6,-.02,.04,-1.14,.153,.54).rotation.x=-1.52;
 }
}
function shark(g,s=1){
 const r=group(g);r.scale.setScalar(s);
 ball(r,0x3398de,0,.71,0,1,.95,1.53);ball(r,cream,0,.45,.28,.92,.676,1.315);
 eyes(r,1,1.18,.437,.212);
 orb(r,0x451b40,0,.52,1.54,.48,.225,.067);
 spike(r,0x2380c5,0,1.78,-.31,.45,.99).rotation.x=-.42;
 for(let i of [-1,1]){
  orb(r,0x2f99dc,i*1.13,.584,-.11,.61,.12,.35).rotation.z=i*.23;
  spike(r,cream,i*.206,.66,1.598,.088,.164).rotation.z=PI;
  orb(r,0x2479c3,0,.69+i*.33,-1.61,.24,.63,.24).rotation.x=-i*.73;
 }
 return pack(r)
}
function hero(g,id){
 const r=group(g),b=group(r),parts=group(b),data={b,legs:[],arms:[]};
 if(id===0||id===1||id===4){
  const h=group(parts,0,1.925,.22);
  boy(h,id===1,id===4);
  orb(parts,id===0?skin:id===1?0x1465b7:0x638d22,0,.969,.034,.444,.6,.423);
  const col=id===4?0x8e5a36:id===1?gold:scarlet;
  hoop(parts,col,0,1.334,.108,.416,.29,true);orb(parts,col,.016,1.224,.502,.123);
  for(let i of [-1,1]){
   const arm=group(b,i*.406,1.161,.105);
   arm.rotation.z=i*.613;
   orb(arm,id===0?skin:id===1?0x2066a3:0x80a423,0,-.285,0,.132,.351,.145);
   orb(arm,id===1?blue:skin,0,-.576,0,.169,.186,.166);orb(arm,skin,0,-.516,.134,.078);
   if(id===1)hoop(arm,gold,0,-.446,0,.155,.245,true);
   data.arms.push(pack(arm))
  }
  if(id===0){
   const scarf=group(b,-.315,1.335,-.246);data.scarf=scarf;
   for(let i=0;i<2;i++){
    const s=orb(scarf,i?0xe22024:0xff3635,-.233+i*.15,.019+i*.2,-.469,.16,.084,.593);s.rotation.set(.19+i*.29,.44-i*.17,.32)
   }
   pack(scarf);orb(parts,0x0cccd6,0,.638,-.14,.518,.375,.664);
   const tail=group(b,0,.618,-.467);data.tail=tail;
   for(let j=0;j<5;j++){
    const h=.363-.049*j;
    orb(tail,[0x09afb9,0x03adc9,0x0083d5,0x086dc9,0x0a7ecd][j],0,-.048*sin(j),-j*.27,h*1.14,h,.416);
    for(let i of [-1,1])orb(tail,j%2?0x0db6db:0x38dfea,i*h*.67,h*.631,-j*.27,.128,.076,.157)
   }
   data.fins=group(tail,0,.053,-1.45);tailFin(data.fins);
   const fin=data.fins;tail.remove(fin);pack(tail);tail.add(pack(fin));
   const pod=group(r);data.pod=pod;
   orb(pod,0x163d67,0,.315,-.36,1.03,.274,1.343);
   orb(pod,0xd3f7ff,0,.414,-.36,1.047,.212,1.34);
   hoop(pod,0x0de9ff,0,.27,-.32,.93,.079,true).scale.y*=1.33;
   for(let i of [-1,1]){
    orb(pod,0xffb328,i*.943,.4,-.746,.219,.228,.62);
    hoop(pod,blue,i*.943,.4,-1.198,.161,.32);orb(pod,0x0cffff,i*.943,.4,-1.264,.138,.138,.075)
   }pack(pod);
  }else{
   orb(parts,blue,0,.575,0,.434,.298,.387);
   box(parts,gold,0,.68,.407,.22,.135,.057);
   if(id===1){box(parts,blue,0,1,-.401,.777,.747,.258);orb(parts,0x228eef,0,1,-.556,.326,.34,.101)}
  }
 }else if(id===2){
  orb(parts,0x52bb56,0,.982,-.15,.823,.866,.78);orb(parts,0xffde96,0,.886,.176,.627,.705,.636);
  ball(parts,0x67c54b,0,1.911,.267,.904,.879,.871);
  orb(parts,0xffd697,0,1.607,.884,.803,.34,.769);
  orb(parts,0x701f2c,0,1.798,.933,.83,.219,.737);
  orb(parts,0x70cf49,0,2.025,.99,.863,.4,.758);
  eyes(parts,2.387,.907,.401,.219);
  for(let i of [-1,1]){
   orb(parts,0x255c33,i*.24,2.239,1.585,.067,.06,.134);
   orb(parts,0x60b349,i*.718,1.154,.44,.165,.322,.18).rotation.x=-.49;
   for(let k=0;k<3;k++)spike(parts,cream,i*(.114+k*.2),1.811,1.642-.054*k,.087,.205).rotation.z=PI;
  }
  data.tail=group(b,0,.742,-.65);
  orb(data.tail,0x489e3e,0,.09,-.873,.419,.406,1.133).rotation.x=.17;
  for(let j=0;j<6;j++)spike(j<3?parts:data.tail,0xff7c1d,0,j<3?2.77-j*.453:1.04-j*.059,j<3?-.166-j*.248:-.616-(j-3)*.365,.22,.495).rotation.x=-.467;
  pack(data.tail)
 }else{
  ball(parts,0xffedc2,0,1.407,.04,.992,1.241,.89);
  eyes(parts,1.58,.85,.39,.219);orb(parts,0x6a2840,0,1.13,.914,.21,.159,.05);
  for(let i of [-1,1]){
   orb(parts,gold,i*.984,1.38,.021,.252,.189,.218);
   line(parts,0xe68c2c,[[i*.07,2.618,.2],[i*.28,2.45,.42],[i*.485,2.41,.4],[i*.59,2.202,.497]],.028)
  }
 }
 if(id!==0)for(let i of [-1,1]){
  const leg=group(b,i*(id===2?.611:.362),.53,0);data.legs.push(leg);
  orb(leg,id===2?0x418f35:blue,0,-.106,0,.213,.318,.24);
  orb(leg,id===2?0x78b336:gold,0,-.36,.127,.279,.195,.382);pack(leg)
 }
 pack(parts);r.userData=data;return r
}
function sub(g){
 const r=group(g);
 orb(r,gold,0,.695,0,1.09,.881,1.936);orb(r,0xffde46,0,.819,.066,1.08,.844,1.916);
 box(r,gold,0,1.503,-.26,.819,.679,.7);
 line(r,0xd4e7e8,[[0,1.725,-.255],[0,2.2,-.25],[0,2.276,.209]],.11);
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
  eyes(base,1.672,1.735,.56,.295);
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
  eyes(r,1.094,.685,.32,.204,true);
  for(let j of [-1,1])orb(r,0x642799,j*.468,.198,.39,.33,.23,.481)
 }else if(kind==='jelly'){
  ball(r,0xd552cf,0,1.137,0,.85,.814,.85);
  orb(r,0xff93e8,0,.905,0,.928,.288,.92);
  for(let i=0;i<7;i++){
   const a=i/7*TAU;
   orb(r,i%2?0xff93ee:0x8946c2,sin(a)*.518,.473,cos(a)*.518,.15,.456,.15).rotation.z=.266*cos(i);
   orb(r,0xffafd7,sin(a)*.44,1.808,cos(a)*.441,.104,.051,.103)
  }eyes(r,1.2,.829,.312,.18,true)
 }else if(kind==='crab'){
  orb(r,0xf55032,0,.682,0,.916,.598,.723);eyes(r,1.119,.32,.316,.261,true);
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

return {economy,group,mesh,orb,ball,box,rock,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,blue,cream,scarlet,gold,hero,sub,shark,enemy}})();
