import * as THREE from './vendor/three.module.js'
// Shared casing artwork for the world pickup and the held battery.
export function createBatteryNeonMaterial(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d');ctx.fillStyle='#70ffcf';ctx.fillRect(0,0,512,128)
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(i*128+64,64)
  ctx.fillStyle='#102c28';ctx.beginPath();ctx.moveTo(4,-46);ctx.lineTo(-26,7);ctx.lineTo(-3,7);ctx.lineTo(-12,46);ctx.lineTo(29,-11);ctx.lineTo(7,-11);ctx.lineTo(17,-46);ctx.closePath();ctx.fill();ctx.restore()
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4
 return new THREE.MeshStandardMaterial({map,color:0xffffff,emissive:0xffffff,emissiveMap:map,emissiveIntensity:1.8,roughness:.35})
}
