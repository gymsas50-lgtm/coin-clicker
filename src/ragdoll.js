import {mountainColumns} from './mountain-terrain.js';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
function reflectArena(value){const edge=89.28,span=edge*2,u=((value+edge)%(span*2)+span*2)%(span*2);return u<=span?u-edge:span*2-u-edge;}
export function sampleKnockback(hit,now,out){if(hit.wallStuck){out.terrainSegmentX=0;out.terrainSegmentZ=0;return out.set(hit.wallStuck.x,hit.wallStuck.y,hit.wallStuck.z);}const t=Math.max(0,Math.min((now-hit.start)/1000,(hit.until-hit.start)/1000)),flight=(hit.straightFlight||0)+(hit.vy+Math.sqrt(hit.vy*hit.vy+56*hit.y))/28,air=Math.min(t,flight),speed=Math.hypot(hit.vx,hit.vz),slide=Math.min(Math.max(0,t-flight),speed/18),travel=air+(speed>0?slide-9*slide*slide/speed:0);const fallTime=Math.max(0,t-(hit.straightFlight||0));let y=hit.y+hit.vy*fallTime-14*fallTime*fallTime;if(t>flight){const age=t-flight,bounce=Math.sqrt(hit.vy*hit.vy+56*hit.y)*.18;y=bounce*age-14*age*age;}out.terrainSegmentX=Math.floor((hit.x+hit.vx*travel+89.28)/178.56);out.terrainSegmentZ=Math.floor((hit.z+hit.vz*travel+89.28)/178.56);return out.set(reflectArena(hit.x+hit.vx*travel),Math.max(0,y),reflectArena(hit.z+hit.vz*travel));}
const canonical={'Torso':[0,1.08,0],'Head':[0,1.705,0],'Left Arm':[-.54,1.08,0],'Right Arm':[.54,1.08,0],'Left Leg':[-.18,.36,0],'Right Leg':[.18,.36,0]};
export function createRagdoll(model){
 const parts=Object.fromEntries(Object.keys(canonical).map(name=>[name,model.getObjectByName(name)])),root=new THREE.Vector3(),inverse=new THREE.Quaternion(),worldPosition=new THREE.Vector3(),worldRotation=new THREE.Quaternion();
 let world=null,bodies=null,id=null,active=false,accumulator=0,recoveryPoses=null,recoveryProgress=0,lastHit=null,completedId=null,flightDistance=0,contactCount=0,previousRoot=null,lastTerrainSegment=null,lastWallEffect=-Infinity,stuckRoot=null,wallPending=null,groundRest=0,settled=false,settledAt=null,recoveryStart=null,simulatedSteps=0;
 function reset(){model.userData.dashStrikeTrail=false;model.userData.perfectDashTrail=false;settledAt=null;recoveryStart=null;stuckRoot=null;wallPending=null;model.userData.wallStuck=false;for(const[name,part]of Object.entries(parts)){part.position.set(...canonical[name]);part.rotation.set(0,0,0);part.userData.baseAngle=0;}model.userData.ragdollActive=false;model.userData.recovering=false;recoveryPoses=null;recoveryProgress=0;world=null;bodies=null;active=false;accumulator=0;}
 function physicsStep(hit){
  if(settled)return;
  const straight=!!hit.straightFlight&&simulatedSteps/240<hit.straightFlight;
  world.gravity.y=straight?0:-28;
  if(straight){let mass=0,vy=0;for(const body of Object.values(bodies)){mass+=body.mass;vy+=body.velocity.y*body.mass;}if(mass>0)for(const body of Object.values(bodies))body.velocity.y-=vy/mass;}
  world.step(1/240);
  // Brake the whole articulated body once the torso/head lands, not when a
  // dangling foot briefly brushes the floor during takeoff.
  const grounded=world.contacts.some(c=>{const a=c.bi,b=c.bj;return (a.userData?.terrain==='ground'&&(b===bodies.Torso||b===bodies.Head))||(b.userData?.terrain==='ground'&&(a===bodies.Torso||a===bodies.Head));});
  const center=bodies.Torso;
  if(grounded&&Math.abs(center.velocity.y)<1.5){groundRest+=1/240;for(const body of Object.values(bodies)){body.angularVelocity.scale(Math.exp(-40/240),body.angularVelocity);body.angularVelocity.y*=Math.exp(-35/240);body.velocity.x*=Math.exp(-18/240);body.velocity.z*=Math.exp(-18/240);body.angularDamping=.95;}if(groundRest>.3&&Object.values(bodies).every(b=>Math.abs(b.velocity.y)<1.5)){settled=true;for(const body of Object.values(bodies)){body.velocity.set(0,0,0);body.angularVelocity.set(0,0,0);}}}else{groundRest=0;}
 }
 function initialize(hit,now){
  groundRest=0;settled=false;settledAt=null;recoveryStart=null;simulatedSteps=0;
  stuckRoot=null;wallPending=null;
  flightDistance=0;contactCount=0;lastTerrainSegment=null;lastWallEffect=-Infinity;previousRoot=new THREE.Vector3(hit.x,hit.y,hit.z);
  world=new CANNON.World({gravity:new CANNON.Vec3(0,-28,0),allowSleep:true});world.broadphase=new CANNON.SAPBroadphase(world);world.broadphase.axisIndex=0;world.solver.iterations=32;world.solver.tolerance=1e-7;
  world.defaultContactMaterial.friction=.65;world.defaultContactMaterial.restitution=.24;world.defaultContactMaterial.contactEquationStiffness=1e7;world.defaultContactMaterial.contactEquationRelaxation=4;
  const floor=new CANNON.Body({mass:0,shape:new CANNON.Plane()});floor.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(floor);floor.userData={terrain:'ground'};
  for(const column of mountainColumns()){const rock=new CANNON.Body({mass:0,shape:new CANNON.Box(new CANNON.Vec3(4,column.height/2,4))});rock.position.set(column.x,column.height/2,column.z);rock.userData={terrain:'rock'};world.addBody(rock);}
  model.userData.terrainImpacts=[];let lastGround=-1,lastRock=-1;

  bodies={};const yaw=new CANNON.Quaternion();yaw.setFromEuler(0,hit.yaw,0);const offset=new CANNON.Vec3();
  for(const[name,pos]of Object.entries(canonical)){
   const head=name==='Head',torso=name==='Torso',leg=name.includes('Leg'),arm=name.includes('Arm'),shape=head?new CANNON.Sphere(.265):new CANNON.Box(torso?new CANNON.Vec3(.355,.355,.175):new CANNON.Vec3(.175,leg?.32:.355,.175));
   const body=new CANNON.Body({mass:torso?4:head?1.25:leg?1.5:1.1,shape,linearDamping:0,angularDamping:arm?.1:leg?.14:hit.aerial?.18:.42,allowSleep:!arm&&!leg,sleepSpeedLimit:.08,sleepTimeLimit:.4});
   yaw.vmult(new CANNON.Vec3(...pos),offset);body.position.set(hit.x+offset.x,hit.y+offset.y,hit.z+offset.z);body.quaternion.copy(yaw);body.velocity.set(hit.vx,hit.vy,hit.vz);
   const side=name.startsWith('Left')?-1:1;body.angularVelocity.set(-hit.vz*.28,side*(leg?.4:.8),hit.vx*.28+side*.65);if(arm){let seed=0;for(const c of hit.id)seed=(seed*31+c.charCodeAt(0))>>>0;const variation=.8+(seed%97)/194;body.angularVelocity.set(-hit.vz*.4+side*1.4*variation,side*1.8,hit.vx*.4+side*2.5*variation);yaw.vmult(new CANNON.Vec3(side*.85,side<0?.65:-.25,.3*side),offset);body.velocity.vadd(offset,body.velocity);}if(leg){let seed=0;for(const c of hit.id)seed=(seed*33+c.charCodeAt(0))>>>0;const variation=.8+(seed%89)/178;body.angularVelocity.set(-hit.vz*.32+side*3.4*variation,side*1.1,hit.vx*.32+side*1.25*variation);yaw.vmult(new CANNON.Vec3(side*.48,side<0?.2:-.15,side*1.5*variation),offset);body.velocity.vadd(offset,body.velocity);}if(hit.aerial){const speed=Math.hypot(hit.vx,hit.vz)||1,omega=new CANNON.Vec3(hit.vz/speed*14,5,-hit.vx/speed*14);body.angularVelocity.copy(omega);const radius=new CANNON.Vec3(body.position.x-hit.x,body.position.y-hit.y-1.03,body.position.z-hit.z),tangent=new CANNON.Vec3();omega.cross(radius,tangent);body.velocity.set(hit.vx+tangent.x,hit.vy+tangent.y,hit.vz+tangent.z);}body.addEventListener('collide',event=>{const terrain=event.body.userData?.terrain;if(!terrain)return;const speed=Math.abs(event.contact.getImpactVelocityAlongNormal());if(speed<1.2)return;const stamp=world.time,last=terrain==='rock'?lastRock:lastGround;if(stamp-last<.18)return;if(terrain==='rock'){if(!stuckRoot&&(hit.dead||model.userData.deadState)){const point=body.position;wallPending={xWall:Math.abs(point.x)>Math.abs(point.z),sign:(Math.abs(point.x)>Math.abs(point.z)?point.x:point.z)<0?-1:1};}if(hit.start+stamp*1000-lastWallEffect<180)return;lastRock=stamp;lastWallEffect=hit.start+stamp*1000;}else lastGround=stamp;const contact=event.contact,point=contact.bi===body?body.position.vadd(contact.ri):body.position.vadd(contact.rj);const queue=model.userData.terrainImpacts||(model.userData.terrainImpacts=[]);if(queue.length<12)queue.push({x:point.x,y:Math.max(.04,point.y),z:point.z,speed,distance:flightDistance,launchSpeed:Math.hypot(hit.vx,hit.vy,hit.vz),echo:contactCount++,rock:terrain==='rock'});});world.addBody(body);bodies[name]=body;
  }
  function joint(name,pivotA,pivotB,axisA,axisB,angle,twist){if(hit.severAll||hit.severPart===name)return;const constraint=new CANNON.ConeTwistConstraint(bodies.Torso,bodies[name],{pivotA:new CANNON.Vec3(...pivotA),pivotB:new CANNON.Vec3(...pivotB),axisA:new CANNON.Vec3(...axisA),axisB:new CANNON.Vec3(...axisB),angle,twistAngle:twist,maxForce:1e5,collideConnected:true});world.addConstraint(constraint);}
  for(const side of [-1,1]){
   const name=side<0?'Left':'Right';joint(name+' Arm',[side*.56,.36,0],[0,.36,0],[side*.15,-Math.sqrt(.9775),0],[0,-1,0],1.65,.9);
   joint(name+' Leg',[side*.195,-.385,0],[0,.36,0],[side*.16,-Math.sqrt(.9744),0],[0,-1,0],1.4,.55);
  }
  joint('Head',[0,.36,0],[0,-.265,0],[0,1,0],[0,1,0],.5,.4);
  for(const[name,loose]of Object.entries(bodies)){if(name==='Torso'||(!hit.severAll&&name!==hit.severPart))continue;const side=name.startsWith('Left')?-1:1;loose.velocity.x+=side*4;loose.velocity.y+=4;loose.velocity.z+=name==='Head'?-4:2;loose.angularVelocity.set(8,side*5,-6);}
  id=hit.id;accumulator=0;
 }
 return{update(hit,dt,now){
  if(!hit&&active)hit=lastHit;
  if(!hit||hit.id===completedId)return false;
  // Every viewer starts a new server hit from the same canonical state.
  if(active&&lastHit&&hit.id!==lastHit.id)reset();
  lastHit=hit;model.userData.perfectDashTrail=!!hit.perfectDash&&now<hit.until;model.userData.dashStrikeTrail=!!hit.dashStrike&&now<hit.until;
  // Recovery is authoritative: the server already includes landing and
  // the player-only grounded delay. Never add a viewer-local settle gate.
  if(!hit.dead&&!model.userData.deadState&&now>=hit.until)recoveryStart=hit.until;
  const recoverUntil=hit.recoverUntil||hit.until+320;
  if(!hit.dead&&!model.userData.deadState&&recoveryStart!==null){
   if(!active)return false;
   model.position.copy(sampleKnockback(hit,hit.until,root));model.rotation.y=hit.yaw;
   if(now>=recoverUntil){completedId=hit.id;reset();return false;}
   if(!recoveryPoses){recoveryPoses={};for(const[name,part]of Object.entries(parts))recoveryPoses[name]={position:part.position.clone(),quaternion:part.quaternion.clone()};world=null;bodies=null;}
   model.userData.ragdollActive=true;model.userData.recovering=true;
   recoveryProgress=Math.max(recoveryProgress,THREE.MathUtils.clamp((now-recoveryStart)/Math.max(1,recoverUntil-recoveryStart),0,1));
   const u=recoveryProgress,blend=u*u*u*(u*(u*6-15)+10);
   for(const[name,part]of Object.entries(parts)){const from=recoveryPoses[name];root.set(...canonical[name]);part.position.lerpVectors(from.position,root,blend);worldRotation.identity();part.quaternion.slerpQuaternions(from.quaternion,worldRotation,blend);}
   return true;
  }
  let justCreated=false;if(id!==hit.id||!world){initialize(hit,now);justCreated=true;}active=true;model.userData.ragdollActive=true;model.position.copy(sampleKnockback(hit,now,root));
  const sx=root.terrainSegmentX,sz=root.terrainSegmentZ;if(!stuckRoot&&lastTerrainSegment&&(hit.dead||model.userData.deadState)&&(sx!==lastTerrainSegment.x||sz!==lastTerrainSegment.z)){const xWall=sx!==lastTerrainSegment.x;wallPending={xWall,sign:(xWall?model.position.x:model.position.z)<0?-1:1};}if(lastTerrainSegment&&(sx!==lastTerrainSegment.x||sz!==lastTerrainSegment.z)&&now-lastWallEffect>180){lastWallEffect=now;const queue=model.userData.terrainImpacts||(model.userData.terrainImpacts=[]),xWall=sx!==lastTerrainSegment.x;queue.push({x:xWall?(model.position.x<0?-89.55:89.55):model.position.x,y:Math.max(.2,model.position.y+.8),z:xWall?model.position.z:(model.position.z<0?-89.55:89.55),speed:Math.hypot(hit.vx,hit.vz),distance:flightDistance,launchSpeed:Math.hypot(hit.vx,hit.vy,hit.vz),echo:contactCount++,rock:true});}lastTerrainSegment={x:sx,z:sz};
  if(previousRoot){flightDistance+=Math.hypot(model.position.x-previousRoot.x,model.position.z-previousRoot.z);previousRoot.copy(model.position);}model.rotation.y=hit.yaw;inverse.copy(model.quaternion).invert();
  // Absolute server age, never render delta: late packets and slow frames
  // must not leave the physics permanently behind other viewers.
  const targetSteps=Math.floor(Math.max(0,Math.min((now-hit.start)/1000,hit.dead?5:30))*240);
  while(simulatedSteps<targetSteps){physicsStep(hit);simulatedSteps++;if(settled&&settledAt===null)settledAt=hit.start+simulatedSteps*1000/240;}

  if(hit.wallStuck&&!stuckRoot&&(hit.dead||model.userData.deadState))wallPending={xWall:hit.wallStuck.xWall,sign:hit.wallStuck.sign};
  if(wallPending&&!stuckRoot){const torso=bodies.Torso,point=wallPending;stuckRoot=model.position.clone();if(point.xWall)stuckRoot.x=point.sign*89.28;else stuckRoot.z=point.sign*89.28;torso.type=CANNON.Body.STATIC;torso.mass=0;torso.updateMassProperties();torso.velocity.set(0,0,0);torso.angularVelocity.set(0,0,0);if(point.xWall)torso.position.x=point.sign*89.62;else torso.position.z=point.sign*89.62;torso.position.y=Math.max(.5,torso.position.y);torso.aabbNeedsUpdate=true;model.userData.wallStuck=true;wallPending=null;}
  if(stuckRoot)model.position.copy(stuckRoot);
  // Constrain only the shared horizontal center of mass to the replicated root.
  // Individual bodies retain all relative motion, collisions and angular momentum.
  // Otherwise free rigid-body drag and server analytic drag land in different places.
  if(!stuckRoot&&(!hit.dead||now<hit.start+5000)){let mass=0,cx=0,cz=0;for(const[name,body]of Object.entries(bodies)){if(name===hit.severPart||(hit.severAll&&name!=='Torso'))continue;mass+=body.mass;cx+=body.position.x*body.mass;cz+=body.position.z*body.mass;}const dx=model.position.x-cx/mass,dz=model.position.z-cz/mass;for(const[name,body]of Object.entries(bodies)){if(name===hit.severPart||(hit.severAll&&name!=='Torso'))continue;body.position.x+=dx;body.position.z+=dz;body.previousPosition.x+=dx;body.previousPosition.z+=dz;body.interpolatedPosition.x+=dx;body.interpolatedPosition.z+=dz;body.aabbNeedsUpdate=true;}}
  if(!stuckRoot&&hit.straightFlight&&now<hit.start+hit.straightFlight*1000){const dy=model.position.y+1.08-bodies.Torso.position.y;for(const body of Object.values(bodies)){body.position.y+=dy;body.previousPosition.y+=dy;body.interpolatedPosition.y+=dy;body.aabbNeedsUpdate=true;}}
  for(const[name,body]of Object.entries(bodies)){const part=parts[name];worldPosition.set(body.position.x,body.position.y,body.position.z).sub(model.position).applyQuaternion(inverse);worldRotation.set(body.quaternion.x,body.quaternion.y,body.quaternion.z,body.quaternion.w);part.position.copy(worldPosition);part.quaternion.copy(inverse).multiply(worldRotation);}
  return true;
 },reset,get physics(){return world;},get bodies(){return bodies;}};
}
