/* Rider World • local split-screen expedition */
window.launchRider=function({slot,tech,builds,race={},machines,Raster,api,exit}){
 const T=window.THREE,{sin,cos,hypot,atan2,PI}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const ui=document.createElement('dialog');ui.id='rider';ui.setAttribute('aria-label','Rider World');
 const fullScreenButton=icon=>'<button type="button" data-fullscreen aria-label="Full screen" aria-pressed="false">'+(icon?
  '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/></svg>':'<span data-fs-label>Full screen</span>')+'</button>';
 ui.innerHTML='<main class="rwViews"></main><nav><button data-act="exit">‹ Workshop</button><b>RIDER WORLD</b>'+fullScreenButton(true)+'<button data-act="pause">Pause</button></nav><section class="rwCard"></section>';
 document.body.append(ui);ui.showModal();
 const views=ui.querySelector('main'),card=ui.querySelector('section'),world=new T.Scene();
 world.fog=new T.Fog(0xade9ff,110,650);
 const env={shore:{value:{image:{data:new Uint8Array(1280*1280)}}},t:{value:0},climate:{value:new T.Vector3()},tint:{value:new T.Vector4(0,0,0,0)},festival:{value:0},aurora:{value:.65}};
 world.add(new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({uniforms:env})));
 env.realm={value:-1};
 const lands=['Mountain Range','Undersea Journey','Sky Circuit','Lava Run','Frost Fjord','Neon City','Wild Canopy','Test Land'],land=race.land||0,sea=land===1,sky=land>=2,free=land===7;
 let trial=!free&&!!race.trial;
 const mountainRoute=[[0,5,-340],[0,6,-426],[18,10,-565],[104,17,-699],[174,9,-826],[185,6,-968],
 [275,-43,-1090],[446,-75,-1030],[618,-95,-930],[808,-87,-991],[960,-52,-1140],
 [945,-83,-1330],[848,-128,-1485],[693,-112,-1500],[530,-53,-1540],[470,6,-1700],
 [570,47,-1860],[753,94,-1990],[735,134,-2180],[541,177,-2225],[397,200,-2090],
 [186,231,-2150],[110,267,-2350],[-114,295,-2460],[-330,267,-2360],[-360,229,-2145],
 [-545,190,-2070],[-750,156,-2140],[-918,109,-2030],[-900,61,-1830],[-743,6,-1650],
 [-582,-49,-1535],[-589,-78,-1330],[-785,-110,-1260],[-976,-130,-1360],[-1170,-89,-1290],
 [-1250,-66,-1080],[-1150,-99,-873],[-954,-96,-831],[-780,-42,-925],[-631,6,-850],
 [-504,67,-659],[-352,119,-707],[-211,144,-584],[-174,68,-366],[0,9,-246]];
 // Each circuit has its own bends, heights, and arc-length timing.
 const points=land===0?mountainRoute:Array.from({length:46},(_,i)=>{
  const t=i*PI*2/45;
  if(sea){
   const radius=1280+195*sin(4*t)+85*cos(7*t);
   return [radius*cos(t),-152+56*cos(3*t)+34*sin(7*t),-1500-radius*sin(t)]
  }
  if(land===3)return [1500*cos(t)+250*sin(4*t),195+99*sin(4*t),-1400+1130*sin(t)];
  if(land===4)return [1060*cos(t),248+115*cos(3*t),-1850+1640*sin(t)+280*sin(5*t)];
  if(land===5)return [1450*cos(t)+160*cos(3*t),160+73*sin(6*t),-1610+1450*sin(t)-160*sin(3*t)];
  if(land===6){const rad=1380+360*sin(3*t);return [rad*cos(t),205+95*sin(5*t),-1600+rad*sin(t)]}
  return [1440*sin(t),320+90*sin(3*t)+58*cos(t),-1600-880*sin(2*t)]
 });
 const regions=land>2?['Rise','Crossing','Bend','Dive','Heights','Rush','Spiral','Pass','Crown'].map(n=>['','','','Magma','Glacier','Metro','Jungle'][land]+' '+n):sea?['Sunbeam Reef','Kelp Canyon','Sunken Palace','Jellyfish Bay','Abyssal Vault','Neon Trenches','Pearl Gates','Manta Channel','Atlantis Crown']:
 sky?['Cloud Pier','Solar Sails','Wind Gardens','Comet Bend','Aether Falls','Thunder Spires','Halo Pass','Aurora Arc','Zenith Gate']:['Prism Sea','Coral Speedway','Sapphire Trench','Sunrise Ridge','Aurora Summit','Ember Descent','Orchid Abyss','Jellyfish Reef','Sky Gardens'];
 const colors=[0xff516c,0xffbb27,0x04ffe2,0xa27bff,0xff49dc,0xc0ff44];
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 curve.arcLengthDivisions=3600;
 const lengths=curve.getLengths(),gatesAt=points.map((_,i)=>lengths[i*80]),end=gatesAt[45];
 function pose(s,side=0,lift=0){
  const u=clamp(s/end,0,1),p=curve.getPointAt(u),v=curve.getTangentAt(u),a=atan2(v.x,-v.z);
  p.x+=cos(a)*side;p.z+=sin(a)*side;p.y+=lift;
  return {p,a,v}
 }
 const shapes=new Map(),paint=new Map();
 function obj(parent,kind,color,x,y,z,w,h,d,lit=false){
  if(!shapes.has(kind))shapes.set(kind,kind==='ring'?new T.TorusGeometry(1,.052,free?4:6,free?24:56):kind==='cone'?new T.CylinderGeometry(.02,1,1,9):kind==='rock'?new T.IcosahedronGeometry(1,0):kind==='post'?new T.CylinderGeometry(1,1,1,12):new T.BoxGeometry());
  const id=color+':'+lit;
  if(!paint.has(id))paint.set(id,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
  const o=new T.Mesh(shapes.get(kind),paint.get(id));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 const surface=new T.Group();world.add(surface);
  const peaks=[];
 function mountain(x,z,r,h){
  peaks.push({x,z,r,h});
  obj(surface,'cone',0x44329b,x,h*.5-2,z,r,h+4,r);
  obj(surface,'cone',colors[peaks.length%6],x,h*.67,z,r*.68,h*.66,r*.68);
  obj(surface,'cone',0xedffff,x,h*.876,z,r*.27,h*.26,r*.27);
  obj(surface,'post',0x42d7d4,x,1,z,r*1.03,3,r*1.03);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   obj(surface,'rock',0x27778e,x+cos(a)*r*.86,3,z+sin(a)*r*.86,r*.24,h*.15,r*.24)
  }
 }
 [[-106,-485,60,117],[145,-527,70,146],[288,-774,85,191],[38,-900,97,195],[295,-1068,85,258],[109,-1245,106,267],[-126,-1320,148,290],[-177,-972,97,211],[-456,-1060,99,235],[-437,-864,59,201],[-61,-703,70,125],[-339,-401,70,98],[147,-210,64,100]].forEach(v=>mountain(...v));
 let seed=814;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<38;i++){
  const a=i*2.4,x=cos(a)*1550,z=-1400+sin(a)*1480;
  obj(surface,'cone',0x375795,x,0,z,116,200+rand()*520,116);
  obj(surface,'rock',0xffffff,x*.74,165+rand()*120,z,85,9,38)
 }
 function palace(x,y,z,r){
  obj(surface,'cone',0x284078,x,y-r*.61,z,r,r*1.24,r).rotation.z=PI;
  obj(surface,'post',0xffc460,x,y,z,r,2,r);
  obj(surface,'post',0x39e8e4,x,y+1.6,z,r*.97,1.3,r*.97,true);
  obj(surface,'post',0x188c80,x,y+3,z,r*.94,2,r*.94);
  for(let j=0;j<7;j++){
   const a=j*2.4,X=x+cos(a)*r*.63,Z=z+sin(a)*r*.63,h=r*(.45+rand());
   obj(surface,'post',0xe8f7ff,X,y+h/2+3,Z,r*.12,h,r*.12);
   obj(surface,'cone',0x18b9ff,X,y+h+r*.19+3,Z,r*.15,r*.4,r*.15,true);
   obj(surface,'post',0xffb449,X,y+h+3,Z,r*.16,2,r*.16)
  }
  obj(surface,'ring',0xffe177,x,y+r*.73,z,r*1.1,r*1.1,r*.56,true).rotation.x=PI*.44
 }
 for(const v of [[-65,1,-390,25],[95,1,-458,30],[76,1,-790,32],[-368,46,-564,49],[-112,88,-570,34],[-275,112,-443,41],[-87,55,-361,29],[65,1,-279,29],[-27,188,-1007,38]])palace(...v);
 const scenery=[];
 function group(s,sub=false){
  const g=new T.Group();world.add(g);scenery.push({s,g,sub});return g
 }
 // The rail deck follows the same arc-length samples as the vehicle.
 const road=s=>!land&&s>=gatesAt[15]&&s<gatesAt[30];
 if(!land)for(let i=15;i<30;i++){
  const a=gatesAt[i],step=(gatesAt[i+1]-a)/14;
  for(let k=0;k<14;k++){
   const s=a+k*step,A=pose(s).p,B=pose(s+step).p,d=B.clone().sub(A),g=group(s);
   g.position.lerpVectors(A,B,.5);g.position.y-=2.2;
   g.rotation.set(Math.asin(d.y/d.length()),-atan2(d.x,-d.z),0,'YXZ');
   const l=d.length()+2.8;
   obj(g,'box',k%2?0x383074:0x303869,0,-.52,0,72,1,l);
   for(const side of [-1,1]){
    obj(g,'box',colors[i%6],side*35,.28,0,1,.6,l,true);
    obj(g,'box',0x63ffe5,side*33,.03,0,.24,.1,l,true);
    obj(g,'box',0xdedeff,side*11,.04,0,.23,.09,l*.48,true)
   }
   if(k%5===0)obj(g,'post',0x342960,0,-180,0,3,358,3).rotation.x=-g.rotation.x
  }
  for(const side of [-1,1]){
   const {p}=pose(a,side*(93+rand()*40));
   mountain(p.x,p.z,49+rand()*29,p.y+85+rand()*152)
  }
 }
 if(!sky)for(let i=sea?0:5;i<(sea?45:40);i++){
  if(!sea&&i>=15&&i<30)continue;
  for(let k=0;k<6;k++){
   const s=gatesAt[i]+(gatesAt[i+1]-gatesAt[i])*k/6,g=group(s,true),{p,a}=pose(s);
   g.position.copy(p);g.rotation.y=-a;
   obj(g,'rock',0x144e9d,0,-29,0,70,12,43);
   for(const side of [-1,1]){
    const x=side*(45+rand()*17),c=colors[(i+k+(side+1))%6];
    obj(g,'rock',0x683da1,x,-16,0,11,7,10);
    for(let j=-2;j<=2;j++)obj(g,'rock',j%2?c:colors[(i+k+1)%6],x+j*2,-10,0,1.9,5+rand()*9,2,true).rotation.z=-j*.24;
    obj(g,'rock',0x65fff3,side*18,-6,0,.58,.58,.58,true);
    if(k%2===0){
     obj(g,'rock',c,x,7,0,4,2.4,4,true);
     for(let j=-1;j<2;j++)obj(g,'post',0x84fffa,x+j*1.6,4,0,.16,5+rand()*4,.16,true)
    }
   }
   if(k===3)obj(g,'ring',colors[i%6],0,0,0,24,18,10,true)
  }
 }
 const shoals=[];
 if(land&&!free)for(let i=0;i<45;i++){
  const s=gatesAt[i],{p,a}=pose(s),sector=Math.floor(i/5),c=colors[sector%6],site=group(s,sea);
  site.position.copy(p);site.rotation.y=-a;
  if(sea){
   // Fan corals, submerged aqueducts and drifting schools of lantern fish.
   if([2,4,6,8].includes(sector)||i%5===0){
    for(const d of [-1,1]){
     obj(site,'post',0x1e397a,d*39,-1,0,2.7,44,2.7);
     for(const h of [-14,-10,12,16,20])obj(site,'post',0xffc252,d*39,h,0,3.35,1.3,3.35,true);
     obj(site,'cone',c,d*39,26,0,4,12,4,true)
    }
    obj(site,'box',0x295a96,0,19,0,81,3,4);
    obj(site,'box',0x48fff6,0,17,0,78,.4,3,true)
   }
   const swarm=new T.Group();world.add(swarm);shoals.push({swarm,p,a,s,i});
   for(let j=0;j<7;j++){
    const x=(j%3)*3,y=(j%4)*1.3,z=-j*1.6;
    obj(swarm,'rock',j%2?0xffbe24:0x5bfff2,x,y,z,1.35,.61,.52,true);
    obj(swarm,'cone',0xff598b,x-1.42,y,z,.82,1,.6,true).rotation.z=-PI/2;
    obj(swarm,'rock',0x10244b,x+.56,y+.13,z+.4,.16,.16,.16)
   }
  }else{
   for(const side of [-1,1]){
    const x=side*(70+rand()*30),y=-12-rand()*12;
    if(land>2){
     for(let j=0;j<5;j++){
      const X=side*(46+rand()*20),Z= -j*42,H=25+rand()*60;
      if(land===3){
       obj(site,'cone',0x532048,X,-12,Z,24,H,24);
       obj(site,'post',0xff5023,X,-32,Z,27,3,28,true);
       for(let m=0;m<6;m++)obj(site,'rock',m%2?0xff7311:0xffdc27,X+rand()*7,H/2-13+m*3,Z+rand()*12,2,3,2,true)
      }else if(land===4){
       obj(site,'rock',0x5ca7dc,X,-28,Z,23,20,27);
       for(let m=-1;m<=1;m++)obj(site,'cone',m?0x50e4ff:0xf1ffff,X,-8,Z+m*10,9,H,9,true).rotation.z=m*.28
      }else if(land===5){
       obj(site,'box',0x161340,X,H/2-39,Z,23,H+40,28);
       for(let m=0;m<H;m+=6)obj(site,'box',m%12?0x45fff2:0xff44af,X-side*11.6,m-21,Z,.5,2,21,true);
       obj(site,'box',c,X,H-18,Z,24,2,29,true)
      }else{
       obj(site,'post',0x613255,X,-22,Z,5,75,5);
       for(let m=-1;m<=1;m++)obj(site,'rock',m?0x19af83:0x9aeb45,X+m*9,13+H*.09,Z+m*5,18,13,16);
       for(let m=0;m<4;m++)obj(site,'rock',m%2?0xff68da:0xffdf53,X-side*9,m*3,Z+m*3,2,3,2,true)
      }
     }
     continue
    }
    obj(site,'cone',0x574fb7,x,y-19,0,29,39,29).rotation.z=PI;
    obj(site,'post',c,x,y,0,29,2.4,29,true);
    obj(site,'post',0x205d84,x,y+2,0,27,2,27);
    for(let j=-1;j<2;j++){
     const h=14+rand()*34;
     obj(site,'post',0xe8f7ff,x+j*11,y+h/2,0,4,h,4);
     obj(site,'cone',c,x+j*11,y+h+7,0,5,15,5,true)
    }
    obj(site,'ring',0xffcf5a,x,y+16,0,29,29,12,true).rotation.x=PI*.44;
    for(let n=0;n<4;n++)obj(site,'rock',0xffffff,x+n*7,y-28,-n*11,24,6,14);
   }

  }
 }
 // A continuous ribbon with inlaid markings. Every strip shares the same
 // cross-sections, so curved lane lines never flicker against the road.
 if(land>=2&&land<=6&&!free){
  const [mid,rim,beam,accent,paintLine]=[
   [0x6386c8,0x35477f,0x53fffc,0xffcf57,0xe6fcff],
   [0x69445a,0x352537,0xff683d,0xffda49,0xffefd1],
   [0x87bfde,0x38689e,0x57f9ff,0xd78fff,0xf6ffff],
   [0x413b7a,0x1d1b44,0xff4ddc,0x36ecff,0x97e9ff],
   [0x378988,0x19445b,0x4effbe,0xffdf53,0xe5ffce]
  ][land-2].map(c=>new T.Color(c));
  const frame=new T.Color(0x121b37),stripe=new T.Color(0xfafaff);
  const surfacePaint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  paint.set('circuitDeck',surfacePaint);
  const steps=Math.ceil(end/3),ds=end/steps;
  function cross(i){
   const s=i*ds,{p,v,a}=pose(s,0,-2.05);
   // Continue beyond both gates so the camera never sees the deck end.
   p.addScaledVector(v,s-clamp(s,0,end));
   return {p,x:cos(a),z:sin(a),glow:.94+.085*sin(s*.025)+.055*cos(s*.067)}
  }
  const shade=x=>mid.clone().lerp(rim,x/30);
  const c0=shade(0),c6=shade(6),c18=shade(18),c30=shade(30);
  let A=cross(-10);
  for(let offset=-10;offset<steps+28;offset+=18){
   const p=[],rgb=[],idx=[];
   function vertex(row,x,y,c){
    p.push(row.p.x+x*row.x,row.p.y+y,row.p.z+x*row.z);
    rgb.push(c.r*row.glow,c.g*row.glow,c.b*row.glow)
   }
   for(let i=offset;i<Math.min(offset+18,steps+28);i++){
    const B=cross(i+1),phase=(i+120)%6;
    function strip(x,u,c,d=c,y=0,v=y){
     const n=p.length/3;
     vertex(A,x,y,c);vertex(B,x,y,c);vertex(B,u,v,d);vertex(A,u,v,d);
     idx.push(n,n+1,n+2,n,n+2,n+3)
    }
    const finish=i>=steps-3&&i<steps;
    if(finish){
     for(let k=-10;k<10;k++)strip(k*3,k*3+3,(i+k)%2?stripe:frame)
    }
    for(const side of [-1,1]){
     if(!finish){
      strip(0,side*5.8,c0,c6);
      strip(side*5.8,side*6.2,phase<3?paintLine:c6);
      strip(side*6.2,side*17.8,c6,c18);
      strip(side*17.8,side*18.2,phase<3?paintLine:c18);
      strip(side*18.2,side*30,c18,c30)
     }
     strip(side*30,side*30.4,beam);
     strip(side*30.4,side*31.1,frame);
     strip(side*31.1,side*32.6,phase<2?accent:phase<4?frame:paintLine);
     strip(side*32.6,side*33.5,rim,frame,0,.7);
     strip(side*33.5,side*34,beam,beam,.7);
     strip(side*34,side*34,frame,rim,.7,-1.3)
    }
    A=B
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.setIndex(idx);shapes.set('circuitDeck'+offset,geo);
   group((offset+9)*ds).add(new T.Mesh(geo,surfacePaint))
  }
 }

 // Hovering chevrons work in air and water as well as over a paved deck.
 const strips=[];
 if(!free)for(let i=0;i<45;i++){
  if(i%5!==0&&i%5!==3)continue;
  const s=i===0?Math.min(72,gatesAt[1]*.37):gatesAt[i]+(gatesAt[i+1]-gatesAt[i])*(i%5===0?.37:.25);
  const lane=i===0?-7:((i*3+land*2+Math.floor(i/5)*2)%5-2)*9;
  const {p,v,a}=pose(s,lane,-1.23),g=group(s);g.position.copy(p);
  g.rotation.set(Math.asin(v.y),-a,0,'YXZ');
  obj(g,'box',0x122861,0,0,0,10.6,.15,12,true);
  for(const d of [-1,1]){
   obj(g,'box',0x1afaff,d*5.25,.1,0,.24,.14,12,true);
   for(let j=0;j<3;j++){
    const o=obj(g,'box',j===1?0x51fff3:0xdcffff,d*2.15,.16,-3.65+j*3.65,5,.13,1.08,true);
    o.rotation.y=-d*.47
   }
   obj(g,'post',0x00ffe3,d*5.25,1.13,5.75,.13,2.2,.13,true)
  }
  strips[i]={lane,s}
 }
 const challengeKey=id=>'fishman.raceStars.v1.'+land+'.'+id;
 function stars(id){
  const key=challengeKey(id),memo=race.stars??={};
  if(key in memo)return memo[key];
  try{return memo[key]=Number(localStorage.getItem(key))&7}catch{return 0}
 }
 function award(r){
  const key=challengeKey(r.id),prior=stars(r.id);
  r.earned=(r.place<=3?1:0)|(r.pads>=5?2:0)|(r.cuts>=2?4:0);
  race.stars[key]=prior|r.earned;
  try{localStorage.setItem(key,String(race.stars[key]))}catch{}
 }
 function medals(mask){
  return [1,2,4].map(bit=>mask&bit?'★':'☆').join('')
 }

 // Freeze stationary geometry once across all viewports.
 for(const g of [surface,...scenery.map(o=>o.g)]){
  g.updateMatrixWorld(true);g.updateMatrixWorld=()=>{}
 }
  const gates=(free?[]:points.slice(1)).map(([x,y,z],i)=>{
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=-pose(gatesAt[i+1]).a;world.add(g);
  const r=34;
  obj(g,'ring',0x17224a,0,0,0,r+1.1,r+1.1,17);
  obj(g,'ring',0x24eeff,0,0,.7,r-.4,r-.4,7,true);
  const rim=obj(g,'ring',0xffc441,0,0,.85,r+.9,r+.9,10,true);
  const marks=new T.Group();g.add(marks);
  for(let k=0;k<8;k++){
   const a=k*PI/4;
   obj(marks,'box',0xfff9c5,cos(a)*35.5,sin(a)*35.5,1.2,2.4,.74,1,true).rotation.z=a
  }
  return {g,rim,marks,nx:sin(g.rotation.y),nz:cos(g.rotation.y)}
 });
 const secrets=[];
 if(!free)for(let i=0;i<45;i++){
  const phase=i%5;
  if(phase!==1&&phase!==2&&phase!==3)continue;
  const portal=phase===1,side=((i+land)%2?1:-1);
  const lane=side*(portal?23+(land+i)%5:3+(land*11+i*7)%17);
  const span=gatesAt[i+1]-gatesAt[i],s=gatesAt[i]+span*(portal?.17:.66);
  const spot=pose(s,lane),g=new T.Group();world.add(g);
  g.position.copy(spot.p);g.rotation.y=-spot.a;
  if(portal){
   for(const z of [0,-2,-4])obj(g,'ring',z===-2?0x73ffff:0xff40ed,0,1,z,3.8,3.8,4,true);
   for(const d of [-1,1])obj(g,'box',0xffdcff,d*.64,1,.6,1.8,.34,.3,true).rotation.z=-d*.68
  }else{
   obj(g,'rock',0x480934,0,0,0,2.4,2.4,2.4);
   obj(g,'ring',0xff3026,0,0,.4,3.7,3.7,4,true);
   for(const d of [-1,1])obj(g,'box',0xff3924,0,0,2.4,.62,5,.45,true).rotation.z=d*.785;
  }
  secrets[i]={s,lane,portal,g,exit:gatesAt[i]+span*.83}
 }
 const foes=[],shots=[];
 for(let i=1;i<=(free?0:45);i++){
  const boss=i%5===0;if(!boss&&i%2===0)continue;
  const s=gatesAt[i]-20,g=new T.Group();world.add(g);
  const c=boss?0xff3377:0xff8224;
  obj(g,'rock',0x342456,0,0,0,2.1,1.52,1.6);
  obj(g,'box',0xff1259,0,0,1.4,2.8,.56,.4,true);
  obj(g,'rock',0xffef79,0,0,1.7,.48,.48,.25,true);
  for(const side of [-1,1]){
   obj(g,'rock',c,side*2,.24,0,.8,2.2,1,true).rotation.z=-side*.64;
   obj(g,'post',0x40165e,side*2,-.4,.84,.48,1.9,.48).rotation.x=PI/2;
   obj(g,'box',0xffc329,side*2,-.4,1.85,.66,.66,.22,true);
   if(boss)obj(g,'cone',0xffd12a,side*.9,1.64,0,.48,2,.48,true).rotation.z=-side*.34
  }
  g.scale.setScalar(boss?1.56:1);
  foes.push({s,g,boss,i})
 }
 const pickups=(free?[]:gatesAt.slice(1)).map((s,i)=>{const g=new T.Group();world.add(g);s-=53;
  const lane=[-18,18,0,12,-12][i%5];
  g.position.copy(pose(s,lane).p);obj(g,'rock',0xffdf31,0,0,0,1.15,1.7,1.15,true);
  obj(g,'ring',0xfffcab,0,0,0,1.85,1.85,2,true);return {g,s,lane}
 });
 const powers=['Rocket','Crystal','Infinity','Shield','Blitz','Magnet'];
 const boxes=[];
 for(let i=0;i<(free?80:45);i++){
  const s=free?0:gatesAt[i]+(gatesAt[i+1]-gatesAt[i])*.43;
  for(const lane of [-24,-12,0,12,24]){
   const g=new T.Group(),spot=free?{p:new T.Vector3(),a:0}:pose(s,lane);world.add(g);g.position.copy(spot.p);
   obj(g,'box',0x4921b2,0,0,0,3.6,3.6,3.6,true);
   const accent=colors[(i+2)%6];
   for(const d of [-1,1]){
    obj(g,'box',accent,d*1.76,0,1.84,.18,3.7,.2,true);
    obj(g,'box',0x48fff3,0,d*1.76,1.84,3.7,.18,.2,true)
   }
   for(const [x,y,w,h] of [[0,1.1,1.65,.4],[.65,.61,.4,1],[.32,.19,1,.4],[0,-.16,.4,.7],[0,-1,.48,.48]])
    obj(g,'box',0xfffc8e,x,y,1.86,w,h,.25,true);
   boxes.push({g,s,lane,a:spot.a,i})
  }
 }
 // Free driving uses world coordinates instead of a distance along a spline.
 let lagoon;const arches=[];
 const isles=[],relics=[],tiles=[],gpuPool=[],parkStatic=new T.Group();
 const tide=-5,downKeys=['KeyQ','ControlRight','KeyT','Numpad1'];
 const bend=z=>54*sin(z/128)*(1-Math.exp(-z*z/17000));
 const path=(x,z)=>Math.min(Math.abs(x-bend(z)),Math.abs(z),Math.abs(x+470-bend(z)));
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 function ground(x,z){
  const coast=320+55*sin(z/120);
  if(x>coast-110)return -smooth((x-coast+110)/210)*(51+6*sin(x/54)*cos(z/42));
  const ridge=Math.exp(-(((x+528)/251)**2));
  return (ridge*(78+34*cos((z+185)/104)+12*sin(x/61+z/62))+6*sin(x/96)*cos(z/107))*smooth((hypot(x,z)-90)/174)
 }
 const floorAt=(x,z)=>Math.max(tide,ground(x,z));
 function landscape(){
  const turf=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  paint.set('turf',turf);
  // Smooth grid warped to follow the two north-south roads.
  for(let i=-960;i<960;i+=120)for(let j=-960;j<960;j+=120){
   const pts=[],rgb=[],ix=[],geo=new T.BufferGeometry(),vertices=new Map();
   // Split the terrain at lane edges. Roads and hills share vertices.
   const cuts=(start,centres)=>{
    const list=Array.from({length:13},(_,k)=>start+k*10);
    for(const c of centres)for(const d of [-14,-13,-.36,.36,13,14]){
     const v=c+d;if(v>start&&v<start+120)list.push(v)
    }
    return list.sort((a,b)=>a-b)
   };
   const xs=cuts(i,[0,-470]),zs=cuts(j,[0]);
   for(let v=1;v<zs.length;v++)for(let u=1;u<xs.length;u++){
    const X=(xs[u]+xs[u-1])/2,Z=(zs[v]+zs[v-1])/2;
    const d=Math.min(Math.abs(X),Math.abs(X+470),X<200?Math.abs(Z):999);
    const corners=[],roadColor=d>13?0x8cfff9:d<.36&&Math.floor((Math.abs(X)<14||Math.abs(X+470)<14?Z:X)/10)%2===0?0xffed87:0x475782;
    for(const [a,b] of [[u-1,v-1],[u-1,v],[u,v],[u,v-1]]){
     const key=(a+b*xs.length)*16777216+(d<14?roadColor:0);
     if(vertices.has(key)){corners.push(vertices.get(key));continue}
     vertices.set(key,pts.length/3);corners.push(pts.length/3);
     const z=zs[b],x=xs[a]+bend(z),h=ground(x,z);
     const color=new T.Color(d<14?roadColor:h< -10?0x42cfc9:h< -2?0xffdc86:h>97?0xe7fbff:h>61?0x978ac3:z>140?0x48ce74:0x95dd55);
     if(d>=14){
      color.multiplyScalar(clamp(.89+.14*sin(x/39+z/28)+.12*cos(x/21-z/27)+.11*(ground(x+4,z)-h),.42,1.23));
      if(h<-10)color.lerp(new T.Color(0xffeea6),.5*(1+sin(x/32+z/61)*cos(z/29)))
     }
     pts.push(x,h,z);rgb.push(color.r,color.g,color.b)
    }
    ix.push(corners[0],corners[1],corners[2],corners[0],corners[2],corners[3])
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(ix);
   const patch=new T.Mesh(geo,turf);shapes.set('terrain'+i+','+j,geo);world.add(patch);patch.matrixAutoUpdate=false;
   tiles.push({g:patch,x:i+60+bend(j+60),z:j+60})
  }
  for(let j=0;j<1250;j++){
   const x=-860+rand()*1050,z=-870+rand()*1740,h=ground(x,z);
   if(path(x,z)<25||hypot(x,z)<65||h>83||z<90&&rand()<.58||hypot(x-150*Math.round(x/150),z-150*Math.round(z/150))<19)continue;
   const a=6+rand()*11;
   obj(parkStatic,'post',0x563554,x,h+a*.27,z,1,a*.64,1);
   obj(parkStatic,'cone',j%3?0x0e9971:0x1da381,x,h+a*.85,z,5,a,5);
   obj(parkStatic,'cone',j%4?0x53db6c:0xed77cf,x,h+a*1.17,z,3.8,a*.88,3.8)
  }
  for(let j=0;j<350;j++){
   const x=400+rand()*485,z=rand()*1740-870,h=ground(x,z);
   for(let k=-1;k<=1;k++)obj(parkStatic,'rock',[0xff607f,0xfdac34,0x9367ff][j%3],x+k*2,h+3,z,1.3,4+rand()*6,1.8,true).rotation.z=-k*.4
  }
  for(let j=0;j<25;j++){
   const z=j*67-804,x=612+90*sin(j*.5);
   const gate=new T.Group();world.add(gate);arches.push({x,z,gate});
   obj(gate,'ring',j%2?0xffba39:0x68ffff,x,-29,z,13,13,8,true);
   for(const sign of [-1,1])obj(gate,'post',0x386f99,x+sign*16,-38,z,1.42,30,1.42)
  }
  const water=new T.Mesh(new T.PlaneGeometry(840,1960,42,98),new T.MeshBasicMaterial({color:0x04e2ef,side:T.DoubleSide}));
  water.rotation.x=-PI/2;water.position.set(604,tide,0);world.add(water);shapes.set('water',water.geometry);
  lagoon=water;water.name='lagoon';paint.set('lagoon',water.material);
  water.material.transparent=true;water.material.opacity=.52;
  for(let j=0;j<12;j++){
   const a=j*2.4,d=[210,480,733][j%3],x=sin(a)*d,z=-cos(a)*d;
   const y=Math.max(ground(x,z)+36,58+j%4*21),radius=62;
   isles.push({x,y,z,radius});
   obj(parkStatic,'cone',0x685ac3,x,y-16,z,radius,30,radius).rotation.x=PI;
   obj(parkStatic,'post',0x78d748,x,y-1.6,z,radius,3.2,radius);
   obj(parkStatic,'ring',0xffd453,x,y-1.5,z,radius,radius,14,true).rotation.x=PI/2;
   obj(parkStatic,'post',0x263967,x,y+.08,z,16,.16,16);
   for(const s of [9,15])obj(parkStatic,'ring',0x66ffff,x,y+.28,z,s,s,3,true).rotation.x=PI/2;
   for(let k=0;k<8;k++){
    const X=x+43*cos(k*PI/4),Z=z+43*sin(k*PI/4);
    if(k%2===0){
     const g=obj(world,'rock',0xffda27,X,y+3,Z,1.6,3,1.6,true);
     relics.push({x:X,z:Z,y,g,id:j,back:0})
    }else{
     obj(parkStatic,'post',0xfff0d2,X,y+6,Z,3,12,3);
     obj(parkStatic,'cone',colors[j%6],X,y+17,Z,5,12,5,true)
    }
   }
  }
 }
 // Batch scenery into local chunks so distant objects do not cost a draw call each.
 function bake(){
  const batches=new Map(),v=new T.Vector3(),normal=new T.Matrix3(),sun=new T.Vector3(-.5,.8,.33).normalize();
  for(const m of parkStatic.children){
   const x=Math.floor(m.position.x/120)*120+60,z=Math.floor(m.position.z/120)*120+60,key=x+','+z;
   if(!batches.has(key))batches.set(key,{x,z,p:[],c:[],idx:[]});
   const b=batches.get(key),base=b.p.length/3,geo=m.geometry,{position,normal:n}=geo.attributes,col=m.material.color;
   m.updateMatrix();normal.getNormalMatrix(m.matrix);
   for(let k=0;k<position.count;k++){
    v.fromBufferAttribute(position,k).applyMatrix4(m.matrix);b.p.push(v.x,v.y,v.z);
    const f=m.material.isMeshBasicMaterial?1:.54+.56*Math.max(0,v.fromBufferAttribute(n,k).applyNormalMatrix(normal).dot(sun));
    b.c.push(col.r*f,col.g*f,col.b*f)
   }
   if(geo.index)for(const k of geo.index.array)b.idx.push(k+base);
   else for(let k=0;k<position.count;k++)b.idx.push(k+base)
  }
  for(const [key,b] of batches){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));geo.setIndex(b.idx);
   shapes.set('chunk'+key,geo);const g=new T.Mesh(geo,paint.get('turf'));world.add(g);tiles.push({x:b.x,z:b.z,g})
  }
  parkStatic.clear()
 }
 // A water surface for the mountain circuit on hardware renderers.
 let seaPanel;
 function showSea(p,show){
  if(show&&!seaPanel){
   const geo=new T.PlaneGeometry(1640,1640,160,160),pos=geo.attributes.position;
   const cols=[],color=new T.Color(),light=new T.Color(0x54faff);
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getY(i);
    const v=.5+.24*sin(.13*x+.31*z)+.26*cos(.07*x-.21*z);
    color.setHex(0x008ec9).lerp(light,v*v*.74);
    cols.push(color.r,color.g,color.b);pos.setZ(i,v*.58)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   seaPanel=new T.Mesh(geo,mat);seaPanel.rotation.x=-PI/2;world.add(seaPanel);
   shapes.set('seaPanel',geo);paint.set('seaPanel',mat)
  }
  if(seaPanel){
   seaPanel.visible=!!show;
   if(show)seaPanel.position.set(Math.round(p.x/256)*256,0,Math.round(p.z/256)*256)
  }
 }
 function parkRenderer(canvas,pane,n){
  if(!window.WebGL2RenderingContext)return new Raster(canvas);
  try{
   let gpu=gpuPool[n];
   if(!gpu){
    const c=document.createElement('canvas'),gl=c.getContext('webgl2',{antialias:true,alpha:false});
    if(!gl)return new Raster(canvas);
    gpu=gpuPool[n]=new T.WebGLRenderer({canvas:c,context:gl,antialias:true});
    gpu.setPixelRatio(1);
    c.addEventListener('webglcontextlost',e=>{if(closed)return;e.preventDefault();gpuPool[n]=null;const r=riders[n];if(r&&r.renderer.gpu===gpu){c.remove();r.renderer=new Raster(r.canvas);r.renderer.rider=true;r.renderer.quality=1;r.renderer.setPixelRatio(1);resize()}},{signal:events.signal})
   }
   pane.insertBefore(gpu.domElement,canvas);
   canvas.style.background='transparent';canvas.style.pointerEvents='none';const ctx=canvas.getContext('2d');
   return {gpu,ctx,setPixelRatio(){},setSize(w,h){const scale=Math.min(1,(free?1536:2880)/w,(free?960:1800)/h);canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);gpu.setSize(w,h,false)},
    render(scene,cam){
     const envNode=scene.children[0];envNode.visible=false;
     try{
      gpu.setClearColor(scene.fog.color);gpu.render(scene,cam);ctx.clearRect(0,0,canvas.width,canvas.height)
     }finally{envNode.visible=true}
    }}
  }catch(e){gpuPool[n]?.domElement.remove();return new Raster(canvas)}
 }
 // One mesh per shoal or coral garden. All divers see the same creatures at
 // the same world positions, even when they look in opposite directions.
 const reefSchools=[],reefRoot=new T.Group();
 function setupReef(){
  world.add(reefRoot);
  const shapesByKind=[],mat=paint.get('turf');
  function shape(build){
   const positions=[],rgb=[],color=new T.Color();
   const tri=(c,a,b,d)=>{
    positions.push(...a,...b,...d);color.setHex(c);
    for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b)
   };
   const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
   build(tri,quad);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   shapes.set('reef'+shapesByKind.length,geo);shapesByKind.push(geo)
  }
  // Bright patterned fish, dark eyes on both flanks, forked tails and fins.
  for(const [back,belly,fin] of [[0xff6617,0xffdb51,0xff392f],[0x1265ee,0x24ffed,0xffd633],[0xff3586,0xffb7cd,0x9024db]]){
   shape((tri,quad)=>{
    for(let k=0;k<8;k++){
     const x=-k*2.7,y=2.6*sin(k*2.3),z=5*cos(k*2.1),f=1.2+.22*cos(k*5);
     for(const side of [-1,1]){
      const p=(u,v,w=0)=>[x+f*u,y+f*v,z+side*f*w];
      const head=p(1.7,.1),top=p(.2,.8),low=p(.2,-.77),body=p(.32,0,.49),tail=p(-1.32,0);
      tri(back,body,head,top);tri(belly,body,low,head);tri(back,body,top,tail);tri(belly,body,tail,low);
      quad(0xfff9d1,p(-.31,.53,.12),p(-.04,.7,.08),p(-.04,-.7,.08),p(-.31,-.53,.12));
      tri(fin,p(-.54,.35),p(-.43,1.05),top);
      tri(fin,body,p(-.4,-.37,.81),p(-.45,0,.38));
      tri(0x10244e,p(.81,.37,.31),p(1.08,.14,.31),p(.74,.04,.32))
     }
     tri(fin,[x-1.1*f,y,z],[x-2.2*f,y+.85*f,z],[x-1.8*f,y,z]);
     tri(fin,[x-1.1*f,y,z],[x-2.2*f,y-.85*f,z],[x-1.8*f,y,z])
    }
   })
  }
  // Fan corals with branch tips, turquoise kelp and sea stars.
  shape((tri,quad)=>{
   for(let j=0;j<3;j++){
    const x=(j-1)*6,z=j===1?2:0,a=[0xff3965,0xff8c32,0xd646ff][j];
    const limb=(u,v,w,h,t,c)=>quad(c,[x+u-t,v,z],[x+u+t,v,z],[x+w+t*.68,h,z],[x+w-t*.68,h,z]);
    limb(0,-2,0,9,.71,a);
    for(const d of [-1,1])for(let i=0;i<3;i++){
     const base=1+i*2.3,k=d*(3.25-i*.54);
     limb(0,base,k,base+1.6,.5,a);limb(k,base+1.6,k,base+3.1,.37,0xffc567)
    }
   }
   for(let k=0;k<19;k++){
    const x=sin(k*4)*10,z=cos(k*3)*6,h=3+k%8;
    quad(k%2?0x0de9b6:0x58ff86,[x,-2,z],[x+1,h*.65,z+1],[x+sin(k)*3,h,z],[x-.4,h*.58,z+.4])
   }
   for(let j=0;j<5;j++){
    const a=PI*.4*j;
    tri(0xff9035,[.9*cos(a-.68),.7,7+.9*sin(a-.68)],[2.5*cos(a),.2,7+2.5*sin(a)],[.9*cos(a+.68),.7,7+.9*sin(a+.68)])
   }
  });
  // Glowing bell and tapered ribbons for drifting jellyfish.
  shape((tri,quad)=>{
   for(let j=0;j<10;j++){
    const p=(i,w,h)=>[w*cos(i*.2*PI),h,w*sin(i*.2*PI)];
    tri(0xffc5fc,[0,3.8,0],p(j,2.4,2.4),p(j+1,2.4,2.4));
    quad(j%2?0xcb62fa:0xff7fe7,p(j,2.4,2.4),p(j+1,2.4,2.4),p(j+1,3.3,0),p(j,3.3,0));
    tri(j%2?0x7afff4:0xffc9ff,p(j,2.5,0),p(j+.4,2.5,0),p(j-.3,1.2,-4-j%5))
   }
  });
  // Rising air trails use tiny glints instead of translucent sphere meshes.
  shape(tri=>{
   for(let k=0;k<14;k++){
    const x=cos(k*5)*1.25,z=sin(k*4),y=k*1.72,d=.12+.08*(k%3);
    tri(0xbaffff,[x-d,y,z],[x,y+d*2,z],[x+d,y,z]);
    tri(0x4fe0ff,[x-d,y,z],[x,y-d,z],[x+d,y,z])
   }
  });
  function add(kind,x,y,z,seed){
   const g=new T.Mesh(shapesByKind[kind],mat);reefRoot.add(g);
   reefSchools.push({kind,x,y,z,seed,g});g.visible=false;g.matrixAutoUpdate=false
  }
  for(let i=0;i<8;i++)for(let j=0;j<25;j++){
   const k=i*25+j,phase=k*2.41,x=357+i*72+10*cos(phase),z=70*j-840+14*sin(phase);
   const bed=ground(x,z);if(bed>tide-16)continue;
   add(3,x,bed-.45,z,phase);
   if(k%2===0&&bed<tide-32)add(5,x-6,bed,z+5,phase);
   if(bed<tide-29){
    add(k%3,x,-19-10*sin(phase*.4)**2,z+20,phase);
    if(k%3===0)add(4,x+18,-17-9*sin(phase)**2,z-22,phase)
   }
  }
 }
 function updateReef(r,renderer){
  reefRoot.visible=!!r.wet;
  if(!reefRoot.visible)return;
  const radius=renderer.gpu?205:142;
  for(const o of reefSchools){
   const {g,x,y,z,kind,seed}=o,dx=x-r.x,dz=z-r.z,sq=dx*dx+dz*dz;
   if(sq>radius*radius){g.visible=false;continue}
   const size=smooth((radius-Math.sqrt(sq))/32);
   g.visible=true;g.scale.setScalar(size);
   if(kind<3){
    const t=time*.36+seed;
    g.position.set(x+20*sin(t),y+1.75*sin(t*3),z+12*cos(t));
    g.rotation.set(.05*sin(t*6),atan2(12*sin(t),20*cos(t))+.08*sin(time*6+seed),.09*cos(t*3))
   }else if(kind===3){
    g.position.set(x,y,z);g.rotation.y=seed
   }else if(kind===4){
    g.position.set(x+4*cos(time*.46+seed),y+2*sin(time*.8+seed),z);
    g.scale.y*=1+.17*sin(time*3+seed);g.rotation.z=.14*cos(time*.86+seed)
   }else{
    g.position.set(x+sin(seed+time),y+((time*4+seed)%13),z);g.rotation.y=seed+time*.4
   }
   // Clear the chase camera and keep the vehicle silhouette unobstructed.
   const d=g.position.distanceTo(r.camera.position);
   if(d<15)g.scale.multiplyScalar(smooth((d-6)/9));
   g.updateMatrix()
  }
 }

 // Reuse a pair of cylindrical panoramas across the split-screen cameras.
 const skies=[];
 function paintHorizon(wet){
  const pic=document.createElement('canvas'),W=3072,H=768;
  if(!pic.getContext)return null;
  pic.width=W;pic.height=H;
  const c=pic.getContext('2d'),linear=(a,b,stops)=>{
   const g=c.createLinearGradient(0,a,0,b);
   for(const [x,col] of stops)g.addColorStop(x,col);
   return g
  };
  let seed=3819;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const oval=(x,y,w,h,fill)=>{
   c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
  };
  const path=(p,col)=>{
   c.beginPath();for(const [x,y] of p)c.lineTo(x,y);
   c.closePath();c.fillStyle=col;c.fill()
  };
  if(!wet){
   c.fillStyle=linear(0,H,[[0,'#1264df'],[.31,'#1ea8ff'],[.43,'#6cd7ff'],[.5,'#fff8d8'],[.6,'#a4e7ff'],[1,'#58bafa']]);c.fillRect(0,0,W,H);
   const sx=W*.5-259,sy=303;
   const glow=c.createRadialGradient(sx,sy,19,sx,sy,162);
   glow.addColorStop(0,'#fffaaf');glow.addColorStop(.24,'#fff9aa99');glow.addColorStop(1,'#ffffcd00');
   oval(sx,sy,165,165,glow);
   for(let j=0;j<20;j++){
    const a=PI*j/10,len=56+rnd()*114;
    path([[sx-9*sin(a),sy+9*cos(a)],[sx+len*cos(a),sy+len*sin(a)],[sx+9*sin(a),sy-9*cos(a)]],'#ffffe214')
   }
   oval(sx,sy,24,24,'#fffde3');
   for(let i=0;i<36;i++){
    const x=74+rnd()*(W-148),y=222+rnd()*145;
    if(Math.abs(x-sx)<108&&Math.abs(y-sy)<57)continue;
    const k=.3+rnd()*.82;
    c.save();c.translate(x,y);c.scale(k,k);
    const tint=linear(-38,6,[[0,'#ffffff'],[.6,'#fffff8'],[1,'#ceeaff']]);
    oval(0,1,79,6,'#d7f0ffda');
    for(let n=-3;n<=3;n++){
     const h=(33-7*Math.abs(n))*(.6+rnd()*.68);
     oval(n*17,-h*.64,23,h*.84,tint)
    }
    oval(-47,11,52,1.7,'#fffefa95');c.restore()
   }
   for(let i=0;i<6;i++){
    c.strokeStyle='#257bb0';c.lineWidth=1.6;
    const x=1678+i*14,y=301+sin(i)*10;
    c.beginPath();c.moveTo(x-6,y-2);c.quadraticCurveTo(x-2,y-2,x,y+1);c.quadraticCurveTo(x+2,y-3,x+6,y-3);c.stroke()
   }
   for(let i=0;i<84;i++){
    const x=i*W/84,y=346+rnd()*41,base=423;
    for(const a of [x,x-W,x+W]){
     path([[a-64,base],[a,y],[a+80,base]],i%2?'#8ed0e9':'#89c8ed');
     path([[a,y],[a+80,base],[a+5,base]],'#73b2df');
     path([[a-15,y+(base-y)*.24],[a,y],[a+19,y+(base-y)*.24],[a+4,y+9],[a,y+14],[a-5,y+9]],'#edfaff')
    }
   }
   c.fillStyle=linear(380,425,[[0,'#9bdeff00'],[1,'#a1e4ff']]);c.fillRect(0,380,W,46)
  }else{
   c.fillStyle=linear(0,H,[[0,'#8ffffa'],[.31,'#c7ffff'],[.43,'#42eee6'],[.5,'#13c6de'],[.64,'#008abd'],[1,'#1254aa']]);c.fillRect(0,0,W,H);
   for(let i=0;i<175;i++){
    const x=rnd()*W,y=254+rnd()*80;
    oval(x,y,5+38*rnd(),1.6+rnd()*3,'#ecffff54');
    if(i%4===0)path([[x-12,y],[x+36,y],[x-134,550],[x-166,550]],'#d6ffff13')
   }
  }
  // The paint is cached per land. Tint the horizon without dulling racers or pickups.
  if(!wet&&land>=3&&!free){
   const stops=[null,null,null,['#260b55','#ff4e31','#ffcf69','#ab2a52'],
    ['#4143c6','#5acdff','#ecffff','#74acf8'],['#080826','#491bb6','#fa4ab9','#1a0b63'],
    ['#0387b6','#2eeed2','#fff8aa','#27b78c']][land];
   c.globalAlpha=land===5?.92:land===3?.73:.45;
   c.fillStyle=linear(0,H,[[0,stops[0]],[.36,stops[1]],[.495,stops[2]],[.69,stops[3]]]);
   c.fillRect(0,0,W,H);c.globalAlpha=1;
   if(land===5){
    for(let i=0;i<1050;i++)oval(W*rnd(),H*.47*rnd(),.35+1.15*rnd(),.88,'#fff8eece');
    oval(W*.81,H*.36,35,35,'#ffd7fd');oval(W*.81+12,H*.36-6,32,32,'#742ecb')
   }
  }
  return {pic,W,H,texture:null,pixels:null}
 }
 function setHorizon(r){
  const wet=r.wet?1:0,camera=r.camera,sceneSky=skies[wet]??=paintHorizon(wet);
  world.userData.vault=!r.renderer.gpu;
  if(!sceneSky){world.background=world.fog.color;return}
  const {W,H,pic}=sceneSky;
  const pitch=Math.asin(clamp(camera.matrix.elements[9]*-1,-1,1));
  const fov=camera.fov*PI/180,span=2*Math.atan(Math.tan(fov/2)*camera.aspect);
  const w=W*span/(2*PI),h=W*fov/(2*PI),x=((W/2+(r.camYaw*W/(PI*2))-w/2)%W+W)%W;
  const y=clamp(H*.5-pitch*W/(2*PI)-h/2,0,H-h);
  if(r.renderer.gpu){
   if(!sceneSky.texture){
    const map=sceneSky.texture=new T.CanvasTexture(pic);map.wrapS=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
   }
   const tex=sceneSky.texture;tex.offset.set(x/W,1-(y+h)/H);tex.repeat.set(w/W,h/H);world.background=tex
  }else{
   if(!sceneSky.pixels)sceneSky.pixels=new Uint32Array(pic.getContext('2d').getImageData(0,0,W,H).data.buffer);
   world.background=world.fog.color;
   world.userData.parkSky={x,y,w,h,W,H,pixels:sceneSky.pixels,wet}
  }
 }
 function waterLight(r,ctx,w,h){
  ctx.save();
  for(let i=0;i<6;i++){
   const x=(i*.215+.045*sin(i+time*.45)-.035)*w;
   const ray=ctx.createLinearGradient(x,0,x-.25*w,h*.83);
   ray.addColorStop(0,'#e6ffff39');ray.addColorStop(1,'#dbffff00');
   ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w*(.02+.047*(i%2)),0);
   ctx.lineTo(x-w*.18,h*.79);ctx.lineTo(x-w*.36,h*.79);ctx.fill()
  }
  ctx.fillStyle='#e6ffffaa';ctx.beginPath();
  for(let i=0;i<35;i++){
   const x=w*((i*.618+.07*sin(time*.45+i)-r.camYaw*.18+100)%1),y=h*(1-(i*.42+time*(.05+(i%4)*.03))%1);
   const radius=Math.max(.55,h*(.00085+.0006*(i%3)));
   ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,PI*2)
  }
  ctx.fill();ctx.restore()
 }

 // Small groups of trees leave a clear view of the road from the chase camera.
 function gardens(){
  for(let n=0;n<148;n++){
   const z=-867+11.7*n;
   if(Math.abs(z)<24)continue;
   for(const side of [-1,1]){
    const x=bend(z)+side*(19+rand()*5),y=ground(x,z);
    if(n%3!==0){
     obj(parkStatic,'rock',n%2?0x3fba55:0x089951,x,y+.55,z,2.4,1.52,3.8);
     for(let k=0;k<4;k++){
      const c=[0xff5285,0xffe04f,0xff8945,0xf4faff,0xaf72ff][(n+k%2)%5];
      obj(parkStatic,'rock',c,x-side*(1+rand()),y+1+rand()*.82,z+1.6*k-2,.67,.67,.74,true)
     }
    }
    if(n%4===0){
     const X=x+side*(10+rand()*10),Y=ground(X,z),h=7+rand()*8;
     obj(parkStatic,'post',0x885230,X,Y+h*.48,z,1.15,h,1.15);
     const pink=(n/4+(side===1?1:0))%3===0;
     obj(parkStatic,'rock',pink?0xd33c82:0x0ca764,X,Y+h,z,8,5.2,7);
     for(let k=-1;k<=1;k++)obj(parkStatic,'rock',pink?(k?0xff7fa7:0xffbbd0):(k?0x83dc37:0xbcec39),X+k*4,Y+h+4-2*Math.abs(k),z+k*2,5,4.7,5)
    }
   }
  }
  for(const [j,q] of isles.entries()){
   for(let i=0;i<11;i++){
    const a=PI*2*i/11,x=q.x+sin(a)*54,z=q.z+cos(a)*54;
    obj(parkStatic,'rock',0x118869,x,q.y+1,z,7,3.8,6);
    obj(parkStatic,'rock',i%3?0xb7e754:0xff78a0,x,q.y+3,z,5,3.2,4.5);
    if(i%2===0)obj(parkStatic,'rock',0x6752bb,x,q.y-10,z,9,13,9);
    for(let k=0;k<3;k++){
     const strand=6+rand()*19;
     obj(parkStatic,'cone',k?0x23bd85:0x80e84f,q.x+sin(a+.034*k)*61,q.y-strand/2,q.z+cos(a+.034*k)*61,1.4,strand,1.4).rotation.z=PI
    }
   }
  }
  for(let i=0;i<72;i++){
   const z=i*24-860,x=235+55*sin(z/120)-rand()*42,h=ground(x,z),H=9+rand()*8;
   if(Math.abs(z)<23)continue;
   obj(parkStatic,'post',0xba6a31,x,h+H/2,z,.86,H,.86);
   for(let j=0;j<7;j++){
    const a=2*PI*j/7;
    const leaf=obj(parkStatic,'rock',j%3?0x26c46b:0x93ed43,x+4*sin(a),h+H+(j%2),z+4*cos(a),1.85,.9,6.6);
    leaf.rotation.set(.24,a,0,'YXZ')
   }
  }
 }

 const padsFree=[],targets=[],edge=400*Math.sqrt(5);
 if(free){
  for(const node of world.children)if(!node.material?.isShaderMaterial)node.visible=false;
  for(const b of boxes){b.g.updateMatrixWorld(true);for(const child of b.g.children)child.matrixAutoUpdate=false}
  ui.querySelector('nav b').textContent='TEST LAND';
 }
 // All viewports share the scene. Skip the thousands of invisible course objects.
 {
  // Hidden pickup clusters and distant tiles do not need matrix updates.
  world.matrixAutoUpdate=false;
  world.updateMatrixWorld=function(){
   for(const node of this.children)if(node.visible)node.updateMatrixWorld(false)
  };
  if(free)landscape();
  world.add(new T.HemisphereLight(0xfffaff,0xaccaff,1.35));
  const sun=new T.DirectionalLight(0xfff5dc,1.6);sun.position.set(-40,80,40);world.add(sun);
 }
 if(free){
  for(let i=0;i<32;i++){
   const a=i*PI/16,c=colors[i%6],x=(edge+60)*sin(a),z=(edge+60)*cos(a);
   obj(parkStatic,'cone',0x353994,x,12,z,48,100+rand()*105,48);
   obj(parkStatic,'ring',c,x,47,z,33,33,17,true).rotation.x=PI*.5;
   obj(parkStatic,'cone',0x91faff,x,72,z,12,53,12,true)
  }
  for(const side of [-1,1])for(let i=-880;i<=880;i+=40){
   obj(parkStatic,'box',0x58ffef,i,1,side*(edge+4),38,1.3,1,true);
   obj(parkStatic,'box',0x58ffef,side*(edge+4),1,i,1,1.3,38,true)
  }
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const x=i*150,z=j*150;
   if(!i&&!j)continue;
   const jump=(i+j)%2===0,c=jump?0xffbb27:0x50fff1;
   const base=floorAt(x,z);padsFree.push({x,z,jump,base});
   obj(parkStatic,'post',0x132350,x,base+.46,z,13,1,13);
   for(const size of [5,11])obj(parkStatic,'ring',c,x,base+1.12,z,size,size,4,true).rotation.x=PI*.5;
   for(let k=0;k<8;k++)obj(parkStatic,'box',c,x+8*cos(k*PI/4),base+1.12,z+8*sin(k*PI/4),3,.2,1,true).rotation.y=-k*PI/4
  }
  gardens();bake();setupReef();
  for(let j=0;j<72;j++){
   const a=Math.floor(j/7)*.5712+j%7*.914,d=[78,206,339,477,580,698,820][j%7],x=d*sin(a),z=-d*cos(a);
   const g=new T.Group();world.add(g);
   obj(g,'rock',0xc52069,0,0,0,3.8,3.8,3.8,true);
   obj(g,'ring',0xffda28,0,0,0,4.6,4.6,4,true);
   obj(g,'ring',0xffe6af,0,0,0,2.1,2.1,3,true);
   obj(g,'rock',0xfff295,0,0,3.6,.9,.9,.9,true);
   const base=ground(x,z)<-35&&j%2?-34:floorAt(x,z);g.position.set(x,base+5,z);targets.push({g,x,z,base,back:0,slow:0})
  }
 }
 function resetPark(){
  relics.forEach(t=>t.back=0);targets.forEach(t=>{t.back=t.slow=0});
  boxes.forEach((b,i)=>{
   b.back=0;
   b.x=i<4?(i<count?(i-1.5)*4.65:32*i):(i%20-9.5)*88+Math.random()*44-22;
   b.z=i<4?-32:(Math.floor(i/20)-9.5)*88+Math.random()*44-22;
   b.base=ground(b.x,b.z)<-35&&i%2?-29:floorAt(b.x,b.z);b.g.position.set(b.x,b.base+3,b.z)
  });
  riders.forEach(r=>Object.assign(r,{x:r.lane,z:0,yaw:0,camYaw:0,cameraY:0,steer:0,crystals:0,zone:"Crossroads",wet:false,sub:false,island:0,speed:0,air:0,vy:0,padTime:0,slow:0}))
 }
 function boostStep(r,want,dt,drain,rate){
  const recharge=r.rig?.recharge||1;
  if(r.boost>=25)r.cooling=false;
  if(r.boost<=0)r.cooling=true;
  r.turbo=!!(want&&!r.cooling);
  r.boost=clamp(r.boost+dt*(r.turbo?-drain/recharge:rate*recharge),0,100)
 }
 function drive(dt,pads){
  time+=dt;
  for(const r of riders){
   const pad=pads[r.n],key=k=>held.has(controls[r.n][k])||[...pointers.values()].includes(r.n*10+k);
   const axis=k=>Math.abs(pad?.axes[k]||0)>.16?pad.axes[k]:0;
   const y=!!pad?.buttons[3]?.pressed;if(y&&!r.wasY)usePower(r);r.wasY=y;
   const turn=key(1)-key(0)||axis(0),throttle=key(2)-key(3)||-axis(1);
   r.steer+=(turn-r.steer)*(1-Math.exp(-dt*(turn?15:24)));
   r.yaw+=r.steer*r.rig.grip*dt*(2.12-Math.min(.89,Math.abs(r.speed)/98));
   const want=key(4)||pad?.buttons[0]?.pressed;
   const gas=throttle||(want||r.warp>time?1:0);
   const flying=flyInput(r,key(7)||held.has(flyKeys[r.n])||pad?.buttons[5]?.pressed);
   boostStep(r,want,dt,18,19);
   const goal=gas*(gas<0?30:r.pace+(ground(r.x,r.z)<tide&&r.air<=tide? r.rig.water:0)+(r.turbo?33+r.rig.thrust:0)+(r.warp>time?56:0)+(r.burst>time?33:0))*(r.slow>time&&r.shield<=time?.55:1);
   r.speed+=(goal-r.speed)*(1-Math.exp(-dt*(gas?7:8)));
   if(Math.abs(r.speed)<.04)r.speed=0;
   const dx=sin(r.yaw),dz=-cos(r.yaw);
   r.x+=dx*r.speed*dt;r.z+=dz*r.speed*dt;r.s+=Math.abs(r.speed)*dt;
   if(Math.max(Math.abs(r.x),Math.abs(r.z))>edge){
    r.x=clamp(r.x,-edge+2,edge-2);r.z=clamp(r.z,-edge+2,edge-2);
    r.yaw+=PI;r.camYaw=r.yaw;r.message='Boundary turn';r.until=time+1
   }
   const h=ground(r.x,r.z),water=h<tide-2;
   const dive=key(8)||held.has(downKeys[r.n])||pad?.buttons[4]?.pressed;
   const toggle=r.wantDive||dive&&!r.downHeld;r.wantDive=false;
   if(toggle&&water&&r.air<tide+2)r.sub=!r.sub;
   else if(toggle){r.message='Drive east into the lagoon';r.until=time+1.4}
   r.downHeld=dive;
   if(!water||flying)r.sub=false;
   const bed=r.sub||r.air<tide-.01&&water?h:Math.max(tide,h);
   const island=isles.find(q=>hypot(r.x-q.x,r.z-q.z)<q.radius-2&&r.air>=q.y-.08);
   const floor=island?island.y:bed;
   if(flying)r.vy+=(r.rig.climb-r.vy)*(1-Math.exp(-dt*8));
   else if(water&&(r.sub||r.air<tide-.01)){
    const depth=r.sub?Math.max(h+3,tide-24):tide;
    r.vy+=(clamp((depth-r.air)*3,-13,15)-r.vy)*(1-Math.exp(-dt*7))
   }else r.vy=Math.max(-r.rig.fall,r.vy-dt*(r.vy>0?44:32));
   r.flying=flying;r.air=clamp(r.air+r.vy*dt,floor,182);
   if(r.air<=floor+.01&&r.vy<0){r.air=floor;r.vy=0}
   const landed=island&&r.air<=island.y+.1;
   r.island=landed?isles.indexOf(island)+1:0;
   r.wet=r.air<tide-1;
   const approach=island;
   r.zone=r.island?'Sky Isle '+r.island:approach?'Release Fly to land':water?(r.wet?'Coral Trench':'Lagoon · Dive'):h>35?'Summit Road':r.z>90?'Pine Forest':'Crossroads';
   if(landed)for(const gem of relics)if(gem.back<=time&&gem.id===r.island-1&&hypot(gem.x-r.x,gem.z-r.z)<5){
    gem.back=time+30;r.crystals++;r.boost=100;r.until=time+1;r.message='Sky crystal +1'
   }
   r.cameraY+=(r.air-r.cameraY)*(1-Math.exp(-dt*11));
   r.camYaw+=(r.yaw-r.camYaw)*(1-Math.exp(-dt*18));
   const dist=b=>Math.sqrt((b.x-r.x)**2+(b.z-r.z)**2);
   if(r.padTime<=time&&Math.abs(r.air-floorAt(r.x,r.z))<1.6&&Math.abs(r.speed)>2)for(const p of padsFree)if(dist(p)<12){
    r.padTime=time+2.7;
    if(p.jump)r.vy=r.rig.jump;else r.burst=time+2;
    r.message=p.jump?'Super jump!':'Speed pad!';r.until=time+1;break
   }
   if(!r.power)for(const b of boxes)if(b.back<=time&&(b.x-r.x)**2+(b.z-r.z)**2+(r.air-b.base)**2<(r.magnet>time?32:4.7+r.rig.reach)**2){
    givePower(r);b.back=time+5;break
   }
   r.cool-=dt;
   if((key(5)||pad?.buttons[2]?.pressed||pad?.buttons[7]?.pressed||r.blitz>time)&&r.cool<=0){
    r.cool=r.blitz>time?.09:.21*r.rig.cool;
    const target=targets.filter(t=>time>=t.back&&Math.abs(t.base-r.air)<28&&dist(t)<135&&(t.x-r.x)*dx+(t.z-r.z)*dz>dist(t)*.88).sort((a,b)=>dist(a)-dist(b))[0];
    const g=obj(world,'box',0xffef3a,r.x,3+r.air,r.z,.32,.32,4,true);
    const v=(target?target.g.position.clone():new T.Vector3(r.x+dx*125,3+r.air,r.z+dz*125)).sub(g.position);
    g.lookAt(g.position.clone().add(v));shots.push({r,g,target,life:v.length()/170,v:v.normalize()})
   }
  }
  for(let i=shots.length-1;i>=0;i--){
   const q=shots[i],t=q.target;q.g.position.addScaledVector(q.v,dt*170);q.life-=dt;
   if(q.life<=0){
    if(t&&t.back<=time){t.back=time+4;q.r.score++;q.r.message='Bullseye!';q.r.until=time+.7}
    removeShot(i)
   }
  }
 }
 function parkView(){
  for(const t of targets){
   t.g.visible=t.back<=time;t.g.position.y=t.base+(t.slow>time?4:5+sin(time*2+t.x));
   t.g.rotation.y=time*.8
  }
  for(const r of riders){
   const tile=r.island?isles[r.island-1].y+.38:floorAt(r.x,r.z)+.18;
   r.shadow.visible=!r.wet&&Math.abs(r.air-tile)<6;
   if(r.shadow.visible){
    r.shadow.position.set(r.x+.28,tile,r.z-.18);
    r.shadow.rotation.set(r.island?0:-Math.atan((ground(r.x,r.z+2)-ground(r.x,r.z-2))*.25),0,r.island?0:Math.atan((ground(r.x+2,r.z)-ground(r.x-2,r.z))*.25));
   }
   r.body.position.set(r.x,2+r.air,r.z);r.body.rotation.set(clamp(r.vy*.008,-.15,.15),-r.yaw,-r.steer*.13,'YXZ');
   machines.animate(r.ship,r.s,Math.abs(r.speed),time,true);
   for(const jet of r.jets){jet.scale.y=.5+Math.abs(r.speed)*.048;jet.position.z=.53+jet.scale.y/2}
   r.guards.forEach((g,j)=>{
    const t=g.target;g.visible=r.infinity>time&&!!t;
    if(g.visible)g.position.set(t.x+4*cos(time*3+j),6+(t.air||0),t.z+4*sin(time*3+j))
   })
  }
  for(const r of riders){
   const {camera,renderer}=r,dx=sin(r.camYaw),dz=-cos(r.camYaw);
   const height=r.cameraY,len=13+Math.min(3,Math.abs(r.speed)*.024);
   const cx=r.x-dx*len,cz=r.z-dz*len;
   camera.position.set(cx,Math.max(height+7.25,ground(cx,cz)+4.8),cz);
   const gap=height-floorAt(r.x,r.z);
   const slope=!r.island&&gap<3?clamp((ground(r.x+dx*10,r.z+dz*10)-ground(r.x,r.z))*.42,-2.5,2.5):0;
   camera.lookAt(r.x+dx*12,height+.5+slope-clamp(gap*.1,0,r.island?0:5),r.z+dz*12);
   env.realm.value=r.wet?1:-1;world.fog.color.setHex(r.wet?0x14c6db:0xa1e4ff);
   world.fog.near=r.wet?58:145;world.fog.far=r.wet?290:630;
   lagoon.visible=!r.wet&&r.x> -150;
   for(const o of arches){
    const d=hypot(camera.position.x-o.x,camera.position.z-o.z);
    o.gate.visible=d<265&&d>36
   }
   camera.updateMatrix();setHorizon(r);
   for(const tile of tiles)tile.g.visible=hypot(tile.x-r.x,tile.z-r.z)<(r.wet?305:renderer.gpu?690:330);
   for(const gem of relics){gem.g.visible=gem.back<=time;gem.g.rotation.y=time*2}
   for(const t of targets)t.g.visible=t.back<=time&&hypot(t.x-r.x,t.z-r.z)<195&&r.wet===(t.base<-15);
   for(const b of boxes){
    b.g.visible=b.back<=time&&r.wet===(b.base<-15)&&(b.x-r.x)**2+(b.z-r.z)**2<155*155;
    if(b.g.visible)b.g.rotation.y=Math.atan2(r.x-b.x,r.z-b.z)
   }
   updateReef(r,renderer);
   renderer.render(world,camera);
   const ctx=renderer.ctx,w=r.canvas.width,h=r.canvas.height,R=Math.min(w*.103,h*.135),scale=R/(edge+25);
   if(r.wet)waterLight(r,ctx,w,h);
   if(r.turbo||r.warp>time||r.burst>time){
    ctx.save();ctx.lineWidth=Math.max(1,w/800);
    ctx.strokeStyle=r.warp>time?'#ffe16dbb':'#c6ffff88';ctx.beginPath();
    for(let i=0;i<24;i++){
     const a=i*PI/12,l=.35+((time*1.25+i*.387)%.29);
     ctx.moveTo(w*(.5+l*cos(a)),h*(.5+l*sin(a)));
     ctx.lineTo(w*(.5+(l+.095)*cos(a)),h*(.5+(l+.095)*sin(a)))
    }
    ctx.stroke();ctx.restore()
   }
   ctx.save();ctx.translate(w-R-9,h*.38);ctx.fillStyle='#061331cc';ctx.fillRect(-R,-R,2*R,2*R);
   const dot=(p,c,d)=>{ctx.fillStyle=c;ctx.fillRect(p.x*scale-d,p.z*scale-d,d*2,d*2)};
   ctx.fillStyle='#135576';ctx.fillRect(R*.36,-R,.64*R,R*2);
   ctx.strokeStyle='#6eb493';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-R,0);ctx.lineTo(R*.32,0);ctx.moveTo(0,-R);ctx.lineTo(0,R);ctx.moveTo(-R*.52,-R);ctx.lineTo(-R*.52,R);ctx.stroke();
   for(const q of isles)dot(q,'#ffda57',Math.max(2,R*.045));
   for(const t of targets)if(t.g.visible)dot(t,'#ff4979',1.5);
   for(const q of riders)if(q!==r)dot(q,'#a6ff63',3);
   ctx.translate(r.x*scale,r.z*scale);ctx.rotate(r.yaw);ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(-5,5);ctx.fillStyle='white';ctx.fill();ctx.restore();
   r.hud.textContent='P'+r.id+'  •  '+Math.round(Math.abs(r.speed)*3.6)+' km/h  ⚡'+Math.round(r.boost)+'  ◆ '+r.crystals+'  •  Hits '+r.score;
   r.guide.textContent=r.until>time?r.message:r.cooling?'Recharging boost':r.zone+' · '+Math.round(r.air)+' m';
   setAbilityLabel(r)
  }
 }
 function scatter(){
  const fractions=gatesAt.map(()=>.22+.51*Math.random());
  boxes.forEach((b,k)=>{
   b.s=gatesAt[b.i]+(gatesAt[b.i+1]-gatesAt[b.i])*fractions[b.i];
   b.lane=(k%5-2)*12+Math.random()*9-4.5;
   const spot=pose(b.s,b.lane);b.g.position.copy(spot.p);b.a=spot.a
  })
 }
 function givePower(r){
  r.power=powers[Math.floor(Math.random()*powers.length)];
  r.message=r.cpu?'':r.power+' ready!';r.until=time+1.6
 }
 function usePower(r){
  if(!r.power||r.done||r.recover>0)return;
  const power=r.power;r.power=null;r.message=power+'!';r.until=time+1;
  if(power==='Rocket'){r.warp=time+5;r.boost=100}
  if(power==='Crystal'&&free){
   const friend=riders.find(q=>q!==r);
   r.x=friend?friend.x+(friend.x>0?-7:7):r.lane;r.z=friend?friend.z:0;
   r.speed=r.vy=r.camYaw=r.yaw=0;r.cameraY=r.air=friend?friend.air:0;r.sub=!!friend?.sub;r.warp=r.burst=0;r.message=friend?'Joined P'+friend.id:'Back at base'
  }else if(power==='Crystal'){
   const lead=standings()[0];
   if(lead===r){r.power=power;r.message='Already in first!';return}
   r.s=Math.min(end-.5,lead.s);r.idx=gatesAt.findIndex(s=>s>r.s)-1;
   r.lane=lead.lane+(lead.lane>0?-6:6);r.lift=r.rig?.climb?lead.lift:0;r.hit=0;r.shield=Math.max(r.shield,time+1.5);
   for(let j=shots.length-1;j>=0;j--)if(shots[j].r===r)removeShot(j);
   r.flash=time+.45
  }
  if(power==='Infinity'){
   const rivals=standings().filter(q=>q!==r&&!q.done);
   if(free)rivals.push(...targets.filter(t=>t.back<=time).sort((a,b)=>hypot(a.x-r.x,a.z-r.z)-hypot(b.x-r.x,b.z-r.z)));
   r.infinity=time+5;
   r.guards.forEach((g,i)=>{
    const target=rivals[i%rivals.length]||r;
    g.target=target;
    if(target!==r&&!(target.shield>time))target.slow=time+5
   })
  }
  if(power==='Shield')r.shield=time+10;
  if(power==='Blitz')r.blitz=time+8;

  if(power==='Magnet')r.magnet=time+14
 }
 const held=new Set(),pointers=new Map(),events=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{capture:true,signal:events.signal});
 const controls=[['KeyA','KeyD','KeyW','KeyS','Space','KeyF'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftRight','Enter'],['KeyJ','KeyL','KeyI','KeyK','KeyU','KeyO'],['Numpad4','Numpad6','Numpad8','Numpad5','Numpad0','NumpadEnter']];
 const hints=['WASD · Space · F','Arrows · R Shift · Enter','IJKL · U · O','Num 8456 · 0 · Enter'];
 const powerKeys=['KeyG','Slash','KeyH','Numpad9'];
 const powerLabels=['G','/','H','Num 9'];
 const powerHint=n=>'Xbox Y · '+powerLabels[n];
 const fmt=n=>{
  const k=Math.round(n*100);
  return Math.floor(k/6000)+':'+(k%6000/100).toFixed(2).padStart(5,'0')
 };
 let field=[],count=clamp(race.count||1,1,4),riders=[],quality=race.quality??4,difficulty=race.difficulty??1,lights=3,mode='ready',time=0,last=0,frame,closed=false;
 const frames=['Tidal Fin','Magma 4×4','Nova Wing','Lime Skiff'],perks=['Fast recharge','High grip','Long drift','Reef speed'];
 const rivals=['Kite','Blitz','Mako','Pico','Sola','Fizz','Vex'];
 const paintwork=[0xff4048,0x9545ff,0xffbf22,0x33f58d,0x399fff,0xf545df,0xe5ff37];
 function cpu(i){
  const body=new T.Group(),c=paintwork[i];world.add(body);
  obj(body,'box',0x121836,0,-.55,0,2.75,.65,3.4);
  obj(body,'rock',c,0,-.02,-.25,1.86,.92,2.43,true);
  obj(body,'rock',0x173969,0,.48,-.17,1.03,.86,1.36);
  obj(body,'box',c,0,.65,1.63,3.48,.21,.66,true);
  const jets=[];
  for(const d of [-1,1]){
   obj(body,'box',0x182446,d*.92,.17,1.53,.22,1,.3);
   for(const z of [-1.12,1.13]){
    obj(body,'post',0x141935,d*1.44,-.64,z,.61,.62,.61).rotation.z=PI/2;
    obj(body,'post',c,d*1.77,-.64,z,.36,.1,.36,true).rotation.z=PI/2
   }
   const jet=obj(body,'cone',0x51fbff,d*.83,-.47,2,.19,1,.19,true);jet.rotation.x=PI/2;jets.push(jet)
  }
  return {cpu:true,id:5+i,name:rivals[i],body,jets,stats:{wheels:3,floats:2,jets:1},pace:25+i*1.12+difficulty*5,
   lane:0,lift:0,bank:0,hp:6,boost:100,cool:0,hit:0,elapsed:0,score:0,done:false,s:0,idx:0}
 }
 function standings(){return field.slice().sort((a,b)=>a.done&&b.done?a.place-b.place:b.s-a.s||a.id-b.id)}
 function rank(r){return r.place||standings().indexOf(r)+1}
 const choices=race.choices||[-1,-1,-1,-1],seats=()=>count===1?[slot]:Array.from({length:count},(_,i)=>i+1);
 const selected=id=>choices[id-1]>=0?tech.pattern(choices[id-1]):builds[id-1];
 function flightText(grid,n){
  const a=tech.stats(grid),t=rig(a);
  return a.m+' kg · '+t.pace.toFixed(1)+' m/s · '+(t.climb?'Fly '+['E','Left Shift','Y','Num 7'][n]+' · +'+t.climb.toFixed(1)+' m/s':'Flight needs fan + wing')
 }
 function preview(id){
  const grid=selected(id);
  if(!grid)return '<strong>Finish this kart first</strong>';
  const cells=Array.from({length:25},(_,j)=>{
   const part=grid[j+25]||grid[j];
   return '<i style="background:'+(j===12?'white':part?'#'+colors[tech.kind(part)%6].toString(16).padStart(6,'0'):'#285379')+'"></i>'
  });
  return '<span class="rwGrid" aria-hidden="true">'+cells.join('')+'</span>'
 }
 const flyKeys=['KeyE','ShiftLeft','KeyY','Numpad7'];
 function rig(a){
  const balance=(Math.abs(a.mx)+Math.abs(a.mz)+a.roof*.006)/(1+a.gyros);
  const nose=a.arms.reduce((n,p)=>n+([8,9].includes(p.k)?p.dz:0),0);
  return {pace:(37+a.fans*.9+a.fz*.65+a.rockets+.55*a.ez+.33*a.wz-.029*a.m)*(free?1.38:1),
   grip:clamp(1+.037*a.wheels+.05*a.tracks+.06*a.gyros-.08*balance-.00022*a.inertia,.7,1.65),
   water:a.floats*.85+a.jets*1.9+.7*a.jz,climb:a.climb,fall:18/(1+.2*a.wings),
   recharge:1+.16*a.cells+.24*a.solar,thrust:2*a.rockets+.65*a.ez,
   reach:a.pull,cool:1/(1+.26*a.guns+.035*nose),resist:1/(1+a.rams+.25*a.tracks+.35*a.springs),
   jump:36+4*a.springs}
 }
 function flyInput(r,pressed){
  if(pressed&&!r.rig.climb){r.message='Fit a fan + wing';r.until=time+.7}
  return pressed&&r.rig.climb>0
 }
 function createPilot(id,n){
  const layout=selected(id).slice();
  const stats=tech.stats(layout),ship=machines.craft({grid:layout},id-1),body=new T.Group();body.add(ship);ship.rotation.y=PI;ship.position.y=-.75;world.add(body);
 const jets=[];
 for(const side of [-1,1]){
  const pod=new T.Group();body.add(pod);pod.position.set(side*1.03,-.52,1.5);
  for(const [color,r,z] of [[0x183359,.34,0],[0xffb523,.31,.36],[0x37edff,.25,.49]]){
   obj(pod,'post',color,0,0,z,r,z?.18:.65,r,z>.4).rotation.x=PI/2
  }
  const fire=obj(pod,'cone',0x71ffff,0,0,1,.20,1,.2,true);fire.rotation.x=PI/2;jets.push(fire)
 }
  const pane=document.createElement('div');pane.className='rwPane';views.append(pane);
  const steering=['Left','Right','Up','Down'].map((name,k)=>
   '<button data-key="'+k+'" aria-label="'+name+'"><svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12H21M11 4l-8 8 8 8"/></svg></button>').join('');
  const actions=['Boost','Fire','Fly',...(free?['Dive']:[])].map((v,k)=>
   '<button data-key="'+(k<2?k+4:k+5)+'">'+v+'</button>').join('');
  pane.innerHTML='<canvas></canvas><header></header><aside></aside><button class="rwPower" data-key="6" aria-label="Use ability">? Box</button><footer aria-label="P'+id+' race controls"><div class="rwSteer">'+steering+'</div><div class="rwSkills">'+actions+'</div></footer>';
  const canvas=pane.querySelector('canvas'),renderer=parkRenderer(canvas,pane,n),camera=new T.PerspectiveCamera(62,1,.15,820);
  renderer.rider=true;renderer.quality=1;renderer.setPixelRatio(1);
  // Keep the map and live timing crisp even if auto detail lowers the scene resolution.
  if(!free&&!renderer.gpu&&pane.insertBefore){
   const layer=document.createElement('canvas');layer.style.pointerEvents='none';
   pane.insertBefore(layer,pane.querySelector('header'));
   renderer.overlay=layer;renderer.labels=layer.getContext('2d')
  }
  for(const b of pane.querySelectorAll('button')){
   if(b.dataset.key==='6'){
    const activate=()=>{if(mode==='fly'&&!trial&&riders[n])usePower(riders[n])};
    b.onpointerdown=e=>{e.preventDefault();activate()};
    // Support assistive activation without replaying the click after a touch.
    b.onclick=e=>{if(e.detail===0)activate()};
    continue
   }
   b.onpointerdown=e=>{e.preventDefault();if(b.dataset.key==='8'&&mode==='fly')riders[n].wantDive=true;b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,n*10+Number(b.dataset.key));b.classList.add('pressed')};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{pointers.delete(e.pointerId);b.classList.remove('pressed')}
  }
  const tuning=rig(stats),pace=tuning.pace;
  return {id,n,rig:tuning,powerButton:pane.querySelector('.rwPower'),body,ship,jets,stats,pane,canvas,camera,renderer,pace,hud:pane.querySelector('header'),guide:pane.querySelector('aside'),s:0,idx:0,lane:(n-(count-1)/2)*4,lift:0,bank:0,hp:6,boost:100,cool:0,hit:0,elapsed:0,score:0,done:false}
 }
 function setAbilityLabel(r){
  if(trial)return;
  const b=r.powerButton,loaded=!!r.power&&!r.done;
  const active=!loaded&&!r.done&&[['Rocket',r.warp],['Infinity',r.infinity],['Slowed',r.shield>time?0:r.slow],['Blitz',r.blitz],['Magnet',r.magnet],['Shield',r.shield]].find(v=>v[1]>time);
  const text=loaded?'▶ '+r.power:active?active[0]+' '+Math.ceil(active[1]-time)+'s':'? Box';
  if(r.shownPower===text)return;
  r.shownPower=text;
  b.classList.toggle('loaded',loaded);
  b.textContent=text;
  b.dataset.keys=loaded?powerHint(r.n):'';
  b.setAttribute('aria-label','P'+r.id+' '+(loaded?'Use '+r.power+'. Tap, press Xbox Y or '+powerLabels[r.n]:active?text:'Collect a question box for an ability'));
  b.setAttribute('aria-disabled',String(!loaded));
  // Keep the item and its shortcut visible even with the touch controls hidden.
  r.guide.dataset.item=loaded?r.power+' · '+powerHint(r.n):active?text:''
 }
 function removeShot(i){world.remove(shots[i].g);shots.splice(i,1)}
 function start(){
  if(!free&&!trial)scatter();
  ui.classList.toggle('trial',trial);
  ui.querySelector('nav b').textContent=free?'TEST LAND':trial?'TIME TRIAL':'BATTLE RACE';
  autoBudget=frameCost=ticks=0;
  field.forEach(r=>{for(const g of r.guards)world.remove(g);if(r.shadow)world.remove(r.shadow);world.remove(r.body);if(r.ship)machines.dispose(r.ship)});
  while(shots.length)removeShot(0);
  views.innerHTML='';views.dataset.count=count;
  if(seats().some(id=>!selected(id))){riders=[];field=[];return}
  riders=seats().map(createPilot);time=0;lights=3;
  field=free||trial?riders.slice():[...riders,...Array.from({length:8-count},(_,i)=>cpu(i))];
  field.forEach((r,i)=>{
   r.name=r.name||'P'+r.id;r.lane=(i%4-1.5)*4.65;r.s=i<4?0:8;
   r.slow=r.infinity=r.flash=r.pads=r.cuts=r.chain=r.kmh=0;
   if(trial)resetTrial(r);
   if(free||sky||land===0){
    r.shadow=obj(world,'post',0x174064,r.x||0,.25,r.z||0,2.4,.035,3,true);
    if(!paint.has('shadow')){
     const ink=r.shadow.material.clone();ink.transparent=true;ink.opacity=.32;
     ink.depthWrite=false;paint.set('shadow',ink)
    }
    r.shadow.material=paint.get('shadow')
   }
   r.guards=[0,1,2].map(j=>{
    const g=new T.Group();world.add(g);g.visible=false;
    obj(g,'rock',0x481085,0,0,0,1.3,1.45,1.2);
    obj(g,'ring',0xff5dde,0,0,0,1.65,1.65,2,true);
    for(const d of [-1,1]){
     obj(g,'cone',0xffb120,d*1.35,.4,0,.53,2.1,.52,true).rotation.z=-d*.68;
     obj(g,'box',0xfff77b,d*.39,.1,1.04,.57,.3,.28,true)
    }
    return g
   });
   r.power=null;r.warp=r.blitz=r.magnet=0;r.lastBox=-1;r.drift=0;r.burst=0;r.shield=0;r.draft=0;r.message='';r.until=0
  });
  if(free)resetPark();
  foes.forEach(f=>{f.g.position.copy(pose(f.s).p);f.burst=0;f.hp=f.max=trial?0:f.boss?12+count*3:3+count;f.cool=.55;f.flash=0});
  resize();render()
 }
 function fire(r,f){
  const g=new T.Group();world.add(g);
  const a=pose(r.s+2,r.lane,r.lift).p;
  for(const side of [-1,1])obj(g,'box',side===1?0x43ffff:0xbcff48,side*.74,0,0,.24,.21,4,true);
  g.position.copy(a);shots.push({r,f,g,a,b:f?f.g.position.clone():pose(r.s+100,r.lane,r.lift).p,t:0,duration:f?clamp((f.s-r.s)/220,.1,.51):.42})
 }
 function enemyFire(f,r){
  const g=new T.Group();world.add(g);
  obj(g,'rock',0xff134c,0,0,0,.95,.95,1.6,true);
  obj(g,'ring',0xffb624,0,0,0,1.24,1.24,3,true);
  const a=f.g.position.clone();g.position.copy(a);
  shots.push({enemy:true,r,f,g,a,lane:r.lane,lift:r.lift,t:0,duration:1.04})
 }
 function step(dt,pads=[]){
  if(free)return drive(dt,pads);
  if(lights>0){
   for(const r of riders){
    const heldBoost=held.has(controls[r.n][4])||[...pointers.values()].includes(r.n*10+4)||!!pads[r.n]?.buttons[0]?.pressed;
    if(!heldBoost)r.launch=false;
    else if(!r.prevBoost)r.launch=lights<=1;
    r.prevBoost=heldBoost
   }
   lights=Math.max(0,lights-dt);
   if(!lights)for(const r of riders)if(r.launch){r.burst=1.85;r.message='Perfect start!';r.until=1.4}
   return
  }
  time+=dt;
  for(const f of foes){
   if(f.hp<=0)continue;
   if(!field.some(r=>!r.done&&f.s>=r.s&&f.s-r.s<180))continue;
   f.cool-=dt;f.flash-=dt;
   const {p,a}=pose(f.s,sin(time*2+f.i)*4,1+sin(time*3));
   f.g.position.copy(p);f.g.rotation.set(0,-a,.2*cos(time*2+f.i));
   f.g.scale.setScalar((f.boss?1.56:1)*(f.flash>0?1.15:1));
   const near=field.filter(r=>!r.done&&r.s<f.s&&f.s-r.s<82);
   if(near.length&&f.cool<=0){near.forEach(r=>enemyFire(f,r));f.cool=f.boss?1.52:2.1}
  }
  for(const r of field){
   if(r.done)continue;
   const pad=r.cpu?null:pads[r.n],down=k=>r.cpu?false:held.has(controls[r.n][k])||[...pointers.values()].includes(r.n*10+k);
   const axis=i=>Math.abs(pad?.axes[i]||0)>.16?pad.axes[i]:0;
   let steer=down(1)-down(0)||axis(0),lift=down(2)-down(3)||-axis(1);
   let want=down(4)||pad?.buttons[0]?.pressed;
   
   if(r.cpu&&r.power&&time>r.useAt&&(r.power!=='Crystal'||rank(r)>1))usePower(r);
   if(!r.cpu){
    const pressed=!!pad?.buttons[3]?.pressed;
    if(pressed&&!r.wasY)usePower(r);
    r.wasY=pressed
   }
   const gem=pickups[r.idx];
   if(r.cpu){
    const danger=shots.find(q=>q.enemy&&q.r===r&&q.t>.22);
    const crate=!r.power&&boxes.find(b=>b.i===r.idx&&b.s>r.s&&b.s-r.s<64&&Math.abs(r.lane-b.lane)<4.2);
    const line=crate?crate.lane:(r.idx*7+r.id*3)%11<2+difficulty*2&&gem.s-r.s>0&&gem.s-r.s<64?gem.lane:25*sin(time*.78+r.id*2.3);
    const aim=danger?(danger.lane>0?-10:10):line;
    steer=clamp((aim-r.lane)*.4,-1,1);
    want=r.boost>16&&sin(time*1.22+r.id)>.94-difficulty*.09
   }
   const say=msg=>{r.message=msg;r.until=time+.9};
   if(!r.cpu&&want&&Math.abs(steer)>.34&&Math.abs(r.lane)<29.8&&r.boost>0)r.drift+=dt;
   else if(r.drift){
    if(r.drift>.32){r.burst=Math.max(r.burst,time+(r.id===3?1.32:.94));say('Drift boost!')}
    r.drift=0
   }
   const behind=!trial&&field.some(q=>!q.done&&q.s-r.s>4&&q.s-r.s<27&&Math.abs(q.lane-r.lane)<2.3);
   r.draft=behind?r.draft+dt:0;
   if(r.draft>(r.cpu?2.1:.8)){r.burst=Math.max(r.burst,time+.8);r.draft=0;say('Slipstream!')}
   boostStep(r,want,dt,30,r.id===1?10:6);
   r.elapsed+=dt;if(r.recover>0){r.recover-=dt;continue}r.cool-=dt;r.hit-=dt;
   r.bank+=(-steer*.32-r.bank)*dt*7;
   r.lane=clamp(r.lane+steer*dt*(r.rig?.grip||1)*(r.id===2?36:32),-30,30);
   if(!r.cpu){
    const rising=flyInput(r,lift>.1||down(7)||held.has(flyKeys[r.n])||pad?.buttons[5]?.pressed);
    r.lift=clamp(r.lift+dt*(rising?r.rig.climb:lift<-.1?-32:-r.rig.fall),0,Math.min(sea?14:25,Math.sqrt(32*32-r.lane*r.lane)));
   }
   const f=foes.find(f=>f.hp>0&&f.s>=r.s&&f.s-r.s<102);
   if(!trial&&((r.blitz>time&&f)||(r.cpu&&f&&f.s-r.s<65)||down(5)||pad?.buttons[2]?.pressed||pad?.buttons[7]?.pressed)&&r.cool<=0){fire(r,f);r.cool=r.blitz>time?.07:r.cpu?.32:.145*r.rig.cool}
   const speed=r.pace+(r.warp>time?56:0)+(road(r.s)?8+Math.min(6,r.stats.wheels):(sea||!land&&!r.lift?r.rig?.water||2:0))+(r.turbo?22+(r.rig?.thrust||0):0)+(r.burst>time?18:0)+(r.id===4&&(sea||!land&&r.idx>=5&&r.idx<40&&!road(r.s))?5:0);
   const prev=r.s;
   r.s=Math.min(end,r.s+dt*(r.cpu&&time<1?speed-8:speed)*(r.hit>0?.52:1)*(r.slow>time&&r.shield<=time?.55:1),f?.boss?f.s-27:end);
   if(dt>.000001)r.kmh=Math.round((r.s-prev)*3.6/dt);
   const strip=strips[r.idx];
   if(strip&&prev<strip.s&&r.s>=strip.s&&r.lastPad!==r.idx){
    r.lastPad=r.idx;
    if(Math.abs(r.lane-strip.lane)<=5.3&&r.lift<3.6){
     r.chain++;r.pads++;r.score+=100;r.boost=Math.min(100,r.boost+25);
     r.burst=Math.max(r.burst,time+1.4+.3*Math.min(3,r.chain));
     say(r.chain>1?'Boost chain ×'+r.chain+'!':'Speed pad!')
    }else r.chain=0
   }
   const secret=secrets[r.idx];
   if(secret&&prev<secret.s&&r.s>=secret.s&&hypot(r.lane-secret.lane,r.lift-(secret.portal?1:0))<4){
    if(secret.portal){
     if(r.lastCut!==r.idx){r.cuts++;r.lastCut=r.idx}r.s=secret.exit;r.flash=time+.45;r.score+=150;say('Shortcut! +'+Math.round(secret.exit-secret.s)+' m')
    }else if(r.shield<=time){
     r.hit=1.6*(r.rig?.resist||1);say('Mine! Slowed')
    }else say('Shield blocked mine!')
   }
   r.target=f;
   if(!trial&&!r.power&&r.lastBox!==r.idx){
    const box=boxes.find(b=>b.i===r.idx&&prev<b.s&&r.s>=b.s&&hypot(r.lane-b.lane,r.lift)<(r.magnet>time?24:4.7+(r.rig?.reach||0)));
    if(box){
     r.lastBox=r.idx;givePower(r);
     r.useAt=time+.6;r.score+=75
    }
   }
   if(prev<gem.s&&r.s>=gem.s&&hypot(r.lane-gem.lane,r.lift)<(r.magnet>time?26:2.9+(r.rig?.reach||0))){
    r.hp=Math.min(6,r.hp+1);r.boost=100;r.score+=50;r.gem=time+.8;
    if(r.until<=time)say('Boost refilled!')
   }
   if(trial)tickTrial(r);
   if(r.s>=gatesAt[r.idx+1]){
    r.idx++;r.boost=Math.min(100,r.boost+15);
    if(trial&&r.idx!==45)splitTrial(r);
    if(r.idx===45){
     r.place=1+field.filter(q=>q.done).length;r.done=true;r.kmh=0;
     if(!r.cpu){
      if(trial)finishTrial(r);else award(r);
      api.riderReward(r.id,trial?'trial':'finish',r.elapsed,land)
     }
    }
   }
  }
  for(let i=shots.length-1;i>=0;i--){
   const q=shots[i],{r,f,g,a,enemy}=q;
   if(r.done||f&&f.hp<=0){removeShot(i);continue}
   q.t+=dt/q.duration;
   const b=enemy?pose(r.s,q.lane,q.lift).p:f?f.g.position:q.b;
   g.position.lerpVectors(a,b,Math.min(1,q.t));g.lookAt(b);
   if(q.t<1)continue;
   if(enemy&&r.shield<=time&&hypot(r.lane-q.lane,r.lift-q.lift)<2.5&&r.hit<=0){
    r.hp--;r.hit=.55;
    if(!r.hp){r.hp=6;r.kmh=0;r.recover=3;r.s=gatesAt[r.idx];r.lane=r.lift=0;r.repair=time+3}
   }else if(!enemy&&f){
    f.hp--;f.flash=.08;r.score+=10;
    if(!f.hp){r.score+=f.boss?500:100;f.burst=time+.48}
   }
   removeShot(i)
  }
  if(riders.every(r=>r.done))menu('finish')
 }
 let autoBudget=0,frameCost=0,ticks=0;
 function tuneResolution(dt){
  if(quality!==4||!riders.length||dt<=0)return;
  frameCost+=dt;ticks++;
  if(ticks<28&&frameCost<1.2)return;
  const avg=frameCost/ticks;frameCost=ticks=0;
  const gpu=riders.every(q=>q.renderer.gpu);
  const ceiling=gpu?8294400:1536000;
  const target=avg>.027?Math.max(gpu?921600:302400,Math.round(autoBudget*.74)):avg<.018?Math.min(ceiling,Math.round(autoBudget*1.12)):autoBudget;
  if(target!==autoBudget){autoBudget=target;resize()}
 }
 function resize(){
  if(!autoBudget)autoBudget=riders.every(q=>q.renderer.gpu)?3686400:900000;
  const panes=riders.reduce((sum,q)=>sum+(q.pane.clientWidth||320)*(q.pane.clientHeight||180),0);
  const native=window.devicePixelRatio||1;
  const factor=Math.sqrt([720000,1536000,2073600,8294400,autoBudget,3686400][quality]/panes);
  const k=quality===4?Math.min(native*(riders.every(q=>q.renderer.gpu)?1.25:1),factor):quality<2?Math.min(native,factor):factor;
  for(const {pane,renderer,camera} of riders){
   const w=pane.clientWidth||320,h=pane.clientHeight||180;
   camera.aspect=w/h;camera.fov=w<h?74:61;camera.updateProjectionMatrix();
   // Keep the viewport aspect ratio and split the pixel budget by pane area.
   const scale=Math.min(k,7680/Math.max(w,h));
   const width=Math.max(2,Math.round(w*scale)),height=Math.max(2,Math.round(h*scale));
   if(renderer.overlay){
    const dpr=Math.min(Math.max(1.25,native),Math.sqrt(3686400/panes));
    const W=Math.round(w*dpr),H=Math.round(h*dpr);
    if(renderer.overlay.width!==W||renderer.overlay.height!==H){
     renderer.overlay.width=W;renderer.overlay.height=H
    }
   }
   if(width!==renderer.rwWidth||height!==renderer.rwHeight){
    renderer.rwWidth=width;renderer.rwHeight=height;renderer.setSize(width,height)
   }
  }
 }
 // Personal ghosts use elapsed race time so pauses and display refresh rate do not change the replay.
 function trialKey(id){return 'fishman.trial.v1.'+land+'.'+id}
 function readTrial(id){
  const key=trialKey(id),cache=race.savedTrials??={};
  if(key in cache)return cache[key];
  try{
   const raw=localStorage.getItem(key);
   if(!raw||raw.length>24576)return null;
   const best=JSON.parse(raw),{ms,splits,step,path}=best;
   if(!Number.isSafeInteger(ms)||ms<1||ms>36000000||!Number.isSafeInteger(step)||step<200||step>ms+200||
      !Array.isArray(splits)||splits.length!==gatesAt.length-1||splits.at(-1)!==ms||
      !splits.every((s,i)=>Number.isInteger(s)&&s>0&&s<=ms&&(!i||s>=splits[i-1]))||
      !Array.isArray(path)||path.length!==3*(1+Math.ceil(ms/step))||path.length>4200)return null;
   for(let i=0;i<path.length;i+=3){
    const s=path[i],x=path[i+1],y=path[i+2];
    if(!Number.isSafeInteger(s)||s<0||s>Math.ceil(end*10)||!Number.isInteger(x)||Math.abs(x)>300||
       !Number.isInteger(y)||y<0||y>250)return null
   }
   if(path[0]!==0||Math.abs(path[path.length-3]-end*10)>1)return null;
   return cache[key]=best
  }catch{return null}
 }
 function trialBest(id){return (readTrial(id)?.ms||0)/1000}
 function resetTrial(r){
  r.trial={best:readTrial(r.id),step:200,path:[0,Math.round(r.lane*10),0],splits:[],delta:null,
   prev:[0,0,r.lane,0],newBest:false,durable:false,finished:false}
 }
 function tickTrial(r){
  const t=r.trial;
  if(!t||t.finished)return;
  const now=r.elapsed*1000,[stamp,s,x,y]=t.prev;
  if(now<=stamp)return;
  while(t.path.length/3*t.step<=now){
   // Compact exceptionally long runs by retaining every second sample.
   if(t.path.length>=4176){
    t.path=t.path.filter((_,k)=>k%6<3);t.step*=2;continue
   }
   const u=(t.path.length/3*t.step-stamp)/(now-stamp);
   const v=r.s-s>12&&u<1?0:u;
   t.path.push(Math.round(10*(s+(r.s-s)*v)),Math.round(10*(x+(r.lane-x)*v)),Math.round(10*(y+(r.lift-y)*v)))
  }
  t.prev[0]=now;t.prev[1]=r.s;t.prev[2]=r.lane;t.prev[3]=r.lift
 }
 function splitTrial(r){
  const t=r.trial;
  if(!t||t.finished||r.idx<=0)return;
  const ms=Math.round(r.elapsed*1000);
  t.splits[r.idx-1]=ms;
  t.delta=t.best?(ms-t.best.splits[r.idx-1])/1000:null
 }
 function finishTrial(r){
  const t=r.trial;
  if(!t||t.finished||r.idx!==gatesAt.length-1)return false;
  tickTrial(r);splitTrial(r);t.finished=true;
  const ms=Math.round(r.elapsed*1000);
  if(!ms||t.best&&ms>=t.best.ms)return false;
  // The final sample lands exactly on the line, even between sample ticks.
  const path=t.path.slice(0,3*Math.ceil(ms/t.step));
  path.push(Math.round(end*10),Math.round(r.lane*10),Math.round(r.lift*10));
  const result={ms,splits:t.splits,step:t.step,path},key=trialKey(r.id);
  race.savedTrials[key]=result;t.newBest=true;
  try{
   const raw=JSON.stringify(result);
   if(raw.length<=24576){localStorage.setItem(key,raw);t.durable=true}
  }catch{} // Keep the best run for the current workshop session if storage is unavailable.
  return true
 }
 function drawTrial(ctx,w,h,r){
  const t=r.trial;if(!t)return;
  const best=t.best,at=r.elapsed*1000;
  ctx.save();
  if(best&&at>0&&at<best.ms&&!r.done){
   const {path,step,ms}=best,i=Math.floor(at/step),j=i*3;
   const mix=(at-i*step)/Math.min(step,ms-i*step);
   const u=path[j+3]-path[j]>step*1.6?0:mix;
   const val=k=>(path[j+k]+(path[j+k+3]-path[j+k])*u)*.1;
   const s=val(0),lane=val(1),height=val(2),ahead=s-r.s;
   if(ahead>-3&&ahead<135){
    const {p,a,v}=pose(s,lane,height),camera=r.camera;
    const project=(x,y,z)=>{
     const q=p.clone().addScaledVector(v,z);q.x+=x*cos(a);q.z+=x*sin(a);q.y+=y;
     q.project(camera);return [(1+q.x)*w*.5,(1-q.y)*h*.5,q.z]
    };
    const [cx,cy,cz]=project(0,0,0);
    if(cz>0&&cz<1&&cx>0&&cx<w&&cy>0&&cy<h){
     // An outlined, translucent racer stays readable without covering the real kart.
     const dist=hypot(ahead,r.lane-lane,r.lift-height);
     ctx.globalAlpha=clamp(.17+dist*.12,.17,.9)*clamp((135-ahead)/30,0,1);
     ctx.lineWidth=clamp(h*.003,1,3);ctx.lineJoin='round';
     const hull=(pts,fill,edge)=>{
      ctx.beginPath();
      for(const pt of pts){const [x,y,z]=project(...pt);if(z<=0||z>=1)return;ctx.lineTo(x,y)}
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.stroke()
     };
     hull([[-1.28,-.45,-1.52],[-1.3,.22,.85],[0,.58,2.1],[1.3,.22,.85],[1.28,-.45,-1.52]],'#0fcfff5e','#6efffa');
     hull([[-.84,.12,-.72],[-.48,1.05,.14],[.48,1.05,.14],[.84,.12,-.72]],'#4023bd6e','#efffff');
     for(const side of [-1,1]){
      hull([[side*.93,.12,.87],[side*2.15,.42,-1.65],[side*1.12,-.42,-1.45]],'#7b36ff9e','#96ffff');
      hull([[side*.8,-.25,-1.56],[side*1.31,-.25,-1.56],[side*1.06,-.25,-3.18]],'#42efffaf','#78fbff')
     }
     if(dist>3){
      const size=clamp(Math.min(h*.03,w*.028),9,40);
      ctx.font='800 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      const tagY=project(0,1.9,0)[1]-size*.65;
      ctx.fillStyle='#061d3adb';ctx.fillRect(cx-size*2.15,tagY-size*.7,size*4.3,size*1.4);
      ctx.fillStyle='#8cffff';ctx.fillText('GHOST',cx,tagY)
     }
    }
   }
  }
  const font=clamp(Math.min(w*.025,h*.037),9,48),x=w*.02,y=h*.535;
  const lines=[['PB  '+(best?fmt(best.ms/1000):'—'),'#a4faff']];
  if(t.finished&&t.newBest)lines.push(['New best!','#ffdc5e']);
  else if(t.delta!==null)lines.push(['G'+r.idx+'  '+(t.delta<0?'−':'+')+Math.abs(t.delta).toFixed(2)+'s',t.delta<=0?'#62ffb9':'#ffaf84']);
  else lines.push([best?'Chase ghost':'Set a time','#ffffff']);
  ctx.globalAlpha=1;ctx.font='800 '+font+'px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';
  const width=Math.min(w*.31,Math.max(...lines.map(line=>ctx.measureText(line[0]).width))+font);
  ctx.fillStyle='#031432d9';ctx.fillRect(x,y,width,font*3.1);
  ctx.fillStyle='#52f1ff';ctx.fillRect(x,y,2,font*3.1);
  lines.forEach(([label,col],i)=>{ctx.fillStyle=col;ctx.fillText(label,x+font*.55,y+font*(.87+i*1.35),width-font*.8)});
  ctx.restore()
 }

 // Sample in equal distance steps once. Reuse this outline for every split-screen view.
 let mapRoute;
 function drawRaceMap(ctx,w,h,r){
  if(free||!r||!field.length||w<185||h<125)return;
  const n=180;
  if(!mapRoute){
   const route=Array.from({length:n+1},(_,i)=>curve.getPointAt(i/n));
   const xs=route.map(p=>p.x),ys=route.map(p=>p.z);
   const left=Math.min(...xs),top=Math.min(...ys),dx=Math.max(...xs)-left,dy=Math.max(...ys)-top;
   const k=84/Math.max(1,dx,dy);
   mapRoute=route.map(p=>[56+(p.x-left-dx/2)*k,56+(p.z-top-dy/2)*k])
  }
  const size=Math.round(Math.min(w*(w<480?.22:.175),h*.277)),k=size/112;
  ctx.save();
  ctx.translate(Math.round(w-size-w*.018),Math.round(h*.46-size/2));ctx.scale(k,k);
  ctx.lineJoin=ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(2,12);ctx.lineTo(12,2);ctx.lineTo(110,2);ctx.lineTo(110,100);ctx.lineTo(100,110);ctx.lineTo(2,110);ctx.closePath();
  ctx.fillStyle='#061633cd';ctx.fill();ctx.strokeStyle='#71eeff96';ctx.lineWidth=1.2;ctx.stroke();
  ctx.beginPath();
  for(let i=20;i<110;i+=18){ctx.moveTo(i,8);ctx.lineTo(i,104);ctx.moveTo(8,i);ctx.lineTo(104,i)}
  ctx.strokeStyle='#86d6fa21';ctx.lineWidth=.8;ctx.stroke();
  const here=clamp(r.s/end,0,1)*n;
  ctx.beginPath();
  for(const [x,y] of mapRoute)ctx.lineTo(x,y);
  ctx.strokeStyle='#07122e';ctx.lineWidth=7;ctx.stroke();
  ctx.strokeStyle='#849dc3';ctx.lineWidth=3.5;ctx.stroke();
  ctx.beginPath();
  for(let i=0;i<=here;i++)ctx.lineTo(mapRoute[i][0],mapRoute[i][1]);
  ctx.strokeStyle='#39ffe6';ctx.lineWidth=3.5;ctx.stroke();
  const [fx,fy]=mapRoute[n],sx=fx>56?-1:1,sy=fy<35?1:-1;
  ctx.save();ctx.translate(fx,fy);ctx.scale(sx,sy);
  ctx.fillStyle='#ffdc59';ctx.fillRect(-1,0,2,15);
  ctx.fillStyle='#090e26';ctx.fillRect(1,7,12,9);ctx.fillStyle='#fff';
  for(let i=0;i<12;i+=2)ctx.fillRect(1+(i%4+(i>>2)%2)*3,7+(i>>2)*3,3,3);
  ctx.restore();
  function mark(q){
   const t=clamp(q.s/end,0,1)*n,i=Math.min(n-1,Math.floor(t));
   const [x,y]=mapRoute[i],vx=mapRoute[i+1][0]-x,vy=mapRoute[i+1][1]-y;
   const a=x+vx*(t-i),b=y+vy*(t-i);
   ctx.beginPath();
   if(q===r){
    ctx.translate(a,b);ctx.rotate(atan2(vy,vx));
    ctx.moveTo(9,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();
    ctx.fillStyle='#ffffff';ctx.lineWidth=2.2
   }else{
    ctx.arc(a,b,q.cpu?3.2:4.2,0,2*PI);
    ctx.fillStyle=q.cpu?'#ffbf3e':'#ff639f';ctx.lineWidth=1.6
   }
   ctx.strokeStyle='#031833';ctx.fill();ctx.stroke()
  }
  for(const q of field)if(q.cpu&&q!==r&&!q.done)mark(q);
  for(const q of field)if(!q.cpu&&q!==r&&!q.done)mark(q);
  mark(r);ctx.restore()
 }

 function render(){
  env.t.value=time;
  if(free)return parkView();
  env.tint.value.set(land===3?.85:0,land===4?1:0,land===6?.45:0,land===5?1:0);
  for(const r of field){
   const {p,a,v}=pose(r.s,r.lane,r.lift);
   if(r.shadow){
    r.shadow.visible=sky||road(r.s);
    if(r.shadow.visible){
     const dist=clamp(1-r.lift/35,.4,1);
     r.shadow.position.copy(p);r.shadow.position.y-=r.lift+(sky?1.98:2.06);
     r.shadow.position.x+=.26;
     r.shadow.rotation.set(Math.asin(v.y),-a,0,'YXZ');
     r.shadow.scale.set(2*dist,.025,2.52*dist)
    }
   }
   r.body.position.copy(p);r.body.rotation.set(Math.asin(v.y),-a+r.bank*(r.drift?.98:.32),r.bank,'YXZ');
   if(r.ship)machines.animate(r.ship,r.s,r.pace,time,true);
   for(const jet of r.jets){jet.scale.y=(r.warp>time?6:r.turbo||r.burst>time?3.5:1.2)+.16*sin(time*42);jet.position.z=(r.cpu?1.6:.53)+jet.scale.y/2}
  }
  for(const owner of field)owner.guards.forEach((g,j)=>{
   const q=g.target;g.visible=owner.infinity>time&&!!q&&!q.done;
   if(!g.visible)return;
   const a=time*3+j*2*PI/3,spot=pose(q.s+5,q.lane+3*cos(a),q.lift+2+sin(a));
   g.position.copy(spot.p);g.rotation.set(0,-spot.a,.4*sin(a))
  });
  for(const r of riders){
   const {body,camera,renderer,s,idx}=r,p=body.position,v=pose(s).v,deep=p.y<0;
   const reach=camera.aspect<1?14:10;
   camera.position.copy(p).addScaledVector(v,-reach);camera.position.y+=3.8;
   if(!deep)camera.position.y=Math.max(1,camera.position.y);
   camera.lookAt(p.clone().addScaledVector(v,17).add(new T.Vector3(0,1.3,0)));
   gates.forEach(({g,marks,rim},j)=>{
    g.visible=j>=idx&&j<=idx+2;marks.rotation.z=time*(j===idx?.85:.19);rim.visible=marks.visible=j===idx
   });
   secrets.forEach(o=>{o.g.visible=o.s>=s-3&&o.s-s<145;if(!o.portal)o.g.rotation.z=time*1.4});
   for(const o of scenery)o.g.visible=(!o.sub||deep)&&o.s-s<260&&o.s-s> -42;
   for(const q of field){
    q.body.visible=q===r||(!q.done&&Math.abs(q.s-s)<200&&q.body.position.distanceTo(p)>3.5&&q.s>=s-1);
    if(q.shadow)q.shadow.visible=q.body.visible&&(sky||road(q.s))
   }
   for(const f of foes){
    f.g.visible=f.s-s<180&&f.s>=s&&(f.hp>0||f.burst>time);
    if(f.hp<=0&&f.g.visible){f.g.scale.setScalar((f.burst-time)*3);f.g.rotation.z=time*20}
   }
   for(const school of shoals){
    const {swarm,p,a,i}=school;
    swarm.visible=school.s-s<160&&school.s-s> -22;
    if(swarm.visible){
     const x=sin(time*.55+i)*16;
     swarm.position.set(p.x+x*cos(a),p.y+7+sin(time*2+i),p.z+x*sin(a));
     swarm.rotation.y=-a+(cos(time*.55+i)<0?PI:0)
    }
   }
   for(const b of boxes){
    b.g.visible=!trial&&b.i!==r.lastBox&&b.s>=s&&b.s-s<150;
    if(b.g.visible){b.g.rotation.y=-b.a+.32*sin(time*3);b.g.rotation.z=.13*cos(time*4)}
   }
   for(const gem of pickups){gem.g.visible=gem.s>=s&&gem.s-s<140;gem.g.rotation.y=time*2}
   surface.visible=!deep&&!sky;env.realm.value=deep?1:-1;env.climate.value.x=clamp(p.y/205,0,1);
   world.fog.color.setHex(deep?0x0dc7dc:[0xabebff,0,0xade9ff,0xff9254,0xc0faff,0x78259b,0x87f4c2][land]);
   world.fog.near=deep?56:110;world.fog.far=deep?290:470;
   r.wet=deep;r.camYaw=atan2(v.x,-v.z);
   if(land||renderer.gpu||deep){camera.updateMatrix();setHorizon(r)}
   else world.userData.vault=false;
   if(!land)showSea(p,!deep&&renderer.gpu);
   renderer.render(world,camera);
   const screen=renderer.overlay||r.canvas,ctx=renderer.labels||renderer.ctx,w=screen.width,h=screen.height;
   if(renderer.overlay)ctx.clearRect(0,0,w,h);
   if(deep)waterLight(r,ctx,w,h);
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
   if(r.flash>time){ctx.fillStyle='rgba(129,248,255,'+(r.flash-time)+')';ctx.fillRect(0,0,w,h)}
   if(!r.done&&(r.warp>time||r.burst>time)){
    const rocket=r.warp>time;
    ctx.strokeStyle=rocket?'#ffed87':'#90fffba6';ctx.lineWidth=Math.max(1.25,h*.0035);ctx.beginPath();
    for(let i=0;i<32;i++){
     const a=i*PI/16,d=(rocket?.34:.392)+(time*1.9+i*.157)% .33;
     ctx.moveTo(w*(.5+d*cos(a)),h*(.5+d*sin(a)));ctx.lineTo(w*(.5+(d+.11)*cos(a)),h*(.5+(d+.11)*sin(a)))
    }
    ctx.stroke()
   }
   const size=Math.max(10,Math.min(w*.028,h*.036));
   ctx.font='bold '+size+'px system-ui';
   for(const q of field){
    if(q===r||!q.body.visible||q.s-s<4||q.s-s>67)continue;
    const point=q.body.position.clone();point.y+=2.2;
    point.project(camera);if(point.z>1||point.z<0||point.y>.51)continue;
    const x=(point.x+1)*w/2,y=(1-point.y)*h/2;
    ctx.fillStyle='#06102ad9';ctx.fillRect(x-2*size,y-size*.72,size*4,size*1.44);
    ctx.fillStyle=q.cpu?'#ffde64':'#67fff6';ctx.fillText(q.name,x,y)
   }
   ctx.fillStyle='#08192b';ctx.fillRect(0,h-5,w,5);
   ctx.fillStyle='#63ffee';ctx.fillRect(0,h-5,w*s/end,5);
   for(const q of field){ctx.fillStyle=q===r?'#fff':q.cpu?'#ffb848':'#ff538e';ctx.fillRect((w-5)*q.s/end,h-8,5,8)}
   if(trial)drawTrial(ctx,w,h,r);
   drawRaceMap(ctx,w,h,r);
   ctx.restore();
   const foe=r.target?.hp>0?r.target:null;
   setAbilityLabel(r);
   const compact=r.pane.clientWidth<490;
   const zone=compact?'':regions[Math.min(8,Math.floor(idx/5))]+'  ·  ';
   r.hud.textContent='P'+r.id+'  ·  '+(trial?'':rank(r)+'/8  ·  ')+zone+idx+'/45  '+(trial?'':'♥'+r.hp+'  ')+'⚡'+Math.round(r.boost)+(compact?'':'  ·  '+r.kmh+' km/h');
   r.pane.classList.toggle('hit',r.hit>.25);
   r.guide.textContent=lights?Math.ceil(lights)+'  ·  '+(lights<=1?(r.launch?'Keep holding!':r.prevBoost?'Release and press Boost!':'Hold Boost now!'):'READY'):time<.75?r.launch?'PERFECT START!':'GO!':r.done?'Finished  '+fmt(r.elapsed)+'  +1 upgrade':r.repair>time?'Repaired  +3s':r.until>time?r.message:r.drift>.32?'Release for boost!':foe?(foe.boss?'GUARDIAN':'DRONE')+'  '+foe.hp+'/'+foe.max+'  ·  FIRE':r.gem>time?'Power restored!':fmt(r.elapsed)+'  ·  '+(trial||compact?r.kmh+' km/h':r.shield>time?'SHIELD':r.score+' pts');
  }
 }
 function clear(){for(const r of riders)r.wantDive=false;held.clear();pointers.clear();ui.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
 function button(act,title){return '<button data-act="'+act+'">'+title+'</button>'}
 function menu(next){
  mode=next;clear();card.hidden=mode==='fly';ui.classList.toggle('flying',card.hidden);
  if(card.hidden){resize();render();last=performance.now();return}
  const ready=mode==='ready',pause=mode==='pause';
  const courses=['Race over neon roads and dive into coral reefs.','Stay submerged through all nine ocean zones.','Fly through a figure eight above the clouds.','Climb past erupting volcanoes.','Carve a line between ice spires.','Thread the lights of a midnight skyline.','Dive through a twisting jungle valley.','Fly above the gold islands on the map. Release Fly to land and collect sky crystals.'];
  const heading=free?'3.2 KM²  /  FREE DRIVE':(end/1000).toFixed(1)+' KM  /  45 RINGS  /  '+(trial?'TIME TRIAL':'9 GUARDIANS');
  const help=free?'West · peaks / South · forest / East · reef. Tap Dive or LB in deep water to dive or surface.':
    trial?'Set a time, then chase your ghost. Each ring shows time gained or lost. No enemies, CPU rivals or item boxes.':
    (8-count)+' CPU rivals · Hold Fire to beat guardians.';
  const itemHelp='<p class="rwItemHelp">Collect a <b>? Box</b>, then tap the item on the left or press <b>Xbox Y</b>.<br>Keyboard · '+
   seats().map((id,n)=>'P'+id+' <kbd>'+powerLabels[n]+'</kbd>').join(' &nbsp; ')+'</p>';
  const starsHint='<p class="rwTasks">★ Finish in the top 3 &nbsp; ★ Hit 5 pads &nbsp; ★ Take 2 shortcuts</p>';
  const switcher='<div class="rwModes">'+button('battle','Battle Race')+button('trial','Time Trial')+'</div>';
  const grid='<div class="rwLands">'+lands.map((name,i)=>button('land-'+i,name)).join('')+'</div>';
  const detail=button('controllers','Controllers')+'<button type="button" data-pad-options>Touch controls</button>'+fullScreenButton(false)+button('quality','Resolution · '+['Eco','HD','1080p','4K UHD','Auto','1440p QHD'][quality]+' ↻');
  const actual=pause&&riders.length?'<p class="rwTips">'+riders.map(r=>'P'+r.id+' · '+(r.renderer.gpu?.domElement||r.canvas).width+' × '+(r.renderer.gpu?.domElement||r.canvas).height).join(' &nbsp; ')+'</p>':'';
  const actions=button('fly',pause?'Resume':ready?(free?'Free drive':trial?'Start trial':'Launch'):'Race again')+(pause&&!free?button('restart','Restart'):'')+button(ready?'exit':'lobby',ready?'Workshop':'Riders & lands');
  card.innerHTML='<small>'+lands[land].toUpperCase()+' · '+heading+'</small><h2>'+(ready?'Rider World':pause?(free?'Test paused':'Race paused'):trial?'Trial complete!':'Circuit complete!')+'</h2>'+
   (ready?grid+'<p>'+courses[land]+'</p>'+(free?'':switcher)+'<div>'+[1,2,3,4].map(n=>button('number-'+n,n+'P')).join('')+'</div><p>'+help+'</p>':'')+
   (!trial&&(ready||pause)?itemHelp:'')+
   (!free&&!trial?starsHint:'')+
   seats().map((id,n)=>{
    const a=api.riderReward(id,null,null,land),r=riders[n],best=trial?trialBest(id):a.best;
    const select='<select aria-label="P'+id+' vehicle" data-id="'+id+'">'+['P'+id+' kart',...tech.templates.map(t=>t[0])].map((v,i)=>'<option value="'+(i-1)+'" '+(choices[id-1]===i-1?'selected':'')+'>'+v+'</option>').join('')+'</select>';
    const keys=trial?hints[n].split(' · ').slice(0,2).join(' · '):hints[n];
    const record=free?'':(best?' · Best '+fmt(best):'')+(trial?'':' · '+medals(stars(id)));
    const build=select+button('edit-'+id,'Edit P'+id+' kart')+'<br>'+perks[id-1]+' · '+keys+' · '+(selected(id)?flightText(selected(id),n):'');
    const result=ready?'':free?r.score+' hits':(r.done?'#'+rank(r)+' · '+fmt(r.elapsed)+' · +1 upgrade':r.idx+'/45 rings')+
     (trial?(r.trial.newBest?' · New best!'+(r.trial.durable?'':' (session only)'):''):' · '+r.score+' pts<br>'+r.pads+' pads · '+r.cuts+' shortcuts'+(r.done?' · This run '+medals(r.earned):''));
    return '<div class="rwRow">'+(ready?preview(id):'')+'<b>P'+id+' · '+frames[id-1]+'</b> '+(ready?build:result)+record+'</div>'+
     (a.credits?'<div class="rwShop">P'+id+' · '+a.credits+' upgrade credit(s) '+a.weapons.filter(w=>w.rank<5).map(w=>button('upgrade-'+id+'-'+w.key,w.name+' → Lv '+(w.rank+1))).join('')+'</div>':'')
   }).join('')+
   (ready?((free||trial)?'':button('cpu','CPU · '+['Easy','Normal','Expert'][difficulty]))+detail:free?button('home','Reset positions'):trial?'':'<p>'+standings().map((q,i)=>(i+1)+' '+q.name).join(' · ')+'</p>')+
   (pause?detail+actual:'')+
   (ready?'<p class="rwTips">'+(free?'Dive keys · Q / Right Ctrl / T / Num 1':'Hold Boost from 1 to GO for a perfect start. Chain cyan pads for speed. Magenta gates hide shortcuts. Dodge red mines.')+'<br>Hold Fly or RB to climb · Release to land · Try the Flyer kart</p>':'')+
   '<div class="rwActions">'+actions+'</div>'+
   (ready&&!trial?'<details><summary>Ability guide</summary><p>Rocket · 5s super speed / Crystal · '+(free?'join friend or go home':'jump beside first')+' / Infinity · 3 slowing guardians<br>Shield · block hits / Blitz · rapid fire / Magnet · attract pickups</p></details>':'');
  if(ready){
   card.querySelector('[data-act=number-'+count+']').classList.add('selected');
   card.querySelector('[data-act=land-'+land+']').setAttribute('aria-pressed','true');
   if(!free)for(const mode of ['battle','trial'])card.querySelector('[data-act='+mode+']').setAttribute('aria-pressed',String(trial===(mode==='trial')))
  }
  const launch=card.querySelector('[data-act=fly]');
  launch.disabled=ready&&seats().some(id=>!selected(id));
  if(!launch.disabled)launch.focus({preventScroll:true})
 }
 function close(edit,reselect=false){
  if(closed)return;closed=true;cancelAnimationFrame(frame);clear();events.abort();window.FishmanGamepad?.release();
  skies.forEach(s=>s?.texture?.dispose());gpuPool.forEach(g=>{g?.dispose();g?.forceContextLoss()});riders.forEach(r=>machines.dispose(r.ship));shapes.forEach(a=>a.dispose());paint.forEach(a=>a.dispose());ui.close();ui.remove();Object.assign(race,{choices,count,quality,difficulty});exit(edit,reselect)
 }
 function action(act){
  if(!act)return;
  if(act==='controllers')return controllerSetup();
  if(act==='exit')return close();
  if(act.startsWith('land-')&&mode==='ready'){
   const next=+act.slice(-1);if(next===land)return;
   race.land=next;return close(null,true)
  }
  if(act.startsWith('edit-')&&mode==='ready'){
   const id=Number(act.slice(-1));choices[id-1]=-1;return close(id)
  }
  if(mode==='ready'&&!free&&(act==='trial'||act==='battle')){
   if(trial!==(act==='trial')){race.trial=trial=act==='trial';menu('ready');start()}
   return
  }
  if(act==='quality'&&(mode==='ready'||mode==='pause')){
   quality=[1,2,5,0,3,4][quality];autoBudget=frameCost=ticks=0;
   resize();render();menu(mode);
   card.querySelector('[data-act=quality]').focus({preventScroll:true});return
  }
  if(act==='cpu'){difficulty=(difficulty+1)%3;menu('ready');start();return}
  if(act==='home'&&free){for(const r of riders){r.x=r.lane;r.sub=r.wet=false;r.island=0;r.zone='Crossroads';r.z=r.speed=r.camYaw=r.cameraY=r.steer=r.yaw=r.air=r.vy=r.warp=r.burst=0}return menu('fly')}
  if(act==='pause'&&mode==='fly')return menu('pause');
  if(act==='restart'&&mode==='pause'){start();return menu('fly')}
  if(act==='lobby'){menu('ready');start();return}
  if(act.startsWith('number-')){count=+act.slice(-1);menu('ready');start();return}
  if(act==='fly'){if(!riders.length)return;if(mode==='finish')start();menu('fly')}
  if(act.startsWith('upgrade-')){api.riderReward(+act[8],'upgrade',act.slice(10));menu(mode);card.querySelector('h2').textContent='P'+act[8]+' upgraded!'}
 }
 ui.onchange=e=>{if(e.target.dataset.id){choices[e.target.dataset.id-1]=+e.target.value;menu("ready");start()}};
 ui.onclick=e=>{e.stopPropagation();action(e.target.closest('button')?.dataset.act)};
 ui.oncancel=e=>{e.preventDefault();mode==='fly'?menu('pause'):close()};
 for(const type of ['keydown','keyup'])on(window,type,e=>{
  e.stopImmediatePropagation();if(mode!=='fly')return;e.preventDefault();
  if(type==='keyup')held.delete(e.code);
  else if(e.code==='Escape'||e.code==='KeyP')menu('pause');
  else if(free&&downKeys.includes(e.code)&&!e.repeat){
   const r=riders[downKeys.indexOf(e.code)];if(r)r.wantDive=true
  }else if(powerKeys.includes(e.code)){
   const r=riders[powerKeys.indexOf(e.code)];if(r&&!e.repeat)usePower(r)
  }else held.add(e.code)
 });
 on(window,'blur',e=>{if(e.target===window)clear()});
 on(document,'visibilitychange',()=>{if(document.hidden&&mode==='fly')menu('pause')});
 // Native controller indices can be sparse and can change on reconnect.
 // Map by the chosen player, independently of the order of the race views.
 let prev=[];
 function controllerSetup(player=seats()[0],notice=''){
  if(mode==='fly')menu('pause');
  clear();prev=[];
  window.FishmanGamepad?.open({player,notice,onDone(){
   prev=[];clear();last=performance.now();
   if(!closed)card.querySelector('[data-act=fly]')?.focus({preventScroll:true})
  }})
 }
 function loop(now){
  const input=window.FishmanGamepad;
  if(input?.isOpen()||document.getElementById?.('touchPrefs')?.open){
   prev=[];last=now;frame=requestAnimationFrame(loop);return
  }
  const all=input?.playSeats()||[],ids=seats(),pads=ids.map(id=>all[id-1]||null);
  const old=prev;
  prev=pads.map(p=>p&&({index:p.index,id:p.id,down:p.buttons.map(b=>b.pressed)}));
  const lost=pads.findIndex((p,n)=>old[n]&&(!p||old[n].index!==p.index||old[n].id!==p.id));
  if(mode==='fly'&&lost>=0){
   controllerSetup(ids[lost],'P'+ids[lost]+' lost a controller. Your run is paused. Reconnect or choose another controller.')
  }else{
   const first=pads.findIndex(Boolean);
   for(const [n,pad] of pads.entries()){
    if(!pad||!old[n]||pad.index!==old[n].index||pad.id!==old[n].id)continue;
    const tap=k=>pad.buttons[k]?.pressed&&!old[n].down[k];
    if(tap(8)){controllerSetup(ids[n]);break}
    if(mode==='fly'){
     if(tap(9)||tap(1)){menu('pause');break}
    }else if(n===first){
     if(tap(1)){if(mode==='pause')menu('fly');else close();break}
     if(tap(9)&&mode==='pause'){menu('fly');break}
     if(![0,12,13,14,15].some(tap))continue;
     const buttons=Array.from(card.querySelectorAll('button:not(:disabled)')),i=buttons.indexOf(document.activeElement);
     if(tap(0))buttons[i]?.click();
     else if(tap(12)||tap(14))buttons[(i+buttons.length-1)%buttons.length]?.focus();
     else if(tap(13)||tap(15))buttons[(i+1)%buttons.length]?.focus();
     break
    }
   }
  }
  if(closed)return;
  const dt=clamp((now-last)/1000,0,.24);last=now;
  if(mode==='fly'){
   tuneResolution(dt);
   for(let left=dt;left>0&&mode==='fly';left-=.016)step(Math.min(.016,left),pads);
   render()
  }
  frame=requestAnimationFrame(loop)
 }
 menu('ready');start();
 // Fit the actual drawing area, including mobile toolbar and fullscreen changes.
 const fitViews=()=>{if(!closed){resize();render()}};
 if(window.ResizeObserver){
  const watcher=new ResizeObserver(fitViews);watcher.observe(views);
  events.signal.addEventListener('abort',()=>watcher.disconnect(),{once:true})
 }else on(window,'resize',fitViews);
 frame=requestAnimationFrame(loop);return {close}
};
