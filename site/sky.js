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
   color+=uOrb*pow(sun,30.0)*.08;
   color+=uOrb*(1.65-uNight*.65)*smoothstep(.99960,.99990,sun);
   if(d.y>.025){
    vec2 p=d.xz/(d.y+.16)*2.0+vec2(uTime*.006,uTime*.002);
    float cloud=smoothstep(.48,.74,fbm(p));
    cloud*=smoothstep(.025,.20,d.y)*(1.0-smoothstep(.8,1.0,d.y)*.35);
    float detail=fbm(p+vec2(.9,1.3));
    vec3 lit=mix(uCloudDark,uCloudLight,smoothstep(.30,.7,detail));
    color=mix(color,lit,cloud*.88);
   }
   float star=step(.9987,hash(floor(d.xz/(abs(d.y)+.15)*500.0)))*smoothstep(.10,.45,d.y);
   color+=vec3(star*uNight*.55);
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
 function setTime(name){
  const p=TIME_PRESETS[name]||TIME_PRESETS.day
  for(const [uniform,key] of [['uTop','top'],['uHorizon','horizon'],['uCloudDark','cloudDark'],['uCloudLight','cloudLight'],['uOrb','orb']])material.uniforms[uniform].value.setHex(p[key])
  material.uniforms.uFog.value.setHex(p.fog).convertLinearToSRGB();sunDirection.fromArray(p.direction).normalize();material.uniforms.uNight.value=name==='night'?1:0
 }
 setTime('day')
 return {setTime,update(dt,camera,linearOutput=false){material.uniforms.uFog.value.copy(scene.fog.color);if(!linearOutput)material.uniforms.uFog.value.convertLinearToSRGB();material.uniforms.uTime.value+=dt;dome.position.copy(camera.position)}}
}
