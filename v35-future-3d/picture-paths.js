/* Exact supplied four-picture world. The painted roads are the walk surface:
   logical progress/cross-road coordinates map onto a traced perspective ribbon.
   No substitute floor or repeated scenery is drawn over the painting. */
(()=>{'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const image=new Image();image.src='assets/pathway-pictures.webp';
// x, y, safe half-width of the stone road, character perspective scale.
const originals=[
 {name:'Ocean City',cell:0,nodes:[[160,421,76,.72],[170,391,62,.66],[155,365,54,.59],[128,344,43,.52],[100,327,32,.46],[84,311,23,.39],[82,293,20,.34],[86,276,19,.30]],end:'ENTER THE CITY'},
 {name:'Glowing Forest',cell:1,nodes:[[350,422,100,.72],[307,397,76,.64],[253,370,53,.56],[222,351,35,.49],[234,336,27,.44],[284,324,20,.39],[335,315,14,.34],[354,307,11,.31],[338,298,11,.29],[306,290,15,.28],[299,274,18,.27],[286,258,18,.26],[270,248,14,.25]],end:'ENTER THE FOREST GATE'},
 {name:'Underwater Library',cell:2,nodes:[[258,423,65,.72],[239,401,56,.65],[213,381,42,.57],[182,364,31,.49],[148,351,24,.42],[119,340,19,.36],[104,327,14,.31],[115,314,13,.29],[136,304,16,.27]],end:'ENTER THE LIBRARY'},
 {name:'Crystal Castle',cell:3,nodes:[[259,424,61,.72],[206,410,44,.64],[154,396,34,.55],[111,382,25,.48],[104,370,19,.43],[137,357,16,.38],[188,348,14,.34],[201,343,12,.32],[164,339,11,.30],[110,330,10,.28],[65,321,9,.26],[32,306,8,.25],[29,289,7,.24],[59,280,7,.23],[104,274,6,.22],[176,273,6,.21],[253,273,6,.20],[334,273,6,.19],[395,274,7,.19]],end:'ENTER THE CRYSTAL CASTLE'}
];
const extension=new Image();extension.src='assets/pathway-chapters.png';
const inside=new Image();inside.src='assets/inside.webp';
const images=[image,extension,inside];
const indoor=s=>s?.g?.wave===1&&!s.g.pictureBossApproach&&enabled(s);
const rooms=['Jelly Lab','Bloom Hall','Reef Observatory','Sunlit Arcade','','Engine Room','Grand Archive','Geode Gallery','Emerald Court'];
let camera={x:0,y:0,k:1};
const newRoad=(name,cell,nodes)=>({name,cell,nodes,atlas:1,rows:3,lateral:'horizontal',end:'CONTINUE ON THE PATH'});
const levels=[
 newRoad('Ocean Laboratory',0,[[402,422,125,.78],[402,370,95,.65],[394,315,67,.53],[425,262,44,.41],[481,219,28,.32],[526,194,17,.25],[528,178,15,.22]]),
 {...originals[1]},
 newRoad('Coral Allies',1,[[375,422,135,.78],[375,368,98,.64],[389,312,65,.51],[432,258,41,.40],[487,212,25,.31],[520,187,17,.25],[510,172,14,.22]]),
 {...originals[0]},
 newRoad('Three Trials Skyway',2,[[405,423,130,.78],[405,370,95,.64],[437,317,68,.52],[459,267,43,.41],[422,222,27,.32],[383,196,17,.25],[383,180,16,.22]]),
 newRoad('Yellow Submarine Harbour',3,[[360,422,138,.78],[360,368,96,.64],[368,315,65,.52],[393,268,43,.41],[387,232,28,.32],[343,205,20,.26],[315,188,16,.22]]),
 {...originals[2]},
 newRoad('Whirlpool Caverns',4,[[435,423,125,.78],[435,366,94,.65],[470,307,61,.51],[540,257,38,.39],[594,219,24,.30],[588,190,17,.25],[543,168,16,.22],[534,151,14,.21]]),
 newRoad('Root Fortress',5,[[390,423,130,.78],[390,371,97,.65],[410,315,66,.52],[470,270,43,.41],[527,235,27,.32],[530,211,18,.27],[488,191,16,.23],[472,178,14,.21]]),
 {...originals[3]}
];
levels.forEach((def,index)=>{def.index=index;def.atlas=def.atlas||0;def.rows=def.rows||2;def.next=(index+1)%levels.length;});
let bridge=null,clock=0;
function enabled(s){return !!(s?.g&&!s.g.challenge&&!s.g.arena&&!s.g.dungeon&&['playing','paused','chapterWin','gameOver','gameWin'].includes(s.scene));}
function level(s){return levels[s.g?.pictureLevel??s.level??0]||levels[0];}
function cat(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);}
function build(def){const pts=[];
 for(let i=0;i<def.nodes.length-1;i++)for(let j=0;j<20;j++){const t=j/20,a=def.nodes[Math.max(0,i-1)],b=def.nodes[i],c=def.nodes[i+1],d=def.nodes[Math.min(def.nodes.length-1,i+2)];pts.push({x:cat(a[0],b[0],c[0],d[0],t),y:cat(a[1],b[1],c[1],d[1],t),w:mix(b[2],c[2],t),scale:mix(b[3],c[3],t)});}
 const n=def.nodes.at(-1);pts.push({x:n[0],y:n[1],w:n[2],scale:n[3]});let total=0;
 pts.forEach((p,i)=>{if(i)total+=Math.hypot(p.x-pts[i-1].x,p.y-pts[i-1].y);p.d=total;const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],len=Math.hypot(b.x-a.x,b.y-a.y)||1;p.tx=(b.x-a.x)/len;p.ty=(b.y-a.y)/len;p.nx=-p.ty;p.ny=p.tx;});
 // Keep the entire walk strip inside each curve; this also keeps the inverse
 // movement mapping from flipping direction on the forest/castle hairpins.
 pts.forEach((p,i)=>{if(def.lateral==='horizontal'){p.w=Math.min(p.w,(p.x-5)/.8,(763-p.x)/.8);return;}const a=pts[Math.max(0,i-2)],b=pts[Math.min(pts.length-1,i+2)],turn=Math.abs(Math.atan2(a.tx*b.ty-a.ty*b.tx,a.tx*b.tx+a.ty*b.ty)),curvature=turn/Math.max(.001,b.d-a.d);if(curvature>.0001)p.w=Math.min(p.w,.32/curvature);p.w=Math.max(.2,p.w);if(Math.abs(p.nx)>.001)p.w=Math.min(p.w,Math.min(p.x-5,763-p.x)/(.8*Math.abs(p.nx)));if(Math.abs(p.ny)>.001)p.w=Math.min(p.w,Math.min(p.y-5,425-p.y)/(.8*Math.abs(p.ny)));});
 // Widen/narrow gently around bends, without adding jagged collision edges.
 for(let pass=0;pass<8;pass++){const widths=pts.map(p=>p.w);pts.forEach((p,i)=>{let sum=0,count=0;for(let j=Math.max(0,i-8);j<=Math.min(pts.length-1,i+8);j++){sum+=widths[j];count++;}p.w=Math.min(p.w,sum/count);});}
 return {pts,total};
}
for(const def of levels)def.route=build(def);
function sample(route,d){const ps=route.pts;if(d<=0)return {...ps[0],x:ps[0].x+ps[0].tx*d,y:ps[0].y+ps[0].ty*d};if(d>=route.total){const p=ps.at(-1),v=d-route.total;return {...p,x:p.x+p.tx*v,y:p.y+p.ty*v};}
 let lo=0,hi=ps.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(ps[m].d<d)lo=m;else hi=m;}const a=ps[lo],b=ps[hi],prev=ps[Math.max(0,lo-1)],next=ps[Math.min(ps.length-1,hi+1)],span=b.d-a.d,t=(d-a.d)/span,t2=t*t,t3=t2*t;return Object.fromEntries(['x','y','w','scale','tx','ty','nx','ny'].map(k=>{const m0=(b[k]-prev[k])/Math.max(.0001,b.d-prev.d)*span,m1=(next[k]-a[k])/Math.max(.0001,next.d-a.d)*span;return [k,(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*m1];}));}
