/* Shared walkable routes and a GPU-free depth renderer. The floor and collision data are the same in both views. */
(()=>{'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const palette=[['#153f63','#b9eff0','#24eaff'],['#173e44','#bceccf','#4affb8'],['#11395e','#9ee4f5','#38e6ff'],['#293758','#d2ddfa','#ed84ff'],['#272749','#d9caff','#b28aff'],['#123c53','#ffe2a0','#ffe070'],['#153351','#a9d8f6','#8bafff'],['#222d59','#c5c6ff','#b68cff'],['#24394d','#dce7b9','#d5ed72'],['#231d49','#e5cbff','#e18aff']];
let bridge=null,current=null,lastG=null,lastKey='',fallback=false,view={cx:360,cy:350,zoom:1},clock=0;
function closest(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return {x:a.x+dx*t,y:a.y+dy*t};}
function make(s){
 const g=s.g,length=g.challenge?.final?1600:g.challenge||g.arena?1000:g.runLength||4000,arena=!!(g.challenge||g.arena),segments=[],pads=[];
 const add=(a,b,width=140)=>segments.push({a:{...a},b:{...b},width});
 if(arena){pads.push(g.challenge?.final?{x:800,y:350,rx:790,ry:345,arena:true}:{x:500,y:350,rx:480,ry:210,arena:true});return {length,arena,segments,pads};}
 const spine=[];for(let x=70;x<length-70;x+=120)spine.push({x,y:350+Math.sin(x/380+s.level*.63)*64});spine.push({x:length-70,y:350});
 for(let i=1;i<spine.length;i++)add(spine[i-1],spine[i],245);for(const p of spine)pads.push({...p,rx:122.5,ry:122.5});
 const points=[{x:116,y:425},{x:167,y:455},s.gate||{x:length-135,y:300}];
 for(let i=0;i<Math.ceil(length/(g.zoneWidth||1000));i++)points.push({x:i?i*(g.zoneWidth||1000)+88:116,y:425});
 for(const name of ['items','stars','awards','skillCrystals','weaponPickups'])for(const p of g[name]||[])points.push(p);
 for(const n of g.adventureMission?.nodes||[]){points.push(n);if(n.kind==='sequence')points.push({x:n.x-88,y:n.y-57},{x:n.x+88,y:n.y-57},{x:n.x,y:n.y+66});if(n.kind==='escort')points.push({x:n.escortGoal,y:n.y});}

 for(const p of window.FishmanPicturedWorlds?.props(s)||[])if(p.x<length-80)points.push({x:p.x,y:p.y+35});
 const seen=new Set();for(const p of points){if(!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;const key=Math.round(p.x/20)+':'+Math.round(p.y/20);if(seen.has(key))continue;seen.add(key);let best,dist=Infinity;for(let i=1;i<spine.length;i++){const q=closest(p,spine[i-1],spine[i]),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){best=q;dist=d;}}if(dist>94){add(best,p,164);pads.push({x:p.x,y:p.y,rx:84,ry:84});}}
 const r={length,arena,segments,pads};r.edges=boundaries(r);return r;
}
function surfaceInside(p,r){for(const seg of r.segments){const q=closest(p,seg.a,seg.b);if(Math.hypot(p.x-q.x,p.y-q.y)<seg.width/2+.01)return true;}for(const q of r.pads)if(Math.hypot(p.x-q.x,p.y-q.y)<q.rx+.01)return true;return false;}
function boundaries(r){const edges=[];
 for(const seg of r.segments){const dx=seg.b.x-seg.a.x,dy=seg.b.y-seg.a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,steps=Math.ceil(len/65);for(const sign of [-1,1])for(let i=0;i<steps;i++){const t=(i+.5)/steps,probe={x:seg.a.x+dx*t+nx*(seg.width/2+2)*sign,y:seg.a.y+dy*t+ny*(seg.width/2+2)*sign};if(surfaceInside(probe,r))continue;edges.push([{x:seg.a.x+dx*i/steps+nx*seg.width/2*sign,y:seg.a.y+dy*i/steps+ny*seg.width/2*sign},{x:seg.a.x+dx*(i+1)/steps+nx*seg.width/2*sign,y:seg.a.y+dy*(i+1)/steps+ny*seg.width/2*sign}]);}}
 for(const p of r.pads)for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12,m=(a+b)/2;if(surfaceInside({x:p.x+Math.cos(m)*(p.rx+2),y:p.y+Math.sin(m)*(p.ry+2)},r))continue;edges.push([{x:p.x+Math.cos(a)*p.rx,y:p.y+Math.sin(a)*p.ry},{x:p.x+Math.cos(b)*p.rx,y:p.y+Math.sin(b)*p.ry}]);}return edges;}
function ensure(s){if(!s?.g)return null;const g=s.g,key=[s.level,g.wave,!!g.challenge,!!g.arena,g.runLength,g.zoneWidth,g.items?.length,g.weaponPickups?.length,g.adventureMission?.nodes?.length].join(':');if(g!==lastG||key!==lastKey){lastG=g;lastKey=key;current=make(s);}return current;}
function nearest(p,r){let point=null,distance=Infinity;
 if(r.arena){const pad=r.pads[0],x=clamp(p.x,45,r.length===1600?1555:955),y=clamp(p.y,r.length===1600?25:160,r.length===1600?675:545);return {x,y,inside:x===p.x&&y===p.y};}
 for(const seg of r.segments){const q=closest(p,seg.a,seg.b),d=Math.hypot(p.x-q.x,p.y-q.y),radius=seg.width/2-14;const gap=d-radius;if(gap<=1e-7)return {...p,inside:true};if(gap<distance){distance=gap;point={x:q.x+(p.x-q.x)*radius/(d||1),y:q.y+(p.y-q.y)*radius/(d||1)};}}
 for(const pad of r.pads){const d=Math.hypot(p.x-pad.x,p.y-pad.y),radius=pad.rx-14,gap=d-radius;if(gap<=1e-7)return {...p,inside:true};if(gap<distance){distance=gap;point={x:pad.x+(p.x-pad.x)*radius/(d||1),y:pad.y+(p.y-pad.y)*radius/(d||1)};}}
 return {...point,inside:false};
}
function constrain(p,s,from){if(window.FishmanPicturePaths?.enabled(s)){window.FishmanPicturePaths.constrain(p,s);return;}const r=ensure(s);if(!r||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
 if(from){const to={x:p.x,y:p.y},steps=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/12));let q=nearest(from,r);for(let i=1;i<=steps;i++){const candidate={x:q.x+(to.x-from.x)/steps,y:q.y+(to.y-from.y)/steps};q=nearest(candidate,r);}p.x=q.x;p.y=q.y;}
 else{const q=nearest(p,r);p.x=q.x;p.y=q.y;}
}
function project(x,y,h=0){const dx=x-view.cx,dy=y-view.cy;return {x:500+(dx*.94+dy*.34)*view.zoom,y:365+(-dx*.24+dy*.67-h*28)*view.zoom};}
function inverse(x,y){const X=(x-500)/view.zoom,Y=(y-365)/view.zoom,d=.94*.67+.34*.24;return {x:view.cx+(.67*X-.34*Y)/d,y:view.cy+(.24*X+.94*Y)/d};}
function screenMove(x,y){if(!fallback)return {x,y};const dx=.67*x-.34*y,dy=.24*x+.94*y,len=Math.hypot(dx,dy),mag=Math.min(1,Math.hypot(x,y));return len?{x:dx/len*mag,y:dy/len*mag}:{x:0,y:0};}
function face(c,points,color,stroke){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.2;c.stroke();}}
function prism(c,corners,height,top,side,edge){const high=corners.map(p=>project(p.x,p.y,height)),low=corners.map(p=>project(p.x,p.y,height-1.6));for(let i=0;i<corners.length;i++){const j=(i+1)%corners.length;face(c,[low[i],low[j],high[j],high[i]],side);}face(c,high,top,edge);return high;}
function rectCorners(x,y,w,d){return [{x:x-w/2,y:y-d/2},{x:x+w/2,y:y-d/2},{x:x+w/2,y:y+d/2},{x:x-w/2,y:y+d/2}];}
function circleCorners(x,y,r,n=10){return Array.from({length:n},(_,i)=>({x:x+Math.cos(i*Math.PI*2/n)*r,y:y+Math.sin(i*Math.PI*2/n)*r}));}
function segmentCorners(seg,inset=0){const dx=seg.b.x-seg.a.x,dy=seg.b.y-seg.a.y,l=Math.hypot(dx,dy)||1,w=seg.width/2-inset,nx=-dy/l*w,ny=dx/l*w;return [{x:seg.a.x+nx,y:seg.a.y+ny},{x:seg.b.x+nx,y:seg.b.y+ny},{x:seg.b.x-nx,y:seg.b.y-ny},{x:seg.a.x-nx,y:seg.a.y-ny}];}
function line(c,a,b,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
function text(c,value,x,y,size=13,color='#c5f8ff'){c.font=`800 ${size}px system-ui`;c.textAlign='center';c.fillStyle=color;c.fillText(value,x,y);}
function box(c,x,y,w,d,h,col,edge){prism(c,rectCorners(x,y,w,d),h,col,'#112640',edge);}
function scenery(c,s,col){const g=s.g,center=view.cx,start=Math.max(0,Math.floor((center-850)/180)),end=Math.ceil((center+850)/180);
 for(let i=start;i<=end;i++){const x=i*180+65;if(x>(g.runLength||1000)+100)continue;const y=95+(i%2)*20,h=5+(i%4)*1.4,w=65+i%3*15;box(c,x,y,w,60,h,'#173754',col[2]);for(let k=1;k<5;k++)line(c,project(x-w*.4,y+31,h*k/5),project(x+w*.4,y+31,h*k/5),col[2],1.5);const top=project(x,y,h+.5);c.strokeStyle=col[2];c.lineWidth=2;c.beginPath();c.ellipse(top.x,top.y,32*view.zoom,9*view.zoom,0,0,Math.PI*2);c.stroke();
  if([1,8].includes(s.level)){const crown=project(x,y,h+1);face(c,[{x:crown.x,y:crown.y-40},{x:crown.x+33,y:crown.y},{x:crown.x,y:crown.y+16},{x:crown.x-33,y:crown.y}],i%2?'#51eab4':'#a66cff','#baf8df');}
 }
}
function render(c,dt){if(!bridge)return false;if(window.FishmanPicturePaths?.render(c,dt,bridge)){fallback=false;return true;}const s=bridge.state();if(!s.g||!['playing','paused','gameOver','chapterWin','gameWin'].includes(s.scene)||window.Fishman3D?.active){fallback=false;return false;}
 fallback=true;clock+=s.scene==='playing'?dt:0;const g=s.g,r=ensure(s),col=palette[s.level],ps=s.players,xx=ps.map(p=>p.x),yy=ps.map(p=>p.y);if(g.challenge||g.arena){xx.push(g.challenge?.x||g.arena.bossX);yy.push(g.challenge?.y||g.arena.bossY);}
 const minX=Math.min(...xx),maxX=Math.max(...xx),minY=Math.min(...yy),maxY=Math.max(...yy),zoom=Math.min(1.05,820/(maxX-minX+500),340/(maxY-minY+260));
 const targetX=r.arena?500:clamp((minX+maxX)/2+190,350,r.length-300),targetY=(minY+maxY)/2-90;
 view.cx+=(targetX-view.cx)*Math.min(1,dt*6||1);view.cy+=(targetY-view.cy)*Math.min(1,dt*6||1);view.zoom+=(zoom-view.zoom)*Math.min(1,dt*6||1);
 if(g.challenge?.final){
  const u=xx.map((x,i)=>.94*x+.34*yy[i]),v=xx.map((x,i)=>-.24*x+.67*yy[i]);
  const mid=a=>(Math.min(...a)+Math.max(...a))/2,span=a=>Math.max(...a)-Math.min(...a);
  const z=Math.min(.91,870/(span(u)+175),398/(span(v)+160));
  const X=mid(u),Y=mid(v)+14/z;
  view.cx=(.67*X-.34*Y)/.7114;view.cy=(.24*X+.94*Y)/.7114;view.zoom=z;
 }
 c.save();c.clearRect(0,0,1000,620);
 const world=window.FishmanPicturedWorlds,b=world?.theme(s.level)||{stone:col[1],side:col[0],gold:col[2],name:'FUTURISTIC PATHWAYS'};
 if(world)world.backdrop(c,s,clock,project,view);else{c.fillStyle='#2484aa';c.fillRect(0,0,1000,620);}
 const polygons=r.arena?[rectCorners(r.pads[0].x,350,r.pads[0].rx*2+10,r.pads[0].ry*2+10)]:[...r.segments.map(seg=>segmentCorners(seg)),...r.pads.map(p=>circleCorners(p.x,p.y,p.rx,24))];
 // All walls first, then all joined tops: junctions stay level and visibly continuous.
 for(const poly of polygons){const hi=poly.map(p=>project(p.x,p.y)),lo=poly.map(p=>project(p.x,p.y,-2));for(let i=0;i<poly.length;i++){const j=(i+1)%poly.length;face(c,[lo[i],lo[j],hi[j],hi[i]],b.side);}}
 for(const poly of polygons)face(c,poly.map(p=>project(p.x,p.y)),b.stone);
 for(const seg of r.segments){const corners=segmentCorners(seg,10);for(const f of [.25,.75]){const a={x:corners[0].x+(corners[1].x-corners[0].x)*f,y:corners[0].y+(corners[1].y-corners[0].y)*f},d={x:corners[3].x+(corners[2].x-corners[3].x)*f,y:corners[3].y+(corners[2].y-corners[3].y)*f};line(c,project(a.x,a.y,.01),project(d.x,d.y,.01),'#577e8740',1);}}
 for(const [a,d] of r.edges||[]){line(c,project(a.x,a.y),project(d.x,d.y),b.gold,4*view.zoom);line(c,project(a.x,a.y,.7),project(d.x,d.y,.7),b.gold,3*view.zoom);line(c,project(a.x,a.y),project(a.x,a.y,.7),b.stone,5*view.zoom);}
 if(g.challenge?.final){
  for(let x=80;x<1600;x+=90)line(c,project(x,5),project(x,695),'#25155436',1);
  for(let y=35;y<700;y+=90)line(c,project(5,y),project(1595,y),'#25155436',1);
  for(const inset of [12,22,42]){
   const corners=rectCorners(800,350,1600-inset*2,700-inset*2);
   corners.forEach((v,i)=>line(c,project(v.x,v.y),project(corners[(i+1)%4].x,corners[(i+1)%4].y),inset===22?'#52fff4':'#402269',inset===12?8:3));
  }
  for(const radius of [108,121,247,254]){
   const pts=circleCorners(800,350,radius,80);
   pts.forEach((v,i)=>{const q=pts[(i+1)%pts.length];if(radius!==121||i%4)line(c,project(v.x,v.y),project(q.x,q.y),radius%2?'#6949a9':'#fff0ab',3);});
  }
 }
 const queue=[];const add=(x,y,fn,h=0)=>{const p=project(x,y,h);if(p.x<-400||p.x>1400||p.y<-180||p.y>900)return;queue.push({depth:project(x,y).y,draw:()=>fn(p,view.zoom)});};
 window.FishmanPicturedWorlds?.decorations(c,s,add);
 if(!r.arena){for(let i=0;i<Math.ceil(r.length/(g.zoneWidth||1000));i++){const x=i?i*(g.zoneWidth||1000)+88:116;add(x,425,(p,z)=>{line(c,p,{x:p.x,y:p.y-60*z},'#ffd776',4*z);face(c,[{x:p.x,y:p.y-82*z},{x:p.x+12*z,y:p.y-66*z},{x:p.x,y:p.y-50*z},{x:p.x-12*z,y:p.y-66*z}],'#ffe4a0');text(c,'WORKSHOP',p.x,p.y-91*z,10);});}}
 for(const [key,kind] of [['items','item'],['stars','star'],['awards','award'],['skillCrystals','skill'],['weaponPickups','weapon']])for(const item of g[key]||[]){if(item.got||(kind!=='item'&&!s.pickupVisible(item)))continue;add(item.x,item.y,(p,z)=>bridge.reward(c,item,kind,p,z));}
 for(const h of g.hazards||[])if(!h.defeated)add(h.x,h.y,(p,z)=>bridge.enemy(c,h,p,z));
 if(s.gate&&!g.adventureMission&&!r.arena)add(s.gate.x,s.gate.y,(p,z)=>{for(const dx of [-35,35]){c.fillStyle='#ceeaf0';c.fillRect(p.x+dx*z-5*z,p.y-100*z,10*z,100*z);}c.fillStyle=s.gateReady?'#7bffc699':'#ac8dff55';c.fillRect(p.x-30*z,p.y-90*z,60*z,90*z);line(c,{x:p.x-40*z,y:p.y-100*z},{x:p.x+40*z,y:p.y-100*z},'#ffe0a2',8*z);text(c,s.level===5?'DOCK · B':s.level===0?'MIXER · B':'EXIT · B',p.x,p.y-112*z,12);});
 for(const [i,p] of ps.entries())add(p.x,p.y,(q,z)=>{bridge.player(c,p,q,z);text(c,'P'+(i+1),q.x,q.y-76*z,12,['#a4fff2','#ffe2a6','#f4beff','#aecfff'][i]);},p.jumpHeight||0);
 const boss=g.challenge||g.arena;if(boss)add(boss.x??boss.bossX,boss.y??boss.bossY,(p,z)=>bridge.boss(c,boss,p,z));
 for(const n of g.adventureMission?.nodes||[]){if(n.done)continue;const pos=window.FishmanAdventureV35.targetPosition(n);add(pos.x,pos.y,(p,z)=>{box(c,pos.x,pos.y,38,38,1,col[0],col[2]);text(c,['shoot','hunt'].includes(n.kind)?'FIRE':'USE · B',p.x,p.y-40*z,12);});}
 queue.sort((a,b)=>a.depth-b.depth);for(const q of queue)q.draw();
 bridge.warnings?.(c,project,s);
 for(const actor of ps){
  for(const [key,color,radius] of [['uniqueVortex','#7ffff5',220],['uniqueAlchemy','#bca5ff',255],['uniqueGravity','#b4ff75',270],['uniqueSonar','#ffe78d',280]])if(actor[key]){const source=key==='uniqueGravity'?actor[key]:actor;const p=project(source.x,source.y,.15);c.strokeStyle=color;c.lineWidth=3;c.globalAlpha=.65;c.beginPath();c.ellipse(p.x,p.y,radius*.85*view.zoom,radius*.58*view.zoom,-.25,0,Math.PI*2);c.stroke();}
  for(const flame of actor.uniqueFlames||[]){const p=project(flame.x,flame.y,.2);c.globalAlpha=Math.min(.8,flame.ttl/2);face(c,[{x:p.x-16*view.zoom,y:p.y},{x:p.x,y:p.y-40*view.zoom},{x:p.x+16*view.zoom,y:p.y}],'#ffb44d','#ffecb4');}
  if(actor.uniqueRicochet){const p=project(actor.x,actor.y,.8);c.strokeStyle='#fff2a4';c.lineWidth=4;c.globalAlpha=.8;c.beginPath();c.ellipse(p.x,p.y,38*view.zoom,28*view.zoom,0,0,Math.PI*2);c.stroke();}
 }c.globalAlpha=1;
 for(const p of [...(g.proj||[]),...(g.shots||[]),...(g.challenge?.bullet||g.arena?.orbs||[])]){const q=project(p.x,p.y,1.1),v=project(p.x+(p.vx||p.tx-p.sx||1),p.y+(p.vy||p.ty-p.sy||0),1.1);window.FishmanWeaponVisuals?.shot?.(c,{...p,x:q.x,y:q.y,vx:v.x-q.x,vy:v.y-q.y,r:(p.r||10)*view.zoom},clock);}
 for(const fx of g.weaponFX||[]){const p=project(fx.x,fx.y,1.1),points=fx.points?.map(p=>project(p.x,p.y,1.1));window.FishmanWeaponVisuals?.effect?.(c,{...fx,x:p.x,y:p.y,radius:fx.radius*view.zoom,points},clock);}
 for(const p of s.particles||[]){const q=project(p.x,p.y,.6);c.fillStyle=p.color||'#99efff';c.globalAlpha=clamp(p.life*2,0,1);c.fillRect(q.x,q.y,Math.max(1,p.r*view.zoom),Math.max(1,p.r*view.zoom));}c.globalAlpha=1;
 c.fillStyle='#06172ee8';c.fillRect(16,12,968,79);c.textAlign='left';c.font='800 16px system-ui';c.fillStyle='#d9fbff';c.fillText(s.chapter||'FISHMAN',32,36);c.font='700 12px system-ui';c.fillStyle='#67eaff';c.fillText(b.name.toUpperCase()+' · ZONES '+(g.checkpointIndex+1||1)+'/4',32,58);
 c.textAlign='right';c.fillStyle='#ffd2dd';c.fillText('♥ '+Math.ceil(g.hp)+' / '+g.maxHp+'    LIVES '+g.lives,968,35);c.fillStyle='#ffe4a6';c.fillText(g.challenge?g.challenge.def.name:g.arena?'MCTREEFACE · THREE TRIALS':'OBJECTIVES '+g.collect+' / '+g.total,968,58);
 if(boss){const hp=boss.hp??g.boss,max=boss.maxHp||s.bossMax;c.fillStyle='#452853';c.fillRect(255,73,490,7);c.fillStyle='#ec8cff';c.fillRect(255,73,490*hp/max,7);}
 if(g.challenge&&boss.hitTimer>0){const hit=project(boss.x,boss.y,1.1);text(c,boss.hitAmount?"−"+boss.hitAmount:"GUARD",Math.max(65,Math.min(935,hit.x)),Math.max(145,hit.y-100+boss.hitTimer*82),24,boss.hitAmount?"#fff295":"#96ffff");}
 c.fillStyle='#06172eeb';c.fillRect(16,565,968,43);text(c,s.objective||'Aim, fire and dodge the warning lanes',500,591,13);if(s.toast){c.fillStyle='#0c345bdd';c.fillRect(100,103,800,31);text(c,s.toast,500,124,11,'#e1fff2');}
 const status=document.getElementById('graphics-compatibility');if(status)status.textContent='Pathway 3D · compatibility';
 c.restore();return true;
}
function build3D(T,parent,mesh,s,sx,sz){const r=ensure(s),b=window.FishmanPicturedWorlds?.theme(s.level)||{stone:'#e3dfd3',side:'#9ba3a0',gold:'#d4b674'};if(r.arena)return;
 const polygons=[...r.segments.map(seg=>segmentCorners(seg)),...r.pads.map(p=>circleCorners(p.x,p.y,p.rx,24))],tops=[],sides=[];
 const v=(p,y)=>[sx(p.x),y,sz(p.y)],tri=(a,b,c,list)=>list.push(...a,...b,...c);
 for(const poly of polygons){for(let i=1;i<poly.length-1;i++)tri(v(poly[0],0),v(poly[i],0),v(poly[i+1],0),tops);for(let i=0;i<poly.length;i++){const j=(i+1)%poly.length;tri(v(poly[i],0),v(poly[i],-1.6),v(poly[j],0),sides);tri(v(poly[j],0),v(poly[i],-1.6),v(poly[j],-1.6),sides);}}
 for(const [vertices,color] of [[tops,b.stone],[sides,b.side]]){const part=mesh(parent,'box',color);const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();part.geometry=geometry;part.material.side=T.DoubleSide;part.userData.ownedGeometry=true;}
 const span=(a,d,h,wide,color)=>{const dx=sx(d.x)-sx(a.x),dz=sz(d.y)-sz(a.y),m=mesh(parent,'box',color,(sx(a.x)+sx(d.x))/2,h,(sz(a.y)+sz(d.y))/2,Math.hypot(dx,dz),.09,wide);m.rotation.y=-Math.atan2(dz,dx);};
 for(const [a,d] of r.edges){span(a,d,.08,.23,b.gold);span(a,d,.75,.12,b.gold);mesh(parent,'box',b.stone,sx(a.x),.38,sz(a.y),.16,.76,.16);}
 for(let i=0;i<r.segments.length;i++){const seg=r.segments[i];if(seg.width!==245)continue;const corners=segmentCorners(seg,10);span(corners[0],corners[3],.012,.025,b.side);if(i%3===0)for(const side of [-1,1])mesh(parent,'cylinder',b.side,sx(seg.a.x),-2.2,sz(seg.a.y+side*75),.36,4.4,.36);}
}
window.FishmanPathways={make,nearest,ensure,constrain,project,inverse,screenMove,render,build3D,get active(){return fallback;},attach(b){bridge=b;window.FishmanPicturePaths?.attach(b);const motion=window.FishmanHeroMotionV35,step=motion.step;motion.step=function(p,...args){const state=bridge.state();if(window.FishmanPicturePaths?.enabled(state)){window.FishmanPicturePaths.move(p,args[0],args[1],args[2],args[5]||250,state,args[4]);return;}if(state.g?.challenge?.final)args[4]={minX:60,maxX:1540,minY:25,maxY:675};const from={x:p.x,y:p.y};step(p,...args);const s=bridge.state();if(s.scene==='playing')constrain(p,s,from);};},sync(){if(!bridge)return;const s=bridge.state();if(s.scene!=='playing'||!s.g)return;for(const p of s.players)constrain(p,s);for(const h of s.g.hazards||[])if(!h.defeated)constrain(h,s);}};
})();
