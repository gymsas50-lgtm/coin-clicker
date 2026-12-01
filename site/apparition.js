import * as THREE from './vendor/three.module.js'
import {createAvatar} from './avatar.js'
import {chunkHeight,isEmptyChunk} from './terrain.js'
export const APPARITION_INTERVAL=5,APPARITION_CHANCE=.25,APPARITION_DISTANCE=80
// Select a peripheral angle using the horizontal field of view (including aspect ratio).
export function apparitionSideOffset(camera,random=Math.random){
 const halfFov=Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov*.5))/camera.zoom*camera.aspect)
 return (random()<.5?-1:1)*halfFov*(.55+random()*.28)
}
// Require clear sight to the entire silhouette, not just its centre.
export function hasClearAvatarView(camera,x,y,z,obstacles){
 const ray=new THREE.Raycaster(),target=new THREE.Vector3(),direction=new THREE.Vector3(),side=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0)
 side.y=0;side.normalize()
 const samples=[[0,1.78],[0,1.38],[0,.95],[-.39,1.25],[.39,1.25],[-.33,.87],[.33,.87],[-.18,.22],[.18,.22]]
 for(const [offset,height] of samples){
  target.set(x+side.x*offset,y+height,z+side.z*offset)
  if(target.clone().project(camera).toArray().some((v,i)=>i<2&&Math.abs(v)>.98))return false
  direction.copy(target).sub(camera.position);ray.far=Math.max(0,direction.length()-.015);ray.set(camera.position,direction.normalize())
  if(ray.intersectObjects(obstacles,false).length)return false
 }
 return true
}
export function createApparition(scene,solids,obstacles){
 const avatar=createAvatar();avatar.group.visible=false;scene.add(avatar.group);avatar.update(0,0,false)
 avatar.group.traverse(object=>{if(object.isMesh){object.material.color.setHex(0x000000);object.material.roughness=1;object.material.metalness=0}})
 const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4(),forward=new THREE.Vector3(),sphere=new THREE.Sphere(new THREE.Vector3(),.95)
 let timer=0,active=false,visibleTime=0
 function clear(){active=false;visibleTime=0;avatar.group.visible=false}
 function refreshFrustum(camera){camera.updateMatrixWorld();matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix)}
 function inView(x,y,z){sphere.center.set(x,y+.95,z);return frustum.intersectsSphere(sphere)}

 return {reset(){timer=0;clear()},get active(){return active},update(dt,camera,player,freeCamera){
  if(document.hidden||freeCamera)return
  refreshFrustum(camera)
  if(active){visibleTime+=Math.max(0,dt);if(visibleTime>=1||!inView(avatar.group.position.x,avatar.group.position.y,avatar.group.position.z))clear()}
  timer+=Math.max(0,dt)
  if(timer<APPARITION_INTERVAL)return
  timer%=APPARITION_INTERVAL
  if(active||Math.random()>=APPARITION_CHANCE)return
  camera.getWorldDirection(forward);forward.y=0
  if(forward.lengthSq()<.01)return
  forward.normalize();const heading=Math.atan2(forward.x,forward.z),pcx=Math.floor(player.x/16),pcz=Math.floor(player.z/16)
  const blockers=[...new Set([...obstacles,...scene.children.filter(object=>object.userData.blocksSight)])]
  for(const object of blockers)object.updateWorldMatrix(true,false)
  for(let attempt=0;attempt<40;attempt++){
   const angle=heading+apparitionSideOffset(camera)
   const x=player.x+Math.sin(angle)*APPARITION_DISTANCE,z=player.z+Math.cos(angle)*APPARITION_DISTANCE,cx=Math.floor(x/16),cz=Math.floor(z/16)
   if(Math.max(Math.abs(cx-pcx),Math.abs(cz-pcz))>5||isEmptyChunk(cx,cz))continue
   const y=chunkHeight(cx,cz)
   if(!inView(x,y,z))continue
   if(solids.some(b=>x+.5>b.minX&&x-.5<b.maxX&&z+.5>b.minZ&&z-.5<b.maxZ&&y+1.85>b.minY&&y+.02<b.maxY))continue
   if(!hasClearAvatarView(camera,x,y,z,blockers))continue
   avatar.group.position.set(x,y,z);avatar.group.rotation.y=Math.atan2(x-player.x,z-player.z)
   visibleTime=0;active=true;avatar.group.visible=true;break
  }
 },dispose(){clear();scene.remove(avatar.group);avatar.dispose()}}
}