function raw(x,y,s){if(indoor(s))return {x:x*.512,y:270+(y-350)*.53,scale:.76};const def=level(s),q=sample(def.route,x/(s.g.runLength||6000)*def.route.total),across=(y-350)/240;return {x:q.x+(def.lateral==='horizontal'?1:q.nx)*q.w*across,y:q.y+(def.lateral==='horizontal'?0:q.ny)*q.w*across,scale:q.scale};}
const SCALE=1000/768,TOP=(620-432*SCALE)/2;
function project(x,y,h=0,s=bridge?.state()){if(!s?.g)return {x,y,z:1};const p=raw(x,y,s);return {x:p.x*SCALE,y:TOP+p.y*SCALE-h*17*p.scale,z:p.scale*SCALE};}
function jacobian(x,y,s){const e=.0001,a=raw(x-e,y,s),b=raw(x+e,y,s),c=raw(x,y-e,s),d=raw(x,y+e,s);return {a:(b.x-a.x)/(2*e),b:(d.x-c.x)/(2*e),c:(b.y-a.y)/(2*e),d:(d.y-c.y)/(2*e)};}
function solve(j,x,y){const det=j.a*j.d-j.b*j.c;if(Math.abs(det)<1e-10)return {x:0,y:0};return {x:(j.d*x-j.b*y)/det,y:(-j.c*x+j.a*y)/det};}
function screenMove(x,y,actor,s=bridge?.state()){if(window.Atrium?.active(s?.g))return window.Atrium.direction(x,y);if(s?.g?.sea)return {x,y};if(!enabled(s)||!actor)return {x,y};if(window.FishmanPromenade)return {x:-y,y:x};const v=solve(jacobian(actor.x,actor.y,s),x,y),len=Math.hypot(v.x,v.y),mag=Math.min(1,Math.hypot(x,y));return len?{x:v.x/len*mag,y:v.y/len*mag}:{x:0,y:0};}
function aimAt(x,y,actor,s=bridge?.state()){if(window.Atrium?.active(s?.g))return window.Atrium.aim(x,y)||actor;if(s?.g?.sea)return window.Tideport.aim(x,y);if(window.FishmanPromenade)return window.FishmanPromenade.aim(x,y)||actor;return inverse((x-camera.x)/camera.k,(y-camera.y)/camera.k,actor,s)}
function inverse(x,y,actor,s=bridge?.state()){
 if(indoor(s))return {x:x/SCALE/.512,y:350+((y-TOP)/SCALE-270)/.53};
 if(!s?.g)return {x,y};const target={x:x/SCALE,y:(y-TOP)/SCALE},def=level(s),length=s.g.runLength||6000;
 let best=null,dist=Infinity;for(const p of def.route.pts){const dd=Math.hypot(p.x-target.x,p.y-target.y);if(dd<dist){dist=dd;best=p;}}
 let xx=best.d/def.route.total*length,yy=350+(def.lateral==='horizontal'?target.x-best.x:(target.x-best.x)*best.nx+(target.y-best.y)*best.ny)/best.w*240;
 // Aiming near a player stays in that player's local path segment across hairpins.
 if(actor){const local=raw(actor.x,actor.y,s);if(Math.hypot(target.x-local.x,target.y-local.y)<38){const v=solve(jacobian(actor.x,actor.y,s),target.x-local.x,target.y-local.y);xx=actor.x+v.x;yy=actor.y+v.y;}}
 for(let i=0;i<14;i++){const p=raw(xx,yy,s),v=solve(jacobian(xx,yy,s),target.x-p.x,target.y-p.y);xx+=clamp(v.x,-length*.12,length*.12);yy+=clamp(v.y,-250,250);if(Math.hypot(v.x,v.y)<1e-7)break;}
 return {x:clamp(xx,-100,length+100),y:clamp(yy,-1000,1500)};
}
// Separate world magnification from sprite size. Use solo scale for pickup
// distances so spreading out in co-op never vacuums up another lane.
function focus(x,z,room){return room?1.32:Math.min(10,(2.3+1.95*clamp(x/6000,0,1))/Math.max(.18,z));}
function touches(p,it,r,s){
 if(window.Atrium?.active(s.g)||s.g?.sea)return Math.hypot(p.x-it.x,p.y-it.y)<=Math.max(83,r);
 if(!enabled(s))return Math.hypot(p.x-it.x,p.y-it.y)<=r;
 if(window.FishmanPromenade&&!indoor(s))return Math.hypot((p.x-it.x)*.74,p.y-it.y)<=Math.max(55,r*1.03);
 const room=indoor(s),dx=Math.abs(p.x-it.x);
 if(dx>(room?130:Math.max(260,r*3)))return false;
 const a=project(p.x,p.y,0,s),b=project(it.x,it.y,0,s);
 const dist=Math.hypot(a.x-b.x,a.y-b.y)*focus(p.x,a.z,room);
 return dist<=Math.max(75,r*1.08)||Math.hypot(dx,p.y-it.y)<=r;
}
function move(p,dx,dy,dt,speed,s,bounds){
 if(s.g.sea)return window.Tideport.move(p,dx,dy,dt,s,speed);
 if(indoor(s)&&window.Atrium)return window.Atrium.walk(p,dx,dy,dt,speed);
 if(window.FishmanPromenade)return window.FishmanPromenade.move(p,dx,dy,dt,speed,s,bounds);
 speed*=p.hero==="fish"?2.65:1.95;
 const magnitude=Math.min(1,Math.hypot(dx,dy)),from={x:p.x,y:p.y};
 if(magnitude<.001){p.motionVX=0;p.motionVY=0;p.moveIntensity=0;return;}
 const j=jacobian(p.x,p.y,s),px=j.a*dx+j.b*dy,py=j.c*dx+j.d*dy,n=Math.hypot(px,py)||1;
 const ux=px/n,uy=py/n;
 const zoom=focus(p.x,project(p.x,p.y,0,s).z,false);
 const rate=(indoor(s)?.512:Math.max(level(s).route.total/(s.g.runLength||6000),.26/(SCALE*zoom)))*speed*magnitude;
 const count=Math.max(1,Math.ceil(dt/.01));
 for(let k=0;k<count;k++){
  const before=raw(p.x,p.y,s),v=solve(jacobian(p.x,p.y,s),ux*rate*dt/count,uy*rate*dt/count),x=p.x,y=p.y;
  p.x=clamp(p.x+v.x,Math.max(75,bounds?.minX||75),Math.min((s.g.runLength||6000)-75,bounds?.maxX||Infinity));p.y=clamp(p.y+v.y,Math.max(170,bounds?.minY||170),Math.min(535,bounds?.maxY||535));
  // Slide along the curb when the stick points over the side of a bend.
  if(p.y!==y+v.y){
   const tangent=jacobian(x,y,s),len2=tangent.a**2+tangent.c**2;
   const step=(ux*tangent.a+uy*tangent.c)*rate*dt/count/Math.max(1e-10,len2);
   p.x=clamp(x+step,Math.max(75,bounds?.minX||75),Math.min((s.g.runLength||6000)-75,bounds?.maxX||Infinity));
  }
  const after=raw(p.x,p.y,s);
  // Contact with the road edge may stop or slide the character, never reverse it.
  if((after.x-before.x)*ux+(after.y-before.y)*uy<-.00001){p.x=x;p.y=y;break;}
 }
 p.motionVX=(p.x-from.x)/Math.max(dt,.001);p.motionVY=(p.y-from.y)/Math.max(dt,.001);p.motionHero=p.hero;p.moveIntensity=magnitude;p.motionCharge=clamp((p.motionCharge||0)+dt*.5,0,1);p.motionTrail||=[];
}
function spawn(p,slot,leader,s){if(indoor(s)&&!s.g.sea&&window.Atrium){p.x=leader.x+(leader.x>5400?-1:1)*slot*145;p.y=leader.y;window.Atrium.constrain(p);return;}if(s.g.sea){p.x=leader.x+slot*100;p.y=leader.y+65;return;}const length=s.g.runLength||6000,direction=leader.x<length-2200?1:-1;p.x=clamp(leader.x+direction*slot*(window.FishmanPromenade?124:650),150,length-250);p.y=[350,220,470,290][slot]||350;p.motionVX=0;p.motionVY=0;}
function constrain(p,s){if(s.g.sea)return;if(indoor(s)&&window.Atrium){window.Atrium.constrain(p);return;}p.x=clamp(p.x,75,(s.g.runLength||6000)-75);p.y=clamp(p.y,170,535);}
function label(c,value,x,y,size=12,color='#fff'){c.font=`800 ${size}px system-ui`;c.textAlign='center';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#073447';c.strokeText(value,x,y);c.fillStyle=color;c.fillText(value,x,y);}
// Prepare only the current tile. Filtering once avoids a full-screen filter
// on every frame and keeps neighbouring atlas cells out of the zoomed view.
let tile;
function landscape(c,art,def){
 const x=art.width/2,y=art.height/def.rows,sx=def.cell%2*x,sy=Math.floor(def.cell/2)*y;
 if(tile?.def!==def){
  tile={def};
  try{
   const layer=document.createElement('canvas');
   layer.width=Math.min(2048,x*2);layer.height=Math.round(layer.width*y/x);
   const v=layer.getContext('2d'),w=layer.width,h=layer.height;
   v.imageSmoothingQuality='high';v.drawImage(art,sx,sy,x,y,0,0,w,h);
   const data=v.getImageData(0,0,w,h),a=data.data,src=a.slice(),stride=w*4;
   for(let j=2;j<h-2;j++)for(let i=j*stride+8;i<(j+1)*stride-8;i+=4){
    for(let k=i;k<i+3;k++){
     const avg=(src[k-8]+src[k+8]+src[k-2*stride]+src[k+2*stride])*.25;
     a[k]+=clamp((src[k]-avg)*.48,-14,14)
    }
   }
   v.putImageData(data,0,0);tile.layer=layer;
  }catch{} // Drawing the original still works if pixel reads are unavailable.
 }
 if(tile.layer)c.drawImage(tile.layer,0,TOP,1000,432*SCALE);
 else c.drawImage(art,sx,sy,x,y,0,TOP,1000,432*SCALE)
}
function render(c,dt,b=bridge){const s=b?.state();if(!enabled(s))return false;bridge=b;clock+=s.scene==='playing'?dt:0;
 if(window.Atrium?.active(s.g))return window.Atrium.render(c,s,b,clock,dt);
 if(s.g.sea)return window.Tideport.render(c,s,b,clock);
 if(window.FishmanPromenade&&!indoor(s)){
  const def=level(s);return window.FishmanPromenade.paint(c,s,b,clock,dt,def,images[def.atlas]);
 }
 const g=s.g,def=level(s),art=images[def.atlas],length=g.runLength||6000,ps=s.players;c.save();c.clearRect(0,0,1000,620);c.fillStyle='#061d32';c.fillRect(0,0,1000,620);
 const room=indoor(s),points=ps.map(p=>project(p.x,p.y,0,s)),xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const k=Math.max(room?.25:1,Math.min(Math.min(...points.map((q,i)=>focus(ps[i].x,q.z,room))),810/Math.max(1,right-left),390/Math.max(1,bottom-top)));
 const ox=clamp(500-(left+right)*k/2,1000-(room?4000:1000)*k,0);
 const oy=clamp(355-(top+bottom)*k/2,Math.min(620-TOP-(620-TOP)*k,542-bottom*k),Math.max(TOP-TOP*k,160-top*k));
 camera={k,x:ox,y:oy};
 const size=q=>Math.min(q.z,1.14/k);
 const sheet=room?inside:art;
 if(!sheet.complete||!sheet.width){label(c,'Loading the picture pathway…',500,310,24);c.restore();return true;}
 c.save();c.beginPath();c.rect(0,TOP,1000,432*SCALE);c.clip();c.translate(ox,oy);c.scale(k,k);
 if(room){
  const baseCell=[0,1,2,3,0,4,5,6,7][s.level];
  for(let i=0;i<4;i++){
   const cell=(baseCell+[0,2,5,3][i])%8;
   c.drawImage(inside,cell%2*inside.width/2,Math.floor(cell/2)*inside.height/4,inside.width/2,inside.height/4,i*1000,TOP,1000,432*SCALE);
   const found=g.rescued?.[i];label(c,found?(g.vaultWins?.[i]?'CLEARED ✓':'B · HIDDEN VAULT'):'B · RESCUE',500+i*1000,232,16,found?'#94ffbc':'#ffed97');
   if(!found){const x=i*1000+500,y=254+Math.sin(clock*4)*4;c.fillStyle='#ffae44';c.beginPath();c.ellipse(x,y,15,11,0,0,7);c.fill();label(c,'••',x,y+3,14);}
   label(c,'0'+(i+1)+'   ›',i*1000+900,323,24,'#cfffff');
  }
 }else landscape(c,art,def);
 const queue=[],add=(x,y,fn,h=0)=>{const q=project(x,y,h,s);if(q.x*k+ox<-90||q.x*k+ox>1090||q.y<TOP-60||q.y>620)return;queue.push({depth:project(x,y,0,s).y,draw:()=>fn(q,size(q))});};
 // Stable icons: never hide an unclaimed reward just because another is closer.
 const range=x=>Math.min(...ps.map(p=>Math.abs(p.x-x)));
 const near=x=>range(x)<1450;
 for(const [key,kind] of [['stars','star'],['awards','award'],['skillCrystals','skill'],['weaponPickups','weapon'],['items','item']])for(const it of g[key]||[]){
  if(it.got||!near(it.x)||(kind!=='item'&&!s.pickupVisible(it)))continue;
  add(it.x,it.y,(q,z)=>{
   const f=clamp((1450-range(it.x))/850,0,1);
   c.save();c.globalAlpha*=f;
   b.reward(c,it,kind,q,z*(kind==='star'?.67:kind==='weapon'?.86:.91)*(.58+.42*f));
   c.restore();
  });
 }
 for(const h of g.hazards||[])if(!h.defeated&&near(h.x))add(h.x,h.y,(q,z)=>{c.save();c.globalAlpha*=clamp((1450-range(h.x))/700,0,1);b.enemy(c,h,q,z);c.restore();});
 for(let mark=1;mark<4;mark++){
  const x=mark*(g.zoneWidth||1500)+85;if(!near(x))continue;const q=project(x,350,0,s),on=mark<=(g.checkpointIndex||0),r=Math.max(6/k,15*size(q));
  c.strokeStyle=on?'#97ffc6':'#ffe19b';c.fillStyle=on?'#133e35cc':'#3e381fcc';c.lineWidth=2;c.beginPath();c.ellipse(q.x,q.y,r,r*.4,0,0,7);c.fill();c.stroke();
  c.beginPath();c.moveTo(q.x,q.y-7/k);c.lineTo(q.x,q.y-22/k);c.stroke();label(c,'CP '+mark+(on?' ✓':''),q.x,q.y-27/k,10/k,on?'#aeffca':'#ffe4a3');
 }
 if(near(s.gate?.x??length-160)){
 const exit=project(s.gate?.x??length-160,s.gate?.y??350,0,s),ready=s.gateReady;
 c.strokeStyle=ready?'#b8ffff':'#ffd78b';c.lineWidth=2;c.shadowBlur=15;c.shadowColor=c.strokeStyle;c.beginPath();c.ellipse(exit.x,exit.y,Math.max(9,size(exit)*25),Math.max(4,size(exit)*10),0,0,Math.PI*2);c.stroke();c.shadowBlur=0;
 label(c,ready?'PATH OPEN →':'FINISH THE MISSION',exit.x,exit.y-22/k,11/k);
 label(c,Number.isInteger(g.pictureBossApproach)||g.wave===1?'BOSS ENTRANCE':'CONTINUE TO PART 2',exit.x,exit.y-36/k,10/k,'#cffff3');
 }
 for(const [i,p] of ps.entries())add(p.x,p.y,(q,z)=>{b.player(c,p,q,z);label(c,'P'+(i+1),q.x,q.y-68*z,Math.max(9/k,12*z),['#a4fff2','#ffe2a6','#f4beff','#aecfff'][i]);},p.jumpHeight||0);
 queue.sort((a,b)=>a.depth-b.depth);for(const q of queue)q.draw();
 // Undo camera magnification for combat art, retaining the stage's HD transform.
 c.scale(1/k,1/k);
 const screen=(x,y,h=.9)=>{const q=project(x,y,h,s);return {x:q.x*k,y:q.y*k,z:size(q)*k}};
 for(const p of [...(g.proj||[]),...(g.shots||[])]){
  const q=screen(p.x,p.y),v=screen(p.x+(p.vx||1)*.01,p.y+(p.vy||0)*.01);
  window.FishmanWeaponVisuals?.shot?.(c,{...p,x:q.x,y:q.y,vx:(v.x-q.x)*100,vy:(v.y-q.y)*100,r:(p.r||10)*q.z},clock)
 }
 for(const f of g.weaponFX||[]){
  const q=screen(f.x,f.y);
  window.FishmanWeaponVisuals?.effect?.(c,{...f,x:q.x,y:q.y,radius:(f.radius||20)*q.z,points:f.points?.map(p=>screen(p.x,p.y))},clock)
 }
 for(const p of s.particles||[]){
  const q=screen(p.x,p.y,.5),r=clamp(p.r*q.z,1,5);
  c.globalAlpha=clamp(p.life*2,0,1);c.fillStyle=p.color||'#afffff';c.fillRect(q.x,q.y,r,r)
 }
 c.globalAlpha=1;
 c.restore();
 // Slim bars outside the artwork leave the complete image visible, including the path entrance.
 c.fillStyle='#061d32';c.fillRect(0,0,1000,TOP);c.fillRect(0,620-TOP,1000,TOP);c.font='800 13px system-ui';c.fillStyle='#cdfaff';c.textAlign='left';c.fillText((def.index+1)+' / '+levels.length+' · '+(room?rooms[s.level]+' · '+Object.keys(g.rescued||{}).length+'/4 rescued':def.name).toUpperCase(),15,20);c.textAlign='right';c.fillStyle='#ffe1a0';c.fillText('♥ '+Math.ceil(g.hp||0)+' · '+(Number.isInteger(g.pictureBossApproach)?'BOSS APPROACH':'PART '+((g.wave||0)+1)+' / 2')+' · CHECKPOINT '+(g.checkpointIndex||0)+' / 3',985,20);
 // Locate the nearest missed objective even when it is behind the camera.
 const target=(g.items||[]).filter(o=>!o.got&&(o.type!=='pass'||g.captured)).sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y))[0]||s.gate;
 if(target){
  const q=project(target.x,target.y,0,s),x=q.x*k+ox,y=q.y*k+oy;
  const a=points[0],v=project(g.x+clamp(target.x-g.x,-260,260),Math.abs(target.x-g.x)>400?g.y:target.y,0,s);
  const angle=Math.atan2(v.y-a.y,v.x-a.x);
  const arrow=['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(angle*4/Math.PI))%8];
  label(c,arrow+'  '+(target===s.gate?'EXIT':target.type.toUpperCase()),893,612,13,'#ffe98c');
  if(x>15&&x<985&&y>95&&y<580)label(c,'▼',x,y-57,16,'#ffe580');
 }
 label(c,s.objective||'COMPLETE THE MISSION · FOLLOW THE PATH',500,612,11,'#e1faff');
 if(g.pictureFade>0){g.pictureFade=Math.max(0,g.pictureFade-dt);c.fillStyle='rgba(151,255,249,'+Math.min(.4,g.pictureFade*.6)+')';c.fillRect(0,TOP,1000,432*SCALE);}
 if(s.toast){c.fillStyle='#08293ddd';c.fillRect(160,TOP+8,680,27);label(c,s.toast,500,TOP+26,10);}
 const status=document.getElementById('graphics-compatibility');if(status)status.textContent='Picture pathways · '+def.name;
 c.restore();return true;
}
// Position bonuses once per stage. Mission objects retain their V16 coordinates.
function spaceLoot(s){
 const g=s.g;if(!g||g.dungeon||g.sea||g.challenge||g.arena||g.runLength!==6000)return;
 g.lootLayout=19;
 const room=g.wave===1;
 const occupied=[...g.items,...g.hazards].map(o=>({x:o.x,y:o.y}));
 for(let i=0;i<4;i++)occupied.push({x:i*1500+85,y:350});
 const map=o=>room?o:window.FishmanPromenade?{x:o.x*.67,y:o.y}:raw(o.x,o.y,s);
 const used=occupied.map(map);
 for(const key of ['weaponPickups','skillCrystals','awards','stars']){
  for(const it of g[key]||[]){
   if(it.got||it.key?.startsWith('enemy-'))continue;
   const zone=Math.floor(it.x/1500),x=zone*1500;
   let best=-Infinity,choice;
   for(let j=0;j<9;j++)for(const y of (room?[-62,85,365,635,766]:[206,282,353,428,505])){
    const v={x:x+245+j*125,y},pt=map(v);
    const gap=Math.min(...used.map(u=>(u.x-pt.x)**2+(u.y-pt.y)**2));
    const score=gap-(room?.025:.00012)*(v.x-it.x)**2;
    if(score>best){best=score;choice=v;}
   }
   Object.assign(it,choice);used.push(map(choice));
  }
 }
}
window.FishmanPicturePaths={spaceLoot,levels,image,images,enabled,touches,level,raw,project,inverse,aimAt,screenMove,constrain,move,spawn,render,jacobian,get active(){return enabled(bridge?.state());},attach(b){bridge=b;}};
})();
