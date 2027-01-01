/* Rider World • local split-screen expedition */
window.launchRider=function({slot,tech,builds,race={},machines,Raster,api,exit}){
 const T=window.THREE,{sin,cos,hypot,atan2,PI}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const ui=document.createElement('dialog');ui.id='rider';ui.setAttribute('aria-label','Rider World');
 ui.innerHTML='<main class="rwViews"></main><nav><button data-act="exit">‹ Workshop</button><b>RIDER WORLD</b><button data-act="pause">Pause</button></nav><section class="rwCard"></section>';
 document.body.append(ui);ui.showModal();
 const views=ui.querySelector('main'),card=ui.querySelector('section'),world=new T.Scene();
 world.fog=new T.Fog(0xade9ff,110,650);
 const env={shore:{value:{image:{data:new Uint8Array(1280*1280)}}},t:{value:0},climate:{value:new T.Vector3()},tint:{value:new T.Vector4(0,0,0,0)},festival:{value:0},aurora:{value:.65}};
 world.add(new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({uniforms:env})));
 env.realm={value:-1};
 const lands=['Mountain Range','Undersea Journey','Sky Circuit','Lava Run','Frost Fjord','Neon City','Wild Canopy'],land=race.land||0,sea=land===1,sky=land>=2;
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
  if(!shapes.has(kind))shapes.set(kind,kind==='ring'?new T.TorusGeometry(1,.052,6,56):kind==='cone'?new T.CylinderGeometry(.02,1,1,9):kind==='rock'?new T.IcosahedronGeometry(1,0):kind==='post'?new T.CylinderGeometry(1,1,1,12):new T.BoxGeometry());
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
 if(land)for(let i=0;i<45;i++){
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
   for(let j=0;j<10;j++){
    const d=s+(gatesAt[i+1]-s)*j/10,rail=group(d),spot=pose(d);
    rail.position.copy(spot.p);rail.rotation.y=-spot.a;
    for(const side of [-1,1])obj(rail,'box',j%2?0x45fff2:c,side*34,-4,0,.54,.42,13,true)
   }
  }
 }
 // Freeze stationary geometry once across all viewports.
 for(const g of [surface,...scenery.map(o=>o.g)]){
  g.updateMatrixWorld(true);g.updateMatrixWorld=()=>{}
 }
  const gates=points.slice(1).map(([x,y,z],i)=>{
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
 const foes=[],shots=[];
 for(let i=1;i<=45;i++){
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
 const pickups=gatesAt.slice(1).map((s,i)=>{const g=new T.Group();world.add(g);s-=53;
  const lane=[-18,18,0,12,-12][i%5];
  g.position.copy(pose(s,lane).p);obj(g,'rock',0xffdf31,0,0,0,1.15,1.7,1.15,true);
  obj(g,'ring',0xfffcab,0,0,0,1.85,1.85,2,true);return {g,s,lane}
 });
 const powers=['Rocket','Crystal','Infinity','Shield','Blitz','Magnet'];
 const boxes=[];
 for(let i=0;i<45;i++){
  const s=gatesAt[i]+(gatesAt[i+1]-gatesAt[i])*.43;
  for(const lane of [-24,-12,0,12,24]){
   const g=new T.Group(),spot=pose(s,lane);world.add(g);g.position.copy(spot.p);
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
 function scatter(){
  const fractions=gatesAt.map(()=>.22+.51*Math.random());
  boxes.forEach((b,k)=>{
   b.s=gatesAt[b.i]+(gatesAt[b.i+1]-gatesAt[b.i])*fractions[b.i];
   b.lane=(k%5-2)*12+Math.random()*9-4.5;
   const spot=pose(b.s,b.lane);b.g.position.copy(spot.p);b.a=spot.a
  })
 }
 function usePower(r){
  if(!r.power||r.done||r.recover>0)return;
  const power=r.power;r.power=null;r.message=power+'!';r.until=time+1;
  if(power==='Rocket'){r.warp=time+5;r.boost=100}
  if(power==='Crystal'){
   const lead=standings()[0];
   if(lead===r){r.power=power;r.message='Already in first!';return}
   r.s=Math.min(end-.5,lead.s);r.idx=gatesAt.findIndex(s=>s>r.s)-1;
   r.lane=lead.lane+(lead.lane>0?-6:6);r.lift=lead.lift;r.hit=0;r.shield=Math.max(r.shield,time+1.5);
   for(let j=shots.length-1;j>=0;j--)if(shots[j].r===r)removeShot(j);
   r.flash=time+.45
  }
  if(power==='Infinity'){
   const rivals=standings().filter(q=>q!==r&&!q.done);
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
 const hints=['WASD · Space · F · G','Arrows · R Shift · Enter · /','IJKL · U · O · H','Num 8456 · 0 · Enter · 9'];
 const powerKeys=['KeyG','Slash','KeyH','Numpad9'];
 const fmt=n=>Math.floor(n/60)+':'+(n%60).toFixed(1).padStart(4,'0');
 let field=[],count=clamp(race.count||1,1,4),riders=[],quality=race.quality??1,difficulty=race.difficulty??1,lights=3,mode='ready',time=0,last=0,frame,closed=false;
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
 function preview(id){
  const grid=selected(id);
  if(!grid)return '<strong>Finish this kart first</strong>';
  const cells=Array.from({length:25},(_,j)=>{
   const part=grid[j+25]||grid[j];
   return '<i style="background:'+(j===12?'white':part?'#'+colors[tech.kind(part)%6].toString(16).padStart(6,'0'):'#285379')+'"></i>'
  });
  return '<span class="rwGrid" aria-hidden="true">'+cells.join('')+'</span>'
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
  pane.innerHTML='<canvas></canvas><header></header><aside></aside><button class="rwPower" data-key="6" aria-label="Use ability">? Box</button><footer>'+['◀','▶','↑','↓','Boost','Fire'].map((v,i)=>'<button data-key="'+i+'">'+v+'</button>').join('')+'</footer>';
  const canvas=pane.querySelector('canvas'),renderer=new Raster(canvas),camera=new T.PerspectiveCamera(62,1,.15,820);
  renderer.rider=true;renderer.quality=1;renderer.setPixelRatio(1);
  for(const b of pane.querySelectorAll('button')){
   b.onpointerdown=e=>{e.preventDefault();if(b.dataset.key==='6'){if(mode==='fly')usePower(riders[n]);return}b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,n*10+Number(b.dataset.key));b.classList.add('pressed')};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{pointers.delete(e.pointerId);b.classList.remove('pressed')}
  }
  const pace=34+Math.min(11,stats.fans*2+stats.rockets*3+stats.wings+stats.jets);
  return {id,n,powerButton:pane.querySelector('.rwPower'),body,ship,jets,stats,pane,canvas,camera,renderer,pace,hud:pane.querySelector('header'),guide:pane.querySelector('aside'),s:0,idx:0,lane:(n-(count-1)/2)*4,lift:0,bank:0,hp:6,boost:100,cool:0,hit:0,elapsed:0,score:0,done:false}
 }
 function removeShot(i){world.remove(shots[i].g);shots.splice(i,1)}
 function start(){
  scatter();
  field.forEach(r=>{for(const g of r.guards)world.remove(g);world.remove(r.body);if(r.ship)machines.dispose(r.ship)});
  while(shots.length)removeShot(0);
  views.innerHTML='';views.dataset.count=count;
  if(seats().some(id=>!selected(id))){riders=[];field=[];return}
  riders=seats().map(createPilot);time=0;lights=3;
  field=[...riders,...Array.from({length:8-count},(_,i)=>cpu(i))];
  field.forEach((r,i)=>{
   r.name=r.name||'P'+r.id;r.lane=(i%4-1.5)*4.65;r.s=i<4?0:8;
   r.slow=r.infinity=r.flash=0;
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
  foes.forEach(f=>{f.g.position.copy(pose(f.s).p);f.hp=f.max=f.boss?12+count*3:3+count;f.cool=.55;f.flash=0});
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
  if(lights>0){lights=Math.max(0,lights-dt);return}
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
    if(r.drift>.32){r.burst=time+(r.id===3?1.32:.94);say('Drift boost!')}
    r.drift=0
   }
   const behind=field.some(q=>!q.done&&q.s-r.s>4&&q.s-r.s<27&&Math.abs(q.lane-r.lane)<2.3);
   r.draft=behind?r.draft+dt:0;
   if(r.draft>(r.cpu?2.1:.8)){r.burst=time+.8;r.draft=0;say('Slipstream!')}
   r.turbo=want&&r.boost>0;r.boost=clamp(r.boost+(r.turbo?-30:want?0:r.id===1?10:6)*dt,0,100);
   r.elapsed+=dt;if(r.recover>0){r.recover-=dt;continue}r.cool-=dt;r.hit-=dt;
   r.bank+=(-steer*.32-r.bank)*dt*7;
   r.lane=clamp(r.lane+steer*dt*(r.id===2?36:32),-30,30);
   r.lift=road(r.s)?r.lift*(1-dt*8):clamp(r.lift+lift*dt*12,land?-7:r.idx<5||r.idx>=40? -2.5:-4.5,land?7:4.5);
   const f=foes.find(f=>f.hp>0&&f.s>=r.s&&f.s-r.s<102);
   if(((r.blitz>time&&f)||(r.cpu&&f&&f.s-r.s<65)||down(5)||pad?.buttons[2]?.pressed||pad?.buttons[7]?.pressed)&&r.cool<=0){fire(r,f);r.cool=r.blitz>time?.07:r.cpu?.32:.145}
   const speed=r.pace+(r.warp>time?56:0)+(road(r.s)?8+Math.min(6,r.stats.wheels):Math.min(5,r.stats.jets+r.stats.floats))+(r.turbo?22:0)+(r.burst>time?18:0)+(r.id===4&&(sea||!land&&r.idx>=5&&r.idx<40&&!road(r.s))?5:0);
   const prev=r.s;
   r.s=Math.min(end,r.s+dt*(r.cpu&&time<1?speed-8:speed)*(r.hit>0?.52:1)*(r.slow>time&&r.shield<=time?.55:1),f?.boss?f.s-27:end);
   r.target=f;
   if(!r.power&&r.lastBox!==r.idx){
    const box=boxes.find(b=>b.i===r.idx&&prev<b.s&&r.s>=b.s&&hypot(r.lane-b.lane,r.lift)<(r.magnet>time?24:4.7));
    if(box){
     r.lastBox=r.idx;r.power=powers[Math.floor(Math.random()*powers.length)];
     r.useAt=time+.6;r.message=r.power+' ready!';r.until=time+1.3;r.score+=75
    }
   }
   if(prev<gem.s&&r.s>=gem.s&&hypot(r.lane-gem.lane,r.lift)<(r.magnet>time?26:2.9)){
    r.hp=Math.min(6,r.hp+1);r.boost=100;r.score+=50;r.gem=time+.8;
    if(r.until<=time)say('Boost refilled!')
   }
   if(r.s>=gatesAt[r.idx+1]){
    r.idx++;r.boost=Math.min(100,r.boost+15);
    if(r.idx===45){r.place=1+field.filter(q=>q.done).length;r.done=true;if(!r.cpu)api.riderReward(r.id,'finish',r.elapsed,land)}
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
    if(!r.hp){r.hp=6;r.recover=3;r.s=gatesAt[r.idx];r.lane=r.lift=0;r.repair=time+3}
   }else if(!enemy&&f){
    f.hp--;f.flash=.08;r.score+=10;
    if(!f.hp){r.score+=f.boss?500:100;f.burst=time+.48}
   }
   removeShot(i)
  }
  if(riders.every(r=>r.done))menu('finish')
 }
 function resize(){
  for(const {pane,renderer,camera} of riders){
   const w=pane.clientWidth||320,h=pane.clientHeight||180;
   camera.aspect=w/h;camera.fov=w<h?74:61;camera.updateProjectionMatrix();
   const k=Math.min(window.devicePixelRatio||1,Math.sqrt([720000,1536000,2073600][quality]/(w*h*count)));renderer.setSize(Math.round(w*k),Math.round(h*k))
  }
 }
 function render(){
  env.t.value=time;
  env.tint.value.set(land===3?.85:0,land===4?1:0,land===6?.45:0,land===5?1:0);
  for(const r of field){
   const {p,a,v}=pose(r.s,r.lane,r.lift);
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
   for(const o of scenery)o.g.visible=(!o.sub||deep)&&o.s-s<260&&o.s-s> -42;
   for(const q of field)q.body.visible=q===r||(!q.done&&Math.abs(q.s-s)<200&&q.body.position.distanceTo(p)>3.5&&q.s>=s-1);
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
    b.g.visible=b.i!==r.lastBox&&b.s>=s&&b.s-s<150;
    if(b.g.visible){b.g.rotation.y=-b.a+.32*sin(time*3);b.g.rotation.z=.13*cos(time*4)}
   }
   for(const gem of pickups){gem.g.visible=gem.s>=s&&gem.s-s<140;gem.g.rotation.y=time*2}
   surface.visible=!deep&&!sky;env.realm.value=deep?1:-1;env.climate.value.x=clamp(p.y/205,0,1);
   world.fog.color.setHex(deep?0x068cb4:0xade9ff);
   renderer.render(world,camera);
   const ctx=renderer.ctx,w=r.canvas.width,h=r.canvas.height;
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
   if(r.flash>time){ctx.fillStyle='rgba(129,248,255,'+(r.flash-time)+')';ctx.fillRect(0,0,w,h)}
   if(r.warp>time){
    ctx.strokeStyle='#ffed87';ctx.lineWidth=2;ctx.beginPath();
    for(let i=0;i<32;i++){
     const a=i*PI/16,d=.34+(time*1.9+i*.157)% .33;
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
   ctx.restore();
   const foe=r.target?.hp>0?r.target:null;
   const active=[['Rocket',r.warp],['Infinity',r.infinity],['Slowed',r.shield>time?0:r.slow],['Blitz',r.blitz],['Magnet',r.magnet],['Shield',r.shield]].find(v=>v[1]>time);
   r.powerButton.classList.toggle('loaded',!!r.power);
   r.powerButton.textContent=r.power?'▶ '+r.power:active?active[0]+' '+Math.ceil(active[1]-time):'? Box';
   r.hud.textContent='P'+r.id+'  •  '+rank(r)+'/8  '+(r.pane.clientWidth<325?'':regions[Math.min(8,Math.floor(idx/5))])+'  '+idx+'/45  ♥'+r.hp+'  ⚡'+Math.round(r.boost);
   r.pane.classList.toggle('hit',r.hit>.25);
   r.guide.textContent=lights?Math.ceil(lights)+'  •  READY':time<.75?'GO!':r.done?'Finished  '+fmt(r.elapsed)+'  +1 upgrade':r.repair>time?'Repaired  +3s':r.until>time?r.message:r.drift>.32?'Release for boost!':foe?(foe.boss?'GUARDIAN':'DRONE')+'  '+foe.hp+'/'+foe.max+'  •  FIRE':r.gem>time?'Power restored!':fmt(r.elapsed)+'  •  '+(r.shield>time?'SHIELD':r.score+' pts');
  }
 }
 function clear(){held.clear();pointers.clear();ui.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
 function button(act,title){return '<button data-act="'+act+'">'+title+'</button>'}
 function menu(next){
  mode=next;clear();card.hidden=mode==='fly';ui.classList.toggle('flying',card.hidden);
  if(card.hidden){resize();render();last=performance.now();return}
  const ready=mode==='ready',pause=mode==='pause';
  card.innerHTML='<small>'+lands[land].toUpperCase()+' · '+ (end/1000).toFixed(1)+' KM  /  45 RINGS  /  9 GUARDIANS</small><h2>'+(ready?'Rider World':pause?'Race paused':'Circuit complete!')+'</h2>'+
   (ready?'<div class="rwLands">'+lands.map((name,i)=>button('land-'+i,name)).join('')+'</div><p>'+['Race over neon roads and dive into coral reefs.','Stay submerged through all nine ocean zones.','Fly through a figure eight above the clouds.','Climb past erupting volcanoes.','Carve a line between ice spires.','Thread the lights of a midnight skyline.','Dive through a twisting jungle valley.'][land]+'</p>':'')+
   (ready?'<div>'+[1,2,3,4].map(n=>button('number-'+n,n+'P')).join('')+'</div><p>'+(8-count)+' CPU rivals · Drive through ? boxes and tap your ability to use it. Hold Fire to beat guardians.</p>':'')+
   seats().map((id,n)=>{
    const a=api.riderReward(id,null,null,land),r=riders[n];
    const select='<select aria-label="P'+id+' vehicle" data-id="'+id+'">'+['P'+id+' kart',...tech.templates.map(t=>t[0])].map((v,i)=>'<option value="'+(i-1)+'" '+(choices[id-1]===i-1?'selected':'')+'>'+v+'</option>').join('')+'</select>';
    return '<div class="rwRow">'+(ready?preview(id):'')+'<b>P'+id+' · '+frames[id-1]+'</b> '+(ready?select+button('edit-'+id,'Edit P'+id+' kart')+'<br>'+perks[id-1]+' · '+hints[n]:(r.done?'#'+rank(r)+' · '+fmt(r.elapsed):r.idx+'/45')+' · '+r.score+' pts')+(a.best?' · Best '+fmt(a.best):'')+'</div>'+
     (a.credits?'<div class="rwShop">P'+id+' · '+a.credits+' upgrade credit(s) '+a.weapons.filter(w=>w.rank<5).map(w=>button('upgrade-'+id+'-'+w.key,w.name+' → Lv '+(w.rank+1))).join('')+'</div>':'')
   }).join('')+
   (ready?button('cpu','CPU · '+['Easy','Normal','Expert'][difficulty])+button('quality','Detail · '+['Eco','HD','Full HD'][quality]):'<p>'+standings().map((q,i)=>(i+1)+' '+q.name).join(' · ')+'</p>')+
   (ready?'<p>Move · Boost · Fire · Ability &nbsp; / &nbsp; Stick · A · X · Y<br>Rocket · 5s super speed / Crystal · jump beside first / Infinity · 3 slowing guardians<br>Shield · block hits / Blitz · rapid fire / Magnet · attract pickups</p>':'')+
   button('fly',pause?'Resume':ready?'Launch':'Race again')+button(ready?'exit':'lobby',ready?'Workshop':'Riders & lands');
  if(ready)card.querySelector('[data-act=number-'+count+']').classList.add('selected');
  if(ready)card.querySelector('[data-act=land-'+land+']').setAttribute('aria-pressed','true');
  const launch=card.querySelector('[data-act=fly]');
  launch.disabled=ready&&seats().some(id=>!selected(id));
  if(!launch.disabled)launch.focus({preventScroll:true})
 }
 function close(edit,reselect=false){
  if(closed)return;closed=true;cancelAnimationFrame(frame);clear();events.abort();
  riders.forEach(r=>machines.dispose(r.ship));shapes.forEach(a=>a.dispose());paint.forEach(a=>a.dispose());ui.close();ui.remove();Object.assign(race,{choices,count,quality,difficulty});exit(edit,reselect)
 }
 function action(act){
  if(!act)return;
  if(act==='exit')return close();
  if(act.startsWith('land-')&&mode==='ready'){
   const next=+act.slice(-1);if(next===land)return;
   race.land=next;return close(null,true)
  }
  if(act.startsWith('edit-')&&mode==='ready'){
   const id=Number(act.slice(-1));choices[id-1]=-1;return close(id)
  }
  if(act==='quality'||act==='cpu'){if(act==='quality')quality=(quality+1)%3;else difficulty=(difficulty+1)%3;menu('ready');start();return}
  if(act==='pause')return menu('pause');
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
  else if(powerKeys.includes(e.code)){
   const r=riders[powerKeys.indexOf(e.code)];if(r&&!e.repeat)usePower(r)
  }else held.add(e.code)
 });
 on(window,'blur',e=>{if(e.target===window)clear()});
 on(document,'visibilitychange',()=>{if(document.hidden&&mode==='fly')menu('pause')});
 let prev=[];
 function loop(now){
  const pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean);
  pads.forEach((pad,n)=>{
   const tap=k=>pad.buttons[k]?.pressed&&!prev[n]?.[k];
   if(prev[n]){
    if(mode==='fly'){if(tap(9)||tap(1))menu('pause')}
    else if(!n){
     const buttons=Array.from(card.querySelectorAll('button')),i=buttons.indexOf(document.activeElement);
     if(tap(1))close();
     else if(tap(0))buttons[i]?.click();
     else if(tap(12)||tap(14))buttons[(i+buttons.length-1)%buttons.length]?.focus();
     else if(tap(13)||tap(15))buttons[(i+1)%buttons.length]?.focus()
    }
   }
   prev[n]=pad.buttons.map(b=>b.pressed)
  });
  if(closed)return;
  const dt=clamp((now-last)/1000,0,.15);last=now;
  if(mode==='fly'){
   for(let left=dt;left>0&&mode==='fly';left-=.016)step(Math.min(.016,left),pads);
   render()
  }
  frame=requestAnimationFrame(loop)
 }
 menu('ready');start();on(window,'resize',()=>{resize();render()});
 frame=requestAnimationFrame(loop);return {close}
};
