import * as THREE from './vendor/three.module.js'
export function createLeafTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d'),base=ctx.createImageData(512,512)
 // Continuous dense alpha everywhere: translucent patches, never cut-out holes.
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const i=(y*512+x)*4,patch=.5+.5*Math.sin(x/512*Math.PI*6)*Math.cos(y/512*Math.PI*4)
  base.data[i]=133;base.data[i+1]=147;base.data[i+2]=121;base.data[i+3]=Math.round(205+33*patch)
 }
 ctx.putImageData(base,0,0)
 let seed=195723
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // Wrapped leaf shapes create a seamless tile, including edge-crossing veins.
 for(let i=0;i<1250;i++){
  const x=random()*512,y=random()*512,angle=random()*Math.PI*2,length=5+random()*9,width=length*(.40+random()*.15),tone=140+Math.floor(random()*70),opacity=random()<.55?1:.65+random()*.2
  for(const ox of [-512,0,512])for(const oy of [-512,0,512]){
   if(x+ox<-20||x+ox>532||y+oy<-20||y+oy>532)continue
   ctx.save();ctx.globalAlpha=opacity;ctx.translate(x+ox,y+oy);ctx.rotate(angle)
   ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0
   ctx.beginPath();ctx.moveTo(-length,0);ctx.quadraticCurveTo(0,-width*1.5,length,0);ctx.quadraticCurveTo(0,width*1.5,-length,0)
   ctx.fillStyle=`rgb(${tone},${Math.min(245,tone+18)},${tone-22})`;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0
   ctx.strokeStyle=`rgba(231,244,209,${.28+random()*.2})`;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(-length*.8,0);ctx.lineTo(length*.88,0)
   for(const t of [-.4,0,.4]){ctx.moveTo(t*length,0);ctx.lineTo((t-.2)*length,width*.55);ctx.moveTo(t*length,0);ctx.lineTo((t-.2)*length,-width*.55)}ctx.stroke();ctx.restore()
  }
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(3,2);texture.anisotropy=8
 // A separate linear-space copy supplies height detail, not emissive brightness.
 const bump=texture.clone();bump.colorSpace=THREE.NoColorSpace;bump.needsUpdate=true
 return {map:texture,bump,dispose(){texture.dispose();bump.dispose()}}
}
