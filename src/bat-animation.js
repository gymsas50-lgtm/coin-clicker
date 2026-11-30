import * as THREE from 'three';
export const BAT_DURATION=.9;
const frames=[
 [0,.12,0,.16,0,0,-2.1],
 [.14,1.05,-.35,.35,-.7,-.16,-1.85],
 [.27,1.57,-1.0,.22,-1.57,-.4,-1.25],
 [.35,1.5,.7,.18,-1.57,.45,-2.15],
 [.46,1.55,1.65,.3,-1.05,.75,-2.15],
 [1,.12,0,.16,0,0,-2.1]
];
export function applyBatPose(model,seconds){const active=seconds>=0&&seconds<BAT_DURATION,t=active?seconds/BAT_DURATION:0;const arm=model.getObjectByName('Right Arm'),head=model.getObjectByName('Head'),bat=model.getObjectByName('Aura Bat');if(!bat)return;let a=frames[0],b=frames[1];for(let i=1;i<frames.length;i++){a=frames[i-1];b=frames[i];if(t<=b[0])break;}let u=THREE.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1);const raw=u;u=u*u*u*(u*(u*6-15)+10);
 const v=i=>{{const idx=frames.indexOf(a),prev=frames[Math.max(0,idx-1)],next=frames[Math.min(frames.length-1,idx+2)],span=b[0]-a[0];const slope=(p,q)=>(q[i]-p[i])/(q[0]-p[0]||1);const tangent=(l,r)=>l*r<=0?0:2*l*r/(l+r);const m0=idx===0?0:tangent(slope(prev,a),slope(a,b)),m1=idx+1===frames.length-1?0:tangent(slope(a,b),slope(b,next)),t=raw;return(2*t*t*t-3*t*t+1)*a[i]+(t*t*t-2*t*t+t)*span*m0+(-2*t*t*t+3*t*t)*b[i]+(t*t*t-t*t)*span*m1;}return THREE.MathUtils.lerp(a[i],b[i],u);},twist=v(5)*.35;
 const gaitWeight=active?1-THREE.MathUtils.smoothstep(t,0,.14)*(1-THREE.MathUtils.smoothstep(t,.65,1)):1;const rightSway=(arm.userData.baseAngle||0)*.65*gaitWeight;
 const torso=model.getObjectByName('Torso');torso.rotation.set(.018*Math.sin(t*Math.PI),twist,-twist*.03);head.rotation.y=-twist*.35;
 arm.quaternion.setFromEuler(new THREE.Euler(v(1)+rightSway,v(2),v(3),'YXZ'));arm.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),v(4)));const shoulder=new THREE.Vector3(.54,.36,0).applyAxisAngle(new THREE.Vector3(0,1,0),twist*.35);shoulder.y+=1.08;arm.position.copy(shoulder).add(new THREE.Vector3(0,-.36,0).applyQuaternion(arm.quaternion));
 // Rigid grip: no counter-rotation can cancel the arm's leftward sweep.
 bat.rotation.set(-2.1,0,0);bat.position.set(0,-.36,0).sub(new THREE.Vector3(0,-.6,0).applyQuaternion(bat.quaternion));
 const left=model.getObjectByName('Left Arm');left.rotation.set((left.userData.baseAngle||0)*gaitWeight-.35*Math.abs(twist),-twist*.3,-.12-Math.abs(twist)*.7);left.position.set(-.54,1.44,0).add(new THREE.Vector3(0,-.36,0).applyQuaternion(left.quaternion));
 model.getObjectByName('Right Leg').rotation.y=-twist*.13;model.getObjectByName('Left Leg').rotation.y=-twist*.13;
 model.userData.batSwing=active&&t>.25&&t<.49;
}
