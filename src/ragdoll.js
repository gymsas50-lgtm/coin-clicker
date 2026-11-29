import * as THREE from 'three';
import * as CANNON from 'cannon-es';
export function sampleKnockback(hit,now,out){const t=Math.max(0,Math.min((now-hit.start)/1000,(hit.until-hit.start)/1000)),travel=(1-Math.exp(-2*t))/2;const flight=(hit.vy+Math.sqrt(hit.vy*hit.vy+56*hit.y))/28;let y=hit.y+hit.vy*t-14*t*t;if(t>flight){const age=t-flight,bounce=Math.sqrt(hit.vy*hit.vy+56*hit.y)*.18;y=bounce*age-14*age*age;}return out.set(THREE.MathUtils.clamp(hit.x+hit.vx*travel,-89.28,89.28),Math.max(0,y),THREE.MathUtils.clamp(hit.z+hit.vz*travel,-89.28,89.28));}
const canonical={'Torso':[0,1.08,0],'Head':[0,1.705,0],'Left Arm':[-.54,1.08,0],'Right Arm':[.54,1.08,0],'Left Leg':[-.18,.36,0],'Right Leg':[.18,.36,0]};
export function createRagdoll(model){
 const parts=Object.fromEntries(Object.keys(canonical).map(name=>[name,model.getObjectByName(name)])),root=new THREE.Vector3(),inverse=new THREE.Quaternion(),worldPosition=new THREE.Vector3(),worldRotation=new THREE.Quaternion();
 let world=null,bodies=null,id=null,active=false,accumulator=0;
 function reset(){for(const[name,part]of Object.entries(parts)){part.position.set(...canonical[name]);part.rotation.set(0,0,0);part.userData.baseAngle=0;}model.userData.ragdollActive=false;world=null;bodies=null;active=false;accumulator=0;}
 function initialize(hit,now){
  world=new CANNON.World({gravity:new CANNON.Vec3(0,-28,0),allowSleep:true});world.broadphase=new CANNON.SAPBroadphase(world);world.solver.iterations=32;world.solver.tolerance=1e-7;
  world.defaultContactMaterial.friction=.65;world.defaultContactMaterial.restitution=.035;world.defaultContactMaterial.contactEquationStiffness=1e7;world.defaultContactMaterial.contactEquationRelaxation=4;
  const floor=new CANNON.Body({mass:0,shape:new CANNON.Plane()});floor.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(floor);
  bodies={};const yaw=new CANNON.Quaternion();yaw.setFromEuler(0,hit.yaw,0);const offset=new CANNON.Vec3();
  for(const[name,pos]of Object.entries(canonical)){
   const head=name==='Head',torso=name==='Torso',leg=name.includes('Leg'),arm=name.includes('Arm'),shape=head?new CANNON.Sphere(.265):new CANNON.Box(torso?new CANNON.Vec3(.355,.355,.175):new CANNON.Vec3(.175,leg?.32:.355,.175));
   const body=new CANNON.Body({mass:torso?4:head?1.25:leg?1.5:1.1,shape,linearDamping:.8,angularDamping:arm?.1:leg?.14:.42,allowSleep:!arm&&!leg,sleepSpeedLimit:.08,sleepTimeLimit:.4});
   yaw.vmult(new CANNON.Vec3(...pos),offset);body.position.set(hit.x+offset.x,hit.y+offset.y,hit.z+offset.z);body.quaternion.copy(yaw);body.velocity.set(hit.vx,hit.vy,hit.vz);
   const side=name.startsWith('Left')?-1:1;body.angularVelocity.set(-hit.vz*.28,side*(leg?.4:.8),hit.vx*.28+side*.65);if(arm){let seed=0;for(const c of hit.id)seed=(seed*31+c.charCodeAt(0))>>>0;const variation=.8+(seed%97)/194;body.angularVelocity.set(-hit.vz*.4+side*1.4*variation,side*1.8,hit.vx*.4+side*2.5*variation);yaw.vmult(new CANNON.Vec3(side*.85,side<0?.65:-.25,.3*side),offset);body.velocity.vadd(offset,body.velocity);}if(leg){let seed=0;for(const c of hit.id)seed=(seed*33+c.charCodeAt(0))>>>0;const variation=.8+(seed%89)/178;body.angularVelocity.set(-hit.vz*.32+side*3.4*variation,side*1.1,hit.vx*.32+side*1.25*variation);yaw.vmult(new CANNON.Vec3(side*.48,side<0?.2:-.15,side*1.5*variation),offset);body.velocity.vadd(offset,body.velocity);}world.addBody(body);bodies[name]=body;
  }
  function joint(name,pivotA,pivotB,axisA,axisB,angle,twist){const constraint=new CANNON.ConeTwistConstraint(bodies.Torso,bodies[name],{pivotA:new CANNON.Vec3(...pivotA),pivotB:new CANNON.Vec3(...pivotB),axisA:new CANNON.Vec3(...axisA),axisB:new CANNON.Vec3(...axisB),angle,twistAngle:twist,maxForce:1e5,collideConnected:true});world.addConstraint(constraint);}
  for(const side of [-1,1]){
   const name=side<0?'Left':'Right';joint(name+' Arm',[side*.56,.36,0],[0,.36,0],[side*.15,-Math.sqrt(.9775),0],[0,-1,0],1.65,.9);
   joint(name+' Leg',[side*.195,-.385,0],[0,.36,0],[side*.16,-Math.sqrt(.9744),0],[0,-1,0],1.4,.55);
  }
  joint('Head',[0,.36,0],[0,-.265,0],[0,1,0],[0,1,0],.5,.4);
  // Catch up late-arriving hit descriptors without a sudden upright spawn.
  const catchup=Math.min(1.6,Math.max(0,(now-hit.start)/1000));for(let i=0;i<Math.floor(catchup*240);i++)world.step(1/240);
  id=hit.id;accumulator=0;
 }
 return{update(hit,dt,now){
  if(!hit||now>=hit.until){if(active){if(hit)model.position.copy(sampleKnockback(hit,hit.until,root));reset();}return false;}
  let justCreated=false;if(id!==hit.id||!world){initialize(hit,now);justCreated=true;}active=true;model.userData.ragdollActive=true;model.position.copy(sampleKnockback(hit,now,root));model.rotation.y=hit.yaw;inverse.copy(model.quaternion).invert();
  if(!justCreated){accumulator=Math.min(.1,accumulator+dt);while(accumulator>=1/240){world.step(1/240);accumulator-=1/240;}}
  for(const[name,body]of Object.entries(bodies)){const part=parts[name];worldPosition.set(body.position.x,body.position.y,body.position.z).sub(model.position).applyQuaternion(inverse);worldRotation.set(body.quaternion.x,body.quaternion.y,body.quaternion.z,body.quaternion.w);part.position.copy(worldPosition);part.quaternion.copy(inverse).multiply(worldRotation);}
  return true;
 },reset,get physics(){return world;},get bodies(){return bodies;}};
}
