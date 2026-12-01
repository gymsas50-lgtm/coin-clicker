import * as THREE from './vendor/three.module.js'
export function createSky(scene){
 const sunDirection=new THREE.Vector3(-18,35,12).normalize()
 const material=new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,
  uniforms:{uTime:{value:0},uSun:{value:sunDirection}},
  vertexShader:`varying vec3 vDirection;
  void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`precision highp float;
  varying vec3 vDirection;uniform float uTime;uniform vec3 uSun;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float n=0.0,a=.5;for(int i=0;i<5;i++){n+=noise(p)*a;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return n;}
  void main(){
   vec3 d=normalize(vDirection);float h=max(d.y,0.0);
   vec3 color=mix(vec3(.70,.83,.94),vec3(.075,.28,.60),pow(h,.48));
   float sun=max(dot(d,uSun),0.0);
   color+=vec3(1.0,.81,.52)*pow(sun,30.0)*.24;
   color+=vec3(3.0,2.65,2.0)*smoothstep(.99972,.99986,sun);
   if(d.y>.025){
    vec2 p=d.xz/(d.y+.16)*2.0+vec2(uTime*.006,uTime*.002);
    float cloud=smoothstep(.48,.74,fbm(p));
    cloud*=smoothstep(.025,.20,d.y)*(1.0-smoothstep(.8,1.0,d.y)*.35);
    float detail=fbm(p+vec2(.9,1.3));
    vec3 lit=mix(vec3(.58,.67,.79),vec3(1.0,.98,.94),smoothstep(.30,.7,detail));
    color=mix(color,lit,cloud*.88);
   }
   gl_FragColor=vec4(color,1.0);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const dome=new THREE.Mesh(new THREE.SphereGeometry(4500,40,24),material);dome.frustumCulled=false;dome.renderOrder=-2;scene.add(dome)
 return {update(dt,camera){material.uniforms.uTime.value+=dt;dome.position.copy(camera.position)}}
}
