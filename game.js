import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x83c7ee);scene.fog=new THREE.Fog(0x83c7ee,22,58);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,100);camera.position.set(0,8,13);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdaf3ff,0x65764c,2));
const sun=new THREE.DirectionalLight(0xfff1d0,2.2);sun.position.set(-12,24,9);scene.add(sun);
const materials={grass:new THREE.MeshLambertMaterial({color:0x65b84b}),dirt:new THREE.MeshLambertMaterial({color:0x93613d}),stone:new THREE.MeshLambertMaterial({color:0x89939a}),wood:new THREE.MeshLambertMaterial({color:0xa66a35}),leaves:new THREE.MeshLambertMaterial({color:0x238a55}),sand:new THREE.MeshLambertMaterial({color:0xe4ce85}),water:new THREE.MeshLambertMaterial({color:0x3cafe0,transparent:true,opacity:.78})};
const blocks=new Map();const key=(x,y,z)=>x+','+y+','+z;const parse=k=>k.split(',').map(Number);const geometry=new THREE.BoxGeometry(1,1,1);let meshes={};let selected='grass',mode='creative',started=false,saveTimer;
function hash(x,z){let n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n)}
function heightAt(x,z){return Math.floor(3+Math.sin(x*.23)*1.5+Math.cos(z*.19)*1.3+Math.sin((x+z)*.13)*1.1+hash(Math.floor(x/3),Math.floor(z/3))*1.4)}
function put(x,y,z,type){blocks.set(key(x,y,z),type)}
function generate(){blocks.clear();for(let x=-17;x<=17;x++)for(let z=-17;z<=17;z++){const h=heightAt(x,z);for(let y=0;y<=h;y++)put(x,y,z,y===h?'grass':y>h-3?'dirt':'stone');if(h<3)for(let y=h+1;y<=3;y++)put(x,y,z,'water');if(hash(x,z)>.975&&Math.abs(x)+Math.abs(z)>5&&h>3){for(let y=1;y<=3;y++)put(x,h+y,z,'wood');for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=2;dy<=4;dy++)if(Math.abs(dx)+Math.abs(dz)+(dy===4?1:0)<5)put(x+dx,h+dy,z+dz,'leaves')}}}
function rebuild(){Object.values(meshes).forEach(m=>scene.remove(m));meshes={};const grouped={};for(const [k,t] of blocks){(grouped[t]??=[]).push(parse(k))}for(const [type,positions] of Object.entries(grouped)){const m=new THREE.InstancedMesh(geometry,materials[type],positions.length);const dummy=new THREE.Object3D();positions.forEach((p,i)=>{dummy.position.set(...p);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.instanceMatrix.needsUpdate=true;m.userData.positions=positions;scene.add(m);meshes[type]=m}}
generate();rebuild();
const ray=new THREE.Raycaster();let target=null;
function aimed(){ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(Object.values(meshes));if(!hits.length||hits[0].distance>6)return null;const hit=hits[0],p=hit.object.userData.positions[hit.instanceId];return {p,normal:hit.face.normal.clone().round()}}
function refreshTarget(){target=aimed()}
function breakBlock(){refreshTarget();if(!target)return toast('Apunta a un bloque');const [x,y,z]=target.p;if(y<=0)return toast('No puedes romper la base');blocks.delete(key(x,y,z));rebuild()}
function placeBlock(){refreshTarget();if(!target)return toast('Apunta a una superficie');const [x,y,z]=target.p,n=target.normal,at=[x+n.x,y+n.y,z+n.z];if(at[1]<0||at[1]>30)return; if(Math.abs(at[0]-camera.position.x)<.8&&Math.abs(at[2]-camera.position.z)<.8&&Math.abs(at[1]-camera.position.y)<1.8)return toast('No puedes colocar un bloque dentro de ti');const k=key(...at);if(blocks.has(k))return;blocks.set(k,selected);rebuild()}
const keys={};let yaw=0,pitch=-.2,velocityY=0,onGround=false;const move={forward:false,back:false,left:false,right:false};
function rotate(dx,dy){yaw-=dx*.004;pitch=Math.max(-1.25,Math.min(1.25,pitch-dy*.004));camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0)}
let dragging=false,lastX=0,lastY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(!started)return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(dragging){rotate(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY}});renderer.domElement.addEventListener('pointerup',()=>dragging=false);
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')jump();if(e.code.startsWith('Digit'))select(['grass','dirt','stone','wood','leaves'][Number(e.code.slice(5))-1])});addEventListener('keyup',e=>keys[e.code]=false);
function jump(){if(onGround){velocityY=7;onGround=false}}
function select(t){if(!t||!materials[t])return;selected=t;document.querySelectorAll('.slot').forEach(s=>s.classList.toggle('selected',s.dataset.block===t))}
function toast(s){const el=document.querySelector('#toast');el.textContent=s;el.classList.add('show');clearTimeout(saveTimer);saveTimer=setTimeout(()=>el.classList.remove('show'),1500)}
document.querySelectorAll('.slot').forEach(s=>s.addEventListener('click',()=>select(s.dataset.block)));
document.querySelector('#breakBtn').onclick=breakBlock;document.querySelector('#placeBtn').onclick=placeBlock;document.querySelector('#jumpBtn').onclick=jump;
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();move[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>move[k]=false))});
document.querySelector('#modeBtn').onclick=()=>{mode=mode==='creative'?'survival':'creative';document.querySelector('#modeBtn').textContent=mode==='creative'?'CREATIVO':'SUPERVIVENCIA';toast(mode==='creative'?'Modo creativo':'Modo supervivencia · recursos ilimitados en esta alpha')};
function save(){const data={blocks:[...blocks],mode,player:[camera.position.x,camera.position.y,camera.position.z],yaw,pitch};try{localStorage.setItem('gh-voxel-world-v1',JSON.stringify(data));toast('Mundo guardado en este dispositivo')}catch(e){toast('No se pudo guardar')}}
document.querySelector('#saveBtn').onclick=save;
function load(){try{const d=JSON.parse(localStorage.getItem('gh-voxel-world-v1'));if(d?.blocks){blocks.clear();d.blocks.forEach(([k,v])=>blocks.set(k,v));mode=d.mode||'creative';if(d.player)camera.position.fromArray(d.player);yaw=d.yaw||0;pitch=d.pitch||0;camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);rebuild();document.querySelector('#modeBtn').textContent=mode==='creative'?'CREATIVO':'SUPERVIVENCIA';toast('Tu mundo fue restaurado')}}catch(e){console.warn('Save data could not be loaded',e)}}
function start(){if(started)return;started=true;document.querySelector('#welcome').classList.add('hidden');load();toast('¡Explora tu mundo! Arrastra para mirar')}
document.querySelector('#playBtn').onclick=start;
function update(dt){if(!started)return;const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const dir=new THREE.Vector3();if(keys.KeyW||move.forward)dir.add(forward);if(keys.KeyS||move.back)dir.sub(forward);if(keys.KeyA||move.left)dir.sub(right);if(keys.KeyD||move.right)dir.add(right);if(dir.lengthSq())dir.normalize();const speed=keys.ShiftLeft?9:5.5;camera.position.addScaledVector(dir,speed*dt);velocityY-=19*dt;camera.position.y+=velocityY*dt;const ground=heightAt(Math.round(camera.position.x),Math.round(camera.position.z))+1.65;if(camera.position.y<=ground){camera.position.y=ground;velocityY=0;onGround=true}else onGround=false;camera.position.x=THREE.MathUtils.clamp(camera.position.x,-19,19);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-19,19)}
let previous=performance.now();function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-previous)/1000,.04);previous=now;update(dt);renderer.render(scene,camera)}requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#status').textContent='MUNDO 35 × 35 · ALPHA 0.1';
