import {isMeadowChunk} from './terrain.js'
import {WORLD_SEED} from './world-seed.js'
import * as THREE from './vendor/three.module.js'
import {createRockTexture} from './rock-texture.js'
import {treeLayout} from './trees.js'
import {bushLayout} from './bushes.js'
export function rockLayout(cx,cz){
 if(isMeadowChunk(cx,cz))return []
 let seed=(Math.imul(cx,19349663)^Math.imul(cz,83492791)^0x741ab5^WORLD_SEED)>>>0
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const count=Math.floor(random()*3),result=[],plants=[...treeLayout(cx,cz),...bushLayout(cx,cz)]
 for(let i=0;i<count;i++){
  let x,z
  for(let attempt=0;attempt<150;attempt++){
   x=cx*16+1.2+random()*13.6;z=cz*16+1.2+random()*13.6
   if(Math.hypot(x,z-3)<2.2)continue
   if(plants.every(p=>Math.hypot(x-p.x,z-p.z)>1.5)&&result.every(p=>Math.hypot(x-p.x,z-p.z)>2))break
  }
  result.push({x,z,sx:.45+random()*.55,sy:.35+random()*.6,sz:.4+random()*.5,angle:random()*Math.PI*2,tint:random()})
 }
 return result
}
export function createRockFactory(){
 const geometry=new THREE.IcosahedronGeometry(1,1),positions=geometry.attributes.position
 for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),n=1+.12*Math.sin(x*11+y*7+z*5);positions.setXYZ(i,x*n,y*n,z*n)}
 geometry.computeVertexNormals();geometry.computeBoundingBox()
 const texture=createRockTexture()
 const material=new THREE.MeshStandardMaterial({roughness:.98,metalness:0,color:0xffffff,map:texture.map,bumpMap:texture.bump,bumpScale:.045})
 const dummy=new THREE.Object3D(),color=new THREE.Color(),bounds=new THREE.Box3()
 return {create(cx,cz,height){
  const layout=rockLayout(cx,cz),mesh=new THREE.InstancedMesh(geometry,material,layout.length),colliders=[]
  layout.forEach((r,i)=>{
   dummy.position.set(r.x,height+r.sy*.55,r.z);dummy.rotation.set(0,r.angle,0);dummy.scale.set(r.sx,r.sy,r.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.setHSL(.60,.025,.38+r.tint*.08))
   bounds.copy(geometry.boundingBox).applyMatrix4(dummy.matrix);colliders.push({minX:bounds.min.x,maxX:bounds.max.x,minY:height,maxY:bounds.max.y,minZ:bounds.min.z,maxZ:bounds.max.z})
  })
  mesh.castShadow=true;mesh.receiveShadow=true;return {mesh,colliders}
 },dispose(){texture.dispose();geometry.dispose();material.dispose()}}
}
