import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas');
process.chdir(new URL('../v35-future-3d/',import.meta.url).pathname);
const ctx={window:{},Image,document:{getElementById:()=>null}};vm.createContext(ctx);vm.runInContext(readFileSync('picture-paths.js','utf8'),ctx);const P=ctx.window.FishmanPicturePaths;await P.image.decode();
const cast={fish:'11d5a99e8bc4afb8cc5a.webp',kai:'2887a20ebc38e97e50b0.webp',roxy:'e7b76c2c7046dddd470d.png',humpty:'25d92910539bd942fedd.png'};
for(const h of Object.keys(cast)){const im=new Image();im.src='assets/'+cast[h];await im.decode();cast[h]=im;}
let s;const bridge={state:()=>s,player(c,p,q,z){const im=cast[p.hero],h=80*z,w=h*im.width/im.height;c.save();c.fillStyle='#10263688';c.beginPath();c.ellipse(q.x,q.y,w*.35,h*.07,0,0,7);c.fill();c.drawImage(im,q.x-w/2,q.y-h,w,h);c.restore();},enemy(){},reward(c,p,k,q,z){c.fillStyle='#ffda65';c.beginPath();c.arc(q.x,q.y-10*z,8*z,0,7);c.fill();}};P.attach(bridge);
let checked=0,minDet=Infinity;
for(let cell=0;cell<4;cell++){
 const g={pictureCell:cell,pictureWalk:true,runLength:6000,hero:'fish',x:200,y:350,weaponPickups:[],proj:[],weaponFX:[]};s={g,scene:'playing',level:0,players:[g],pickupVisible:()=>true};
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
console.log(`PASS ${checked} road samples: all four picture projections, positive walk mesh, direct stick directions, local aim inverses and raster rendering (minimum Jacobian ${minDet}).`);
// B queues picture transitions after per-player context is restored; it cannot change equipment.
const html=readFileSync('game.html','utf8'),src=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function weaponFire()'));
function fn(s,n){const i=s.indexOf('function '+n+'(');assert.ok(i>=0,n);let d=1,j=s.indexOf('{',i)+1;for(;d;j++){if(s[j]==='{')d++;else if(s[j]==='}')d--;}return s.slice(i,j);}
const c={g:null,scene:'playing',coopAimOverride:null,net:()=>({role:'local'}),say(){}};vm.createContext(c);vm.runInContext(src.match(/const COOP_FIELDS=([^;]+);/)[0],c);vm.runInContext(['interact','withCoopPlayer','localWith'].map(n=>fn(src,n)).join('\n'),c);
for(let seat=1;seat<=4;seat++){c.g={pictureWalk:true,pictureCell:0,runLength:6000,x:200,y:350,weapon:'rapid'};const p=seat===1?c.g:{x:200,y:350,weapon:'charge'};const run=()=>seat===1?c.interact():c.localWith(p,()=>c.interact());run();assert.equal(c.g.pictureNext,undefined);p.x=5800;run();assert.equal(c.g.pictureNext,true);assert.equal(c.g.weapon,'rapid');if(seat>1){assert.equal(p.weapon,'charge');assert.equal(c.g.x,200,'P1 is restored before a queued scene change');}}
assert.match(fn(src,'saveExpedition'),/g\.pictureWalk/,'picture walks cannot overwrite the story checkpoint');
console.log('PASS: all four seats can enter the next picture; weapon and teammate state survive B; saved story checkpoint is protected.');
// Real movement integration stays responsive at both edges and stops immediately.
let moves=0;for(let cell=0;cell<4;cell++)for(const x of [400,1400,2400,3400,4400,5400])for(const y of [170,350,535])for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const p={x,y,hero:'roxy'},s={g:{runLength:6000,pictureCell:cell},scene:'playing'};const a=P.project(p.x,p.y,0,s),v=P.screenMove(dx,dy,p,s);P.move(p,v.x,v.y,.025,252,s);const b=P.project(p.x,p.y,0,s);assert.ok((b.x-a.x)*dx+(b.y-a.y)*dy>=-.00001,'edge contact never reverses movement');const stop={x:p.x,y:p.y};P.move(p,0,0,.033,252,s);assert.equal(p.x,stop.x);assert.equal(p.y,stop.y);assert.equal(p.motionVX,0);moves++;
}
console.log(`PASS ${moves} movement integrations: edge sliding never reverses input and release stops immediately.`);
