import * as THREE from './vendor/three.module.js'
export function createAvatar () {
 const group=new THREE.Group(), rig=new THREE.Group();group.add(rig);group.scale.setScalar(.405)
 const material=new THREE.MeshStandardMaterial({color:0x839b98,roughness:.48,metalness:.03})
 function part(geometry,parent,x,y,z){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const torsoProfile=new THREE.CatmullRomCurve3([
 new THREE.Vector3(0,-.78,0),
 new THREE.Vector3(.24,-.745,0),
 new THREE.Vector3(.40,-.63,0),
 new THREE.Vector3(.46,-.40,0),
 new THREE.Vector3(.49,-.08,0),
 new THREE.Vector3(.52,.27,0),
 new THREE.Vector3(.54,.46,0),
 new THREE.Vector3(.49,.62,0),
 new THREE.Vector3(.32,.72,0),
 new THREE.Vector3(0,.75,0)
],false,'centripetal');
const profilePoints=torsoProfile.getPoints(96).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y));
const torsoGeo=new THREE.LatheGeometry(profilePoints,96);
torsoGeo.scale(1,1,.66);torsoGeo.computeVertexNormals();

 const torso=part(torsoGeo,rig,0,2.76,0)
 const head=part(new THREE.SphereGeometry(.40,32,24),rig,0,4,0)
 const eye=part(new THREE.SphereGeometry(.075,24,16),head,0,.025,-.397)
 eye.scale.set(1,1,.3);eye.material=new THREE.MeshStandardMaterial({color:0x080b0b,roughness:.7})
 const arms=[],legs=[]
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.83,3.19,0);rig.add(arm);part(new THREE.CapsuleGeometry(.16,1.08,8,20),arm,0,-.54,0);arms.push(arm)
  const leg=new THREE.Group();leg.position.set(side*.275,1.96,0);rig.add(leg);part(new THREE.CapsuleGeometry(.21,1.47,8,20),leg,0,-1.015,0);legs.push(leg)
 }
 let phase=0,airBlend=0,gaitBlend=0,crouchBlend=0
 return {group,head,get phase(){return phase},update(dt,speed,airborne,syncedPhase,crouching=false){
  const smooth=1-Math.exp(-Math.max(0,dt)*14)
  crouchBlend+=((crouching?1:0)-crouchBlend)*smooth
  rig.scale.y=1-.32*crouchBlend
  airBlend+=((airborne?1:0)-airBlend)*smooth
  gaitBlend+=(Math.min(1,Math.max(0,speed)/3)-gaitBlend)*smooth
  phase=Number.isFinite(syncedPhase)?syncedPhase:phase+dt*Math.max(3,speed*2.1)
  // Keep locomotion underneath the additive jump pose, even in mid-air.
  const gait=gaitBlend*(1-.35*airBlend)
  rig.position.y=.035*(1-Math.cos(phase*2))*gaitBlend*(1-airBlend)
  torso.rotation.y=Math.sin(phase)*.045*gait
  for(let i=0;i<2;i++){
   const side=i===0?-1:1,swing=Math.sin(phase+i*Math.PI)
   legs[i].rotation.x=swing*.53*gait+.17*airBlend
   // Camera forward is -Z. A positive X rotation swings a hanging arm forward.
   arms[i].rotation.x=-swing*.48*gait+.70*airBlend
   arms[i].rotation.z=side*(.025+airBlend*.18)
  }
 },dispose(){group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});material.dispose();eye.material.dispose()}}
}
