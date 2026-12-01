// Edited from https://www.myinstants.com/en/instant/footsteps-on-grass-10284/
// Eight isolated, filtered and level-matched footfalls; no looping recording.
export function createFootsteps(){
 let context,buffers=[],loading=false,lastX,lastZ,distanceWalked=0,lastSample=-1,left=false,wasGrounded=false
 const active=new Set()
 async function unlock(){try{
  if(!context){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;context=new AC()}
  if(context.state==='suspended')await context.resume()
  if(!buffers.length&&!loading){loading=true;try{buffers=await Promise.all(Array.from({length:8},async(_,i)=>{const r=await fetch(new URL(`./audio/grass-step-${i+1}.wav`,import.meta.url));if(!r.ok)throw Error('Missing footstep');return context.decodeAudioData(await r.arrayBuffer())}))}finally{loading=false}}
 }catch{}}
 addEventListener('pointerdown',unlock);addEventListener('keydown',unlock)
 function silence(){distanceWalked=0;for(const {gain} of active)gain.gain.setTargetAtTime(0,context.currentTime,.02)}
 addEventListener('blur',silence);document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 function step(crouched,speed,landing=false){
  if(!context||context.state!=='running'||!buffers.length)return
  let i=Math.floor(Math.random()*(buffers.length-1));if(i>=lastSample)i++;i%=buffers.length;lastSample=i
  const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner();source.buffer=buffers[i]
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
