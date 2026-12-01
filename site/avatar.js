import * as THREE from './vendor/three.module.js'
export function createAvatar () {
 const group=new THREE.Group(), rig=new THREE.Group();group.add(rig);group.scale.setScalar(.405)
 const material=new THREE.MeshStandardMaterial({color:0x858585,roughness:.48,metalness:.03})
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
 // Dense rings along the entire limb are required for smooth knee deformation.
 function legGeometry(){
  const profile=[],radius=.21,halfStraight=.735,extent=halfStraight+radius
  for(let i=0;i<=96;i++){
   const y=-extent+2*extent*i/96,cap=Math.max(0,Math.abs(y)-halfStraight)
   profile.push(new THREE.Vector2(Math.sqrt(Math.max(0,radius*radius-cap*cap)),y))
  }
  return new THREE.LatheGeometry(profile,32)
 }
 const arms=[],legs=[],legMeshes=[]
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.83,3.19,0);rig.add(arm);part(new THREE.CapsuleGeometry(.16,1.08,8,20),arm,0,-.54,0);arms.push(arm)
  const leg=new THREE.Group();leg.position.set(side*.275,1.96,0);rig.add(leg);const legMesh=part(legGeometry(),leg,0,-1.015,0);legMesh.userData.rest=Float32Array.from(legMesh.geometry.attributes.position.array);legMeshes.push(legMesh);legs.push(leg)
 }
 let phase=0,airBlend=0,gaitBlend=0,crouchBlend=0,lastLegShape=-1
 return {group,head,flashlightGrip:arms[1],get phase(){return phase},update(dt,speed,airborne,syncedPhase,crouching=false,holdingFlashlight=false){
  const smooth=1-Math.exp(-Math.max(0,dt)*14)
  crouchBlend+=((crouching?1:0)-crouchBlend)*smooth
  // Preserve body volume: crouch by bending limbs, never squashing the model.
  const c=crouchBlend,drop=1.24*c,hipZ=.24*c
  rig.scale.y=1
  torso.position.set(0,2.76-drop,hipZ-.08*c)
  torso.rotation.x=-.16*c // Lean toward forward (-Z), not backward.
  for(let i=0;i<2;i++){
   const side=i===0?-1:1
   arms[i].position.set(side*(.83+.035*c),3.19-drop,hipZ-.15*c)
   legs[i].position.set(side*.275,1.96-drop,hipZ)
   if(Math.abs(c-lastLegShape)>.0001){
   // Two equal-length segments solved from hip to a planted ankle.
   // Deform one continuous leg surface, so no extra joint lumps are added.
   const dy=1.75-drop,dz=-hipZ,d=Math.hypot(dy,dz),half=.875
   const bend=Math.sqrt(Math.max(0,half*half-d*d/4))
   const kneeY=-dy/2-dz/d*bend,kneeZ=dz/2-dy/d*bend
   const upperAngle=Math.atan2(-kneeZ,-kneeY)
   const lowerAngle=Math.atan2(-(dz-kneeZ),dy+kneeY)
   const mesh=legMeshes[i],pos=mesh.geometry.attributes.position,rest=mesh.userData.rest
   function center(t){
    const u=THREE.MathUtils.smoothstep(t,.37,.63)
    const uy=kneeY*t*2,uz=kneeZ*t*2
    const ly=kneeY+(-dy-kneeY)*(t-.5)*2,lz=kneeZ+(dz-kneeZ)*(t-.5)*2
    return [THREE.MathUtils.lerp(uy,ly,u),THREE.MathUtils.lerp(uz,lz,u)]
   }
   for(let j=0;j<pos.count;j++){
    const x=rest[j*3],y=rest[j*3+1]-1.015,z=rest[j*3+2],t=-y/1.75
    const [cy,cz]=center(t),before=center(t-.0005),after=center(t+.0005)
    const ty=after[0]-before[0],tz=after[1]-before[1],length=Math.hypot(ty,tz)||1
    // Cross-sections remain perpendicular to the smoothed centerline.
    pos.setXYZ(j,x,cy+z*tz/length+1.015,cz-z*ty/length)
   }
   pos.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere()
   }
  }
  if(Math.abs(c-lastLegShape)>.0001)lastLegShape=c
  airBlend+=((airborne?1:0)-airBlend)*smooth
  gaitBlend+=(Math.min(1,Math.max(0,speed)/3)-gaitBlend)*smooth
  phase=Number.isFinite(syncedPhase)?syncedPhase:phase+dt*Math.max(3,speed*2.1)
  // Keep locomotion underneath the additive jump pose, even in mid-air.
  const gait=gaitBlend*(1-.35*airBlend)*(1-.60*c)
  rig.position.y=.035*(1-Math.cos(phase*2))*gaitBlend*(1-airBlend)
  torso.rotation.y=Math.sin(phase)*.045*gait
  // Carry the floating head with the torso, preserving its original small gap.
  // Only position follows the torso; gaze rotation remains camera-controlled.
  head.position.set(0,1.24,0).applyQuaternion(torso.quaternion).add(torso.position)
  for(let i=0;i<2;i++){
   const side=i===0?-1:1,swing=Math.sin(phase+i*Math.PI)
   legs[i].rotation.x=swing*.53*gait+.17*airBlend
   // Camera forward is -Z. A positive X rotation swings a hanging arm forward.
   arms[i].rotation.x=-swing*.48*gait+.70*airBlend+.42*c
   arms[i].rotation.z=side*(.025+airBlend*.18)
   if(i===1&&holdingFlashlight){const hold=THREE.MathUtils.clamp(Number(holdingFlashlight),0,1);arms[i].rotation.x=THREE.MathUtils.lerp(arms[i].rotation.x,2.48,hold);arms[i].rotation.z=THREE.MathUtils.lerp(arms[i].rotation.z,-.045,hold)}
  }
 },dispose(){group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});material.dispose();eye.material.dispose()}}
}
