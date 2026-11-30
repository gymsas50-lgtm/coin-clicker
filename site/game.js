import * as THREE from './vendor/three.module.js'
import { createAvatar } from './avatar.js'
const message = document.querySelector('#message')
let renderer
try { renderer = new THREE.WebGLRenderer({antialias:true}) } catch { message.textContent='WebGL is unavailable. Enable hardware acceleration and try a desktop browser.'; throw Error('WebGL unavailable') }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0x9bb7be);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15
document.querySelector('#world').append(renderer.domElement)
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x9bb7be,45,115)
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.06,200);camera.rotation.order='YXZ'
scene.add(new THREE.HemisphereLight(0xdaefff,0x48554b,2.2))
const sun=new THREE.DirectionalLight(0xffe9c9,3);sun.position.set(-18,35,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:100});sun.shadow.normalBias=.025;scene.add(sun)
const solids=[]
function box(x,y,z,w,h,d,color,solid=true){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y+h/2,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);if(solid)solids.push({minX:x-w/2,maxX:x+w/2,minY:y,maxY:y+h,minZ:z-d/2,maxZ:z+d/2});return mesh}
box(0,-.6,0,72,.6,72,0x65796e)
const grid=new THREE.GridHelper(72,36,0x81948a,0x72867a);grid.position.y=.006;scene.add(grid)
// Yard boundary, step course, columns and freestanding obstacles.
box(0,0,-36,72,3,1,0x40585a);box(-36,0,0,1,3,72,0x40585a);box(36,0,0,1,3,72,0x40585a);box(0,0,36,72,3,1,0x40585a)
box(-5,0,-5,4,1,4,0xc4c6b5);box(-5,0,-10,4,2,4,0xb5bdac);box(-5,0,-15,4,3,4,0x99aa99)
box(5,0,-9,3,2,3,0xd1a986);box(11,0,-12,3,3.5,3,0xa2b4ac);box(16,0,-7,3,1.3,7,0xc4c6b5)
box(-15,0,0,3,4,3,0xa0b1a6);box(-15,0,-9,3,5.5,3,0xa0b1a6);box(2,0,10,8,1,3,0xb2c0b0)
for(let i=0;i<7;i++)box(-23+i*7,.012,23,3,.02,.12,0xd3e49d,false)
box(0,.013,5,3,.02,3,0xc8ff73,false)
// Typographic landmarks, generated locally without fonts or network requests.
function sign(text,x,y,z){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#d9e5d7';ctx.font='bold 155px Arial';ctx.textAlign='center';ctx.fillText(text,512,185);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,y,z);scene.add(m)}
sign('FIELD / 01',0,5,-35.45)
const localAvatar=createAvatar();scene.add(localAvatar.group);localAvatar.head.visible=false
let thirdPerson=false
const cameraObstacles=scene.children.filter(o=>o.isMesh && o!==localAvatar.group)
const cameraRay=new THREE.Raycaster()
const player={x:0,y:0,z:8,vx:0,vy:0,vz:0,grounded:false};const radius=.32,keys=new Set();let height=1.8,eye=1.62,crouched=false;let yaw=0,pitch=0,bodyYaw=0,locked=false,accumulator=0,last=performance.now()
function reset(){Object.assign(player,{x:0,y:0,z:8,vx:0,vy:0,vz:0,grounded:false});yaw=0;pitch=0;bodyYaw=0;keys.clear()}
function overlap(b){return player.x+radius>b.minX&&player.x-radius<b.maxX&&player.y+height>b.minY+.001&&player.y<b.maxY-.001&&player.z+radius>b.minZ&&player.z-radius<b.maxZ}
function moveAxis(axis,delta){player[axis]+=delta;for(const b of solids){if(!overlap(b))continue;if(axis==='x'){player.x=delta>0?b.minX-radius:b.maxX+radius;player.vx=0}if(axis==='z'){player.z=delta>0?b.minZ-radius:b.maxZ+radius;player.vz=0}if(axis==='y'){if(delta<0){player.y=b.maxY;player.grounded=true}else player.y=b.minY-height;player.vy=0}}}
function tick(dt){
 const wantsCrouch=keys.has('KeyC')
 if(wantsCrouch)crouched=true
 else if(crouched){height=1.8;if(!solids.some(overlap))crouched=false}
 height=crouched?1.2:1.8;eye+=( (crouched?1.04:1.62)-eye)*(1-Math.exp(-dt*16))
let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));const len=Math.hypot(x,z)||1;x/=len;z/=len;const speed=crouched?1.8:(keys.has('ShiftLeft')||keys.has('ShiftRight')?7:4);const tx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*speed,tz=(-Math.sin(yaw)*x+Math.cos(yaw)*z)*speed;const blend=1-Math.exp(-(player.grounded?16:5)*dt);player.vx+=(tx-player.vx)*blend;player.vz+=(tz-player.vz)*blend;if(keys.has('Space')&&player.grounded){player.vy=7;player.grounded=false;keys.delete('Space')}player.vy-=20*dt;player.grounded=false;moveAxis('x',player.vx*dt);moveAxis('z',player.vz*dt);moveAxis('y',player.vy*dt);if(player.y < -15)reset()}
renderer.domElement.onclick=async()=>{message.textContent='';try{if(!renderer.domElement.requestPointerLock)throw Error('Pointer lock unsupported');await renderer.domElement.requestPointerLock()}catch{message.textContent='Mouse capture was blocked. Open this site in a desktop browser tab and click again.'}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;document.body.classList.toggle('playing',locked);keys.clear();accumulator=0;document.querySelector('#capture').hidden=locked})
document.addEventListener('pointerlockerror',()=>{message.textContent='Mouse capture failed. Click to try again in a regular browser tab.'})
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
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(locked){accumulator+=dt;while(accumulator>=1/120){tick(1/120);accumulator-=1/120}}camera.position.set(player.x,player.y+eye,player.z);camera.rotation.set(pitch,yaw,0);localAvatar.group.position.set(player.x,player.y,player.z);bodyYaw=followBody(bodyYaw,yaw,dt,Math.hypot(player.vx,player.vz));localAvatar.group.rotation.y=bodyYaw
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
for(const peer of peers.values()){
 const snapshots=peer.snapshots,renderTime=performance.now()-peer.offset-130
 while(snapshots.length>2 && snapshots[1].t<=renderTime)snapshots.shift()
 const left=snapshots[0],right=snapshots[1]||left
 const alpha=left===right?0:THREE.MathUtils.clamp((renderTime-left.t)/Math.max(1,right.t-left.t),0,1)
 peer.group.position.lerpVectors(left.position,right.position,alpha)
 const lookYaw=left.yaw+angleDelta(right.yaw,left.yaw)*alpha
 peer.group.rotation.y=followBody(peer.group.rotation.y,lookYaw,dt,THREE.MathUtils.lerp(left.speed,right.speed,alpha))
 peer.avatar.head.rotation.y=angleDelta(lookYaw,peer.group.rotation.y)
 const stale=performance.now()-peer.received>500
 peer.avatar.head.rotation.x=THREE.MathUtils.lerp(left.pitch,right.pitch,alpha)
 const pose=alpha<.5?left:right
 peer.avatar.update(dt,stale?0:THREE.MathUtils.lerp(left.speed,right.speed,alpha),!stale&&pose.air,THREE.MathUtils.lerp(left.phase,right.phase,alpha),pose.crouch)
}
renderer.render(scene,camera);document.querySelector('#speed').textContent=Math.hypot(player.vx,player.vz).toFixed(1);document.querySelector('#state').textContent=!locked?'PAUSED':!player.grounded?'AIRBORNE':Math.hypot(player.vx,player.vz)>.2?'MOVING':'GROUNDED'}
reset();requestAnimationFrame(frame)

