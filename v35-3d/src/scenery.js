modules.scenery=(()=>{
const {tender,fronds,harbour,tuftField,islandColour,skyline,villa,promenade}=modules.detail;

// A small signed shoreline field drives the shallow-water tint and moving foam.
function atmosphere(scene){
 const N=1280,field=new Uint8Array(N*N);
 for(const [x,z,w,d] of islands){
  const ix=Math.round((x+320)*2),iz=Math.round((z+320)*2);
  for(let i=ix-112;i<=ix+112;i++)for(let j=iz-112;j<=iz+112;j++){
   if(i<0||j<0||i>=N||j>=N)continue;
   const a=((i+.5)*.5-320-x)/w,b=((j+.5)*.5-320-z)/d;
   const dist=(Math.hypot(a,b)/contour(Math.atan2(b,a),x)-1.03)*Math.min(w,d);
   const id=j*N+i;
   field[id]=Math.max(field[id],Math.round(clamp(1-dist/21,0,1)*255))
  }
 }
 const tex=new T.DataTexture(field,N,N,T.RedFormat);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const uni={mirrorImage:{value:null},mirrorClip:{value:new T.Matrix4()},reflecting:{value:0},tint:{value:new T.Vector4()},heroA:{value:new T.Vector2()},heroB:{value:new T.Vector2()},aurora:{value:0},t:{value:0},shore:{value:tex},festival:{value:0},climate:{value:new T.Vector3()}};
 const sky=new T.Mesh(new T.SphereGeometry(290,26,18),new T.ShaderMaterial({
  uniforms:uni,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;uniform float t;uniform float festival;uniform vec3 climate;uniform vec4 tint;uniform float aurora;
   void main(){
    vec3 n=normalize(dir);float h=max(n.y,0.);
    float a=pow(max(0.,dot(n,normalize(vec3(-.6,.48,-.9)))),12.);
    vec3 sky=mix(vec3(.82,.963,1.),vec3(.055,.614,.966),pow(smoothstep(-.05,.48,h),.51));
    sky=mix(sky,vec3(.14,.37,.84),smoothstep(.42,.98,h))+.22*a*vec3(1.,.8,.29);
    sky=mix(sky,mix(vec3(1.,.66,.47),vec3(.33,.22,.71),smoothstep(-.1,.55,h)),festival);
    float veil=sin(n.x*8.+sin(n.z*5.)*1.8+h*10.);
    sky=mix(sky,vec3(.29,.64,.92)+vec3(.05,.29,.12)*veil+vec3(.24,.35,.27)*(1.-h),climate.x*.8);
    sky=mix(sky, mix(vec3(1.,.693,.43),vec3(.64,.36,.78),smoothstep(.0,.56,h)),climate.y*.76);
    sky=mix(sky, mix(vec3(.64,.586,.879),vec3(.128,.134,.391),smoothstep(.0,.41,h)),climate.z);
    float sun=max(0.,dot(n,normalize(vec3(-.57,.26,-.9))));
    float w=sin(n.x*21.+n.z*6.+t*.09)+sin(n.z*42.+t*.12)*.28;
    float cirrus=sin(n.x*8.+n.z*12.+w+h*48.+t*.03)*.5+.5;
    sky+=vec3(.18,.16,.13)*pow(cirrus,5.)*smoothstep(.0,.13,h);
    sky=mix(sky,vec3(1.,.72,.72)+vec3(-.32,-.33,.25)*h,tint.x);
    sky=mix(sky,vec3(.62,.95,1.)+vec3(-.44,-.38,-.1)*h,tint.y*.78);
    sky=mix(sky,vec3(1.,.69,.42)+vec3(-.37,-.3,.25)*h,tint.z*.8);
    sky=mix(sky,mix(vec3(.39,.28,.66),vec3(.025,.069,.28),smoothstep(.0,.55,h)),tint.w);
    float s=atan(n.x,n.z);
    float curtain=.245+.075*sin(s*4.+t*.48)+.043*sin(s*9.+t*.22);
    float silk=exp(-abs(h-curtain)*13.)*(.75+.25*cos(s*81.+sin(s*8.+t)*3.));
    sky+=mix(vec3(.16,.94,.62),vec3(.97,.31,.89),.5+.5*sin(s*4.-t*.52))*silk*max(tint.w,aurora*.76);
    sky+=vec3(1.,.79,.45)*(pow(sun,60.)*.38+smoothstep(.997,.9975,sun))*(1.-tint.w);
    gl_FragColor=vec4(sky,1.);
   }`
 }));scene.add(sky);sky.renderOrder=-5;
 const sea=new T.Mesh(new T.PlaneGeometry(1300,1300,1,1),new T.ShaderMaterial({
  uniforms:uni,
  vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`varying vec3 wp;uniform float t;uniform float festival;uniform vec3 climate;uniform vec4 tint;uniform float aurora;uniform sampler2D shore;uniform sampler2D mirrorImage;uniform float reflecting;uniform mat4 mirrorClip;uniform vec2 heroA;uniform vec2 heroB;
   float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
   float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
   void main(){
    vec2 p=wp.xz;float d=length(wp-cameraPosition);
    float h=texture2D(shore,p/640.+.5).r;
    float n=noise(p*.27+vec2(t*.3,t*.21));
    float l=noise(p*vec2(.88,2.4)-vec2(t*.4,t*.94)+n);
    float b=noise(p*.103-t*.081);
    float v=n*.6+l*.4;float ripple=sin(p.y*1.72+n*6.4+t*1.6+p.x*.72);
    vec3 c=mix(vec3(.007,.365,.757),vec3(.007,.745,.873),.23+.6*b+.44*h);
    c=mix(c,vec3(.16,.908,.837),smoothstep(.36,1.,h)*.92);
    c+=vec3(.078,.106,.12)*(v-.4)+.026*ripple;
    float glint=smoothstep(.72,.93,l*.68+.21*n+.11*ripple);
    float shoreLine=h*21.+(v-.5)*.86;
    float foam=smoothstep(20.3,20.72,shoreLine)+smoothstep(.91,.995,sin(shoreLine*4.8-t*2.7))*smoothstep(17.6,20.9,shoreLine);
    float caustic=(1.-smoothstep(.006,.041,abs(l-n)))*h*h*.19;
    c+=vec3(.92,1.,1.)*(glint+.29*max(0.,glint-.5)+caustic)*(1.-smoothstep(27.,72.,d));
    c=mix(c,vec3(.9,1.,1.),min(.95,foam));
    c=mix(c,c*vec3(.77,.57,.97)+vec3(.19,.035,.15),festival);
    c=mix(c,mix(vec3(.7,.925,.99),vec3(.94,.64,.62),festival),smoothstep(74.,230.,d));
    vec3 sunset=vec3(1.,.68,.37);
    c=mix(c,vec3(.18,.72,.95)*.6+c*.64,climate.x);
    c=mix(c,c*vec3(.81,.76,.9)+sunset*.167,climate.y);
    c=mix(c,c*vec3(.61,.46,.86)+vec3(.12,.04,.16),climate.z);
    float shimmer=pow(max(0.,dot(normalize(cameraPosition-wp),normalize(vec3(.6,.32,.94)))),34.);
    c+=mix(vec3(.86,.95,1.),sunset,climate.y)*shimmer*max(0.,v-.43)*1.8;
    c=mix(c,c*vec3(.58,.68,1.)+vec3(.24,.02,.08),tint.w);
    c=mix(c,c*vec3(.86,.74,.91)+vec3(.28,.016,.093),tint.x);
    c=mix(c,c*vec3(.82,.83,.88)+vec3(.12,.06,.02),tint.z);
    vec3 nrm=normalize(vec3(.22*(l-.45)+.04*ripple,1.,.31*(v-.5)+.095*ripple));
    vec3 ray=reflect(normalize(wp-cameraPosition),nrm);
    float sp=max(dot(ray,normalize(vec3(-.57,.26,-.9))),0.);
    float edge=pow(1.-clamp(dot(nrm,normalize(cameraPosition-wp)),0.,1.),5.);
    c=mix(c,vec3(.68,.87,1.)-tint.w*vec3(.33,.56,.27),.34*edge);
    if(reflecting>.5 && d<115.){
      vec4 reflected=mirrorClip*vec4(wp,1.);
      vec2 uv=reflected.xy/reflected.w*.5+.5;
      uv+=vec2(.008*(n-.5),.016*(l-.45)+ripple*.003)*(1.+edge);
      vec4 imageColor=texture2D(mirrorImage,uv);
      vec3 silver=pow(clamp(imageColor.rgb,0.,1.),vec3(.4545));
      float influence=(.18+.41*edge)*imageColor.a*(1.-smoothstep(69.,115.,d));
      c=mix(c,silver*vec3(.8,1.,1.)+.022,influence*(1.-foam*.52));
    }
    c+=vec3(1.,.89,.59)*(pow(sp,145.)*.76+pow(sp,9.)*.15)*(1.-tint.w);
    float nearHero=min(length(p-heroA),length(p-heroB));
    c*=1.-.20*(1.-smoothstep(.05,1.38,nearHero));
    c+=vec3(.74,1.,1.)*.37*smoothstep(.86,.998,sin(nearHero*11.-t*4.+v))*(1.-smoothstep(1.,2.8,nearHero));
    c+=vec3(.3,.83,.72)*.11*(1.-smoothstep(.02,.07,abs(sin(p.x*3.+v*9.)-sin(p.y*2.+n*9.))))*h;
    gl_FragColor=vec4(c,1.);
   }`
 }));sea.rotation.x=-PI/2;sea.position.y=.008;scene.add(sea);
 // In High mode a half-width, filtered planar pass reflects the actual moving scene.
 const mirror=new T.PerspectiveCamera(),look=new T.Vector3(),black=new T.Color();
 let rt;
 const reflection=(renderer,camera,enabled)=>{
  uni.reflecting.value=0;
  if(!enabled||renderer.software||camera.position.y<.025)return;
  const w=Math.min(896,Math.ceil(renderer.domElement.width/2)),h=Math.max(2,Math.round(w/camera.aspect));
  if(!rt)rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true});
  if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
  mirror.fov=camera.fov;mirror.aspect=camera.aspect;mirror.near=.145;mirror.far=146;mirror.updateProjectionMatrix();
  camera.getWorldDirection(look);look.y=-look.y;
  mirror.position.copy(camera.position);mirror.position.y=-mirror.position.y+.016;
  mirror.up.set(0,-1,0);mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();
  uni.mirrorClip.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  const old=scene.background,alpha=renderer.getClearAlpha(),map=renderer.shadowMap,was=map.enabled;
  renderer.getClearColor(black);
  try{
   scene.background=null;sky.visible=sea.visible=false;map.enabled=false;
   renderer.setClearColor(0,0);renderer.setRenderTarget(rt);
   renderer.render(scene,mirror);
   uni.mirrorImage.value=rt.texture;uni.reflecting.value=1
  }finally{
   renderer.setRenderTarget(null);renderer.setClearColor(black,alpha);
   map.enabled=was;sky.visible=sea.visible=true;scene.background=old
  }
 };
 return {sky,uni,reflection}
}
const {islands,blocks,terrain,slope,contour,clamp}=modules.engine;
const {group,mesh,orb,box,rock,cyl,spike,hoop,line,pack,sin,cos,PI,TAU,blue,cream,scarlet,gold}=modules.models;
const T=THREE;
let seed=197;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(random()*a.length)];
const lit=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide});
const N=64,soft=new Uint8Array(N*N*4);
for(let i=0;i<N*N;i++){
 const r=((i%N+.5)*2/N-1)**2+((Math.floor(i/N)+.5)*2/N-1)**2;
 soft[i*4]=soft[i*4+1]=soft[i*4+2]=255;soft[i*4+3]=255*Math.max(0,1-r)**2
}
const fade=new T.DataTexture(soft,N,N,T.RGBAFormat);
fade.magFilter=fade.minFilter=T.LinearFilter;fade.needsUpdate=true;
const shadeMat=new T.MeshBasicMaterial({map:fade,color:0x181743,transparent:true,opacity:.52,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const shadeGeo=new T.CircleGeometry(1,20);shadeMat.userData.soft=true;
function shadow(g,x,y,z,w,d=w){
 const f=mesh(g,shadeGeo,shadeMat,x,y+.042,z,w,d,1);f.rotation.x=-PI/2;return f
}
function island(g,params,coarse=false){
 const [x,z,w,d,h,kind]=params;
 const pos=[],col=[],ix=[],N=coarse?36:w>18?112:64;
 const rows=[1.31,1.033,.979,.913,.851,.823,.806,.773];
 const shade=islandColour(params),bands=coarse?2:w>18?32:10;
 for(let j=1;j<=bands;j++)rows.push(.773*(1-j/bands)+.0001);
 for(let j=0;j<rows.length;j++){
  const r=rows[j];
  for(let i=0;i<N;i++){
   const a=TAU*i/N,rad=r*contour(a,x),u=cos(a)*rad*w,v=sin(a)*rad*d;
   pos.push(x+u,slope(r,h),z+v);
   const c=shade(u,v,r);col.push(c.r,c.g,c.b);
   if(j===0)continue;
   const a0=j*N+i,b0=j*N+(i+1)%N;ix.push(a0,b0-N,a0-N,a0,b0,b0-N)
  }
 }
 const geo=new T.BufferGeometry();geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 if(!coarse)mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 islandPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n islandPoint=position;');
  shader.fragmentShader=`varying vec3 islandPoint;
   float grains(vec2 p){
    vec3 n=fract(vec3(p.xyx)*.1031);
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
   }
   float soil(vec2 p){
    vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(grains(i),grains(i+vec2(1.,0.)),u.x),mix(grains(i+vec2(0.,1.)),grains(i+1.),u.x),u.y);
   }
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float speck=soil(islandPoint.xz*4.6), streaks=soil(islandPoint.xz*vec2(12.,16.));
    float soften=1.-smoothstep(13.,42.,distance(cameraPosition,islandPoint));
    diffuseColor.rgb*=1.+soften*(.156*(speck-.5)+.113*(streaks-.5));
    diffuseColor.rgb+=vec3(.054,.034,.019)*smoothstep(.76,.876,.69*streaks+.31*speck)*soften;
  `)
 };
 mesh(g,geo,mat,0,0,0)
}
function palm(g,x,z,size=1){
 const y=terrain(x,z)-.13,r=group(g,x,y,z);r.scale.setScalar(size);r.rotation.y=random()*TAU;
 line(r,0xa05d32,[[0,0,0],[.15,1.3,0],[.64,2.7,.04],[.76,4.6,.18]],.23,9);
 for(let j=0;j<5;j++)cyl(r,0xc17d40,.15*j,1.4+j*.65,0,.255,.18,.91,9);
 fronds(r);
 for(let i=0;i<3;i++)rock(r,0xbb6b2b,.766+.31*cos(i*2),4.254,.18+.31*sin(i*2),.309,.379,.319)
}
function coral(g,x,z,k){
 const r=group(g,x,-.35,z);r.scale.setScalar(k);r.rotation.y=random()*PI;
 const c=pick([0xff6153,0xff9761,0xf470ac,0xe472fd,0xffca4e]);
 for(let i=0;i<3;i++){
  const y=1.36+random(),b=i-1;
  cyl(r,c,b*.41,y*.45,0,.153,y,.8).rotation.z=b*-.41;
  orb(r,c,b*.78,y*.89,0,.176,.237,.174);
  cyl(r,c,b*.55,y*.65,.246,.136,.74,.72).rotation.x=.86
 }
}
function bush(g,x,y,z,s,c){
 for(let i=0;i<5;i++){
  const leaf=rock(g,i%2?0x34924d:0x74c138,x+.21*s*sin(i*1.72),y+s*.33,z+.167*s*cos(i*1.72),.21*s,.67*s,.197*s);
  leaf.rotation.set(.892*sin(i*2),i*.3,.783*cos(i*2))
 }
 if(c)for(let j=0;j<3;j++)rock(g,c,x+.324*s*sin(j*2.08),y+s*.663,z+.29*s*cos(j*2.08),.178*s)
}
function cottage(g,w,h,d,idx,street){
 const roof=[0xff5442,0x2d98c4,0xffae38,0x17a894][idx%4],wall=[0xffdd91,0x88dde4,0xffaf9a,0xffe7bb][idx%4];
 box(g,wall,0,h/2,0,w,h,d);
 for(let i=0;i<4;i++){
  const f=group(g);f.rotation.y=i*PI/2;
  const off=(i%2?w:d)*.5;
  for(let j=0;j<Math.floor(h/2);j++)for(let side of [-1,1]){
   const x=side*1.18,y=h-j*1.98-1.11;
   box(f,0xfff9d1,x,y,off+.034,1.36,1.46,.06);
   box(f,0x297499,x,y,off+.07,1.068,1.17,.085);
   box(f,0x75d4db,x,y+.15,off+.12,1.05,.86,.021);
   box(f,0xffffed,x,y,off+.14,.077,1.19,.027);
   box(f,0xf9f4d2,x,y-.681,off+.14,1.53,.145,.32)
  }
  box(f,roof,0,h-.245,off+.13,i%2?d+.37:w+.37,.317,.313)
 }
 box(g,0xfff1cc,0,h-.045,0,w+.52,.16,d+.52);
 box(g,roof,0,h+.053,0,w,.086,d);
 box(g,0x70383a,0,1.194,d*.5+.053,1.109,2.36,.1);
 for(let j=-3;j<=3;j++)box(g,j%2?cream:roof,j*.524,2.445,d*.5+.445,.532,.136,1.07).rotation.x=.27;
 villa(g,w,h,d,roof,street);
 if(h>6){cyl(g,blue,.83,h+1.5,0,.075,3);box(g,scarlet,1.42,h+2.617,0,1.148,.652,.085)}
}
function building(parent,[x,z,w,d,h,type],idx){
 const floor=type==='pier'?0:terrain(x,z),g=group(parent,x,floor,z),H=h-floor;
 if(type==='pier'){
  harbour(g,H+.062)
 }else if(type==='beacon'){
  for(let j=0;j<5;j++)cyl(g,j%2?0xf64337:cream,0,1.225+2.37*j,0,2.98-.294*j,2.397,.889);
  cyl(g,blue,0,12,0,2.397,.511);cyl(g,0xffe588,0,13.4,0,1.61,2.35);
  for(let i=0;i<9;i++)cyl(g,blue,1.643*cos(i*.698),13.3,1.643*sin(i*.698),.121,2.41);
  spike(g,0xfa4939,0,15.389,0,2.315,1.955);orb(g,gold,0,16.297,0,.32);
  for(let j=0;j<16;j++){
   const a=j*PI/8;cyl(g,blue,2.247*cos(a),12.677,2.247*sin(a),.052,.977)
  }
  hoop(g,blue,0,13.153,0,2.28,.036,true);
  for(const s of [-1,1]){
   const t=group(g);t.rotation.y=s===1?0:PI;
   box(t,0x1b5464,0,1.086,2.91,1.342,2.18,.342);
   orb(t,0x1b5464,0,2.175,2.91,.677,.678,.161);
   orb(t,0xffae2b,.417,1.18,3.13,.094)
  }
  for(let j=0;j<4;j++){orb(g,blue,0,2.81+j*2.333,2.68-j*.281,.477,.652,.281);orb(g,0x5de8ff,0,2.81+j*2.333,2.731-j*.281,.356,.47,.265)}
 }else if(type==='hut'||type==='house')cottage(g,w,H,d,idx,type==='house');
 else if(type==='rock'||type==='box'){
  if(type==='box'){
   box(g,0xb75c2f,0,H/2,0,w,H,d);
   for(let j=0;j<4;j++){
    const a=group(g);a.rotation.y=j*PI/2;
    for(let i of [-1,1])box(a,0xffb954,i*(w*.5-.19),H*.5,d/2,.27,H,.186);
    box(a,0xea9b4f,0,H*.5,d/2,w*.78,.237,.15).rotation.z=.34
   }box(g,0xffcf6e,0,H-.063,0,w+.057,.181,d+.074)
  }else{
   box(g,0x976e6d,0,H*.5,0,w,H,d);
   box(g,0x439b3f,0,H-.23,0,w+.21,.42,d+.17);
   box(g,0xaacb39,0,H-.054,0,w+.31,.184,d+.22)
  }
 }else if(type==='kite'){
  box(g,0x337880,0,H-1.08,0,w-.2,1.6,d-.2);box(g,0xffac20,0,H-.34,0,w,.56,d);
  box(g,0xffea9d,0,H-.04,0,w+.06,.08,d+.06);box(g,0x3eafad,0,H+.01,0,w-.5,.04,d-.5);
  for(const s of [-1,1])box(g,cream,s*.54,H+.08,0,.4,.065,1.8).rotation.y=s*.75;
  cyl(g,0x388793,0,(H-1)/2,0,w*.32,H-1,1.25,8)
 }else if(type==='basalt'){
  box(g,0x392740,0,H/2,0,w,H,d);
  box(g,0xf97726,0,H-.6,0,w+.12,.23,d+.12);
  box(g,0xffd457,0,H-.125,0,w+.093,.25,d+.093);
  box(g,0xba4c36,0,H,0,w-.53,.03,d-.53);
  for(let i of [-1,1])box(g,0xffe684,i*.465,H+.027,.104,.261,.049,1.54).rotation.y=i*.72
 }else if(type==='column'){
  cyl(g,0xfae1c4,0,H*.5,0,1.08,H);
  for(let j=0;j<4;j++)cyl(g,j===2?gold:0x397d91,0,[.18,.54,H-.48,H-.14][j],0,1.431,.304);
  for(let i=0;i<8;i++)cyl(g,0xd4b996,1.07*cos(i*.785),H*.5,1.07*sin(i*.785),.107,H-.93)
 }else if(type==='tower'){
  cyl(g,0x70425a,0,H/2,0,2.57,H,.781,8);
  cyl(g,0x522f54,0,H-.56,0,2.55,1.176,1,8);
  for(let i=0;i<7;i++)spike(g,i%2?0x946133:0x933f58,2.1*cos(i*.897),H+.907,2.1*sin(i*.897),.476,2.116)
 }else if(type==='tree'){
  cyl(g,0x623b4d,0,8.15,0,6.65,17,.664,9);
  for(let j=0;j<13;j++){
   const r=group(g);r.rotation.y=TAU*j/13;
   line(r,0x854331,[[0,5,0],[3,14,0],[9,17+sin(j)*2,1.2],[11.3,22+sin(j)*2,2]],1.78,8);
   line(r,j%2?0x75314d:0x843d2d,[[0,10,0],[5,4,0],[9,.3,1.2],[13,-.7,1]],1.36);
   for(let k=0;k<2;k++){
    const a=5+k*6;
    orb(r,[0x61416f,0x713778,0xaf466e,0x5b4f80][j%4],a,24+sin(j)*2-k*2,.4,6.2,4.8,5.51)
   }
  }
  for(let j=-2;j<3;j++){spike(g,0xf5a01d,j*2.77,27,3,1.839,12-Math.abs(j)*1.5).rotation.z=-j*.22}
  rock(g,0xff416e,0,28.5,6.64,2.043,3.535,1.557)
 }
 return pack(g)
}
function beach(g,x,z){
 const y=terrain(x,z);const u=group(g,x,y,z),c=pick([scarlet,gold,0x0d94ec]);
 cyl(u,0xf0af6c,0,1.433,0,.076,2.987);
 for(let i=0;i<8;i++){
  const m=orb(u,i%2?c:cream,cos(i*PI/4)*.623,2.57,sin(i*PI/4)*.623,1.06,.174,.521);
  m.rotation.order='YXZ';m.rotation.y=-i*PI/4;m.rotation.z=-.233
 }
 orb(u,c,0,2.91,0,.159);box(u,cream,0,.044,.248,1.79,.087,3.243);box(u,c,0,.101,.248,1.45,.03,2.68)
}
function landscape(scene){
 seed=197;const opaque=[],palms=[],chunks=[];
 for(const a of islands){
  const [x,z,w,d,h,kind]=a;
  const g=group(scene);island(g,a);
  const props=group(scene),tufts=group(scene),far=group(scene);island(far,a,true);tuftField(tufts,a);pack(tufts);chunks.push({x,z,g,props,tufts,far});
  for(let k=0;k<Math.floor(w*(Math.max(Math.abs(x),Math.abs(z))>180?.79:1.8));k++){
   const ang=random()*TAU,m=.773+random()*.23,X=x+cos(ang)*w*m,Z=z+sin(ang)*d*m,y=terrain(X,Z);
   if(kind==='home'&&Math.abs(X)<3.6||kind==='fort'&&Math.abs(X)<5)continue;
   if(k%2===0&&kind!=='city')bush(props,X,y-.15,Z,.532+random()*.82,pick([0xff6055,0xfffa99,0xffa51e]));
   else rock(props,pick([0xe5b686,0xcd9470,0xffd1ab]),X,y-.14,Z,.17+random()*.44,.2+random()*.45,.45);
  }
  if(kind==='reef'||kind==='library')for(let k=0;k<7;k++){
   const ang=random()*TAU;coral(props,x+w*cos(ang)*1.21,z+d*sin(ang)*1.21,.78+random())
  }
  if(kind==='cay'||kind==='reef'){
   palm(props,x-.24*w,z-.48*d,.91+random()*.4);palm(props,x+.315*w,z+.332*d,.6+random()*.37);
   if(kind==='cay')beach(props,x-w*.47,z+d*.19);
  }
  pack(props)
 }
 const accents=group(scene);
 for(let [x,z,s] of [[-6.85,33,1.36],[6.58,33,1.17],[-13,47,1.18],[14,45,.95],[54,2,.8],[76,12,.955],[68,18,.75],[60,-2,.75],[-52,-46,.89],[-44,-67,1.21]]){
  const palmRoot=group(scene);palm(palmRoot,x,z,s);palms.push({o:pack(palmRoot),u:x,v:z});shadow(scene,x,terrain(x,z),z,1.29,1.01)
 }
 for(let [x,z] of [[-8,34],[10,36],[-6,53],[51,6],[66,19]])beach(accents,x,z);
 for(let i=0;i<11;i++){const a=i/11*TAU;coral(accents,-66+cos(a)*19,9+sin(a)*13,.97+random())}
 for(let [x,z,c] of [[-14,7,0xfa4239],[18,33,0xffd568],[24,-48,cream],[48,39,0xff6237],[-48,48,cream],[-88,-30,0xffbd3f],[95,12,cream]]){const a=group(scene);tender(a,x,z,c,x===-14);pack(a)}
 for(let i=0;i<2;i++){
  box(accents,0x8597ae,66,1.637+i*.004,5,i?28:6,.052,i?6:23);
  for(let j=-4;j<=4;j++)box(accents,0xffec94,66+(i?j*2.86:0),1.69,5+(i?0:j*2.62),i?1.338:.114,.03,i?.114:1.218)
 }
 for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){
  const tx=-48+i*4.86,tz=-69+j*.244;
  box(accents,j%2?0x438083:0xe8c99a,tx,1.693+j*.275,tz,4.795,.362,2.42)
 }
 const roots=[];
 for(const [x,z] of [[-63,4],[67,3],[-45,-59]]){
  const root=group(scene),path=[];
  for(let i=0;i<14;i++){
   const u=i/13;path.push([x*(1-u)+3*sin(24*u),-.49+.466*sin(32*u),z-(z+95)*u])
  }
  line(root,0x75334f,path,.547,70);
  for(let j=0;j<13;j++)spike(root,0xd74961,path[j][0],path[j][1]+.66,path[j][2],.273,1.399).rotation.z=.647;
  roots.push(pack(root))
 }
 const street=group(scene);promenade(street);pack(street);
 pack(accents);
 blocks.forEach((b,i)=>{
  const o=building(scene,b,i);if(b[5]!=='pier')opaque.push({o,b});
  if(!['pier','tower','tree'].includes(b[5]))shadow(scene,b[0]+.44,terrain(b[0],b[1]),b[1]-.23,b[2]*.844,b[3]*.757)
 });
 const hills=group(scene),clouds=group(scene);
 skyline(hills);
 for(let k=0;k<22;k++){
  const a=TAU*k/22,cl=group(clouds,sin(a)*182,16+random()*23,cos(a)*182);cl.rotation.y=a;
  for(let j=-3;j<=3;j++)orb(cl,0xfffdf4,j*6.224,0,random()*2,6+random()*4,(9-Math.abs(j)*1.7)*(.75+random()*.7),7)
 }
 pack(hills);pack(clouds);
 return {opaque,roots,hills,clouds,palms,chunks}
}

return {lit,shadow,landscape,atmosphere}})();
