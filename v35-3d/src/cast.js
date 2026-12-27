modules.cast=(()=>{
// The Fishman V35 3D cast. +Z is the face, +Y is up. All silhouettes are modelled in 3D.
const {group,mesh,orb,ball,box,cyl,hoop,line,pack,sin,cos,PI,TAU}=modules.models;
const T=THREE;
const ivory=0xfff5dc,peach=0xffb686,deep=0x142141,scarlet=0xe81d2f,saffron=0xff9d13,lemon=0xffde55;
const sides=[-1,1];
const v3=(x,y,z)=>new T.Vector3(x,y,z);
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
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
// Tapered cross sections follow a space curve. The reference axis keeps a stable
// frame for combed locks, folded cloth, the articulated tail and its fins.
function sculpt(g,points,widths,thin,axis,palette,n=10,m=10){
 const path=new T.CatmullRomCurve3(points.map(a=>v3(...a)));
 const side=v3(...axis),rows=[];
 for(let i=0;i<=n;i++){
  const t=i/n,p=path.getPoint(t),tangent=path.getTangent(t);
  const x=v3(0,0,0).crossVectors(side,tangent).normalize(),y=v3(0,0,0).crossVectors(tangent,x);
  const j=t*(widths.length-1),k=Math.min(widths.length-2,Math.floor(j)),r=lerp(widths[k],widths[k+1],j-k);
  rows.push({p,x,y,r});
 }
 return grid(g,m,n,(u,t)=>{
  const {p,x,y,r}=rows[Math.round(t*n)],a=u*TAU;
  const v=p.clone().addScaledVector(x,cos(a)*r).addScaledVector(y,sin(a)*r*thin);
  const c=typeof palette==='number'?new T.Color(palette):palette(u,t,v,a);
  return [v.x,v.y,v.z,c]
 },true)
}
function gem(g,x,y,z,r,c){
 const m=group(g,x,y,z);
 orb(m,0x52293d,0,0,0,r,r,r*.44);
 hoop(m,lemon,0,0,r*.26,.85*r,.16);
 orb(m,c,0,0,r*.35,.744*r,.744*r,.38*r);
 orb(m,0xfffcf4,-.17*r,.22*r,.71*r,.234*r,.18*r,.052*r);
}
function faceEyes(d,g,y,z,sep,r,style,tilt=.25){
 const shades=[[0x6a2d15,0xff9a26],[0x0d4597,0x66eeff],[0x99501c,0xffcc3d],[0x153db1,0x45e6ff],[0x5d0e35,0xf37651]][style];
 for(const s of sides){
  const base=group(g,sep*s,y,z);base.rotation.y=tilt*s;
  const lid=group(base);d.eyes.push(lid);
  lid.rotation.z=-s*.068;
  const h=style===2?1.12:1.21;
  ball(lid,0x361b32,0,.051*r,-.008*r,r*1.065,r*h*1.064,.48*r);
  ball(lid,0xfffafa,0,-.015*r,0,r*.997,r*h,.534*r);
  const eye=group(lid,-s*.134*r,r*.021,.405*r);
  ball(eye,0x281831,0,0,0,.794*r,1.012*r,.346*r);
  ball(eye,shades[0],0,-.07*r,.101*r,r*.73,r*.936,r*.31);
  orb(eye,shades[1],0,-.389*r,r*.22,.593*r,.577*r,.225*r);
  ball(eye,0x10102a,0,.126*r,r*.313,r*.596,r*.738,r*.248);
  orb(eye,0xffffff,-r*.204,.493*r,r*.542,r*.289,.268*r,.080*r);
  orb(eye,0xfffffb,.284*r,-.253*r,r*.527,r*.127,r*.139,r*.065);
  line(lid,0x351e2b,[[-s*r*.87,r*.68,.203*r],[-s*r*.42,r*1.137,.188*r],[s*r*.25,r*1.255,.16*r],[s*r*.935,r*.77,.15*r],[s*r*1.083,r*.18,.063*r]],r*.081,8);
  pack(lid)
 }
}
// A curved open smile painted into a shallow, rounded mouth, with an inset
// warm inner lip, teeth and tongue. Fit the curvature to the cheeks.
function grin(g,x,y,z,w,h,curve,turn=0){
 const m=group(g,x,y,z);m.rotation.z=turn;
 const lip=(u,t)=>{
  const v=2*u-1,b=Math.sqrt(Math.max(0,1-v*v));
  const top=(v*v*.27-.016)*h;
  const yy=top-h*b*(1-.38*v*v)*t;
  return [w*v,yy,-curve*v*v+yy*(w>.31?.049:.43)-.101*yy*yy]
 };
 grid(m,22,10,(u,t)=>{
  const [x,y,z]=lip(u,t);
  return [x,y,z,mix(0x361128,0x9a1933,t*t)]
 });
 for(const upper of [true,false]){
  grid(m,16,3,(u,t)=>{
   const a=upper?.105+.79*u:.215+.57*u,bulge=4*u*(1-u);
   const v=upper?.079+t*.174*bulge:1-.39*bulge*(1-t);
   const [x,y,z]=lip(a,v);
   return [x,y,z+.013,mix(upper?0xffdbbb:0xff9daf,upper?0xffffff:0xff5066,t)]
  });
 }
}
function hair(g,kai,bad){
 const roots=kai?0x0c1837:bad?0x631728:0x421725;
 const mid=kai?0x152858:bad?0xce4032:0x7d341e;
 const light=kai?0x4168b3:bad?0xff9638:0xe37a32;
 const gloss=kai?0x87e5fa:0xffbe61;
 ball(g,roots,0,.193,-.225,.886,.85,.77);
 function lock(points,width,axis,phase=0){
  const radii=[.027,.61,.94,1,.91,.72,.44,.17,.008].map(x=>x*width);
  sculpt(g,points,radii,.76,axis,(u,t,v,a)=>{
   const wave=.5+.5*sin(a*5+t*2+phase);
   const c=mix(roots,mid,.17+.76*Math.pow(sin(PI*t),.78));
   const strip=Math.exp(-((t-.53+.11*cos(a+phase))**2)*103);
   c.lerp(new T.Color(light),(.11+.18*strip+.27*wave*wave)*Math.max(0,sin(a))*(.4+.6*sin(PI*t)));
   if(sin(a)>.98)c.lerp(new T.Color(gloss),.46*strip);
   return c
  },11,12)
 }
 for(let j=0;j<12;j++){
  const a=(j/12)*TAU,v=cos(a),u=sin(a);
  if(v>.66)continue;
  const delta=(j%3)*.06;
  lock([[.32*u,.73,.32*v-.14],[.68*u,.515,.68*v-.175],[.78*u,.14,.76*v-.153],[.93*u,-.09-delta,.92*v-.18]],
   .253,[u,0,v],j);
  if(v<.1)lock([[u*.47,.49,.5*v-.26],[u*.69,.03,.69*v-.15],[u*.72,-.218,.65*v-.14],[u*.55,-.436,.66*v-.23]],.234,[u,0,v],j)
 }
 for(const s of sides){
  lock([[.27*s,.66,.23],[.55*s,.51,.51],[.72*s,.302,.44],[.754*s,-.113,.348]],.169,[.763*s,0,.755]);
  lock([[.28*s,.76,-.28],[.61*s,.828,-.198],[.931*s,.674,-.195],[1.08*s,.755,-.224]],.221,[0,.78,.62]);
  lock([[.29*s,.74,.1],[.58*s,.78,.178],[.86*s,.48,.141],[1.025*s,.44,.013]],.211,[0,.32,1]);
 }
 for(let i=0;i<4;i++){
  const a=i/4,z=-.76+.41*i;
  lock([[-.62,.508,z],[-.273,1.023-.25*Math.abs(a-.55),z],[.339,1.033-.17*a,z+.016],[.641,.946,z],[.805,1.115-.33*a,z-.12]],.231,[0,1,.5],i)
 }
 lock([[-.54,.46,.35],[-.47,.878,.351],[-.194,1.156,.3],[.288,1.224,.322],[.54,1.346,.2]],.242,[.08,0,1],2);
 lock([[-.341,.54,.42],[-.155,.94,.362],[.225,1.16,.19],[.48,1.26,.1],[.47,1.42,.09]],.136,[0,0,1],.54);
 if(!kai){
  lock([[-.36,.71,.46],[-.11,.965,.491],[.334,.858,.496],[.68,.514,.543],[.877,.545,.313]],.248,[0,0,1]);
  lock([[.381,.858,.38],[.13,.77,.626],[-.136,.529,.738],[-.39,.454,.724],[-.618,.553,.512]],.216,[0,0,1],.77);
  lock([[.05,.923,.433],[.248,.768,.67],[.163,.561,.753],[-.028,.393,.788],[-.16,.36,.78]],.146,[0,0,1],.94);
  lock([[.253,.82,.39],[.487,.685,.479],[.575,.435,.521],[.62,.246,.541]],.136,[0,0,1],.3)
 }
}
function kid(d,g,style){
 const kai=style===1,bad=style===4,face=group(g);
 const skin=kai?0xffbe91:peach;
 // Continuous cheeks and jaw, graded from forehead to chin.
 grid(face,40,26,(u,t)=>{
  const a=TAU*u,b=(t-.5)*PI,s=sin(b),f=cos(b);
  const x=.81*sin(a)*f*(1+.06*s+.075*Math.exp(-((s+.35)**2)*13));
  const y=.761*s,z=.757*cos(a)*f-.047*s+.008;
  const c=mix(0xe97559,skin,.39+.6*Math.max(0,1-Math.abs(s+.07)));
  if(z>.27)c.lerp(new T.Color(0xff5b54),.60*Math.exp(-((Math.abs(x)-.54)**2*45+(y+.219)**2*123)));
  return [x,y,z,c]
 },true);
 for(const s of sides){
  const ear=group(face,s*.768,-.09,.043);ear.rotation.y=s*.48;
  orb(ear,skin,0,0,0,.184,.236,.153);
  orb(ear,0xe47553,.031*s,.003,.121,.112,.146,.043);
  orb(ear,skin,0,-.047,.149,.046,.066,.028);
  if(!kai)orb(ear,lemon,.052*s,-.189,.109,.043);
  const brow=group(face,s*.34,.279,.683);brow.rotation.y=s*.449;
  sculpt(brow,[[-s*.199,-.011,0],[0,.055,.04],[s*.158,.007,.012],[s*.217,-.053,-.03]],[.015,.046,.035,.002],.64,[0,0,1],kai?deep:0x542028,7,6);
  for(let j=0;j<3;j++){
   const x=.444+.054*j,y=-.209+.027*(j%2);
   orb(face,0xd55941,x*s,y,.78*Math.sqrt(1-(x/.834)**2-(y/.77)**2)+.018,.016,.013,.012)
  }
 }
 faceEyes(d,g,-.022,.672,.333,.207,style,.346);
 orb(face,0xff9d6f,0,-.19,.774,.083,.061,.071);
 orb(face,0xffd5a4,-.013,-.179,.833,.044,.023,.013);
 if(kai||bad){
  line(face,0x833237,[[-.173,-.313,.716],[-.073,-.368,.714],[.079,-.37,.708],[.222,-.265,.706]],.019,15)
 }else grin(face,0,-.29,.752,.259,.211,.05,-.091);
 hair(face,kai,bad);
 if(kai){
  hoop(face,deep,0,.47,-.048,.897,.09,true);hoop(face,saffron,0,.507,-.048,.91,.042,true);
  for(const s of sides){
   const f=group(face,s*.402,.63,.694);f.rotation.order='YXZ';f.rotation.y=s*.349;f.rotation.x=-.483;
   orb(f,deep,0,0,-.07,.407,.407,.212);
   hoop(f,saffron,0,0,.038,.349,.195);hoop(f,lemon,0,0,.068,.343,.088);
   hoop(f,deep,0,0,.043,.295,.118);
   grid(f,26,10,(u,t)=>{
    const a=TAU*u,rad=.289*t;
    const c=mix(0x043683,0x00caff,.45-.45*sin(a)*t);
    c.lerp(new T.Color(0x09ecff),Math.pow(t,6)*.74);
    return [sin(a)*rad,cos(a)*rad,.06+.127*(1-t*t),c]
   },true);
   orb(f,0xb7faff,-.09,.106,.161,.072,.118,.022).rotation.z=-.42;
   orb(f,ivory,.13,-.111,.16,.031)
  }
  box(face,lemon,0,.642,.779,.19,.076,.133)
 }
 if(bad)for(let i=-2;i<=2;i++)sculpt(face,[[i*.271,.693,.483],[i*.326,1.06,.475],[i*.376,1.441-Math.abs(i)*.08,.411]],[.02,.191,.005],.45,[0,0,1],(u,t)=>mix(0x268255,0xb9f74f,t));
 pack(face)
}

function fishTail(d,b){
 const tail=group(b,0,.603,-.28);d.tail=tail;
 const grad=(u,t,v,a)=>{
  const c=mix(0x04caa9,0x0353c7,t);
  c.lerp(new T.Color(0x89fff9),.33*Math.pow(Math.max(0,sin(a)),1.9));
  return c
 };
 const radii=[.38,.486,.449,.383,.328,.277,.239,.2,.16,.12];
 const path=[[0,.083,.32],[0,.081,-.369],[0,.035,-1],[0,.267,-1.55],[0,.62,-2.14]];
 sculpt(tail,path,radii,.88,[0,1,0],grad,21,20);
 for(let j=0;j<9;j++){
  const t=(j+.37)/9,z=.235-t*2.15,k=radii[j],h=.06+.46*Math.max(.0,1.93*t-.91)**2;
  for(let i=0;i<8;i++){
   const a=TAU*(i+.5*(j%2))/8;
   const o=orb(tail,mix(i%2?0x12e5de:0x32f6e1,j===8?0x01a5fd:0x1350d7,t).getHex(),
    k*.937*sin(a),h+k*.791*cos(a),z,.23-.127*t,.078-.026*t,.236-.069*t);
   o.rotation.order='XYZ';o.rotation.z=-a;o.rotation.x=.635*Math.max(0,2*t-.93)+.084
  }
 }
 for(const s of sides){
  sculpt(tail,[[.281*s,.159,-.24],[.571*s,.265,-.57],[.652*s,.34,-.786],[.56*s,.379,-1.094]],[.018,.146,.119,.001],.22,[0,1,0],(u,t)=>mix(0x03b8e4,0xadfffc,t))
 }
 pack(tail);
 const fins=d.fins=group(tail,0,.587,-2.069);
 for(const s of sides){
  const blade=(u,t)=>{
   const w=Math.pow(Math.max(0,sin(PI*t)),.691);
   return [s*(.072+.759*t+(.159+.344*(u-.5))*w),.029+.511*t+.388*w*(1-u),.09-1.11*t-(.77*u-.46)*w]
  };
  grid(fins,12,16,(u,t)=>{
   const [x,y,z]=blade(u,t);
   const sheen=Math.pow(.5+.5*cos(u*PI*9),2);
   return [x,y,z,mix(0x008bea,0x7affff,Math.min(1,.31*t+.43*sheen+.48*u**3))]
  },false,s<0);
  for(const u of [0,.38,1])line(fins,u===1?ivory:0x02eaff,Array.from({length:7},(_,i)=>blade(u,i/6)),u===.38?.012:.022,11)
 }
 pack(fins)
}
function pod(d,r){
 const o=group(r);d.pod=o;
 const trim=(y,c,rad,thick)=>{
  const ring=hoop(o,c,0,y,-.31,rad,thick,true);ring.scale.y*=1.24
 };
 orb(o,0x0e294e,0,.265,-.31,1.022,.242,1.26);
 orb(o,0x00b8ed,0,.361,-.31,1.024,.215,1.263);
 orb(o,0xfffaeb,0,.455,-.31,.976,.174,1.206);
 orb(o,0x1478ab,0,.539,-.31,.731,.131,.999);
 trim(.166,0x06ebff,.96,.045);trim(.319,deep,1.021,.044);trim(.406,0xffcb43,.997,.026);
 const nose=group(o,0,.42,.933);nose.rotation.x=-.406;
 gem(nose,0,0,0,.172,0x05f1ff);
 for(const i of sides){
  const engine=group(o,i*.891,.429,-.618);
  orb(engine,0x024a84,0,0,0,.256,.269,.84);
  orb(engine,saffron,0,.089,-.046,.249,.23,.744);
  orb(engine,ivory,0,.113,.334,.194,.176,.389);
  for(const f of [-1,1]){
   const z=f*.702;
   hoop(engine,deep,0,.013,z,.188,.19);
   hoop(engine,0x00f6ff,0,.013,z+f*.023,.137,.21);
   orb(engine,0xe6ffff,0,0,z+f*.026,.109,.106,.017);
  }
  for(let j=0;j<3;j++)box(engine,deep,0,.311,-.05-j*.133,.167,.037,.057).rotation.x=.188;
 }
 pack(o)
}
function scarf(d,b){
 const neck=group(b,0,1.326,.083);
 for(let i=0;i<2;i++){
  const o=hoop(neck,i?0xf81b2a:0xa91632,0,-.076+.108*i,0,.467,.247,true);
  o.rotation.y=.097-i*.17;o.scale.y*=.967
 }
 for(const s of sides){
  sculpt(neck,[[0,-.016,.428],[.125*s,-.113,.51],[.22*s,-.221,.524],[.303*s,-.227,.504]],[.018,.093,.083,.001],.61,[0,0,1],(u,t)=>mix(0xc10a27,0xff4a27,t),7,8)
 }
 orb(neck,scarlet,0,-.023,.548,.139,.118,.098);
 pack(neck);
 d.scarf=group(b,.384,1.37,-.168);
 for(let j=0;j<2;j++){
  const ribbon=group(d.scarf);ribbon.rotation.y=-.63+j*.361;
  grid(ribbon,7,18,(u,t)=>{
   const angle=t*5.2+.65*j;
   const w=(.06+.134*sin(t*PI*.74))*(1-.63*t**6);
   return [.121*sin(angle)+.35*(u-.5)*t,.08+.241*sin(angle-.8)+t*(.53-.48*j)+w*(2*u-1),-.13-t*(1.71+.17*j)+.12*sin(PI*u)*t**6,
    mix(j?0xba0d36:0xd10931,0xff5836,.23+.43*u+.27*sin(PI*t))];
  });
 }
 pack(d.scarf)
}
function cadet(d,b,body,k){
 const sea=k===0,green=k===4,c=green?0x7aa631:0x164597;
 const head=group(b,0,2.074,.136);d.head=head;kid(d,head,k);
 if(sea){
  sculpt(body,[[0,.348,-.146],[0,.782,-.078],[0,1.178,.055],[0,1.472,.073]],[.164,.454,.487,.251],.81,[0,0,1],(u,t)=>mix(0xf48555,peach,.6+.36*sin(t*PI)),13,19);
  fishTail(d,b);pod(d,d.root);scarf(d,b);
 }else{
  orb(body,deep,0,.631,.027,.511,.315,.396);
  orb(body,c,0,1.021,.051,.568,.562,.488);
  orb(body,ivory,0,1.004,.163,.325,.532,.431);
  for(const i of sides){
   const lapel=group(body,i*.266,1.034,.457);
   lapel.rotation.y=.309*i;lapel.rotation.z=-.143*i;
   orb(lapel,c,0,0,0,.172,.434,.113);
   line(lapel,lemon,[[-.128*i,-.336,.079],[-.143*i,.038,.113],[-.11*i,.325,.092]],.018);
   for(let j=0;j<3;j++)orb(lapel,saffron,0,.168-j*.174,.11,.041);
   orb(body,c,i*.39,1.204,.095,.189,.218,.153);
  }
  hoop(body,0x8e4828,0,.711,.069,.521,.096,true).scale.y*=.87;
  box(body,lemon,0,.713,.543,.26,.17,.074);box(body,deep,0,.71,.582,.15,.075,.016);
  hoop(body,saffron,0,1.423,.109,.466,.167,true);
  if(!green){
   const pack=group(body,0,.979,-.451);
   orb(pack,deep,0,0,0,.502,.521,.286);
   orb(pack,0x954328,0,.08,-.075,.466,.409,.285);
   for(const s of sides){
    cyl(pack,deep,.453*s,0,0,.115,.611);hoop(pack,lemon,.453*s,.237,0,.111,.16,true);
    orb(pack,0x33f2ff,.453*s,.117,0,.107,.099,.109)
   }
   const valve=group(pack,0,.017,-.342);valve.rotation.y=PI;gem(valve,0,0,0,.302,0x14e4ff)
  }
 }
 for(const s of sides){
  const a=group(b,s*.446,1.2,.131);d.arms.push(a);
  sculpt(a,[[0,.06,0],[0,-.228,0],[0,-.366,.05],[0,-.559,.178]], [.08,.17,.141,.15,.118],1,[0,0,1],sea?peach:c,9,10);
  const glove=group(a,0,-.532,.148);glove.rotation.x=-.56;
  if(!sea){cyl(glove,saffron,0,.046,0,.167,.133);hoop(glove,lemon,0,.087,0,.158,.099,true)}
  orb(glove,sea?peach:deep,0,-.133,.075,.165,.183,.193);
  orb(glove,sea?peach:0x245794,-s*.099,-.073,.219,.088,.109,.091);
  if(sea){
   for(let j=0;j<3;j++)orb(glove,peach,(j-1)*.083,-.261,.072,.062,.1,.076);
   if(s===-1)hoop(glove,0x1bbdc9,0,.036,0,.157,.15,true)
  }
  pack(a)
 }
}
function dragon(d,b,body){
 const green=0x70c830,emerald=0x299040,leaves=0x187748;
 const h=d.head=group(b,0,2.031,.109),face=group(h);
 ball(face,green,0,0,0,.973,.923,.992);
 for(const s of sides){
  ball(face,green,s*.447,.333,.486,.476,.548,.376);
  orb(face,emerald,s*.742,.153,.391,.215,.263,.379);
  for(let j=0;j<3;j++)orb(face,0xa0e341,s*(.743+.065*j),-.167+.117*j,.469-.071*j,.071);
  sculpt(face,[[s*.108,.539,.93],[s*.36,.68,.921],[s*.58,.681,.83],[s*.766,.571,.772]],[.001,.118,.09,.003],.57,[0,0,1],0x418124,8,7)
 }
 faceEyes(d,h,.366,.861,.409,.266,2,.361);
 // Open jaw, rounded palate, tiny teeth and a curved tongue.
 const jaw=group(face,0,-.446,.478);jaw.rotation.x=.178;
 ball(jaw,0xffdb94,0,-.047,.347,.813,.317,.811);
 orb(jaw,0x982639,0,.103,.38,.803,.245,.796);
 orb(jaw,0xff6671,0,.194,.696,.517,.146,.437);
 ball(face,0x5c1634,0,-.237,.778,.813,.316,.692);
 ball(face,0x8bdd47,0,.012,1.033,.821,.35,.65);
 for(const s of sides){
  const nostril=group(face,.268*s,.182,1.565);nostril.rotation.y=.27*s;nostril.rotation.x=-.38;
  orb(nostril,0x68ba2b,0,0,0,.124,.105,.041);
  orb(nostril,0x246435,0,.023,.02,.081,.066,.045);
  for(let j=0;j<3;j++){
   const x=.126+.21*j,z=1.6-.046*j-.039*j*j;
   sculpt(face,[[x*s,-.184,z-.02],[x*s,-.293,z],[x*s,-.411+(j===2?-.049:0),z-.059]],[.073,.099,.006],.81,[0,0,1],ivory,5,7);
   if(j===2)sculpt(jaw,[[x*s,.025,.933],[x*s,.136,.948],[x*s,.244,.911]],[.067,.076,.003],.9,[0,0,1],ivory,5,7)
  }
 }
 for(let j=0;j<4;j++){
  const a=j*.56+.04;
  const v=group(face,0,cos(a)*.847,-sin(a)*.892);v.rotation.x=-a;
  sculpt(v,[[0,-.117,0],[0,.143,-.035],[0,.398,-.271]],[.136,.247,.013],.59,[1,0,0],(u,t)=>mix(0xe83f1b,0xffaf21,t))
 }
 for(const s of sides)for(let k=0;k<3;k++){
  const a=group(face,.856*s,.39-.182*k,-.255);a.rotation.z=-s*.12;
  orb(a,leaves,0,0,0,.076,.063,.193+.029*k).rotation.x=-.178
 }
 pack(face);
 orb(body,emerald,0,1.051,-.23,.878,.961,.893);
 orb(body,0xffe6a3,0,.966,.101,.731,.77,.698);
 for(let i=0;i<3;i++)line(body,0xf5c376,[[-.48,.65+i*.214,.56],[0,.6+i*.214,.718+.058*sin(i)],[.48,.65+i*.214,.56]],.018,11);
 for(const s of sides){
  const a=group(b,s*.73,1.32,.293);d.arms.push(a);
  orb(a,green,0,-.138,.104,.175,.332,.173).rotation.x=-.52;
  orb(a,0x86d43e,0,-.379,.233,.192,.183,.191);
  for(let j=-1;j<=1;j++)orb(a,ivory,.086*j,-.49,.348,.04,.067,.066);
  pack(a)
 }
 const tail=d.tail=group(b,0,.71,-.783);
 sculpt(tail,[[0,.108,.238],[0,-.063,-.612],[0,.313,-1.596],[0,1.034,-2.191]],[.51,.501,.414,.326,.219,.13,.012],.92,[0,1,0],(u,t,v,a)=>{
  const stripe=Math.cos(t*PI*11)>.14&&sin(a)>-.09;
  return mix(stripe?leaves:emerald,stripe?emerald:green,.5+.48*sin(a))
 },26,15);
 for(let j=0;j<5;j++){
  const z=j*.395;
  sculpt(tail,[[0,.382+.063*z,-z],[0,.571+.104*z,-z-.06],[0,.843+.083*z,-z-.25]],[.14,.176,.003],.57,[1,0,0],(u,t)=>mix(0xe93b22,0xffb122,t))
 }
 pack(tail)
}
function egg(d,b,body){
 const face=group(body,0,1.551,.077);
 const shell=(a,h,r=1)=>[r*1.082*sin(a)*cos(h)*(1-.14*sin(h)),r*1.301*sin(h),r*.994*cos(a)*cos(h)*(1-.14*sin(h))];
 grid(face,36,22,(u,t)=>{
  const p=shell(u*TAU,(t-.5)*PI);
  const c=mix(0xffc674,0xfffcde,Math.min(1,t*1.63));
  if(p[2]>.54)c.lerp(new T.Color(0xff736b),.73*Math.exp(-((Math.abs(p[0])-.679)**2*53+(p[1]+.144)**2*138)));
  return [...p,c]
 },true);
 for(let i=0;i<3;i++){
  const path=[];
  for(let j=0;j<=32;j++){
   const a=TAU*j/32,h=[-.597,.093,.791][i]+.114*cos(a*8)+.051*sin(3*a);
   if(i===1&&(a<.881||a>5.402))continue;
   path.push(shell(a,h,1.002))
  }
  line(face,i===1?0x1881ba:0xeb9235,path,.033,64);
  line(face,i===1?0x99ffff:0xffe66e,path.map(([x,y,z])=>[x*1.019,y*1.019,z*1.019]),.02,65);
 }
 for(const s of sides){
  const path=[[.84,.85],[.976,.618],[1.121,.548],[1.149,.27],[1.434,.031],[1.251,-.274],[1.329,-.597]].map(([a,h])=>shell(s*a,h,1.01));
  line(face,0x1789bb,path,.037,25);line(face,0x7fffff,path.map(v=>v.map(j=>j*1.021)),.019,24);
  const a=group(b,s*.94,1.362,.116);d.arms.push(a);
  cyl(a,0xe27813,0,-.126,0,.107,.419);
  orb(a,saffron,0,-.41,.054,.236,.227,.232);
  orb(a,lemon,.094*s,-.36,.174,.098,.145,.12);hoop(a,lemon,0,-.226,0,.175,.239,true);
  pack(a)
 }
 faceEyes(d,b,1.655,.967,.391,.25,3,.371);
 grin(face,0,-.197,1.044,.349,.271,.054,.04);
 gem(face,0,.08,-.982,.369,0x09d6fb);
}
function hero(g,id){
 const r=group(g),b=group(r),body=group(b),d={root:r,b,legs:[],arms:[],eyes:[],id};
 if(id===2)dragon(d,b,body);else if(id===3)egg(d,b,body);else cadet(d,b,body,id);
 if(id)for(const s of sides){
  const dino=id===2,egg=id===3,foot=dino?0x68ba32:egg?saffron:0xa94e24;
  const leg=group(b,s*(dino?.649:egg?.467:.359),.613,-.042);d.legs.push(leg);
  orb(leg,dino?0x40953e:egg?0xe3810e:0x162b5d,0,-.094,0,dino?.342:.218,.356,dino?.389:.244);
  if(!dino&&!egg){cyl(leg,0x243b52,0,-.334,0,.238,.212);hoop(leg,saffron,0,-.282,0,.232,.13,true)}
  const w=dino?.319:egg?.359:.258;
  orb(leg,dino?0xe5ae42:deep,0,-.494,.154,w,.114,.407);
  orb(leg,foot,0,-.398,.155,w,.199,.41);
  if(dino){for(let j=-1;j<=1;j++)orb(leg,ivory,j*.152,-.422,.497-.025*Math.abs(j),.073,.069,.14)}
  else{orb(leg,egg?lemon:0xf28e36,0,-.38,.326,w*.91,.165,.239);if(!egg)box(leg,lemon,0,-.299,.392,.218,.069,.052)}
  pack(leg)
 }
 pack(body);r.traverse(node=>{if(node.isMesh)node.userData.hero=true});r.userData=d;delete d.root;
 return r
}
function expression(d,t,run=0,attack=0){
 const period=3.67+.267*d.id,phase=(t+d.id*1.67+.25)%period;
 const blink=phase<.139?Math.max(.062,Math.abs(phase-.0695)/.0695):1;
 for(const o of d.eyes)o.scale.y=blink;
 if(d.head){
  d.head.rotation.x=-.159-.039*sin(t*2.8+d.id)-run*.119+(attack>0?.037:0);
  d.head.rotation.y=sin(t*1.71+d.id)*.084*(1-run);
  d.head.rotation.z=.041*sin(t*2.213+d.id)
 }
}


return {hero,expression}})();
