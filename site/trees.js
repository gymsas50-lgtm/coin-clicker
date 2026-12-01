import * as THREE from './vendor/three.module.js'
export function treeLayout(cx,cz){
 let seed=(Math.imul(cx,73856093)^Math.imul(cz,19349663)^0x51ba94d7)>>>0
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const count=4+Math.floor(random()*3),trees=[]
 for(let i=0;i<count;i++){
  let x,z
  for(let attempt=0;attempt<80;attempt++){
   x=cx*16+2.4+random()*11.2;z=cz*16+2.4+random()*11.2
   if(Math.hypot(x,z-3)<2.2)continue
   if(trees.every(t=>Math.hypot(x-t.x,z-t.z)>3.2))break
  }
  const scale=.60+random()*1.10
  trees.push({x,z,scale,height:(3+random()*.8)*scale,radius:(.20+random()*.07)*scale,crown:(1.3+random()*.25)*scale,tint:random()})
 }
 return trees
}
export function createTreeFactory(){
 const trunkGeometry=new THREE.CylinderGeometry(.75,1,1,9),crownGeometry=new THREE.IcosahedronGeometry(1,2)
 const trunkMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),crownMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95})
 const dummy=new THREE.Object3D(),color=new THREE.Color()
 return {create(cx,cz){
  const layout=treeLayout(cx,cz),group=new THREE.Group(),colliders=[]
  const trunks=new THREE.InstancedMesh(trunkGeometry,trunkMaterial,layout.length)
  const crowns=new THREE.InstancedMesh(crownGeometry,crownMaterial,layout.length*3)
  for(const m of [trunks,crowns]){m.castShadow=true;m.receiveShadow=true;group.add(m)}
  layout.forEach((t,i)=>{
   dummy.position.set(t.x,t.height/2,t.z);dummy.rotation.set(0,t.tint*6.28,0);dummy.scale.set(t.radius,t.height,t.radius);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);trunks.setColorAt(i,color.setHSL(.075,.27,.23+t.tint*.06))
   for(let j=0;j<3;j++){
    dummy.position.set(t.x+(j===1?-.55:j===2?.55:0)*t.scale,t.height+(.65+(j===0?.65:0))*t.scale,t.z+(j===2?.38:-.15)*t.scale)
    dummy.rotation.set(t.tint,j*1.9,t.tint*.3);dummy.scale.set(t.crown*(j===0?1:.85),t.crown*(j===0?1.1:.83),t.crown*.9);dummy.updateMatrix();crowns.setMatrixAt(i*3+j,dummy.matrix);crowns.setColorAt(i*3+j,color.setHSL(.26+t.tint*.035,.38,.22+j*.025+t.tint*.025))
   }
   colliders.push({minX:t.x-t.radius,maxX:t.x+t.radius,minY:0,maxY:t.height,minZ:t.z-t.radius,maxZ:t.z+t.radius})
  })
  group.updateMatrixWorld(true)
  return {group,colliders,meshes:[trunks,crowns]}
 },dispose(){trunkGeometry.dispose();crownGeometry.dispose();trunkMaterial.dispose();crownMaterial.dispose()}}
}
