import * as THREE from './vendor/three.module.js'
const host=document.querySelector('#environment')
const scene=new THREE.Scene();scene.background=new THREE.Color('#18232d');scene.fog=new THREE.FogExp2('#202c32',.028)
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.08,180)
camera.position.set(.25,1.72,6.7)
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;host.append(renderer.domElement)
scene.add(new THREE.HemisphereLight(0xa0bbd0,0x33372a,1.25))
const moon=new THREE.DirectionalLight(0xa3c0dd,1.6);moon.position.set(-12,20,8);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-24,right:24,top:24,bottom:-24,far:80});moon.shadow.bias=-.0005;scene.add(moon)
let seed=41;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function surface(base,grain){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);for(let i=0;i<14000;i++){const v=random()>.5?255:0;x.fillStyle=`rgba(${v},${v},${v},${random()*grain})`;x.fillRect(random()*256,random()*256,1+random()*3,1+random()*2)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const concreteTex=surface('#69716b',.15),groundTex=surface('#434c49',.22);groundTex.repeat.set(24,24)
const mat=(color,more={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...more})
const steel=mat('#53675e',{metalness:.65,roughness:.5}),dark=mat('#253a36',{metalness:.35}),concrete=mat('#adb1a4',{map:concreteTex}),asphalt=mat('#8c958e',{map:groundTex}),roofmat=mat('#263c3c',{metalness:.5}),red=mat('#914d43'),white=mat('#cac8af')
function box(w,h,d,m,x,y,z,parent=scene){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function bar(a,b,r,m,parent=scene){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),delta=q.clone().sub(p);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),7),m);mesh.position.copy(p).add(q).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());mesh.castShadow=true;parent.add(mesh);return mesh}
box(170,.2,170,asphalt,0,-.13,-30)
for(const x of [-2.8,2.8]){box(.12,.012,50,mat('#92917a'),x,.006,-24);box(.3,.15,45,concrete,x*1.5,.035,-23)}
// Perimeter: real posts, rails and individually modelled chain-link wires.
function fence(x1,x2,z,height=2.6,parent=scene){
 for(let x=x1;x<=x2+.05;x+=2.4){box(.09,height+.3,.09,steel,x,height/2,z,parent);box(.14,.08,.14,dark,x,height+.17,z,parent)}
 for(const y of [.15,1.3,height])bar([x1,y,z],[x2,y,z],.025,steel,parent)
 const points=[];const pitch=.22
 for(let start=x1-height;start<x2;start+=pitch){
  const lo=Math.max(0,x1-start),hi=Math.min(height,x2-start)
  if(hi>lo){points.push(start+lo,lo,z,start+hi,hi,z)}
  const a=Math.max(0,start+height-x2),b=Math.min(height,start+height-x1)
  if(b>a)points.push(start+height-a,a,z,start+height-b,b,z)
 }
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(points,3));const wire=new THREE.LineSegments(geom,new THREE.LineBasicMaterial({color:0x718077,transparent:true,opacity:.6}));parent.add(wire)
 box(x2-x1,.18,.22,concrete,(x1+x2)/2,.015,z,parent)
}
fence(-23,-1.3,0);fence(1.3,4,0);fence(8.5,23,0)
// Pedestrian gate stands half-open on real hinges.
const gate=new THREE.Group();gate.position.set(-1.3,0,0);gate.rotation.y=-.38;scene.add(gate)
fence(0,2.35,0,2.55,gate);box(.08,2.7,.08,steel,2.35,1.32,0,gate);bar([.08,.2,0],[2.3,2.5,0],.025,steel,gate);box(.18,.27,.08,dark,2.18,1.1,.06,gate);bar([2.02,1.15,.12],[2.27,1.15,.12],.025,white,gate)
function sign(text,w,h,bg,fg){const c=document.createElement('canvas');c.width=768;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,256);ctx.strokeStyle=fg;ctx.lineWidth=9;ctx.strokeRect(12,12,744,232);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 100px Arial';ctx.fillText(text,384,137,700);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.BoxGeometry(w,h,.035),new THREE.MeshStandardMaterial({map:tex,roughness:.85}))}
const gs=sign('КПП — 04',1.1,.36,'#30463e','#cfd1b3');gs.position.set(1.15,1.91,.055);gate.add(gs)
const warning=sign('ПО ПРОПУСКАМ',1.3,.4,'#4e5842','#dad9ba');warning.position.set(-4,1.55,.06);scene.add(warning)
// Guardhouse, complete with window depth, glazing, sill and interior.
box(4.25,.24,4.4,concrete,6.2,.05,-1.6);box(4,.9,4,concrete,6.2,.55,-1.6);box(4,.5,4,concrete,6.2,2.65,-1.6)
box(.4,1.4,4,concrete,4.4,1.7,-1.6);box(1.25,1.4,4,concrete,7.58,1.7,-1.6);box(4,2.9,.2,concrete,6.2,1.45,-3.5)
box(4.6,.18,4.7,roofmat,6.2,2.98,-1.65);for(let z=-3.8;z<.65;z+=.18)box(4.55,.025,.035,steel,6.2,3.08,z)
const glass=mat('#8ca28d',{transparent:true,opacity:.2,metalness:.2,roughness:.2})
box(2.35,1.26,.035,glass,5.72,1.71,.425)
for(const x of [4.53,5.32,6.12,6.91])box(.045,1.36,.08,dark,x,1.7,.46)
for(const y of [1.03,1.72,2.37])box(2.43,.05,.09,dark,5.72,y,.46)
box(2.65,.1,.38,concrete,5.72,.99,.5)
box(1.45,.09,.85,mat('#4b4235'),5.7,.87,-.15);box(.5,.32,.17,dark,5.2,1.09,-.08)
box(.72,1.95,.1,dark,7.52,1.1,.46);box(.46,.6,.03,glass,7.52,1.62,.53);bar([7.71,1.05,.56],[7.71,.92,.56],.018,white)
const inside=new THREE.PointLight(0xffd794,12,8,2);inside.position.set(5.5,2.4,-1.1);inside.castShadow=true;scene.add(inside)
const plate=sign('ОХРАНА',1.1,.24,'#283a36','#d6d8bd');plate.position.set(5.72,2.65,.52);scene.add(plate)
// Street lamp with physical light cone and shadows.
bar([3.6,0,1],[3.6,4.3,1],.065,dark);bar([3.6,4.3,1],[2.75,4.3,1],.055,dark);box(.6,.12,.28,dark,2.65,4.27,1)
box(.46,.025,.2,new THREE.MeshStandardMaterial({color:'#ffdd97',emissive:'#ffcb73',emissiveIntensity:3}),2.65,4.2,1)
const lamp=new THREE.SpotLight(0xffd8a0,85,18,Math.PI/3,.65,1.6);lamp.position.set(2.65,4.15,1);lamp.target.position.set(1,0,1.8);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0003;scene.add(lamp,lamp.target)
// Vehicle barrier deeper inside the grounds.
box(.4,1.05,.4,dark,3.1,.53,-6);for(let i=0;i<11;i++)box(.5,.11,.12,i%2?red:white,2.9-i*.5,.92,-6)
// Background facility and forest keep the view enclosed.
box(15,5,6,mat('#35464a'),0,2.5,-29);box(15.7,.3,6.7,roofmat,0,5.12,-29)
for(let i=0;i<8;i++)box(.85,1.1,.08,mat('#6d796f',{emissive:'#424c36',emissiveIntensity:.3}),-6.2+i*1.8,2.9,-25.94)
const trunk=mat('#2f3933'),needles=mat('#273e38')
for(let i=0;i<75;i++){const x=(random()-.5)*105,z=-15-random()*65;if(Math.abs(x)<10&&z>-35)continue;const h=5+random()*8;bar([x,0,z],[x,h,z],.12,trunk);for(let j=0;j<3;j++){const m=new THREE.Mesh(new THREE.ConeGeometry(1.3+j*.35,h*.6,7),needles);m.position.set(x,h-j*1.6,z);scene.add(m)}}
// Subtle small stones and grass at the fence foot.
const stone=mat('#69736a');for(let i=0;i<110;i++){const x=(random()-.5)*40,z=random()*10-3;if(Math.abs(x)<2)continue;const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.025+random()*.06,0),stone);m.position.set(x,.02,z);scene.add(m)}
let mx=0,my=0,yaw=0,pitch=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)})
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)})
const clock=new THREE.Clock()
renderer.setAnimationLoop(()=>{const t=clock.getElapsedTime();yaw+=(mx-yaw)*.025;pitch+=(my-pitch)*.025;camera.position.y=1.72+(reduced?0:Math.sin(t*.7)*.005);camera.lookAt(.3+yaw*.8,1.62-pitch*.35,-2);renderer.render(scene,camera)})
