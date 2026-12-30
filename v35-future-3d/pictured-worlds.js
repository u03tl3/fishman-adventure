/* The four supplied picture worlds, assembled beside the shared walkable geometry. */
(()=>{'use strict';
const themes=[
 {name:'Glass City Promenade',cell:0,sky:'#60caff',water:'#19c7d2',deep:'#087dba',stone:'#eee7d8',side:'#9da5a2',gold:'#d5aa4d',glow:'#75ffff'},
 {name:'Luminous Forest Bridges',cell:1,sky:'#57bdbb',water:'#1bb7be',deep:'#155876',stone:'#8caca9',side:'#4d7576',gold:'#bcb875',glow:'#7cffe1'},
 {name:'Underwater Library Walk',cell:2,sky:'#0c6d9d',water:'#169fae',deep:'#033b69',stone:'#dbdfd2',side:'#719ca3',gold:'#d8ba6b',glow:'#8cf7ff'},
 {name:'Crystal Citadel Causeway',cell:3,sky:'#6444b7',water:'#aa85e0',deep:'#33396d',stone:'#858ca6',side:'#414766',gold:'#e0bd67',glow:'#d19bff'}
];
const mapping=[0,1,0,0,3,2,2,2,1,3],art=new Image();art.src='assets/pictured-worlds.png';
const theme=level=>themes[mapping[level]||0];
function props(s){const out=[],length=s.g.challenge||s.g.arena?1000:s.g.runLength||6000;for(let x=150,i=0;x<length+350;x+=520,i++)out.push({x,y:175+(i%2)*25,size:310+(i%3)*25});return out;}
function backdrop(c,s,time,project,view){const b=theme(s.level);const sky=c.createLinearGradient(0,0,0,620);sky.addColorStop(0,b.sky);sky.addColorStop(.4,b.water);sky.addColorStop(1,b.deep);c.fillStyle=sky;c.fillRect(0,0,1000,620);
 c.save();
 if(b.cell===3){c.globalAlpha=.7;c.fillStyle='#d5b6ff';c.beginPath();c.arc(805,116,76,0,Math.PI*2);c.fill();c.strokeStyle='#e3cbff';c.lineWidth=7;c.beginPath();c.ellipse(805,116,156,26,-.36,0,Math.PI*2);c.stroke();for(let i=0;i<80;i++){c.fillStyle='#ffe9ff';c.fillRect((i*177)%1000,(i*71)%480,1+i%2,1+i%2);}}
 else{for(let i=0;i<9;i++){c.globalAlpha=.1;c.fillStyle='#eaffef';c.beginPath();c.moveTo(i*160-90,0);c.lineTo(i*160+250,620);c.lineTo(i*160+340,620);c.lineTo(i*160+40,0);c.fill();}}
 c.globalAlpha=.2;c.strokeStyle='#d3ffff';c.lineWidth=1;
 for(let y=-200;y<1000;y+=50)for(let x=Math.floor((view.cx-1200)/130)*130;x<view.cx+1200;x+=130){const p=project(x,y,-4);c.beginPath();c.ellipse(p.x+Math.sin(time+x)*4,p.y,44*view.zoom,7*view.zoom,-.25,0,Math.PI*2);c.stroke();}
 if(b.cell===2)for(let i=0;i<24;i++){const x=(i*149)%1000,y=620-((i*103+time*15)%650);c.globalAlpha=.25;c.beginPath();c.arc(x,y,3+i%5,0,Math.PI*2);c.stroke();}
 c.restore();
}
function decorations(c,s,add){const b=theme(s.level);for(const obj of props(s))add(obj.x,obj.y,(p,z)=>{if(art.complete&&art.width){const w=obj.size*z,h=w;c.drawImage(art,(b.cell%2)*art.width/2,Math.floor(b.cell/2)*art.height/2,art.width/2,art.height/2,p.x-w*.5,p.y-h+25*z,w,h);}else{c.fillStyle=b.side;c.fillRect(p.x-65*z,p.y-180*z,130*z,180*z);c.fillStyle=b.glow;c.fillRect(p.x-40*z,p.y-160*z,80*z,130*z);}});
}
function build(T,parent,mesh,s,sx,sz){const b=theme(s.level),cell=b.cell;
 const gold=b.gold,stone=b.stone,glass=cell===3?'#8665d4':'#63d6df';
 const column=(x,z,h,r=.2)=>{mesh(parent,'cylinder',stone,x,h/2,z,r,h,r);mesh(parent,'cylinder',gold,x,.12,z,r*1.35,.24,r*1.35);mesh(parent,'cylinder',gold,x,h-.1,z,r*1.35,.2,r*1.35);};
 for(const o of props(s)){
  const x=sx(o.x),z=sz(o.y)-1;
  if(cell===1){mesh(parent,'cylinder','#497564',x,2.1,z,.7,6,.75);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const branch=mesh(parent,'cylinder','#65885d',x+Math.sin(a),4.6,z+Math.cos(a),.25,4,.27);branch.rotation.z=Math.sin(a)*.5;branch.rotation.x=Math.cos(a)*.5;mesh(parent,'sphere',i%2?'#4fb972':'#278b70',x+Math.sin(a)*2.1,6.3,z+Math.cos(a)*2,2.4,1.3,1.8);mesh(parent,'crystal',b.glow,x+Math.sin(a),3.7,z+.7,.11,1.7,.1,true);}}
  else if(cell===3){mesh(parent,'cylinder','#514f76',x,2.2,z,2.6,4.4,2.6);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,tx=x+Math.sin(a)*2.2,tz=z+Math.cos(a)*2.2,h=5+i%3;column(tx,tz,h,.33);mesh(parent,'cone',gold,tx,h+.9,tz,.65,1.8,.65);mesh(parent,'crystal','#c18aff',tx,h-.5,tz+.4,.22,1,.22,true);}mesh(parent,'crystal','#d5a5ff',x,7,z,1.1,2.5,1.1,true);}
  else{mesh(parent,'cylinder',stone,x,1.5,z,3.2,3,2.8);mesh(parent,'cylinder',glass,x,2.1,z,2.93,2.7,2.55,false,.58);mesh(parent,'sphere',glass,x,3.6,z,3,1.8,2.65,false,.6);for(let i=0;i<8;i++){const a=i*Math.PI/4;column(x+Math.sin(a)*3,z+Math.cos(a)*2.7,3.7,.18);const band=mesh(parent,'ring',gold,x,3.6,z,3,1.7,2.65);band.rotation.y=a;}for(const h of [.3,1.2,3.5]){const ring=mesh(parent,'ring',gold,x,h,z,3.25,2.9,1);ring.rotation.x=Math.PI/2;}if(cell===2)for(let row=0;row<5;row++)for(let j=0;j<7;j++)mesh(parent,'box',['#c7a46d','#448f9b','#be769a'][j%3],x-2.2+j*.64,.6+row*.48,z+2.7,.43,.38,.16);}
  // Detailed generated facade is attached to each dimensional building, never used as a full-screen background.
  const atlas=window.FishmanPicturedWorlds.texture||(window.FishmanPicturedWorlds.texture=new T.TextureLoader().load('assets/pictured-worlds.png'));
  atlas.colorSpace=T.SRGBColorSpace;
  const textures=window.FishmanPicturedWorlds.cells||(window.FishmanPicturedWorlds.cells=[]);
  if(!textures[cell]){const tex=atlas.clone();tex.repeat.set(.5,.5);tex.offset.set(cell%2*.5,cell<2?.5:0);tex.needsUpdate=true;textures[cell]=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.06,side:T.DoubleSide,toneMapped:false});}
  const facade=mesh(parent,'box',stone,x,3.5,z+3.1,8,7,.01);facade.geometry=window.FishmanPicturedWorlds.facadeGeometry||(window.FishmanPicturedWorlds.facadeGeometry=new T.PlaneGeometry(1,1));facade.material=textures[cell];facade.scale.set(10,10,1);facade.position.y=4.8;facade.castShadow=false;
 }
 // Crystal flowers, coral, and luminous plants are small objects along both banks.
 const length=s.g.challenge||s.g.arena?1000:s.g.runLength||6000;
 for(let xx=180,i=0;xx<length;xx+=190,i++){const x=sx(xx),z=sz(i%2?590:105);for(let k=0;k<3;k++){const a=k*2.1;mesh(parent,'cylinder',cell===1?'#41644f':'#a0a9a0',x+Math.sin(a)*.3,.3,z+Math.cos(a)*.3,.07,.8,.07);mesh(parent,'crystal',[b.glow,'#bd8bff','#ffbf90'][k],x+Math.sin(a)*.4,.85,z+Math.cos(a)*.4,.22,.55,.3,true);}}
}
window.FishmanPicturedWorlds={theme,props,backdrop,decorations,build,art};
})();
