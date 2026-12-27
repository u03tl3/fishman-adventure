modules.pads=(()=>{
// Device identities stay in the same slot when a partner disconnects.
const label=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→'];
const padButton=(a)=>'<i class="xp xp'+a+'">'+a+'</i>';
const caps=a=>a.map(([name,act])=>'<span>'+padButton(name)+act+'</span>').join('');
const zone=(x=0,z=0)=>{
 const d=Math.hypot(x,z);
 if(d<.19)return [0,0];
 const m=(Math.min(1,d)-.19)/(.81*d);return [x*m,z*m]
};
class TwinPads{
 constructor(swap=false,config=[]){
  this.config=[0,1].map(i=>({profile:[0,1,2].includes(config?.[i]?.profile)?config[i].profile:0,map:config?.[i]?.map&&typeof config[i].map==='object'?Object.fromEntries(Object.entries(config[i].map).filter(([a,b])=>Number.isInteger(+a)&&+a>=0&&+a<16&&Number.isInteger(b)&&b>=0&&b<40)): {}}));
  this.slots=[null,null];this.previous=new Map();this.swap=swap;this.removed=[];this.active=false;
 }
 switch(){
  this.swap=!this.swap;
  this.slots.reverse();this.config.reverse()
 }
 read(pads){
  const found=Array.from(pads||[]).filter(p=>p&&p.connected!==false&&p.axes?.length>=2&&p.buttons?.length>=4);
  this.removed=[];this.active=false;
  for(let i=0;i<2;i++){
   const index=this.slots[i];
   if(index!==null&&!found.some(p=>p.index===index)){
    this.slots[i]=null;this.previous.delete(index);this.removed.push(i)
   }
  }
  for(const p of found){
   if(this.slots.includes(p.index))continue;
   const i=this.swap?this.slots.lastIndexOf(null):this.slots.indexOf(null);
   if(i<0)break;this.slots[i]=p.index
  }
  return this.slots.map((index,seat)=>{
   if(index===null)return null;
   const g=found.find(p=>p.index===index),old=this.previous.get(index)||{};
   const raw=Array.from(g.buttons,b=>!!b?.pressed||(b?.value||0)>.54),config=this.config[seat];
   const claimed=new Set(Object.values(config.map));
   const down=Array.from({length:16},(_,i)=>config.map[i]!==undefined?!!raw[config.map[i]]:claimed.has(i)?false:!!raw[i]),hit=down.map((b,i)=>b&&!old.down?.[i]);
   let [x,z]=zone(g.axes[0],g.axes[1]);
   if(config.profile===1)[x,z]=[-z,x];
   if(config.profile===2)[x,z]=[z,-x];
   const [turn,look]=config.profile?[0,0]:zone(g.axes[2],g.axes[3]);
   const axis=Math.abs(x)>Math.abs(z)?x:z,stick=axis>.62?1:axis<-.62?-1:0;
   const dir=hit[12]||hit[14]?-1:hit[13]||hit[15]?1:stick!==old.stick?stick:0;
   this.previous.set(index,{down,stick});
   if(x||z||turn||look||hit.some(Boolean))this.active=true;
   return {g,index,x,z,turn,look,hit,down,dir,newDevice:!old.down}
  })
 }
}
function translatePad(p){
 return {x:p?.x||0,z:p?.z||0,fire:!!(p?.down[2]||p?.down[7]),jump:!!p?.hit[0],skill:!!p?.hit[6],cycle:!!(p?.hit[10]||p?.hit[14]||p?.hit[15]),dash:!!p?.hit[1],use:!!p?.hit[3],link:!!p?.hit[4],recall:!!p?.hit[5]}
}
function vibrate(pads,strength=.34,duration=110){
 for(const p of pads)try{
  const a=p?.g?.vibrationActuator;
  if(a?.playEffect)a.playEffect('dual-rumble',{duration,startDelay:0,strongMagnitude:strength*.76,weakMagnitude:strength})?.catch(()=>{})
 }catch{}
}
function padDiagram(id){
 const cap=(x,y,n,colour='#eef9fe',r=10)=>'<g data-b="'+n+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#0c1a32" stroke="'+colour+'" stroke-width="1.5"/><text x="'+x+'" y="'+(y+.6)+'" fill="'+colour+'" stroke="none">'+label[n]+'</text></g>';
 return '<svg class="padDiagram" id="pad'+id+'" viewBox="0 0 270 164" aria-hidden="true">'+
 '<rect x="36" width="57" y="12" height="22" rx="9" fill="#7287a1"/><rect x="177" width="57" y="12" height="22" rx="9" fill="#7287a1"/>'+
 '<path d="M56 19 Q35 18 24 48 Q9 89 6 129 C3 152 22 161 39 146 L71 112 Q93 106 135 107 Q177 106 199 112 L231 146 C248 161 267 152 264 129 Q261 89 246 48 Q235 18 214 19 Q135 26 56 19Z" fill="#142d49" stroke="#90cce4" stroke-width="2"/>'+
 '<path d="M21 112 Q33 36 56 32 L211 32 Q236 36 248 112 Q227 87 199 103 Q135 94 71 103 Q43 87 21 112Z" fill="#284961" stroke="none"/>'+
 [[62,60],[169,92]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="20" fill="#0c192c" stroke="#799cb7"/><g data-s="'+i+'"><circle cx="'+x+'" cy="'+y+'" r="14" fill="#28425d" stroke="#c7eaff" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="10" stroke="#7899b2" stroke-width="1"/></g>').join('')+
 '<path d="M91 76h10v11h11v10h-11v11H91V97H80V87h11Z" fill="#0d1d30" stroke="#9ebedc" stroke-width="1.6"/>'+
 cap(210,79,0,'#83ec64')+cap(229,60,1,'#ff746d')+cap(191,60,2,'#50c0ff')+cap(210,41,3,'#ffde52')+
 '<circle cx="135" cy="43" r="10" fill="#70f7fc" stroke="none"/><path d="M130 43h10m-5-5v10" stroke="#0f3955" stroke-width="2.6"/><path d="M110 64h12m26 0h12" stroke="#cae0ed" stroke-width="6"/>'+
 '<text x="64" y="11">LB</text><text x="205" y="11">RB</text></svg>'
}

// On a shared tablet only the players without hardware need the touch overlay.
function touchSeats(touchMode,touch,pair){
 return pair.map(p=>touchMode===1||(!touchMode&&touch&&!p))
}


return {touchSeats,TwinPads,label,padButton,caps,vibrate,padDiagram,translatePad}})();
