/* Fishman • view-space promenade. Project every slab, lamp, rail, and actor from
   its world coordinates. Only the distant shore uses the chapter illustration. */
(()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),sin=Math.sin,cos=Math.cos,PI=Math.PI;
const frac=x=>x-Math.floor(x),noise=n=>frac(sin(n*43.541+3.36)*45678.231);
const hue=[
 ['#51ffff','#088bb2','#13d3e2','#c9d7ec','#f3e8ec'],['#80ffb2','#06566d','#12b99f','#90bacc','#cee8cb'],
 ['#6fffff','#03609b','#14bed7','#a5d6e7','#f9deea'],['#6afdff','#007baa','#22dcd9','#d5d9ec','#fff1d8'],
 ['#a7faff','#366ac9','#87dffe','#c3ceea','#fff6e3'],['#ffda67','#073f77','#1fc2cc','#93bcd7','#e8f4ff'],
 ['#75faff','#045783','#02c3de','#9dc1df','#d4edf9'],['#d39bff','#1348ae','#31c6e7','#9393d2','#e1e3ff'],
 ['#72ffbc','#05626a','#4addb3','#9ebebb','#dadfc3'],['#edabff','#411984','#9467f2','#67619e','#aea6d4']
];
let view=null;
function camera(s,def){
 const ps=s.players,xs=ps.map(p=>p.x),ys=ps.map(p=>p.y);
 const far=Math.max(...xs),near=Math.min(...xs),spread=far-near;
 const cx=(near+far)/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 const length=s.g.runLength||6000;
 // The course bends towards landmarks traced in the original artwork.
 const nodes=def.nodes;
 const centre=x=>{
  const u=clamp(x/length,0,1)*(nodes.length-1),i=Math.min(nodes.length-2,Math.floor(u)),f=u-i;
  const a=nodes[Math.max(0,i-1)][0],b=nodes[i][0],c=nodes[i+1][0],d=nodes[Math.min(nodes.length-1,i+2)][0];
  return b+.5*f*((c-a)+f*((2*a-5*b+4*c-d)+f*(3*(b-c)+d-a)));
 };
 const bend=x=>(centre(x)-mid)*1.12+52*(sin(x*.0035+def.index)-wave);
 const mid=centre(cx),wave=sin(cx*.0035+def.index);
 const pan=(cy-350)*.64;
 // Widen the shot smoothly to contain all players. World +X is down the road,
 // +Y is the right curb. The same perspective equation is inverted for touch aim.
 const F=720,D=637+spread*.86,sy=411-76*clamp(spread/1500,0,1);
 const S=.30+.105*clamp(spread/1900,0,1),C=Math.sqrt(1-S*S),X=.70,Y=1.18;
 function project(x,y,h=0){
  const z=(x-cx)*X,d=D+z*C-h*S,k=F/Math.max(1,d);
  return {x:500+((y-350)*Y+bend(x)-pan)*k,y:sy-(z*S+h*C)*k,z:k,d}
 }
 function aim(u,v){
  const d=sy-v,z=clamp(d*D/Math.max(1,F*S-d*C),-D*.85,2100);
  const x=cx+z/X;
  return {x,y:350+((u-500)*(D+z*C)/F+pan-bend(x))/Y};
 }
 return {project,aim,near,far,cx,cy,pan,D,S,C,sy,F,length,bend};
}
function move(p,dx,dy,dt,speed,s,bounds){
 const m=Math.hypot(dx,dy),mult=(p.hero==='fish'?2.65:1.95);
 const rate=clamp(speed*mult,340,970)/Math.max(1,m);
 const x=p.x,y=p.y;
 p.x=clamp(x+dx*dt*rate,Math.max(75,bounds?.minX||75),Math.min((s.g.runLength||6000)-75,bounds?.maxX||Infinity));
 p.y=clamp(y+dy*dt*rate*.67,Math.max(170,bounds?.minY||170),Math.min(535,bounds?.maxY||535));
 p.motionVX=(p.x-x)/Math.max(.0001,dt);p.motionVY=(p.y-y)/Math.max(.0001,dt);
 p.motionHero=p.hero;p.moveIntensity=Math.min(1,m);p.motionCharge=clamp((p.motionCharge||0)+(m>.01?.5:-2)*dt,0,1);p.motionTrail||=[];
 if(m>.01){p.lastDx=dx/m;p.lastDy=dy/m}
}
function paint(c,s,b,t,dt,def,art){
 const g=s.g,ps=s.players;
 view=camera(s,def);
 const {project:P,near,far,cx,cy,pan,D,S,C,sy,F,length,bend}=view;
 const [light,deep,aqua,stone,pale]=hue[def.index];
 const distant=sy-F*S/C,waterLine=Math.max(138,distant+28);
 const farEnd=Math.min(length+530,far+2750);
 const jobs=[];
 const grad=(x,y,X,Y,...colors)=>{const a=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a};
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const poly=(ps,f,line,width=.8)=>{
  if(ps.some(p=>p.d<=3))return;
  c.beginPath();for(let i=0;i<ps.length;i++){const p=ps[i];i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)}
  c.closePath();if(f){c.fillStyle=f;c.fill()}if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
 };
 const oval=(x,y,w,h,col,stroke,width=1)=>{
  c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);
  if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 };
 const shine=(x,y,r,col)=>{
  const gl=c.createRadialGradient(x,y,0,x,y,r);gl.addColorStop(0,col+'e0');gl.addColorStop(.38,col+'5a');gl.addColorStop(1,col+'00');fill(x-r,y-r,2*r,2*r,gl);
 };
 function text(str,x,y,size,color='#efffff',align='center',max=900){
  c.font='800 '+size+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';
  c.fillStyle=color;c.strokeStyle='#021933c4';c.lineWidth=Math.min(4,size*.23);if(c.measureText(str).width>max){c.strokeText(str,x,y,max);c.fillText(str,x,y,max)}else{c.strokeText(str,x,y);c.fillText(str,x,y)}
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 fill(0,0,1000,620,grad(0,0,0,620,'#53bffa',deep,aqua));
 // Keep the entire skyline in view. No magnified crop of the road underfoot.
 if(art?.width&&(art.complete??true)){
  const w=art.width/2,h=art.height/def.rows;
  const dx=-38-pan*.20+15*sin(cx*.00095+def.index);
  c.drawImage(art,def.cell%2*w+1,Math.floor(def.cell/2)*h+1,w-2,h-2,dx,0,1076,Math.max(480,waterLine*2.35));
 }
 const tint=grad(0,waterLine-46,0,waterLine+116,deep+'00',deep+'c8',aqua);
 fill(0,waterLine-46,1000,162,tint);
 fill(0,waterLine+115,1000,620-waterLine,grad(0,waterLine+115,0,620,aqua,deep));
 // Reflected sunlight on the ocean. Ripples move past the camera at world speed.
 c.save();c.globalAlpha=.76;
 for(let j=0;j<390;j++){
  const n=frac(noise(j+68)+t*.017+cx*.000084);
  const x=noise(j)*1070-35+sin(t*1.1+j)*6-pan*.1,y=waterLine+14+n*n*430;
  const len=2+n*noise(j+18)*52;
  fill(x,y,len,.38+n*1.8,j%4===0?'#fffbd9b3':j%3===0?deep+'9c':'#d0ffff78');
 }
 c.restore();
 const base=grad(0,210,0,620,pale,stone,pale);
 const gold=grad(0,200,0,600,'#fff6b0','#ffb433','#fffdda','#d3852e','#fff4a8');
 const step=80,first=Math.floor((near-620)/step)*step;
 // A luminous arch at the distant end of the causeway, behind the actual exit.
 const last=Math.ceil(farEnd/step)*step;
 {
  const q=P(farEnd,350),r=q.z*263,u=q.x,v=q.y+2;
  const arch=(radius,col,width,fillColor)=>{
   c.beginPath();c.arc(u,v,radius,PI,2*PI);
   if(fillColor){c.fillStyle=fillColor;c.fill()}
   c.strokeStyle=col;c.lineWidth=width;c.stroke();
  };
  c.save();
  c.globalAlpha=clamp((length-far-400)/1300,0,.92);
  const metal=grad(u-r,v,u+r,v,'#825922','#ffdd83','#fff6bd','#d08c41','#fff6be');
  arch(r,metal,r*.18,grad(u,v-r,u,v,deep+'50',aqua+'9c',pale));
  arch(r*1.04,'#fff9ce',r*.017);arch(r*.96,'#755030',r*.02);
  arch(r*.907,light,r*.05);arch(r*.86,'#fffceb',r*.012);
  for(let i=1;i<=7;i++){
   const a=PI+i*PI/8,x=u+r*cos(a),y=v+r*sin(a),d=r*(i===4?.137:.046);
   oval(x,y,d,d,deep,metal,d*.4);oval(x,y,d*.58,d*.58,light);
  }
  shine(u,v-r,r*.28,light);shine(u,v-r*.22,r*.52,'#efffff');
  c.restore()
 }
 const band=(x,X,u,v,h,col,line=null,lw=.8)=>poly([P(x,u,h),P(x,v,h),P(X,v,h),P(X,u,h)],col,line,lw);
 // Painted slabs remain fixed to the world, with bevels, golden conduits and glass curbs.
 for(let x=last;x>first;x-=step){
  const a=x-step,k=P(x,350).z;
  c.globalAlpha=clamp(1-(x-far-1200)/2350,.36,1);
  if(P(x,350,48).y>670)break;
  const l=P(a,140),r=P(a,560);
  band(a,x+1,140,560,0,base,stone,1.3);
  const ux=grad(l.x,l.y,r.x,r.y,'#19466872','#12387506','#ffffff44','#ffffff24','#0b305383');
  band(a,x,140,560,0,ux,'#26345876',.85*k);
  for(let col=0;col<4;col++){
   const start=152+col*99,end=start+99,v=noise(x+col*17);
   band(a+.7,x-.7,start+.35,end-.35,0,col%2?'#ffffff'+(v>.5?'24':'0a'):(v>.5?'#5c66ba17':'#00abc00c'),'#45577b59',.7*k);
   band(a+1,a+2,start+1,end-.4,.1,'#ffffff82')
  }
  for(const sign of [-1,1]){
   const y=d=>350+d*sign;
   const lane=(u,v,h,f)=>band(a,x+.15,y(u),y(v),h,f);
   lane(158,164,.05,'#705a4c');lane(159,163,.10,gold);lane(161,162,.15,'#fffbe9');
   lane(192,205,.18,'#395b83');lane(194,197,.23,light);lane(202,204,.24,gold);
   if(x%240===0){
    const L=P(x-44,y(161),1);shine(L.x,L.y,11*k,'#fff6b0')
   }
   if(k>.25&&x%160===0){
    for(let i=0;i<3;i++){const o=a+26+i*13;
     poly([P(o,y(171)),P(o+13,y(180)),P(o,y(189)),P(o+7,y(189)),P(o+20,y(180)),P(o+7,y(171))],light)
    }
   }
   const wall=(low,hi,d,col)=>poly([P(x,y(d),hi),P(a,y(d),hi),P(a,y(d),low),P(x,y(d),low)],col,col,.5);
   wall(0,32,208,'#244366');wall(3,27,208,deep);wall(9,24,208,aqua);
   wall(15,21,208,light);wall(20,21,208,'#eeffff');wall(27,34,205,'#bd7524');
   lane(204,214,34,gold);lane(204,206,34,'#fffde4');
   if(x%160===0){
    const p=P(x,y(209));if(p.x< -40||p.x>1040||p.y>700)continue;
    const h=P(x,y(209),62),u=h.x,w=11*k;
    const brass=grad(u-w,0,u+w,0,'#805126','#ffe09b','#fff7cc','#d39045','#8c511c');
    const inset=(span,lo,hi,col,stroke)=>poly([P(x,y(209-span),lo),P(x,y(209+span),lo),P(x,y(209+span),hi),P(x,y(209-span),hi)],col,stroke,.7*k);
    inset(9,0,51,brass,'#68451d');
    if(k>.44){
     inset(6,5,45,'#214168','#fff2c4');inset(3,10,40,light);
     inset(1,11,39,'#efffff');inset(11,0,5,brass);inset(11,43,48,brass)
    }
    inset(7,51,65,'#fff7cd','#fba43e');inset(9,64,68,brass);
    oval(u,h.y-6*k,w*.86,2*k,'#fff7bc');
    shine(u,h.y+3*k,17*k,'#ffecac');
   }
  }
 }
 c.globalAlpha=1;
 // Depth-sorted game objects. Labels move with the object and fade beyond reach.
 const enqueue=(x,y,fn,h=0)=>{
  const p=P(x,y,h);if(p.d<30||p.x< -110||p.x>1110||p.y<45||p.y>708)return;
  jobs.push([p.d,()=>fn(p,clamp(p.z,.35,1.45))])
 };
 const shadow=(p,r)=>oval(p.x,p.y,r*p.z,Math.max(1,r*p.z*.29),'#12275d46');
 const sigil=(x,y,r,color,on)=>{
  const p=P(x,y);if(p.d<12||p.y>740||p.y<40)return;
  const pts=(size,h)=>Array.from({length:36},(_,i)=>P(x+size*1.66*cos(i*PI/18),y+size*sin(i*PI/18),h));
  poly(pts(r,.7),'#0c294dcd',gold,Math.max(.7,p.z*3));poly(pts(r*.84,.9),deep,color,2*p.z);
  poly(pts(r*.60,1),on?light+'84':'#144672',color,1.6*p.z);
  poly([P(x+r*.86,y,2),P(x-r*.35,y-r*.32,2),P(x-r*.15,y,2),P(x-r*.35,y+r*.32,2)],color)
 };
 for(let i=0;i<4;i++){
  const x=i*(g.zoneWidth||1500)+95,ready=i<=(g.checkpointIndex||0);
  if(x>far+1800)continue;
  sigil(x,350,55,ready?light:'#fff298',ready);
  if(i)enqueue(x,350,(p,z)=>{if(z>.38)text('CP '+i+(ready?' ✓':''),p.x,p.y-z*43,clamp(16*z,9,17),'#fff4ad')})
 }
 const gate=s.gate||{x:length-160,y:350},ok=s.gateReady;
 if(gate.x<far+2400){
  sigil(gate.x,gate.y,80,'#8effff',true);
  enqueue(gate.x,gate.y,(p,z)=>{
   const q=P(gate.x,gate.y,82),r=z*82;
   oval(q.x,q.y,r,r,ok?'#06d9ec8a':'#12217180',gold,z*14);
   oval(q.x,q.y,r*.89,r*.89,null,light,z*4);
   for(let j=0;j<8;j++){const a=j*PI/4+t*.6;oval(q.x+cos(a)*r,q.y+sin(a)*r,z*4,z*4,light)}
   text(ok?'B  •  ENTER':'FINISH MISSION',q.x,q.y,clamp(z*16,9,17),'#fff7bd')
  })
 }
 for(const [key,kind] of [['stars','star'],['awards','award'],['skillCrystals','skill'],['weaponPickups','weapon'],['items','item']])for(const it of g[key]||[]){
  if(it.got||it.x>far+1370||(kind!=='item'&&!s.pickupVisible(it)))continue;
  enqueue(it.x,it.y,(p,z)=>{
   c.save();c.globalAlpha=clamp((far+1370-it.x)/370,0,1);
   shadow(p,kind==='star'?10:22);
   const q={x:p.x,y:p.y-(5+sin(t*2.7+it.x)*3)*z};
   b.reward(c,it,kind,q,z*(kind==='star'?.71:kind==='weapon'?.85:.86));c.restore()
  })
 }
 for(const h of g.hazards||[])if(!h.defeated&&h.x<far+1480)enqueue(h.x,h.y,(p,z)=>{
  c.save();c.globalAlpha=clamp((far+1480-h.x)/420,0,1);
  shadow(p,26);b.enemy(c,h,{x:p.x,y:p.y-(5+sin(t*4+h.x)*4)*z},z*.88);c.restore();
 });
 jobs.sort((a,b)=>b[0]-a[0]);for(const [,fn] of jobs)fn();
 const labels=[];
 for(const [i,p] of Array.from(ps.entries()).sort((a,b)=>b[1].x-a[1].x)){
  const a=P(p.x,p.y),z=clamp(a.z,.68,1.27),color=['#7bfff0','#ffdb84','#ffaaff','#aaa2ff'][i];
  oval(a.x,a.y,37*z,10*z,'#19395f66',color,z*1.7);
  const v=P(p.x,p.y,(p.jumpHeight||0)*22);
  b.player(c,p,v,z*1.20);
  let x=v.x,y=v.y-105*z;
  while(labels.some(l=>Math.abs(l.x-x)<31&&Math.abs(l.y-y)<20))y-=21;
  labels.push({x,y,color,i})
 }
 for(const {x,y,color,i} of labels)text('P'+(i+1),x,y,13,color);
 for(const shot of [...(g.proj||[]),...(g.shots||[])]){
  const a=P(shot.x,shot.y,32),d=P(shot.x+(shot.vx||1)*.008,shot.y+(shot.vy||0)*.008,32);
  if(a.d>60&&a.y<700)window.FishmanWeaponVisuals?.shot?.(c,{...shot,x:a.x,y:a.y,r:(shot.r||10)*a.z,vx:d.x-a.x,vy:d.y-a.y},t);
 }
 for(const f of g.weaponFX||[]){
  const p=P(f.x,f.y,26);if(p.d>60)window.FishmanWeaponVisuals?.effect?.(c,{...f,x:p.x,y:p.y,radius:(f.radius||20)*p.z,points:f.points?.map(p=>P(p.x,p.y,26))},t);
 }
 for(const p of s.particles||[]){
  const a=P(p.x,p.y,19);if(a.d<100)continue;
  c.globalAlpha=clamp(p.life*2,0,1);fill(a.x,a.y,clamp(p.r*a.z,1,6),clamp(p.r*a.z,1,6),p.color||'#fff')
 }
 c.globalAlpha=1;
 const target=(g.items||[]).filter(o=>!o.got&&(o.type!=='pass'||g.captured)).sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y))[0]||gate;
 const dx=(target.y-g.y)*1.6,dy=g.x-target.x;
 const arrow=['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(Math.atan2(dy,dx)*4/PI))%8];
 const a=P(target.x,target.y);
 if(a.d>120&&a.x>15&&a.x<985&&a.y>117&&a.y<570)text('▼',a.x,a.y-65*clamp(a.z,.5,1.22),15,'#ffec76');
 // A compact edge HUD leaves the horizon and the play surface clear.
 fill(0,0,1000,36,'#041831e8');fill(0,35,1000,1,light+'95');
 text((def.index+1)+' / 10   •   '+def.name.toUpperCase(),17,18,14,'#d7ffff','left',450);
 text('♥ '+Math.ceil(g.hp)+'   •   '+(Number.isInteger(g.pictureBossApproach)?'BOSS APPROACH':'PART 1 / 2')+'   •   CHECKPOINT '+(g.checkpointIndex||0)+' / 3',982,18,13,'#fff4bf','right',470);
 fill(0,588,1000,32,'#041831ed');
 text(s.objective||'FOLLOW THE PATH',500,604,13,'#ebffff','center',620);
 text(arrow+'  '+(target===gate?'EXIT':target.type.toUpperCase()),978,604,13,'#ffed97','right',144);
 if(s.toast){
  c.fillStyle='#061d3cd9';c.beginPath();c.roundRect(245,45,510,28,14);c.fill();
  text(s.toast,500,59,12,'#efffff','center',480)
 }
 if(g.pictureFade>0){g.pictureFade=Math.max(0,g.pictureFade-dt);fill(0,36,1000,552,'rgba(151,255,249,'+Math.min(.4,g.pictureFade*.6)+')')}
 c.restore();
 return true
}
window.FishmanPromenade={paint,move,aim:(x,y)=>view?.aim(x,y),camera};
})();
