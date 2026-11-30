import * as THREE from 'three';
export function createSky(scene){
 const material=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{time:{value:0}},vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 direction;uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float cloud(vec2 p){return noise(p)*.55+noise(p*2.03)*.28+noise(p*4.11)*.12+noise(p*8.21)*.05;}
 void main(){vec3 d=normalize(direction),sun=normalize(vec3(-5.,9.,5.));float h=max(0.,d.y);vec3 color=mix(vec3(.74,.87,.98),vec3(.12,.40,.77),pow(h,.55));
 float dotSun=clamp(dot(d,sun),-1.,1.),angle=acos(dotSun);
 color+=vec3(1.,.74,.38)*pow(max(dotSun,0.),32.)*.22;
 if(d.y>.04){vec2 uv=d.xz/(d.y+.28)*2.3+vec2(time*.007,time*.002);float density=smoothstep(.51,.72,cloud(uv));float shade=cloud(uv+vec2(.18,.12));vec3 cloudColor=mix(vec3(.69,.77,.86),vec3(1.,.98,.93),shade);color=mix(color,cloudColor,density*smoothstep(.04,.28,d.y)*.87);}
 vec3 right=normalize(cross(sun,vec3(0,1,0))),up=cross(right,sun);float az=atan(dot(d,up),dot(d,right));
 float rays=pow(max(0.,sin(az*17.+.5)+.36*sin(az*31.-1.)),5.);rays=min(rays,1.);float fall=exp(-angle*6.)*smoothstep(.025,.075,angle)*(1.-smoothstep(.4,.72,angle));color+=vec3(1.,.84,.57)*rays*fall*.3;
 color+=vec3(1.,.87,.62)*exp(-angle*angle*1800.)*.8;float disc=1.-smoothstep(.013,.018,angle);color=mix(color,vec3(3.,2.6,1.8),disc);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(190,32,20),material);sky.name='Sky clouds sun and rays';sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
 return{update(camera,now){sky.position.copy(camera.position);material.uniforms.time.value=now*.001;}};
}
