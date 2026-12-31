// Perspective renderer for the raised exploration decks and the lagoon.
// Right-handed world coordinates: x runs east, y runs south, h is altitude.
// Canvas projects solid faces in software, including on devices without WebGL.
(()=>{
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),tau=Math.PI*2;
const palette=[
 ['Prism Laboratory','#42f4ff','#0d477d','#306fa0','#afe5ff'],
 ['Canopy Conservatory','#8eff88','#104449','#267365','#befbce'],
 ['Pearl Nursery','#ff94bf','#124673','#277999','#c4f4ff'],
 ['Solar Terminal','#ffd37d','#593362','#9e5284','#ffcbbe'],
 ['Sky Station','#ffdf8d','#1b2858','#6054a1','#bfbfff'],
 ['Fusion Plant','#ffa35b','#473050','#955044','#ffc892'],
 ['Astral Library','#5fffff','#193475','#376495','#c0e8ff'],
 ['Vortex Engine','#e78aff','#29235b','#584499','#cdbbff'],
 ['Emerald Citadel','#74ffcb','#033c57','#197978','#b6fffa']
];
let angle=0,desired=0,prev=null,view=null;
const active=g=>g&&!g.challenge&&!g.arena&&!g.dungeon&&(g.sea||g.wave===1&&!Number.isInteger(g.pictureBossApproach));
function rotate(){desired+=Math.PI/2;}
function direction(x,y){return {x:Math.cos(angle)*x+Math.sin(angle)*y,y:-Math.sin(angle)*x+Math.cos(angle)*y};}
function bounds(x){
 const d=Math.abs((x%1500)-750);
 return d<=555?[-360,1080]:[125,580];
}
function ground(x,y){
 const side=clamp((Math.abs(y-350)-215)/340,0,1);
 return 142*side;
}
function constrain(p){
 p.x=clamp(p.x,75,5925);
 const [l,h]=bounds(p.x);p.y=clamp(p.y,l,h);
 p.deckHeight=ground(p.x,p.y);
}
function walk(p,dx,dy,dt,speed){
 const a=p.x,b=p.y,v=clamp(speed*(p.hero==='fish'?2.65:2.28),425,950)/Math.max(1,Math.hypot(dx,dy));
 const x=clamp(a+dx*dt*v,75,5925),[lo,hi]=bounds(x);
 if(b>=lo&&b<=hi)p.x=x;
 p.y+=dy*v*dt;constrain(p);
 p.moveIntensity=Math.min(1,Math.hypot(dx,dy));p.motionVX=(p.x-a)/dt;p.motionVY=(p.y-b)/dt;p.motionHero=p.hero;
 p.motionTrail||=[];p.motionCharge=clamp((p.motionCharge||0)+dt*.6,0,1);
}
// Projection and inverse use the same pitch, yaw, focal length and floor profile.
function camera(ps,sea,yaw){
 const C=Math.cos(yaw),S=Math.sin(yaw),pitch=.885,si=Math.sin(pitch),co=Math.cos(pitch);
 const u=ps.map(p=>p.x*C-p.y*S),v=ps.map(p=>p.x*S+p.y*C);
 const centre=L=>(Math.min(...L)+Math.max(...L))/2,span=L=>Math.max(...L)-Math.min(...L);
 const cx=centre(u),cy=centre(v),cz=sea?0:centre(ps.map(p=>ground(p.x,p.y)));
 const D=Math.max(sea?1230:1070,span(u)*1.25+span(v)*.36+180,span(v)*2.12+380);
 function project(x,y,h=0){
  const i=x*C-y*S-cx,j=x*S+y*C-cy,k=h-cz,d=D-j*co-k*si,z=880/Math.max(64,d);
  return {x:500+i*z,y:336+(j*si-k*co)*z,z,d};
 }
 function aim(x,y){
  let h=0,a,b;
  for(let n=0;n<12;n++){
   const k=h-cz,ry=(y-336)/880,j=(ry*(D-k*si)+k*co)/Math.max(.15,si+ry*co);
   const i=(x-500)*(D-j*co-k*si)/880;
   a=(i+cx)*C+(j+cy)*S;b=-(i+cx)*S+(j+cy)*C;
   if(sea)break;h=ground(a,b);
  }
  return {x:a,y:b};
 }
 return {project,aim,D};
}
function render(c,s,b,t,dt){
 const g=s.g,w=g.sea,ps=s.players,sea=!!w;
 if(prev!==g){angle=desired=0;prev=g;}
 angle+=(desired-angle)*(1-Math.exp(-11*dt));
 if(Math.abs(desired-angle)<.001)angle=desired;
 view=camera(ps,sea,angle);
 const P=view.project,H=sea?()=>0:ground;
 const theme=sea?(w.home?0:Math.max(0,w.index)%9):s.level;
 const [name,neon,deep,mid,pale]=palette[theme]||palette[0],gold='#ffd083',ink='#051732';
 c.save();c.lineJoin='round';c.lineCap='round';
 function grad(y,Y,a,z){const f=c.createLinearGradient(0,y,0,Y);f.addColorStop(0,a);f.addColorStop(1,z);return f;}
 c.fillStyle=grad(0,620,sea?'#123e81':deep,sea?'#14c5ca':ink);c.fillRect(0,0,1000,620);
 const visible=(p,r=100)=>p.d>62&&p.x>-r&&p.x<1000+r&&p.y>-r&&p.y<620+r;
 function poly(ps,fill,edge,width=1){
  if(ps.every(p=>p.d<65)||ps.every(p=>p.x<-4)||ps.every(p=>p.x>1004)||ps.every(p=>p.y<-4)||ps.every(p=>p.y>624))return;
  c.beginPath();for(const p of ps)c.lineTo(p.x,p.y);c.closePath();
  if(fill){c.fillStyle=fill;c.fill();}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
 }
 function line(a,b,col,n=1){if(a.d<64||b.d<64)return;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=n;c.strokeStyle=col;c.stroke();}
 function label(str,x,y,sz=13,col='#fff'){c.font='bold '+sz+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#041633';c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y);}
 const jobs=[];
 function job(p,fn,r=290){if(visible(p,r))jobs.push([p.d,fn]);}
 function circle(x,y,h,r,fill,border,n=2,N=24){
  const arr=[];for(let i=0;i<N;i++){const a=i*tau/N;arr.push(P(x+r*Math.cos(a),y+r*Math.sin(a),h));}poly(arr,fill,border,n);
 }
 function tube(x,y,h,r,ht,color,cap,rt=r,N=10){
  const A=[],B=[];
  for(let i=0;i<N;i++){
   const u=Math.cos(tau*i/N),v=Math.sin(tau*i/N);
   A.push(P(x+r*u,y+r*v,h));B.push(P(x+rt*u,y+rt*v,h+ht));
  }
  for(let i=0;i<N;i++){
   const j=(i+1)%N,a=A[i],b=A[j],d=B[i];
   if((b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x)<0)continue;
   const face=[a,b,B[j],d];poly(face,color,color,.65);
   poly(face,i%3===0?'#ffffff30':i%3===1?'#071b4140':'#ffffff09');
  }
  poly(B,cap);
 }
 function gleam(p,r,color){
  if(!visible(p,r))return;const f=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);f.addColorStop(0,color+'c0');f.addColorStop(1,color+'00');c.fillStyle=f;c.fillRect(p.x-r,p.y-r,r*2,r*2);
 }
 function spire(x,y,h,height,col,style=0){
  const r=style?46:27;
  tube(x,y,h,r*1.35,19,ink,gold,r*1.18);
  tube(x,y,h+19,r,height*.67,mid,pale,r*.78);
  for(let m=1;m<=3;m++)circle(x,y,h+19+height*m*.15,r*(1.02-.04*m),null,col,2,12);
  const a=h+19+height*.67;
  tube(x,y,a,r*.87,9,gold,pale);
  tube(x,y,a+9,r*.73,height*.27,col,'#ffffff',style===1?2:r*.37,8);
  const tip=P(x,y,a+9+height*.27);gleam(tip,23,col);
  if(style===2){
   for(let j=0;j<5;j++){
    const u=j/5,v=(j+1)/5;
    tube(x,y,a+8+u*r,r*Math.sqrt(1-u*u),r/5,'#52cef8aa',col+'50',Math.max(1,r*Math.sqrt(1-v*v)),12);
   }
   circle(x,y,a+24,r*1.52,null,gold,2);circle(x,y,a+34,r*1.28,null,col,1);}
 }
 function arch(x,y,h,r,col){
  const co=1,si=0;
  for(const sign of [-1,1])tube(x+co*r*sign,y-si*r*sign,h,14,r*.59,deep,gold,10,8);
  for(const [width,color] of [[15,ink],[10,gold],[5,col]]){
   let last=null;
   for(let i=0;i<=24;i++){const u=Math.PI*i/24,d=r*Math.cos(u),p=P(x+co*d,y-si*d,h+r*(.59+Math.sin(u)));if(last)line(last,p,color,Math.max(1,width*p.z));last=p;}
  }
 }
 function mural(x,y,h,width,height,cell){
  const sheet=window.FishmanPicturePaths.images[2];if(!sheet?.width)return;
  const sw=sheet.width/2,sh=sheet.height/4;
  for(let n=0;n<8;n++){
   const l=x+n*width/8,r=x+(n+1)*width/8;
   const a=P(l,y,h+height),d=P(r,y,h+height),e=P(r,y,h),f=P(l,y,h);
   if(Math.min(a.d,d.d,e.d,f.d)<120||Math.abs(a.x-d.x)<.75)continue;
   c.save();c.beginPath();for(const p of [a,d,e,f])c.lineTo(p.x,p.y);c.closePath();c.clip();
   c.transform(d.x-a.x,d.y-a.y,f.x-a.x,f.y-a.y,a.x,a.y);
   c.drawImage(sheet,cell%2*sw+sw*n/8,Math.floor(cell/2)*sh,sw/8,sh,0,0,1.02,1.01);c.restore();
  }
 }
 function panel(x,y,X,Y,col){
  const corners=[[x,y],[X,y],[X,Y],[x,Y]].map(([u,v])=>P(u,v,H(u,v)));
  poly(corners,col,'#86eeff55',1);
 }
 function stripe(x,y,X,Y,width,color){const L=Math.hypot(X-x,Y-y),u=(y-Y)*width/L,v=(X-x)*width/L;
  poly([[x+u,y+v],[X+u,Y+v],[X-u,Y-v],[x-u,y-v]].map(([a,b])=>P(a,b,H(a,b)+1)),color);
 }
 // Ripples and reflections are fixed to the lagoon in world space.
 for(let i=0;i<620;i++){
  const x=i*747%6500-100,y=i*173% (sea?w.height+300:2400)-(sea?150:800);
  const a=P(x,y,-65);if(visible(a,20))line(a,P(x+18+i%37,y+3,-65),'rgba(184,255,255,'+(.21+.17*Math.sin(t*2+i))+')',1.8);
 }
 if(sea){
  for(const [i,j] of w.roads){
   const a=w.ports[i],d=w.ports[j];
   for(const [r,col] of [[76,ink],[69,gold],[64,'#134772'],[57,'#78fcff'],[51,'#8db4d4'],[42,'#e0f6ff']])stripe(a.x,a.y,d.x,d.y,r,col);
   for(let l=1;l<10;l++){const u=l/10;circle(a.x+(d.x-a.x)*u,a.y+(d.y-a.y)*u,3,5,'#1dbfdc',null,1,6);}
  }
  if(!w.vault)for(let i=0;i<180;i++){
   const x=i*487%3620,y=i*713%w.height,p=P(x,y,0);
   if(!visible(p,430)||w.ports.some(o=>Math.hypot(x-o.x,y-o.y)<245))continue;
   if(w.roads.some(([j,l])=>{const a=w.ports[j],d=w.ports[l],u=d.x-a.x,v=d.y-a.y,f=clamp(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v),0,1);return Math.hypot(x-a.x-u*f,y-a.y-v*f)<165;}))continue;
   job(p,()=>{
    circle(x,y,-43,86,'#062b6499',neon,1);
    tube(x,y,-42,74,55,deep,pale,65);
    spire(x,y,13,135+i%7*29,i%3?neon:'#ff95ec',1+i%2);
    spire(x+47,y+24,10,68,gold);
   },430);
  }
  for(const o of w.ports){
   const x=o.x,y=o.y,p=P(x,y,0),col=o.done?'#7bffb5':o.color;
   if(!visible(p,320))continue;
   tube(x,y,-46,163,46,deep,'#c7e9f8',169,32);
   for(const [r,fill,edge] of [[164,mid,gold],[154,pale,neon],[137,'#4779a1',gold],[126,deep,pale],[99,ink,col],[65,col+'48',col]])circle(x,y,2,r,fill,edge,2,32);
   for(let n=0;n<24;n++){const a=n*tau/24+t*.10;line(P(x+104*Math.cos(a),y+104*Math.sin(a),4),P(x+120*Math.cos(a),y+120*Math.sin(a),4),n%3?col:gold,2);}
   job(P(x,y-70,0),()=>{
    if(w.home&&o.n===-1){
     for(let i=0;i<5;i++){
      const h=12+26*i;
      for(const sign of [-1,1])circle(x+sign*116,y-56,h,53,null,i%2?neon:gold,1.5);
     }
     for(const sign of [-1,1])spire(x+sign*116,y-56,5,157,neon,2);
     for(let i=0;i<3;i++)circle(x,y,187+i*16+Math.sin(t)*6,116-i*16,null,i===1?gold:neon,2,40);
     const z=225+Math.sin(t*2)*8;tube(x,y,z,1,33,neon,pale,22,6);tube(x,y,z+33,22,38,'#86fbff',pale,1,6);gleam(P(x,y,z+32),51,neon);
    }else{
     arch(x,y-58,0,82,col);
     for(let a=-1;a<=1;a+=2)spire(x+a*118,y-48,2,64,col);
    }
    const sign=P(x,y-55,w.home&&o.n===-1?300:166);
    if(visible(sign,12)&&sign.y>60)label(o.done?'✓ ONLINE':o.name,sign.x,sign.y,14,col);
   });
  }
 }else{
  const edges=[-360,-205,-125,5,135,245,350,455,565,735,905,995,1080];
  for(let i=0;i<4;i++){
   const centre=750+1500*i;
   // Each hall has its own raised north and south galleries, joined by two ramps.
   for(let j=0;j<10;j++){
    const x=centre-555+111*j,X=x+111;
    for(let n=0;n<edges.length-1;n++){
     const y=edges[n],Y=edges[n+1],pt=P((x+X)/2,(y+Y)/2,H(x,y));
     if(!visible(pt,250))continue;
     const ramp=y>=-205&&y<135||y>=565&&y<905;
     panel(x,y,X,Y,ramp?(j%2?mid:deep):((n+j)%2?mid:deep));
     if(ramp){stripe(x+5,y,x+5,Y,1.3,neon);if(j%2===0)line(P(x+40,y+20,H(x,y+20)+2),P(x+70,y+20,H(x,y+20)+2),gold,2);}
    }
   }
   for(const y of [125,275,425])panel(centre-945,y,centre-555,y+150,mid);
   for(const y of [135,565]){stripe(centre-945,y,centre+555,y,4,gold);stripe(centre-945,y+(y===135?9:-9),centre+555,y+(y===135?9:-9),2,neon);}
   if(i===3)panel(centre+555,125,6000,580,mid);
   for(const y of [-360,1080]){
    const h=ground(centre,y);
    stripe(centre-555,y,centre+555,y,6,neon);
    for(let n=-2;n<=2;n++){
     const x=centre+n*245,py=y+(y<0?-42:45);
     job(P(x,py,h),()=>{spire(x,py,h,105+((i+n+2)%3)*45,neon,1+(i%2));},420);
     if(n<2)job(P(x+123,py,h),()=>{
      const a=P(x,py,h),d=P(x,py,h+168),e=P(x+245,py,h+168),f=P(x+245,py,h);
      mural(x,py,h,245,168,(theme+i+n+2)%8);
      poly([a,d,e,f],deep+'44',neon,1.6);
      for(let j=1;j<=4;j++)line(P(x,py,h+28*j),P(x+245,py,h+28*j),pale+'66');
     },400);
    }
   }
   for(const sign of [-1,1]){
    for(const y of [90,610]){const x=centre+sign*579;job(P(x,y,0),()=>spire(x,y,0,95,neon));}
    for(const [y,Y] of [[-360,125],[580,1080]])for(let j=0;j<10;j++){
     const x=centre+sign*555,v=y+(Y-y)*j/10,V=y+(Y-y)*(j+1)/10;
     if(sign*(g.x+Math.sin(angle)*view.D*.63-x)>0)poly([P(x,v,H(x,v)),P(x,V,H(x,V)),P(x,V,-180),P(x,v,-180)],'#133053','#1c5384');
     line(P(x,v,H(x,v)),P(x,V,H(x,V)),gold,2);
    }
   }
   // The central navigation medallion and deck rails remain fixed in world space.
   if(visible(P(centre,350,0),360)){
    for(const r of [163,151,108,97])circle(centre,350,1,r,null,r===151?gold:neon,1.5,36);
    for(let n=0;n<36;n++){
     const a=tau*n/36,co=Math.cos(a),si=Math.sin(a);
     line(P(centre+115*co,350+115*si,2),P(centre+139*co,350+139*si,2),n%3===0?gold:neon+'75',2);
    }
    for(const sign of [-1,1])for(let n=0;n<3;n++){
     const y=350+sign*(243+n*88);
     for(const m of [-1,1])line(P(centre+24*m,y,H(centre,y)+6),P(centre,y+sign*20,H(centre,y+sign*20)+6),gold,3);
    }
    const p=P(centre,350,4);label('0'+(i+1),p.x,p.y+6,23,neon);
   }
   for(const side of [-1,1])for(const y of [-260,965]){
    const x=centre+side*364,h=H(x,y);
    job(P(x,y,h),()=>{
     tube(x,y,h,69,25,ink,gold,61,12);tube(x,y,h+25,52,10,mid,neon);
     for(let j=0;j<3;j++){
      const X=x+(j-1)*32,Y=y+Math.sin(j)*18;
      const ht=41+((theme+i+j)%4)*19;
      tube(X,Y,h+35,17,ht,j===1?gold:neon,pale,11,6);
      tube(X,Y,h+35+ht,11,20,pale,neon,1,6);
     }
     circle(x,y,h+59,63,null,neon);
    });
   }
   const y=-240,h=H(centre,y),saved=g.rescued?.[i],won=g.vaultWins?.[i];
   circle(centre,y,h+2,100,ink,neon,3);circle(centre,y,h+4,79,mid,gold,2);
   job(P(centre,y-55,h),()=>{arch(centre,y-55,h,72,neon);
    if(!saved){const f=h+32+Math.sin(t*4)*6;tube(centre,y,f,22,24,'#ff9948','#ffdc79',17,12);const p=P(centre,y+15,f+15);label('••',p.x,p.y,12);}
    const p=P(centre,y-40,h+138);label(won?'VAULT CLEAR':saved?'B · VAULT':'B · RESCUE',p.x,p.y,14,gold);
   });
   const cy=980;
   circle(centre,cy,143,82,deep,neon,3);
   if(!g.chargedDecks?.[i])job(P(centre,cy,142),()=>{
    const h=177+8*Math.sin(t*2);
    tube(centre,cy,h,1,39,neon,pale,35,6);tube(centre,cy,h+39,35,57,gold,pale,1,6);circle(centre,cy,h+32,66,null,neon);
   });
   if(i>0){const x=i*1500+85;circle(x,350,1,68,ink,gold);job(P(x,350,1),()=>{const p=P(x,350,32);label('CP '+i,p.x,p.y,14,gold);});}
  }
  const exit=s.gate;if(exit){circle(exit.x,exit.y,2,94,deep,neon,2);job(P(exit.x,exit.y,0),()=>{arch(exit.x,exit.y,0,84,gold);const p=P(exit.x,exit.y,166);label(s.gateReady?'B · BOSS GATE':'FINISH THE MISSION',p.x,p.y,13,gold);});}
 }
 const remaining=[];
 for(const [key,kind] of [['items','item'],['weaponPickups','weapon'],['skillCrystals','skill'],['awards','award'],['stars','star']]){
  for(const it of g[key]||[]){
   if(it.got||kind!=='item'&&!s.pickupVisible(it))continue;
   if(kind==='item')remaining.push(it);
   const p=P(it.x,it.y,H(it.x,it.y)+5);
   if(!visible(p,110))continue;
   job(p,()=>{
    circle(it.x,it.y,H(it.x,it.y)+4,kind==='item'?31:18,'#06193585',kind==='item'?gold:neon,1.5,12);
    b.reward(c,it,kind,p,clamp(p.z*(kind==='star'?.92:1.04),.5,1.21));
   });
  }
 }
 for(const h of g.hazards||[])if(!h.defeated){const p=P(h.x,h.y,H(h.x,h.y));job(p,()=>{
   if(!h.practice)return b.enemy(c,h,p,clamp(p.z,.55,1.18));
   c.save();c.translate(p.x,p.y-27);const col=h.flash>0?'#ffe87a':'#48fcff';
   c.fillStyle='#061d42';c.strokeStyle=col;c.lineWidth=3;c.shadowBlur=10;c.shadowColor=col;
   for(const r of [25,16,6]){c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke();}
   c.rotate(t);for(let i=0;i<4;i++){c.rotate(tau/4);c.fillStyle=col;c.fillRect(22,-2,13,4);}
   c.restore();label(h.hits?'HITS  '+h.hits:'A  •  TARGET',p.x,p.y-72,14,col);
  });}
 jobs.sort((a,b)=>b[0]-a[0]);for(const [,draw] of jobs)draw();
 for(const [i,p] of ps.entries()){
  const a=P(p.x,p.y,H(p.x,p.y)),z=clamp(a.z*1.23,.65,1.35);
  circle(p.x,p.y,H(p.x,p.y)+3,44,'#00182266',neon,2,18);
  b.player(c,p,a,z);label('P'+(i+1),a.x,a.y-77*z,13,['#8dfff0','#ffd57c','#efacff','#a0d4ff'][i]);
 }
 for(const p of [...(g.proj||[]),...(g.shots||[])]){
  const a=P(p.x,p.y,H(p.x,p.y)+27),d=P(p.x+p.vx*.01,p.y+p.vy*.01,H(p.x,p.y)+27);
  if(visible(a))window.FishmanWeaponVisuals?.shot?.(c,{...p,x:a.x,y:a.y,r:p.r*a.z,vx:(d.x-a.x)*100,vy:(d.y-a.y)*100},t);
 }
 for(const f of g.weaponFX||[]){const a=P(f.x,f.y,H(f.x,f.y)+24);if(visible(a))window.FishmanWeaponVisuals?.effect?.(c,{...f,x:a.x,y:a.y,points:f.points?.map(p=>P(p.x,p.y,H(p.x,p.y)+24))},t);}
 const dist=o=>Math.hypot(o.x-g.x,o.y-g.y);
 let target=remaining.sort((a,b)=>dist(a)-dist(b))[0]||s.gate,action='',title=name;
 if(w){
  const o=window.Tideport.nearest(g);
  title=w.home?'TIDEPORT  /  FISHMAN BASE':w.vault?'PRISM VAULT':window.FishmanPicturePaths.levels[w.index].name+'  ·  '+w.ports.filter(q=>q.done).length+'/6';
  target=w.home?w.ports[3]:w.ports.find(q=>q.n>0&&!q.done);
  action=w.vault?(target?'Light '+target.name+'  ·  B to leave':'B · Claim 5 stars'):dist(o)<155?(o.n===-1&&w.home?'↑ Chapter 1    ← Workshop    Gauntlet →':o.done?'Station online':o.name==='BREAK LOCK'?'Hold A · Break lock':'B · '+o.name):w.home?'Explore the lagoon  ·  B at a portal':target?.name;
 }else{
  const i=Math.min(3,Math.floor(g.x/1500));title+='  /  '+(i+1)+' of 4';
  const atCentre=Math.abs(g.x%1500-750)<150;
  action=atCentre&&g.y< -95?(g.vaultWins?.[i]?'Vault cleared':g.rescued?.[i]?'B · Enter vault':'B · Rescue Pip'):g.y>860?(g.chargedDecks?.[i]?'Prism used':'Recharge deck · Touch the prism'):s.objective;
 }
 const bar=(y,h)=>{c.fillStyle='#06132bea';c.fillRect(0,y,1000,h);};
 bar(0,39);bar(585,35);
 label(title.toUpperCase(),220,25,15,neon);label('♥ '+g.hp+'      ★ '+(s.stars||0),898,25,15,gold);
 label(action||'Explore',500,608,14);
 if(target){
  const a=P(g.x,g.y,H(g.x,g.y)),p=P(target.x,target.y,H(target.x,target.y));
  const A=Math.atan2(p.y-a.y,p.x-a.x);
  const arrow=['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(A*4/Math.PI))%8];
  label(arrow+'   '+(w?target.name:target===s.gate?'EXIT':target.type.toUpperCase()),603,25,14,gold);
  if(!w&&visible(p,0)&&p.y>105&&p.y<585)label('▼',p.x,p.y-57,16,gold);
 }
 const mw=142,mh=sea?106:57;
 c.fillStyle='#031431ce';c.fillRect(842,52,mw+6,mh+6);
 function dot(p,r,col){const x=845+p.x/(w?3600:6000)*mw,y=55+(w?p.y/w.height:(p.y+360)/1440)*mh;c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();if(w?.home&&p.n>=0)label(p.n+1,x,y+3,10);}
 if(w)for(const o of w.ports)dot(o,5,o.done?'#75ffb5':o.color);
 else{for(const it of remaining)dot(it,2.4,gold);for(let i=0;i<4;i++)if(!g.rescued?.[i])dot({x:750+i*1500,y:-240},3,neon);}
 for(const p of ps)dot(p,4,'white');
 if(s.toast)label(s.toast,500,565,13);
 c.restore();return true;
}
window.Atrium={active,walk,ground,camera,constrain,rotate,direction,render,aim:(x,y)=>view?.aim(x,y)};
})();
