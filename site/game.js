import {createApparition} from './apparition.js'
import {createBatteryPickups} from './battery-pickups.js'
import {setupSeedControls} from './world-seed.js'
import {isEmptyChunk} from './terrain.js'
import * as THREE from './vendor/three.module.js'
import { createAvatar } from './avatar.js'
import { createChunks } from './chunks.js'
import { createSky,TIME_PRESETS } from './sky.js'
import { createPost } from './post.js'
import { createMouseInput } from './mouse-input.js'
import {createHotbar} from './hotbar.js'
import {sampleTime,advanceTime,formatTime,PHASE_HOURS} from './day-cycle.js'
let renderer
try { renderer = new THREE.WebGLRenderer({antialias:true}) } catch { throw Error('WebGL unavailable') }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0xb0b0b0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
document.querySelector('#world').append(renderer.domElement)
const post=createPost(renderer)
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xc4d6e4,28,85);const sky=createSky(scene)
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.06,10000);camera.rotation.order='YXZ'
const ambient=new THREE.HemisphereLight(0xbcbcbc,0x666666,2);scene.add(ambient)
const sun=new THREE.DirectionalLight(0xffffff,1.8);sun.position.set(-18,35,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:100});sun.shadow.normalBias=.025;scene.add(sun)
let timePreset='day',worldHour=12,timeSpeed=1,autoTime=true
const lightDirection=new THREE.Vector3()
function applyWorldTime(){
 const {a,b,t}=sampleTime(worldHour),first=TIME_PRESETS[a],last=TIME_PRESETS[b]
 timePreset=t<.5?a:b;sky.setBlend(a,b,t)
 const lerp=(key)=>THREE.MathUtils.lerp(first[key],last[key],t)
 sun.color.setHex(first.light).lerp(new THREE.Color(last.light),t);sun.intensity=lerp('intensity')
 ambient.color.setHex(a==='night'?0x8ca7ce:0xd3deeb).lerp(new THREE.Color(b==='night'?0x8ca7ce:0xd3deeb),t);ambient.intensity=lerp('ambient')
 scene.fog.color.setHex(first.fog).lerp(new THREE.Color(last.fog),t);scene.fog.near=lerp('fogNear');scene.fog.far=lerp('fogFar')
 lightDirection.fromArray(first.direction).normalize().lerp(new THREE.Vector3().fromArray(last.direction).normalize(),t).normalize().multiplyScalar(55)
 document.querySelector('#world-clock').textContent=formatTime(worldHour)
 document.querySelectorAll('[data-time]').forEach(button=>{const selected=button.dataset.time===timePreset;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected))})
}
function setTimeOfDay(name){if(!(name in PHASE_HOURS))return;worldHour=PHASE_HOURS[name];applyWorldTime()}
applyWorldTime()
const hotbar=createHotbar(scene,renderer)
const solids=[]
const localAvatar=createAvatar();scene.add(localAvatar.group);localAvatar.head.visible=false
let thirdPerson=false,freeCamera=false,flyYaw=0,flyPitch=0,flyTargetYaw=0,flyTargetPitch=0
const flyPosition=new THREE.Vector3()
const cameraObstacles=[]
const batteryPickups=createBatteryPickups(scene,hotbar,cameraObstacles,solids)
const chunks=createChunks(scene,solids,cameraObstacles)
const apparition=createApparition(scene,solids,cameraObstacles)
chunks.update(0,3)
const cameraRay=new THREE.Raycaster()
const player={x:0,y:0,z:3,vx:0,vy:0,vz:0,grounded:false};const radius=.32,keys=new Set();let height=1.8,eye=1.62,crouched=false;let yaw=0,pitch=0,targetYaw=0,targetPitch=0,lookSmoothing=35,bodyYaw=0,locked=false,accumulator=0,last=performance.now()
let paletteDistorted=false
renderer.domElement.style.transition='filter 1.2s ease'
function enterVoid(){
 paletteDistorted=true;renderer.domElement.style.filter='hue-rotate(145deg) saturate(2.4) contrast(1.16)'
 Object.assign(player,{x:0,y:70,z:3,vx:0,vy:0,vz:0,grounded:false})
 stepCameraOffset=0;canStep=false;accumulator=0
}
function reset(){apparition.reset();paletteDistorted=false;renderer.domElement.style.filter='none';stepCameraOffset=0;canStep=false;crouched=false;height=1.8;eye=1.62;Object.assign(player,{x:0,y:0,z:3,vx:0,vy:0,vz:0,grounded:false});yaw=0;pitch=0;targetYaw=0;targetPitch=0;bodyYaw=0;keys.clear()}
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
let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));const len=Math.hypot(x,z)||1;x/=len;z/=len;const speed=crouched?1.8:(keys.has('ShiftLeft')||keys.has('ShiftRight')?7:4);const tx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*speed,tz=(-Math.sin(yaw)*x+Math.cos(yaw)*z)*speed;const blend=1-Math.exp(-(player.grounded?16:5)*dt);player.vx+=(tx-player.vx)*blend;player.vz+=(tz-player.vz)*blend;if(keys.has('Space')&&player.grounded){player.vy=7;player.grounded=false;keys.delete('Space')}canStep=player.grounded&&player.vy<=0;stepBase=player.y;player.vy-=20*dt;player.grounded=false;moveAxis('x',player.vx*dt);moveAxis('z',player.vz*dt);moveAxis('y',player.vy*dt);if(player.y < -.8&&player.vy<0&&isEmptyChunk(Math.floor(player.x/16),Math.floor(player.z/16)))enterVoid();else if(player.y < -15)reset()}
const mouseInput=createMouseInput()
async function captureMouse(){
 if(!renderer.domElement.requestPointerLock)return
 try{await renderer.domElement.requestPointerLock({unadjustedMovement:true})}
 catch(error){
  if(error.name==='NotSupportedError'){try{await renderer.domElement.requestPointerLock()}catch{console.warn('Click the game to capture the mouse.')}}
  else console.warn('Click the game to capture the mouse.',error.message)
 }
}
renderer.domElement.onclick=captureMouse
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;mouseInput.reset();document.body.classList.toggle('playing',locked);accumulator=0})
document.addEventListener('pointerlockerror',()=>{console.warn('Mouse capture failed. Click to retry.')})
document.addEventListener('mousemove',e=>{if(!locked)return;const movement=mouseInput.read(e.movementX,e.movementY,e.timeStamp);if(!movement)return;if(freeCamera){flyTargetYaw-=movement.x*.002;flyTargetPitch=THREE.MathUtils.clamp(flyTargetPitch-movement.y*.002,-1.5,1.5);return}targetYaw-=movement.x*.002;targetPitch=Math.max(-1.5,Math.min(1.5,targetPitch-movement.y*.002))})
addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea,button,[contenteditable=true]'))return;if(['Space','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyC'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyR'&&!freeCamera)reset();if(e.code==='KeyF'&&!e.repeat&&!freeCamera){thirdPerson=!thirdPerson;localAvatar.head.visible=thirdPerson}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();if(document.pointerLockElement)document.exitPointerLock()});document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now();accumulator=0})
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
function fly(dt){
 const v=new THREE.Vector3(Number(keys.has('KeyD'))-Number(keys.has('KeyA')),0,Number(keys.has('KeyS'))-Number(keys.has('KeyW')))
 v.applyEuler(new THREE.Euler(flyPitch,flyYaw,0,'YXZ'))
 v.y+=Number(keys.has('Space'))-Number(keys.has('KeyC'))
 if(v.lengthSq()>0)v.normalize().multiplyScalar(dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?35:10))
 flyPosition.add(v)
}
const fpsDisplay=document.querySelector('#fps')
let fpsFrames=0,fpsStart=performance.now()
document.addEventListener('visibilitychange',()=>{fpsFrames=0;fpsStart=performance.now()})
function frame(now){
 if(!document.hidden){fpsFrames++;if(now-fpsStart>=500){fpsDisplay.textContent=`FPS: ${Math.round(fpsFrames*1000/(now-fpsStart))}`;fpsFrames=0;fpsStart=now}}

 requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now
 if(autoTime&&!document.hidden)worldHour=advanceTime(worldHour,dt,timeSpeed)
 applyWorldTime()
 const lookBlend=lookSmoothing===0?1:1-Math.exp(-dt*(1000/(8+lookSmoothing*.9)))
 yaw+=(targetYaw-yaw)*lookBlend;pitch+=(targetPitch-pitch)*lookBlend
 flyYaw+=(flyTargetYaw-flyYaw)*lookBlend;flyPitch+=(flyTargetPitch-flyPitch)*lookBlend
 if(!document.hidden){if(freeCamera)fly(dt);else{accumulator+=dt;while(accumulator>=1/120){tick(1/120);accumulator-=1/120}}}
 stepCameraOffset*=Math.exp(-dt*16)
 if(freeCamera){camera.position.copy(flyPosition);camera.rotation.set(flyPitch,flyYaw,0)}
 else{camera.position.set(player.x,player.y+eye+stepCameraOffset,player.z);camera.rotation.set(pitch,yaw,0)}
 localAvatar.group.position.set(player.x,player.y,player.z)
 if(!freeCamera)bodyYaw=followBody(bodyYaw,yaw,dt,Math.hypot(player.vx,player.vz))
 localAvatar.group.rotation.y=bodyYaw;localAvatar.head.rotation.y=angleDelta(yaw,bodyYaw);localAvatar.head.rotation.x=pitch
 localAvatar.group.visible=freeCamera||thirdPerson
 localAvatar.head.visible=freeCamera||thirdPerson
 localAvatar.update(dt,!document.hidden&&!freeCamera?Math.hypot(player.vx,player.vz):0,!player.grounded,undefined,crouched,hotbar.drawAmount)
 if(thirdPerson&&!freeCamera){
  const origin=new THREE.Vector3(player.x,player.y+1.35,player.z),offset=new THREE.Vector3(0,.3,3.4).applyEuler(camera.rotation)
  cameraRay.set(origin,offset.clone().normalize());cameraRay.far=offset.length()
  const hits=cameraRay.intersectObjects(cameraObstacles,false)
  if(hits.length)offset.setLength(Math.max(.15,hits[0].distance-.18))
  camera.position.copy(origin).add(offset);camera.lookAt(origin)
 }
 chunks.update(freeCamera?camera.position.x:player.x,freeCamera?camera.position.z:player.z,camera,player)
 sun.position.set(player.x+lightDirection.x,lightDirection.y,player.z+lightDirection.z);sun.target.position.set(player.x,0,player.z);sun.target.updateMatrixWorld()
 apparition.update(dt,camera,player,freeCamera)
 hotbar.setInteractive(!freeCamera)
 batteryPickups.update(dt,player,freeCamera,camera)
 hotbar.update(dt,timePreset,camera,player,eye,yaw,pitch,!freeCamera&&!thirdPerson,localAvatar.flashlightGrip)
 sky.update(dt,camera,post.active);post.render(scene,camera,lightDirection,timePreset!=='night')
}
reset();requestAnimationFrame(frame)

