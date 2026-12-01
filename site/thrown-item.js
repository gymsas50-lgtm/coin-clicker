// Substepped swept axis collisions. Touching a floor must not count as side penetration.
export function stepThrownItem(state,dt,solids,floorAt=()=>null){
 const radius=.195,epsilon=1e-5
 const bounce=()=>{state.vx*=.76;state.vz*=.76;state.vy=Math.abs(state.vy)>.9?Math.abs(state.vy)*.25:0}
 // Also recover old saved drops that ended up inside a solid terrain chunk.
 const savedFloor=floorAt(state.x,state.z)
 if(Number.isFinite(savedFloor)&&state.y<savedFloor+radius-epsilon){state.y=savedFloor+radius;state.vy=0;state.sleeping=false}
 if(state.sleeping)return
 const duration=Math.max(0,Math.min(dt,.1)),steps=Math.max(1,Math.ceil(duration*180)),step=duration/steps
 for(let i=0;i<steps;i++){
  state.vy-=18*step;let grounded=false
  for(const axis of ['x','z','y']){
   const velocity='v'+axis,old=state[axis],delta=state[velocity]*step
   if(Math.abs(delta)<1e-12)continue
   let next=old+delta,hit=false
   for(const b of solids){
    // Only overlap in the two OTHER axes; tolerate exact floor contact.
    if(['x','y','z'].some(other=>other!==axis&&(state[other]+radius<=b['min'+other.toUpperCase()]+epsilon||state[other]-radius>=b['max'+other.toUpperCase()]-epsilon)))continue
    const low=b['min'+axis.toUpperCase()]-radius,high=b['max'+axis.toUpperCase()]+radius
    if(delta>0&&old<=low+epsilon&&next>=low){next=Math.min(next,low);hit=true}
    else if(delta<0&&old>=high-epsilon&&next<=high){next=Math.max(next,high);hit=true}
   }
   state[axis]=next
   if(hit){if(axis==='y'&&delta<0){grounded=true;bounce()}else state[velocity]*=-.3}
  }
  // Terrain height is deterministic, so ground contact works even at streaming boundaries.
  const floor=floorAt(state.x,state.z)
  if(Number.isFinite(floor)&&state.y<floor+radius){state.y=floor+radius;if(state.vy<0){grounded=true;bounce()}}
  state.rx+=state.sx*step;state.ry+=state.sy*step;state.rz+=state.sz*step
  const damping=Math.exp(-step*(grounded?9:.25));state.sx*=damping;state.sy*=damping;state.sz*=damping
  if(grounded&&Math.hypot(state.vx,state.vz)<.18&&Math.abs(state.vy)<.1){state.sleeping=true;state.vx=state.vy=state.vz=state.sx=state.sy=state.sz=0;break}
 }
}
