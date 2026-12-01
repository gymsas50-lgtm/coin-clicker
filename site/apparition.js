import * as THREE from './vendor/three.module.js'
import {createAvatar} from './avatar.js'
import {chunkHeight,isEmptyChunk} from './terrain.js'
export const APPARITION_INTERVAL=30,APPARITION_CHANCE=.25,APPARITION_DISTANCE=48
export function createApparition(scene,solids,obstacles){
 const avatar=createAvatar();avatar.group.visible=false;scene.add(avatar.group);avatar.update(0,0,false)
 avatar.group.traverse(object=>{if(object.isMesh){object.material.color.setHex(0x000000);object.material.roughness=1;object.material.metalness=0}})
 const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4(),ray=new THREE.Raycaster(),forward=new THREE.Vector3(),target=new THREE.Vector3(),direction=new THREE.Vector3(),sphere=new THREE.Sphere(new THREE.Vector3(),.95)
 let timer=0,active=false
 function clear(){active=false;avatar.group.visible=false}
 function refreshFrustum(camera){camera.updateMatrixWorld();matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix)}
 function inView(x,y,z){sphere.center.set(x,y+.95,z);return frustum.intersectsSphere(sphere)}
 function lineOfSight(camera,x,y,z){target.set(x,y+1.2,z);direction.copy(target).sub(camera.position);ray.far=direction.length()-.25;ray.set(camera.position,direction.normalize());return ray.intersectObjects(obstacles,false).length===0}
 return {reset(){timer=0;clear()},get active(){return active},update(dt,camera,player,freeCamera){
  if(document.hidden||freeCamera)return
  refreshFrustum(camera)
  if(active&&!inView(avatar.group.position.x,avatar.group.position.y,avatar.group.position.z))clear()
  timer+=Math.max(0,dt)
  if(timer<APPARITION_INTERVAL)return
  timer%=APPARITION_INTERVAL
  if(active||Math.random()>=APPARITION_CHANCE)return
  camera.getWorldDirection(forward);forward.y=0
  if(forward.lengthSq()<.01)return
  forward.normalize();const heading=Math.atan2(forward.x,forward.z),pcx=Math.floor(player.x/16),pcz=Math.floor(player.z/16)
  for(let attempt=0;attempt<28;attempt++){
   const angle=heading+(Math.random()-.5)*THREE.MathUtils.degToRad(Math.min(camera.fov*.65,48))
   const x=player.x+Math.sin(angle)*APPARITION_DISTANCE,z=player.z+Math.cos(angle)*APPARITION_DISTANCE,cx=Math.floor(x/16),cz=Math.floor(z/16)
   if(Math.max(Math.abs(cx-pcx),Math.abs(cz-pcz))>3||isEmptyChunk(cx,cz))continue
   const y=chunkHeight(cx,cz)
   if(!inView(x,y,z))continue
   if(solids.some(b=>x+.5>b.minX&&x-.5<b.maxX&&z+.5>b.minZ&&z-.5<b.maxZ&&y+1.85>b.minY&&y+.02<b.maxY))continue
   if(!lineOfSight(camera,x,y,z))continue
   avatar.group.position.set(x,y,z);avatar.group.rotation.y=Math.atan2(x-player.x,z-player.z)
   active=true;avatar.group.visible=true;break
  }
 },dispose(){clear();scene.remove(avatar.group);avatar.dispose()}}
}
