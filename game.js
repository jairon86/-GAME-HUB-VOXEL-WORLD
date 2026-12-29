import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s);
const MOBILE=matchMedia('(pointer:coarse)').matches;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x83c7ee);
scene.fog=new THREE.Fog(0x83c7ee,MOBILE_FOG_START(),MOBILE_FOG_END());
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,220);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,MOBILE?1.2:1.6));
renderer.shadowMap.enabled=!MOBILE;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
$('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdaf3ff,0x65764c,2));
const sun=new THREE.DirectionalLight(0xfff1d0,2.1);sun.position.set(-35,65,25);scene.add(sun);
if(!MOBILE){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-34;sun.shadow.camera.right=34;sun.shadow.camera.top=34;sun.shadow.camera.bottom=-34;sun.shadow.camera.near=1;sun.shadow.camera.far=130;sun.shadow.bias=-0.00025;}

// Texturas procedurales reales: cada material usa un mapa de 128 × 128 píxeles.
const PALETTES={
 grass:['#477c32','#5d9d3b','#79b84b','#315d2a'],dirt:['#68432d','#815333','#a16c43','#543522'],
 stone:['#62696d','#7d8589','#969da0','#4e5559'],wood:['#684124','#8b572f','#ae7544','#4e301e'],
 leaves:['#174e32','#267244','#398b4d','#65a95a'],sand:['#b69b5e','#d0b779','#e7d49a','#9d824d'],
 water:['#176f9b','#248db5','#55b4ce','#0e527a'],snow:['#cbd9e3','#e5edf2','#ffffff','#aabdc9'],
 ice:['#70b8ce','#9bd7e4','#d0f2f5','#4d91ac'],gravel:['#55595a','#777b7c','#969797','#3e4243'],
 clay:['#874f48','#a96358','#c47a6b','#713e3a'],sandstone:['#a88756','#c6a66d','#dec58d','#896c45'],
 red_sand:['#91482f','#b75c3a','#d17a4e','#783923'],moss:['#304d2d','#456b39','#62834a','#243d27'],
 darkstone:['#292b35','#414451','#555967','#1c1e26'],obsidian:['#171523','#29243f','#40365d','#0d0c16'],
 crystal:['#6547a0','#9470d1','#c5a8f0','#39245f'],cactus:['#286b3d','#3d9654','#70b96b','#1c4e31'],
 flower:['#bd3c70','#e95a91','#ff9cba','#79264e'],mushroom:['#9c392c','#d75b43','#ef9470','#70271f']
};
let textureSeed=1947;
function randomPixel(){textureSeed=(textureSeed*1664525+1013904223)>>>0;return textureSeed/4294967296}
function makeBlockTexture(type){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
 const ctx=canvas.getContext('2d',{alpha:false}),palette=PALETTES[type]||PALETTES.stone;
 ctx.fillStyle=palette[1];ctx.fillRect(0,0,128,128);
 // Variación fina y agrupada para que el material no parezca un color plano.
 for(let i=0;i<2600;i++){
  const x=Math.floor(randomPixel()*128),y=Math.floor(randomPixel()*128);
  const size=type==='leaves'||type==='gravel'?2+Math.floor(randomPixel()*4):1+Math.floor(randomPixel()*3);
  ctx.globalAlpha=.22+randomPixel()*.48;ctx.fillStyle=palette[Math.floor(randomPixel()*palette.length)];
  ctx.fillRect(x,y,size,size);
 }
 ctx.globalAlpha=1;
 if(type==='wood'){
  for(let x=8;x<128;x+=17){ctx.strokeStyle=palette[x%2?0:2];ctx.globalAlpha=.45;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x-5,38,x+5,85,x,128);ctx.stroke()}
 }else if(type==='stone'||type==='darkstone'||type==='obsidian'){
  ctx.globalAlpha=.35;ctx.strokeStyle=palette[0];ctx.lineWidth=1;
  for(let i=0;i<16;i++){const x=randomPixel()*128,y=randomPixel()*128;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+randomPixel()*18-9,y+randomPixel()*18-9);ctx.stroke()}
 }else if(type==='leaves'||type==='moss'||type==='grass'){
  for(let i=0;i<90;i++){ctx.globalAlpha=.45;ctx.fillStyle=palette[Math.floor(randomPixel()*palette.length)];ctx.beginPath();ctx.arc(randomPixel()*128,randomPixel()*128,1+randomPixel()*3,0,Math.PI*2);ctx.fill()}
 }else if(type==='sand'||type==='red_sand'||type==='sandstone'){
  ctx.globalAlpha=.25;ctx.fillStyle=palette[0];for(let y=8;y<128;y+=19){ctx.fillRect(0,y,128,1)}
 }
 ctx.globalAlpha=1;
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.anisotropy=Math.min(MOBILE?2:4,renderer.capabilities.getMaxAnisotropy());
 return tex;
}
const MAT={};
for(const type of Object.keys(PALETTES)){
 const transparent=type==='water'||type==='ice';
 MAT[type]=new THREE.MeshStandardMaterial({
  map:makeBlockTexture(type),color:0xffffff,roughness:(type==='ice'||type==='water')?0.28:0.92,
  metalness:type==='obsidian'?0.18:0, bumpMap:makeBlockTexture(type), bumpScale:type==='water'?0.012:0.055, transparent,opacity:type==='water'?.78:type==='ice'?.88:1
 });
}
const SIZE=16;
const RENDER_DISTANCE=MOBILE?1:2;
function MOBILE_FOG_START(){return matchMedia('(pointer:coarse)').matches?27:42}
function MOBILE_FOG_END(){return matchMedia('(pointer:coarse)').matches?72:125}
const cube=new THREE.BoxGeometry(1,1,1);
const chunks=new Map();
const edits=new Map();
const ray=new THREE.Raycaster();
let selected='grass',mode='creative',started=false,toastTimer=0;
let yaw=0,pitch=-.18,velocityY=0,onGround=false;
const keys={};
const movement={forward:false,back:false,left:false,right:false};
const k3=(x,y,z)=>x+','+y+','+z;
const chunkKey=(x,z)=>x+','+z;
const floorChunk=n=>Math.floor(n/SIZE);
function hash(x,z){const v=Math.sin(x*127.1+z*311.7+913.7)*43758.5453123;return v-Math.floor(v)}
function smooth(a,b,t){t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
function noise(x,z,scale){const gx=x/scale,gz=z/scale,ix=Math.floor(gx),iz=Math.floor(gz),fx=gx-ix,fz=gz-iz;const a=hash(ix,iz),b=hash(ix+1,iz),c=hash(ix,iz+1),d=hash(ix+1,iz+1);const u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v}
function biomeAt(x,z){
 const n=noise(x+1200,z-900,150),detail=noise(x-700,z+400,57);
 if(n<.12)return 'desert';if(n<.23)return 'savanna';if(n<.35)return 'badlands';if(n<.48)return 'swamp';if(n<.61)return 'plains';if(n<.73)return 'forest';if(n<.84)return 'taiga';if(n<.94)return 'snow';return detail>.55?'mountains':'crystal';
}
function heightAt(x,z){
 const biome=biomeAt(x,z),broad=noise(x,z,76),detail=noise(x,z,23),ridge=1-Math.abs(noise(x+800,z-300,48)*2-1);
 const base=biome==='mountains'?17:biome==='badlands'?10:biome==='swamp'?5:biome==='desert'?7:biome==='snow'?11:8;
 const amplitude=biome==='mountains'?30:biome==='badlands'?13:biome==='swamp'?3:biome==='plains'?7:12;
 return Math.floor(base+broad*amplitude+detail*(biome==='mountains'?8:4)+(biome==='mountains'?Math.pow(ridge,3)*22:0));
}
function addBase(map,x,y,z,type){map.set(k3(x,y,z),{x,y,z,type})}
function baseChunk(cx,cz){
 const map=new Map(),startX=cx*SIZE,startZ=cz*SIZE;
 for(let lx=0;lx<SIZE;lx++)for(let lz=0;lz<SIZE;lz++){
  const x=startX+lx,z=startZ+lz,h=heightAt(x,z),biome=biomeAt(x,z),r=hash(x,z);
  let top='grass';if(biome==='desert'||biome==='savanna')top='sand';if(biome==='badlands')top='red_sand';if(biome==='swamp')top='moss';if(biome==='snow'||(biome==='mountains'&&h>28))top='snow';if(biome==='crystal')top='darkstone';
  for(let y=0;y<=h;y++){
   let type=y===h?top:y>h-3?(biome==='desert'?'sand':biome==='badlands'?'red_sand':biome==='snow'?'stone':'dirt'):'stone';
   if(biome==='badlands'&&y<h-2&&y%5===0)type='clay';if(biome==='mountains'&&y>h-5)type='gravel';if(biome==='crystal'&&y<h-2&&r>.72)type='darkstone';addBase(map,x,y,z,type);
  }
  if((biome==='swamp'&&h<9)||h<6)for(let y=h+1;y<=9;y++)addBase(map,x,y,z,'water');
  if(biome==='snow'&&h<10&&r>.94)addBase(map,x,h+1,z,'ice');
  if(biome==='desert'&&r>.988&&h>5)for(let y=1;y<=3;y++)addBase(map,x,h+y,z,'cactus');
  const treeChance=biome==='forest'?.955:biome==='taiga'?.968:biome==='swamp'?.982:biome==='plains'?.996:biome==='savanna'?.991:1;
  if(r>treeChance&&h>7&&['forest','taiga','swamp','plains','savanna'].includes(biome)){
   const trunk=biome==='savanna'?3:4+Math.floor(hash(x+55,z-77)*2);for(let y=1;y<=trunk;y++)addBase(map,x,h+y,z,'wood');
   const leaf=biome==='swamp'?'moss':'leaves';for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=trunk-1;dy<=trunk+2;dy++)if(Math.abs(dx)+Math.abs(dz)+(dy===trunk+2?1:0)<=4)addBase(map,x+dx,h+dy,z+dz,leaf);
  }
  if((biome==='plains'||biome==='forest')&&r>.994)addBase(map,x,h+1,z,'flower');if(biome==='forest'&&r>.997)addBase(map,x,h+1,z,'mushroom');
  if(biome==='crystal'&&r>.975)for(let y=1;y<=2+Math.floor(r*3);y++)addBase(map,x,h+y,z,'crystal');
 }
 for(const [key,value] of edits){const [x,y,z]=key.split(',').map(Number);if(floorChunk(x)===cx&&floorChunk(z)===cz){if(value===null)map.delete(key);else map.set(key,{x,y,z,type:value})}}
 return map;
}
function buildChunk(cx,cz){
 const id=chunkKey(cx,cz);if(chunks.has(id))return;
 const blocks=baseChunk(cx,cz),grouped={};
 for(const b of blocks.values())(grouped[b.type]??=[]).push(b);
 const meshes=[];
 for(const [type,list] of Object.entries(grouped)){
  const mesh=new THREE.InstancedMesh(cube,MAT[type],list.length);
  const dummy=new THREE.Object3D();
  list.forEach((b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});
  mesh.instanceMatrix.needsUpdate=true;mesh.userData.blocks=list;mesh.userData.chunk=id;
  mesh.castShadow=!MOBILE;mesh.receiveShadow=!MOBILE;scene.add(mesh);meshes.push(mesh);
 }
 chunks.set(id,{cx,cz,meshes});
}
function removeChunk(id){const c=chunks.get(id);if(!c)return;c.meshes.forEach(m=>{scene.remove(m);m.dispose?.()});chunks.delete(id)}
function syncChunks(force=false){
 const px=floorChunk(camera.position.x),pz=floorChunk(camera.position.z),wanted=new Set();
 for(let x=px-RENDER_DISTANCE;x<=px+RENDER_DISTANCE;x++)for(let z=pz-RENDER_DISTANCE;z<=pz+RENDER_DISTANCE;z++){const id=chunkKey(x,z);wanted.add(id);if(!chunks.has(id))buildChunk(x,z)}
 for(const id of [...chunks.keys()])if(!wanted.has(id))removeChunk(id);
 const biomeNames={desert:'DESIERTO',savanna:'SABANA',badlands:'TIERRAS ROJAS',swamp:'PANTANO',plains:'LLANURA',forest:'BOSQUE',taiga:'TAIGA',snow:'TUNDRA NEVADA',mountains:'MONTAÑAS',crystal:'CAMPOS DE CRISTAL'};$('#status').textContent='BIOMA: '+biomeNames[biomeAt(Math.floor(camera.position.x),Math.floor(camera.position.z))]+' · '+chunks.size+' REGIONES · X '+Math.floor(camera.position.x)+' Z '+Math.floor(camera.position.z);
}
function rebuildChunkAt(x,z){const cx=floorChunk(x),cz=floorChunk(z),id=chunkKey(cx,cz);if(chunks.has(id)){removeChunk(id);buildChunk(cx,cz)}}
function aim(){ray.setFromCamera(new THREE.Vector2(0,0),camera);const all=[];for(const c of chunks.values())all.push(...c.meshes);const hit=ray.intersectObjects(all,false)[0];if(!hit||hit.distance>7||hit.instanceId===undefined)return null;const b=hit.object.userData.blocks[hit.instanceId];return {b,normal:hit.face.normal.clone().round()}}
function breakBlock(){if(!started)return;const hit=aim();if(!hit)return toast('Apunta a un bloque');const {x,y,z}=hit.b;if(y<=0)return toast('La base del mundo no se puede romper');edits.set(k3(x,y,z),null);rebuildChunkAt(x,z)}
function placeBlock(){if(!started)return;const hit=aim();if(!hit)return toast('Acércate y apunta a un bloque');const {b,normal}=hit,x=b.x+normal.x,y=b.y+normal.y,z=b.z+normal.z;if(y<0||y>100)return;if(Math.hypot(x-camera.position.x,z-camera.position.z)<.85&&Math.abs(y-camera.position.y)<1.8)return toast('No puedes construir dentro de ti');const key=k3(x,y,z);edits.set(key,selected);rebuildChunkAt(x,z)}
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1600)}
function select(type){if(!MAT[type])return;selected=type;document.querySelectorAll('.slot').forEach(s=>s.classList.toggle('selected',s.dataset.block===type))}
function save(){try{localStorage.setItem('gh-voxel-world-v2',JSON.stringify({edits:[...edits],mode,player:[camera.position.x,camera.position.y,camera.position.z],yaw,pitch}));toast('Mundo guardado en este dispositivo')}catch(e){toast('Almacenamiento lleno: no se pudo guardar')}}
function load(){try{const d=JSON.parse(localStorage.getItem('gh-voxel-world-v2'));if(!d)return;if(Array.isArray(d.edits)){edits.clear();for(const [k,v] of d.edits)edits.set(k,v)}if(Array.isArray(d.player)&&d.player.length===3)camera.position.fromArray(d.player);mode=d.mode==='survival'?'survival':'creative';yaw=Number(d.yaw)||0;pitch=Number(d.pitch)||0;camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);$('#modeBtn').textContent=mode==='creative'?'CREATIVO':'SUPERVIVENCIA';syncChunks(true)}catch(e){console.warn('No se pudo cargar el mundo guardado',e);toast('La partida guardada no se pudo leer')}}
function start(){if(started)return;started=true;$('#welcome').classList.add('hidden');camera.position.set(0,heightAt(0,5)+1.72,5);load();syncChunks(true);toast('¡Bienvenido! Explora sin límites') }
$('#playBtn').addEventListener('click',start);
$('#inventoryBtn').addEventListener('click',()=>$('#inventory').classList.toggle('hidden'));
$('#inventoryClose').addEventListener('click',()=>$('#inventory').classList.add('hidden'));
const allBlockTypes=Object.keys(MAT);$('#inventoryGrid').innerHTML=allBlockTypes.map((type)=>'<button class="inventory-slot" data-block="'+type+'"><span class="cube '+type+'"></span><small>'+type.replace('_',' ')+'</small></button>').join('');
$('#inventoryGrid').querySelectorAll('[data-block]').forEach(button=>button.addEventListener('click',()=>{select(button.dataset.block);$('#inventory').classList.add('hidden')}));
$('#modeBtn').addEventListener('click',()=>{mode=mode==='creative'?'survival':'creative';$('#modeBtn').textContent=mode==='creative'?'CREATIVO':'SUPERVIVENCIA';toast(mode==='creative'?'Modo creativo':'Modo supervivencia · reglas en desarrollo')});
$('#saveBtn').addEventListener('click',save);
$('#breakBtn').addEventListener('click',breakBlock);$('#placeBtn').addEventListener('click',placeBlock);$('#jumpBtn').addEventListener('click',()=>{if(onGround){velocityY=8;onGround=false}});
document.querySelectorAll('.slot').forEach(s=>s.addEventListener('click',()=>select(s.dataset.block)));
document.querySelectorAll('[data-move]').forEach(button=>{const name=button.dataset.move;const down=e=>{e.preventDefault();movement[name]=true};const up=()=>movement[name]=false;button.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(ev=>button.addEventListener(ev,up))});
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'&&onGround){velocityY=8;onGround=false}if(/^Digit[1-9]$/.test(e.code)){const types=Object.keys(MAT);select(types[Number(e.code.slice(-1))-1])}if(e.code==='KeyB')$('#inventory').classList.toggle('hidden')});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;for(const k in movement)movement[k]=false});
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(!started)return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.004;pitch=THREE.MathUtils.clamp(pitch-dy*.004,-1.25,1.25);camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0)});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
function update(dt){
 if(!started)return;
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),dir=new THREE.Vector3();
 if(keys.KeyW||movement.forward)dir.add(forward);if(keys.KeyS||movement.back)dir.sub(forward);if(keys.KeyA||movement.left)dir.sub(right);if(keys.KeyD||movement.right)dir.add(right);
 if(dir.lengthSq())dir.normalize();
 camera.position.addScaledVector(dir,(keys.ShiftLeft?10:6)*dt);
 velocityY-=22*dt;camera.position.y+=velocityY*dt;
 const ground=heightAt(Math.round(camera.position.x),Math.round(camera.position.z))+1.72;
 if(camera.position.y<=ground){camera.position.y=ground;velocityY=0;onGround=true}else onGround=false;
 camera.position.y=Math.min(camera.position.y,105);
 syncClock+=dt;if(syncClock>.35){syncClock=0;syncChunks()}
}
let syncClock=0,last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.045);last=now;update(dt);renderer.render(scene,camera)}
camera.position.set(0,heightAt(0,5)+1.72,5);syncChunks(true);requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
$('#status').textContent='MUNDO PROCEDURAL · REGIONES DINÁMICAS';
