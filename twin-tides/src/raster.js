modules.raster=(()=>{
// CPU renderer for browsers without WebGL. It shares the complete scene,
// perspective camera, geometry, animations, and collision model with WebGL.
const T=THREE;
const {floor,ceil,min,max,sin,cos,abs,sqrt}=Math;
const gamma=new Float32Array(4096);
for(let i=0;i<4096;i++)gamma[i]=255*min(1,i<13?i/4095*12.92:1.055*(i/4095)**(1/2.4)-.055);
function encode(c){return gamma[(c<0?0:c>1?4095:c*4095)|0]}
function rgba(r,g,b){return 0xff000000|(b<<16)|(g<<8)|r}
const sine=Float32Array.from({length:4096},(_,i)=>sin(i*Math.PI/2048));
function wave(a){return sine[(a*651.8986469)&4095]}
const seaRamp=new Uint32Array(1024);
for(let i=0;i<1024;i++){
 let h=i/1023,shallows=max(0,(h-.44)/.56);
 seaRamp[i]=rgba(3+41*shallows,110+h*113,193+h*28)
}
class BayRasterizer{
 constructor(canvas){
  this.domElement=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
  this.transform=new T.Matrix4();this.view=new T.Matrix4();this.frustum=new T.Frustum();
  this.pos=new Float32Array(6*65540);this.staticShade=new WeakMap();this.software=true;
 }
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){
  const k=min(1,sqrt(580000/(w*h)))*max(.77,min(this.ratio,1));
  this.w=this.domElement.width=Math.round(w*k/2)*2;this.h=this.domElement.height=Math.round(h*k);
  this.bytes=this.ctx.createImageData(this.w,this.h);this.pix=new Uint32Array(this.bytes.data.buffer);
  this.depth=new Float32Array(this.pix.length)
 }
 background(camera,env){
  const {w,h,pix,depth}=this,aspect=w/h,m=camera.matrixWorld.elements,field=env.shore.value.image.data;
  const time=env.t.value*.94,night=env.festival.value!==0,fy=camera.projectionMatrix.elements[5];
  const cameraY=m[13],{x:ice,y:fire,z:storm}=env.climate.value;
  for(let y=0;y<h;y++){
   const sy=(1-2*(y+.5)/h)/fy,dy=sy*m[5]-m[9],d=-cameraY/dy,row=y*w;
   if(d<0||d>255){
    const t=min(1,max(0,dy*3.1)),color=night?rgba(249-144*t,162-78*t,152+44*t):rgba(190-176*t+fire*(60+75*t)+ice*38-storm*21*(1-t),235-78*t-fire*54-storm*83,255-9*t-fire*74-storm*46);
    const {x:a,y:b,z:c,w:e}=env.tint.value;
    pix.fill(rgba(min(255,(color&255)*(1-.69*e-.2*a)+a*47+c*39),((color>>8)&255)*(1-.68*e-.24*a-.24*c),((color>>16)&255)*(1-.35*e-.34*c)),row,row+w);
    if(e>.1||env.aurora.value>.5)for(let x=0;x<w;x++){
     const band=.25+.11*wave(x*.016+time*.41)+.04*wave(x*.034-time*.27);
     const l=max(0,1-abs(dy-band)*8)*(e+.38*env.aurora.value)*(.75+.25*wave(x*.12));
     if(l>0)pix[row+x]=rgba(min(255,66-25*t+100*l),min(255,74-39*t+141*l),min(255,168-41*t+79*l))
    }
    depth.fill(0,row,row+w);continue
   }
   depth.fill(1/d,row,row+w);
   const dx=d*2*aspect/fy*m[0]/w,dz=d*2*aspect/fy*m[2]/w;
   let px=m[12]+d*(sy*m[4]-m[8])-dx*w*.5,pz=m[14]+d*(sy*m[6]-m[10])-dz*w*.5;
   const fog=min(1,max(0,(d-63)/145)),fade=1-fog;
   const waveA=sin(y*.074+time)*.8,dyBand=sin(y*.19-time*.6);
   for(let x=0;x<w;x+=2,px+=dx*2,pz+=dz*2){
    const ix=(px*2+640)|0,iz=(pz*2+640)|0,f=(ix<1280&&ix>=0&&iz>=0&&iz<1280)?field[(iz*1280)+ix]:0;
    const u=wave(pz*.45+px*.26+time),v=wave(px*1.52+pz*3.57+u*3.36+time*1.83);
    const c=seaRamp[min(1023,((f*3)+219+u*118+waveA*52+v*15)|0)];
    let spark=dyBand*3+v*5+max(0,wave(px*.68+time+pz*.48)+v-1.75)*180;
    if(v>.925&&d<55){
     const t=sin(pz*8+px*.6-time*2.7+waveA*.53);
     if(t>.84)spark+=(v-.925)*1880
    }
    if(f>235&&f+v*3+u*3>248)spark+=135;
    const R=(c&255)*fade+177*fog+spark+ice*32+fire*50+storm*29,G=((c>>8)&255)*fade+230*fog+spark-fire*24-storm*68,B=((c>>16)&255)*fade+250*fog+spark-fire*20-storm*27;
    const tint=env.tint.value;pix[row+x+1]=pix[row+x]=tint.w>.33?rgba(min(255,28+.63*R),min(255,.5*G),min(255,.91*B+22)):night?rgba(min(255,47+.74*R),min(255,.64*G),min(255,.95*B+15)):rgba(max(0,min(255,R)),min(255,G),min(255,B))
   }
  }
 }
 render(scene,camera){
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  const vp=this.view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  this.frustum.setFromProjectionMatrix(vp);
  const opaque=[],transparent=[],labels=[];let env;
  scene.traverseVisible(o=>{
   if(o.isSprite){labels.push(o);return}
   if(!o.isMesh)return;
   if(o.material.isShaderMaterial){env=o.material.uniforms;return}
   if(!this.frustum.intersectsObject(o))return;
   (o.material.transparent?transparent:opaque).push(o)
  });
  this.background(camera,env);
  this.night=env.festival.value;
  for(const o of opaque)this.draw(o);
  for(const o of transparent)this.draw(o);
  this.ctx.putImageData(this.bytes,0,0);
  for(const o of labels){
   const p=new T.Vector3().setFromMatrixPosition(o.matrixWorld),v=p.clone().project(camera);
   if(v.z<0||v.z>1||abs(v.x)>1.2||abs(v.y)>1.2||p.distanceTo(camera.position)>48)continue;
   const w=o.scale.x*this.h*.5*camera.projectionMatrix.elements[5]/p.distanceTo(camera.position),h=w/2.56;
   this.ctx.drawImage(o.material.map.image,(v.x+1)*this.w/2-w/2,(1-v.y)*this.h/2-h/2,w,h)
  }
 }
 draw(o){
  const m=this.transform.multiplyMatrices(this.view,o.matrixWorld).elements,w=this.w,h=this.h,hw=w/2,hh=h/2;
  const {attributes:a,index}=o.geometry,src=a.position.array,norm=a.normal?.array,col=a.color?.array,mat=o.material;
  const count=src.length/3,idx=index?.array,alpha=mat.opacity,raw=mat.isMeshBasicMaterial;
  const world=o.matrixWorld.elements;
  if(count*6>this.pos.length)this.pos=new Float32Array(count*6);
  const v=this.pos;
  const r=mat.color.r,g=mat.color.g,b=mat.color.b;
  const hold=count>2200&&!raw;
  let cached=hold?this.staticShade.get(o):null;
  const fresh=!cached||cached.angle!==world[0]||cached.roll!==world[2]||cached.up!==world[5];
  if(hold&&fresh){
   cached={angle:world[0],roll:world[2],up:world[5],color:cached?.color||new Uint8Array(src.length)};this.staticShade.set(o,cached)
  }
  const shade=cached?.color;
  const fr=this.night?248:159,fg=this.night?175:226,fb=this.night?138:253;
  for(let i=0,k=0;i<src.length;i+=3,k+=6){
   const x=src[i],y=src[i+1],z=src[i+2];
   const d=m[3]*x+m[7]*y+m[11]*z+m[15];
   if(d<.15){v[k+2]=-1;if(!hold||!fresh)continue}
   const rd=1/d;
   v[k]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*rd)*hw;
   v[k+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*rd)*hh;
   v[k+2]=d>.15?rd:-1;
   let red,green,cyan;
   if(fresh){
    let light=1,cr=1,cg=1,cb=1;
    if(!raw&&norm){
     const xx=norm[i],yy=norm[i+1],zz=norm[i+2];
     const nx=world[0]*xx+world[4]*yy+world[8]*zz,ny=world[1]*xx+world[5]*yy+world[9]*zz,nz=world[2]*xx+world[6]*yy+world[10]*zz;
     const day=max(0,-.415*nx+.807*ny+.421*nz),rim=max(0,.204*nx+.447*ny-.848*nz);
     cr=.43+.19*ny+.72*day+.125*rim;cg=.48+.14*ny+.666*day+.26*rim;cb=.582+.054*ny+.51*day+.331*rim
    }
    red=encode(cr*(col?col[i]:r));green=encode(cg*(col?col[i+1]:g));cyan=encode(cb*(col?col[i+2]:b));
    if(hold){shade[i]=red;shade[i+1]=green;shade[i+2]=cyan}
   }else{red=shade[i];green=shade[i+1];cyan=shade[i+2]}
   const fog=d<=42?0:min(.878,(d-42)*.00642);
   v[k+3]=red+(fr-red)*fog;v[k+4]=green+(fg-green)*fog;v[k+5]=cyan+(fb-cyan)*fog
  }
  const zbuffer=this.depth,pix=this.pix,inv=1-alpha;
  const total=idx?idx.length:count;
  for(let i=0;i<total;i+=3){
   const A=(idx?idx[i]:i)*6,B=(idx?idx[i+1]:i+1)*6,C=(idx?idx[i+2]:i+2)*6;
   const az=v[A+2],bz=v[B+2],cz=v[C+2];
   if(az<0||bz<0||cz<0)continue;
   const ax=v[A],ay=v[A+1],bx=v[B],by=v[B+1],cx=v[C],cy=v[C+1];
   const x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)));
   if(x1<x0)continue;
   const y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)));
   if(y1<y0)continue;
   const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
   if(abs(area)<.058)continue;
   const ux=(cy-ay)/area,uy=(ax-cx)/area,vx=(ay-by)/area,vy=(bx-ax)/area;
   const ar=v[A+3],ag=v[A+4],ab=v[A+5];
   const dr=v[B+3]-ar,dg=v[B+4]-ag,db=v[B+5]-ab;
   const er=v[C+3]-ar,eg=v[C+4]-ag,eb=v[C+5]-ab;
   for(let y=y0;y<=y1;y++){
    let u=(x0-ax)*ux+(y-ay)*uy,f=(x0-ax)*vx+(y-ay)*vy,k=y*w+x0;
    for(let x=x0;x<=x1;x++,k++,u+=ux,f+=vx){
     if(u<-.00001||f<-.00001||u+f>1.00001)continue;
     const d=az+(bz-az)*u+(cz-az)*f;
     if(d<zbuffer[k])continue;
     const rr=ar+dr*u+er*f,gg=ag+dg*u+eg*f,bb=ab+db*u+eb*f;
     if(alpha===1){zbuffer[k]=d;pix[k]=rgba(rr,gg,bb)}
     else{const dst=pix[k];pix[k]=rgba(rr*alpha+(dst&255)*inv,gg*alpha+((dst>>8)&255)*inv,bb*alpha+((dst>>16)&255)*inv)}
    }
   }
  }
 }
}

return {BayRasterizer}})();
