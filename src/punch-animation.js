import * as THREE from 'three';
export const PUNCH_DURATION=.44;
const up=new THREE.Vector3(0,1,0),offset=new THREE.Vector3(),pivot=new THREE.Vector3();
const ease=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const mix=THREE.MathUtils.lerp;
// Analytic, layered over the locomotion pose. No root/head position changes.
export function applyPunchPose(model,age,armIndex){
 const torso=model.getObjectByName('Torso'),head=model.getObjectByName('Head');
 const active=age>=0&&age<PUNCH_DURATION;age*=.64/PUNCH_DURATION;const weight=active?ease(age/.085)*(1-ease((age-.35)/.29)):0;
 model.userData.batSwing=false;
 if(model.userData.hasBat){
  model.userData.batSwing=active&&age>.07&&age<.5;
  // Right-handed horizontal bat swing, never the alternating fist jab.
  const wind=ease(age/.19),swing=ease((age-.19)/.105),twist=weight*mix(-.52*wind,.7,swing);
  torso.rotation.set(.035*weight,twist,-.045*weight);head.rotation.set(0,-twist*.35,0);
  for(const name of ['Left Arm','Right Arm']){const arm=model.getObjectByName(name),right=name==='Right Arm',sign=right?1:-1;
   if(right)arm.rotation.set(1.8+weight*mix(.35*wind,-1.05,swing),twist+weight*mix(-.7*wind,1.1,swing),-.18+weight*mix(-.3*wind,.45,swing));
   else arm.rotation.set(.25+weight*.3,twist*.35,-.12-weight*.2);
   pivot.set(sign*.54,.36,0).applyAxisAngle(up,twist);pivot.y+=1.08;offset.set(0,-.36,0).applyQuaternion(arm.quaternion);arm.position.copy(pivot).add(offset);
  }
  for(const name of ['Left Leg','Right Leg']){const leg=model.getObjectByName(name);leg.rotation.y=-twist*.2;leg.rotation.z=0;}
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