const tester=document.querySelector('#tester'),testerButton=document.querySelector('#tester-toggle')
function toggleTester(){
 tester.hidden=!tester.hidden
 if(!tester.hidden){if(document.pointerLockElement)document.exitPointerLock()}
 else captureMouse()
}
testerButton.onclick=toggleTester
document.querySelector('#tester-close').onclick=toggleTester
addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat&&!e.target.matches('input')){e.preventDefault();toggleTester()}})
for(const input of tester.querySelectorAll('input[data-option]'))input.onchange=()=>{chunks.options[input.dataset.option]=input.checked;chunks.update(freeCamera?camera.position.x:player.x,freeCamera?camera.position.z:player.z,camera,player)}
setInterval(()=>{document.querySelector('#chunk-count').textContent=`${chunks.visibleCount} visible / ${chunks.count} loaded`},300)

document.querySelector('#free-camera').onchange=e=>{
 freeCamera=e.target.checked;keys.clear();accumulator=0
 if(freeCamera){flyPosition.copy(camera.position);const euler=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');flyYaw=flyTargetYaw=euler.y;flyPitch=flyTargetPitch=euler.x;player.vx=player.vz=0}
}
document.querySelector('#return-player').onclick=()=>{freeCamera=false;document.querySelector('#free-camera').checked=false;keys.clear();accumulator=0}

for(const button of document.querySelectorAll('[data-time]'))button.onclick=()=>setTimeOfDay(button.dataset.time)

document.querySelector('#post-processing').onchange=e=>post.enabled=e.target.checked

document.querySelector('#camera-smoothing').oninput=e=>{
 lookSmoothing=Number(e.target.value);document.querySelector('#smoothing-value').textContent=lookSmoothing
}

document.querySelector('#auto-time').onchange=e=>autoTime=e.target.checked
document.querySelector('#time-speed').oninput=e=>{timeSpeed=Number(e.target.value);document.querySelector('#time-speed-value').textContent=`${timeSpeed}×`}

document.addEventListener('focusin',e=>{if(e.target.closest('input,select,textarea,button,[contenteditable=true]'))keys.clear()})

setupSeedControls()

addEventListener('keydown',e=>{
 if(e.code!=='KeyQ'||e.repeat||freeCamera||document.hidden||e.target.closest('input,select,textarea,button,[contenteditable=true]'))return
 e.preventDefault();hotbar.dropSelected(used=>batteryPickups.drop(player,yaw,used,pitch,eye))
})
