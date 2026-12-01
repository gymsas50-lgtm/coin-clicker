import * as THREE from './vendor/three.module.js'
export function createGroundEdgeMaterial(){
 const material=new THREE.MeshStandardMaterial({color:0x65533d,roughness:1})
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   varying float vEdgeDepth;varying vec3 vEdgeWorld;`)
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vEdgeDepth=(0.5-position.y)*length(modelMatrix[1].xyz);
   vEdgeWorld=(modelMatrix*vec4(position,1.0)).xyz;`)
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying float vEdgeDepth;varying vec3 vEdgeWorld;
   float edgeHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float edgeNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(edgeHash(i),edgeHash(i+vec2(1,0)),f.x),mix(edgeHash(i+vec2(0,1)),edgeHash(i+vec2(1,1)),f.x),f.y);}`)
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 edgeP=vEdgeWorld.xz;
   float edgeBroad=edgeNoise(edgeP*3.0);
   float edgeStrands=edgeNoise(edgeP*55.0);
   float edgeLength=.08+.13*edgeBroad+.08*edgeStrands;
   float edgeGrass=1.0-smoothstep(edgeLength-.035,edgeLength+.025,vEdgeDepth);
   float edgeDetail=edgeNoise(edgeP*85.0+vEdgeWorld.y*11.0);
   vec3 grassColor=mix(vec3(.033,.075,.014),vec3(.072,.135,.029),edgeStrands*.6+edgeDetail*.4);
   diffuseColor.rgb*=.83+edgeDetail*.34;
   diffuseColor.rgb=mix(diffuseColor.rgb,grassColor,edgeGrass);`)
 }
 material.customProgramCacheKey=()=> 'grass-hanging-edge-v1'
 return material
}