// Lightweight LAN synchronization: one shared PowerShell host, anonymous session IDs.
const sessionId = (globalThis.crypto?.randomUUID?.() || ('player-' + Math.random().toString(36).slice(2) + Date.now()))
const peers = new Map()
let syncing = false
setInterval(async () => {
  if (syncing) return
  syncing = true
  try {
    const q = new URLSearchParams({id:sessionId,x:player.x.toFixed(3),y:player.y.toFixed(3),z:player.z.toFixed(3),yaw:yaw.toFixed(3),pitch:pitch.toFixed(4),t:performance.now().toFixed(2),phase:localAvatar.phase.toFixed(4),speed:(locked?Math.hypot(player.vx,player.vz):0).toFixed(3),air:player.grounded?0:1,crouch:crouched?1:0,away:document.hidden?1:0})
    const response = await fetch('/__players?' + q, {cache:'no-store',signal:AbortSignal.timeout(2500)})
    if (!response.ok) return
    const data = await response.json(), seen = new Set()
    for (const p of data.players) {
      seen.add(p.id)
      let peer = peers.get(p.id)
      if (!peer) {
        const avatar=createAvatar(),group=avatar.group
        scene.add(group);group.position.set(p.x,p.y,p.z)
        peer={group,avatar,target:new THREE.Vector3(p.x,p.y,p.z),yaw:p.yaw,speed:0,airborne:false,received:performance.now(),snapshots:[],offset:Infinity,lastStamp:-Infinity};peers.set(p.id,peer)
      }
      const now=performance.now(),elapsed=Math.max(.05,(now-peer.received)/1000)
      const stamp=Number.isFinite(p.t)?p.t:now
      if(stamp<=peer.lastStamp)continue
      const speed=Number.isFinite(p.speed)?p.speed:Math.min(8,Math.hypot(p.x-peer.target.x,p.z-peer.target.z)/elapsed)
      const air=Number.isFinite(p.air)?p.air===1:Math.abs(p.y-peer.target.y)>.025
      if(peer.target.distanceTo(new THREE.Vector3(p.x,p.y,p.z))>5){peer.snapshots.length=0;peer.offset=Infinity}
      peer.offset=Math.min(peer.offset,now-stamp)
      peer.snapshots.push({t:stamp,position:new THREE.Vector3(p.x,p.y,p.z),yaw:p.yaw,pitch:Number.isFinite(p.pitch)?THREE.MathUtils.clamp(p.pitch,-1.5,1.5):0,speed,air,crouch:p.crouch===1,phase:Number.isFinite(p.phase)?p.phase:now*.007})
      if(peer.snapshots.length>20)peer.snapshots.shift()
      peer.target.set(p.x,p.y,p.z);peer.yaw=p.yaw;peer.received=now;peer.lastStamp=stamp
    }
    for (const [id,p] of peers) if (!seen.has(id)) {scene.remove(p.group);p.avatar.dispose();peers.delete(id)}
    document.querySelector('.badge').innerHTML='<i></i> LAN · '+(peers.size+1)+' ONLINE'
  } catch {} finally {syncing=false}
},50)

function sendPresence(leave=false){
 const q=new URLSearchParams({id:sessionId,away:document.hidden?1:0,leave:leave?1:0})
 fetch('/__presence?'+q,{method:'POST',keepalive:true}).catch(()=>{})
}
document.addEventListener('visibilitychange',()=>sendPresence())
addEventListener('pagehide',e=>sendPresence(!e.persisted))
addEventListener('pageshow',()=>sendPresence())
