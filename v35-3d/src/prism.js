modules.prism=(()=>{
const {courtyard,eaves,blossoms,moonGills,canopy,falls}=modules.detail;
const {wild}=modules.wild;
const {surface,terrain,distance,clamp}=modules.engine;
const {group,mesh,orb,ball,box,rock,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,blue,cream,scarlet,gold}=modules.models;
const {lit,shadow}=modules.scenery;
const T=THREE;
const ink=0x203153,honey=0xffcf4b,pearl=0xfffaeb,aqua=0x30eed4;
const palette=[0xff5384,0x33e8eb,0xff9832,0xbc75ff];
const jewel=(g,c,x,y,z,r)=>mesh(g,new T.OctahedronGeometry(r),c,x,y,z,1,1.56,1);
const neon=new Map();
function glow(c){if(!neon.has(c))neon.set(c,lit(c));return neon.get(c)}
function feathers(g,color,s=1){
 for(let j=0;j<7;j++){
  const m=orb(g,j%2?color:pearl,s*(1.12-.046*j),.16*j,.15-j*.14,1.4-j*.1,.18,.33);
  m.rotation.z=s*(.75-j*.175);m.rotation.y=s*.15;
 }
}
function cog(g,x,y,z,r,c){
 const m=group(g,x,y,z);m.scale.setScalar(r);
 hoop(m,c,0,0,0,.81,.2);hoop(m,ink,0,0,0,.57,.07);cyl(m,c,0,0,0,.24,.28).rotation.x=PI/2;
 for(let j=0;j<12;j++){
  const a=group(m);a.rotation.z=j*PI/6;
  box(a,c,0,1,0,.27,.25,.25);
  if(j%2)box(a,c,0,.42,0,.16,.53,.15);
 }
 return pack(m)
}
function guardian(g,k){
 const r=group(g),core=group(r),parts=[],fins=[];
 r.userData={parts,fins};
 if(k==='coil'||k==='pod'){
  const c=k==='coil'?0xff8d2a:0xf984ff;
  cyl(core,ink,0,.24,0,.77,.48);ball(core,c,0,1,0,.63,.94,.63);
  for(let n=0;n<3;n++)hoop(core,honey,0,.6+n*.42,0,.74,.12,true);
  jewel(core,glow(cream),0,1.12,.66,.28);pack(core);return r
 }
 const pink=k==='plume',owl=k==='roc',crab=k==='clamp',moth=k==='moth';
 const c=pink?0xfa4f94:owl?0x35bbcc:crab?0xea4e26:0x684dce;
 const dark=pink?0x86306e:owl?0x1d5795:crab?0x732f30:0x482569;
 ball(core,c,0,1.41,0,1.3,1.26,1.18);ball(core,crab?ink:cream,0,1.1,.42,1.12,.94,.95);
 for(const s of [-1,1]){
  const mask=group(core,s*.49,1.56,1.099);mask.rotation.y=s*.23;
  ball(mask,dark,0,.026,-.058,.448,.502,.286);
  ball(mask,pearl,0,0,0,.413,.48,.254);ball(mask,dark,-s*.038,0,.189,.313,.37,.128);
  ball(mask,pink?0xa0326e:crab?0xfb7823:0x168fd1,-s*.038,-.023,.226,.275,.327,.105);
  orb(mask,pink?0xffa068:crab?honey:aqua,-s*.038,-.184,.294,.214,.149,.061);
  ball(mask,0x151435,-s*.047,.021,.252,.224,.254,.116);
  orb(mask,0xfffcfa,-.095,.121,.348,.092,.098,.039);
  orb(mask,pearl,.045,-.099,.356,.049,.043,.037);
  orb(mask,dark,.034,.374,.207,.506,.139,.111).rotation.z=s*.36;
  if(!crab)orb(core,0xff737b,s*.74,1.18,1.05,.23,.09,.08);
  const wing=group(r,s*.86,1.34,.04);parts.push(wing);
  if(pink){
   for(let j=0;j<5;j++){
    const a=group(wing,s*.29,.162,0);a.rotation.z=-s*(.237+j*.477);
    orb(a,dark,0,1.06,-.419,.533,1.268,.41);
    orb(a,j%2?0xff8eae:0xf53589,0,1.04,-.35,.49,1.21,.34);
    orb(a,0xffc97e,0,.98,-.024,.16,.79,.07);
    orb(a,cream,0,1.82,-.093,.138);
    orb(a,dark,0,1.481,-.011,.225,.327,.105);
    orb(a,honey,0,1.475,.043,.194,.284,.078);
    orb(a,0x149eaa,0,1.45,.111,.145,.203,.036);
    orb(a,pearl,-.057,1.49,.144,.052);
    for(const dir of [-1,1])line(a,0xffbfb0,[[0,.443,-.013],[dir*.216,.932,-.012],[dir*.303,1.662,-.077]],.023,5);
   }
  }else if(owl){
   feathers(wing,0x6bfdff,s);orb(wing,dark,s*.52,.24,.23,.83,.47,.45);
   spike(core,dark,s*.82,2.4,-.23,.51,1.45).rotation.z=-s*.58;
   for(let j=0;j<3;j++)orb(core,honey,s*(.42+.2*j),.33,.68,.15,.13,.32)
  }else if(crab){
   box(wing,ink,s*.56,0,.05,1.45,.46,.54);
   orb(wing,c,s*1.41,.03,.16,.77,.68,.68);
   for(const v of [-1,1]){
    orb(wing,0xff7c28,s*1.63,v*.38,.59,.65,.29,.87).rotation.x=v*.13;
    spike(wing,cream,s*1.59,v*.34,1.24,.15,.38).rotation.z=v*PI
   }
   for(let j=-1;j<2;j++)line(core,dark,[[s*.6,.9,j*.61],[s*1.3,.99,j*.7],[s*1.74,.19,j*.96]],.171);
   const v=cog(r,s*.95,2.04,-.3,.75,honey);fins.push(v)
  }else{
   line(core,ink,[[s*.42,2,0],[s*.46,2.85,0],[s*1.09,3.32,0]],.064);
   orb(core,glow(aqua),s*1.09,3.32,0,.179);
   for(const v of [-1,1]){
    const f=group(wing,s*1.27,v*.87,0);f.rotation.z=-s*v*.72;
    const h=v<0?1.39:2.06;
    for(const [z,color,w] of [[0,ink,1.05],[.16,c,.93],[.27,0xd66ef3,.75],[.34,0x4bdddb,.45],[.4,ink,.31],[.46,0xffea8d,.15]])
     ball(f,color,0,v*.21,z,w,h*w,.26*w);
    for(let i=0;i<5;i++)orb(f,cream,.65*cos(i*.75),h*.89*sin(i*.75)*v,.24,.086);
   }
  }
  pack(wing)
 }
 if(pink){
  for(let j=0;j<6;j++){
   const a=j*PI/3;const v=group(r,cos(a)*.69,.75,sin(a)*.62);
   line(v,j%2?c:0xff9aa9,[[0,0,0],[.26*cos(a),-.46,.22*sin(a)],[.45*cos(a),-.91,.54*sin(a)]],.147);
   orb(v,honey,.45*cos(a),-.887,.54*sin(a),.18,.091,.18);
   orb(v,dark,.467*cos(a),-1.026,.556*sin(a),.163,.165,.161);
   orb(v,pearl,.47*cos(a),-1.057,.6*sin(a),.122);fins.push(pack(v))
  }
 }
 if(owl)spike(core,gold,0,1.25,1.39,.25,.6).rotation.x=1.98;
 else line(core,dark,[[-.24,1,1.35],[0,.91,1.39],[.24,1,1.35]],.044);
 cyl(core,honey,0,2.53,0,.57,.37,1.18);
 for(let j=0;j<7;j++)spike(core,honey,sin(j*TAU/7)*.53,2.86,cos(j*TAU/7)*.53,.21,.56);
 hoop(core,0xb64d2c,0,2.4,0,.612,.085,true);
 hoop(core,0xffeba9,0,2.613,0,.656,.049,true);
 for(let j=0;j<7;j++){
  const a=j*TAU/7;
  orb(core,pearl,.53*sin(a),3.12,.53*cos(a),.077);
  orb(core,dark,.649*sin(a),2.52,.649*cos(a),.084)
 }
 for(let s of [-1,1]){
  line(core,honey,[[0,.549,1.228],[s*.496,.592,1.157],[s*1.098,.829,.514],[s*1.238,1,0]],.064,8);
  if(pink||moth)for(let j=0;j<3;j++){
   const x=.744+.074*j;
   orb(core,pearl,x*s,1.088+.021*j,1.171-.117*j,.037)
  }
  if(owl)for(let j=0;j<4;j++)orb(core,j%2?0xa1eef9:0x28accb,s*(.528+.143*j),2.257-.125*j,.472,.187,.417,.283).rotation.z=-s*.73;
  if(crab){
   for(let j=0;j<3;j++)orb(core,gold,s*(.553+.128*j),.966-.061*j,1.25-.101*j,.064);
   hoop(core,ink,s*.523,1.562,1.31,.445,.113).rotation.y=s*.192;
   hoop(core,honey,s*.523,1.562,1.319,.429,.073).rotation.y=s*.192;
  }
 }
 if(moth)for(let j=-2;j<=2;j++)orb(core,j%2?0xade8ff:cream,.308*j,.622+.076*Math.abs(j),1.032-.05*Math.abs(j),.24,.311,.197);
 jewel(core,aqua,0,2.83,.56,.206);jewel(core,c,0,.62,1.32,.236);
 pack(core);return r
}
function animateGuardian(r,e,t){
 if(e.kind==='coil'||e.kind==='pod'){r.rotation.y=t*1.26;return}
 const speed=e.kind==='roc'?6:3;
 r.position.y+=e.kind==='clamp'?.075:(e.dive?.13:1.04)+sin(t*speed)*.27;
 r.userData.parts.forEach((v,j)=>{v.rotation.z=(j?1:-1)*(.2+sin(t*speed)*.46);v.rotation.y=(j?-1:1)*(.45+.34*cos(t*speed))});
 r.userData.fins.forEach((v,j)=>v.rotation.z=e.kind==='clamp'?t*2:sin(t*4+j)*.5);
}
// Fine silhouettes, petals, streams of light and moving machinery.
function tree(g,x,y,z,size,c){
 const m=group(g,x,y,z);m.scale.setScalar(size);
 cyl(m,0x67304c,0,2.05,0,.72,4.35,.51,9);
 for(let i=0;i<5;i++){
  const u=group(m);u.rotation.y=i*TAU/5;
  line(u,0x723250,[[0,2.3,0],[.8,3.37,0],[2.25,4.21+sin(i)*.67,0]],.25,5);
  for(let k=0;k<3;k++){
   const a=i+2*k,v=k===0?c:k===1?0xffcfcc:0xff8daa;
   orb(u,v,1.82+k*.37,4.44+sin(a)*.83+.5*k,sin(a)*1.15,1.98,1.44,1.73)
  }
  cyl(u,honey,2.2,3,0,.036,2);
  orb(u,0xff3d5c,2.2,2.56,0,.29,.44,.29);cyl(u,honey,2.2,2.56,0,.305,.15);
 }
 orb(m,0xffb3c2,0,6.35,0,2.95,2.29,2.93);blossoms(m,c)
}
function mushroom(g,x,y,z,r,c){
 const m=group(g,x,y,z);m.scale.setScalar(r);m.rotation.z=.139*cos(x);
 moonGills(m);cyl(m,0xffefeb,0,1.64,0,.46,3.4,.74);orb(m,0x85e2ff,0,3.05,0,1.99,.39,1.97);
 orb(m,c,0,3.61,0,2.17,1.39,2.17);
 for(let j=0;j<9;j++){const a=j*TAU/9;orb(m,0xffe6b2,cos(a)*1.7,4.33,sin(a)*1.7,.32,.187,.32)}
 for(let j=0;j<4;j++)orb(m,0xffedb5,cos(j*1.85)*.71,4.88,sin(j*1.85)*.71,.35,.17,.34)
}
function dais(g,x,y,z,c,size){
 const r=group(g,x,y,z);r.scale.setScalar(size);
 cyl(r,ink,0,.12,0,2.33,.36);cyl(r,honey,0,.35,0,2.1,.12);
 cyl(r,0x184961,0,.43,0,1.93,.14);hoop(r,c,0,.51,0,1.64,.057,true);
 for(let j=0;j<8;j++){
  const s=group(r);s.rotation.y=j*PI/4;
  const q=spike(s,j%2?pearl:c,0,.55,1,j%2?.28:.37,j%2?.74:1.48);q.rotation.x=PI/2;q.scale.z=.06
 }
}
function pagoda(g,x,y,z,k){
 const r=group(g,x,y,z),c=palette[k];
 for(let j=0;j<3;j++){
  const m=group(r,0,4.21*j,0);m.scale.setScalar(1-.125*j);
  cyl(m,ink,0,.34,0,4,.65,1,8);
  cyl(m,k===0?0xaf2937:0x21768b,0,2,0,3.15,3.25,1,8);
  for(let i=0;i<8;i++){
   const b=group(m);b.rotation.y=i*PI/4;
   box(b,honey,1.22,2,2.96,.21,3.41,.22);
   box(b,0xffeca3,0,2.22,3.14,1.35,1.76,.17);
   box(b,0x87404e,0,2.22,3.24,.14,1.76,.1);
   box(b,0x87404e,0,2.22,3.24,1.35,.11,.1);
   orb(b,c,0,3.31,4.52,.343,.52,.33)
  }
  eaves(m,j)
 }
 spike(r,honey,0,14.31,0,1.11,4.15);hoop(r,honey,0,16.33,0,1,.13);jewel(r,c,0,16.33,0,.57)
}
function roseGate(g,x,y,z,c){
 for(const a of [-1,1]){
  cyl(g,0xb43742,x+a*4,y+4.4,z,.44,8.8,.87);cyl(g,ink,x+a*4,y+.91,z,.6,1.82);
  for(let j of [1.8,5.6,7.7])cyl(g,honey,x+a*4,y+j,z,.56,.25);
  line(g,0xffbb39,[[x+a*4,y+6,z],[x+a*2.9,y+5.33,z],[x+a*.35,y+4.93,z]],.066);
  orb(g,c,x+2.55*a,y+5.08,z,.4,.59,.4)
 }
 box(g,0xb93243,x,y+6.46,z,10.36,.62,.56);
 box(g,0xffc553,x,y+7.86,z,12,.46,.83);
 line(g,ink,[[x-6.8,y+8.8,z],[x-4,y+8.4,z],[x,y+8.24,z],[x+4,y+8.4,z],[x+6.8,y+8.8,z]],.55,14);
 jewel(g,0xffec86,x,y+6.49,z+.54,.89)
}
function prismArt(scene,world){
 const clusters=[],landmarks=[],rotors=[],icons=[],lifts=[],springs=[],gems=[],wildGates=[],flames=[];
 const region=(x,z,r=130)=>{const o=group(scene,x,0,z);clusters.push({o,x,z,r});return o};
 function feature(x,z,fn){
  const g=region(x,z,145);fn(g);pack(g);landmarks.push(g);return g
 }
 const floater=(x,z,y,k)=>{
  const o=region(x,z,166);o.position.y=y;
  cyl(o,0x53476e,0,-3.3,0,1.24,6.8,4.6,8);cyl(o,0x847785,0,-.96,0,5.96,1.45,1.13,9);
  cyl(o,0x58b8a0,0,-.07,0,6.64,.56,.96,9);orb(o,0x97e558,0,.35,0,6.15,.88,6.1);
  for(let j=0;j<9;j++){const a=j*TAU/9;rock(o,0x695781,cos(a)*4,-1.47,sin(a)*4,1.7,1.9+cos(a*3),1.84)}
  canopy(o,k);
  if(k===0)tree(o,1,1,0,1.06,0xff548e);
  if(k===1)pagoda(o,0,.48,0,1);
  if(k===2)mushroom(o,0,.44,0,2,0x996afa);
  if(k===3)for(let l=-1;l<=1;l++)jewel(o,0x53e1ff,l*1.41,3,0,l?1:2.39);
  pack(o);
  const fall=region(x,z+5.18,143);falls(fall,y);
  for(let j=0;j<6;j++){
   const m=box(fall,lit(j%2?pearl:0x96fff1,.71),j*.65-1.72,4,2.34,.09+j%2*.2,2.1+.63*j,.07);
   springs.push({m,y,j})
  }
  for(let j=0;j<8;j++)orb(fall,0xc0fcff,cos(j)*1.62,.24,sin(j)*.67,.67,.42+.31*sin(j),.64);
  pack(fall)
 };
 for(const v of [[10.9,-11,10.25,4],[-36,-52,14.4,4],[-38,-21,18,0],[46,-36,23,3],[30,96,23,2],[-98,51,17,1],[-219,-25,19,0],[-23,-249,20,1],[21,-256,24,3],[241,-38,22,3],[23,216,19,2],[-239,-217,20,1],[192,201,22,2]])floater(...v);
 // Low foliage skirts each plaza, with the centre clear for warning circles.
 function gardens(x,z,r,k){
  const verge=region(x,z,76);
  const leaf=[[0x20996e,0x8bcf42],[0x2aae94,0xacf069],[0xa45031,0xec992f],[0x3945ae,0x51c4ce]][k];
  const colours=[[0xff5587,0xffd5ec],[0xc9f6ff,0xfffffb],[0x9feafa,0xffc33e],[0x6efaf4,0xff8ad1]][k];
  for(let n=0;n<64;n++){
   const a=2.4*n+k,rho=r*(.6+.11*cos(n*4.07)+.053*sin(n));
   const u=cos(a)*rho,v=sin(a)*rho*.95,y=terrain(x+u,z+v);
   if(y<1.46||Math.abs(u)<4.2&&v>0)continue;
   const scale=.53+.43*sin(n*2.35)**2;
   const t=group(verge,u,y-.025,v);t.rotation.y=a;t.scale.setScalar(scale);
   for(let j=-1;j<2;j++){
    const blade=rock(t,leaf[j===0?0:1],.26*j,.29,0,.136,j?.52:.7,.196);
    blade.rotation.set(.47*sin(a+j),a,-j*.69)
   }
   if(n%3===0){
    for(let i=0;i<5;i++){
     const a=i*TAU/5;
     rock(t,colours[n%2],.273*cos(a),.77,.273*sin(a),.25,.134,.18).rotation.y=-a
    }
    rock(t,honey,0,.85,0,.21,.2,.21)
   }
  }
  for(let n=0;n<136;n++){
   const a=n*2.39,d=r*(.25+.41*sin(4.09*n)**2),u=d*cos(a),v=d*sin(a),y=terrain(x+u,z+v);
   if(y<1.45)continue;
   const petal=rock(verge,n%3?colours[n%2]:leaf[1],u,y+.027,v,.071,.036,.16+.06*sin(n));
   petal.rotation.y=n*.58
  }
  pack(verge)
 }
 for(let j=0;j<wild.ports.length;j++){
  const {x,z,r}=wild.ports[j],k=j%4,c=palette[k],a=wild.altar(j);
  gardens(x,z,r,k);
  const paving=region(x,z,64);courtyard(paving,r,terrain(x,z),k,j);pack(paving);
  const y=terrain(a.x,a.z);const base=region(a.x,a.z,99);
  dais(base,0,y-.31,0,c,1.18);pack(base);
  const gem=group(base,0,y+2,0);jewel(gem,c,0,0,0,.79);hoop(gem,honey,0,0,0,1.45,.07);
  for(const s of [-1,1])orb(gem,pearl,s*1.45,0,0,.166);
  icons.push({gem:pack(gem),base,j,y});
  if(j<4){
   if(k===0){feature(x,z-17,g=>pagoda(g,0,1.9,0,0));feature(x-14,z-7,g=>roseGate(g,0,1.9,0,c)).rotation.y=.39}
   if(k===1){
    feature(x,z-19,g=>{
     for(let i=-1;i<=1;i++){hoop(g,i?0xf9cb64:pearl,0,10,i*.64,8-i*.8,.047);jewel(g,c,0,9,i*.7,2.34)}
     for(const s of [-1,1]){cyl(g,0x81d0dd,s*8,6,0,1.42,12,.72,8);spike(g,honey,s*8,13.4,0,1.3,3.8);orb(g,cream,8*s,15.46,0,.51)}
    })
   }
   if(k===2){
    feature(x,z-20,g=>{
     for(let i=-2;i<=2;i++){const h=13-2.85*Math.abs(i);
      cyl(g,0x7d3445,i*4,h*.5,0,2.24,h,1,12);
      for(let j=0;j<3;j++)cyl(g,0xff9d43,i*4,h-j*.64,0,2.39,.35);
      cyl(g,ink,i*4,h+.65,0,2.37,1.2);orb(g,0xffc033,i*4,h+1.23,0,1.8,.29,1.8)}
    });
    for(const i of [-1,0,1]){const parent=region(x+i*7,z-16);rotors.push(cog(parent,0,i?7:11,0,i?3.3:5.7,i?0xffae34:0xffcf5a))}
   }
   if(k===3){
    feature(x,z-19,g=>{hoop(g,honey,0,11,0,6,.12);orb(g,0xffea9e,0,11,0,5.54,5.54,.56);orb(g,0x513690,1.91,12.45,.46,4.9,4.9,.56);
     for(const v of [-1,1])line(g,0xb894ff,[[v*8,0,0],[v*9,8,0],[v*6,14,0],[v*9,19,0]],.74)})
   }
  }
  for(let n=0;n<(j===4?3:8);n++){
   const ang=n*TAU/8+.15,px=x+cos(ang)*r*.83,pz=z+sin(ang)*r*.81;
   if(pz>z+2&&Math.abs(px-x)<r*.48)continue;
   feature(px,pz,g=>{
    const yy=terrain(px,pz);
    if(k===0)tree(g,0,yy,0,1.25+.34*sin(n),0xef6393);
    if(k===1){for(let h=-1;h<=1;h++){const height=9+sin(n+h*2)*4;rock(g,0xb6ede9,h*1.57,yy+height*.42,0,1.84,height*.64,1.89);jewel(g,0x2da8da,h*1.57,yy+height,0,1.19)}}
    if(k===2){for(let h=-1;h<=1;h++){const height=5+sin(n+h)*3;cyl(g,0x9d4248,h*2,yy+height*.5,0,1.89,height,.8,7);cyl(g,0xff9831,h*2,yy+height,0,1.71,.66,.88,7)}}
    if(k===3){mushroom(g,0,yy,0,1.91+sin(n)*.73,0x974add);mushroom(g,1.8,yy,.85,.89,0x2ecfbb);mushroom(g,-1.47,yy,2.32,.63,0xe564c1)}
   })
  }
 }
 for(const [i,[x,z,w,d,h,k]] of wild.lands.slice(8).entries()){
  const m=region(x,z,97);
  if(k==='moon')mushroom(m,-3,h,-3,1.4,0x9d60d9);
  if(k==='sky')for(let j=-1;j<=1;j++)jewel(m,j?0x499adc:0x2edfe0,j*1.7,h+1.7,-3,j?1.41:2.75);
  if(k==='bloom')tree(m,-4,h,-3,.81,0xfb73ac);
  if(k==='brass'){cog(m,-2,h+2,-3,2.5,gold);cog(m,-5,h+4,-3,1.87,0xff9e36)}
  pack(m)
 }
 for(const a of wild.gusts){
  const m=region(a.x,a.z,65),y=terrain(a.x,a.z);
  for(let j=0;j<5;j++){
   const o=hoop(m,lit(j%2?0xb7ffdf:0xf3ffff,.55),0,y,0,1.98,.039,true);lifts.push({j,o,y})
  }
  for(const s of [-1,1])for(let n=0;n<3;n++)box(m,glow(0xfeffae),s*.39,y+.16+n*.86,0,1.12,.19,.21).rotation.z=-s*.61
 }
 wild.gates.forEach(({x,z},j)=>{
  const m=region(x,z,82),o=group(m,0,terrain(x,z)+2.36,0);
  const b=wild.gates[(j+1)%8];o.rotation.y=Math.atan2(b.x-x,b.z-z);
  hoop(o,gold,0,0,0,3.64,.08);hoop(o,glow(0xfffdd8),0,0,0,3.36,.042);
  wildGates.push(pack(o))
 });
 wild.bells.forEach(({x,z},j)=>{
  const o=region(x,z,99);dais(o,0,1.35,0,honey,.88);
  gems.push(jewel(o,[0xff5684,0xffdc38,0x3fdbff][j],0,3.51,0,1.33));shadow(o,0,1.72,0,1.01)
 });
 wild.fireflies.forEach(({x,z},j)=>{
  const o=group(scene);orb(o,glow(honey),0,0,0,.5);orb(o,lit(0xffbc28,.25),0,0,0,1.05);
  for(const a of [-1,1])orb(o,pearl,a*.56,.31,0,.422,.23,.136).rotation.z=a*.55;
  flames.push(o)
 });
 const sparkles=Array.from({length:34},(_,i)=>orb(scene,glow([0xffea83,0x96fff2,0xffacce,pearl][i%4]),0,0,0,.1));
 const fish=Array.from({length:9},(_,j)=>{
  const o=group(scene),c=[0xfe7151,0xffc525,0x24afcf][j%3];
  orb(o,c,0,0,0,.17,.23,.51);orb(o,pearl,0,0,.06,.18,.239,.083);
  for(const v of [-1,1])orb(o,c,v*.1,0,-.52,.084,.26,.22).rotation.x=v*.72;
  return pack(o)
 });
 return (g,t)=>{
  const lead=g.lead,q=g.s.progress,power=q.slice(10,14).every(x=>x===3);
  const v=world.env.uni;
  v.heroA.value.set(lead.x,lead.z);const b=g.party[1]||lead;v.heroB.value.set(b.x,b.z);
  v.aurora.value=power?1:0;
  const sky=[0,1,2,3].map(i=>clamp(1.63-Math.min(distance(wild.ports[i],lead),distance(wild.ports[i+4],lead))/57,0,1));
  v.tint.value.set(...sky);const mood=Math.max(...sky);
  for(const {o,x,z,r} of clusters)o.visible=Math.abs(lead.x-x)<r&&Math.abs(lead.z-z)<r;
  for(const o of landmarks)if(o.visible){
   const f=o.position.x-world.center.x,h=o.position.z-world.center.z,dy=sin(world.yaw)*f+cos(world.yaw)*h;
   if(dy>0&&dy<world.dist+2&&Math.abs(f*cos(world.yaw)-h*sin(world.yaw))<5.4)o.visible=false
  }
  for(const {g:gnd,props,far,tufts,x,z} of world.land.chunks){
   const d=(x-lead.x)**2+(z-lead.z)**2;
   props.visible=d<106**2;gnd.visible=d<69**2;tufts.visible=d<49**2;far.visible=!gnd.visible&&d<198**2
  }
  for(const {m,y,j} of springs)m.position.y=y-((t*10+j*3.93)%(y-1));
  for(const {j,o,y} of lifts){const a=(t*.56+j*.2)%1;o.position.y=y+a*8;o.scale.setScalar(1.42+a);o.material.opacity=.58*(1-a)}
  for(const {gem,base,j,y} of icons){gem.rotation.y=t*1.5;gem.position.y=y+2.32+.34*sin(t*2);gem.visible=q[j+10]!==1;gem.scale.setScalar(q[j+10]===3?.46:1)}
  rotors.forEach((o,j)=>o.rotation.z=t*(j===1?.36:-.57));
  wildGates.forEach((o,j)=>{o.visible=g.trial?.i===15?g.trial.n===j:!j;o.rotation.z=t*.73});
  gems.forEach((o,j)=>{o.rotation.y=t*1.07;o.position.y=3.63+.29*sin(t*3+j)});
  flames.forEach((o,j)=>{
   const f=g.trial?.i===17&&g.trial.got.includes(j),p=f?lead:wild.fireflies[j];
   o.visible=q[17]!==3&&distance(lead,p)<65;
   o.position.set(p.x+sin(t*2+j*2)*1.8,(f?p.y:1.8)+2+.55*sin(t*3+j),p.z+cos(t*2+j*2)*1.8)
  });
  const az=world.yaw;
  sparkles.forEach((o,i)=>{
   o.visible=mood>.05||power;if(!o.visible)return;
   o.position.set(lead.x+sin(i*1.63)*17+cos(t+i*4),.62+(i*3.11+t*.92)%9,lead.z-8+cos(i*4.29)*13);
   o.scale.setScalar(.041+.106*(.5+.5*sin(i+t*2)))
  });
  fish.forEach((o,i)=>{
   const phase=t*.55+i*.26,side=sin(phase)*(8+i*.8),depth=8+cos(phase)*5+sin(i)*1.3;
   const x=lead.x+side*cos(az)-depth*sin(az),z=lead.z-side*sin(az)-depth*cos(az),u=sin(t*2.21+i*.37);
   o.visible=lead.y<2&&terrain(x,z)<.06&&u>.04;
   o.position.set(x,u*1.17-.08,z);o.rotation.set(-cos(t*2.21+i*.37)*.57,az+PI/2+phase,sin(t*8+i)*.26)
  });
  if(mood>0)scene.fog.color.lerp(new T.Color([0xffbcba,0xbdeffb,0xffb57f,0x57498e][sky.indexOf(mood)]),mood*.89);
 }
}

return {guardian,animateGuardian,prismArt}})();
