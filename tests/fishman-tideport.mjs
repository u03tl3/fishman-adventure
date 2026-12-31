import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas');
process.chdir(new URL('../v35-future-3d/',import.meta.url).pathname);
const c={window:{},Image,document:{getElementById:()=>null}};vm.createContext(c);
for(const p of ['harbor.js','picture-paths.js'])vm.runInContext(read(p,'utf8'),c);
const T=c.window.Tideport,P=c.window.FishmanPicturePaths;
await Promise.all(P.images.map(im=>im.decode()));
const canvas=createCanvas(1000,620),ctx=canvas.getContext('2d');
const g={x:1800,y:1500,hp:6,hero:'fish',proj:[],hazards:[],runLength:6000,wave:0},s={g,scene:'playing',level:0,players:[g],stars:0,pickupVisible:()=>true};
let seen=0;
const b={state:()=>s,player(c,p,q,z){const m=c.getTransform(),x=q.x*m.a+m.e,y=q.y*m.d+m.f;assert.ok(x>25&&x<975&&y>95&&y<560,JSON.stringify([x,y,p.x,p.y]));seen++;c.fillStyle='#ff9580';c.fillRect(q.x-20*z,q.y-66*z,40*z,66*z)},reward(c,it,kind,q,z){c.fillStyle='yellow';c.fillRect(q.x-12*z,q.y-20*z,24*z,24*z);}};
P.attach(b);
for(let index=-1;index<10;index++){
 const w=T.build(index);g.sea=w;g.stars=w.stars;
 for(const o of w.ports){
  g.x=o.x;g.y=o.y;assert.equal(T.nearest(g),o);P.render(ctx,.016,b);
  if(index===-1&&o.n===-1)write('/tmp/base.png',canvas.toBuffer('image/png'));
  const a=T.aim(500,350);assert.ok(Math.hypot(a.x-g.x,a.y-g.y)<.01);
 }
}
delete g.sea;g.stars=[];g.items=[[327,267],[644,453],[927,240],[1167,447]].map(([x,y])=>({x,y,type:'flask'}));
for(let i=0;i<10;i++){
 s.level=i;
 for(const x of [112,1000,3000,5000,5890])for(const y of [170,350,535]){
  g.x=x;g.y=y;P.render(ctx,.016,b);
  assert.ok(P.touches(g,{x:x+30,y},54,s));assert.ok(!P.touches(g,{x:x+500,y},54,s));
  if(!i&&x===112&&y===350)write('/tmp/path.png',canvas.toBuffer('image/png'));
 }
}
console.log('PASS',seen,'camera checks including every portal');
