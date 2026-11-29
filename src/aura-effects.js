import * as THREE from 'three';
export function createAuraEffects(player){
 const group=new THREE.Group();group.name='Equipped particle aura';player.add(group);let points=null,seeds=[],theme=-1,time=0,rarity=0,label=null;
 const highlightMaterial=new THREE.MeshBasicMaterial({color:0xff912e,side:THREE.BackSide,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
 const tintMaterial=new THREE.MeshBasicMaterial({color:0xffa13b,transparent:true,opacity:.09,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 const highlights=[];
 for(const part of player.children.filter(p=>p.isMesh)){
  const outline=new THREE.Mesh(part.geometry,highlightMaterial);outline.name='In-Dev highlight outline';outline.scale.setScalar(1.035);outline.visible=false;outline.raycast=()=>{};part.add(outline);
  const fill=new THREE.Mesh(part.geometry,tintMaterial);fill.name='In-Dev highlight tint';fill.scale.setScalar(1.003);fill.visible=false;fill.raycast=()=>{};part.add(fill);highlights.push(outline,fill);
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(255,255,255,1)');gradient.addColorStop(.12,'rgba(255,255,255,.95)');gradient.addColorStop(.35,'rgba(255,255,255,.32)');gradient.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const map=new THREE.CanvasTexture(canvas);
 const themes=['Stardust','Forest fireflies','Emerald fountain','Frost constellation','Lightning storm','Drifting nebula','Ocean currents','Arcane constellation','Amethyst vortex','Rose seraph','Ember flames','Solar radiance','Crimson eclipse','Amber holographic flux','Lucky clover'];
 function equip(aura,index){highlights.forEach(o=>o.visible=!!aura&&index===13);if(label){group.remove(label);label.material.map.dispose();label.material.dispose();label=null;}if(points){points.geometry.dispose();points.material.dispose();group.remove(points);points=null;}theme=aura?index:-1;group.visible=!!aura;group.userData.aura=aura?.name||null;group.userData.theme=themes[index]||null;time=0;if(!aura)return;rarity=Math.log(aura.denominator/2)/Math.log(32);
  const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=192;const labelContext=labelCanvas.getContext('2d');labelContext.textAlign='center';labelContext.textBaseline='middle';labelContext.lineJoin='round';labelContext.strokeStyle='rgba(10,12,20,.85)';labelContext.lineWidth=6;labelContext.font='bold 64px Arial';labelContext.strokeText(aura.name,256,67);labelContext.fillStyle=aura.color;labelContext.fillText(aura.name,256,67);labelContext.font='38px Arial';labelContext.lineWidth=4;labelContext.strokeText('1 in '+aura.denominator,256,132);labelContext.fillStyle='#f1f1f1';labelContext.fillText('1 in '+aura.denominator,256,132);
  const labelMap=new THREE.CanvasTexture(labelCanvas);labelMap.colorSpace=THREE.SRGBColorSpace;label=new THREE.Sprite(new THREE.SpriteMaterial({map:labelMap,depthWrite:false,toneMapped:false}));label.name='Equipped aura name and rarity';label.scale.set(1.6,.6,1);label.position.y=2.85;group.add(label);
  const counts=[130,190,260,240,340,240,380,420,420,850,480,600,700,650,650],outerCount=Math.round(counts[index]*9*(.25+rarity*1.05)),count=outerCount+Math.round((100+rarity*380)*3);seeds=Array.from({length:count},(_,i)=>({u:Math.random(),v:Math.random(),w:Math.random(),phase:Math.random()*Math.PI*2,id:i}));
  const bodyParts=[{p:[0,1.08,0],s:[.72,.72,.36]},{p:[0,1.705,0],s:[.55,.53,.51]},{p:[-.54,1.08,0],s:[.36,.72,.36]},{p:[.54,1.08,0],s:[.36,.72,.36]},{p:[-.18,.36,0],s:[.36,.72,.36]},{p:[.18,.36,0],s:[.36,.72,.36]}];
  seeds.forEach((seed,i)=>{seed.body=i>=outerCount;if(!seed.body)return;const part=bodyParts[(i-outerCount)%bodyParts.length],axis=Math.floor(Math.random()*3),sign=Math.random()<.5?-1:1;seed.origin=part.p.map((p,j)=>p+(j===axis?sign*.501:Math.random()-.5)*part.s[j]);seed.direction=[0,0,0];seed.direction[axis]=sign;seed.life=.8+Math.random()*1.5;});
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3));
  const palettes=[['#c4dfff','#ffffff','#ffeec9'],['#53b67b','#acff93','#ffe7a4'],['#1fa879','#56ffad','#d2ff72'],['#6ca8ff','#b7edff','#ece0ff'],['#427aff','#8edcff','#e8d4ff'],['#74ccd9','#b9b2fa','#e8faff'],['#1e9fc2','#53e8d1','#b7f9ff'],['#8464ed','#c7a1ff','#8cbcff'],['#8254d0','#d797ff','#f5c8ee'],['#e65ca9','#ffb8dc','#fff0e9'],['#ff5229','#ffab35','#ffe8a1'],['#f0a62e','#ffe077','#fff5d2'],['#da285b','#ff719c','#b97afa'],['#f46a18','#ff9d28','#ffe098'],['#38d66b','#a1ff77','#ffe18b']];
  const palette=palettes[index].map(c=>new THREE.Color(c)),colors=new Float32Array(count*3),sizes=new Float32Array(count),tint=new THREE.Color();
  seeds.forEach((s,i)=>{const colorIndex=i%palette.length;tint.copy(palette[colorIndex]).lerp(palette[(colorIndex+1)%palette.length],s.w*.65);colors.set([tint.r,tint.g,tint.b],i*3);sizes[i]=(.35+Math.pow(Math.random(),2)*1.7)*(.65+rarity*.55);});
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.setAttribute('particleSize',new THREE.BufferAttribute(sizes,1));geometry.setAttribute('particleAlpha',new THREE.BufferAttribute(new Float32Array(count).fill(1),1));seeds.forEach((s,i)=>s.baseSize=sizes[i]);
  const material=new THREE.PointsMaterial({map,vertexColors:true,size:index===5?.21:index===10?.105:index===9?.058:.065,transparent:true,opacity:index===5?.2:.55+rarity*.35,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
  material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float particleSize; attribute float particleAlpha; varying float vParticleAlpha;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('void main() {','void main() { vParticleAlpha = particleAlpha;').replace('gl_PointSize = size;','gl_PointSize = size * particleSize;');
   shader.fragmentShader='varying float vParticleAlpha;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a *= vParticleAlpha;');
  };
  material.customProgramCacheKey=()=> 'lifetime-aura-particles-v2';
  points=new THREE.Points(geometry,material);points.name=themes[index]+' particles';points.frustumCulled=false;group.add(points);update(0);
 }
 function update(dt){if(!points)return;time+=dt;if(theme===13){highlightMaterial.opacity=.7+Math.sin(time*2)*.12;tintMaterial.opacity=.08+Math.sin(time*2)*.02;}const t=time,p=points.geometry.attributes.position,alpha=points.geometry.attributes.particleAlpha,size=points.geometry.attributes.particleSize;
  for(let i=0;i<seeds.length;i++){const s=seeds[i],a=s.phase,h=(s.u+t*(.1+s.w*.08))%1;let x=0,y=0,z=0,r=0,q=0;
   switch(theme){
    case 0:r=.46+s.w*.3;q=a+t*.12;x=Math.cos(q)*r;z=Math.sin(q)*r;y=h*2.15;break;
    case 1:q=a+t*.18;r=.6+s.w*.4;x=Math.cos(q)*r+Math.sin(t*1.4+a)*.08;z=Math.sin(q)*r;y=.2+s.u*1.85+Math.sin(t*1.6+a)*.16;break;
    case 2:q=a+t*.15;r=.3+Math.sin(h*Math.PI)*.65;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.05+Math.sin(h*Math.PI/2)*1.7;break;
    case 3:{const cluster=i%9,c=cluster/9*Math.PI*2+t*.13,angle=a+t*.3;r=.1+s.w*.1;x=Math.cos(c)*.78+Math.cos(angle)*r;z=Math.sin(c)*.78+Math.sin(angle)*r;y=.35+(cluster%3)*.55+Math.sin(a)*r+Math.sin(t+cluster)*.07;break;}
    case 4:{const bolt=i%7,f=s.u,b=bolt*Math.PI*2/7+Math.floor(t*2)*.23,wave=Math.sin(f*65+bolt*4+Math.floor(t*9))*.075;r=.72+wave;x=Math.cos(b)*r;z=Math.sin(b)*r;y=f*2.15;if(Math.sin(t*13+bolt*2)<-.2){x*=1.12;y=-2;}break;}
    case 5:q=a+t*.12;r=.45+s.w*.46;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.15+s.u*1.8+Math.sin(t*.5+a)*.18;break;
    case 6:{const stream=i%3;q=s.u*Math.PI*2+t*(stream%2?-.65:.65);r=.74+Math.sin(q*3+t)*.07;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.35+stream*.57+Math.sin(q*2+t)*.17+(s.v-.5)*.045;break;}
    case 7:if(i%3===0){q=a+t*.18;r=.84+(s.v-.5)*.045;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.045;}else{const glyph=i%8,ga=glyph*Math.PI/4-t*.15,edge=s.u*4,k=Math.floor(edge),f=edge-k,corners=[[-.08,0],[0,.11],[.08,0],[0,-.11],[-.08,0]];x=Math.cos(ga)*.66+corners[k][0]*(1-f)+corners[k+1][0]*f;z=Math.sin(ga)*.66+corners[k][1]*(1-f)+corners[k+1][1]*f;y=.05+(s.v-.5)*.025;}break;
    case 8:q=a+t*.9;r=.42+Math.sin(h*Math.PI)*.48;x=Math.cos(q+h*8+(i%3)*2.094)*r;z=Math.sin(q+h*8+(i%3)*2.094)*r;y=h*2.4;break;
    case 9:{
     const side=i%2?1:-1,u=s.u,v=s.v;
     if(i%12<9){
      // Nine curved feather streams create a layered, swept wing silhouette.
      const feather=Math.floor(v*9),f=feather/8,along=u;
      const tipX=.85+Math.sin(f*Math.PI*.72)*.85,tipY=2.3-f*1.58;
      const flutter=Math.sin(t*1.35)*.18+Math.sin(t*2.1+f*2)*.025;
      const spread=.27+(tipX-.27)*along;
      x=side*spread*Math.cos(flutter);
      y=1.13+(tipY-1.13)*along+Math.sin(along*Math.PI)*(.27-f*.11);
      z=.25+spread*Math.sin(flutter)+Math.sin(along*Math.PI)*.12+(s.w-.5)*.045;
      const glow=Math.sin(along*Math.PI);
      x+=side*(s.w-.5)*.045*glow;y+=(s.w-.5)*.06;
     }else if(i%12<11){
      // Loose rose petals drift from the wings down to the grass.
      const fall=(s.u+t*(.12+s.w*.07))%1,angle=a+t*.3;
      x=side*(.65+s.v*.85)+Math.sin(angle+fall*5)*.12;
      y=2.1-fall*2.05;z=.25+Math.cos(angle)*.2+fall*.25;
     }else{
      // A delicate double spiral at the feet ties the effect together.
      const angle=a+t*.25,radius=.48+s.v*.3;
      x=Math.cos(angle)*radius;z=Math.sin(angle)*radius;y=.06+s.w*.035;
     }
     break;
    }
    case 10:q=a+Math.sin(t*2+s.u*8)*.2;r=(.38+s.w*.4)*(1-h*.85);x=Math.cos(q)*r;z=Math.sin(q)*r;y=.04+h*(2.1+Math.sin(a*5+t)*.3);break;
    case 11:if(i%3!==0){q=a+t*.09;r=.66+(s.v-.5)*.05;x=Math.cos(q)*r;y=1.67+Math.sin(q)*r;z=.4+(s.w-.5)*.035;}else{const ray=i%16,phase=ray*Math.PI/8+t*.09,dist=.78+s.u*.38*(.8+Math.sin(t*1.5+ray)*.15);x=Math.cos(phase)*dist;y=1.67+Math.sin(phase)*dist;z=.4+(s.w-.5)*.025;}break;
    case 12:if(i%7===0){q=a+t*.18;r=.95+Math.pow(s.u,3)*.48;x=Math.cos(q)*r;y=1.1+Math.sin(q)*r;z=.4+(s.w-.5)*.15;}else if(i%3===0){q=a+t*.4;r=.92+(s.u-.5)*.05;x=Math.cos(q)*r;y=1.1+Math.sin(q)*r;z=.4+(s.w-.5)*.08;}else{q=a+t*(i%2?-.45:.45);r=.65+s.w*.25;x=Math.cos(q)*r;y=1.05+Math.sin(q*2+t*.3)*.75+(s.v-.5)*.05;z=Math.sin(q)*r;}break;
    case 13:{
     if(i%5<2){
      // Two counter-flowing orange streams wrap the avatar, shedding sparks.
      const strand=i%2,phase=s.u*Math.PI*5+t*(strand?-.65:.65);
      r=.63+Math.sin(s.u*Math.PI*2+t*.8)*.09+(s.w-.5)*.12;
      x=Math.cos(phase+strand*Math.PI)*r;z=Math.sin(phase+strand*Math.PI)*r;y=.1+s.u*2.15;
     }else if(i%5===2){
      // Segmented hexagonal sigil drawn with tiny glowing particles.
      const edge=Math.floor(s.u*6),f=s.u*6-edge,rot=t*.12;
      const a0=edge*Math.PI/3+rot,a1=(edge+1)*Math.PI/3+rot;
      x=(Math.cos(a0)*(1-f)+Math.cos(a1)*f)*.98;
      z=(Math.sin(a0)*(1-f)+Math.sin(a1)*f)*.98;y=.045+(s.w-.5)*.025;
     }else if(i%5===3){
      // Angular holographic brackets float on either side, not a solid cage.
      const side=i%2?1:-1,segment=Math.floor(s.v*3),f=s.u;
      x=side*(segment===1?1.02:.8+f*.22);y=segment===0?1.72:segment===2?.55:.55+f*1.17;
      y+=Math.sin(t*1.2)*.07;z=-.05+(s.w-.5)*.045;
     }else{
      const life=(s.u+t*(.18+s.w*.1))%1,angle=a+t*.35;
      r=.42+life*.55;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=.15+life*2.1;
     }
     break;
    }
    case 14:{
     if(i%5<3){
      // Four rounded leaves made of green and golden particles, behind the avatar.
      const leaf=i%4,angle=leaf*Math.PI/2+Math.PI/4,theta=s.u*Math.PI*2;
      const radius=.17*(.8+s.w*.2),cx=Math.cos(angle)*.245,cy=Math.sin(angle)*.245;
      const lx=cx+Math.cos(theta)*radius,ly=cy+Math.sin(theta)*radius;
      const sway=Math.sin(t*.8)*.08;
      x=lx*Math.cos(sway)-ly*Math.sin(sway);y=1.65+lx*Math.sin(sway)+ly*Math.cos(sway);z=.4+(s.v-.5)*.045;
     }else if(i%5===3){
      const angle=a+t*.45;r=.68+s.w*.14;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=.07+(s.u+t*.12)%1*1.8;
     }else{
      const angle=a-t*.25;r=.57+s.u*.4;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=.035+Math.sin(a*4+t)*.012;
     }
     break;
    }

   }
   if(theme===0||theme===1)y+=Math.sin(t*2+a)*.04;
   let fade=.65+Math.sin(t*(1+s.w)+a)*.25;
   if(s.body){const age=(s.u+t/s.life)%1,travel=age*(.3+rarity*.6),swirl=Math.sin(age*5+a+t*.25)*age*.1;
    x=s.origin[0]+s.direction[0]*travel+Math.cos(a)*swirl;
    y=s.origin[1]+s.direction[1]*travel*.3+age*age*(.3+rarity*.55);
    z=s.origin[2]+s.direction[2]*travel+Math.sin(a)*swirl;
    fade=Math.sin(Math.min(1,age*6)*Math.PI/2)*Math.pow(1-age,1.4);
    size.setX(i,s.baseSize*(.65+Math.sin(age*Math.PI)*.55));
   }else{size.setX(i,s.baseSize*(.82+Math.sin(t*1.8+a)*.18));}
   alpha.setX(i,fade);p.setXYZ(i,x,y,z);
  }
  p.needsUpdate=true;alpha.needsUpdate=true;size.needsUpdate=true;points.material.opacity=theme===5?.18+Math.sin(t*.7)*.03:.48+rarity*.35+Math.sin(t*1.6)*(.025+rarity*.06);
 }
 group.visible=false;return{group,equip,update};
}
