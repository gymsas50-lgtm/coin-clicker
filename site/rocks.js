import * as THREE from './vendor/three.module.js'
import {treeLayout} from './trees.js'
import {bushLayout} from './bushes.js'
export function rockLayout(cx,cz){
 let seed=(Math.imul(cx,19349663)^Math.imul(cz,83492791)^0x741ab5)>>>0
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const count=1+Math.floor(random()*2),result=[],plants=[...treeLayout(cx,cz),...bushLayout(cx,cz)]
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
 const material=new THREE.MeshStandardMaterial({roughness:1,color:0xffffff})
 const dummy=new THREE.Object3D(),color=new THREE.Color(),bounds=new THREE.Box3()
 return {create(cx,cz,height){
  const layout=rockLayout(cx,cz),mesh=new THREE.InstancedMesh(geometry,material,layout.length),colliders=[]
  layout.forEach((r,i)=>{
   dummy.position.set(r.x,height+r.sy*.55,r.z);dummy.rotation.set(0,r.angle,0);dummy.scale.set(r.sx,r.sy,r.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.setHSL(.09,.035,.30+r.tint*.13))
   bounds.copy(geometry.boundingBox).applyMatrix4(dummy.matrix);colliders.push({minX:bounds.min.x,maxX:bounds.max.x,minY:height,maxY:bounds.max.y,minZ:bounds.min.z,maxZ:bounds.max.z})
  })
  mesh.castShadow=true;mesh.receiveShadow=true;return {mesh,colliders}
 },dispose(){geometry.dispose();material.dispose()}}
}
