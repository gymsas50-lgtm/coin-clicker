import * as THREE from 'three';
try{
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;document.body.prepend(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xc5d5e2);scene.fog=new THREE.Fog(0xc5d5e2,30,100);
 const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,150);
 scene.add(new THREE.HemisphereLight(0xe8f2ff,0x777b72,2));
 const sun=new THREE.DirectionalLight(0xfff2df,2.5);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:25});sun.shadow.normalBias=.025;scene.add(sun);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0xa2a7aa,roughness:1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const player=new THREE.Group();player.name='Player';scene.add(player);
 const skin=new THREE.MeshStandardMaterial({color:0xe2b99b,roughness:.8}),shirt=new THREE.MeshStandardMaterial({color:0x4a6b8c,roughness:.8}),pants=new THREE.MeshStandardMaterial({color:0x343e4d,roughness:.9}),boots=new THREE.MeshStandardMaterial({color:0x252c36,roughness:.85}),hair=new THREE.MeshStandardMaterial({color:0x3c302c,roughness:.95});
 function part(size,pos,mat){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;player.add(mesh);return mesh;}
 part([.58,.67,.3],[0,1.1,0],shirt);part([.47,.47,.43],[0,1.69,0],skin);part([.49,.12,.45],[0,1.92,.015],hair);part([.49,.22,.09],[0,1.8,.2],hair);
 for(const side of [-1,1]){part([.2,.55,.24],[side*.415,1.12,0],shirt);part([.18,.24,.21],[side*.415,.735,0],skin);part([.23,.65,.27],[side*.15,.46,0],pants);part([.25,.15,.39],[side*.15,.075,-.05],boots);}
 // The avatar faces -Z and remains completely stationary.
 let yaw=.45,pitch=.22,distance=4.7,dragging=false,lastX=0,lastY=0;
 const target=new THREE.Vector3(0,1.05,0);
 function render(){camera.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(target);renderer.render(scene,camera);}
 renderer.domElement.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,-.08,1.15);lastX=e.clientX;lastY=e.clientY;render();});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(event,()=>dragging=false);
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.004,2.5,8);render();},{passive:false});
 addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();render();});render();
 window.thirdPersonGame={ready:true,scene,camera,renderer,player};
}catch(error){console.error(error);document.querySelector('#error').style.display='grid';}
