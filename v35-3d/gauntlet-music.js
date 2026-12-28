/* New original Sound-generated recording, used only in the final V35 gauntlet.
   All other music remains the user-provided original V35 score. */
(()=>{'use strict';const original=window.FishmanMusic;if(!original)return;
const recording=new Audio('assets/gauntlet-original.mp3');recording.loop=true;recording.preload='none';recording.volume=.32;
let enabled=false,mode='',state={scene:'menu',level:0},failed=false;
function route(){const desired=!enabled||document.hidden||['paused','workshop','gameOver'].includes(state.scene)?'silent':state.level===9&&state.scene==='playing'&&!failed?'gauntlet':'v35';if(desired===mode){if(mode==='v35')original.update(state);return;}mode=desired;
 if(mode==='gauntlet'){original.toggle(false,state);recording.play().catch(()=>{failed=true;mode='';route();});}
 else{recording.pause();if(mode==='v35')original.toggle(true,state);else original.toggle(false,state);}
}
window.FishmanMusic={toggle(value,next){enabled=!!value;state={...state,...next};failed=false;route();return enabled;},update(next){state={...state,...next};route();},status(){return {on:enabled,track:mode==='gauntlet'?'Fishman — Tower Rush':mode==='v35'?original.status().track:'paused',source:mode,loaded:recording.readyState>=2};}};
document.addEventListener('visibilitychange',()=>{mode='';route();});
})();
