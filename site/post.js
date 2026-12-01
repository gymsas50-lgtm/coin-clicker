import * as THREE from './vendor/three.module.js'
export function createPost(renderer){
 let failed=false
 renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{failed=true;console.error('Post fallback:',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment))}
 const size=new THREE.Vector2();renderer.getDrawingBufferSize(size)
 const type=renderer.extensions.has('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType
 const target=new THREE.WebGLRenderTarget(size.x,size.y,{type,depthBuffer:true});target.samples=Math.min(4,renderer.capabilities.maxSamples||0)
 const makeTarget=()=>new THREE.WebGLRenderTarget(Math.max(1,Math.ceil(size.x/4)),Math.max(1,Math.ceil(size.y/4)),{type,depthBuffer:false})
 const bright=makeTarget(),ping=makeTarget(),blurred=makeTarget()
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
 const vertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
 const extract=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{source:{value:target.texture}},vertexShader:vertex,fragmentShader:`varying vec2 vUv;uniform sampler2D source;
 void main(){vec3 c=texture2D(source,vUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));float mask=smoothstep(.9,1.8,l);gl_FragColor=vec4(min(c,vec3(2.0))*mask,1.);}`})
 const blur=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{source:{value:bright.texture},stepUV:{value:new THREE.Vector2()}},vertexShader:vertex,fragmentShader:`varying vec2 vUv;uniform sampler2D source;uniform vec2 stepUV;
 void main(){vec3 c=texture2D(source,vUv).rgb*.227027;
 c+=(texture2D(source,vUv+stepUV*1.384615).rgb+texture2D(source,vUv-stepUV*1.384615).rgb)*.316216;
 c+=(texture2D(source,vUv+stepUV*3.230769).rgb+texture2D(source,vUv-stepUV*3.230769).rgb)*.070270;
 gl_FragColor=vec4(c,1.);}`})
 const composite=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{source:{value:target.texture},bloom:{value:blurred.texture},strength:{value:0}},vertexShader:vertex,fragmentShader:`varying vec2 vUv;uniform sampler2D source,bloom;uniform float strength;
 void main(){vec3 c=texture2D(source,vUv).rgb;
 // Bounded, local bloom. No radial streaks, lens ghosts or exposure pumping.
 c+=min(texture2D(bloom,vUv).rgb,vec3(1.5))*strength;
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.015);
 vec2 p=vUv*2.-1.;c*=1.-.025*smoothstep(.5,1.8,dot(p,p));
 gl_FragColor=vec4(max(c,vec3(0.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),composite);quad.frustumCulled=false;scene.add(quad)
 function pass(material,destination){quad.material=material;renderer.setRenderTarget(destination);renderer.render(scene,camera)}
 let last=performance.now(),strength=0
 return {enabled:true,get active(){return this.enabled&&!failed},render(world,view){
  const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now
  if(!this.active){strength=0;renderer.setRenderTarget(null);renderer.render(world,view);return}
  renderer.getDrawingBufferSize(size)
  if(target.width!==size.x||target.height!==size.y){target.setSize(size.x,size.y);for(const t of [bright,ping,blurred])t.setSize(Math.max(1,Math.ceil(size.x/4)),Math.max(1,Math.ceil(size.y/4)))}
  renderer.setRenderTarget(target);renderer.clear();renderer.render(world,view)
  pass(extract,bright)
  let source=bright.texture
  for(const radius of [1.5,3.0]){
   blur.uniforms.source.value=source;blur.uniforms.stepUV.value.set(radius/bright.width,0);pass(blur,ping)
   blur.uniforms.source.value=ping.texture;blur.uniforms.stepUV.value.set(0,radius/bright.height);pass(blur,blurred);source=blurred.texture
  }
  strength+=(.055-strength)*(1-Math.exp(-dt*7));composite.uniforms.strength.value=strength
  pass(composite,null)
 },dispose(){for(const t of [target,bright,ping,blurred])t.dispose();quad.geometry.dispose();extract.dispose();blur.dispose();composite.dispose()}}
}
