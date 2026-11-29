import * as THREE from 'three';
import {createPersonalBases} from './personal-bases.js';
import {createVisibility} from './visibility.js';
import {createDayNight} from './day-night.js';
import {initGameCursor} from './game-cursor.js';
import {initMultiplayer} from './multiplayer.js';
import {initEquipment} from './equipment.js';
import {createCraftingStation} from './crafting-station.js';
import {createAuraEffects} from './aura-effects.js';
import {initAuraInventory} from './aura-inventory.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
try{
 initGameCursor();
 // Keep keyboard navigation from selecting game UI while movement keys are in use.
 document.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();if(document.activeElement instanceof HTMLElement)document.activeElement.blur();}},true);

 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;document.body.prepend(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xc5d5e2);scene.fog=new THREE.Fog(0xc5d5e2,45,170);
 const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,240);
 const ambient=new THREE.HemisphereLight(0xe8f2ff,0x777b72,2);scene.add(ambient);
 const sun=new THREE.DirectionalLight(0xfff2df,2.5);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:25});sun.shadow.normalBias=.025;scene.add(sun,sun.target);
 const studCanvas=document.createElement('canvas');studCanvas.width=studCanvas.height=128;const studCtx=studCanvas.getContext('2d');studCtx.fillStyle='#304f29';studCtx.fillRect(0,0,128,128);
 studCtx.fillStyle='#263f21';studCtx.beginPath();studCtx.arc(64,66,24,0,Math.PI*2);studCtx.fill();studCtx.fillStyle='#3c6031';studCtx.beginPath();studCtx.arc(64,62,24,0,Math.PI*2);studCtx.fill();studCtx.strokeStyle='#4b713d';studCtx.lineWidth=2;studCtx.beginPath();studCtx.arc(64,62,22,Math.PI,Math.PI*1.85);studCtx.stroke();
 const studTexture=new THREE.CanvasTexture(studCanvas);studTexture.colorSpace=THREE.SRGBColorSpace;studTexture.wrapS=studTexture.wrapT=THREE.RepeatWrapping;studTexture.repeat.set(225,225);studTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({map:studTexture,roughness:.9}));floor.name='Flat grass stud texture';floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const craftingStation=createCraftingStation(scene);
 for(const root of [floor,craftingStation.group])root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
 const previousPlayerPosition=new THREE.Vector3();
 const player=new THREE.Group();player.name='Player';scene.add(player);
 const gray=new THREE.MeshStandardMaterial({color:0xa6a6a6,roughness:.82,metalness:0});
 function part(name,size,pos){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),gray);mesh.name=name;mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;player.add(mesh);return mesh;}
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
 addEventListener('keydown',e=>{if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'].includes(e.code)&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){e.preventDefault();if(!document.body.matches('.login-open')){if(e.code==='Space'){if(!e.repeat&&player.position.y<=.001)jumpRequested=true;}else keys.add(e.code);}}});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();jumpRequested=false;});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();jumpRequested=false;}});
 function setShiftLock(enabled){shiftLock=enabled;document.body.classList.toggle('shift-locked',enabled);if(!enabled){dragging=false;if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();}}
 addEventListener('keydown',async e=>{if(!['ShiftLeft','ShiftRight'].includes(e.code)||e.repeat||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)||document.body.matches('.inventory-open,.gear-open,.crafting-open,.login-open'))return;e.preventDefault();if(shiftLock){setShiftLock(false);return;}try{await renderer.domElement.requestPointerLock();setShiftLock(document.pointerLockElement===renderer.domElement);}catch{setShiftLock(false);}});
 function updatePlayer(dt){
  if(shiftLock&&document.body.matches('.inventory-open,.gear-open,.crafting-open,.login-open'))setShiftLock(false);
  shoulder=THREE.MathUtils.damp(shoulder,shiftLock?.65:0,12,dt);

  if(document.body.matches('.login-open')){keys.clear();jumpRequested=false;}
  if(jumpRequested&&player.position.y<=.001)verticalVelocity=5.8;jumpRequested=false;
  if(player.position.y>0||verticalVelocity>0){player.position.y+=verticalVelocity*dt-8.5*dt*dt;verticalVelocity-=17*dt;if(player.position.y<=0){player.position.y=0;verticalVelocity=0;}}
  const x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  const z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  moveDirection.set(Math.cos(yaw)*x+Math.sin(yaw)*z,0,-Math.sin(yaw)*x+Math.cos(yaw)*z);const moving=moveDirection.lengthSq()>0;
  previousPlayerPosition.copy(player.position);
  if(moving){moveDirection.normalize();player.position.addScaledVector(moveDirection,4.5*dt);player.position.x=THREE.MathUtils.clamp(player.position.x,-89.28,89.28);player.position.z=THREE.MathUtils.clamp(player.position.z,-89.28,89.28);craftingStation.resolve(player,previousPlayerPosition);bases?.resolve(player.position);const angle=shiftLock?yaw:Math.atan2(-moveDirection.x,-moveDirection.z),delta=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y));if(shiftLock)player.rotation.y=yaw;else player.rotation.y+=delta*(1-Math.exp(-14*dt));}
  if(shiftLock)player.rotation.y=yaw;
  const travelled=Math.hypot(player.position.x-previousPlayerPosition.x,player.position.z-previousPlayerPosition.z),actualSpeed=dt>0?Math.min(4.5,travelled/dt):0,airborne=player.position.y>.002;
  walkBlend=THREE.MathUtils.damp(walkBlend,actualSpeed/4.5,10,dt);
  airBlend=THREE.MathUtils.damp(airBlend,airborne?1:0,airborne?12:16,dt);
  if(!airborne)walkPhase+=travelled*3.1;
  limbs.forEach((limb,i)=>{const arm=i<2,phase=walkPhase+(i===0||i===3?0:Math.PI),stride=Math.sin(phase)*(arm?.52:.7)*walkBlend,airPose=arm?.9:(i===2?-.28:.28),angle=THREE.MathUtils.lerp(stride,airPose,airBlend);
   limb.rotation.x=THREE.MathUtils.damp(limb.rotation.x,angle,20,dt);
   limb.position.y=(arm?1.44:.72)-Math.cos(limb.rotation.x)*.36;limb.position.z=-Math.sin(limb.rotation.x)*.36;
  });
 }

 function prepareCamera(){playerHead.getWorldPosition(target);target.x+=Math.cos(yaw)*shoulder;target.z-=Math.sin(yaw)*shoulder;sun.position.copy(player.position).add(sunOffset);sun.target.position.copy(player.position);camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(target);camera.updateMatrixWorld();}
 function render(){prepareCamera();if(!document.hidden)renderer.render(scene,camera);}
 renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
 renderer.domElement.addEventListener('pointerdown',async e=>{if(e.button!==2||document.body.matches('.inventory-open,.gear-open,.crafting-open,.login-open'))return;dragging=true;try{await renderer.domElement.requestPointerLock();if(!dragging&&!shiftLock&&document.pointerLockElement===renderer.domElement)document.exitPointerLock();}catch{dragging=false;}});
 document.addEventListener('mousemove',e=>{if((!dragging&&!shiftLock)||document.pointerLockElement!==renderer.domElement)return;yaw-=e.movementX*.006;pitch=THREE.MathUtils.clamp(pitch+e.movementY*.004,-.08,1.15);if(shiftLock)player.rotation.y=yaw;});
 function stopOrbit(){dragging=false;if(!shiftLock&&document.pointerLockElement===renderer.domElement)document.exitPointerLock();}
 addEventListener('pointerup',e=>{if(e.button===2)stopOrbit();});addEventListener('pointercancel',stopOrbit);addEventListener('blur',()=>{setShiftLock(false);stopOrbit();});
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==renderer.domElement){dragging=false;setShiftLock(false);}});
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);zoomTarget=THREE.MathUtils.clamp(zoomTarget+delta*.004,2.5,8);},{passive:false});
 addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();render();});render();
 const bases=createPersonalBases({scene,player});
 const auraEffects=createAuraEffects(bases.localAnchor);
 let equipment=null;
 const inventory=initAuraInventory({getRollSpeed:()=>equipment?.speed||1,getLuckBonus:()=>equipment?.luck||0,onEquip:(aura,index)=>auraEffects.equip(aura,index)});
 equipment=initEquipment({player,inventory,station:craftingStation});
 const visibility=createVisibility(camera);
 const multiplayer=initMultiplayer({scene,player,inventory,equipment,visibility,bases});
 const dayNight=createDayNight({scene,sun,ambient,renderer});dayNight.update(multiplayer.serverNow);
 let lastFrame=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min(.06,(now-lastFrame)/1000);lastFrame=now;dayNight.update(multiplayer.serverNow);distance=THREE.MathUtils.damp(distance,zoomTarget,10,dt);updatePlayer(dt);equipment.update();prepareCamera();visibility.update();auraEffects.update(dt,!document.hidden&&visibility.intersects(bases.localAnchor,12));bases.update(dt,visibility);multiplayer.update(dt);render();}requestAnimationFrame(animate);
 window.thirdPersonGame={ready:true,scene,camera,renderer,player,inventory,auraEffects,craftingStation,equipment,multiplayer,dayNight,bases};
}catch(error){console.error(error);document.querySelector('#error').style.display='grid';}
