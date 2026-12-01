import * as THREE from './vendor/three.module.js'
export function createPost(renderer){
 let failed=false
 renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
  failed=true
  console.error('Shader error; using direct rendering.',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment))
 }
 const size=new THREE.Vector2();renderer.getDrawingBufferSize(size)
 const target=new THREE.WebGLRenderTarget(size.x,size.y,{type:renderer.extensions.has('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType,depthBuffer:true})
 // The default canvas antialiasing does not cover an off-screen render target.
 // Request real multisample AA for the scene before post-processing.
 target.samples=Math.min(4,renderer.capabilities.maxSamples||0)
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{image:{value:target.texture},pixel:{value:new THREE.Vector2(1/size.x,1/size.y)},enabled:{value:1},sunUV:{value:new THREE.Vector2(.5,.5)},sunOn:{value:0},aspect:{value:1}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 vUv;uniform sampler2D image;uniform vec2 pixel;uniform float enabled;uniform vec2 sunUV;uniform float sunOn;uniform float aspect;
 float postLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 void main(){
  vec3 c=texture2D(image,vUv).rgb;
  if(enabled>.5){
   vec3 n=texture2D(image,vUv+vec2(0.,pixel.y)).rgb,s=texture2D(image,vUv-vec2(0.,pixel.y)).rgb,e=texture2D(image,vUv+vec2(pixel.x,0.)).rgb,w=texture2D(image,vUv-vec2(pixel.x,0.)).rgb;
   float edge=max(max(postLuma(n),postLuma(s)),max(postLuma(e),postLuma(w)))-min(min(postLuma(n),postLuma(s)),min(postLuma(e),postLuma(w)));
   c=mix(c,(n+s+e+w)*.25,smoothstep(.10,.60,edge)*.18);
   vec3 glow=vec3(0.);
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec3 sampleColor=texture2D(image,vUv+vec2(float(x),float(y))*pixel*4.).rgb;
    glow+=sampleColor*smoothstep(1.0,2.5,postLuma(sampleColor));
   }
   c+=glow/9.*.065;
   if(sunOn>.5){
    vec3 source=texture2D(image,clamp(sunUV,vec2(.001),vec2(.999))).rgb;
    float visibleSun=smoothstep(1.5,2.6,postLuma(source));
    vec2 delta=(sunUV-vUv)/16.0;
    vec2 uv=vUv;vec3 rays=vec3(0.);float decay=1.;
    for(int i=0;i<16;i++){
     uv+=delta;vec3 tap=texture2D(image,uv).rgb;
     rays+=max(tap-vec3(1.2),vec3(0.))*decay;decay*=.94;
    }
    vec2 distanceUV=(vUv-sunUV)*vec2(aspect,1.);
    float halo=exp(-length(distanceUV)*15.0);
    c+=(rays*.065+vec3(1.,.83,.60)*halo*.35)*visibleSun;
   }
   float l=postLuma(c);c=mix(vec3(l),c,1.045);
   c=max(vec3(0.),(c-.18)*1.025+.18);
   vec2 p=vUv*2.-1.;c*=1.-.065*smoothstep(.35,1.7,dot(p,p));
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);quad.frustumCulled=false;scene.add(quad)
 return {enabled:true,get active(){return this.enabled&&!failed},render(world,view,sunDirection,daylight=true){
  if(!this.active){renderer.setRenderTarget(null);renderer.render(world,view);return}
  if(sunDirection){
   view.updateMatrixWorld();const dir=sunDirection.clone().normalize()
   const forward=new THREE.Vector3();view.getWorldDirection(forward)
   const source=view.position.clone().addScaledVector(dir,1000).project(view)
   material.uniforms.sunUV.value.set(source.x*.5+.5,source.y*.5+.5)
   material.uniforms.sunOn.value=daylight&&forward.dot(dir)>0&&Math.abs(source.x)<.98&&Math.abs(source.y)<.98?1:0
  }
  material.uniforms.aspect.value=view.aspect
  renderer.getDrawingBufferSize(size)
  if(target.width!==size.x||target.height!==size.y){target.setSize(size.x,size.y);material.uniforms.pixel.value.set(1/size.x,1/size.y)}
  material.uniforms.enabled.value=this.enabled?1:0
  renderer.setRenderTarget(target);renderer.clear();renderer.render(world,view);renderer.setRenderTarget(null);renderer.render(scene,camera)
 },dispose(){target.dispose();quad.geometry.dispose();material.dispose()}}
}
