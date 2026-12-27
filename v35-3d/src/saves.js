modules.saves=(()=>{
const {combat}=modules.combat;
// Only copy recognised fields out of a local Fishman V35 3D backup.
function readSave(data){
 const id=x=>Number.isInteger(x)&&x>=0&&x<=17;
 const point=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)&&Math.abs(a[0])<=300&&Math.abs(a[1])<=300;
 const check=(v)=>{if(!v)throw new Error('Unrecognised Fishman V35 3D save')};
 check(data?.version===2&&point(data.pos)&&(!data.other||point(data.other)));
 check([1,2,3].includes(data.partner)&&Number.isInteger(data.hp)&&data.hp>0&&data.hp<=19);
 check(Array.isArray(data.progress)&&[10,18].includes(data.progress.length)&&data.progress.every(a=>[0,1,2,3].includes(a)));
 check(Array.isArray(data.visited)&&data.visited.length===data.progress.length&&data.visited.every(a=>typeof a==='boolean'));
 check(Array.isArray(data.shells)&&data.shells.every(a=>Number.isInteger(a)&&a>=0&&a<74)&&new Set(data.shells).size===data.shells.length);
 check(Array.isArray(data.defeated)&&data.defeated.length<200&&data.defeated.every(a=>typeof a==='string'&&/^[a-z0-9-]{1,28}$/.test(a)));
 check(id(data.tracked)&&[0,1,2].includes(data.choice)&&Number.isFinite(data.best)&&data.best>=0&&data.best<=26&&Number.isFinite(data.meter)&&data.meter>=0&&data.meter<=100);
 check(!data.pup||point([data.pup.x,data.pup.z]));
 const flags={};
 for(const attr of ['phase','storm'])if([0,1,2].includes(data.flags?.[attr]))flags[attr]=data.flags[attr];
 if(data.flags?.read===true)flags.read=true;
 const {pos,other,partner,hp,progress,visited,shells,defeated,tracked,choice,best,meter}=data;
 return {campaign:modules.campaign?.clean(data.campaign),version:2,pos,other,partner,hp,progress,visited,shells,defeated,tracked,choice,best,meter,flags,
  voyages:modules.expeditions.clean(data.voyages),reactions:Array.isArray(data.reactions)?data.reactions.filter(x=>['storm','shatter','spiral'].includes(x)):[],
  waypoint:point([data.waypoint?.x,data.waypoint?.z])?{x:data.waypoint.x,z:data.waypoint.z}:null,
  phases:Array.from({length:4},(_,i)=>[1,2].includes(data.phases?.[i])?data.phases[i]:0),
  mastery:combat.cleanMastery(data.mastery),armory:combat.cleanArmory(data.armory),drops:combat.cleanDrops(data.drops),medals:Array.isArray(data.medals)?data.medals.filter(id=>combat.champions.some(c=>c.id===id)):[],weaponMilestones:Number.isInteger(data.weaponMilestones)?Math.max(0,Math.min(14,data.weaponMilestones)):Math.floor(data.shells.length/5),
  pup:data.pup?{x:data.pup.x,z:data.pup.z}:null,pipLeader:data.pipLeader===1?1:0,pin:id(data.pin)?data.pin:null}
}


return {readSave}})();
