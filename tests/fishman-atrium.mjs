import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas');
process.chdir(new URL('../v35-future-3d/',import.meta.url).pathname);
const c={window:{},Image,document:{getElementById:()=>null}};vm.createContext(c);
for(const p of ['harbor.js','picture-paths.js','atrium.js'])vm.runInContext(read(p,'utf8'),c);
const T=c.window.Tideport,P=c.window.FishmanPicturePaths,A=c.window.Atrium;
const canvas=createCanvas(1000,620),ctx=canvas.getContext('2d');
const g={x:1800,y:1500,hp:6,hero:'fish',proj:[],hazards:[],runLength:6000,wave:1,items:[]},s={g,scene:'playing',level:0,players:[g],stars:0,pickupVisible:()=>true};
const im=new Image();im.src='assets/11d5a99e8bc4afb8cc5a.webp';await im.decode();
const b={state:()=>s,player(c,p,q,z){assert.ok(q.x>=50&&q.x<=950&&q.y>80&&q.y<550);c.drawImage(im,q.x-23*z,q.y-80*z,46*z,80*z)},reward(c,it,kind,q,z){c.fillStyle='yellow';c.fillRect(q.x-12*z,q.y-20*z,24*z,24*z);}};
P.attach(b);
function shot(name){P.render(ctx,.016,b);write('/tmp/'+name+'.jpg',canvas.toBuffer('image/jpeg'));}
g.sea=T.build();g.stars=g.sea.stars;shot('base19');
delete g.sea;g.stars=[];g.x=750;g.y=390;shot('hall19');
for(let i=0;i<48;i++)P.move(g,0,-1,.02,252,s);
assert.ok(g.deckHeight>130);shot('ramp19');
g.x=1520;g.y=350;shot('bridge19');
for(let i=0;i<4;i++){A.rotate();P.render(ctx,1,b);for(const y of [-360,-210,0,350,620,890,1080]){
 g.x=750;g.y=y;P.render(ctx,.1,b);const a=P.aimAt(500,336,g,s);assert.ok(Math.hypot(a.x-g.x,a.y-g.y)<.2,JSON.stringify([i,y,a]));}}
for(const level of [0,1,2,3,5,6,7,8]){
 s.level=level;g.x=90;g.y=350;
 for(let j=0;j<500;j++)P.move(g,1,0,.02,252,s);
 assert.equal(g.x,5925);
}
console.log('PASS 8 interior traversals, ramp elevation, four camera angles and inverse projection.');
