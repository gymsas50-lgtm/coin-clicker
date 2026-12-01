import * as THREE from './vendor/three.module.js'
export const CHUNK_SIZE=16
export const CHUNK_RADIUS=7
export function createChunks(scene,solids,obstacles){
 const chunks=new Map(),geometry=new THREE.BoxGeometry(CHUNK_SIZE,1,CHUNK_SIZE)
 const material=new THREE.MeshStandardMaterial({color:0x858585,roughness:.85})
 const distantFloor=new THREE.Mesh(new THREE.PlaneGeometry(18000,18000),material)
 distantFloor.rotation.x=-Math.PI/2;distantFloor.position.y=-.025;distantFloor.receiveShadow=false;scene.add(distantFloor)
 const borderGeometry=new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(0,.018,0),new THREE.Vector3(CHUNK_SIZE,.018,0),
  new THREE.Vector3(CHUNK_SIZE,.018,CHUNK_SIZE),new THREE.Vector3(0,.018,CHUNK_SIZE)
 ])
 const borderMaterial=new THREE.LineBasicMaterial({color:0x42e9ff,toneMapped:false})
 let lastX=null,lastZ=null
 function update(x,z){
  const cx=Math.floor(x/CHUNK_SIZE),cz=Math.floor(z/CHUNK_SIZE)
  if(cx===lastX&&cz===lastZ)return
  lastX=cx;lastZ=cz
  distantFloor.position.set((cx+.5)*CHUNK_SIZE,-.025,(cz+.5)*CHUNK_SIZE)
  // Build the new neighborhood first, then release old chunks.
  for(let dz=-CHUNK_RADIUS;dz<=CHUNK_RADIUS;dz++)for(let dx=-CHUNK_RADIUS;dx<=CHUNK_RADIUS;dx++){
   const ix=cx+dx,iz=cz+dz,key=`${ix},${iz}`
   if(chunks.has(key))continue
   const mesh=new THREE.Mesh(geometry,material)
   mesh.position.set((ix+.5)*CHUNK_SIZE,-.5,(iz+.5)*CHUNK_SIZE);mesh.receiveShadow=true
   const collider={minX:ix*CHUNK_SIZE,maxX:(ix+1)*CHUNK_SIZE,minY:-1,maxY:0,minZ:iz*CHUNK_SIZE,maxZ:(iz+1)*CHUNK_SIZE}
   mesh.userData.collider=collider
   const border=new THREE.LineLoop(borderGeometry,borderMaterial)
   border.position.set(ix*CHUNK_SIZE,0,iz*CHUNK_SIZE)
   scene.add(mesh,border);solids.push(collider);obstacles.push(mesh);chunks.set(key,{ix,iz,mesh,border,collider})
  }
  for(const [key,c]of chunks){
   if(Math.abs(c.ix-cx)<=CHUNK_RADIUS&&Math.abs(c.iz-cz)<=CHUNK_RADIUS)continue
   scene.remove(c.mesh,c.border);solids.splice(solids.indexOf(c.collider),1);obstacles.splice(obstacles.indexOf(c.mesh),1);chunks.delete(key)
  }
 }
 return {update,get count(){return chunks.size},dispose(){for(const c of chunks.values()){scene.remove(c.mesh,c.border);solids.splice(solids.indexOf(c.collider),1);obstacles.splice(obstacles.indexOf(c.mesh),1)}chunks.clear();scene.remove(distantFloor);distantFloor.geometry.dispose();geometry.dispose();material.dispose();borderGeometry.dispose();borderMaterial.dispose();lastX=lastZ=null}}
}
