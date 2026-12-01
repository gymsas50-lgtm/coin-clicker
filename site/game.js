import * as THREE from './vendor/three.module.js'
import { createAvatar } from './avatar.js'
let renderer
try { renderer = new THREE.WebGLRenderer({antialias:true}) } catch { throw Error('WebGL unavailable') }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0xb0b0b0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
document.querySelector('#world').append(renderer.domElement)
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xb0b0b0,.006)
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.06,200);camera.rotation.order='YXZ'
const ambient=new THREE.HemisphereLight(0xbcbcbc,0x666666,2);scene.add(ambient)
const sun=new THREE.DirectionalLight(0xffffff,1.8);sun.position.set(-18,35,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:100});sun.shadow.normalBias=.025;scene.add(sun)
const solids=[]
function box(x,y,z,w,h,d,color,solid=true){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y+h/2,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);if(solid){const collider={minX:x-w/2,maxX:x+w/2,minY:y,maxY:y+h,minZ:z-d/2,maxZ:z+d/2};solids.push(collider);mesh.userData.collider=collider}return mesh}
// Empty, neutral world: only ground and the player.
box(0,-1,0,20000,1,20000,0x858585)
const localAvatar=createAvatar();scene.add(localAvatar.group);localAvatar.head.visible=false
let thirdPerson=false
const cameraObstacles=scene.children.filter(o=>o.isMesh)
const cameraRay=new THREE.Raycaster()
const player={x:0,y:0,z:3,vx:0,vy:0,vz:0,grounded:false};const radius=.32,keys=new Set();let height=1.8,eye=1.62,crouched=false;let yaw=0,pitch=0,bodyYaw=0,locked=false,accumulator=0,last=performance.now()
function reset(){stepCameraOffset=0;canStep=false;crouched=false;height=1.8;eye=1.62;Object.assign(player,{x:0,y:0,z:3,vx:0,vy:0,vz:0,grounded:false});yaw=0;pitch=0;bodyYaw=0;keys.clear()}
function overlap(b){return player.x+radius>b.minX&&player.x-radius<b.maxX&&player.y+height>b.minY+.001&&player.y<b.maxY-.001&&player.z+radius>b.minZ&&player.z-radius<b.maxZ}
let canStep=false,stepBase=0,stepCameraOffset=0
function moveAxis(axis,delta){
 if(delta===0)return
 player[axis]+=delta
 if((axis==='x'||axis==='z')&&canStep){
  const blockers=solids.filter(overlap)
  if(blockers.length){
   const top=Math.max(...blockers.map(b=>b.maxY)),oldY=player.y
   if(top>oldY+.001 && top-stepBase<=.30+.001){
    player.y=top
    if(!solids.some(overlap)){
     player.vy=0;player.grounded=true
     stepCameraOffset-=top-oldY
    }else player.y=oldY
   }
  }
 }
 for(const b of solids){
  if(!overlap(b))continue
  if(axis==='x'){player.x=delta>0?b.minX-radius:b.maxX+radius;player.vx=0}
  if(axis==='z'){player.z=delta>0?b.minZ-radius:b.maxZ+radius;player.vz=0}
  if(axis==='y'){if(delta<0){player.y=b.maxY;player.grounded=true}else player.y=b.minY-height;player.vy=0}
 }
}
function tick(dt){

 const wantsCrouch=keys.has('KeyC')
 if(wantsCrouch)crouched=true
 else if(crouched){height=1.8;if(!solids.some(overlap))crouched=false}
 height=crouched?1.2:1.8;eye+=( (crouched?1.04:1.62)-eye)*(1-Math.exp(-dt*16))
let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));const len=Math.hypot(x,z)||1;x/=len;z/=len;const speed=crouched?1.8:(keys.has('ShiftLeft')||keys.has('ShiftRight')?7:4);const tx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*speed,tz=(-Math.sin(yaw)*x+Math.cos(yaw)*z)*speed;const blend=1-Math.exp(-(player.grounded?16:5)*dt);player.vx+=(tx-player.vx)*blend;player.vz+=(tz-player.vz)*blend;if(keys.has('Space')&&player.grounded){player.vy=7;player.grounded=false;keys.delete('Space')}canStep=player.grounded&&player.vy<=0;stepBase=player.y;player.vy-=20*dt;player.grounded=false;moveAxis('x',player.vx*dt);moveAxis('z',player.vz*dt);moveAxis('y',player.vy*dt);if(player.y < -15)reset()}
renderer.domElement.onclick=async()=>{try{if(!renderer.domElement.requestPointerLock)throw Error('Pointer lock unsupported');await renderer.domElement.requestPointerLock()}catch{console.warn('Mouse capture was blocked. Click the game in a regular browser tab to retry.')}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;document.body.classList.toggle('playing',locked);keys.clear();accumulator=0})
document.addEventListener('pointerlockerror',()=>{console.warn('Mouse capture failed. Click to retry.')})
document.addEventListener('mousemove',e=>{if(!locked)return;yaw-=e.movementX*.002;pitch=Math.max(-1.5,Math.min(1.5,pitch-e.movementY*.002))})
addEventListener('keydown',e=>{if(!locked)return;if(['Space','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyC'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyR')reset();if(e.code==='KeyF'&&!e.repeat){thirdPerson=!thirdPerson;localAvatar.head.visible=thirdPerson}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();if(document.pointerLockElement)document.exitPointerLock()});document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now();accumulator=0})
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)})
// Head leads; torso follows using frame-rate-independent angular smoothing.
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
function followBody(current,target,dt,speed){
 const rate=speed>.2?7:4.5
 let next=current+angleDelta(target,current)*(1-Math.exp(-rate*dt))
 const remaining=angleDelta(target,next),limit=Math.PI*65/180
 if(Math.abs(remaining)>limit)next=target-Math.sign(remaining)*limit
 return next
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(locked){accumulator+=dt;while(accumulator>=1/120){tick(1/120);accumulator-=1/120}}stepCameraOffset*=Math.exp(-dt*16);camera.position.set(player.x,player.y+eye+stepCameraOffset,player.z);camera.rotation.set(pitch,yaw,0);localAvatar.group.position.set(player.x,player.y,player.z);bodyYaw=followBody(bodyYaw,yaw,dt,Math.hypot(player.vx,player.vz));localAvatar.group.rotation.y=bodyYaw
localAvatar.head.rotation.y=angleDelta(yaw,bodyYaw)
localAvatar.head.rotation.x=pitch
localAvatar.update(dt,locked?Math.hypot(player.vx,player.vz):0,!player.grounded,undefined,crouched)
if(thirdPerson){
 const origin=new THREE.Vector3(player.x,player.y+1.35,player.z)
 const offset=new THREE.Vector3(0,.3,3.4).applyEuler(camera.rotation)
 cameraRay.set(origin,offset.clone().normalize());cameraRay.far=offset.length()
 const hits=cameraRay.intersectObjects(cameraObstacles,false)
 if(hits.length)offset.setLength(Math.max(.15,hits[0].distance-.18))
 camera.position.copy(origin).add(offset);camera.lookAt(origin)
}
renderer.render(scene,camera)}
reset();requestAnimationFrame(frame)
