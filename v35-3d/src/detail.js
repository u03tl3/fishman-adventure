modules.detail=(()=>{
// Hand-shaped scenery. Fine details are batched by island so we can cull whole gardens.
const {group,mesh,orb,box,rock,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,blue,cream,scarlet,gold}=modules.models;
const {terrain,clamp}=modules.engine;
const T=THREE;
const ink=0x203153,honey=0xffcf4b,pearl=0xfffaeb;
const paint=(l,r,t)=>new T.Color(l).lerp(new T.Color(r),clamp(t,0,1));
function surfaceGrid(g,w,h,fn,reverse=false){
 const v=[],idx=[],c=[];
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  const [x,y,z,tint]=fn(i/w,j/h,i,j);v.push(x,y,z);
  const a=tint.isColor?tint:new T.Color(tint);c.push(a.r,a.g,a.b);
  if(i&&j){const k=i+(w+1)*j,u=k-1,b=k-w-1,a=b-1;if(reverse)idx.push(a,u,b,b,u,k);else idx.push(a,b,u,b,k,u)}
 }
 const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 return mesh(g,geo,0xffffff,0,0,0)
}
function tender(g,x,z,c,flagship=false){
 const m=group(g,x,0,z);m.rotation.y=flagship?-.49:sin(x)*1.13;
 if(flagship)m.scale.setScalar(1.33);
 // Lapstrake hull, brass rubbing strip and a small bowsprit.
 for(let i=0;i<5;i++){
  const y=[.05,.42,.67,.91,1.05][i];
  orb(m,[0x172b52,0x1d5777,0xdd7339,0xffca53,0x783c39][i],0,y,0,2.7+.13*i,.61-.063*i,1.01+.059*i)
 }
 for(const s of [-1,1]){
  for(let j=-2;j<=2;j++){
   const u=group(m,j*.9,.648,s*(1.12-.06*j*j));u.rotation.y=j*.164*s;
   orb(u,ink,0,0,0,.148,.148,.072);orb(u,honey,0,0,s*.044,.114,.114,.062);orb(u,blue,0,0,s*.071,.081,.081,.074)
  }
  line(m,0xdf9454,[[0,7.36,0],[s*1.49,4.23,0],[s*2.85,1.23,0]],.021,4)
 }
 cyl(m,0x764239,0,4.34,0,.102,6.86,.69);
 for(const s of [-1,1]){
  const h=s===-1?5.74:4.69;
  for(let k=0;k<6;k++){
   surfaceGrid(m,7,3,(u,v)=>{
    const t=(k+v)/6;
    const edge=(1-t)*2.87;
    return [s*(.113+edge*u),1.54+t*h+u*.14,.12+.71*sin(PI*u)*sin(2.42*(1-t))+.09*sin(v*PI),
     paint(k%3===0?c:pearl,k%3===0?0xb12541:0xffc681,.51*(1-v)+.23*u)]
   },s===-1)
  }
  box(m,0x723641,s*1.48,1.53,.1,3.02,.083,.086)
 }
 pennant(m,0,7.58,0,1.36,c);
 orb(m,honey,0,7.861,0,.153)
}
function pennant(g,x,y,z,s,c){
 surfaceGrid(g,6,2,(u,v)=>[x-u*s,y+(.5-v)*s*(.62-.48*u)+.087*sin(u*6),z+sin(7*u)*.15,paint(c,honey,.15+.13*sin(u*5.7))],true)
}
function harbour(g,y){
 // Old dock planks with varying UV-like grain, bevels and recessed brass rivets.
 const woods=[0xc98348,0xb86b3d,0xc37840,0xd18c52,0xcd7f46,0xca7840,0xd98748];
 box(g,0x512d33,0,y-.204,0,4.82,.31,15.03);
 for(let i=0;i<25;i++){
  const z=-7.2+i*.6,co=woods[i%7],u=group(g,0,y,z);
  const w=2.49+.046*sin(i*7);
  box(u,co,0,-.142,0,w*2,.282,.573);
  box(u,0xe29b5d,0,.001,-.266,w*2-.026,.011,.035);
  box(u,0x864532,0,-.004,.27,w*2,.02,.031);
  for(let j=0;j<5;j++){
   const a=sin(i*3.4+j*5.53),left=(w-1.11)*a,d=.32+.76*sin(i+j*3)**2;
   surfaceGrid(u,7,1,(v,b)=>[left+(v-.5)*d*2,.009,j*.097-.189+.018*sin(v*6+j+2*i)+(b-.5)*.032*sin(v*PI),paint(co,j%2?0xffbe6e:0x7d392b,.48)],true)
  }
  for(const s of [-1,1]){
   cyl(u,0x854934,2.08*s,.006,0,.069,.016,1,7);cyl(u,0xffc077,2.08*s,.015,0,.039,.011,1,7)
  }
 }
 for(const s of [-1,1]){
  box(g,0x773c2a,s*1.9,y-.446,0,.275,.459,15);
  for(let k=0;k<5;k++){
   const z=3.45*k-7;
   const o=group(g,s*2.49,0,z);
   cyl(o,0x854538,0,.96,0,.199,2.71);
   cyl(o,0xc4793f,0,2.31,0,.196,.067);
   cyl(o,0xffca68,0,2.147,0,.216,.087);
   for(let j=0;j<3;j++)cyl(o,0xffda96,0,1.751+j*.111,0,.221,.1);
   if(k<4)line(o,0xf6c680,[[0,1.93,0],[0,1.52,1.73],[0,1.93,3.45]],.057,11);
   if(!k||k===4){
    cyl(o,0x264362,0,2.395,0,.256,.14);cyl(o,0xffee8e,0,2.682,0,.2,.509);
    spike(o,0x14758a,0,3.035,0,.331,.338);orb(o,honey,0,3.23,0,.088);
    for(let i of [-1,1])box(o,blue,i*.169,2.671,.095,.039,.504,.043)
   }
  }
  for(let j=0;j<3;j++)hoop(g,0xf3b568,s*2.48,1.231,-6.8,.56-j*.13,.132)
 }
 // Signal colours hang out to the sides, keeping the route and name tags clear.
 for(const s of [-1,1]){
  const post=group(g,4.32*s,0,-2.62);post.rotation.z=-s*.069;
  cyl(post,0x773926,0,4.72,0,.143,9.76,.66);
  cyl(post,0x146687,0,.79,0,.316,2.51,.91);
  for(let j of [1.71,2.12,8.52,8.72,9.41])cyl(post,honey,0,j,0,j<3?.323:.152,.136);
  orb(post,gold,0,9.778,0,.213)
 }
 const span=u=>[u*10-5,9.19-1.08*sin(u*PI),-2.62+.23*sin(u*PI)];
 line(g,0xffdb94,Array.from({length:11},(_,j)=>span(j/10)),.038,17);
 for(let j=0;j<12;j++){
  const c=[0xff5442,0xffb729,0x0fbac4,0xfff6d2,0xff4c46,0x2197ef][j%6];
  surfaceGrid(g,5,4,(a,b)=>{
   const [x,y,z]=span((j+.5+(a-.5)*(.92-.9*b))/12);
   return [x+.109*b,y-b*(.72+.147*cos(j)),z+b*.193+.084*sin(4*a+j),paint(c,0x762445,.24*(1-b))]
  },true)
 }
}
function fronds(g){
 for(let j=0;j<12;j++){
  const o=group(g,.755,4.47,.15);o.rotation.y=j*2.4;o.rotation.x=.39-j*.092;
  const col=[0x107253,0x0f9656,0x229e51,0x5cae36][Math.floor(j/3)];
  const tip=j>6?0xd4e948:0x92d835;
  const len=2.99+.44*sin(1.454*j);
  surfaceGrid(o,4,19,(u,t,i,h)=>{
   const v=u*2-1;
   let w=.664*Math.pow(sin(PI*t),.79)+.004;
   if(h%3===1&&i%4===0)w*=.37;
   return [w*v,1.29*sin(2.84*t)-1.12*t*t-.34*Math.abs(v)*w,len*t-.119*v*v,
    paint(col,tip,.06+.59*t*t+.132*(1-Math.abs(v))+.11*sin(h*1.898))]
  },true);
  if(j%2===0)line(o,0xa0cc49,Array.from({length:7},(_,h)=>[0,1.29*sin(2.84*h/6)-1.12*(h/6)**2+.006,h/6*len]),.024,7)
 }
}


// Each island gets a different colour ramp and painted pools of shade around scenery.
const palettes={
 bloom:[0x33a488,0x93d75e,0x127b85,0xfdd098,0xf79c93],
 sky:[0x39b98d,0xc0e762,0x2a8799,0xa0e8d4,0xfffaeb],
 moon:[0x373576,0x8658a7,0x1c204e,0x37a9c5,0x4db8b5],
 brass:[0x8c3745,0xd97543,0x552c51,0xffc362,0xcd563e],
 home:[0x2faa59,0xadde3b,0x107868,0xffda92,0xb8db4b],
 city:[0xc88769,0xf5c181,0x955667,0xffdb94,0xf0cd91],
 library:[0x39a481,0x8ad5a7,0x1c5d81,0xffdf95,0x88cc87],
 fort:[0x3e7561,0x9cba4b,0x49354f,0xf7cb78,0xc3bb40],
 ice:[0x88cbea,0xeaffff,0x417cb6,0xb6e4ff,0xf8fdff],
 ember:[0x4c2848,0x853346,0x24213d,0xff9140,0x973f4a],
 storm:[0x413b8d,0x9371b6,0x28225b,0xa880cc,0x63cbb5],
 meadow:[0x50ac47,0xd5e445,0x306849,0xffdc83,0xffcc66]
};
function islandColour([x,z,w,d,h,kind]){
 const [dark,light,cool,sand,brim]=(palettes[kind]||palettes.home).map(c=>new T.Color(c)),shades=[];
 if(w>=19&&['moon','brass','sky','bloom'].includes(kind)){
  for(let n=0;n<8;n++){
   const a=n*PI/4+.15,px=cos(a)*w*.83,pz=sin(a)*w*.81;
   if(pz>2&&Math.abs(px)<w*.48)continue;
   shades.push([px+1.6,pz-.78,5.7])
  }
  shades.push([0,w-.6*d-1.6,3.8],[3,-17,8.4]);
  if(kind==='bloom')shades.push([-13,-7,4.8],[11,-6,5]);
 }
 if(kind==='home')shades.push([-5.7,-12,3.8],[7,-12,3.5],[-11,3,3.6],[13,-1,3.6]);
 if(kind==='fort')shades.push([0,-14,16]);
 return (u,v,r)=>{
  const a=u+x,b=v+z;
  const variation=sin(.44*a+.36*b+sin(.54*b))*sin(a*.14-b*.67)*.17+.16*sin(a*.197-b*.208)+.12*sin(.31*a+.42*b)+.038*sin(a*12.01+b*13.314)+.045*sin(a*3.13-b*5.31);
  const c=dark.clone().lerp(light,clamp(.467+variation,.017,1));
  if(r>.73)c.lerp(brim,clamp((r-.736)*14.1+.36*variation,0,1));
  if(r>.79)c.lerp(sand,clamp((r-.789)*13.41+.5*variation,0,1));
  let shade=0;
  for(const [a,b,size] of shades){
   const f=Math.max(0,1-((u-a)**2+(v-b)**2)/(size*size));shade=Math.max(shade,f*f)
  }
  c.lerp(cool,shade*.82);
  if(r>.933)c.multiplyScalar(1-.39*clamp((r-.933)*9.1,0,1));
  if(kind==='moon'&&r<.79)c.lerp(new T.Color(0x3ba9b2),.34*clamp(.13+sin(.54*a)*sin(.48*b),0,1));
  if(kind==='ember')c.lerp(new T.Color(0xfc5725),.72*clamp((Math.abs(sin(.68*a+.42*b+sin(.64*b)))-.94)*17,0,1));
  return c.multiplyScalar(.927+.051*sin(a*31.41+b*16.59)+.043*sin(b*2.68+a*2.57))
 }
}
function leaf(g,x,y,z,ang,h,w,colour,dip=.52){
 const c=cos(ang),s=sin(ang);
 surfaceGrid(g,2,3,(u,t)=>{
  const b=(u-.5)*w*2*(.02+sin(t*PI)),a=t*h*dip;
  return [x+a*c-b*s,y+h*t-.37*t*t*h-Math.abs(b)*.36,z+a*s+b*c,paint(colour,0xfff995,t*t*.44).multiplyScalar(.29+.71*t)]
 },true)
}
function clump(g,x,y,z,s,moon,colour,seed){
 for(let j=0;j<7;j++){
  const a=j*2.4+seed;
  leaf(g,x,y,z,a,(.72+.37*cos(j*2.54))*s,.193*s,moon?j%2?0x168baa:0x56409f:j%2?0x0b774a:0x2fa438,.85)
 }
 if(colour){
  const u=group(g,x,y+.51*s,z);u.scale.setScalar(s*.83);u.rotation.y=seed;u.rotation.x=.52;
  for(let j=0;j<6;j++){
   const a=TAU*j/6;
   surfaceGrid(u,2,3,(v,t)=>{
    const l=.073+.33*t,w=(v*2-1)*(.039+.119*sin(PI*t*.84));
    return [l*cos(a)-w*sin(a),.24*t*t+.36*Math.abs(w),l*sin(a)+w*cos(a),paint(0xff9a37,colour,t*1.79)]
   },true)
  }
  orb(u,0xffd433,0,.088,0,.137,.126,.137)
 }
}
function tuftField(g,[x,z,w,d,h,kind]){
 if(w<13||['city','ice','brass','ember'].includes(kind))return;
 let state=78986+x*4297+z*193;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const moon=kind==='moon'||kind==='storm',flowers=moon?[0x27ecfa,0xdca8ff,0xff81ea]:kind==='bloom'?[0xff4577,0xfff1de,0xff949d]:[0xffaa24,0xff6058,0xfffee4];
 const blades=[],colours=[];
 const grass=(a,b,y,seed)=>{
  const c=moon?paint(0x416eb8,0x62e2e0,rand()):paint(0x268840,0xace946,rand());
  for(let k=0;k<4;k++){
   const t=k*1.975+seed,dx=.137*cos(t),dz=.137*sin(t);
   blades.push(a-dx*.7,y,b-dz*.7,a+dx*.7,y,b+dz*.7,a-dz*1.52,y+.121+.367*rand(),b+dx*1.52);
   colours.push(c.r*.43,c.g*.43,c.b*.43,c.r*.43,c.g*.43,c.b*.43,c.r,c.g,c.b)
  }
 };
 for(let i=0;i<Math.floor(w*28);i++){
  const ang=rand()*TAU,rho=.17+rand()*.63,u=w*cos(ang)*rho,v=d*sin(ang)*rho;
  const a=x+u,b=z+v,y=terrain(a,b);
  if(y<h-.13||Math.abs(u)<3.54&&Math.abs(v)>4)continue;
  if(rho>.49&&i%11===0){
   const s=.68+.633*rand();
   clump(g,a,y-.017,b,s,moon,flowers[i%3],ang);
   for(const f of [-1,1])clump(g,a+f*.42*s,y-.083,b+f*.54,s*.65,moon,f===1?flowers[(i+1)%3]:0,ang+f)
  }else if(rho>.4||i%4===0)grass(a,b,y-.018,ang)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(blades,3));geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));geo.computeVertexNormals();mesh(g,geo,0xffffff,0,0,0);
}
function lamp(g,x,y,z,k){
 const u=group(g,x,y,z),dark=[0x742947,0x1b6799,0x813334,0x2d2368][k];
 const light=[0xffaa55,0xadfffd,0xffc352,0x5afaff][k];
 for(const [h,r,s,co] of [[.11,.65,.25,ink],[.26,.55,.09,honey],[.85,.29,1.22,dark],[1.46,.52,.21,ink],[1.58,.51,.08,honey],[1.93,.386,.64,light],[2.28,.61,.138,dark]]){
  cyl(u,co,0,h,0,r,s,1,8)
 }
 spike(u,ink,0,2.52,0,.7,.413);orb(u,honey,0,2.78,0,.117);
 for(let i=0;i<4;i++)box(u,dark,.37*cos(PI/4+i*PI/2),1.93,.37*sin(PI/4+i*PI/2),.063,.702,.063)
}
function courtyard(g,r,h,k,j){
 const [pave,side,tile,lustre,trim]=[
  [0xffe5b3,0x8b5963,0xe39c7f,0xffdb88,0xc84f67],
  [0xf8feeb,0x387895,0x8ecaba,0xffdc76,0x159da5],
  [0xcb7040,0x582333,0x873944,0xffbd4b,0x482c3f],
  [0x8977c5,0x241d53,0x584697,0x4cecec,0x332570]
 ][k];
 const z=j<4?12:7;
 const paving=group(g,0,h,z);
 const slab=(x,z,w,d,angle,c)=>{
  const m=group(paving,x,0,z);m.rotation.y=angle;
  const length=1.1*(1+.074*sin(x*3+z*4.12));
  for(let i=0;i<2;i++){
   const a=cyl(m,i===0?side:c,0,.006+.025*i,0,w*length*(1-.055*i),.045,.92,6);a.scale.z=d*length*(1-.046*i)
  }
 };
 // Worn stone approach dividing into short side trails around the central boss arena.
 for(let n=0;n<(j<4?6:5);n++){
  let a=3.38+1.02*n;
  for(let s=-1;s<=1;s++){
   if(n>3&&s===1&&j>3)continue;
   const x=s*1.35+.19*sin(a*1.2)+.087*cos(n*8+s),v=a+.188*sin(n*6.72+s*2);
   if(terrain(g.position.x+x,g.position.z+z+v)<h-.05)continue;
   slab(x,v,.76,.561,.11*sin(n*3+s*3.45),cos(n*5.63+s*3.39)>.162?pave:tile)
  }
 }
 for(const s of [-1,1]){
  for(let n=0;n<9;n++){
   const a=(n+2)*.119;
   slab(s*(3+sin(a)*(r*.47-2)),(cos(a)-1)*r*.49,.78,.586,s*a-.98,n%3?pave:tile)
  }
  if(j<4)for(let n=0;n<2;n++){
   const a=s*(5.17+2.7*n),b=4.28-n*4.16;
   lamp(paving,a,0,b,k);
   for(let j=0;j<6;j++){
    const u=j*2.4;
    clump(paving,a+1.01*cos(u),-.078,b+.85*sin(u),1.137+.392*cos(j*2),k===3,j%3===0?0xffefe3:k===3?0xff96ee:0xff6381,u)
   }
  }
 }
 for(let j=0;j<3;j++){
  const r=[2.92,2.77,2.53][j];cyl(paving,[side,lustre,trim][j],0,.016+.014*j,0,r,.028,1,36)
 }
 for(let n=0;n<16;n++){
  const m=group(paving);m.rotation.y=n*PI/8;
  box(m,n%2?lustre:pave,0,.066,2.67,.147,.031,.147).rotation.y=PI/4
 }
 // A petal-shaped inlaid compass, flush with the floor.
 if(j<4){
  const circle=group(g,0,h+.016,-1);
  for(let i=0;i<3;i++){
   const a=hoop(circle,[side,tile,lustre][i],0,i*.009,0,[8.78,8.54,8.3][i],i===0?.025:.014,true);
   a.scale.z=.018
  }
  for(let n=0;n<16;n++){
   const petal=group(circle);petal.rotation.y=n*PI/8;
   surfaceGrid(petal,2,9,(u,t)=>[(u-.5)*1.98*sin(t*PI),.037+.003*sin(u*PI),8.06-t*(n%2?2.07:4.29),paint(trim,tile,t*.72+.19*cos(u*PI*2))],false)
  }
 }
}


