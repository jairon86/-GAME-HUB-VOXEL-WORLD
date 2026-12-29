import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x83c7ee);
scene.fog=new THREE.Fog(0x83c7ee,MOBILE_FOG_START(),MOBILE_FOG_END());
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,220);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
$('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdaf3ff,0x65764c,2));
const sun=new THREE.DirectionalLight(0xfff1d0,2.1);sun.position.set(-35,65,25);scene.add(sun);

const MAT={
 grass:new THREE.MeshLambertMaterial({color:0x65b84b}),
 dirt:new THREE.MeshLambertMaterial({color:0x93613d}),
 stone:new THREE.MeshLambertMaterial({color:0x89939a}),
 wood:new THREE.MeshLambertMaterial({color:0xa66a35}),
 leaves:new THREE.MeshLambertMaterial({color:0x238a55}),
 sand:new THREE.MeshLambertMaterial({color:0xe4ce85}),
 water:new THREE.MeshLambertMaterial({color:0x3cafe0,transparent:true,opacity:.72})
};
const SIZE=16;
const MOBILE=matchMedia('(pointer:coarse)').matches;
const RENDER_DISTANCE=MOBILE?1:2;
function MOBILE_FOG_START(){return matchMedia('(pointer:coarse)').matches?18:34}
function MOBILE_FOG_END(){return matchMedia('(pointer:coarse)').matches?54:100}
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
function heightAt(x,z){
 const broad=noise(x,z,76),detail=noise(x,z,23),ridge=1-Math.abs(noise(x+800,z-300,48)*2-1);
 return Math.floor(5+broad*13+detail*4+Math.pow(ridge,3)*13);
}
function biomeAt(x,z){const n=noise(x+1200,z-900,115);return n<.27?'dry':n>.76?'cold':'green'}
function addBase(map,x,y,z,type){map.set(k3(x,y,z),{x,y,z,type})}
function baseChunk(cx,cz){
 const map=new Map(),startX=cx*SIZE,startZ=cz*SIZE;
 for(let lx=0;lx<SIZE;lx++)for(let lz=0;lz<SIZE;lz++){
  const x=startX+lx,z=startZ+lz,h=heightAt(x,z),biome=biomeAt(x,z);
  for(let y=0;y<=h;y++)addBase(map,x,y,z,y===h?(biome==='dry'?'sand':biome==='cold'?'stone':'grass'):y>h-3?'dirt':'stone');
  if(h<8)for(let y=h+1;y<=8;y++)addBase(map,x,y,z,'water');
  if(hash(x,z)>.982&&h>8){
   const trunk=4+Math.floor(hash(x+55,z-77)*2);
   for(let y=1;y<=trunk;y++)addBase(map,x,h+y,z,'wood');
   for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=trunk-1;dy<=trunk+2;dy++){
    if(Math.abs(dx)+Math.abs(dz)+(dy===trunk+2?1:0)<=4)addBase(map,x+dx,h+dy,z+dz,'leaves');
   }
  }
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
  scene.add(mesh);meshes.push(mesh);
 }
 chunks.set(id,{cx,cz,meshes});
}
function removeChunk(id){const c=chunks.get(id);if(!c)return;c.meshes.forEach(m=>{scene.remove(m);m.dispose?.()});chunks.delete(id)}
function syncChunks(force=false){
 const px=floorChunk(camera.position.x),pz=floorChunk(camera.position.z),wanted=new Set();
 for(let x=px-RENDER_DISTANCE;x<=px+RENDER_DISTANCE;x++)for(let z=pz-RENDER_DISTANCE;z<=pz+RENDER_DISTANCE;z++){const id=chunkKey(x,z);wanted.add(id);if(!chunks.has(id))buildChunk(x,z)}
 for(const id of [...chunks.keys()])if(!wanted.has(id))removeChunk(id);
 $('#status').textContent='MUNDO ABIERTO · '+chunks.size+' REGIONES · X '+Math.floor(camera.position.x)+' Z '+Math.floor(camera.position.z);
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
$('#modeBtn').addEventListener('click',()=>{mode=mode==='creative'?'survival':'creative';$('#modeBtn').textContent=mode==='creative'?'CREATIVO':'SUPERVIVENCIA';toast(mode==='creative'?'Modo creativo':'Modo supervivencia · reglas en desarrollo')});
$('#saveBtn').addEventListener('click',save);
$('#breakBtn').addEventListener('click',breakBlock);$('#placeBtn').addEventListener('click',placeBlock);$('#jumpBtn').addEventListener('click',()=>{if(onGround){velocityY=8;onGround=false}});
document.querySelectorAll('.slot').forEach(s=>s.addEventListener('click',()=>select(s.dataset.block)));
document.querySelectorAll('[data-move]').forEach(button=>{const name=button.dataset.move;const down=e=>{e.preventDefault();movement[name]=true};const up=()=>movement[name]=false;button.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(ev=>button.addEventListener(ev,up))});
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'&&onGround){velocityY=8;onGround=false}if(/^Digit[1-5]$/.test(e.code))select(['grass','dirt','stone','wood','leaves'][Number(e.code.slice(-1))-1])});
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
