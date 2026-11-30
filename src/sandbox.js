import {createSky} from './sky.js';
import {createBatTrail} from './bat-trail.js';
import {addGroundBats} from './ground-bats.js';
import {applyCameraShake} from './camera-shake.js';
import {createDashEffects} from './dash-effects.js';
import {barragePose,barrageStunPose} from './barrage.js';
import {smoothArmPose} from './pose-smoothing.js';
import {mountainColumns} from './mountain-terrain.js';
import * as THREE from 'three';
import {createRagdoll} from './ragdoll.js';
import {applyPunchPose,PUNCH_DURATION} from './punch-animation.js';
import {initGameCursor} from './game-cursor.js';
import {initMultiplayer} from './multiplayer.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
try{
 initGameCursor();
 // Keep keyboard navigation from selecting game UI while movement keys are in use.
 document.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();if(document.activeElement instanceof HTMLElement)document.activeElement.blur();}},true);

 const renderer=new THREE.WebGLRenderer({antialias:true,stencil:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;document.body.prepend(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xc5d5e2);scene.fog=null;
 const groundBats=addGroundBats(scene);
 const heldBats=new WeakMap();
 function updateBats(){const targets=[{avatar:player,state:multiplayer.selfState},...[...multiplayer.peers.values()]],taken=new Set(targets.map(t=>t.state?.batId).filter(id=>id!=null));for(const bat of groundBats)bat.visible=!taken.has(bat.userData.batId);for(const t of targets){let bat=heldBats.get(t.avatar);if(t.state?.batId!=null&&!bat){bat=groundBats[0].clone(true);bat.name='Aura Bat';bat.visible=true;bat.rotation.set(-Math.PI/2,0,0);bat.position.set(0,-.3,-.55);t.avatar.getObjectByName('Right Arm').add(bat);heldBats.set(t.avatar,bat);}if(bat)bat.visible=t.state?.batId!=null;t.avatar.userData.hasBat=t.state?.batId!=null;t.avatar.userData.batPowerHits=t.state?.powerHits||0;}const slot=document.querySelector('#slot-item');slot.textContent=multiplayer.selfState?.batId!=null?'BAT':'';}
 addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.repeat||document.body.matches('.login-open')||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return;const nearest=groundBats.filter(b=>b.visible&&b.position.distanceTo(player.position)<2.5).sort((a,b)=>a.position.distanceToSquared(player.position)-b.position.distanceToSquared(player.position))[0];if(nearest)multiplayer.pickup(nearest.userData.batId);});
 const sky=createSky(scene);
 const batTrail=createBatTrail(scene);
 const dashEffects=createDashEffects(scene);
 const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,240);
 const ambient=new THREE.HemisphereLight(0xe8f2ff,0x777b72,2);scene.add(ambient);
 const sun=new THREE.DirectionalLight(0xfff2df,2.5);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:25});sun.shadow.normalBias=.025;scene.add(sun,sun.target);
 const studCanvas=document.createElement('canvas');studCanvas.width=studCanvas.height=128;const studCtx=studCanvas.getContext('2d');studCtx.fillStyle='#304f29';studCtx.fillRect(0,0,128,128);
 studCtx.fillStyle='#263f21';studCtx.beginPath();studCtx.arc(64,66,24,0,Math.PI*2);studCtx.fill();studCtx.fillStyle='#3c6031';studCtx.beginPath();studCtx.arc(64,62,24,0,Math.PI*2);studCtx.fill();studCtx.strokeStyle='#4b713d';studCtx.lineWidth=2;studCtx.beginPath();studCtx.arc(64,62,22,Math.PI,Math.PI*1.85);studCtx.stroke();
 const studTexture=new THREE.CanvasTexture(studCanvas);studTexture.colorSpace=THREE.SRGBColorSpace;studTexture.wrapS=studTexture.wrapT=THREE.RepeatWrapping;studTexture.repeat.set(225,225);studTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({map:studTexture,roughness:.9}));floor.name='Flat grass stud texture';floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 // Cubic, stepped mountains; matching column colliders are shared with ragdolls.
 const columns=mountainColumns(),mountainGeometry=new THREE.BoxGeometry(8,8,8),mountainMaterial=new THREE.MeshStandardMaterial({color:0x747b75,roughness:1}),cubeCount=columns.reduce((n,c)=>n+c.height/8,0),mountains=new THREE.InstancedMesh(mountainGeometry,mountainMaterial,cubeCount),mountainMatrix=new THREE.Object3D(),mountainColor=new THREE.Color();mountains.name='Cubic mountains';let cube=0;for(const column of columns)for(let y=4;y<column.height;y+=8){mountainMatrix.position.set(column.x,y,column.z);mountainMatrix.updateMatrix();mountains.setMatrixAt(cube,mountainMatrix.matrix);mountainColor.setHSL(.28,.045,.32+y*.003+(Math.sin(cube*2.399)*.5+.5)*.06);mountains.setColorAt(cube,mountainColor);cube++;}mountains.receiveShadow=true;scene.add(mountains);
 const previousPlayerPosition=new THREE.Vector3();
 const player=new THREE.Group();player.name='Player';scene.add(player);
 const gray=new THREE.MeshStandardMaterial({color:0xa6a6a6,roughness:.82,metalness:0});
 const armMaterial=gray.clone();armMaterial.color.set('#c9c9c9');const legMaterial=gray.clone();legMaterial.color.set('#686868');
 function part(name,size,pos){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),name.includes('Arm')?armMaterial:name.includes('Leg')?legMaterial:gray);mesh.name=name;mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;player.add(mesh);return mesh;}
 // Six rigid block parts with classic R6 proportions, scaled to human height.
 part('Torso',[.72,.72,.36],[0,1.08,0]);
 const head=new THREE.Mesh(new RoundedBoxGeometry(.55,.53,.51,4,.075),gray);head.name='Head';head.position.set(0,1.705,0);head.castShadow=true;head.receiveShadow=true;player.add(head);
 part('Left Arm',[.36,.72,.36],[-.54,1.08,0]);
 part('Right Arm',[.36,.72,.36],[.54,1.08,0]);
 part('Left Leg',[.36,.72,.36],[-.18,.36,0]);
 part('Right Leg',[.36,.72,.36],[.18,.36,0]);
 // Third-person movement follows the camera heading.
 let yaw=.45,pitch=.22,distance=4.7,zoomTarget=4.7,dragging=false,shiftLock=false,shoulder=0,lastX=0,lastY=0;
 const playerHead=player.getObjectByName('Head');
 const target=new THREE.Vector3(0,1.05,0),moveDirection=new THREE.Vector3(),sunOffset=new THREE.Vector3(-5,9,5),keys=new Set();
 const limbs=['Left Arm','Right Arm','Left Leg','Right Leg'].map(name=>player.getObjectByName(name));let walkPhase=0,walkBlend=0,airBlend=0,verticalVelocity=0,jumpRequested=false;
 let punchHeld=false;let punchAge=1,punchArm=1,nextPunchArm=1,punchId=0;const punchDuration=PUNCH_DURATION;
 function beginPunch(kick=false){if(document.body.classList.contains('login-open')||punchAge<(player.userData.hasBat?.9:punchDuration)||player.userData.ragdollActive||multiplayer.selfState?.hitStun&&multiplayer.serverNow<multiplayer.selfState.hitStun.until||multiplayer.selfState?.barrage&&multiplayer.serverNow<multiplayer.selfState.barrage.until)return;punchAge=0;punchId=Math.max(punchId,multiplayer.selfState?.punchId||0)+1;punchArm=kick?2:player.userData.hasBat?1:nextPunchArm;if(!kick&&!player.userData.hasBat)nextPunchArm=1-nextPunchArm;player.userData.punching=true;player.userData.punchArm=punchArm;player.userData.punchId=punchId;player.userData.punchAge=0;multiplayer.punch();}
 renderer.domElement.addEventListener('pointerdown',e=>{if(e.button!==0||document.body.classList.contains('login-open'))return;punchHeld=true;beginPunch();});
 addEventListener('pointerup',e=>{if(e.button===0)punchHeld=false;});addEventListener('pointercancel',()=>{punchHeld=false;});addEventListener('blur',()=>{punchHeld=false;});document.addEventListener('visibilitychange',()=>{if(document.hidden)punchHeld=false;});

 addEventListener('keydown',e=>{if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'].includes(e.code)&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){e.preventDefault();if(!document.body.matches('.login-open')){if(e.code==='Space'){if(!e.repeat&&player.position.y<=.001)jumpRequested=true;}else keys.add(e.code);}}});
 let dashRequested=false,dashTime=0,dashReadyAt=0,escapeBusy=false;
 const dashDirection=new THREE.Vector3();
 addEventListener('keydown',e=>{if(e.code!=='KeyQ'||e.repeat||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)||document.body.matches('.login-open'))return;e.preventDefault();dashRequested=true;});
 addEventListener('keydown',e=>{if(e.code!=='KeyF'||e.repeat||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)||document.body.matches('.login-open'))return;e.preventDefault();if(player.position.y>.08)beginPunch(true);});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();jumpRequested=false;});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();jumpRequested=false;}});
 function setShiftLock(enabled){shiftLock=enabled;document.body.classList.toggle('shift-locked',enabled);document.dispatchEvent(new Event('shiftlockchange'));if(!enabled){dragging=false;if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();}}
 addEventListener('keydown',async e=>{if(!['ShiftLeft','ShiftRight'].includes(e.code)||e.repeat||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)||document.body.matches('.login-open'))return;e.preventDefault();if(shiftLock){setShiftLock(false);return;}try{await renderer.domElement.requestPointerLock();setShiftLock(document.pointerLockElement===renderer.domElement);}catch{setShiftLock(false);}});
 function updatePlayer(dt){
  if(player.userData.respawnPending){dashRequested=false;dashTime=0;ragdoll.reset();player.userData.respawnPending=false;verticalVelocity=0;jumpRequested=false;punchAge=1;punchHeld=false;walkBlend=0;airBlend=0;keys.clear();}
  if(shiftLock&&document.body.matches('.login-open'))setShiftLock(false);
  shoulder=THREE.MathUtils.damp(shoulder,shiftLock?.65:0,12,dt);

  if(document.body.matches('.login-open')){keys.clear();jumpRequested=false;dashRequested=false;dashTime=0;}
  if(player.userData.escapeReset){ragdoll.reset();player.userData.escapeReset=false;verticalVelocity=0;punchAge=1;}
  const combatState=multiplayer.selfState,hit=combatState?.ragdoll,locked=hit&&multiplayer.serverNow<(hit.recoverUntil||hit.until+320)||combatState?.hitStun&&multiplayer.serverNow<combatState.hitStun.until;
  if(dashRequested&&locked){dashRequested=false;if(!escapeBusy&&performance.now()>=dashReadyAt&&combatState.hp>0){escapeBusy=true;dashReadyAt=performance.now()+1500;const x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));dashDirection.set(Math.cos(yaw)*x+Math.sin(yaw)*z,0,-Math.sin(yaw)*x+Math.cos(yaw)*z);if(dashDirection.lengthSq()<.001)dashDirection.set(-Math.sin(player.rotation.y),0,-Math.cos(player.rotation.y));dashDirection.normalize();multiplayer.escape().then(success=>{escapeBusy=false;if(success){ragdoll.reset();player.userData.escapeReset=false;verticalVelocity=0;dashTime=.22;player.userData.dashUntil=performance.now()+220;player.userData.dashX=dashDirection.x;player.userData.dashZ=dashDirection.z;}});}}
  if(ragdoll.update(multiplayer.selfState?.ragdoll,dt,multiplayer.serverNow)){dashRequested=false;dashTime=0;barragePose(player,null,multiplayer.serverNow);jumpRequested=false;verticalVelocity=0;walkBlend=0;airBlend=0;punchAge=1;player.userData.punching=false;player.userData.punchAge=1;return;}
  if(barrageStunPose(player,multiplayer.selfState?.hitStun,multiplayer.serverNow)){dashRequested=false;dashTime=0;barragePose(player,null,multiplayer.serverNow);jumpRequested=false;verticalVelocity=0;punchAge=1;return;}
  if(barragePose(player,multiplayer.selfState?.barrage,multiplayer.serverNow)){dashRequested=false;dashTime=0;jumpRequested=false;verticalVelocity=0;punchAge=1;player.userData.punching=false;player.userData.punchAge=1;return;}
  if(punchHeld&&punchAge>=(player.userData.hasBat?.9:punchDuration))beginPunch();
  if(jumpRequested&&player.position.y<=.001)verticalVelocity=7.4;jumpRequested=false;
  if(player.position.y>0||verticalVelocity>0){player.position.y+=verticalVelocity*dt-14*dt*dt;verticalVelocity-=28*dt;if(player.position.y<=0){player.position.y=0;verticalVelocity=0;}}
  const x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  const z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  moveDirection.set(Math.cos(yaw)*x+Math.sin(yaw)*z,0,-Math.sin(yaw)*x+Math.cos(yaw)*z);const moving=moveDirection.lengthSq()>0;
  if(dashRequested&&performance.now()>=dashReadyAt&&multiplayer.selfState?.hp!==0){dashDirection.copy(moveDirection);if(dashDirection.lengthSq()<.001)dashDirection.set(-Math.sin(player.rotation.y),0,-Math.cos(player.rotation.y));dashDirection.normalize();dashTime=.22;player.userData.dashUntil=performance.now()+220;player.userData.dashX=dashDirection.x;player.userData.dashZ=dashDirection.z;dashReadyAt=performance.now()+1500;}dashRequested=false;
  previousPlayerPosition.copy(player.position);
  if(dashTime>0){const step=Math.min(dt,dashTime);player.position.addScaledVector(dashDirection,26*step);dashTime-=step;}
  if(moving){moveDirection.normalize();if(dashTime<=0)player.position.addScaledVector(moveDirection,4.5*dt);player.position.x=THREE.MathUtils.clamp(player.position.x,-89.28,89.28);player.position.z=THREE.MathUtils.clamp(player.position.z,-89.28,89.28);const angle=shiftLock?yaw:Math.atan2(-moveDirection.x,-moveDirection.z),delta=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y));if(shiftLock)player.rotation.y=yaw;else player.rotation.y+=delta*(1-Math.exp(-18*dt));}
  // Horizontal capsule separation: avatars cannot pass straight through one another.
  for(const peer of multiplayer.peers.values()){const other=peer.avatar.position;if(peer.avatar.userData.ragdollActive||Math.abs(player.position.y-other.y)>1.65)continue;const dx=player.position.x-other.x,dz=player.position.z-other.z,d=Math.hypot(dx,dz),min=.65;if(d<min){const push=min-d;player.position.x+=(d>.0001?dx/d:1)*push;player.position.z+=(d>.0001?dz/d:0)*push;}}
  player.position.x=THREE.MathUtils.clamp(player.position.x,-89.28,89.28);player.position.z=THREE.MathUtils.clamp(player.position.z,-89.28,89.28);
  if(shiftLock)player.rotation.y=yaw;
  const travelled=Math.hypot(player.position.x-previousPlayerPosition.x,player.position.z-previousPlayerPosition.z),actualSpeed=dt>0?Math.min(4.5,travelled/dt):0,airborne=player.position.y>.002;
  walkBlend=THREE.MathUtils.damp(walkBlend,actualSpeed/4.5,14,dt);
  airBlend=THREE.MathUtils.damp(airBlend,airborne?1:0,airborne?16:20,dt);
  if(!airborne)walkPhase+=travelled*3.1;
  punchAge+=dt;player.userData.punching=punchAge<(player.userData.hasBat?.9:punchDuration);
  limbs.forEach((limb,i)=>{const arm=i<2,phase=walkPhase+(i===0||i===3?0:Math.PI),stride=Math.sin(phase)*(arm?.52:.7)*walkBlend,airPose=arm?.9:(i===2?-.28:.28),angle=THREE.MathUtils.lerp(stride,airPose,airBlend);
   limb.rotation.set(THREE.MathUtils.damp(limb.userData.baseAngle||0,angle,24,dt),0,0);limb.userData.baseAngle=limb.rotation.x;
   limb.position.y=(arm?1.44:.72)-Math.cos(limb.rotation.x)*.36;limb.position.z=-Math.sin(limb.rotation.x)*.36;
  });
  player.userData.locomotionPose=limbs.map(l=>l.userData.baseAngle||0);player.userData.punchAge=Math.min(1,punchAge);player.userData.punchId=punchId;player.userData.punchArm=punchArm;
  applyPunchPose(player,punchAge,punchArm);
 }

 function prepareCamera(){target.set(player.position.x,player.position.y+1.705,player.position.z);target.x+=Math.cos(yaw)*shoulder;target.z-=Math.sin(yaw)*shoulder;sun.position.copy(player.position).add(sunOffset);sun.target.position.copy(player.position);camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(target);camera.updateMatrixWorld();}
 function render(){prepareCamera();applyCameraShake(camera);sky.update(camera,performance.now());if(!document.hidden)renderer.render(scene,camera);}
 renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
 renderer.domElement.addEventListener('pointerdown',async e=>{if(e.button!==2||document.body.matches('.login-open'))return;dragging=true;try{await renderer.domElement.requestPointerLock();if(!dragging&&!shiftLock&&document.pointerLockElement===renderer.domElement)document.exitPointerLock();}catch{dragging=false;}});
 document.addEventListener('mousemove',e=>{if((!dragging&&!shiftLock)||document.pointerLockElement!==renderer.domElement)return;yaw-=e.movementX*.006;pitch=THREE.MathUtils.clamp(pitch+e.movementY*.004,-.08,1.15);if(shiftLock)player.rotation.y=yaw;});
 function stopOrbit(){dragging=false;if(!shiftLock&&document.pointerLockElement===renderer.domElement)document.exitPointerLock();}
 addEventListener('pointerup',e=>{if(e.button===2)stopOrbit();});addEventListener('pointercancel',stopOrbit);addEventListener('blur',()=>{setShiftLock(false);stopOrbit();});
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==renderer.domElement){dragging=false;setShiftLock(false);}});
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);zoomTarget=THREE.MathUtils.clamp(zoomTarget+delta*.004,2.5,8);},{passive:false});
 addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();render();});render();
 const ragdoll=createRagdoll(player);
 const multiplayer=initMultiplayer({scene,player});
 let lastFrame=performance.now(),physicsAccumulator=0;const physicsStep=1/120;function animate(now){requestAnimationFrame(animate);const dt=Math.max(0,Math.min(.1,(now-lastFrame)/1000));lastFrame=now;distance=THREE.MathUtils.damp(distance,zoomTarget,10,dt);multiplayer.update(dt);physicsAccumulator=Math.min(.1,physicsAccumulator+dt);while(physicsAccumulator>=physicsStep){updatePlayer(physicsStep);physicsAccumulator-=physicsStep;}smoothArmPose(player,dt);for(const peer of multiplayer.peers.values())smoothArmPose(peer.avatar,dt);player.userData.dashHidden=dashTime>0;player.visible=!player.userData.dashHidden;for(const peer of multiplayer.peers.values()){peer.avatar.userData.dashHidden=!peer.state.npc&&multiplayer.serverNow<(peer.state.dashUntil||0)&&peer.state.hp>0&&!peer.avatar.userData.ragdollActive;peer.avatar.visible=(!peer.state.deadAt||multiplayer.serverNow<peer.state.deadAt+80000)&&!peer.avatar.userData.dashHidden;}updateBats();if(player.userData.hasBat&&!player.userData.ragdollActive)applyPunchPose(player,punchAge,punchArm);for(const peer of multiplayer.peers.values()){if(peer.avatar.userData.hasBat&&!peer.avatar.userData.ragdollActive)applyPunchPose(peer.avatar,(peer.state.punchAge??1)+Math.max(0,(multiplayer.serverNow-(peer.state.updatedAt||multiplayer.serverNow))/1000),1);}multiplayer.updateVisuals();const dashLeft=Math.max(0,(dashReadyAt-performance.now())/1000);document.querySelector('#dash-value').textContent=dashLeft>0?dashLeft.toFixed(1)+'s':'READY';document.querySelector('#dash-fill').style.width=((1-dashLeft/1.5)*100)+'%';batTrail.update([player,...[...multiplayer.peers.values()].map(p=>p.avatar)],now);dashEffects.update([player,...[...multiplayer.peers.values()].map(p=>p.avatar)],now);render();}requestAnimationFrame(animate);
 window.thirdPersonGame={ready:true,scene,camera,renderer,player,multiplayer};
}catch(error){console.error(error);document.querySelector('#error').style.display='grid';}
