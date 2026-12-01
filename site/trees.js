import {isMeadowChunk} from './terrain.js'
import {WORLD_SEED} from './world-seed.js'
import * as THREE from './vendor/three.module.js'
import { createLeafTexture } from './leaves.js'
export function treeLayout(cx,cz){
 if(isMeadowChunk(cx,cz))return []
 let seed=(Math.imul(cx,73856093)^Math.imul(cz,19349663)^0x51ba94d7^WORLD_SEED)>>>0
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const count=4+Math.floor(random()*3),trees=[]
 for(let i=0;i<count;i++){
  let x,z
  for(let attempt=0;attempt<80;attempt++){
   x=cx*16+.8+random()*14.4;z=cz*16+.8+random()*14.4
   if(Math.hypot(x,z-3)<2.2)continue
   if(trees.every(t=>Math.hypot(x-t.x,z-t.z)>3.2))break
  }
  const scale=.60+random()*1.10
  trees.push({x,z,scale,height:(3+random()*.8)*scale,radius:(.20+random()*.07)*scale*1.6,crown:(1.3+random()*.25)*scale,tint:random()})
 }
 return trees
}
function barkTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d');ctx.fillStyle='#877359';ctx.fillRect(0,0,256,256)
 let seed=12345;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<1200;i++){const x=rand()*256,y=rand()*256;ctx.strokeStyle=rand()>.5?'#65533f':'#a18b69';ctx.lineWidth=.4+rand()*1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rand()-.5)*3,y+4+rand()*35);ctx.stroke()}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(2,3);texture.anisotropy=4;return texture
}
export function createTreeFactory(){
 const leaves=createLeafTexture()
 const bark=barkTexture(),trunkGeometry=new THREE.CylinderGeometry(.65,1,1,12),crownGeometry=new THREE.IcosahedronGeometry(1,3)
 // Organic, gently irregular lobes; geometry is shared across all trees.
 const positions=crownGeometry.attributes.position
 for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),n=1+.075*Math.sin(x*9+y*5)*Math.sin(z*8-x*3);positions.setXYZ(i,x*n,y*n,z*n)}
 crownGeometry.computeVertexNormals()
 const trunkMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:bark,roughness:1}),crownMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:leaves.map,bumpMap:leaves.bump,bumpScale:.045,roughness:.92,alphaTest:0,alphaHash:false,transparent:false,opacity:1,depthWrite:true,side:THREE.FrontSide})
 const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leaves.map,alphaTest:0,side:THREE.FrontSide})
 const dummy=new THREE.Object3D(),color=new THREE.Color(),up=new THREE.Vector3(0,1,0),delta=new THREE.Vector3()
 return {create(cx,cz,groundHeight=0){
  const layout=treeLayout(cx,cz),group=new THREE.Group(),colliders=[]
  group.position.y=groundHeight
  const trunks=new THREE.InstancedMesh(trunkGeometry,trunkMaterial,layout.length*7)
  const crowns=new THREE.InstancedMesh(crownGeometry,crownMaterial,layout.length*7)
  crowns.customDepthMaterial=leafDepth
  for(const m of [trunks,crowns]){m.castShadow=true;m.receiveShadow=true;group.add(m)}
  function branch(index,a,b,r){delta.subVectors(b,a);dummy.position.copy(a).add(b).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,delta.clone().normalize());dummy.scale.set(r,delta.length(),r);dummy.updateMatrix();trunks.setMatrixAt(index,dummy.matrix);trunks.setColorAt(index,color.setHSL(.085,.12,.67))}
  layout.forEach((t,i)=>{
   branch(i*7,new THREE.Vector3(t.x,0,t.z),new THREE.Vector3(t.x,t.height+1.1*t.scale,t.z),t.radius)
   for(let j=0;j<7;j++){
    const angle=j*2.39996+t.tint*6.28,spread=j===0?0:t.crown*.76
    const x=t.x+Math.cos(angle)*spread,z=t.z+Math.sin(angle)*spread
    const y=t.height+(j===0?1.65:j%2===0?1.0:.50)*t.scale
    if(j>0)branch(i*7+j,new THREE.Vector3(t.x,t.height*(.68+j*.035),t.z),new THREE.Vector3(x,y,z),t.radius*.38)
    dummy.position.set(x,y,z);dummy.rotation.set(t.tint+j*.7,angle,t.tint*.3)
    const size=t.crown*(j===0?.85:.72)
    dummy.scale.set(size,size*(j===0?1.12:.92),size);dummy.updateMatrix();crowns.setMatrixAt(i*7+j,dummy.matrix)
    crowns.setColorAt(i*7+j,color.setHSL(.26+t.tint*.035,.37,.28+(j%3)*.025+t.tint*.03))
   }
   colliders.push({minX:t.x-t.radius,maxX:t.x+t.radius,minY:groundHeight,maxY:groundHeight+t.height,minZ:t.z-t.radius,maxZ:t.z+t.radius})
  })
  group.updateMatrixWorld(true)
  return {group,colliders,meshes:[trunks,crowns]}
 },dispose(){leafDepth.dispose();leaves.dispose();bark.dispose();trunkGeometry.dispose();crownGeometry.dispose();trunkMaterial.dispose();crownMaterial.dispose()}}
}
