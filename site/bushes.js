import {isMeadowChunk} from './terrain.js'
import {WORLD_SEED} from './world-seed.js'
import * as THREE from './vendor/three.module.js'
import {createLeafTexture} from './leaves.js'
import {treeLayout} from './trees.js'
export function bushLayout(cx,cz){
 if(isMeadowChunk(cx,cz))return []
 let seed=(Math.imul(cx,92737111)^Math.imul(cz,689287499)^0xa17c9f3^WORLD_SEED)>>>0
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const count=3+Math.floor(random()*3),result=[],trees=treeLayout(cx,cz)
 for(let i=0;i<count;i++){
  let x,z
  for(let k=0;k<100;k++){
   x=cx*16+.9+random()*14.2;z=cz*16+.9+random()*14.2
   if(Math.hypot(x,z-3)<2.2)continue
   if(trees.every(t=>Math.hypot(x-t.x,z-t.z)>t.radius+1)&&result.every(b=>Math.hypot(x-b.x,z-b.z)>1.8))break
  }
  result.push({x,z,size:.65+random()*.45,tint:random(),angle:random()*Math.PI*2})
 }
 return result
}
export function createBushFactory(){
 const leaves=createLeafTexture(),geometry=new THREE.IcosahedronGeometry(1,2)
 const material=new THREE.MeshStandardMaterial({map:leaves.map,bumpMap:leaves.bump,bumpScale:.035,roughness:1})
 const dummy=new THREE.Object3D(),color=new THREE.Color()
 return {create(cx,cz,height){
  const layout=bushLayout(cx,cz),mesh=new THREE.InstancedMesh(geometry,material,layout.length*5)
  layout.forEach((b,i)=>{for(let j=0;j<5;j++){
   const a=b.angle+j*2.399,spread=j===0?0:b.size*.45
   dummy.position.set(b.x+Math.cos(a)*spread,height+b.size*(j===0?.48:.32),b.z+Math.sin(a)*spread)
   dummy.rotation.set(.1*j,a,.1);dummy.scale.set(b.size*(j===0?.70:.55),b.size*(j===0?.65:.46),b.size*.57);dummy.updateMatrix();mesh.setMatrixAt(i*5+j,dummy.matrix)
   mesh.setColorAt(i*5+j,color.setHSL(.25+b.tint*.035,.43,.26+(j%2)*.025))
  }})
  mesh.castShadow=true;mesh.receiveShadow=true;return mesh
 },dispose(){leaves.dispose();geometry.dispose();material.dispose()}}
}
