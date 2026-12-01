const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d')
const player={x:0,y:0,radius:17,speed:260},keys=new Set()
let width=0,height=0,last=performance.now(),initialized=false
function resize(){
 width=innerWidth;height=innerHeight
 const dpr=Math.min(devicePixelRatio||1,2)
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)
 if(!initialized){player.x=width/2;player.y=height/2;initialized=true}
 keepInside()
}
function keepInside(){
 player.x=Math.max(Math.min(player.radius,width/2),Math.min(width-player.radius,player.x))
 player.y=Math.max(Math.min(player.radius,height/2),Math.min(height-player.radius,player.y))
}
const movementKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
addEventListener('keydown',event=>{if(movementKeys.has(event.code)){event.preventDefault();keys.add(event.code)}})
addEventListener('keyup',event=>keys.delete(event.code))
addEventListener('blur',()=>keys.clear())
document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now()})
addEventListener('resize',resize)
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(Math.max(0,(now-last)/1000),.05);last=now
 if(!document.hidden){
  let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  let y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
  const length=Math.hypot(x,y)
  if(length){player.x+=x/length*player.speed*dt;player.y+=y/length*player.speed*dt;keepInside()}
 }
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,width,height)
 ctx.beginPath();ctx.arc(player.x,player.y,player.radius,0,Math.PI*2);ctx.fillStyle='#252525';ctx.fill()
}
resize();requestAnimationFrame(frame)