// Swept tiled eaves with ridge caps, corner bells and vermilion bracket sets.
function eaves(m,tier){
 for(let side=0;side<8;side++){
  const u=group(m);u.rotation.y=side*PI/4;
  const roof=(a,t)=>{
   const w=(2*a-1),span=2.14+2.94*t;
   return [w*span*.4142,5.63-2.1*t+.562*t*t+.684*t*t*w**4,span]
  };
  surfaceGrid(u,14,7,(a,t,i)=>{
   const [x,y,z]=roof(a,t);return [x,y+.051*(i%2),z,paint(i%2?0x187683:0x0d425e,0x24ada5,t*t*.37)]
  });
  const rim=Array.from({length:10},(_,i)=>roof(i/9,1));
  for(let j=0;j<3;j++)line(u,[0x172b50,0x751d3c,0xffb048][j],rim.map(([x,y,z])=>[x,y-.244+j*.158,z]),j===0?.146:.088,10);
  line(u,honey,Array.from({length:7},(_,i)=>roof(1,i/6)),.073,7);
  const [x,y,z]=roof(1,1);
  line(u,0xf79131,[[x,y,z],[x+.22,y+.21,z+.41],[x+.318,y+.666,z+.624]],.093,5);
  orb(u,honey,x+.318,y+.731,z+.62,.127);
  cyl(u,honey,x,y-.747,z,.036,1.353);orb(u,0xd91345,x,y-1.189,z,.233,.369,.233);
  for(const s of [-1,1]){
   box(u,0x612344,1.044*s,2.1,3.04,.22,3.35,.248);
   for(let j=0;j<3;j++)box(u,j===1?0xf9a348:0xc52035,1.04*s,3.01+j*.189,3.32+j*.182,.35+.28*j,.182,.66+j*.34);
   box(u,0x8f2f43,s*.45,2.14,3.242,.062,1.7,.1)
  }
  if(!tier&&side===0){
   box(u,ink,0,1.521,3.296,1.678,2.28,.116);
   for(const s of [-1,1])box(u,0x9b2b30,s*.401,1.5,3.392,.722,2.191,.12);
   hoop(u,gold,0,1.66,3.488,.463,.121);
   for(let n=0;n<4;n++)box(u,n%2?0x92494c:0xf2be87,0,.52-.122*n,3.76+.312*n,3.01+.41*n,.17,1.05)
  }
 }
}
function blossoms(m,c){
 for(let n=0;n<38;n++){
  const a=2.3999*n,t=.54+.37*sin(17*n),r=2.38+1.23*t;
  const x=r*cos(a),z=r*sin(a),h=5.1+1.71*sin(4.59*n)+.47*sin(n);
  const color=[0xe53e83,0xfe6192,0xffc7ba,0xff8c9a][n%4];
  orb(m,color,x,h,z,.84+.34*t,.62+.41*t,.87+.4*t);
  for(let j=0;j<3;j++){
   const k=group(m,x+.8*cos(a+j),h+.45*sin(n*3+j),z+.96*sin(a+j));k.rotation.y=-a;
   const co=n%5?0xffdbc2:0xff98c3;
   for(let i=0;i<5;i++){
    const u=i*TAU/5;
    surfaceGrid(k,1,1,(v,t)=>[(.044+t*.173)*cos(u)-(v-.5)*.136*sin(u),(.044+t*.173)*sin(u)+(v-.5)*.136*cos(u),t*.117,co])
   }
  }
 }
 for(let n=0;n<8;n++){
  const a=n*2.399;
  line(m,0x69223d,[[0,1.36,0],[.44*cos(a),.55,.44*sin(a)],[1.84*cos(a),-.25,1.84*sin(a)]],.16,4);
  orb(m,n%2?0x1b855e:0x60b349,1.29*cos(a),.19,1.28*sin(a),1.04,.65,.87)
 }
}
function moonGills(m){
 for(let j=0;j<15;j++){
  const b=group(m);b.rotation.y=j*TAU/15;
  surfaceGrid(b,2,4,(a,t)=>[(a-.5)*(.11+.42*t),2.13+.33*t+.47*t*t-.111*sin(PI*a),.21+1.83*t,paint(0x8651bc,0x8bfffc,Math.min(1,t+.55*sin(PI*a)))])
 }
 hoop(m,0xb9ffff,0,2.93,0,2.01,.041,true);
 for(let i=0;i<7;i++){
  const a=i*TAU/7,h=1.52+.79*sin(i*3.49);
  cyl(m,0x91bde6,1.819*sin(a),2.72-.45*h,1.819*cos(a),.028,h*.93,1,6);
  orb(m,0x59fbff,1.819*sin(a),2.72-.92*h,1.819*cos(a),.09,.192,.09);
  leaf(m,.43*sin(a),0,.41*cos(a),a,1.44,.38,i%2?0x188491:0x39499b,.64)
 }
}
function canopy(g,k){
 const c=group(g);
 for(let j=0;j<12;j++){
  const a=j*TAU/12,t=4.81+.69*sin(2.49*j),s=cos(a)*t,z=sin(a)*t;
  orb(c,j%3===0?0x0d8370:0x19954b,s,.62,z,1.73,.86,1.83);
  orb(c,j%3===0?0x36b869:0x9ad929,s,.981,z,1.62,.742,1.71);
  for(let l=0;l<3;l++){
   const x=(6.12+l*.23)*cos(a+.091*l),v=(6.12+l*.23)*sin(a+.091*l),h=1.55+1.13*sin(j*3.93+l*1.377);
   const v1=group(c,x,0,v);v1.rotation.y=-a;
   surfaceGrid(v1,2,6,(u,t)=>[.21*sin(t*4.7),.41-h*t*1.37,(u-.5)*(.781-.631*t),paint(l%2?0x207741:0x6ab624,0x124b57,t)]);
   if(l!==0)orb(c,l%2?0xff7339:0xffb721,x,.369,v,.274)
  }
 }
 if(k===4){
  for(const [x,z,r,h] of [[-2,-2,2.7,6],[1,-1,2.3,4],[4,-1,1.89,2.56]]){
   const f=group(c,x,1,z);f.rotation.z=x*.054;
   cyl(f,0x3e6882,0,h*.5,0,r,h,.645,9);
   for(let j=0;j<3;j++)cyl(f,[0x9f9074,0x296f69,0x83cf43][j],0,h+j*.27,0,r*.807,.53,.981,9);
   for(let j=0;j<9;j++)orb(f,j%3?0x269449:0x8ed33a,cos(j*2.4)*r*.49,h+.76+.66*cos(j*2.1),sin(j*2.4)*r*.4,1.13,.97,1.18)
  }
  const palm=group(c,-2,7.99,-1);palm.scale.setScalar(.767);palm.rotation.z=.27;
  cyl(palm,0xbb713c,0,2.53,0,.212,5.1,.65);fronds(palm)
 }
}
function falls(g,h){
 for(let k=0;k<11;k++){
  const x=(k-5)*.386,w=.531+.122*sin(k*2),y=h+.76+.41*cos(k*2.4);
  surfaceGrid(g,3,14,(a,t)=>{
   const flow=sin(PI*t*.5);
   return [x+(a-.5)*w+.064*sin(7*t+2*k),y*(1-t*t),.29+1.59*flow+.21*sin(k*16)+.27*sin(a*PI),
    paint(k%3?0x31ccec:0x53ebf2,0xf1ffff,.065+.67*t**7+.72*(1-t)**3+.18*sin(a*3.1416))]
  },true);
  for(let j=0;j<3;j++)orb(g,j%2?0x8ff7ff:0xf0ffff,x+.19*sin(k),.37+.21*cos(j+k),1.31+.52*j,.476+.25*j,.81-.181*j+.26*cos(k*2.41),.61)
 }
}
function skyline(g){
 // A distant ridge on a camera-centred ring closes the horizon without blocking travel.
 for(let j=0;j<37;j++){
  const a=j*TAU/37,h=9+11*sin(j*2.453)**2+15*(.5+.5*cos(j*1.31));
  const m=group(g,246*sin(a),-3,246*cos(a));m.rotation.y=a;
  for(let b=-2;b<=2;b++){
   const f=group(m,12*b,0,8*sin(b*6.422+j));f.rotation.z=.173*sin(j+b*3.721);
   const y=h*(.25+.71*cos(b*.73)**2)+7*sin(b*2.653+j);
   if(y<3)continue;
   surfaceGrid(f,9,5,(u,t)=>{
    const a=TAU*u,r=(11+4*sin(3*a+j))*(1.312-.71*t-.598*t**7);
    return [r*cos(a),y*t+.8*sin(2*a)*t,r*sin(a),paint(0x324d7c,0x35998b,t)]
   },true)
  }
 }
}


