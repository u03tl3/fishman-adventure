// Tideport and the ten long approaches share a world-space water plane.
// The camera projects the deck, bridges, characters and landmarks together.
(()=>{
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clip=(x,l,h)=>Math.max(l,Math.min(x,h));
const hues=['#57ebff','#65ffac','#ffaf62','#ec8aff','#ffe36b'];
const point=(x,y,n,name,color)=>({x,y,n,name,color});
function build(index=-1){
 const home=index<0,ports=[],roads=[],stars=[],names=window.FishmanPicturePaths.levels;
 const add=(x,y,n,name,color)=>ports.push(point(x,y,n,name,color));
 if(home){
  add(1800,1500,-1,'TIDEPORT',hues[0]);
  add(1420,1500,-2,'WORKSHOP',hues[2]);
  add(2180,1500,-3,'BOSS GAUNTLET',hues[3]);
  [[1800,1020],[1000,950],[570,1490],[1050,2090],[1800,2450],[2530,2110],[3070,1550],[2680,990],[2320,520],[1340,520]].forEach(([x,y],i)=>add(x,y,i,(i+1)+' · '+names[i].name,hues[i%5]));
  for(let i=3;i<13;i++)roads.push([i,i===12?3:i+1]);
  roads.push([0,1],[0,2],[0,3],[0,7],[1,4],[1,5],[1,6],[2,8],[2,9],[2,10],[3,11],[3,12]);
 }else{
  add(1800,5550,-1,'RETURN TO BASE',hues[0]);
  for(let i=1;i<=7;i++){
   const x=1800+Math.round(680*Math.sin(i*1.52+index*.8));
   add(x,5550-i*690,i,i===7?'CHAPTER GATE':['POWER RELAY','FREE PIP','BREAK LOCK'][(i-1)%3],hues[(index+i)%5]);
   roads.push([i-1,i]);
  }
 }
 for(const [i,j] of roads)for(const f of [.33,.67])stars.push({x:ports[i].x*(1-f)+ports[j].x*f,y:ports[i].y*(1-f)+ports[j].y*f,key:'sea-'+index+'-'+i+'-'+j+'-'+f,type:'star'});
 return {index,home,ports,roads,stars,height:home?3000:6000};
}
function move(p,dx,dy,dt,s,speed){
 const speedFactor=clip(speed*(p.hero==="fish"?2.7:2.08),410,960)/Math.max(1,Math.hypot(dx,dy));
 p.x=clip(p.x+dx*dt*speedFactor,280,3320);
 p.y=clip(p.y+dy*dt*speedFactor*1.12,250,s.g.sea.height-200);
 p.motionVX=dx*speedFactor;p.motionVY=dy*speedFactor;p.moveIntensity=Math.min(1,Math.hypot(dx,dy));
}
function nearest(g){return g.sea.ports.reduce((a,b)=>dist(g,b)<dist(g,a)?b:a);}
function target(g){const w=g.sea;return w.home?nearest(g):w.ports.find(o=>o.n>0&&!o.done);}
let inv;
function render(c,s,b,t){
 const g=s.g,w=g.sea,ps=s.players,goal=target(g),near=nearest(g);
 const X=ps.map(p=>p.x),Y=ps.map(p=>p.y);
 const mid=L=>(Math.min(...L)+Math.max(...L))/2,cx=mid(X),cy=mid(Y);
 const k=Math.min(w.vault?.75:1.05,700/(Math.max(...X)-Math.min(...X)||1),450/(Math.max(...Y)-Math.min(...Y)||1));
 function q(x,y,h=0){
  const dy=(y-cy)*k,z=k/(1-clip(dy,-1500,790)/1800);
  return {x:500+(x-cx)*z,y:350+((y-cy)*.73-h)*z,z};
 }
 inv=(x,y)=>{const a=(y-350)/(.73+(y-350)/1800);return {x:cx+(x-500)*(1-a/1800)/k,y:cy+a/k};};
 c.save();
 const grad=(a,d,y=0,z=620)=>{const f=c.createLinearGradient(0,y,0,z);f.addColorStop(0,a);f.addColorStop(1,d);return f;};
 function line(a,b,color,width){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
 function oval(p,r,fill,border,width=2){c.beginPath();c.ellipse(p.x,p.y,r*p.z,r*p.z*.64,0,0,7);c.fillStyle=fill;c.fill();if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke();}}
 function text(str,x,y,size=14,color='#efffff'){c.font='900 '+size+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#03203d';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y);}
 const theme=w.home?0:(w.index+1)%5;
 c.fillStyle=grad(['#123f87','#133573','#203872','#351959','#092261'][theme],['#02c5d5','#04a896','#0874ae','#7d49db','#1680ae'][theme]);c.fillRect(0,0,1000,620);
 const visible=(p,m=150)=>p.x>-m&&p.x<1000+m&&p.y>-m&&p.y<620+m;
 if(w.vault){
  const sheet=window.FishmanPicturePaths.images[2],cell=(w.index+g.vaultIndex+2)%8;
  if(sheet.width){c.drawImage(sheet,cell%2*sheet.width/2,Math.floor(cell/2)*sheet.height/4,sheet.width/2,sheet.height/4,0,0,1000,620);c.fillStyle='#06195166';c.fillRect(0,0,1000,620);}
 }
 for(let i=0;i<220;i++){
  const p=q(Math.floor(cx/1200)*1200+(i*721%3000)-1100,Math.floor(cy/1200)*1200+(i*163%3000)-1100);
  if(visible(p))line(p,{x:p.x+(5+i%21)*p.z,y:p.y+Math.sin(t+i)*2},'rgba(163,255,255,'+(.18+.15*Math.sin(t*2+i))+')',1.8);
 }
 c.lineCap='round';
 for(const [i,j] of w.roads){
  const a=w.ports[i],d=w.ports[j],u=q(a.x,a.y),v=q(d.x,d.y),z=(u.z+v.z)/2;
  for(const [width,col] of [[121,'#062750'],[114,'#ffc471'],[105,'#19669c'],[96,'#75fbff'],[90,'#80b7cc'],[82,'#c7eaf0']])line(u,v,col,width*z);
  for(let n=0;n<12;n++){const f=(n+t*.8)%12/12,p=q(a.x+(d.x-a.x)*f,a.y+(d.y-a.y)*f);oval(p,4,'#0aaaca');}
 }
 // City spires and luminous crystal gardens rise above the lagoons.
 for(let i=0;!w.vault&&i<128;i++){
  const x=140+i*439%3350,y=120+i*839%(w.height-180),p=q(x,y);
  if(!visible(p,210)||w.ports.some(a=>dist(a,{x,y})<292))continue;
  if(w.roads.some(([j,l])=>{const a=w.ports[j],d=w.ports[l],u=d.x-a.x,v=d.y-a.y,f=clip(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v),0,1);return Math.hypot(x-a.x-u*f,y-a.y-v*f)<155;}))continue;
  oval(p,58,'#06345d','#4af6ff');
  for(let j=-1;j<2;j++){
   const a=q(x+j*25,y),h=(j?50:98)+i%53,r=(j?13:20)*a.z,top=q(x+j*25,y,h);
   c.fillStyle=grad('#eaffff','#2363ad',top.y,a.y);c.fillRect(a.x-r,top.y,r*2,h*a.z);
   for(let l=0;l<h;l+=16)oval(q(x+j*25,y,l),r/a.z,'#145184',hues[(theme+i)%5],1);
   oval(top,r/a.z,'#b3ffff','#ffcf62');line(top,q(x+j*25,y,h+32),'#fff4ba',2);
  }
 }
 for(const o of [...w.ports].sort((a,b)=>a.y-b.y)){
  const p=q(o.x,o.y);if(!visible(p,250))continue;
  const col=o.done?'#8cff96':o.color;
  oval(q(o.x,o.y,-26),168,'#112849','#ffe599',4);oval(p,168,'#254478',col,5);oval(p,155,'#e4f2f2','#f8c460',3);
  oval(p,126,'#749ec4','#f8c460');oval(p,109,'#11365b',col,4);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6+t*.22;
   oval(q(o.x+142*Math.cos(a),o.y+142*Math.sin(a)),6,col);
  }
  oval(p,64+6*Math.sin(t*3),col+'44',col);
  for(const d of [-1,1]){
   const x=o.x+d*94,y=o.y-36;
   line(q(x,y),q(x,y,82),'#15345c',18*p.z);line(q(x,y),q(x,y,82),col,7*p.z);
   oval(q(x,y,82),12,'#fff',col);
  }
  c.beginPath();c.ellipse(p.x,p.y-52*p.z,93*p.z,99*p.z,0,Math.PI,2*Math.PI);c.strokeStyle=col;c.lineWidth=6*p.z;c.stroke();
  if(p.y>40&&(o.n!==-1||!w.home))text(o.done?'✓ ONLINE':o.name,p.x,Math.max(65,p.y-164*p.z),clip(16*p.z,11,18),col);
 }
 for(const it of g.stars)if(!it.got&&s.pickupVisible(it)){const p=q(it.x,it.y,8);if(visible(p))b.reward(c,it,'star',p,p.z);}
 for(const [list,kind] of [[g.weaponPickups,'weapon'],[g.skillCrystals,'skill']])for(const it of list||[])if(s.pickupVisible(it)){const p=q(it.x,it.y,8);if(visible(p))b.reward(c,it,kind,p,p.z);}
 for(const h of g.hazards)if(!h.defeated){const p=q(h.x,h.y);if(visible(p))b.enemy(c,h,p,p.z);}
 ps.forEach((p,i)=>{const v=q(p.x,p.y);oval(v,34,'#00304b75','#a7ffff');b.player(c,p,v,v.z);text('P'+(i+1),v.x,v.y-82*v.z,13);});
 for(const p of g.proj){const a=q(p.x,p.y,25);window.FishmanWeaponVisuals?.shot?.(c,{...p,x:a.x,y:a.y,r:p.r*a.z},t);}
 for(const f of g.weaponFX||[]){const a=q(f.x,f.y,22);window.FishmanWeaponVisuals?.effect?.(c,{...f,x:a.x,y:a.y,points:f.points?.map(p=>q(p.x,p.y,22))},t);}
 c.fillStyle='#061d39e8';c.fillRect(0,0,1000,43);
 text(w.vault?'HIDDEN VAULT  /  '+(g.vaultIndex+1):w.home?'FISHMAN BASE   /   TIDEPORT':window.FishmanPicturePaths.levels[w.index].name.toUpperCase()+'   /   '+w.ports.filter(o=>o.done).length+' OF 6',237,28,16);
 text('★ '+s.stars+'    ♥ '+g.hp,895,28,16,'#ffe384');
 const close=dist(g,near)<155;
 const hint=w.vault?(goal?'Find '+goal.name+'   ·   B to leave':'B   ·   Claim 5 stars'):close?(near.n===-1&&w.home?'↑ First mission     ← Workshop     Gauntlet →':'B  ·  '+near.name):w.home?'Explore the lagoon  ·  B at a portal':['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(Math.atan2(goal.y-g.y,goal.x-g.x)*4/Math.PI))%8]+'  '+goal.name;
 text(hint,572,28,14,'#97ffff');
 if(s.toast)text(s.toast,500,594,14);
 c.fillStyle='#001d39c9';c.fillRect(848,62,136,116);
 for(const p of w.ports){const x=852+p.x/3600*128,y=68+p.y/w.height*104;oval({x,y,z:1},p===goal?6:4,p.done?'#3aed99':p.color);if(w.home&&p.n>=0)text(p.n+1,x,y+4,10);}
 for(const p of ps)oval({x:852+p.x/3600*128,y:68+p.y/w.height*104,z:1},5,'white','#05244d');
 c.restore();return true;
}
window.Tideport={build,move,render,nearest,dist,aim:(x,y)=>inv?.(x,y)||{x:1800,y:1500}};
})();
