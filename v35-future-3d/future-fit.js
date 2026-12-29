/* Let the v16 controller board determine the available stage height, not overflow below it. */
(()=>{'use strict';
function stageBudget(viewport,head,controls,gaps,natural){return Math.max(100,Math.min(natural,viewport-head-controls-gaps));}
window.FishmanScreenFit={stageBudget};
const root=document.documentElement,shell=document.querySelector('.shell'),stage=document.querySelector('.stage-wrap'),head=document.querySelector('.head');if(!shell||!stage||!head)return;
let pending=false;
function fit(){pending=false;const height=window.visualViewport?.height||innerHeight;root.style.setProperty('--fishman-viewport-height',Math.floor(height)+'px');
 const rails=!root.classList.contains('local-coop')&&matchMedia('(orientation:landscape) and (pointer:coarse) and (max-height:650px)').matches;
 root.dataset.controllerFit=rails?'rails':'stack';if(rails)return;
 const board=document.getElementById('localControllerBoard'),touch=document.getElementById('touchControl'),controls=root.classList.contains('local-coop')?board:touch;
 const h=controls?.getBoundingClientRect().height||0,headHeight=head.getBoundingClientRect().height;
 const cs=getComputedStyle(shell),padding=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom),gaps=parseFloat(cs.rowGap)||0;
 const natural=Math.min(stage.getBoundingClientRect().width,1080)*.62;
 const budget=stageBudget(height,headHeight,h,padding+gaps*2+8,natural);root.style.setProperty('--fit-stage',Math.floor(budget)+'px');
}
function queue(){if(!pending){pending=true;requestAnimationFrame(fit);}}
new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['class']});
if(window.ResizeObserver){const observer=new ResizeObserver(queue);observer.observe(head);const board=document.getElementById('localControllerBoard'),touch=document.getElementById('touchControl');if(board)observer.observe(board);if(touch)observer.observe(touch);}
window.addEventListener('resize',queue);window.visualViewport?.addEventListener('resize',queue);window.addEventListener('orientationchange',queue);window.addEventListener('load',queue);fit();
})();