function villa(m,w,h,d,c,street){
 // Whitewashed cornices, shuttered windows and split pantile roofs in the harbour.
 const tint=c===0xff5442?0xa82e38:c===0x2d98c4?0x17527d:c===0xffae38?0xc45929:0x13526c;
 for(let side=0;side<4;side++){
  const b=group(m);b.rotation.y=side*PI/2;
  const u=(side%2?d:w)*.5,v=(side%2?w:d)*.5;
  box(b,cream,0,.233,v+.04,2*u,.46,.17);
  for(const s of [-1,1]){
   box(b,0xfffdde,s*(u-.093),h*.5,v,.218,h,.24);
   for(let j=0;j<Math.floor(h/2);j++){
    const y=h-j*1.98-1.11;
    box(b,0xfff7cd,1.18*s,y,v+.147,1.073,.07,.057);
    for(let n of [-1,1]){
     box(b,tint,1.18*s+n*.781,y,v+.088,.22,1.42,.156);
     for(let k=0;k<4;k++)box(b,c,1.18*s+n*.78,y+.423-.28*k,v+.173,.198,.155,.095)
    }
    if(!j||street&&j===2){
     box(b,0x964230,1.18*s,y-.67,v+.303,1.346,.27,.39);
     for(let n=-2;n<=2;n++){
      orb(b,n%2?0x1d8a53:0x429337,1.18*s+.248*n,y-.479,v+.314,.219,.164,.21);
      orb(b,n%2?0xf35666:0xffbc2c,1.18*s+.248*n,y-.396,v+.46,.109,.123,.114)
     }
    }
   }
  }
  if(street&&side%2===0&&h>4.5){
   const f=group(b,0,h-2.077,v+.379);
   box(f,cream,0,0,0,4.27,.172,.907);
   for(let i=0;i<15;i++)box(f,ink,i*.29-2.03,.446,.411,.059,.795,.061);
   box(f,tint,0,.86,.411,4.18,.124,.114)
  }
  if(side===0||side===2){
   box(b,0x476c85,0,1.157,v+.044,1.02,2.14,.161);
   box(b,0x143965,0,1.559,v+.138,.74,.876,.068);
   orb(b,honey,.354,1.037,v+.187,.083);
   for(let j=-3;j<=3;j++){
    box(b,j%2?pearl:c,j*.527,2.41,v+.729,.543,.124,1.69).rotation.x=.317;
    orb(b,j%2?cream:c,j*.529,2.105,v+1.501,.272,.218,.088)
   }
  }
 }
 if(!street){
  const half=w*.53;
  for(let s of [-1,1]){
   const b=group(m,0,h+.1,0);b.rotation.y=s<0?PI:0;
   surfaceGrid(b,1,1,(u,t)=>[half*t,1.83*(1-t),d*1.12*(u-.5),tint]);
   for(let j=0;j<5;j++){
    const roof=box(b,j%2?c:tint,(j+.5)*half/5,1.83*(1-(j+.5)/5),0,half*.261,.174,d+.748);roof.rotation.z=-Math.atan2(1.83,half)
   }
   for(let i=0;i<16;i++){
    const z=(i/15-.5)*(d+.613);
    line(b,c,[[0,1.866,z],[half,.077,z]],.077,1)
   }
   surfaceGrid(b,2,1,(u,t)=>[half*(u-.5)*2*(1-t),t*1.83,d*.52,cream]);
   hoop(b,c,0,.753,d*.526,.45,.196);
   orb(b,blue,0,.751,d*.526,.386,.386,.063);
   box(b,cream,0,.751,d*.543,.706,.08,.063);box(b,cream,0,.751,d*.543,.088,.719,.067)
  }
  box(m,cream,w*.271,h+1.55,-d*.219,.682,2.02,.721);box(m,tint,w*.271,h+2.538,-d*.219,.87,.182,.867);
 }else{
  box(m,tint,-1.23,h+.392,-.71,1.617,.54,1.43);
  box(m,cream,-1.259,h+.683,-.71,1.716,.121,1.561);
  cyl(m,0x396a80,-1.18,h+.918,-.781,.23,.47)
 }
}
function promenade(g){
 for(let side=0;side<4;side++){
  const m=group(g,66,1.684,5);m.rotation.y=side*PI/2;
  for(const s of [-1,1]){
   for(let j=0;j<8;j++){
    const v=j*1.186+3.517;
    box(m,0xefd5b6,s*3.65,0,v,1.197,.11,1.142);
    box(m,j%4?cream:0xf56c46,s*3.052,.008,v,.149,.153,1.162)
   }
  }
  for(let j=-3;j<=3;j++)box(m,pearl,j*.72,.013,4.39,.433,.026,1.43);
  const a=group(m,3.55,0,5.75);
  cyl(a,ink,0,1.716,0,.102,3.42);cyl(a,ink,0,.33,0,.278,.682,.47);
  for(let j of [.633,2.892,3.13])cyl(a,honey,0,j,0,.188,.12);
  orb(a,0xffeca5,0,3.614,0,.328,.473,.331);spike(a,blue,0,4.094,0,.467,.417);
  const b=group(m,-3.78,0,8.48);box(b,0xbc6042,0,.29,0,.978,.59,2.173);
  for(let i=-1;i<=1;i++)clump(b,0,.52,i*.56,1.07,false,i?0xffbc19:0xfc4a5b,.31*i)
 }
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  box(g,i%2?0xf1ad45:cream,66+1.98*cos(a),1.719,5+1.98*sin(a),.434,.05,.434).rotation.y=-a+.785
 }
}


return {tender,fronds,harbour,tuftField,islandColour,skyline,villa,promenade,courtyard,eaves,blossoms,moonGills,canopy,falls}})();
