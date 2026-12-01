// No smoothing: retain normal relative mouse movement unchanged.
export function createMouseInput(){
 let first=true,recent=20,lastTime=0
 return {reset(){first=true;recent=20;lastTime=0},read(x,y,time){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(time))return null
  if(first){first=false;lastTime=time;return null}
  const gap=time-lastTime;lastTime=time
  const magnitude=Math.hypot(x,y)
  // Pointer-lock transitions and some browsers can emit a screen-sized jump.
  const abnormal=magnitude>1600||(gap<100&&magnitude>Math.max(320,recent*12))
  if(abnormal)return null
  recent=recent*.65+Math.min(magnitude,200)*.35
  return {x,y}
 }}
}
