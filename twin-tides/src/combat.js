modules.combat=(()=>{
// v35's six weapon families and four signature powers, adapted to the open sea.
const weapons=['basic','rapid','spread','charge','homing','electric'];
const labels={basic:'Bubble Blaster',rapid:'Rapid Blaster',spread:'Triple Barrel',charge:'Charge Cannon',homing:'Homing Pod',electric:'Electric Arc'};
const colors={basic:0x79f4fa,rapid:0x37e9ff,spread:0xffac57,charge:0xd9a0ff,homing:0x7bf7a4,electric:0xffeb73};
const skills=['Bubble Dome','Time Flask','Thunder Roar','Shell Dash'];
const passives=['Wave Glide · every fourth shot splits','Target Scan · every third shot pierces','Ember Trail · moving burns nearby foes','Momentum Roll · dash through enemies'];
const champions=[
 {id:'champ-rapid',name:'Pulse Claw',kind:'crab',x:32,z:49,hp:30,weapon:'rapid'},
 {id:'champ-spread',name:'Fan Jelly',kind:'jelly',x:-23,z:-13,hp:34,weapon:'spread'},
 {id:'champ-charge',name:'Plasma Urchin',kind:'urchin',x:-83,z:-71,hp:44,weapon:'charge'},
 {id:'champ-homing',name:'Rocket Claw',kind:'crab',x:71,z:58,hp:38,weapon:'homing'},
 {id:'champ-electric',name:'Storm Jelly',kind:'jelly',x:32,z:-24,hp:42,weapon:'electric'}
];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),limit=(v,a,b)=>Math.max(a,Math.min(b,v));
function freshArmory(){return {weapon:'basic',owned:['basic'],levels:Object.fromEntries(weapons.map(w=>[w,1])),skill:1}}
function cleanArmory(value){
 return [0,1].map(i=>{
  const a=value?.[i],out=freshArmory();
  if(!a||typeof a!=='object')return out;
  out.owned=['basic',...new Set((Array.isArray(a.owned)?a.owned:[]).filter(w=>weapons.includes(w)&&w!=='basic'))];
  if(out.owned.includes(a.weapon))out.weapon=a.weapon;
  for(const w of weapons)if(Number.isInteger(a.levels?.[w]))out.levels[w]=limit(a.levels[w],1,5);
  if(Number.isInteger(a.skill))out.skill=limit(a.skill,1,5);
  return out
 })
}
function cleanDrops(value){
 if(!Array.isArray(value))return [];
 const seen=new Set();
 return value.filter(d=>d&&champions.some(c=>c.id===d.id)&&!seen.has(d.id)&&seen.add(d.id)&&Array.isArray(d.got)&&d.got.length===2&&d.got.every(v=>typeof v==='boolean')).slice(0,5).map(d=>({id:d.id,got:[...d.got]}))
}
const methods={
 initCombat(){
  this.s.armory=cleanArmory(this.s.armory);this.s.drops=cleanDrops(this.s.drops);
  this.s.medals=Array.isArray(this.s.medals)?[...new Set(this.s.medals.filter(id=>champions.some(c=>c.id===id)))]:[];
  this.s.weaponMilestones=limit(Number.isInteger(this.s.weaponMilestones)?this.s.weaponMilestones:Math.floor(this.s.shells.length/5),0,8);
  this.zones=[];this.streak=0;this.streakTime=0;
  this.party.forEach(p=>{p.skillCd=0;p.guard=0;p.charge=0;p.shots=0});
  for(const c of champions){
   if(this.s.defeated.includes(c.id)&&!this.s.drops.some(d=>d.id===c.id))this.s.drops.push({id:c.id,got:[false,false]});
   const e=this.spawn(c.id,c.kind,c.x,c.z,c.hp,0,'',1.55);
   if(e){e.champion=c.weapon;e.title=c.name}
  }
 },
 armory(p){return this.s.armory[p.id]},
 cycleWeapon(p){
  const a=this.armory(p);a.weapon=a.owned[(a.owned.indexOf(a.weapon)+1)%a.owned.length];p.fireCd=0;p.charge=0;
  this.notice('P'+(p.id+1)+' · '+labels[a.weapon]+' Lv.'+a.levels[a.weapon]);this.checkpoint()
 },
 castSkill(p){
  if(p.skillCd>0)return;
  const lv=this.armory(p).skill;
  p.skillCd=[13,15,12,10][p.kind]-(lv-1)*1.1;
  if(p.kind===0){
   p.guard=4+lv*.3;this.zones.push({kind:'dome',x:p.x,z:p.z,r:4.7,life:p.guard,max:p.guard,owner:p.id});
  }else if(p.kind===1){
   const target=this.nearest(p,this.enemies.filter(e=>e.hp>0));
   const at=target&&dist(target,p)<18?target:{x:p.x+Math.sin(p.angle)*6,z:p.z+Math.cos(p.angle)*6};
   this.zones.push({kind:'freeze',x:at.x,z:at.z,r:5.7,life:4+lv*.3,max:4+lv*.3,owner:p.id});
   for(const e of this.enemies)if(e.hp>0&&dist(e,at)<5.7){this.hurt(e,3+lv);e.frozen=3+lv*.4}
  }else if(p.kind===2){
   this.zones.push({kind:'roar',x:p.x,z:p.z,r:8,life:.7,max:.7,owner:p.id});
   for(const e of [...this.enemies])if(e.hp>0&&dist(e,p)<8){this.hurt(e,5+lv*1.6);e.frozen=1.6;if(!e.boss){const d=Math.max(.1,dist(e,p));e.x+=(e.x-p.x)*3/d;e.z+=(e.z-p.z)*3/d}}
   this.bullets=this.bullets.filter(b=>!b.evil||dist(b,p)>8);
  }else{
   p.dash=1.05;p.dashCd=1.2;p.dx=Math.sin(p.angle);p.dz=Math.cos(p.angle);p.guard=1.2;p.shellDash=1.05;p.dashHits=new Set();
  }
  this.effect('twin',p.x,p.z);this.notice('P'+(p.id+1)+' · '+skills[p.kind]+'!')
 },
 combatFire(p,input,dt,mag){
  p.skillCd=Math.max(0,(p.skillCd||0)-dt);p.guard=Math.max(0,(p.guard||0)-dt);p.shellDash=Math.max(0,(p.shellDash||0)-dt);
  if(input.cycle)this.cycleWeapon(p);
  if(input.skill)this.castSkill(p);
  const arm=this.armory(p),w=arm.weapon,lv=arm.levels[w];
  if(w==='charge'){
   if(input.fire&&p.fireCd<=0){p.charge=Math.min(1.45,(p.charge||0)+dt);p.arm=.16;}
   if(p.charge>0&&(!input.fire||p.charge>=1.45)&&p.fireCd<=0){const charge=p.charge;p.charge=0;this.fireWeapon(p,w,lv,mag,charge)}
  }else if(input.fire&&p.fireCd<=0)this.fireWeapon(p,w,lv,mag,0);
  // Native character talents from v35 remain useful with every weapon.
  if(p.kind===0&&p.y<.46&&mag>.1){p.vx*=1+dt*1.1;p.vz*=1+dt*1.1}
  if(p.kind===2&&mag>.45){
   p.ember=(p.ember||0)-dt;
   if(p.ember<=0){p.ember=.22;this.zones.push({kind:'ember',x:p.x,z:p.z,r:1.55,life:1.6,max:1.6,owner:p.id})}
  }
  if(p.dash>0&&(p.kind===3||p.shellDash>0)){
   p.dashHits??=new Set();
   for(const e of [...this.enemies])if(e.hp>0&&dist(p,e)<2.4&&!p.dashHits.has(e)){p.dashHits.add(e);this.hurt(e,p.shellDash>0?7+arm.skill*2:4)}
  }else p.dashHits=null;
 },
 fireWeapon(p,w,lv,mag,charge){
  const alive=this.enemies.filter(e=>e.hp>0&&!(e.kind==='titan'&&e.stage===1&&this.hasVines()));
  const target=this.nearest(p,alive),locked=target&&dist(p,target)<25;
  const a=locked?Math.atan2(target.x-p.x,target.z-p.z):p.angle;
  if(mag<.12)p.angle=a;
  p.shots=(p.shots||0)+1;p.arm=.20;
  const boost=this.s.progress[2]===3?.65:0;
  const damage=([1.5,2.1,1.3,2.2][p.kind]+boost+.32*(lv-1));
  p.fireCd=({basic:.30,rapid:.12,spread:.48,charge:1.05,homing:.64,electric:.78})[w]*(this.surge>0?.52:1);
  const core={x:p.x,z:p.z,y:p.y+1.25,color:colors[w],damage,owner:p.kind,seat:p.id,weapon:w,level:lv,age:0,life:1.05,seek:false,target:locked?target:null,hitIds:[]};
  if(w==='electric'){
   if(!locked){this.zones.push({kind:'arc',x:p.x,z:p.z,toX:p.x+Math.sin(a)*8,toZ:p.z+Math.cos(a)*8,r:1,life:.22,max:.22});return}
   let at=p,used=new Set();
   for(let i=0;i<2+Math.floor(lv*.8);i++){
    const e=this.nearest(at,alive.filter(e=>e.hp>0&&!used.has(e)&&dist(e,at)<(i?7:25)));if(!e)break;
    used.add(e);this.zones.push({kind:'arc',x:at.x,z:at.z,toX:e.x,toZ:e.z,r:1,life:.25,max:.25});
    this.hurt(e,damage*(i?.7:2.2));e.frozen=Math.max(e.frozen||0,.25);at=e
   }
  }else{
   let count=1,spread=.14,speed=29;
   if(w==='basic')count=lv>=5?3:lv>=3?2:1;
   if(w==='basic'&&this.s.progress[1]===3)count=Math.max(3,count);
   if(p.kind===0&&p.shots%4===0)count+=2;
   if(w==='rapid'){count=lv>=3?3:2;spread=.055;speed=46;core.damage*=.50;core.pierce=lv===5?3:1;core.life=.65}
   if(w==='spread'){count=lv>=5?9:lv>=3?7:5;spread=.18;speed=26;core.damage*=.55;core.life=.55}
   if(w==='homing'){count=lv>=5?4:lv>=3?3:2;spread=.3;speed=20;core.seek=true;core.life=2;core.splash=2.2+lv*.25}
   if(w==='charge'){count=1;speed=22;core.damage*=2+charge*3;core.size=.45+charge*.55;core.splash=2+charge*3;core.life=1.5}
   if(w==='basic'&&lv===5)core.splash=2.4;
   if(p.kind===1&&p.shots%3===0){core.pierce=Math.max(3,core.pierce||0);core.damage*=1.35}
   if(p.kind===3){core.seek=true;core.life*=1.2}
   for(let i=0;i<count;i++){
    const offset=(i-(count-1)/2)*spread;
    this.bullets.push({...core,hitIds:[],dx:Math.sin(a+offset)*speed,dz:Math.cos(a+offset)*speed})
   }
  }
  this.effect('fire',p.x,p.z)
 },
 combatImpact(b,e){
  this.hurt(e,b.damage);
  const splash=b.splash||(b.owner===1?3.5:0);
  if(splash){
   for(const other of [...this.enemies])if(other!==e&&other.hp>0&&dist(other,e)<splash)this.hurt(other,b.damage*.55);
   this.zones.push({kind:'blast',x:e.x,z:e.z,r:splash,life:.28,max:.28,color:b.color});
  }
  this.effect('splash',e.x,e.z)
 },
 championDrop(e){
  this.streak=this.streakTime>0?this.streak+1:1;this.streakTime=5;
  if(this.streak>=3){this.chargeWave(5);this.notice(this.streak+'-hit team streak! Twin Tide bonus')}
  if(!e.champion)return;
  if(!this.s.medals.includes(e.id))this.s.medals.push(e.id);
  let drop=this.s.drops.find(d=>d.id===e.id);
  if(!drop){drop={id:e.id,got:[false,false]};this.s.drops.push(drop)}
  else drop.got=[false,false];
  this.notice(e.title+' defeated! Pick up your own glowing weapon.');
 },
 rewardPrompt(){
  for(const c of champions){
   const reward=this.s.drops.find(d=>d.id===c.id);
   if(reward?.got.every(Boolean)&&!this.enemies.some(e=>e.id===c.id&&e.hp>0)&&this.near(c,3.8))return ['champion','Replay '+c.name+' · weapon upgrade',c.id]
  }
  return null
 },
 retryChampion(id){
  const c=champions.find(c=>c.id===id);if(!c)return;
  if(this.enemies.some(e=>e.id===id&&e.hp>0))return;
  const drop=this.s.drops.find(d=>d.id===id);if(!drop?.got.every(Boolean))return;
  this.s.defeated=this.s.defeated.filter(x=>x!==id);this.s.drops=this.s.drops.filter(d=>d.id!==id);
  this.enemies=this.enemies.filter(e=>e.id!==id);
  const e=this.spawn(c.id,c.kind,c.x,c.z,c.hp+12,0,'',1.55);e.champion=c.weapon;e.title=c.name;
  this.immune=2;this.notice(c.name+' rematch! Watch the warning circles.');this.checkpoint()
 },
 combatStep(dt){
  this.streakTime=Math.max(0,this.streakTime-dt);
  for(const zone of this.zones){
   zone.life-=dt;
   if(zone.kind==='dome'){
    const p=this.party[zone.owner];zone.x=p.x;zone.z=p.z;
    for(const friend of this.party)if(dist(friend,zone)<zone.r)friend.guard=Math.max(friend.guard||0,.15);
    this.bullets=this.bullets.filter(b=>!b.evil||dist(b,zone)>zone.r);
   }
   if(zone.kind==='freeze')for(const e of this.enemies)if(e.hp>0&&dist(e,zone)<zone.r)e.frozen=Math.max(e.frozen||0,.22);
   if(zone.kind==='ember')for(const e of [...this.enemies])if(e.hp>0&&dist(e,zone)<zone.r)this.hurt(e,dt*.7);
  }
  this.zones=this.zones.filter(z=>z.life>0);
  for(const d of this.s.drops){
   const c=champions.find(c=>c.id===d.id);
   this.party.forEach(p=>{
    const point={x:c.x+(p.id?1.7:-1.7),z:c.z};
    if(d.got[p.id]||dist(p,point)>2.0||Math.abs(p.y-modules.ocean.surface(point.x,point.z))>2)return;
    d.got[p.id]=true;const a=this.armory(p),newWeapon=!a.owned.includes(c.weapon);
    if(newWeapon){a.owned.push(c.weapon);a.weapon=c.weapon}else a.levels[c.weapon]=Math.min(5,a.levels[c.weapon]+1);
    a.skill=Math.min(5,1+Math.floor((a.owned.length-1)/2));
    this.effect('shell',point.x,point.z);this.notice('P'+(p.id+1)+' · '+labels[c.weapon]+' Lv.'+a.levels[c.weapon]+'!');this.checkpoint()
   })
  }
  if(this.hunt&&this.s.drops.find(d=>d.id===this.hunt)?.got.every(Boolean))this.hunt=null;
  const milestone=Math.floor(this.s.shells.length/5);
  if(milestone>this.s.weaponMilestones){
   const add=milestone-this.s.weaponMilestones;this.s.weaponMilestones=milestone;
   for(const a of this.s.armory)a.levels[a.weapon]=Math.min(5,a.levels[a.weapon]+add);
   this.notice('Shell bonus! Both equipped weapons upgraded.');this.checkpoint()
  }
 }
};
return {weapons,labels,colors,skills,passives,champions,cleanArmory,cleanDrops,methods}
})();
