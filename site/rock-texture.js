import * as THREE from './vendor/three.module.js'
export function createRockTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(512,512)
 const hash=(x,y)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^92317;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
 function noise(x,y,period){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const h=(a,b)=>hash((a%period+period)%period,(b%period+period)%period);return (h(ix,iy)*(1-fx)+h(ix+1,iy)*fx)*(1-fy)+(h(ix,iy+1)*(1-fx)+h(ix+1,iy+1)*fx)*fy}
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const u=x/512,v=y/512,broad=noise(u*8,v*8,8),fine=noise(u*64,v*64,64),grain=hash(x,y)
  const vein=Math.abs(Math.sin(u*Math.PI*12+v*Math.PI*8+Math.sin(v*Math.PI*4)*1.8+Math.sin(u*Math.PI*6)*.8))
  const crack=1-THREE.MathUtils.smoothstep(.012,.055,vein)
  const fleck=grain>.985?18:0,c=151+broad*45+(fine-.5)*28+(grain-.5)*19-crack*29+fleck,i=(y*512+x)*4
  image.data[i]=c*.965;image.data[i+1]=c*.985;image.data[i+2]=c;image.data[i+3]=255
 }
 ctx.putImageData(image,0,0)
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(2,2);map.anisotropy=8
 const bump=map.clone();bump.colorSpace=THREE.NoColorSpace;bump.needsUpdate=true
 return {map,bump,dispose(){map.dispose();bump.dispose()}}
}
