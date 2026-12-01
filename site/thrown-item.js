// Small swept-by-substeps sphere collider for thrown inventory objects.
export function stepThrownItem(state,dt,solids){
 if(state.sleeping)return
 const radius=.17,steps=Math.max(1,Math.ceil(Math.min(dt,.1)*120)),step=Math.min(dt,.1)/steps
 for(let i=0;i<steps;i++){
  state.vy-=18*step;let grounded=false
  for(const axis of ['x','z','y']){
   const velocity='v'+axis,old=state[axis];state[axis]+=state[velocity]*step
   for(const b of solids){
    if(state.x+radius<=b.minX||state.x-radius>=b.maxX||state.y+radius<=b.minY||state.y-radius>=b.maxY||state.z+radius<=b.minZ||state.z-radius>=b.maxZ)continue
    const min=b['min'+axis.toUpperCase()],max=b['max'+axis.toUpperCase()]
    state[axis]=state[velocity]>0?min-radius:max+radius
    if(axis==='y'&&state[velocity]<0){grounded=true;state.vx*=.76;state.vz*=.76;state.vy=Math.abs(state.vy)>.9?-state.vy*.25:0}
    else state[velocity]*=-.3
   }
   if(!Number.isFinite(state[axis])){state[axis]=old;state[velocity]=0}
  }
  state.rx+=state.sx*step;state.ry+=state.sy*step;state.rz+=state.sz*step
  const damping=Math.exp(-step*(grounded?9:.25));state.sx*=damping;state.sy*=damping;state.sz*=damping
  if(grounded&&Math.hypot(state.vx,state.vz)<.18&&Math.abs(state.vy)<.1){state.sleeping=true;state.vx=state.vy=state.vz=state.sx=state.sy=state.sz=0;break}
 }
}
