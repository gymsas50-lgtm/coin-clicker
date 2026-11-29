import * as THREE from 'three';
export function createWallStains(scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');let seed=74821;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 ctx.fillStyle='#580d21';ctx.beginPath();for(let i=0;i<=64;i++){const angle=i/64*Math.PI*2,r=62+random()*25,x=128+Math.cos(angle)*r,y=112+Math.sin(angle)*r*.86;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.fill();
 for(let i=0;i<46;i++){const a=random()*Math.PI*2,r=75+random()*42;ctx.beginPath();ctx.ellipse(128+Math.cos(a)*r,112+Math.sin(a)*r*.85,1+random()*5,1+random()*4,a,0,Math.PI*2);ctx.fill();}
 for(let i=0;i<7;i++){const x=83+random()*88,y=152+random()*13;ctx.lineWidth=2+random()*4;ctx.strokeStyle='#580d21';ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*4,y+12+random()*49);ctx.stroke();}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const geometry=new THREE.PlaneGeometry(2.3,2.3),seen=new Set(),stains=[];
 return{receive(data,now){const hit=data.ragdoll,p=hit?.wallStuck;if(data.npc||data.hp!==0||!p||seen.has(hit.id))return;seen.add(hit.id);const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}),mesh=new THREE.Mesh(geometry,material);mesh.position.set(p.x,Math.max(.8,p.y+1),p.z);if(p.xWall){mesh.position.x=p.sign*89.54;mesh.rotation.y=-p.sign*Math.PI/2;}else{mesh.position.z=p.sign*89.54;mesh.rotation.y=p.sign>0?Math.PI:0;}scene.add(mesh);stains.push({mesh,start:now});while(stains.length>64){const old=stains.shift();old.mesh.removeFromParent();old.mesh.material.dispose();}},update(now){for(let i=stains.length-1;i>=0;i--){const s=stains[i],age=now-s.start;s.mesh.material.opacity=.88*Math.min(1,Math.max(0,(60000-age)/10000));if(age>=60000){s.mesh.removeFromParent();s.mesh.material.dispose();stains.splice(i,1);}}}};
}
