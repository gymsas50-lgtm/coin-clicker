import * as THREE from './vendor/three.module.js'
export function createShift(scene,sun,ambient){
 const key='night-watch-shift-v1',duration=720
 let elapsed=0
 try{const s=JSON.parse(localStorage.getItem(key));if(Number.isFinite(s?.elapsed)&&s.elapsed>=0)elapsed=s.elapsed}catch{}
 let saveTimer=0
 const flashlight=new THREE.SpotLight(0xffffff,0,25,.42,.55,1.5)
 flashlight.castShadow=true;flashlight.shadow.mapSize.set(512,512);flashlight.shadow.normalBias=.02;scene.add(flashlight,flashlight.target)
 let enabled=false
 function save(){try{localStorage.setItem(key,JSON.stringify({elapsed}))}catch{}}
 addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 const night=new THREE.Color(0x282828),day=new THREE.Color(0xaaaaaa),sky=new THREE.Color()
 return {toggleLight(){enabled=!enabled},update(dt,active,origin,direction){
  if(active){elapsed+=dt;saveTimer+=dt;if(saveTimer>=5){save();saveTimer=0}}
  // Begin at 21:00. One full game day lasts twelve active minutes.
  const hour=(21+elapsed/duration*24)%24
  const daylight=THREE.MathUtils.smoothstep(Math.sin((hour-6)/24*Math.PI*2),-.12,.35)
  ambient.intensity=.6+daylight*1.6;sun.intensity=.35+daylight*1.8
  const angle=(hour-6)/24*Math.PI*2;sun.position.set(Math.cos(angle)*30,Math.max(8,Math.sin(angle)*40),12)
  sky.copy(night).lerp(day,daylight);scene.background=sky;scene.fog.color.copy(sky)
  flashlight.position.copy(origin);flashlight.target.position.copy(origin).addScaledVector(direction,15);flashlight.intensity=enabled?28:0
 },get day(){return Math.floor(elapsed/duration)+1}}
}
