modules.isleart=(()=>{
const {lights,winch,mill,horn,valve,outerIslands}=modules.frontier;
const {surface,terrain,distance}=modules.engine;
const {group,mesh,orb,ball,box,rock,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,blue,cream,scarlet,gold}=modules.models;
const T=THREE;
const periwinkle=0x594aab, mint=0x54fbe2, white=0xf5ffff,navy=0x143055,amber=0xff9444;
function frontierArt(scene,lit,shadow){
 const glow=lit(mint),ember=lit(0xff6317),soft=lit(0xffee93),snow=lit(0xf7ffff);
 const silhouettes=[];
 // Local groups allow the renderer to skip dense little details beyond the horizon.
 for(const [x,z,w,d,h,k] of outerIslands){
  const skirt=group(scene);
  for(let i=0;i<13;i++){
   const a=TAU*(i+.33)/13,r=.56+.147*(1+sin(i*3.1+x)),u=x+w*r*sin(a),v=z+d*r*cos(a);
   if(w>19&&(Math.abs(u-x)<5.4||Math.abs(v-z)<6.4||k==='ember'&&v<z&&u>x))continue;
   const y=terrain(u,v),b=group(skirt,u,y-.22,v);
   b.rotation.y=a;
   const scale=(.65+.65*Math.abs(sin(x+i*1.7)))*(w>18?.845:1.04);b.scale.setScalar(scale);
   if(k==='ice'){
    for(let j=-1;j<2;j++){
     const shard=group(b,j*.79,0,j*.22);shard.rotation.z=-j*.31;
     const height=j?1.86:3.47;
     cyl(shard,j===1?0x729ff3:0x50c5ed,0,height/2,0,.62,height,.69,6);
     spike(shard,white,0,height+.448,0,.542,1.22)
    }orb(b,0xcfecff,0,0,0,1.87,.52,1.17)
   }else if(k==='ember'){
    for(let j=0;j<4;j++){
     const l=2+sin(j*3.74+u)*1.3;
     const m=group(b,.55*cos(j*1.57),0,.55*sin(j*1.57));
     cyl(m,j%2?0x514065:0x593652,0,l*.5,0,.576,l,.84,6);cyl(m,0xff6829,0,l*.95,0,.511,.12,1,6)
    }
   }else if(k==='meadow'){
    cyl(b,0x854633,0,1.1,0,.224,2.4,.87);
    for(let j=0;j<4;j++)orb(b,[0xed647f,0xfe977d,0xffbd9a,0xff8182][j],.59*cos(j*2.4),2.27+j*.348,.5*sin(j*2.4),1.02,1.24,1.01);
    for(let j=0;j<6;j++)rock(b,j%2?0xfef5ec:0xffdd3e,1.7*cos(j*1.047),.43,1.48*sin(j*1.047),.192)
   }else{
    const a=group(b);a.rotation.z=.19*sin(u);
    cyl(a,0x404688,0,1.476,0,.63,2.975,.7,7);orb(a,0x92efe1,0,2.971,0,.418);
    hoop(a,0xde8ffa,0,2.969,0,.734,.094,true);
    for(let i of [-1,1])rock(a,0x59d3c9,i*.742,.323,.311,.38,.51,.374)
   }
  }
  silhouettes.push({x,z,obj:pack(skirt)})
 }
 const frostTower=group(scene,-133,1.7,-105);
 for(let i=0;i<6;i++)cyl(frostTower,i%2?0x338ec2:white,0,.775+i*1.55,0,2.51-.22*i,1.564,.915,10);
 cyl(frostTower,blue,0,9.3,0,2.069,.36);orb(frostTower,0xffe26e,0,10.38,0,1.432);
 spike(frostTower,0x269dd9,0,12.338,0,2.4,2.098);orb(frostTower,0xfeffae,0,13.4,0,.314);pack(frostTower);
 const ray=hoop(scene,glow,-133,12.14,-105,2.41,.03,true);
 const crystal=group(scene,winch.x,1.7,winch.z);
 cyl(crystal,navy,0,.419,0,1.185,.86);hoop(crystal,gold,0,.926,0,1.181,.065,true);
 rock(crystal,mint,0,1.655,0,.758,1.315,.758);pack(crystal);
 const pads=lights.map(({x,z},i)=>{
  const y=terrain(x,z)+.081;
  const disc=group(scene,x,y,z);
  cyl(disc,navy,0,0,0,2.49,.14);hoop(disc,i?0xbc96ff:0x4fe9fe,0,.097,0,2.413,.059,true);
  for(let j=0;j<8;j++)box(disc,cream,0,.09,0,3.8,.032,.134).rotation.y=j*PI/4;
  pack(disc);return hoop(scene,glow,x,y+.33,z,2.1,.048,true)
 });
 const mountain=group(scene,135,0,-85);
 for(let i=0;i<10;i++){
  const y=i*1.21,r=9.6-i*.654;
  cyl(mountain,i%2?0x51304d:0x71354d,0,y+.61,0,r,1.44,.946,12);
  if(i>6)cyl(mountain,0xff6725,0,y+1.23,0,r*.929,.132,.971,12)
 }
 for(let i=0;i<7;i++){
  const a=i/7*TAU;
  line(mountain,0xff682c,Array.from({length:8},(_,j)=>[(3.76+.812*j)*cos(a+j*.046),12.2-j*1.514,(3.76+.812*j)*sin(a+j*.046)]),.225,20)
 }
 pack(mountain);
 const wheel=group(scene,valve.x,10.35,valve.z);
 cyl(wheel,blue,0,1,0,.297,2);hoop(wheel,gold,0,2,.19,1.427,.174);
 for(let i=0;i<3;i++)box(wheel,scarlet,0,2,.19,.207,2.7,.224).rotation.z=i*PI/3;
 rock(wheel,cream,0,2,.48,.41);pack(wheel);
 const wind=group(scene,mill.x,1.65,mill.z-2.25);
 cyl(wind,0xffe0b0,0,4.608,0,3.034,9.246,.6,12);
 for(let i=0;i<4;i++)cyl(wind,0xc55e32,0,.821+i*2.544,0,3.008-i*.313,.274,.96,12);
 for(let i of [-1,1]){box(wind,0x167898,i*1.389,4.59,2.024,.98,1.57,.356);box(wind,0xfaf4dd,i*1.389,4.67,2.206,.12,1.61,.12)}
 spike(wind,0xf84a39,0,10.55,0,2.708,3.6);box(wind,0x7d3c24,0,1.49,2.93,1.65,3,.19);
 pack(wind);
 const rotor=group(scene,mill.x,9.41,mill.z+1.27),wings=[];
 for(let j=0;j<6;j++){
  const blade=group(rotor);blade.rotation.z=TAU*j/6;
  box(blade,0x8e452b,0,3.11,0,.199,6.1,.214);box(blade,0xffefbf,.489,4.1,0,1.127,3.953,.123);
  for(let i=0;i<4;i++)box(blade,0xfd8560,.5,2.24+i*1.241,.121,1.124,.137,.084);
  wings.push(pack(blade))
 }
 orb(rotor,gold,0,0,.1,.765);
 const gate=group(scene,horn.x,1.83,horn.z);
 cyl(gate,navy,0,.381,0,1.502,.87);hoop(gate,mint,0,.859,0,1.533,.057,true);
 for(let i=0;i<6;i++)cyl(gate,i%2?gold:0xffe39c,0,1.1+i*.36,0,.227+.025*i*i,.39,1.29);
 pack(gate);
 const pillars=[],arcs=[],litDark=lit(0x58419a);
 for(let j=0;j<3;j++){
  const x=67+(j-1)*7.2,z=141-(j%2?0:1);
  const a=group(scene,x,terrain(x,z),z);
  cyl(a,periwinkle,0,4,0,1.261,8,.691,6);
  for(let k=0;k<4;k++)cyl(a,gold,0,1+2*k,0,1.32-k*.1,.26,.99,6);pack(a);pillars.push(a);
  arcs.push(rock(scene,soft,x,10.74,z,1.325,2.11,1.32))
 }
 const flakes=Array.from({length:46},()=>rock(scene,snow,0,0,0,.079));
 const schools=[];
 // Each school has a leading and trailing shoal. Mesh geometry is shared.
 const fish=group(null);
 for(let i=0;i<7;i++){
  const b=group(fish,((i*3)%7)*.638-2.16,.11*sin(i),i%4-.6);
  orb(b,i%2?0x39eae1:0xffaf3e,0,0,0,.135,.224,.414);
  spike(b,cream,0,0,-.469,.194,.319).rotation.x=PI/2;
  for(let j of [-1,1])orb(b,blue,j*.1,.07,.17,.041)
 }pack(fish);
 for(const [x,z] of [[-11,13],[22,-3],[-59,7],[20,74],[-16,-37],[-113,36],[109,36],[65,91],[-104,-61],[116,-46]]){
  const obj=fish.clone();scene.add(obj);schools.push({x,z,obj})
 }
 return function(game,t,sceneView){
  const s=game.s.progress,near=(x,z,r=60)=>distance(game.lead,{x,z})<r;
  for(const a of silhouettes)a.obj.visible=near(a.x,a.z,99);
  ray.visible=s[6]===3;ray.scale.setScalar(1+((t*.8)%1)*1.65);
  pads.forEach((v,i)=>{v.visible=s[6]!==3;v.position.y=2+Math.min(3,game.charge*.75);v.material=game.near(lights[i],2.55)?glow:soft});
  rotor.rotation.z=t*(s[8]===3?1.1:game.defence?.63:.142);
  wings.forEach((wing,i)=>wing.visible=i<(game.defence?.hp??6));
  wheel.visible=s[7]!==3;
  arcs.forEach((a,i)=>{a.rotation.y=t;a.material=s[i+6]===3?glow:litDark;a.position.y=10.74+sin(t+i)*.535});
  const frost=near(-133,-97),heat=near(136,-72),storm=near(67,129)&&s[9]!==3,autumn=near(-105,104);
  flakes.forEach((obj,i)=>{
   obj.visible=frost||heat||storm||autumn;if(!obj.visible)return;
   const speed=heat?4:storm?10:1.78;
   const h=(i*4.77+t*speed)%16;
   obj.material=heat?ember:storm?glow:autumn?soft:snow;
   obj.position.set((heat?135:frost?-133:storm?67:-105)+24*sin(4.71373*i+sin(i)*3.154+t*.083),heat?h+1.6:16-h,(heat?-76:frost?-97:storm?129:104)+22*sin(i*31.918+t*.079));
   obj.scale.set(.075,storm?.48:.12,.075)
  });
  for(const [i,{obj,x,z}] of schools.entries()){
   obj.visible=near(x,z,46);if(!obj.visible)continue;
   const a=t*.66+i*172;obj.position.set(x+sin(a)*6.8,-.165+1.003*Math.pow(Math.max(0,cos(a*3.17)),5),z+cos(a)*6.8);obj.rotation.y=a+PI/2;obj.rotation.x=.279*sin(a*3.17)
  }
  function nearby(obj){return near(obj.position.x,obj.position.z,78)}
  const view=sceneView.yaw;
  const obstructs=(o,w,h)=>{
   const x=o.position.x-sceneView.center.x,z=o.position.z-sceneView.center.z;
   const along=x*sin(view)+z*cos(view),across=x*cos(view)-z*sin(view);
   return along>0&&along<sceneView.dist+w*.6&&Math.abs(across)<w&&h>sceneView.center.y+along*.51
  };
  for(const [obj,w,h] of [[wind,4.35,12],[rotor,5.13,13],[frostTower,3.54,16],[mountain,9.3,12]])obj.visible=nearby(obj)&&!obstructs(obj,w,h);
  pillars.forEach((v,i)=>{arcs[i].visible=v.visible=!obstructs(v,2.34,11.55)})
 }
}

return {frontierArt}})();
