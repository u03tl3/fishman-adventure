/* Stable, independent local seats. Browser indices may be sparse; disconnecting P1 never steals P2. */
(()=>{'use strict';
const names=['a','b','x','y','lb','rb','lt','rt','view','menu','ls','rs','up','down','left','right'];
const seats=[null,null,null,null],previous=[[],[],[],[]],ids=['','','',''],states=[],axes=[0,0,0,0];
function all(){try{return Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected);}catch{return [];}}
function assign(){const pads=all();for(let i=0;i<4;i++){if(seats[i]!==null&&!pads.some(p=>p.index===seats[i])){seats[i]=null;previous[i]=[];}}
 for(const p of pads){if(seats.includes(p.index))continue;let i=ids.findIndex((id,j)=>id===p.id&&seats[j]===null);if(i<0)i=seats.indexOf(null);if(i>=0){seats[i]=p.index;ids[i]=p.id;previous[i]=[];}}
 return pads;
}
function seat(i){const pads=assign();return pads.find(p=>p.index===seats[i])||null;}
function axis(x=0,y=0){const d=Math.hypot(x,y);if(d<.19)return{x:0,y:0};const n=Math.min(1,(d-.19)/.81);return{x:x/d*n,y:y/d*n};}
function pollSeat(i){const pad=seat(i);if(!pad){states[i]={connected:false,left:{x:0,y:0},right:{x:0,y:0},down:{},pressed:[],fire:false,nav:0};return states[i];}
 const down={},pressed=[];names.forEach((name,b)=>{down[name]=!!pad.buttons[b]?.pressed||(pad.buttons[b]?.value||0)>(b===6||b===7?.22:.5);if(down[name]&&!previous[i][b])pressed.push(name);previous[i][b]=down[name];});
 const left=axis(pad.axes[0],pad.axes[1]),right=axis(pad.axes[2],pad.axes[3]);if(Math.hypot(left.x,left.y)<.05){left.x=+down.right-+down.left;left.y=+down.down-+down.up;const l=Math.max(1,Math.hypot(left.x,left.y));left.x/=l;left.y/=l;}
 const a=left.y>.6?1:left.y<-.6?-1:0,nav=a!==axes[i]?a:0;axes[i]=a;
 return states[i]={connected:true,index:pad.index,id:pad.id,left,right,down,pressed,fire:down.rt,nav};
}
window.FishmanGamepad={poll:()=>pollSeat(0),pollSeat,seat,axis,current:()=>states[0]||{},rumble(kind){try{seat(0)?.vibrationActuator?.playEffect('dual-rumble',{duration:kind==='hit'?180:65,strongMagnitude:.2,weakMagnitude:.25})?.catch(()=>{});}catch{}},inspect:()=>{assign();return [...seats];},version:'v35-four-seats'};
})();
