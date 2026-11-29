import * as THREE from 'three';
import {createTreeAuraEffects} from './tree-aura-effects.js';
import {createNewAuraFields} from './new-aura-fields.js';
import {createDeveloperField} from './developer-field.js';
import {createDevEnergy} from './dev-energy.js';
import {createDevCubeField} from './dev-cube-field.js';
export function createAuraEffects(player,{quality=1}={}){
 if(player.userData.treeAura)return createTreeAuraEffects(player,{quality});
 const group=new THREE.Group();group.name='Equipped particle aura';player.add(group);let points=null,seeds=[],theme=-1,time=0,rarity=0,label=null;
 const newFields=createNewAuraFields(player,group);
 const highlightMaterial=new THREE.MeshBasicMaterial({color:0xff912e,side:THREE.BackSide,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
 const tintMaterial=new THREE.MeshBasicMaterial({color:0xffa13b,transparent:true,opacity:.09,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 const auraLight=new THREE.PointLight(0xffffff,0,6,2);auraLight.name='Aura coloured radiance';auraLight.position.set(0,1.15,0);auraLight.visible=false;group.add(auraLight);
 const labelGradientTime={value:0};const developerField=createDeveloperField(),developerBlue=new THREE.Color('#1649ff'),developerCyan=new THREE.Color('#8aeaff');
 const devCubes=createDevCubeField(),cubePoint=new THREE.Vector3(),energyRotation=new THREE.Quaternion();let devEnergy=null;
 const devBlue=new THREE.Color('#ff780d'),devCyan=new THREE.Color('#ff961f'),devPink=new THREE.Color('#ffe85b'),devTint=new THREE.Color();
 const lightBase=new THREE.Color(),lightAccent=new THREE.Color();
 const highlights=[];
 const ogruMaterial=new THREE.MeshBasicMaterial({color:0x03091c,transparent:true,opacity:.86,depthWrite:false});const eyeMaterial=new THREE.MeshBasicMaterial({color:0x1684ff,toneMapped:false});const ogruShells=[];
 const eyes=new THREE.Group();eyes.name='ogru blue eyes';eyes.visible=false;const eyeGeometry=new THREE.BufferGeometry(),eyePositions=[];for(const side of [-1,1])for(let i=0;i<24;i++)eyePositions.push(side*.115+(i%8-3.5)*.012,.035+(Math.floor(i/8)-1)*.012,-.263);eyeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(eyePositions,3));const eyePointsMaterial=new THREE.PointsMaterial({color:0x1684ff,size:.022,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});eyes.add(new THREE.Points(eyeGeometry,eyePointsMaterial));player.getObjectByName('Head').add(eyes);
 const moonHistory=[],trailPoint=new THREE.Vector3(),trailTangent=new THREE.Vector3(),trailSide=new THREE.Vector3(),trailUp=new THREE.Vector3(),worldUp=new THREE.Vector3(0,1,0);
 const moonPurple=new THREE.Color('#8850e8'),moonLavender=new THREE.Color('#e5caff'),moonTint=new THREE.Color();
 let timeStrike=-1;const strikeOrigin=new THREE.Vector3(),strikeLocal=new THREE.Vector3();
 const timeAnchor=new THREE.Vector3(),timeRotation=new THREE.Quaternion(),timeCurrent=new THREE.Vector3(),timeInverse=new THREE.Quaternion(),timeTargetRotation=new THREE.Quaternion(),timePoint=new THREE.Vector3();
 const moonCenter=new THREE.Vector3(),moonLocal=new THREE.Vector3(),moonWorld=new THREE.Vector3(),inversePlayerRotation=new THREE.Quaternion(),playerWorldRotation=new THREE.Quaternion();
 const leftLeg=player.getObjectByName('Left Leg'),rightLeg=player.getObjectByName('Right Leg');
 const leftArm=player.getObjectByName('Left Arm'),rightArm=player.getObjectByName('Right Arm'),handPoint=new THREE.Vector3();
 function followArm(x,y,z,side){const arm=side<0?leftArm:rightArm;return handPoint.set(x-side*.54,y-1.08,z).applyQuaternion(arm.quaternion).add(arm.position);}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(255,255,255,1)');gradient.addColorStop(.12,'rgba(255,255,255,.95)');gradient.addColorStop(.35,'rgba(255,255,255,.32)');gradient.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const map=new THREE.CanvasTexture(canvas);
 const themes=['Stardust','Forest fireflies','Emerald fountain','Frost constellation','Ion storm','Drifting nebula','Ocean currents','Celestial grimoire','Amethyst ascension','Rose seraph','Crimson ember tempest','Daybreak crown','Veil of the unknown','Crimson reactor','Emerald fortune','Ravager','Midnight vessel','Lunar slumber','Chromatic time','Celestial architect','Monochrome velocity','Porcelain garden','System corruption'];
 function equip(aura,index){newFields.equip(aura?index:-1);if(devEnergy){devEnergy.dispose();devEnergy=null;}auraLight.visible=!!aura;auraLight.intensity=0;ogruShells.forEach(o=>o.visible=!!aura&&index===16);eyes.visible=!!aura&&index===16;highlights.forEach(o=>o.visible=!!aura&&index===13);if(label){group.remove(label);label.material.map.dispose();label.material.dispose();label=null;}if(points){points.geometry.dispose();points.material.dispose();group.remove(points);points=null;}theme=aura?index:-1;group.visible=!!aura;group.userData.aura=aura?.name||null;group.userData.theme=themes[index]||null;time=0;if((index===13||index===19)&&aura){devEnergy=createDevEnergy(index===19?developerField:devCubes,{blue:index===19});if(index===19)devEnergy.mesh.name='Developer flowing energy wings';group.add(devEnergy.mesh);}timeStrike=-1;moonHistory.length=0;player.getWorldPosition(moonCenter);player.getWorldPosition(timeAnchor);player.getWorldQuaternion(timeRotation);if(!aura)return;rarity=Math.log(aura.denominator/2)/Math.log(32);lightBase.set(aura.color);lightAccent.copy(lightBase).lerp(new THREE.Color('#eadfff'),.25);auraLight.color.copy(lightBase);auraLight.distance=4.5+rarity*2.5;
  const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=192;const labelContext=labelCanvas.getContext('2d');labelContext.textAlign='center';labelContext.textBaseline='middle';labelContext.lineJoin='round';labelContext.strokeStyle='rgba(10,12,20,.85)';labelContext.lineWidth=6;labelContext.font='bold 64px Arial';labelContext.strokeText(aura.name,256,67);labelContext.fillStyle=index===13||index===19?'#ffffff':aura.color;labelContext.fillText(aura.name,256,67);labelContext.font='38px Arial';labelContext.lineWidth=4;labelContext.strokeText((aura.exclusive?'Developer exclusive':'1 in '+aura.denominator),256,132);labelContext.fillStyle='#f1f1f1';labelContext.fillText((aura.exclusive?'Developer exclusive':'1 in '+aura.denominator),256,132);
  const labelMap=new THREE.CanvasTexture(labelCanvas);labelMap.colorSpace=THREE.SRGBColorSpace;label=new THREE.Sprite(new THREE.SpriteMaterial({map:labelMap,depthWrite:false,toneMapped:false}));if(index===13||index===19){label.material.onBeforeCompile=shader=>{shader.uniforms.gradientTime=labelGradientTime;shader.fragmentShader='uniform float gradientTime;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('outgoingLight = diffuseColor.rgb;',`if(vMapUv.y>.48){float sweep=.5+.5*sin(vMapUv.x*7.0-gradientTime*1.6);diffuseColor.rgb*=mix(vec3(1.0,.24,.012),vec3(1.0,.93,.18),sweep);}outgoingLight = diffuseColor.rgb;`);if(index===19)shader.fragmentShader=shader.fragmentShader.replace('vec3(1.0,.24,.012),vec3(1.0,.93,.18)','vec3(.03,.2,1.0),vec3(.2,.9,1.0)');};label.material.customProgramCacheKey=()=> index===19?'developer-aura-label-gradient-v1':'in-dev-label-gradient-v1';} label.name='Equipped aura name and rarity';label.scale.set(1.6,.6,1);label.position.y=2.62;group.add(label);
  const counts=[130,190,260,240,520,240,380,550,620,850,760,780,900,2400,820,1100,650,1140,1550,1500,780,1450,1150],outerCount=Math.round(counts[index]*9*quality*(.25+rarity*1.05)),baseCount=outerCount+Math.round((100+rarity*380)*3*quality*(index===13?2:1)),count=index===22?Math.max(600,Math.round(4200*quality)):baseCount+(index===21?Math.round(6500*quality):0);seeds=Array.from({length:count},(_,i)=>({u:Math.random(),v:Math.random(),w:Math.random(),phase:Math.random()*Math.PI*2,id:i}));
  const bodyParts=[{p:[0,1.08,0],s:[.72,.72,.36]},{p:[0,1.705,0],s:[.55,.53,.51]},{p:[-.54,1.08,0],s:[.36,.72,.36]},{p:[.54,1.08,0],s:[.36,.72,.36]},{p:[-.18,.36,0],s:[.36,.72,.36]},{p:[.18,.36,0],s:[.36,.72,.36]}];
  seeds.forEach((seed,i)=>{if(index===21&&i>=baseCount){const j=i-baseCount;seed.dollWingExtra=true;seed.dollWingId=Math.floor(j/4)*10+j%4;seed.body=false;return;}seed.body=(index>=16&&index<=18)||i>=outerCount;if(!seed.body)return;seed.bodyPart=(index>=16&&index<=18?i:i-outerCount)%bodyParts.length;if(index===12&&(seed.bodyPart===2||seed.bodyPart===3))seed.bodyPart=0;if(index===18)seed.bodyPart=[0,0,1,2,3,4,5,4,5][Math.floor(i/4)%9];const part=bodyParts[seed.bodyPart],axis=Math.floor(Math.random()*3),sign=Math.random()<.5?-1:1;seed.origin=part.p.map((p,j)=>p+(j===axis?sign*.501:Math.random()-.5)*part.s[j]);seed.direction=[0,0,0];seed.direction[axis]=sign;seed.life=.8+Math.random()*1.5;});
  if(index===17)seeds.forEach(s=>{const azimuth=s.u*Math.PI*2,vertical=s.v*2-1,radius=.6+Math.random()*.055,ring=Math.sqrt(1-vertical*vertical);s.moonX=Math.cos(azimuth)*ring*radius;s.moonY=vertical*radius;s.moonZ=Math.sin(azimuth)*ring*radius;});
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3));
  const palettes=[['#c4dfff','#ffffff','#ffeec9'],['#53b67b','#acff93','#ffe7a4'],['#1fa879','#56ffad','#d2ff72'],['#6ca8ff','#b7edff','#ece0ff'],['#3568ff','#61d9ff','#c8f5ff'],['#74ccd9','#b9b2fa','#e8faff'],['#1e9fc2','#53e8d1','#b7f9ff'],['#8464ed','#c7a1ff','#8cbcff'],['#8254d0','#d797ff','#f5c8ee'],['#e65ca9','#ffb8dc','#fff0e9'],['#ff5229','#ffab35','#ffe8a1'],['#f0a62e','#ffe077','#fff5d2'],['#8d55f0','#ff8bcf','#cbe8ff'],['#ff780d','#ff961f','#ffe85b'],['#23ca83','#9df7ba','#ffd86b'],['#3cff58','#a1f52b','#ff3046'],['#02040c','#071b52','#125eff'],['#a988ed','#d6baff','#eee1ff'],['#3085ff','#aa7cfa','#ff80cf'],['#174aff','#38bfff','#b0f1ff'],['#050505','#888888','#ffffff'],['#ffadda','#8acfff','#ffffff'],['#ff173e','#ff4766','#ffb1bf']];
  const palette=palettes[index].map(c=>new THREE.Color(c)),colors=new Float32Array(count*3),sizes=new Float32Array(count),tint=new THREE.Color();
  seeds.forEach((s,i)=>{const colorIndex=i%palette.length;tint.copy(palette[colorIndex]).lerp(palette[(colorIndex+1)%palette.length],s.w*.65);if(index===15)tint.copy(palette[i%3]).multiplyScalar(.8+s.w*.2);if(index===18)tint.copy(palette[0]).lerp(palette[2],s.u);colors.set([tint.r,tint.g,tint.b],i*3);sizes[i]=(.35+Math.pow(Math.random(),2)*1.7)*(.65+rarity*.55);});
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.setAttribute('particleSize',new THREE.BufferAttribute(sizes,1));geometry.setAttribute('particleAlpha',new THREE.BufferAttribute(new Float32Array(count).fill(1),1));seeds.forEach((s,i)=>s.baseSize=sizes[i]);
  const shapeMixes=[[0,0,1,3],[0,2,0,1],[0,2,2,3],[0,1,3,0],[4,3,4,2],[0,0,0,1],[0,2,3,0],[2,3,1,2],[2,2,1,0],[1,2,1,0],[4,2,5,0],[1,1,3,0],[1,1,4,3],[0,1,3,4],[1,3,2,0],[2,4,1,0],[0,4,0,2],[0,1,0,3],[0,2,0,4],[1,3,2,0],[0,4,0,4],[0,0,1,0],[5,4,3,5]],shapes=new Float32Array(count),angles=new Float32Array(count);
  seeds.forEach((s,i)=>{shapes[i]=index===13?(s.body?6:i%12===11?[7,8,9,1][Math.floor(i/12)%4]:shapeMixes[index][i%4]):shapeMixes[index][i%4];if(index===21){if(i%10===6)shapes[i]=10;else if(i%10<4)shapes[i]=Math.floor(i/120)%5<2?(i%5===0?3:0):0;}if(s.dollWingExtra)shapes[i]=0;angles[i]=index===13&&s.body?0:s.phase;if(shapes[i]>0){sizes[i]*=1.45;s.baseSize=sizes[i];}});
  geometry.setAttribute('particleShape',new THREE.BufferAttribute(shapes,1));geometry.setAttribute('particleAngle',new THREE.BufferAttribute(angles,1));
  const material=new THREE.PointsMaterial({map,vertexColors:true,size:index===5?.21:index===10?.105:index===9?.058:.065,transparent:true,opacity:index===5?.2:.55+rarity*.35,blending:index===16||index===13||index===20||index===22?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
  material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float particleSize; attribute float particleAlpha; attribute float particleShape; attribute float particleAngle; varying float vParticleAlpha; varying float vParticleShape; varying float vParticleAngle;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('void main() {','void main() { vParticleAlpha = particleAlpha; vParticleShape = particleShape; vParticleAngle = particleAngle;').replace('gl_PointSize = size;','gl_PointSize = size * particleSize;');
   shader.fragmentShader='varying float vParticleAlpha; varying float vParticleShape; varying float vParticleAngle;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_particle_fragment>',`
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float cs=cos(vParticleAngle),sn=sin(vParticleAngle);
    p=mat2(cs,-sn,sn,cs)*p;
    float radius=length(p),mask=0.0;
    if(vParticleShape<0.5){mask=exp(-radius*radius*5.0)*(1.0-smoothstep(0.8,1.0,radius));}
    else if(vParticleShape<1.5){
     float angle=atan(p.y,p.x);float edge=.42+.43*pow(.5+.5*cos(angle*5.0),2.0);
     mask=(1.0-smoothstep(edge-.05,edge+.015,radius))*(.55+.45*exp(-radius*radius*4.0));
    }else if(vParticleShape<2.5){mask=(1.0-smoothstep(.65,.75,abs(p.x)+abs(p.y)))*(.65+.35*exp(-radius*radius*4.0));}
    else if(vParticleShape<3.5){float edge=min(abs(p.x),abs(p.y));mask=(1.0-smoothstep(.06,.14,edge))*(1.0-smoothstep(.18,.9,max(abs(p.x),abs(p.y))));}
    else if(vParticleShape<4.5){float d=length(vec2(p.x*4.0,p.y));mask=(1.0-smoothstep(.4,.9,d))*exp(-abs(p.x)*3.0);}
    else if(vParticleShape<5.5){float d=max(abs(p.x),abs(p.y));mask=(1.0-smoothstep(.43,.51,d))*.85;}
    else if(vParticleShape<6.5){float yy=p.y*.8;float width=.31*(1.0-smoothstep(-.1,.8,yy));float d=length(vec2(p.x/max(.07,width), (yy+.15)*1.55));mask=(1.0-smoothstep(.82,1.0,d))*.95;}
    else if(vParticleShape<7.5){float d=max(abs(p.x)*.866+p.y*.5,-p.y);mask=(1.0-smoothstep(.4,.49,d))*.92;}
    else if(vParticleShape<8.5){float outer=1.0-smoothstep(.62,.72,radius);float inner=smoothstep(.43,.51,length(p-vec2(.24,.04)));mask=outer*inner*.9;}
    else if(vParticleShape<9.5){mask=(1.0-smoothstep(.64,.73,radius))*smoothstep(.42,.5,radius)*.9;}else{float flower=1.0-smoothstep(.16,.20,radius);for(int petal=0;petal<5;petal++){float angle=float(petal)*6.2831853/5.0;vec2 center=vec2(cos(angle),sin(angle))*.35;flower=max(flower,1.0-smoothstep(.22,.27,length(p-center)));}mask=flower;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0,.78,.22),1.0-smoothstep(.13,.18,radius));}
    diffuseColor.a *= mask;
    if(diffuseColor.a<0.003)discard;
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a *= vParticleAlpha;');
  };
  material.customProgramCacheKey=()=> 'shaped-aura-particles-v7';
  for(const key of ['position','particleAlpha','particleSize'])geometry.attributes[key].setUsage(THREE.DynamicDrawUsage);if(index===17||index===13||index===19||index>=20)geometry.attributes.color.setUsage(THREE.DynamicDrawUsage);
  points=new THREE.Points(geometry,material);points.name=themes[index]+' particles';geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.5,0),12);points.frustumCulled=true;group.add(points);update(0);
 }
 function update(dt,visible=true){if(!points)return;time+=dt;newFields.update(dt);if(theme===22&&label){const tick=Math.floor(time*32),glitch=Math.sin(tick*7.19)>.25;label.position.set(glitch?Math.sin(tick*9.3)*.12:0,2.62+(glitch?Math.cos(tick*6.1)*.045:0),0);label.material.rotation=glitch?Math.sin(tick*4.7)*.055:0;label.material.opacity=glitch&&Math.sin(tick*3.7)>.45?.3:1;label.scale.set(glitch&&tick%4===0?1.85:1.6,glitch&&tick%5===0?.48:.6,1);label.material.map.offset.x=glitch&&tick%3===0?.018*Math.sin(tick):0;}labelGradientTime.value=time;if(theme===13)devCubes.update(time);if(theme===19)developerField.update(time);if(theme===18||theme===13||theme===19){player.getWorldPosition(timeCurrent);player.getWorldQuaternion(timeTargetRotation);timeAnchor.lerp(timeCurrent,1-Math.exp(-4*dt));timeRotation.slerp(timeTargetRotation,1-Math.exp(-4.5*dt));timeInverse.copy(timeTargetRotation).invert();group.userData.timeLag=timeAnchor.distanceTo(timeCurrent);if(theme===19)group.userData.developerLag=timeAnchor.distanceTo(timeCurrent);if(theme===13)group.userData.inDevLag=group.userData.timeLag;const strike=Math.floor(time/(Math.PI*2/.8));if(strike>0&&strike!==timeStrike){timeStrike=strike;player.getWorldPosition(strikeOrigin);strikeOrigin.y+=1.05;}group.userData.timeStrikes=Math.max(0,strike);}auraLight.intensity=(2.1+rarity*3.4)*(1+Math.sin(time*1.5)*.09+Math.sin(time*2.7)*.035);auraLight.color.copy(lightBase).lerp(lightAccent,.25+.2*Math.sin(time*.7));auraLight.position.y=1.05+Math.sin(time*1.1)*.08;if(theme===17){player.getWorldPosition(moonWorld);moonCenter.lerp(moonWorld,1-Math.exp(-3.2*dt));player.getWorldQuaternion(playerWorldRotation);inversePlayerRotation.copy(playerWorldRotation).invert();moonLocal.copy(moonCenter).sub(moonWorld).applyQuaternion(inversePlayerRotation);group.userData.moonLag=moonLocal.length();moonHistory.push({t:time,x:moonCenter.x+Math.cos(time*.48)*1.15,y:moonCenter.y+1.95+Math.sin(time*.72)*1.05,z:moonCenter.z+Math.sin(time*.48)*1.15});while(moonHistory.length>2&&moonHistory[1].t<time-3)moonHistory.shift();group.userData.moonTrailSamples=moonHistory.length;}if(theme===13){const shift=.5+.5*Math.sin(time*.3);auraLight.color.copy(devBlue).lerp(devCyan,shift);auraLight.intensity*=1+devCubes.pulse*.45;highlightMaterial.opacity=.7+Math.sin(time*2)*.12;tintMaterial.opacity=.08+Math.sin(time*2)*.02;}const t=time,p=points.geometry.attributes.position,alpha=points.geometry.attributes.particleAlpha,size=points.geometry.attributes.particleSize;
  if(!visible)return;
  if((theme===13||theme===19)&&devEnergy){devEnergy.update(time);devEnergy.mesh.position.copy(timeAnchor).sub(timeCurrent).applyQuaternion(timeInverse);energyRotation.copy(timeInverse).multiply(timeRotation);devEnergy.mesh.quaternion.copy(energyRotation);}

  const burstActive=theme===18&&timeStrike>0&&time%(Math.PI*2/.8)<.32;
  for(let i=0;i<seeds.length;i++){if(theme===13&&!seeds[i].body&&i%12>=8&&i%12<=10){alpha.setX(i,0);continue;}if(theme===18&&i%4!==0&&i%6!==0&&Math.floor(i/12)%2===0&&(!burstActive||Math.floor(i/24)%4!==0)){alpha.setX(i,0);continue;}const s=seeds[i];if(theme>=20){if(theme===22){const tick=Math.floor(time*30+s.v*6);if(s.lastErrorTick===tick)continue;s.lastErrorTick=tick;}const sample=newFields.sample(i,s);p.setXYZ(i,sample.x,sample.y,sample.z);alpha.setX(i,sample.alpha);size.setX(i,sample.size);points.geometry.attributes.color.setXYZ(i,sample.color.r,sample.color.g,sample.color.b);continue;}const a=s.phase,h=(s.u+t*(.1+s.w*.08))%1;let x=0,y=0,z=0,r=0,q=0,hand=0;
   switch(theme){
    case 0:r=.46+s.w*.3;q=a+t*.12;x=Math.cos(q)*r;z=Math.sin(q)*r;y=h*2.15;break;
    case 1:q=a+t*.18;r=.6+s.w*.4;x=Math.cos(q)*r+Math.sin(t*1.4+a)*.08;z=Math.sin(q)*r;y=.2+s.u*1.85+Math.sin(t*1.6+a)*.16;break;
    case 2:q=a+t*.15;r=.3+Math.sin(h*Math.PI)*.65;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.05+Math.sin(h*Math.PI/2)*1.7;break;
    case 3:{const cluster=i%9,c=cluster/9*Math.PI*2+t*.13,angle=a+t*.3;r=.1+s.w*.1;x=Math.cos(c)*.78+Math.cos(angle)*r;z=Math.sin(c)*.78+Math.sin(angle)*r;y=.35+(cluster%3)*.55+Math.sin(a)*r+Math.sin(t+cluster)*.07;break;}
    case 4:{
     const side=i%2?1:-1,layer=i%6;
     if(layer<3){hand=side;
      // Double electric coils spiral out of the hands, leaving broken spark trails.
      const travel=(s.u+t*.35)%1,angle=travel*17-t*3+side*Math.PI,radius=.08+travel*.16;
      x=side*(.53+travel*.6)+Math.cos(angle)*radius;
      y=.78+travel*.48+Math.sin(angle)*radius;z=-travel*.35+Math.sin(angle+1.57)*radius;
      if(Math.sin(travel*75+Math.floor(t*7))<-.65)y=-3;
     }else if(layer===3){
      // Expanding pulse ripples radiate from the feet.
      const pulse=(s.u+t*.5)%1,angle=a+t*.3;r=.22+pulse*.8;
      x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=.04+(s.v-.5)*.025;
     }else if(layer===4){
      const bolt=Math.floor(i/6)%8,f=s.u,angle=bolt*Math.PI/4+t*.2;
      r=.58+Math.sin(Math.floor(f*18)*17+Math.floor(t*9)+bolt)*.045;
      x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=.15+f*1.7;
      if(Math.sin(t*11+bolt*1.7)<.2)y=-3;
     }else{hand=side;q=a-t*.7;r=.13+s.w*.06;x=side*.54+Math.cos(q)*r;y=.76+Math.sin(q)*r;z=Math.sin(q*2)*.1;}
     break;
    }
    case 5:q=a+t*.12;r=.45+s.w*.46;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.15+s.u*1.8+Math.sin(t*.5+a)*.18;break;
    case 6:{const stream=i%3;q=s.u*Math.PI*2+t*(stream%2?-.65:.65);r=.74+Math.sin(q*3+t)*.07;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.35+stream*.57+Math.sin(q*2+t)*.17+(s.v-.5)*.045;break;}
    case 7:{
     const rotation=t*.16,layer=i%6;
     if(layer<2){q=s.u*Math.PI*2+(layer?rotation:-rotation);r=(layer?.86:.69)+(s.w-.5)*.025;x=Math.cos(q)*r;y=1.22+Math.sin(q)*r;z=.4+(s.v-.5)*.035;}
     else if(layer===2){
      const edge=Math.floor(s.u*3),f=s.u*3-edge,phase=rotation+(Math.floor(i/6)%2?Math.PI:0),a0=edge*Math.PI*2/3+phase,a1=(edge+1)*Math.PI*2/3+phase;
      x=(Math.cos(a0)*(1-f)+Math.cos(a1)*f)*.81;y=1.22+(Math.sin(a0)*(1-f)+Math.sin(a1)*f)*.81;z=.42;
     }else if(layer===3){
      const rune=Math.floor(i/6)%10,ga=rune*Math.PI/5-rotation,part=Math.floor(s.u*4),f=s.u*4-part,corners=[[-.045,0],[0,.08],[.045,0],[0,-.08],[-.045,0]];
      x=Math.cos(ga)*.96+corners[part][0]*(1-f)+corners[part+1][0]*f;y=1.22+Math.sin(ga)*.96+corners[part][1]*(1-f)+corners[part+1][1]*f;z=.4;
     }else{q=a+t*(layer===4?.2:-.2);r=.7+s.w*.3;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.07+(s.u+t*.1)%1*1.9;}
     break;
    }
    case 8:{
     const layer=i%6,side=i%2?1:-1;
     if(layer<2){hand=side;
      // Amethyst ribbons rise along the forearms, then sweep outward.
      const f=(s.u+t*.18)%1,angle=f*13+t*.8;
      r=.11+Math.sin(f*Math.PI)*.13;x=side*(.54+f*.22)+Math.cos(angle)*r;
      y=.65+f*.88;z=Math.sin(angle)*r;
     }else if(layer===2){
      // Four faceted constellations hover around the shoulders, made of points.
      const cluster=Math.floor(i/6)%4,theta=cluster*Math.PI/2+t*.22,cx=Math.cos(theta)*.84,cz=Math.sin(theta)*.62,edge=Math.floor(s.u*4),f=s.u*4-edge,corners=[[0,.23],[.11,0],[0,-.23],[-.11,0],[0,.23]];
      x=cx+corners[edge][0]*(1-f)+corners[edge+1][0]*f;
      y=1.55+Math.sin(t+cluster)*.08+corners[edge][1]*(1-f)+corners[edge+1][1]*f;z=cz+(s.v-.5)*.045;
     }else if(layer===3){
      const angle=a+t*.15,rad=.72+Math.cos(angle*4)*.14;
      x=Math.cos(angle)*rad;z=Math.sin(angle)*rad;y=.045+(s.w-.5)*.02;
     }else{
      const f=(s.u+t*.14)%1,angle=a-t*.4;r=.42+Math.sin(f*Math.PI)*.45;
      x=Math.cos(angle+f*4)*r;z=Math.sin(angle+f*4)*r;y=.1+f*2.2;
     }
     break;
    }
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
    case 10:{const motif=i%5;
     if(motif===0){q=a+t*.3;r=.72+s.v*.045+Math.sin(q*6+t)*.09;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.045+s.w*.025;}
     else if(motif===1){q=a+t*(i%2?-.7:.7)+h*3;r=.48+Math.sin(h*Math.PI)*.4;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.12+h*2.1;}
     else if(motif===2){const side=i%2?1:-1;hand=side;const rise=(s.u+t*.55)%1;x=side*.57+Math.cos(a+rise*5)*(.09+rise*.14);y=.77+rise*.65;z=-.05+Math.sin(a+rise*5)*(.09+rise*.14);}
     else if(motif===3){const side=i%2?1:-1,u=s.u; x=side*(.36+u*.95);y=1.15+Math.sin(u*Math.PI)*.85+(s.v-.5)*.1;z=.3+Math.sin(u*6+t*1.8)*.1;}
     else{q=a+t*.18;r=.65+s.w*.5;x=Math.cos(q)*r;z=Math.sin(q)*r;y=.05+h*1.65;}
     break; }
    case 11:{
     const layer=i%7,rotation=t*.07;
     if(layer<3){q=a+rotation*(layer%2?1:-1);r=[.56,.72,.8][layer]+(s.v-.5)*.018;x=Math.cos(q)*r;y=1.55+Math.sin(q)*r;z=.43+(s.w-.5)*.03;}
     else if(layer<5){
      const ray=Math.floor(i/7)%24,angle=ray*Math.PI/12+rotation,dist=.88+s.u*(ray%2?.2:.39)*(1+Math.sin(t*1.3+ray)*.07),spread=(s.v-.5)*.022;
      x=Math.cos(angle)*dist-Math.sin(angle)*spread;y=1.55+Math.sin(angle)*dist+Math.cos(angle)*spread;z=.43;
     }else if(layer===5){
      const angle=a+t*.18,flare=(s.u+t*.15)%1;r=.8+Math.sin(flare*Math.PI)*.48;x=Math.cos(angle)*r;y=1.55+Math.sin(angle)*r;z=.43+Math.sin(flare*Math.PI)*.1;
     }else{const rise=(s.u+t*.11)%1,angle=a+t*.12;r=.5+rise*.4;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=rise*2.4;}
     break;
    }
    case 12:{
     const layer=i%10,side=Math.floor(i/10)%2?1:-1;
     if(layer<4){ // Three jagged star-rifts breathe open behind and beside the avatar.
      const rift=Math.floor(i/10)%3,u=s.u,width=Math.sin(u*Math.PI)*(.15+.07*Math.sin(t*.65+rift)),edge=layer%2?1:-1;
      const centerX=(rift-1)*.9+Math.sin(u*5+rift)*.11;
      x=centerX+edge*width+(s.v-.5)*.025;y=.3+u*(rift===1?2.8:2.2);z=.55+Math.sin(u*4+t*.4+rift)*.16+(s.w-.5)*.035;
     }else if(layer<6){ // Shards of starlight rise from the rifts, then scatter sideways.
      const age=(s.u+t*.22)%1,lane=Math.floor(i/10)%3;
      x=(lane-1)*.9+side*age*age*.7+(s.v-.5)*.08;y=.45+age*2.65;z=.5-age*.4+(s.w-.5)*.18;
     }else if(layer<8){ // Distinct diagonal meteor showers, not an orbiting ring.
      const meteor=Math.floor(i/10)%9,head=(t*.31+meteor*.127)%1,tail=s.u*.2,fall=(head-tail+1)%1;
      x=(meteor%3-1)*1.05+fall*.7+(s.v-.5)*.03;y=3.25-fall*3.1;z=(Math.floor(meteor/3)-1)*.65-fall*.25+(s.w-.5)*.03;
     }else if(layer===8){ // A drifting mist carpet with travelling luminous folds.
      x=(s.u-.5)*3.1;z=(s.v-.5)*2.6;y=.04+s.w*.09+Math.pow(.5+.5*Math.sin(x*3-t*1.2+z),5)*.16;
     }else{const age=(s.u+t*.16)%1;x=side*(.65+age*.9);y=1.9+age*.8;z=(s.v-.5)*1.3;}
     break;
    }
    case 13:break; // The complete cube field is sampled after the attached body layer.
    case 14:{
     const motif=i%8,side=Math.floor(i/8)%2?1:-1;
     if(motif<2){ // Four heart-shaped leaves form an emerald ground seal.
      const leaf=Math.floor(i/8)%4,theta=s.u*Math.PI*2,rr=.15*(1-Math.sin(theta)),lx=Math.cos(theta)*rr,ly=Math.sin(theta)*rr+.18,angle=leaf*Math.PI/2;
      x=(lx*Math.cos(angle)-ly*Math.sin(angle))*1.7;z=(lx*Math.sin(angle)+ly*Math.cos(angle))*1.7;y=.045+(s.v-.5)*.015;
     }else if(motif===2){ // Horseshoe crown: open at the top, not a rear halo.
      const angle=.35+s.u*(Math.PI*2-.7);x=Math.sin(angle)*(.3+s.v*.035);y=2.53-Math.cos(angle)*(.3+s.v*.035);z=.015+(s.w-.5)*.04;
     }else if(motif===3){ // Coin-shaped particle charms orbit at changing heights.
      const charm=Math.floor(i/8)%3,angle=charm*Math.PI*2/3+t*.55,theta=s.u*Math.PI*2;
      x=Math.cos(angle)*.95+Math.cos(theta)*.12;y=1.1+Math.sin(angle*1.3)*.5+Math.sin(theta)*.12;z=Math.sin(angle)*.95+(s.v-.5)*.025;
     }else if(motif===4){hand=side;const age=(s.u+t*.35)%1,angle=a+age*5;r=.09+age*.16;x=side*.57+Math.cos(angle)*r;y=.8+age*.55;z=Math.sin(angle)*r;}
     else if(motif===5){const age=(s.u+t*.19)%1,angle=a+t*.18;r=.5+age*.6;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=.08+age*2.05;}
     else if(motif===6){const angle=s.u*Math.PI*2-t*.18;r=.7+s.v*.025;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=.06+Math.sin(angle*4+t)*.025;}
     else{const angle=a+t*.25;r=.32+s.v*.24;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=1.65+s.u*.45+Math.sin(t+s.phase)*.09;}
     break;
    }

    case 15:{
     const layer=i%10,side=Math.floor(i/10)%2?1:-1;
     if(layer<3){ // Living shoulder spines taper and flex like a creature's back.
      const spine=Math.floor(i/10)%3,u=s.u,taper=1-u;
      x=side*(.42+u*(.65+spine*.18))+(s.v-.5)*.09*taper;
      y=1.48+Math.sin(u*Math.PI*.72)*(.65+spine*.15)+Math.sin(t*1.2+spine+u*3)*u*.075;
      z=.18+spine*.15+u*u*.26+(s.w-.5)*.07*taper;
     }else if(layer<5){ // Torn venom sheets climb the sides, never forming a rear mouth.
      const age=(s.u+t*.23)%1,fold=Math.sin(age*7-t*1.3+s.v*2);
      x=side*(.62+age*.7+fold*.12);y=.1+age*2.25;z=(s.v-.5)*.75+fold*.07;
     }else if(layer===5){ // Three short claw slashes follow each animated arm.
      hand=side;const claw=Math.floor(i/20)%3,u=(s.u+t*.38)%1;
      x=side*(.5+claw*.065+u*.16);y=.94-u*.45;z=-.13-u*.46+(s.v-.5)*.035;
     }else if(layer<8){ // Bursts of poison fan outward and fall, leaving a low trail.
      const age=(s.u+t*.36)%1,lane=Math.floor(i/10)%5;
      x=side*(.35+age*(.9+s.v*.6));y=.45+age*(1.1+lane*.12)-age*age*1.35;z=(s.w-.5)*1.2+age*(lane-2)*.22;
     }else if(layer===8){ // Crawling luminous fissures travel beneath the feet.
      const age=(s.u+t*.22)%1;x=side*(.2+age*1.35);z=(s.v-.5)*1.6+Math.sin(age*8+s.phase)*.07;y=.035+s.w*.025;
     }else{const age=(s.u+t*.25)%1;x=(s.v-.5)*1.5;y=.15+age*1.8;z=(s.w-.5)*.8;}
     break;
    }

   }
   // Secondary motifs bring back-oriented designs around the whole avatar.
   if(!s.body&&i%7===0&&(theme===7||theme===9||theme===11)){
    const side=Math.floor(i/7)%2?1:-1,phase=a+t*.6;hand=0;
    if(theme===7){hand=side;r=.13+(s.v-.5)*.04;x=side*.57+Math.cos(phase)*r;y=.83+Math.sin(phase)*r;z=-.12+Math.sin(phase*2)*.04;}
    else if(theme===9){const f=(s.u+t*.12)%1;x=Math.cos(phase)*(.55+f*.3);z=Math.sin(phase)*(.55+f*.3);y=.07+Math.sin(f*Math.PI)*.3;}
    else if(theme===11){const angle=a+t*.12;r=.32+(s.v-.5)*.025;x=Math.cos(angle)*r;z=Math.sin(angle)*r;y=2.16+Math.sin(t*.8)*.035;}
    else if(theme===14){hand=side;const f=(s.u+t*.15)%1,angle=a+t*.5;r=.12+.045*Math.cos(angle*4);x=side*.57+Math.cos(angle)*r;y=.85+Math.sin(angle)*r+f*.2;z=-.1+(s.w-.5)*.04;}
   }
   if(theme===0||theme===1)y+=Math.sin(t*2+a)*.04;
   let fade=.65+Math.sin(t*(1+s.w)+a)*.25;
   if(s.body){const age=(s.u+t/s.life)%1,travel=age*(theme>=16?.13:.3+rarity*.6),swirl=Math.sin(age*5+a+t*.25)*age*.1;
    x=s.origin[0]+s.direction[0]*travel+Math.cos(a)*swirl;
    y=s.origin[1]+s.direction[1]*travel*.3+age*age*(theme>=16?.1:.3+rarity*.55);
    z=s.origin[2]+s.direction[2]*travel+Math.sin(a)*swirl;
    fade=Math.sin(Math.min(1,age*6)*Math.PI/2)*Math.pow(1-age,1.4);
    size.setX(i,s.baseSize*(.65+Math.sin(age*Math.PI)*.55));
   }else{size.setX(i,s.baseSize*(.82+Math.sin(t*1.8+a)*.18));}
   if(theme===13&&s.body){const age=(s.u+t*.32)%1;x=s.origin[0]+s.direction[0]*.018;y=s.origin[1]-age*.18;z=s.origin[2]+s.direction[2]*.018;fade=.55+Math.sin(age*Math.PI)*.4;size.setX(i,1.05+s.w*.6);}
   if(s.body)hand=s.bodyPart===2?-1:s.bodyPart===3?1:0;
   if((theme===13||theme===16||theme===17||theme===18||theme===19)&&s.bodyPart>=4){const leg=s.bodyPart===4?leftLeg:rightLeg;handPoint.set(x-(s.bodyPart===4?-.18:.18),y-.36,z).applyQuaternion(leg.quaternion).add(leg.position);x=handPoint.x;y=handPoint.y;z=handPoint.z;}

   if(hand){const attached=followArm(x,y,z,hand);x=attached.x;y=attached.y;z=attached.z;}
   if(i%37===0&&theme!==19&&theme!==18&&theme!==13&&theme!==12&&theme!==15){const angle=s.phase+time*.12,radius=.3+s.u*.8;x=Math.cos(angle)*radius;z=Math.sin(angle)*radius;y=.025+s.v*.02;fade=.16*(1-s.u);size.setX(i,5+s.w*5);}
   // Celestial silhouettes are drawn entirely with particles, never solid meshes.
   if(theme===17){const category=Math.floor(i/6)%5;
    if(category>=2){const orbit=t*.48,moonRadius=1.15,moonY=1.95+Math.sin(t*.72)*1.05;let mx=s.moonX,my=s.moonY,mz=s.moonZ;
     if(category===2){const shimmer=.5+.5*Math.sin(t*1.6+s.moonY*4+s.phase*.25);moonTint.copy(moonPurple).lerp(moonLavender,shimmer);points.geometry.attributes.color.setXYZ(i,moonTint.r,moonTint.g,moonTint.b);fade=.78+shimmer*.2;size.setX(i,.9+s.w*.6);}
     else if(category===3){const age=(s.u+t*.24)%1,angle=s.phase+t*.25;mx+=Math.cos(angle)*age*.65;my+=age*.8;mz+=Math.sin(angle)*age*.5;fade=(1-age)*.65;size.setX(i,s.baseSize*.8);}
     else{const age=(s.u+t*.17)%1,angle=orbit-age*1.6;mx=(Math.cos(angle)-Math.cos(orbit))*moonRadius+(s.v-.5)*.2;my=(s.w-.5)*.28-age*.2;mz=(Math.sin(angle)-Math.sin(orbit))*moonRadius;fade=(1-age)*.75;size.setX(i,.65+s.v);}
     // Historical world positions keep the plume detached from the moving moon.
     if(category===3||category===4){const age=s.u*(category===4?2.6:1.7),sampleTime=t-age;let lo=0,hi=moonHistory.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(moonHistory[mid].t<=sampleTime)lo=mid;else hi=mid-1;}const a=moonHistory[lo],b=moonHistory[Math.min(lo+1,moonHistory.length-1)],blend=THREE.MathUtils.clamp((sampleTime-a.t)/Math.max(.00001,b.t-a.t),0,1),spread=.085+age*.22;
      trailPoint.set(a.x+(b.x-a.x)*blend,a.y+(b.y-a.y)*blend,a.z+(b.z-a.z)*blend);trailTangent.set(b.x-a.x,b.y-a.y,b.z-a.z).normalize();if(trailTangent.lengthSq()<.01)trailTangent.set(1,0,0);trailSide.crossVectors(trailTangent,worldUp).normalize();if(trailSide.lengthSq()<.01)trailSide.set(1,0,0);trailUp.crossVectors(trailSide,trailTangent).normalize();
      const layer=Math.floor(i/30)%3,twist=age*3.7+s.phase*.12+t*.22,core=layer===0,offset=core?.045:spread*(layer===1?.65:1.35),radial=core?s.v:Math.sqrt(s.v),flutter=Math.sin(age*4+t*.6)*s.u*.045;
      trailPoint.addScaledVector(trailSide,Math.cos(twist+s.w*.6)*offset*radial+flutter).addScaledVector(trailUp,Math.sin(twist+s.w*.6)*offset*radial+age*.035);
      moonTint.copy(moonPurple).lerp(moonLavender,core?.92:layer===1?.55:.25+.35*Math.sin(s.phase+t*.7));points.geometry.attributes.color.setXYZ(i,moonTint.r,moonTint.g,moonTint.b);
      trailPoint.sub(moonWorld).applyQuaternion(inversePlayerRotation);x=trailPoint.x;y=trailPoint.y;z=trailPoint.z;const twinkle=layer===2?.35+.65*Math.pow(.5+.5*Math.sin(t*2+s.phase),3):.85;fade=sampleTime<moonHistory[0].t?0:Math.pow(1-s.u,1.8)*twinkle;size.setX(i,(core?1.05:layer===1?1.8:1.05)*(1-s.u*.72));
     }else{handPoint.set(Math.cos(orbit)*moonRadius+mx,moonY+my,Math.sin(orbit)*moonRadius+mz).applyQuaternion(inversePlayerRotation).add(moonLocal);x=handPoint.x;y=handPoint.y;z=handPoint.z;}
    }else{fade=Math.max(.32,fade);size.setX(i,s.baseSize*.95);}
   }
   if(theme===18&&i%4!==0){const clock=i%6,small=clock!==0,phase=clock*Math.PI*2/5+t*.4,scale=small?.26:.78,cx=small?Math.cos(phase)*1.15:0,cy=small?1.2+Math.sin(phase*1.4+clock)*.6:1.45,cz=small?Math.sin(phase)*1.15:.64,kind=i%11;let px=0,py=0;
    if(kind<6){const angle=s.u*Math.PI*2,radius=(kind===0?.88:1)+(s.v-.5)*.085;px=Math.sin(angle)*radius;py=Math.cos(angle)*radius;}
    else if(kind<8){const tick=Math.floor(s.u*12)*Math.PI/6,radius=.77+s.v*.12;px=Math.sin(tick)*radius;py=Math.cos(tick)*radius;}
    else{const angle=kind===8?-t*.8-clock:-t*.16-clock,radius=s.u*(kind===8?.72:.5);px=Math.sin(angle)*radius;py=Math.cos(angle)*radius;}
    if(small){const spin=t*(.7+clock*.08)+clock*.65,tilt=t*.5+clock*.8,rx=px*Math.cos(spin)-py*Math.sin(spin),ry=px*Math.sin(spin)+py*Math.cos(spin);x=cx+rx*Math.cos(tilt)*scale;y=cy+ry*scale;z=cz+rx*Math.sin(tilt)*scale+(s.w-.5)*.025;}else{x=cx+px*scale;y=cy+py*scale;z=cz+(s.w-.5)*.025;}fade=.9;size.setX(i,kind<6?(small?.85:1.15):(small?.45:.65));
   }
   if(theme===18&&i%4!==0&&i%6!==0&&Math.floor(i/12)%2===0)fade=0;
   if(theme===18&&i%4===0&&s.bodyPart===1){fade*=.45;size.setX(i,size.getX(i)*.7);}
   if(theme===13){if(s.body){devTint.copy(devBlue).lerp(devPink,.5+.5*Math.sin(s.origin[1]*1.8+time*.6+s.phase*.15));}else{const sample=devCubes.sample(i,s,cubePoint);x=cubePoint.x;y=cubePoint.y;z=cubePoint.z;fade=sample.alpha;size.setX(i,sample.size*(.8+s.w*.45));devTint.copy(devCyan).lerp(devPink,sample.shade);}points.geometry.attributes.color.setXYZ(i,devTint.r,devTint.g,devTint.b);}
   if(theme===19&&!s.body){const sample=developerField.sampleParticle(i,s,cubePoint);x=cubePoint.x;y=cubePoint.y;z=cubePoint.z;fade=sample.alpha;size.setX(i,sample.size*(.75+s.w*.65));devTint.copy(developerBlue).lerp(developerCyan,sample.shade);points.geometry.attributes.color.setXYZ(i,devTint.r,devTint.g,devTint.b);}
   if((theme===18&&i%4!==0)||((theme===13||theme===19)&&!s.body)){timePoint.set(x,y,z).applyQuaternion(timeRotation).add(timeAnchor).sub(timeCurrent).applyQuaternion(timeInverse);x=timePoint.x;y=timePoint.y;z=timePoint.z;}
   if(theme===18&&i%4!==0&&i%6!==0&&Math.floor(i/12)%2===0){
    const age=time%(Math.PI*2/.8),duration=.32;
    if(timeStrike>0&&age<duration&&Math.floor(i/24)%4===0){const vertical=s.v*2-1,ring=Math.sqrt(1-vertical*vertical),speed=8+s.w*8,distance=age*speed*(1-age*.22),angle=s.phase;
     strikeLocal.copy(strikeOrigin).sub(timeCurrent);strikeLocal.x+=Math.cos(angle)*ring*distance;strikeLocal.y+=vertical*distance-age*age*.45;strikeLocal.z+=Math.sin(angle)*ring*distance;strikeLocal.applyQuaternion(timeInverse);x=strikeLocal.x;y=strikeLocal.y;z=strikeLocal.z;fade=Math.pow(1-age/duration,1.6);size.setX(i,(1.1+s.w*1.5)*(1-age/duration*.65));
    }else fade=0;
   }
   alpha.setX(i,fade);p.setXYZ(i,x,y,z);
  }
  if(theme===17||theme===13||theme===19||theme>=20)points.geometry.attributes.color.needsUpdate=true;
  p.needsUpdate=true;alpha.needsUpdate=true;size.needsUpdate=true;points.material.opacity=theme===5?.18+Math.sin(t*.7)*.03:.48+rarity*.35+Math.sin(t*1.6)*(.025+rarity*.06);
 }
 group.visible=false;return{group,equip,update,dispose(){equip(null,-1);newFields.dispose();ogruShells.forEach(o=>o.removeFromParent());eyes.children.forEach(o=>o.geometry.dispose());eyes.removeFromParent();ogruMaterial.dispose();eyeMaterial.dispose();eyePointsMaterial.dispose();highlights.forEach(o=>o.parent?.remove(o));highlightMaterial.dispose();tintMaterial.dispose();map.dispose();group.parent?.remove(group);}};
}
