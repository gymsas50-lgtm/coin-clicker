import * as THREE from './vendor/three.module.js'
import { createGrassTexture } from './grass.js'
import { createTreeFactory } from './trees.js'
import { chunkHeight,isEmptyChunk } from './terrain.js'
import { createGroundEdgeMaterial } from './ground-edge.js'
import {createBushFactory} from './bushes.js'
import {createRockFactory} from './rocks.js'
export const CHUNK_SIZE=16,CHUNK_RADIUS=7
export function createChunks(scene,solids,obstacles){
 const trees=createTreeFactory(),bushes=createBushFactory(),rocks=createRockFactory()
 const chunks=new Map(),geometry=new THREE.BoxGeometry(16,1,16)
 const grass=createGrassTexture()
 const material=new THREE.MeshStandardMaterial({color:0xffffff,map:grass,roughness:1})
 const soil=createGroundEdgeMaterial()
 const groundMaterials=[soil,soil,material,soil,soil,soil]
 const borderMaterial=new THREE.LineBasicMaterial({color:0x42e9ff,toneMapped:false})
 const corners=[[0,0],[16,0],[16,16],[0,16]],bottom=[],vertical=[]
 for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4];bottom.push(a[0],.025,a[1],b[0],.025,b[1]);vertical.push(a[0],.025,a[1],a[0],120,a[1])}
 const borderGeo=new THREE.BufferGeometry();borderGeo.setAttribute('position',new THREE.Float32BufferAttribute(bottom,3))
 const verticalGeo=new THREE.BufferGeometry();verticalGeo.setAttribute('position',new THREE.Float32BufferAttribute(vertical,3))
 const options={borders:false,vertical:false}
 function remove(key,c){scene.remove(c.mesh,c.border,c.vertical,c.trees.group,c.bushes,c.rocks.mesh);c.bushes.dispose();c.rocks.mesh.dispose();for(const collider of c.rocks.colliders)solids.splice(solids.indexOf(collider),1);obstacles.splice(obstacles.indexOf(c.rocks.mesh),1);for(const collider of c.trees.colliders)solids.splice(solids.indexOf(collider),1);for(const mesh of c.trees.meshes){obstacles.splice(obstacles.indexOf(mesh),1);mesh.dispose()}solids.splice(solids.indexOf(c.collider),1);obstacles.splice(obstacles.indexOf(c.mesh),1);chunks.delete(key)}
 let previousSignature=''
 function update(x,z,camera,supportPosition={x,z}){
  const cx=Math.floor(x/16),cz=Math.floor(z/16),wanted=new Set()
  const supportX=Math.floor(supportPosition.x/16),supportZ=Math.floor(supportPosition.z/16)
  const signature=`${cx},${cz},${supportX},${supportZ},${options.borders},${options.vertical}`
  if(signature===previousSignature)return
  previousSignature=signature
  const candidates=new Set()
  for(let dz=-CHUNK_RADIUS;dz<=CHUNK_RADIUS;dz++)for(let dx=-CHUNK_RADIUS;dx<=CHUNK_RADIUS;dx++)candidates.add(`${cx+dx},${cz+dz}`)
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)candidates.add(`${supportX+dx},${supportZ+dz}`)
  for(const key of candidates){
   const [ix,iz]=key.split(',').map(Number)
   if(isEmptyChunk(ix,iz))continue
   const height=chunkHeight(ix,iz)
   const visible=true
   // Invisible support only around the feet, independent of camera direction.
   const support=Math.abs(ix-supportX)<=1&&Math.abs(iz-supportZ)<=1
   if(!visible&&!support)continue
   wanted.add(key)
   let c=chunks.get(key)
   if(!c){
    const mesh=new THREE.Mesh(geometry,groundMaterials);mesh.scale.y=height+4;mesh.position.set((ix+.5)*16,(height-4)/2,(iz+.5)*16);mesh.receiveShadow=true
    const collider={minX:ix*16,maxX:(ix+1)*16,minY:-4,maxY:height,minZ:iz*16,maxZ:(iz+1)*16};mesh.userData.collider=collider
    const border=new THREE.LineSegments(borderGeo,borderMaterial),vertical=new THREE.LineSegments(verticalGeo,borderMaterial)
    border.position.set(ix*16,height,iz*16);vertical.position.copy(border.position)
    const vegetation=trees.create(ix,iz,height),shrubs=bushes.create(ix,iz,height),stones=rocks.create(ix,iz,height)
    shrubs.userData.blocksSight=true
    scene.add(mesh,border,vertical,vegetation.group,shrubs,stones.mesh);solids.push(collider,...vegetation.colliders,...stones.colliders);obstacles.push(mesh,...vegetation.meshes,stones.mesh);c={mesh,collider,border,vertical,trees:vegetation,bushes:shrubs,rocks:stones};chunks.set(key,c)
   }
   c.mesh.visible=visible;c.trees.group.visible=visible;c.border.visible=visible&&options.borders;c.vertical.visible=visible&&options.borders&&options.vertical
  }
  for(const [key,c]of chunks)if(!wanted.has(key))remove(key,c)
 }
 return {options,update,get count(){return chunks.size},get visibleCount(){return [...chunks.values()].filter(c=>c.mesh.visible).length},dispose(){for(const [key,c]of chunks)remove(key,c);geometry.dispose();material.dispose();soil.dispose();grass.dispose();borderGeo.dispose();verticalGeo.dispose();borderMaterial.dispose();trees.dispose();bushes.dispose();rocks.dispose();previousSignature=''}}
}
