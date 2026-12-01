import * as THREE from './vendor/three.module.js'
export function createGrassTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(512,512)
 let seed=64821
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const i=(y*512+x)*4,n=random()*28-14
  const patch=8*Math.sin(x/512*Math.PI*4)*Math.cos(y/512*Math.PI*6)
  image.data[i]=59+n+patch;image.data[i+1]=91+n+patch;image.data[i+2]=35+n*.6;image.data[i+3]=255
 }
 ctx.putImageData(image,0,0)
 for(let i=0;i<18000;i++){
  const x=random()*512,y=random()*512,len=2+random()*7,dx=(random()-.5)*4
  ctx.strokeStyle=random()<.25?'rgba(151,150,68,.40)':'rgba(108,141,61,.52)';ctx.lineWidth=.6+random()*.7
  // Wrap edge-crossing blades to keep the tile seamless.
  for(const ox of [-512,0,512])for(const oy of [-512,0,512]){
   if(x+ox<-8||x+ox>520||y+oy<-8||y+oy>520)continue
   ctx.beginPath();ctx.moveTo(x+ox,y+oy);ctx.lineTo(x+ox+dx,y+oy-len);ctx.stroke()
  }
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(4,4);texture.anisotropy=8
 return texture
}
