import * as THREE from './vendor/three.module.js'
import {createBatteryNeonMaterial} from './battery-neon.js'
// One model for both world pickups and the player's hand.
export function createBatteryModelFactory(){
 const bodyGeo=new THREE.CylinderGeometry(.085,.085,.29,24),capGeo=new THREE.CylinderGeometry(.038,.038,.025,20),collarGeo=new THREE.CylinderGeometry(.086,.086,.07,24),stripeGeo=new THREE.CylinderGeometry(.087,.087,.15,32)
 const bodyMat=new THREE.MeshStandardMaterial({color:0xb4b8b9,metalness:.65,roughness:.35}),capMat=new THREE.MeshStandardMaterial({color:0xe4e6e3,metalness:.7,roughness:.3}),collarMat=new THREE.MeshStandardMaterial({color:0x202326,roughness:.5}),neonMat=createBatteryNeonMaterial()
 const emptyStripeMat=neonMat.clone();emptyStripeMat.emissive.setHex(0x000000);emptyStripeMat.emissiveIntensity=0;emptyStripeMat.color.setHex(0x777777)
 return {create(used=false){
  const group=new THREE.Group(),mesh=new THREE.Mesh(bodyGeo,bodyMat),tip=new THREE.Mesh(capGeo,capMat),collar=new THREE.Mesh(collarGeo,collarMat),stripe=new THREE.Mesh(stripeGeo,neonMat)
  collar.position.y=.105;tip.position.y=.157;stripe.position.y=-.005
  group.add(mesh,collar,tip,stripe);stripe.material=used?emptyStripeMat:neonMat
  return {group,mesh,tip,stripe,setUsed(value){stripe.material=value?emptyStripeMat:neonMat}}
 },dispose(){for(const g of [bodyGeo,capGeo,collarGeo,stripeGeo])g.dispose();neonMat.map?.dispose();for(const m of [bodyMat,capMat,collarMat,neonMat,emptyStripeMat])m.dispose()}}
}
