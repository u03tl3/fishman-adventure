/* Pre-rendered poses of cast57.js for Canvas 2D and devices without WebGL.
   Rows face the eight compass directions, starting toward the camera.
   Columns are idle, six strides, and recoil. Load only active heroes. */
(()=>{
 'use strict';
 // [ground anchor in pixels, standing height in pixels]
 const sizes={fish:[229,192],kai:[239,231],humpty:[232,228],roxy:[251,198],gozilla:[252,199]};
 const sheets=new Map();
 function load(hero){
  if(!Object.prototype.hasOwnProperty.call(sizes,hero)||typeof Image==='undefined')return null;
  if(sheets.has(hero))return sheets.get(hero);
  const image=new Image();
  image.decoding='async';
  image.src='hero-'+hero+'.webp?build=57';
  sheets.set(hero,image);
  return image;
 }
 // x,y is the ground under the character. dir, if known, is a screen vector.
 function draw(ctx,p,x,y,h,time=0,dir=null){
  const hero=p?.hero,image=load(hero);
  if(!image?.complete||!image.naturalWidth||!(h>0))return false;
  const [foot,height]=sizes[hero],tile=image.naturalWidth/8;
  const fire=p.attackFlash>0,move=(p.moveIntensity||0)>.065;
  const aim=dir||((fire||p.aimHold)&&p.lastAim);
  const dx=aim?.x??p.lastDx??p.facing??1,dy=aim?.y??p.lastDy??0;
  let row=(Math.round(Math.atan2(dx,dy)*4/Math.PI)+8)%8;
  // A three-quarter resting pose keeps the face and the silhouette visible.
  if(!move&&!fire&&!p.aimHold&&(!dir||Math.hypot(dx,dy)<.01))row=(p.facing||1)<0?7:1;
  const phase=p.stepPhase||time*(Math.PI/.3);
  const col=fire?7:move?1+((Math.floor(phase*3/Math.PI)%6+6)%6):0;
  const unit=h/height,extent=tile*unit;
  ctx.drawImage(image,col*tile,row*tile,tile,tile,x-extent*.5,y-foot*unit,extent,extent);
  return true;
 }
 window.FishmanSprites={draw,load};
})();
