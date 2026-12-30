import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas');
process.chdir(new URL('../v35-future-3d/',import.meta.url).pathname);
const ctx={window:{},Image,document:{getElementById:()=>null}};vm.createContext(ctx);vm.runInContext(readFileSync('picture-paths.js','utf8'),ctx);const P=ctx.window.FishmanPicturePaths;await Promise.all(P.images.map(im=>im.decode()));
const cast={fish:'11d5a99e8bc4afb8cc5a.webp',kai:'2887a20ebc38e97e50b0.webp',roxy:'e7b76c2c7046dddd470d.png',humpty:'25d92910539bd942fedd.png'};
for(const h of Object.keys(cast)){const im=new Image();im.src='assets/'+cast[h];await im.decode();cast[h]=im;}
let s;const bridge={state:()=>s,player(c,p,q,z){const im=cast[p.hero],h=80*z,w=h*im.width/im.height;c.save();c.fillStyle='#10263688';c.beginPath();c.ellipse(q.x,q.y,w*.35,h*.07,0,0,7);c.fill();c.drawImage(im,q.x-w/2,q.y-h,w,h);c.restore();},enemy(){},reward(c,p,k,q,z){c.fillStyle='#ffda65';c.beginPath();c.arc(q.x,q.y-10*z,8*z,0,7);c.fill();}};P.attach(bridge);
let checked=0,minDet=Infinity;
for(let cell=0;cell<P.levels.length;cell++){
 const g={pictureLevel:cell,hp:6,wave:0,runLength:6000,hero:'fish',x:200,y:350,weaponPickups:[],proj:[],weaponFX:[]};s={g,scene:'playing',level:0,players:[g],pickupVisible:()=>true};
 for(let x=100;x<=5900;x+=23)for(const y of [180,280,350,450,525]){
  const j=P.jacobian(x,y,s),det=j.a*j.d-j.b*j.c;minDet=Math.min(minDet,det);assert.ok(det>0,`${cell}: road fold at ${x}, ${y}: ${det}`);
  const q=P.project(x,y,0,s);assert.ok(q.x>=0&&q.x<=1000&&q.y>=29&&q.y<=598,`feet stay in picture ${cell} at ${x},${y}: ${JSON.stringify(q)}`);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const v=P.screenMove(dx,dy,{x,y},s),after=P.project(x+v.x*.01,y+v.y*.01,0,s),dot=(after.x-q.x)*dx+(after.y-q.y)*dy,cross=(after.x-q.x)*dy-(after.y-q.y)*dx;assert.ok(dot>0,'movement must agree with the stick');assert.ok(Math.abs(cross)<dot*.02,`screen direction ${cell}:${x},${y} ${dx},${dy}; cross/dot=${cross/dot}`);}
  const inv=P.inverse(q.x,q.y,{x,y},s);assert.ok(Math.hypot(inv.x-x,inv.y-y)<.02,'local aim round-trip');checked++;
 }
 const canvas=createCanvas(1000,620),c=canvas.getContext('2d');
 s.players=[g,...['kai','roxy','humpty'].map((hero,i)=>({x:400+i*1000,y:330+i*30,hero}))];
 assert.equal(P.render(c,.016,bridge),true);writeFileSync('/tmp/fishman-picture-level-'+cell+'.png',canvas.toBuffer('image/png'));
 // A diagnostic overlay on the real game render, used only to inspect the walk mesh.
 c.strokeStyle='#ff3dcc';c.lineWidth=1.5;for(const y of [170,350,535]){c.beginPath();for(let x=75;x<5925;x+=8){const p=P.project(x,y,0,s);x===75?c.moveTo(p.x,p.y):c.lineTo(p.x,p.y);}c.stroke();}
 writeFileSync('/tmp/fishman-picture-route-'+cell+'.png',canvas.toBuffer('image/png'));
}
console.log(`PASS ${checked} road samples: all ten picture projections, positive walk mesh, direct stick directions, local aim inverses and raster rendering (minimum Jacobian ${minDet}).`);
// Real movement integration stays responsive at both edges and stops immediately.
let moves=0;for(let cell=0;cell<P.levels.length;cell++)for(const x of [400,1400,2400,3400,4400,5400])for(const y of [170,350,535])for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const p={x,y,hero:'roxy'},s={g:{runLength:6000,pictureLevel:cell},scene:'playing'};const a=P.project(p.x,p.y,0,s),v=P.screenMove(dx,dy,p,s);P.move(p,v.x,v.y,.025,252,s);const b=P.project(p.x,p.y,0,s);assert.ok((b.x-a.x)*dx+(b.y-a.y)*dy>=-.00001,'edge contact never reverses movement');const stop={x:p.x,y:p.y};P.move(p,0,0,.033,252,s);assert.equal(p.x,stop.x);assert.equal(p.y,stop.y);assert.equal(p.motionVX,0);moves++;
}
console.log(`PASS ${moves} movement integrations: edge sliding never reverses input and release stops immediately.`);
let visible=0;
const hallCanvas=createCanvas(1000,620),hallCtx=hallCanvas.getContext('2d');
for(const level of [0,1,2,3,5,6,7,8])for(const x of [180,750,2230,3750,5250,5870]){
 const g={x,y:350,wave:1,runLength:6000};s={g,level,players:[g],scene:'playing'};
 P.render(hallCtx,.01,{state:()=>s,player(ctx,p,q,z){
  const a=ctx.getTransform(),px=q.x*a.a+a.e,py=q.y*a.d+a.f,w=P.aimAt(px,py,g,s);
  assert.ok(px>=0&&px<=1000&&py>0&&py<620);assert.ok(Math.hypot(w.x-g.x,w.y-g.y)<.05);visible++;
 }});
}
assert.equal(visible,48);console.log('PASS 48 indoor positions, visible hero and camera-relative aim.');
