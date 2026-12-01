import * as THREE from './vendor/three.module.js'
import {createBatteryNeonMaterial} from './battery-neon.js'
// One model for both world pickups and the player's hand.
export function createBatteryModelFactory(){
 const bodyGeo=new THREE.CylinderGeometry(.085,.085,.29,24),capGeo=new THREE.CylinderGeometry(.038,.038,.025,20),collarGeo=new THREE.CylinderGeometry(.086,.086,.07,24),stripeGeo=new THREE.CylinderGeometry(.087,.087,.15,32)
 const plusGeo=new THREE.BoxGeometry(.045,.01,.003),crossGeo=new THREE.BoxGeometry(.01,.045,.003)
 const bodyMat=new THREE.MeshStandardMaterial({color:0xb4b8b9,metalness:.65,roughness:.35}),capMat=new THREE.MeshStandardMaterial({color:0xe4e6e3,metalness:.7,roughness:.3}),collarMat=new THREE.MeshStandardMaterial({color:0x202326,roughness:.5}),markMat=new THREE.MeshBasicMaterial({color:0xe8eee6}),neonMat=createBatteryNeonMaterial()
 return {create(used=false){
  const group=new THREE.Group(),mesh=new THREE.Mesh(bodyGeo,bodyMat),tip=new THREE.Mesh(capGeo,capMat),collar=new THREE.Mesh(collarGeo,collarMat),stripe=new THREE.Mesh(stripeGeo,neonMat)
  collar.position.y=.105;tip.position.y=.157;stripe.position.y=-.005
  const plus=new THREE.Mesh(plusGeo,markMat),cross=new THREE.Mesh(crossGeo,markMat);plus.position.set(0,.025,.086);cross.position.copy(plus.position)
  group.add(mesh,collar,tip,plus,cross,stripe);stripe.visible=!used
  return {group,mesh,tip,stripe,setUsed(value){stripe.visible=!value}}
 },dispose(){for(const g of [bodyGeo,capGeo,collarGeo,stripeGeo,plusGeo,crossGeo])g.dispose();neonMat.map?.dispose();for(const m of [bodyMat,capMat,collarMat,markMat,neonMat])m.dispose()}}
}
