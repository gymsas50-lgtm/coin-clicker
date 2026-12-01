// Original procedural grass footsteps: sole impact, soft earth and grass rustle.
// No downloaded recordings or external audio assets.
export function createFootsteps(){
 let context,lastX,lastZ,distanceWalked=0,left=false,wasGrounded=false
 const active=new Set()
 async function unlock(){try{
  if(!context){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;context=new AC()}
  if(context.state==='suspended')await context.resume()

 }catch{}}
 addEventListener('pointerdown',unlock);addEventListener('keydown',unlock)
 function silence(){distanceWalked=0;for(const {gain} of active)gain.gain.setTargetAtTime(0,context.currentTime,.02)}
 addEventListener('blur',silence);document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 function step(crouched,speed,landing=false){
  if(!context||context.state!=='running')return
  const duration=.27+Math.random()*.055,rate=context.sampleRate,buffer=context.createBuffer(1,Math.ceil(rate*duration),rate),data=buffer.getChannelData(0)
  const weight=.88+Math.random()*.24,pitch=65+Math.random()*20
  let low=0,mid=0,previous=0
  for(let i=0;i<data.length;i++){
   const t=i/rate,noise=Math.random()*2-1
   low+=.035*(noise-low);mid+=.28*(noise-mid)
   const attack=1-Math.exp(-t*500),tail=Math.pow(Math.max(0,1-t/duration),2)
   const impact=(low*3.4+Math.sin(2*Math.PI*(pitch*t-24*t*t))*.18)*Math.exp(-t*35)*attack
   const rustle=(mid-previous*.45)*.26*(Math.exp(-t*15)+.35*Math.exp(-Math.pow((t-.09)/.05,2)))*attack
   data[i]=(impact+rustle)*tail*weight;previous=mid
  }
  const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner();source.buffer=buffer
  source.playbackRate.value=(crouched?.90:1)+(Math.random()-.5)*.08
  gain.gain.value=(crouched?.22:.43)*(.92+Math.random()*.16)*(landing?1.12:1)
  left=!left;pan.pan.value=left?-.09:.09
  source.connect(gain);gain.connect(pan);pan.connect(context.destination)
  const voice={source,gain};active.add(voice);source.onended=()=>{active.delete(voice);source.disconnect();gain.disconnect();pan.disconnect()};source.start()
 }
 return {update(dt,player,freeCamera,crouched){
  const distance=lastX===undefined?0:Math.hypot(player.x-lastX,player.z-lastZ);lastX=player.x;lastZ=player.z
  const speed=dt>0?distance/dt:0,allowed=!document.hidden&&document.hasFocus()&&!freeCamera
  const moving=allowed&&player.grounded&&speed>.15&&distance<1
  if(moving){
   if(!wasGrounded){step(crouched,speed,true);distanceWalked=0}
   distanceWalked+=distance
   const stride=crouched?.95:1.5
   if(distanceWalked>=stride){distanceWalked%=stride;step(crouched,speed)}
  }else if(player.grounded||!allowed){distanceWalked=0}
  wasGrounded=player.grounded
 }}
}
