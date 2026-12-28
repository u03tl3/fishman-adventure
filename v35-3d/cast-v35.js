/* Exact user-provided V35 character artwork on rounded, lit relief meshes.
   The world/camera, weapons, platforms and collisions are fully 3D. */
(()=>{'use strict';const T=window.THREE;if(!T)return;
const files={fish:'assets/fishman_side.webp',kai:'assets/kai_34.webp',roxy:'assets/roxy.png',humpty:'assets/humpty.png',gozilla:'assets/gozilla.png'},cache=new Map();
function load(hero){if(cache.has(hero))return cache.get(hero);const promise=new Promise(resolve=>{const img=new Image();img.onload=()=>{
 const canvas=document.createElement('canvas'),N=64;canvas.width=N;canvas.height=N;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0,N,N);const pix=c.getImageData(0,0,N,N).data;
 const aspect=img.width/img.height,height=hero==='gozilla'?3.6:hero==='roxy'?3.1:hero==='humpty'?2.8:3.3,width=height*aspect;
 const pos=[],uv=[],indices=[],depth=[];
 for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){
  const alpha=pix[(Math.min(N-1,y)*N+Math.min(N-1,x))*4+3]/255;
  const rounded=Math.sqrt(Math.max(0,1-Math.pow((x/N-.5)*1.85,2)-Math.pow((y/N-.5)*1.6,2)));
  const z=alpha>.1?.15+rounded*.4:0;depth.push(z);pos.push((x/N-.5)*width,(1-y/N)*height,z);uv.push(x/N,1-y/N);
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(pix[(y*N+x)*4+3]<35)continue;const a=y*(N+1)+x,b=a+1,d=a+N+1,e=d+1;indices.push(a,d,b,b,d,e);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const texture=new T.Texture(img);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;texture.anisotropy=4;
 const material=new T.MeshStandardMaterial({map:texture,alphaTest:.28,side:T.DoubleSide,roughness:.72,metalness:0,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.3});resolve({geometry,material,width,height});};img.onerror=()=>resolve(null);img.src=files[hero];});cache.set(hero,promise);return promise;}
window.FishmanV35Cast={files,attach(root,hero){if(!files[hero])return;load(hero).then(data=>{if(!data)return;const body=root.userData.body,weapon=root.userData.weapon;body.clear();const relief=new T.Mesh(data.geometry,data.material);relief.castShadow=true;relief.receiveShadow=true;body.add(relief);body.add(weapon);weapon.position.set(data.width*.4,data.height*.38,.6);root.userData.illustrated=true;root.userData.artSize=data.height;});},ready:()=>Promise.all(Object.keys(files).map(load))};
})();
