import * as THREE from './vendor/three.module.js'
import { createAvatar } from './avatar.js'
let renderer
try { renderer = new THREE.WebGLRenderer({antialias:true}) } catch { throw Error('WebGL unavailable') }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0x282828);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
document.querySelector('#world').append(renderer.domElement)
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x282828,.023)
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.06,200);camera.rotation.order='YXZ'
scene.add(new THREE.HemisphereLight(0xbcbcbc,0x242424,.95))
const sun=new THREE.DirectionalLight(0xd5d5d5,.8);sun.position.set(-18,35,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:100});sun.shadow.normalBias=.025;scene.add(sun)
const solids=[]
function box(x,y,z,w,h,d,color,solid=true){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y+h/2,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);if(solid)solids.push({minX:x-w/2,maxX:x+w/2,minY:y,maxY:y+h,minZ:z-d/2,maxZ:z+d/2});return mesh}
// Greybox military checkpoint. No texture maps or on-screen signage.
box(0,-.6,0,150,.6,150,0x484848)
box(0,.006,-13,8,.018,120,0x363636,false)
for(const side of [-1,1])box(side*4.25,0,-13,.35,.16,120,0x777777)
// A continuous perimeter, with vehicle and pedestrian openings at the front.
box(-20,0,-10,30,4.2,.8,0x717171)
box(6,0,-10,1.8,4.2,.8,0x717171)
box(22.6,0,-10,26.8,4.2,.8,0x717171)
box(8.15,3,-10,2.1,1.2,.8,0x717171)
box(-35,0,13,.8,4.2,46,0x656565)
box(36,0,13,.8,4.2,46,0x656565)
box(.5,0,36,71,4.2,.8,0x656565)
// Taller gate pillars and two solid framed leaves.
for(const x of [-5,5,7.1,9.2]){
 box(x,0,-10,.65,4.65,1.05,0x858585)
 box(x,4.65,-10,.85,.18,1.25,0x999999)
}
for(const x of [-2.45,2.45]){
 box(x,.12,-10,4.8,3.8,.20,0x414141)
 for(const y of [.2,1.5,3.8])box(x,y,-9.85,4.8,.09,.08,0x6b6b6b)
 for(let dx=-2.3;dx<=2.3;dx+=.46)box(x+dx,.18,-9.86,.035,3.65,.055,0x565656,false)
}
// Closed pedestrian door, distinct from the main vehicle gate.
box(8.15,.03,-10,1.45,2.94,.16,0x4c4c4c)
box(7.48,.03,-9.83,.07,2.94,.08,0x7c7c7c,false)
box(8.63,1.12,-9.70,.28,.06,.08,0xb4b4b4,false)
// Stark white practical lights in a foggy, desaturated night.
function lamp(x,z){
 box(x,0,z,.13,5,.13,0x545454)
 const towardRoad=x<0?1:-1
 const lampX=x+towardRoad*1.65
 box(x+towardRoad*.85,4.95,z,1.8,.12,.12,0x777777)
 const fixture=box(lampX,4.82,z,.65,.10,.42,0xaaaaaa,false)
 fixture.material.emissive.setHex(0xffffff);fixture.material.emissiveIntensity=2
 const spot=new THREE.SpotLight(0xffffff,85,23,.85,.65,1.5)
 spot.position.set(lampX,4.8,z);spot.target.position.set(0,0,z);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.normalBias=.025;scene.add(spot,spot.target)
}
lamp(-6,-7);lamp(5.3,-7)
// Distant unlit masses behind the gate, disappearing into fog.
for(const side of [-1,1])for(let i=0;i<6;i++)box(side*(11+i%2*4),0,-25-i*7,4,5+i%3,4,0x3e3e3e)
// Closed service building along the right perimeter, touching the front wall at z=-10.
// One solid collision volume: the decorative door cannot be entered.
box(23,0,0,26,5.4,20,0x696969)
box(23,5.4,0,26.35,.24,20.35,0x797979)
box(9.91,0,0,.18,.25,20,0x555555)
// Door on the west-facing facade (-X), looking toward the road.
box(9.86,.04,2.5,.12,2.42,1.38,0x333333,false)
for(const z of [1.77,3.23])box(9.77,0,z,.20,2.57,.11,0x858585,false)
box(9.77,2.49,2.5,.20,.10,1.57,0x858585,false)
box(9.69,1.12,2.98,.11,.055,.24,0xaaaaaa,false)
box(9.63,.01,2.5,.6,.045,1.65,0x737373,false)
// Walk-in guard booth beside the road, in front of the service building.
box(7.4,0,-4.5,4.2,.10,5.2,0x777777)
// Windowed front and rear walls; openings are real geometry, not textures.
for(const z of [-7,-2]){
 box(7.4,.1,z,4.1,.95,.14,0x747474)
 box(7.4,2.18,z,4.1,.62,.14,0x747474)
 for(const x of [5.4,7.4,9.4])box(x,1.05,z,.10,1.13,.14,0x929292)
 box(7.4,1.02,z,4.25,.07,.28,0x909090)
}
box(9.4,.1,-4.5,.14,2.7,5,0x6c6c6c)
// Road-facing wall with an open doorway, no invisible collision across the entrance.
box(5.4,.1,-5.85,.14,2.7,2.3,0x747474)
box(5.4,.1,-2.65,.14,2.7,1.3,0x747474)
box(5.4,2.3,-4,.14,.5,1.4,0x747474)
box(7.4,2.8,-4.5,4.55,.18,5.55,0x858585)
// A bench facing the road and a small counter facing the gate.
box(8.2,.40,-4,.95,.12,1.65,0x545454)
box(8.68,.52,-4,.10,.66,1.65,0x5d5d5d)
for(const z of [-4.65,-3.35])box(8.2,.1,z,.65,.30,.10,0x444444)
box(7.55,.1,-6.45,2,.78,.58,0x5b5b5b)
const boothLight=new THREE.PointLight(0xffffff,5,5,2);boothLight.position.set(7.3,2.55,-4.5);scene.add(boothLight)
const seatPoint=new THREE.Vector3(8.15,.14,-4)
let seated=false
function toggleSeat(){
 if(seated){seated=false;Object.assign(player,{x:6.2,y:.1,z:-4,vx:0,vy:0,vz:0,grounded:false});crouched=false;keys.clear();return}
 if(Math.hypot(player.x-seatPoint.x,player.z-seatPoint.z)>1.9 || Math.abs(player.y-seatPoint.y)>1)return
 seated=true;Object.assign(player,{x:seatPoint.x,y:seatPoint.y,z:seatPoint.z,vx:0,vy:0,vz:0,grounded:true});yaw=Math.PI/2;bodyYaw=yaw;pitch=0;keys.clear()
}
const localAvatar=createAvatar();scene.add(localAvatar.group);localAvatar.head.visible=false
let thirdPerson=false
const cameraObstacles=scene.children.filter(o=>o.isMesh && o!==localAvatar.group)
const cameraRay=new THREE.Raycaster()
const player={x:0,y:0,z:3,vx:0,vy:0,vz:0,grounded:false};const radius=.32,keys=new Set();let height=1.8,eye=1.62,crouched=false;let yaw=0,pitch=0,bodyYaw=0,locked=false,accumulator=0,last=performance.now()
function reset(){seated=false;crouched=false;height=1.8;eye=1.62;Object.assign(player,{x:0,y:0,z:3,vx:0,vy:0,vz:0,grounded:false});yaw=0;pitch=0;bodyYaw=0;keys.clear()}
function overlap(b){return player.x+radius>b.minX&&player.x-radius<b.maxX&&player.y+height>b.minY+.001&&player.y<b.maxY-.001&&player.z+radius>b.minZ&&player.z-radius<b.maxZ}
function moveAxis(axis,delta){player[axis]+=delta;for(const b of solids){if(!overlap(b))continue;if(axis==='x'){player.x=delta>0?b.minX-radius:b.maxX+radius;player.vx=0}if(axis==='z'){player.z=delta>0?b.minZ-radius:b.maxZ+radius;player.vz=0}if(axis==='y'){if(delta<0){player.y=b.maxY;player.grounded=true}else player.y=b.minY-height;player.vy=0}}}
function tick(dt){
 if(seated){eye+=(1.04-eye)*(1-Math.exp(-dt*16));player.vx=player.vy=player.vz=0;player.grounded=true;return}

 const wantsCrouch=keys.has('KeyC')
 if(wantsCrouch)crouched=true
 else if(crouched){height=1.8;if(!solids.some(overlap))crouched=false}
 height=crouched?1.2:1.8;eye+=( (crouched?1.04:1.62)-eye)*(1-Math.exp(-dt*16))
let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));const len=Math.hypot(x,z)||1;x/=len;z/=len;const speed=crouched?1.8:(keys.has('ShiftLeft')||keys.has('ShiftRight')?7:4);const tx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*speed,tz=(-Math.sin(yaw)*x+Math.cos(yaw)*z)*speed;const blend=1-Math.exp(-(player.grounded?16:5)*dt);player.vx+=(tx-player.vx)*blend;player.vz+=(tz-player.vz)*blend;if(keys.has('Space')&&player.grounded){player.vy=7;player.grounded=false;keys.delete('Space')}player.vy-=20*dt;player.grounded=false;moveAxis('x',player.vx*dt);moveAxis('z',player.vz*dt);moveAxis('y',player.vy*dt);if(player.y < -15)reset()}
renderer.domElement.onclick=async()=>{try{if(!renderer.domElement.requestPointerLock)throw Error('Pointer lock unsupported');await renderer.domElement.requestPointerLock()}catch{console.warn('Mouse capture was blocked. Click the game in a regular browser tab to retry.')}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;document.body.classList.toggle('playing',locked);keys.clear();accumulator=0})
document.addEventListener('pointerlockerror',()=>{console.warn('Mouse capture failed. Click to retry.')})
document.addEventListener('mousemove',e=>{if(!locked)return;yaw-=e.movementX*.002;if(seated)yaw=Math.PI/2+THREE.MathUtils.clamp(Math.atan2(Math.sin(yaw-Math.PI/2),Math.cos(yaw-Math.PI/2)),-1.3,1.3);pitch=Math.max(-1.5,Math.min(1.5,pitch-e.movementY*.002))})
addEventListener('keydown',e=>{if(!locked)return;if(['Space','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyC'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyR')reset();if(e.code==='KeyE'&&!e.repeat)toggleSeat();if(e.code==='KeyF'&&!e.repeat){thirdPerson=!thirdPerson;localAvatar.head.visible=thirdPerson}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();if(document.pointerLockElement)document.exitPointerLock()});document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now();accumulator=0})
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
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(locked){accumulator+=dt;while(accumulator>=1/120){tick(1/120);accumulator-=1/120}}camera.position.set(player.x,player.y+eye,player.z);camera.rotation.set(pitch,yaw,0);localAvatar.group.position.set(player.x,player.y,player.z);bodyYaw=seated?Math.PI/2:followBody(bodyYaw,yaw,dt,Math.hypot(player.vx,player.vz));localAvatar.group.rotation.y=bodyYaw
localAvatar.head.rotation.y=angleDelta(yaw,bodyYaw)
localAvatar.head.rotation.x=pitch
localAvatar.update(dt,locked?Math.hypot(player.vx,player.vz):0,!player.grounded,undefined,crouched||seated)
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
