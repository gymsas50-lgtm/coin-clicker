import * as THREE from 'three';
export const PUNCH_DURATION=.44;
const up=new THREE.Vector3(0,1,0),offset=new THREE.Vector3(),pivot=new THREE.Vector3();
const ease=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const mix=THREE.MathUtils.lerp;
const worldBatEuler=new THREE.Euler(),worldBatQuaternion=new THREE.Quaternion();
// Analytic, layered over the locomotion pose. No root/head position changes.
export function applyPunchPose(model,age,armIndex){
 const torso=model.getObjectByName('Torso'),head=model.getObjectByName('Head');
 const duration=model.userData.hasBat?.78:PUNCH_DURATION;const active=age>=0&&age<duration;age*=.64/duration;const weight=active?ease(age/.085)*(1-ease((age-.35)/.29)):0;
 model.userData.batSwing=false;
 if(model.userData.hasBat){
  const t=active?age/.64:0;
  // Pose-to-pose choreography: shoulder rest, load, snap, follow-through, rest.
  const frames=[
   [0,1.35,-.12,.55,0,1.48,.08,-.12],
   [.34,1.6,-.85,.85,-.42,1.35,-.85,-.25],
   [.49,1.1,.65,.35,.58,-.22,1.12,.18],
   [.67,.95,.95,.3,.68,-.5,1.6,.25],
   [1,1.35,-.12,.55,0,1.48,.08,-.12]
  ];
  let left=frames[0],right=frames[1];for(let i=1;i<frames.length;i++){right=frames[i];left=frames[i-1];if(t<=right[0])break;}
  const u=ease((t-left[0])/(right[0]-left[0])),v=i=>mix(left[i],right[i],u),twist=v(4);
  model.userData.batSwing=active&&t>.23&&t<.78;
  torso.rotation.set(.09*Math.sin(t*Math.PI)*(active?1:0),twist,-twist*.08);head.rotation.set(0,-twist*.45,0);
  for(const name of ['Left Arm','Right Arm']){const arm=model.getObjectByName(name),rightHand=name==='Right Arm',sign=rightHand?1:-1;
   if(rightHand)arm.rotation.set(v(1),v(2),v(3));
   else arm.rotation.set(.12+Math.abs(twist)*.45,-twist*.35,-.08-Math.abs(twist)*.28);
   pivot.set(sign*.54,.36,0).applyAxisAngle(up,twist*.45);pivot.y+=1.08;
   offset.set(0,-.36,0).applyQuaternion(arm.quaternion);arm.position.copy(pivot).add(offset);
  }
  const bat=model.getObjectByName('Aura Bat');
  if(bat){
   // Orient the bat in character space while keeping its grip in the hand.
   const arm=model.getObjectByName('Right Arm');
   worldBatEuler.set(v(5),v(6),v(7),'YXZ');worldBatQuaternion.setFromEuler(worldBatEuler);
   bat.quaternion.copy(arm.quaternion).invert().multiply(worldBatQuaternion);
   offset.set(0,-.6,0).applyQuaternion(bat.quaternion);
   bat.position.set(0,-.36,0).sub(offset);
  }
  for(const name of ['Left Leg','Right Leg']){const leg=model.getObjectByName(name),sign=name==='Right Leg'?1:-1;leg.rotation.y=-twist*.16;leg.rotation.z=sign*Math.abs(twist)*.035;}
  return;
 }
 if(armIndex===2){
  const wind=ease(age/.2),strike=ease((age-.2)/.085);
  torso.rotation.set(-.18*weight,-.25*weight,.07*weight);head.rotation.set(.08*weight,.12*weight,0);
  for(const name of ['Left Arm','Right Arm']){const limb=model.getObjectByName(name),side=name==='Left Arm'?-1:1;limb.rotation.set(-.5*weight,0,side*.55*weight);pivot.set(side*.54,1.44,0);offset.set(0,-.36,0).applyQuaternion(limb.quaternion);limb.position.copy(pivot).add(offset);}
  for(const name of ['Left Leg','Right Leg']){const leg=model.getObjectByName(name),right=name==='Right Leg';leg.rotation.set(weight*(right?mix(-.65*wind,1.65,strike):-.35),0,(right?.08:-.12)*weight);pivot.set(right?.18:-.18,.72,0);offset.set(0,-.36,0).applyQuaternion(leg.quaternion);leg.position.copy(pivot).add(offset);}
  return;
 }
 const side=armIndex===1?1:-1,wind=ease(age/.2),strike=ease((age-.2)/.085);
 const twist=weight*side*mix(-.32*wind,.27,strike);
 torso.rotation.set(weight*mix(-.025,.055,strike),twist,weight*side*mix(-.035,.025,strike));
 head.rotation.y=-twist*.4;
 for(let i=0;i<2;i++){
  const arm=model.getObjectByName(i===0?'Left Arm':'Right Arm'),sign=i===0?-1:1,base=arm.rotation.x;
  if(i===armIndex){const raised=mix(-.64*wind,1.6,strike);arm.rotation.set(mix(base,raised,weight),twist+side*weight*mix(-.38*wind,.16,strike),side*weight*mix(-.28*wind,-.06,strike));}
  else arm.rotation.set(mix(base,.9,weight*.8),twist-side*weight*.14,-side*weight*.12);
  pivot.set(sign*.54,.36,0).applyAxisAngle(up,twist);pivot.y+=1.08;
  offset.set(0,-.36,0).applyQuaternion(arm.quaternion);arm.position.copy(pivot).add(offset);
 }
 for(const name of ['Left Leg','Right Leg']){const leg=model.getObjectByName(name);const sign=name==='Left Leg'?-1:1;leg.rotation.y=-twist*.22;leg.rotation.z=weight*sign*.025;}
}
