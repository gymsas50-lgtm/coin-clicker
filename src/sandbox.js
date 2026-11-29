import * as THREE from 'three';
import {createAuraEffects} from './aura-effects.js';
import {initAuraInventory} from './aura-inventory.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
try{
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;document.body.prepend(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xc5d5e2);scene.fog=new THREE.Fog(0xc5d5e2,30,100);
 const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,150);
 scene.add(new THREE.HemisphereLight(0xe8f2ff,0x777b72,2));
 const sun=new THREE.DirectionalLight(0xfff2df,2.5);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:25});sun.shadow.normalBias=.025;scene.add(sun);
 const grassCanvas=document.createElement('canvas');grassCanvas.width=grassCanvas.height=256;const grassCtx=grassCanvas.getContext('2d');grassCtx.fillStyle='#486635';grassCtx.fillRect(0,0,256,256);
 let seed=9273;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const grassColors=['#3d5a2c','#54743d','#63834a','#456431','#385328','#597941'];
 for(let i=0;i<16000;i++){const x=random()*256,y=random()*256;grassCtx.strokeStyle=grassColors[Math.floor(random()*grassColors.length)];grassCtx.lineWidth=.6+random()*.8;grassCtx.beginPath();grassCtx.moveTo(x,y);grassCtx.lineTo(x+(random()-.5)*3,y-1-random()*4);grassCtx.stroke();}
 const grassTexture=new THREE.CanvasTexture(grassCanvas);grassTexture.colorSpace=THREE.SRGBColorSpace;grassTexture.wrapS=grassTexture.wrapT=THREE.RepeatWrapping;grassTexture.repeat.set(65,65);grassTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({map:grassTexture,roughness:1}));floor.name='Grass';floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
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
 // The avatar faces -Z and remains completely stationary.
 let yaw=.45,pitch=.22,distance=4.7,dragging=false,lastX=0,lastY=0;
 const target=new THREE.Vector3(0,1.05,0);
 function render(){camera.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(target);renderer.render(scene,camera);}
 renderer.domElement.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,-.08,1.15);lastX=e.clientX;lastY=e.clientY;render();});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(event,()=>dragging=false);
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.004,2.5,8);render();},{passive:false});
 addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();render();});render();
 const auraEffects=createAuraEffects(player);
 const inventory=initAuraInventory({onEquip:(aura,index)=>auraEffects.equip(aura,index)});
 let lastFrame=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min(.06,(now-lastFrame)/1000);lastFrame=now;auraEffects.update(dt);render();}requestAnimationFrame(animate);
 window.thirdPersonGame={ready:true,scene,camera,renderer,player,inventory,auraEffects};
}catch(error){console.error(error);document.querySelector('#error').style.display='grid';}
