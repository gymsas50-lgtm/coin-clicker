const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d')
const player={x:0,y:0,radius:17,speed:260,angle:-Math.PI/2},keys=new Set()
const pointer={x:0,y:0,active:false}
canvas.addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=true})
canvas.addEventListener('pointerleave',()=>{pointer.active=false})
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
function drawWoodenSword(){
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle);ctx.translate(12,13)
 ctx.lineJoin='round';ctx.lineWidth=1.5;ctx.strokeStyle='#654222'
 // Carved wooden blade with a broad bevel and a rounded point.
 ctx.beginPath();ctx.moveTo(9,-4);ctx.lineTo(40,-4);ctx.lineTo(48,0);ctx.lineTo(40,4);ctx.lineTo(9,4);ctx.closePath();ctx.fillStyle='#c39459';ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.moveTo(10,-3);ctx.lineTo(39,-3);ctx.lineTo(46,0);ctx.lineTo(10,0);ctx.closePath();ctx.fillStyle='#dfb47b';ctx.fill()
 ctx.strokeStyle='#ae7c43';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(15,1.8);ctx.lineTo(37,1.4);ctx.moveTo(21,-1.7);ctx.lineTo(35,-1.4);ctx.stroke()
 ctx.fillStyle='#886033';ctx.strokeStyle='#5f4023';ctx.lineWidth=1.5
 ctx.beginPath();ctx.roundRect(5,-10,5,20,2);ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.roundRect(-8,-3,13,6,1.5);ctx.fillStyle='#9b6b37';ctx.fill();ctx.stroke()
 ctx.strokeStyle='#694725';ctx.lineWidth=1;for(let x=-5;x<4;x+=3){ctx.beginPath();ctx.moveTo(x,-2);ctx.lineTo(x+1,2);ctx.stroke()}
 ctx.beginPath();ctx.arc(-9,0,3.5,0,Math.PI*2);ctx.fillStyle='#80562d';ctx.fill();ctx.stroke()
 // Small matching hand grips the hilt.
 ctx.beginPath();ctx.arc(-1,0,4.5,0,Math.PI*2);ctx.fillStyle='#383838';ctx.fill()
 ctx.restore()
}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(Math.max(0,(now-last)/1000),.05);last=now
 if(!document.hidden){
  let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  let y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
  const length=Math.hypot(x,y)
  if(length){if(!pointer.active)player.angle=Math.atan2(y,x);player.x+=x/length*player.speed*dt;player.y+=y/length*player.speed*dt;keepInside()}
 }
 if(pointer.active&&Math.hypot(pointer.x-player.x,pointer.y-player.y)>2)player.angle=Math.atan2(pointer.y-player.y,pointer.x-player.x)
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,width,height)
 ctx.beginPath();ctx.arc(player.x,player.y,player.radius,0,Math.PI*2);ctx.fillStyle='#252525';ctx.fill()
 drawWoodenSword()
}
resize();requestAnimationFrame(frame)
