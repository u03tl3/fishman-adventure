import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
import assert from 'node:assert/strict';
const window={FishmanHeroMotionV35:{step(p,x,y,dt,mode,b){
 p.x=x>0?b.maxX:b.minX;
 p.y=y>0?b.maxY:b.minY;
}}};
runInNewContext(readFileSync(new URL('../v35-future-3d/future-pathways.js',import.meta.url),'utf8'),{window,document:{getElementById:()=>null}});
const paths=window.FishmanPathways,players=Array.from({length:4},()=>({x:300,y:330})),g=players[0];
g.challenge={x:1160,y:350,final:true,hp:100,maxHp:100,def:{name:'Glowfang'}};
const state={players,g,scene:'playing',level:9};
paths.attach({state:()=>state,player(){},boss(){}});
players.forEach((p,i)=>window.FishmanHeroMotionV35.step(p,i%2?1:-1,i>1?1:-1,.016,'land',{}));
paths.render(createCanvas(1000,620).getContext('2d'),.016);
for(const p of players){
 const q=paths.project(p.x,p.y);
 assert(q.x>0&&q.x<1000&&q.y>90&&q.y<565);
 const v=paths.inverse(q.x,q.y);
 assert(Math.hypot(v.x-p.x,v.y-p.y)<.01);
}
assert.equal(Math.round(players[3].x),1540);
assert.equal(Math.round(players[3].y),675);
assert.equal(Math.round(players[0].y),25);
assert.equal(Math.round(players[0].x),60);
console.log('PASS: all four corners in frame, aim projection round-trips');
