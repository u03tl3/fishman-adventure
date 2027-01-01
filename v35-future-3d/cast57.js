/* Fishman crew. Volumes are assembled once per character and batched per joint.
   All coordinates are local to the joint. Forward is +Z, up is +Y. */
(()=>{
'use strict';
const kits=new WeakMap(),heroes=['fish','kai','humpty','roxy','gozilla'];
function kit(T){
 if(kits.has(T))return kits.get(T);
 const standard=new T.MeshStandardMaterial({vertexColors:true,metalness:.035,roughness:.54});
 const light=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 const bubble=new T.MeshBasicMaterial({color:0x68f7ff,transparent:true,opacity:.2,depthWrite:false});
 const sphere=new T.SphereGeometry(1,24,16);
 const data={standard,light,bubble,sphere,models:new Map()};kits.set(T,data);return data;
}
function sculpt(hero,T,lib){
 const V=T.Vector3,parts=[],pi=Math.PI,sea=hero==='fish',kid=sea||hero==='kai',egg=hero==='humpty',green=hero==='roxy';
 const white=0xfffaf3,ink=0x17223f,blush=0xf18572,skin=0xffbc8d,sky=0x51fff8,
  gold=0xffb52b,teal=0x0fbfc4,red=0xe52e4b,blue=0x196be2,milk=0xffecbd;
 const shapes=new Map();
 function joint(name,parent,x=0,y=0,z=0){
  const bone={name,parent,x,y,z,batches:new Map()};parts.push(bone);return bone;
 }
 function add(bone,shape,tint,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,lit=false){
  if(!bone.batches.has(lit))bone.batches.set(lit,{points:[],normals:[],colors:[],indices:[]});
  const b=bone.batches.get(lit),start=b.points.length/3,attr=shape.attributes;
  const matrix=new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V(sx,sy,sz));
  const nmat=new T.Matrix3().getNormalMatrix(matrix),v=new V(),col=new T.Color(tint);
  for(let i=0;i<attr.position.count;i++){
   v.fromBufferAttribute(attr.position,i).applyMatrix4(matrix);b.points.push(v.x,v.y,v.z);
   v.fromBufferAttribute(attr.normal,i).applyMatrix3(nmat).normalize();b.normals.push(v.x,v.y,v.z);
   const tone=lit?1:.92+.08*v.y;
   b.colors.push(col.r*tone,col.g*tone,col.b*tone);
  }
  for(const id of shape.index.array)b.indices.push(start+id);
 }
 function oval(b,c,x,y,z,a,h,d,rx=0,ry=0,rz=0,lit=false){
  const size=Math.max(a,h,d),n=size>.5?22:size>.23?14:10;
  if(!shapes.has(n))shapes.set(n,new T.SphereGeometry(1,n,Math.round(n*.67)));
  add(b,shapes.get(n),c,x,y,z,a,h,d,rx,ry,rz,lit);
 }
 // Swept contours for fins, hair tufts, claws and curved seams. Each station
 // specifies XYZ and two radii along the parallel-transported cross section.
 function sweep(b,c,sections,axis=[1,0,0],glow=false,n=9){
  const vertices=[],ids=[],points=sections.map(p=>new V(...p)),a=new V(...axis),d=new V(),u=new V(),v=new V();
  for(let j=0;j<points.length;j++){
   d.subVectors(points[Math.min(j+1,points.length-1)],points[Math.max(0,j-1)]).normalize();
   if(Math.abs(d.dot(a))>.995)a.set(0,0,1);
   if(Math.abs(d.dot(a))>.995)a.set(0,1,0);
   v.crossVectors(d,a).normalize();u.crossVectors(v,d).normalize();a.copy(u);
   const p=points[j],r=sections[j][3],w=sections[j][4]??r;
   for(let i=0;i<n;i++){
    const q=2*pi*i/n,s=Math.cos(q)*r,t=Math.sin(q)*w;
    vertices.push(p.x+s*u.x+t*v.x,p.y+s*u.y+t*v.y,p.z+s*u.z+t*v.z);
    const k=j*n+i,l=j*n+(i+1)%n;
    if(j)ids.push(k-n,l-n,k,l-n,l,k);
   }
  }
  for(let i=1,j=vertices.length/3-n;i<n-1;i++)ids.push(0,i+1,i,j,j+i,j+i+1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(ids);g.computeVertexNormals();add(b,g,c,0,0,0,1,1,1,0,0,0,glow);
 }
 function band(b,c,xyz,r,lit=false){
  const line=new T.CatmullRomCurve3(xyz.map(p=>new V(...p)));
  const g=new T.TubeGeometry(line,Math.max(6,xyz.length*2),r,6,false);
  add(b,g,c,0,0,0,1,1,1,0,0,0,lit);
 }
 const body=joint('body','root'),head=joint('head','body',0,kid?2.135:egg?1.52:2.08,kid?.13:egg?0:.31);
 const eyes=joint('eyes','head',0,kid?.002:egg?.27:.368,0);
 const both=[-1,1];
 function eye(side,w,z,r,h,iris,yaw=.23){
  const x=w*side,y=.005;
  oval(eyes,ink,x,y,z,r*1.1,h*1.09,r*.61,0,side*yaw);
  oval(eyes,white,x,y-.009,z+.012,r,h,r*.629,0,side*yaw);
  oval(eyes,iris,x+.004,y-.012,z+r*.48,r*.73,h*.88,r*.31,0,side*yaw);
  oval(eyes,0x0b162e,x+.003,y+.01,z+r*.62,r*.57,h*.67,r*.25,0,side*yaw);
  oval(eyes,0xffffff,x-r*.21,h*.38,z+r*.85,r*.26,h*.205,.017,0,0,0,true);
  oval(eyes,0xfffcf4,x+r*.23,-h*.5,z+r*.79,r*.115,h*.09,.013,0,0,0,true);
 }
 if(kid){
  const hair=sea?0x753324:0x242344,litHair=sea?0xa64c25:0x3f3c60,shade=sea?0x522232:0x171f37;
  oval(head,skin,0,0,0,.725,.715,.672);
  oval(head,skin,0,-.165,.14,.654,.507,.566);
  for(const s of both){
   oval(head,skin,s*.68,-.102,-.017,.143,.169,.129);
   oval(head,0xe78362,s*.718,-.107,.063,.078,.099,.063);
   eye(s,.274,.608,.134,.185,sea?0x14648b:0x794221,.32);
   oval(head,0xf79072,s*.439,-.176,.552,.099,.049,.015,0,s*.61,-s*.14);
   band(head,shade,[[s*.132,.252,.592],[s*.288,.304,.535],[s*.433,.261,.47]],.032);
  }
  oval(head,0xffb383,0,-.12,.686,.072,.062,.07);
  band(head,0x7d3440,[[-.183,-.277,.671],[-.079,-.328,.675],[.042,-.327,.677],[.16,-.275,.676]],.024);
  oval(head,shade,0,.192,-.158,.792,.748,.685);
  for(const s of both)for(let i=0;i<4;i++){
   const off=i*.183;
   oval(head,i%2?litHair:hair,s*(.693-i*.032),.334-off*.95,-.007-off*1.04,.154,.335,.263,-.53,s*.25,s*.18);
  }
  for(let j=-2;j<3;j++){
   const x=j*.268,tip=j===1?.4:.17;
   sweep(head,j%2?hair:litHair,[[x,.48,.246,.235,.215],[x-.03,.716-j*j*.04,.207,.257,.244],[x+.11,.896-j*j*.05,.029,.18,.193],[x+tip,1.10-j*j*.076,-.153,.014,.025]]);
   sweep(head,j%2?litHair:hair,[[x,.758-j*j*.045,.19,.181,.177],[x+.054,.623-j*j*.054,.49-j*j*.05,.201,.137],[x-.076,.452-j*j*.044,.515-j*j*.047,.138,.093],[x-.18,.285-j*j*.038,.471-j*j*.03,.011,.021]]);
  }
  // Seamless back of the hair, readable when the camera trails the player.
  for(let j=-2;j<=2;j++){
   const x=j*.252;
   sweep(head,j%2?hair:shade,[[x,.546,.003,.209,.35],[x,.3,-.56+j*j*.047,.228,.319],[x-.055,-.032,-.647+j*j*.048,.226,.221],[x+.04,-.454,-.659+j*j*.049,.033,.018]]);
  }
  if(!sea){
   band(head,ink,[[-.714,.398,.328],[-.742,.434,-.275],[0,.47,-.812],[.742,.434,-.275],[.714,.398,.328]],.092);
   band(head,gold,[[-.51,.534,.67],[0,.567,.731],[.51,.534,.67]],.064);
   for(const s of both){
    oval(head,ink,s*.318,.545,.547,.337,.301,.197,-.32,s*.32);
    oval(head,gold,s*.327,.565,.64,.291,.27,.15,-.32,s*.32);
    oval(head,0x0465d8,s*.34,.58,.699,.244,.22,.141,-.32,s*.32);
    oval(head,0x43f0ff,s*.355,.609,.733,.212,.176,.117,-.32,s*.32);
    oval(head,white,s*.347-.064,.658,.837,.076,.039,.017,0,0,-.46,true);
   }
  }
  oval(body,sea?skin:blue,0,1.122,0,.48,.621,.385);
  if(sea){
   const tail=joint('tail','body',0,.82,-.099);
   sweep(tail,teal,[[0,.133,.008,.446,.379],[0,-.092,.007,.465,.437],[0,-.315,-.228,.436,.366],[0,-.43,-.607,.292,.273],[0,-.358,-.964,.221,.165],[0,-.136,-1.23,.135,.11]],[1,0,0],false,18);
   oval(body,0x159eaa,0,.957,0,.5,.136,.452);oval(body,sky,0,1.007,0,.505,.071,.45);
   oval(tail,0x0a96db,0,-.189,-1.195,.191,.164,.209,.161);
   for(const s of both){
    sweep(tail,0x0a96db,[[0,-.231,-1.147,.151,.117],[s*.18,.002,-1.326,.236,.13],[s*.506,.211,-1.544,.235,.074],[s*.783,.423,-1.73,.014,.022]]);
    band(tail,0x73ffeb,[[0,-.143,-1.189],[s*.297,.131,-1.358],[s*.539,.277,-1.535]],.023,true);
    for(let i=0;i<4;i++)oval(tail,i%2?0x1ab8ae:0x53e7cf,s*[.427,.409,.316,.242][i],[-.083,-.228,-.329,-.373][i],-.08-i*.197,.052,.092,.146,.27);
   }
   for(let j=-1;j<2;j++)oval(tail,0x67ebd3,.195*j,-.093,.419-j*j*.048,.109,.097,.022,0,j*.48);
   oval(body,red,0,1.538,.049,.536,.169,.465);
   oval(body,0xff6244,0,1.586,.039,.544,.1,.471);
   const scarf=joint('scarf','body',-.267,1.524,-.293);
   for(const s of both)sweep(scarf,s>0?red:0xff5338,[[0,0,0,.13,.083],[s*.106,.051,-.25,.17,.061],[s*.137-.121,.038,-.654,.158,.057],[s*.202-.206,s*.098,-1.02,.04,.034]]);
   const pod=joint('pod','root',0,.205,-.169);
   oval(pod,0x082b54,0,0,0,.81,.19,1.142);
   oval(pod,sky,0,.025,0,.869,.128,1.153,0,0,0,true);
   oval(pod,0xeaf8ff,0,.117,0,.869,.137,1.164);
   oval(pod,0x147499,0,.155,0,.707,.14,.967);
   for(const s of both)oval(pod,gold,s*.68,.105,-.24,.177,.157,.703);
  }else{
   oval(body,ink,0,.696,0,.517,.279,.398);
   oval(body,gold,0,.824,0,.513,.087,.417);
   oval(body,0xf7fbff,0,1.215,.31,.198,.409,.101);
   for(const s of both){
    oval(body,blue,s*.274,1.201,.15,.227,.43,.229,0,0,-s*.17);
    oval(body,0x19314d,s*.363,1.202,.202,.097,.397,.121,.07,.07,-s*.12);
    oval(body,gold,s*.334,1.165,.333,.052,.052,.03);
    oval(body,ink,s*.27,1.174,-.424,.268,.458,.304);
    oval(body,0x1476cd,s*.27,1.175,-.498,.244,.39,.272);
    oval(body,sky,s*.27,1.19,-.738,.124,.193,.047,0,0,0,true);
   }
  }
  for(const s of both){
   const arm=joint(s<0?'left':'right','body',s*.412,1.363,0);
   oval(arm,sea?skin:blue,s*.152,-.17,.076,.185,.338,.2,-.37,0,s*.441);
   oval(arm,sea?gold:ink,s*.26,-.357,.268,.185,.194,.165,-.68);
   oval(arm,sea?sky:gold,s*.268,-.374,.318,.188,.169,.074,-.4,0,0,sea);
   oval(arm,sea?skin:0x25314c,s*.27,-.409,.46,.197,.193,.206);
   oval(arm,skin,s*.151,-.344,.559,.095,.105,.112);
  }
 }else if(egg){
  oval(head,0xfff0ce,0,-.066,0,1.044,1.247,.935);
  oval(head,0xfff0ce,0,.301,0,.956,1.034,.879);
  for(const s of both){
   eye(s,.365,.81,.201,.256,0x1183bf,.34);
   oval(head,blush,s*.59,-.017,.762,.127,.075,.025,0,s*.57);
   const arm=joint(s<0?'left':'right','body',s*.874,1.384,0);
   oval(arm,0xe09824,s*.13,.09,.033,.216,.128,.145,.05,0,s*.64);
   oval(arm,gold,s*.255,.193,.128,.213,.232,.217);
   oval(arm,0xffd340,s*.23,.196,.275,.146,.117,.127);
  }
  oval(head,0x67252d,0,-.22,.903,.32,.227,.098);
  oval(head,0xff5863,0,-.306,.984,.195,.103,.043);
  for(const s of both){
   band(head,gold,[[s*.069,.697,-.805],[s*.318,.54,-.841],[s*.613,.639,-.605],[s*.794,.326,-.503],[s*.963,.311,-.118]],.04);
   const points=[[s*.09,1.026,.627],[s*.307,.902,.664],[s*.468,.982,.517],[s*.677,.714,.535],[s*.751,.688,.476],[s*.908,.263,.337],[s*1.02,.076,.196],[s*1.039,-.237,.072],[s*.84,-.668,.362],[s*.482,-.656,.702],[s*.398,-.916,.603]];
   band(head,0x906039,points,.052);
   band(head,sky,points.map(([x,y,z])=>[x,y,z+.035]),.029,true);
   oval(head,gold,s*.724,.682,.486,.133,.127,.096);
  }
 }else{
  const c=green?0x77c941:0x168c9b,deep=green?0x25843d:0x13567c,plate=green?0xff6532:0x36deff;
  oval(body,c,0,1.062,-.142,.869,.947,.822);
  oval(body,milk,0,1.027,.287,.665,.773,.479);
  const tail=joint('tail','body',0,.855,-.61);
  sweep(tail,c,[[0,.221,0,.662,.668],[0,-.041,-.482,.447,.444],[0,.031,-.952,.352,.317],[0,.282,-1.334,.262,.256],[0,.705,-1.611,.137,.123],[0,1.036,-1.68,.016,.018]]);
  for(let i=0;i<7;i++){
   const z=-.257-i*.249,y=[1.93,1.82,1.588,1.409,1.276,1.198,1.23][i];
   const p=i<4?body:tail,h=p===tail?y-.855:y,w=p===tail?z+.61:z;
   sweep(p,plate,[[0,h-.136,w,.188,.248],[0,h+.179,w-.076,.14,.174],[0,h+(green?.373:.536),w-.242,.017,.024]]);
  }
  oval(head,c,0,0,-.048,.843,.827,.791);
  oval(head,milk,0,-.337,.509,.767,.46,.784);
  oval(head,0x69223b,0,-.207,.653,.777,.314,.794);
  oval(head,0xeb4851,0,-.303,1.225,.345,.098,.225);
  oval(head,c,0,-.013,.823,.765,.347,.715);
  for(const s of both){
   eye(s,.461,.577,.216,.239,green?0xc16525:0x0b97ba,.61);
   oval(head,c,s*.491,.639,.448,.303,.105,.232,-.107,s*.495,s*(green?-.055:.269));
   oval(head,deep,s*.299,.149,1.331,.087,.065,.132,-.419,s*.317);
   for(let j=0;j<3;j++){
    const x=s*(.133+j*.206),z=1.392-j*j*.055;
    sweep(head,white,[[x,-.134,z,.086],[x,-.227,z,.067],[x,-.31-j*.026,z+.012,.006]]);
   }
   const arm=joint(s<0?'left':'right','body',s*.658,1.348,.147);
   oval(arm,c,s*.071,-.127,.176,.272,.314,.285);
   oval(arm,deep,s*.144,-.253,.343,.215,.228,.211);
   oval(arm,c,s*.15,-.286,.49,.229,.215,.221);
   for(let i=-1;i<=1;i++)oval(arm,green?deep:ink,s*.15+i*.092,-.356,.657,.049,.073,.089,.455);
   for(let i=0;i<3;i++)oval(head,deep,s*(.769-i*.047),.238-i*.092,-.208-i*.123,.065,.066,.136,.299,s*.277);
   if(!green)for(let j=0;j<3;j++)oval(body,0xede0bb,s*.617,1.701-j*.224,-.311-j*.164,.228,.198,.179);
  }
 }
 if(!sea)for(const s of both){
  const foot=joint(s<0?'legL':'legR','body',s*(kid?.272:.495),kid?.621:.56,0);
  const base=kid?ink:egg?gold:green?0x66b637:0x157387;
  oval(foot,base,s*.027,-.17,0,kid?.209:egg?.15:.381,.302,kid?.203:egg?.15:.428);
  oval(foot,kid?blue:base,s*.055,kid?-.43:-.36,.1,kid?.252:.344,.211,kid?.364:.41);
  if(kid||egg)oval(foot,kid?white:0xe9871e,s*.055,kid?-.552:-.47,.12,kid?.264:.357,.078,kid?.379:.439);
  if(!kid&&!egg)for(let i=-1;i<=1;i++)oval(foot,milk,i*.162+s*.055,-.425,.433,.095,.094,.17,.18,0,i*.22);
 }
 for(const p of parts){
  p.meshes=[];
  for(const [lit,b] of p.batches){
   const g=new T.BufferGeometry();
   for(const [attr,v] of [['position',b.points],['normal',b.normals],['color',b.colors]])g.setAttribute(attr,new T.Float32BufferAttribute(v,3));
   g.setIndex(b.indices);g.computeBoundingSphere();
   p.meshes.push([g,lit?lib.light:lib.standard]);
  }
  delete p.batches;
 }
 return parts;
}
function make(hero,T){
 if(!heroes.includes(hero)||!T)return null;
 const lib=kit(T);
 if(!lib.models.has(hero))lib.models.set(hero,sculpt(hero,T,lib));
 const root=new T.Group(),j={root};
 for(const p of lib.models.get(hero)){
  const bone=j[p.name]=new T.Group();bone.name=p.name;bone.position.set(p.x,p.y,p.z);j[p.parent].add(bone);
  for(const [g,m] of p.meshes){
   const surface=new T.Mesh(g,m);surface.castShadow=m===lib.standard;surface.receiveShadow=false;bone.add(surface);
  }
 }
 const weapon=new T.Group();weapon.position.set(hero==='humpty'?1.06:.84,hero==='humpty'?1.56:1.13,.685);j.body.add(weapon);
 const shield=new T.Mesh(lib.sphere,lib.bubble);shield.scale.set(1.59,1.878,1.72);shield.position.y=1.55;shield.visible=false;root.add(shield);
 if(j.pod)j.pod.visible=false;
 Object.assign(root.userData,{hero,body:j.body,tail:j.tail,legs:j.legL?[j.legL,j.legR]:[],pod:j.pod,shield,weapon,joints:j});
 return root;
}
function pose(root,{time=0,speed=0,fire=0,phase=time*Math.PI/.3}={}){
 const data=root?.userData,j=data?.joints;if(!j)return;
 const step=Math.sin(phase),breath=Math.sin(3.1*time),stride=step*speed;
 j.head.rotation.x=-.096+.045*breath+.042*fire;
 j.head.rotation.y=.076*Math.sin(time*1.7)+.042*stride;
 j.eyes.scale.y=1-.936*Math.pow(Math.max(0,Math.cos(time*1.55-3)),470);
 j.left.rotation.x=-.55*stride+.047*breath;
 j.right.rotation.x=.39*stride-.41*fire;
 for(let i=0;i<data.legs.length;i++)data.legs[i].rotation.x=(i===0?1:-1)*stride*.496;
 if(j.tail){j.tail.rotation.y=.255*stride+.153*Math.sin(time*3.3);j.tail.rotation.x=.097*Math.sin(time*3.7);}
 if(j.scarf)j.scarf.rotation.x=.146*Math.sin(time*6)+speed*.31;
 data.weapon.position.z=.685-.128*fire;
}
window.FishmanModels={make,pose};
})();
