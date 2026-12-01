// Source: https://www.myinstants.com/en/instant/footsteps-on-grass-10284/
export function createFootsteps(){
 let context,gain,source,buffer,loading=false,moving=false,lastX,lastZ
 async function unlock(){
  try{
   if(!context){const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;context=new AudioContext();gain=context.createGain();gain.gain.value=0;gain.connect(context.destination)}
   if(context.state==='suspended')await context.resume()
   if(!buffer&&!loading){loading=true;try{const response=await fetch(new URL('./audio/footsteps-on-grass.mp3',import.meta.url));if(!response.ok)throw Error('Footsteps unavailable');buffer=await context.decodeAudioData(await response.arrayBuffer())}finally{loading=false}}
  }catch{ /* Audio is optional; retry after the next user interaction. */ }
 }
 addEventListener('pointerdown',unlock);addEventListener('keydown',unlock)
 function silence(){moving=false;if(gain&&context){gain.gain.cancelScheduledValues(context.currentTime);gain.gain.setTargetAtTime(0,context.currentTime,.025)}}
 addEventListener('blur',silence);document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 return {update(dt,player,freeCamera,crouched){
  const distance=lastX===undefined?0:Math.hypot(player.x-lastX,player.z-lastZ);lastX=player.x;lastZ=player.z
  const speed=dt>0?distance/dt:0
  moving=!document.hidden&&document.hasFocus()&&!freeCamera&&player.grounded&&speed>.15&&distance<1
  if(!context||!buffer||context.state!=='running')return
  if(moving&&!source){source=context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);source.start()}
  if(!source)return
  const volume=moving?(crouched?.13:.30):0
  gain.gain.setTargetAtTime(volume,context.currentTime,moving?.035:.025)
  source.playbackRate.setTargetAtTime(Math.max(.75,Math.min(1.4,.85+speed*.065)),context.currentTime,.08)
  if(!moving&&gain.gain.value<.001){source.stop();source.disconnect();source=null}
 }}
}
