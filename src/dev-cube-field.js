import * as THREE from 'three';
// Every visible edge, face fleck, discharge and spark is sampled into the existing Points buffer.
export function createDevCubeField(){
 const outerRotation=new THREE.Quaternion(),euler=new THREE.Euler(),nodes=Array.from({length:12},()=>new THREE.Vector3()),rotations=Array.from({length:12},()=>new THREE.Quaternion()),point=new THREE.Vector3();const result={alpha:0,size:0,shade:0};let time=0,epoch=0,pulse=0;
 const triangle=n=>1-4*Math.abs((n%1+1)%1-.5);
 function edge(u,id,half,out){const axis=Math.floor(id/4),signs=id%4,a=signs%2?half:-half,b=signs<2?-half:half;out.set(a,b,0);if(axis===0)out.set((u*2-1)*half,a,b);else if(axis===1)out.set(a,(u*2-1)*half,b);else out.set(a,b,(u*2-1)*half);return out;}
 return{get pulse(){return pulse;},update(t){time=t;epoch=Math.floor(t/2.4);const age=t%2.4;pulse=age<.65?Math.sin(age/.65*Math.PI):0;euler.set(Math.sin(t*.19)*.23,t*.29,Math.sin(t*.23)*.2);outerRotation.setFromEuler(euler);for(let j=0;j<12;j++){const direction=j*Math.PI*2/12+Math.sin(t*.22+j)*.16,radius=2.05+.4*(.5+.5*Math.sin(t*.31+j*1.7));nodes[j].set(Math.cos(direction)*radius,triangle(t*(.039+j*.002)+j*.237)*.72,Math.sin(direction)*radius);euler.set(t*(.22+j*.025)+j,t*(j%2?-.35:.31),j*.4+t*.12);rotations[j].setFromEuler(euler);}},
 sample(i,s,out){const motif=i%12,id=Math.floor(i/12),node=id%12;let alpha=.85,size=.85,shade=0;
  if(motif<8){edge(s.u,Math.floor(id/12)%12,.18+(node%4)*.022,out);out.applyQuaternion(rotations[node]).add(nodes[node]);shade=.08+.6*(.5+.5*Math.sin(time*.8+node+s.u*3));alpha=.85;size=.9+pulse*.4;}
  else if(motif<11){const from=(node+epoch)%12,to=(from+1+Math.floor(id/12)%10)%12,a=nodes[from],b=nodes[to],segment=Math.min(8,Math.floor(s.u*9)),f=s.u*9-segment,j0=Math.sin(segment*17.7+id*.3+epoch*7),j1=Math.sin((segment+1)*17.7+id*.3+epoch*7),j=(j0+(j1-j0)*f)*Math.sin(s.u*Math.PI)*.13;out.copy(a).lerp(b,s.u);out.x+=j;out.y+=j*Math.sin(id*1.3);out.z+=j*Math.cos(id*.9);shade=0;alpha=pulse*.95;size=.75+pulse*.85;}
  else{const age=time%2.4;out.copy(nodes[node]);if(age<.8){const distance=age*(.3+s.w*.9),angle=s.phase;out.x+=Math.cos(angle)*distance;out.y+=(s.v-.5)*distance*2;out.z+=Math.sin(angle)*distance;alpha=Math.sin(age/.8*Math.PI)*.9;}else alpha=0;shade=.05;size=.7;}
  point.copy(out);out.copy(point);out.y+=1.38;
  result.alpha=alpha;result.size=size;result.shade=shade;return result;
 }};
}
