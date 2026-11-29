import * as THREE from 'three';
export function addGroundBats(scene){
 const bats=[];
 const wood=new THREE.MeshStandardMaterial({color:0x92562e,roughness:.82}),grip=new THREE.MeshStandardMaterial({color:0x29262a,roughness:.95}),end=new THREE.MeshStandardMaterial({color:0xc58a4e,roughness:.8});
 const barrel=new THREE.CylinderGeometry(.105,.055,.84,12),handle=new THREE.CylinderGeometry(.045,.04,.42,10),cap=new THREE.CylinderGeometry(.066,.066,.045,12),tip=new THREE.SphereGeometry(.105,12,8);
 let seed=82731;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<22;i++){const bat=new THREE.Group();bat.name='Wooden bat on ground';bat.userData.batId=i;const body=new THREE.Mesh(barrel,wood);body.position.y=.24;bat.add(body);const h=new THREE.Mesh(handle,grip);h.position.y=-.39;bat.add(h);const knob=new THREE.Mesh(cap,end);knob.position.y=-.62;bat.add(knob);const top=new THREE.Mesh(tip,wood);top.scale.y=.35;top.position.y=.66;bat.add(top);for(const mesh of bat.children){mesh.castShadow=true;mesh.receiveShadow=true;}bat.rotation.set(Math.PI/2,0,random()*Math.PI*2);bat.position.set((random()-.5)*140,.12,(random()-.5)*140);scene.add(bat);bats.push(bat);}
 return bats;
}
