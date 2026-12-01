import * as THREE from './vendor/three.module.js'
export const TIME_PRESETS={
 morning:{top:0x6287c5,horizon:0xf0cfaa,cloudDark:0x8494aa,cloudLight:0xffe2bf,orb:0xffd5a0,light:0xffddb3,intensity:1.45,ambient:.95,fog:0xbfb2a5,fogNear:5,fogFar:38,direction:[-1,.24,.35]},
 day:{top:0x4d8bcb,horizon:0xd2e7f8,cloudDark:0xb1c0d2,cloudLight:0xfffdf6,orb:0xfff4d8,light:0xffffff,intensity:1.8,ambient:2,fog:0xc4d6e4,fogNear:55,fogFar:90,direction:[-18,35,12]},
 evening:{top:0x585476,horizon:0xe59b75,cloudDark:0x70657d,cloudLight:0xe8b19b,orb:0xffa65b,light:0xffbb83,intensity:1.15,ambient:.65,fog:0xa18b92,fogNear:22,fogFar:75,direction:[1,.16,-.25]},
 night:{top:0x080f22,horizon:0x26344a,cloudDark:0x192237,cloudLight:0x3e4c65,orb:0xc1d8ff,light:0xaac6ee,intensity:.26,ambient:.22,fog:0x000000,fogNear:2,fogFar:23,direction:[.4,.65,-.6]}
}
export function createSky(scene){
 const sunDirection=new THREE.Vector3(-18,35,12).normalize()
 const material=new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,
  uniforms:{uTime:{value:0},uSun:{value:sunDirection},uTop:{value:new THREE.Color()},uHorizon:{value:new THREE.Color()},uCloudDark:{value:new THREE.Color()},uCloudLight:{value:new THREE.Color()},uOrb:{value:new THREE.Color()},uNight:{value:0},uFog:{value:scene.fog.color.clone().convertLinearToSRGB()}},
  vertexShader:`varying vec3 vDirection;
  void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`precision highp float;
  varying vec3 vDirection;uniform float uTime;uniform vec3 uSun;uniform vec3 uTop,uHorizon,uCloudDark,uCloudLight,uOrb;uniform float uNight;uniform vec3 uFog;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float n=0.0,a=.5;for(int i=0;i<5;i++){n+=noise(p)*a;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return n;}
  void main(){
   vec3 d=normalize(vDirection);float h=max(d.y,0.0);
   vec3 color=mix(uHorizon,uTop,pow(h,.48));
   float sun=max(dot(d,uSun),0.0);
   float angular2=2.0*(1.0-sun);
   float corona=exp(-angular2/.0025)*.32+exp(-angular2/.022)*.075;
   color+=uOrb*corona*(1.0-uNight*.7);
   float disk=smoothstep(mix(.99990,.99960,uNight),mix(.99998,.99990,uNight),sun);
   color+=uOrb*(2.4-uNight*1.4)*disk;
   if(d.y>.025){
    vec2 p=d.xz/(d.y+.16)*2.0+vec2(uTime*.006,uTime*.002);
    float cloud=smoothstep(.48,.74,fbm(p));
    cloud*=smoothstep(.025,.20,d.y)*(1.0-smoothstep(.8,1.0,d.y)*.35);
    float detail=fbm(p+vec2(.9,1.3));
    vec3 lit=mix(uCloudDark,uCloudLight,smoothstep(.30,.7,detail));
    color=mix(color,lit,cloud*.88);
   }

   gl_FragColor=vec4(color,1.0);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   // Match the scene fog after output conversion, like Three's fog_fragment.
   // The horizon and everything below it are opaque fog, never bright sky.
   float horizonFog=1.0-smoothstep(.20,.55,d.y);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,uFog,horizonFog);
  }`
 })
 const dome=new THREE.Mesh(new THREE.SphereGeometry(4500,40,24),material);dome.frustumCulled=false;dome.renderOrder=-2;scene.add(dome)
 // True randomized spherical star positions, not thresholded cells on a grid.
 let seed=712931
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const starPositions=[],starSizes=[],starTints=[]
 for(let i=0;i<2600;i++){
  const y=.02+random()*.98,angle=random()*Math.PI*2,r=Math.sqrt(1-y*y)
  starPositions.push(Math.cos(angle)*r*4200,y*4200,Math.sin(angle)*r*4200)
  const bright=Math.pow(random(),3);starSizes.push(.9+bright*2.0)
  const tint=random();starTints.push(.78+tint*.22,.84+tint*.12,1.0-tint*.15)
 }
 const starGeometry=new THREE.BufferGeometry();starGeometry.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));starGeometry.setAttribute('starSize',new THREE.Float32BufferAttribute(starSizes,1));starGeometry.setAttribute('starTint',new THREE.Float32BufferAttribute(starTints,3))
 const noiseFunctions=material.fragmentShader.slice(material.fragmentShader.indexOf('  float hash'),material.fragmentShader.indexOf('  void main'))
 const starMaterial=new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{uTime:material.uniforms.uTime,uPixelRatio:{value:Math.min(globalThis.devicePixelRatio||1,2)},uVisibility:{value:0}},vertexShader:`
 attribute float starSize;attribute vec3 starTint;varying vec3 vTint;varying float vFade;uniform float uTime,uPixelRatio,uVisibility;
 ${noiseFunctions}
 void main(){vec3 d=normalize(position);vec2 p=d.xz/(d.y+.16)*2.0+vec2(uTime*.006,uTime*.002);
 float cloud=smoothstep(.48,.74,fbm(p));
 vFade=uVisibility*smoothstep(.20,.55,d.y)*(1.0-cloud*.97);vTint=starTint;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=starSize*uPixelRatio;
 }`,fragmentShader:`varying vec3 vTint;varying float vFade;
 void main(){float r=length(gl_PointCoord-.5)*2.0;float alpha=(1.0-smoothstep(.05,1.0,r))*vFade*.78;if(alpha<.005)discard;gl_FragColor=vec4(vTint,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
 const stars=new THREE.Points(starGeometry,starMaterial);stars.frustumCulled=false;stars.renderOrder=-1;scene.add(stars)
 function setBlend(a,b,t){
  const first=TIME_PRESETS[a]||TIME_PRESETS.day,last=TIME_PRESETS[b]||first
  for(const [uniform,key] of [['uTop','top'],['uHorizon','horizon'],['uCloudDark','cloudDark'],['uCloudLight','cloudLight'],['uOrb','orb']])material.uniforms[uniform].value.setHex(first[key]).lerp(new THREE.Color(last[key]),t)
  sunDirection.fromArray(first.direction).normalize().lerp(new THREE.Vector3().fromArray(last.direction).normalize(),t).normalize()
  const night=THREE.MathUtils.lerp(a==='night'?1:0,b==='night'?1:0,t)
  material.uniforms.uNight.value=night;starMaterial.uniforms.uVisibility.value=night;stars.visible=night>.001
 }
 function setTime(name){setBlend(name,name,0)}
 setTime('day')
 return {setTime,setBlend,update(dt,camera,linearOutput=false){material.uniforms.uFog.value.copy(scene.fog.color);if(!linearOutput)material.uniforms.uFog.value.convertLinearToSRGB();material.uniforms.uTime.value+=dt;dome.position.copy(camera.position);stars.position.copy(camera.position)}}
}
