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
 const arms=[],legs=[]
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.83,3.19,0);rig.add(arm);part(new THREE.CapsuleGeometry(.16,1.08,8,20),arm,0,-.54,0);arms.push(arm)
  const leg=new THREE.Group();leg.position.set(side*.275,1.96,0);rig.add(leg);part(new THREE.CapsuleGeometry(.21,1.47,8,20),leg,0,-1.015,0);legs.push(leg)
 }
 let phase=0
 return {group,head,update(dt,speed,airborne){
  phase+=dt*Math.max(3,speed*2.1)
  const gait=Math.min(1,speed/3),jump=airborne?1:0
  rig.position.y=speed>.2&&!airborne?.035*(1-Math.cos(phase*2)):0
  torso.rotation.y=Math.sin(phase)*.045*gait
  for(let i=0;i<2;i++){const side=i===0?-1:1;legs[i].rotation.x=airborne?-.17:Math.sin(phase+i*Math.PI)*.53*gait;arms[i].rotation.x=airborne?-.7:-Math.sin(phase+i*Math.PI)*.48*gait;arms[i].rotation.z=side*(.025+jump*.18)}
 },dispose(){group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});material.dispose()}}
}
