import * as THREE from 'three';
export const PUNCH_DURATION=.44;
const up=new THREE.Vector3(0,1,0),offset=new THREE.Vector3(),pivot=new THREE.Vector3();
const ease=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const mix=THREE.MathUtils.lerp;
// Analytic, layered over the locomotion pose. No root/head position changes.
export function applyPunchPose(model,age,armIndex){
 const torso=model.getObjectByName('Torso'),head=model.getObjectByName('Head');
 const active=age>=0&&age<PUNCH_DURATION;age*=.64/PUNCH_DURATION;const weight=active?ease(age/.085)*(1-ease((age-.35)/.29)):0;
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
