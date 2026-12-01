const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d')
const player={x:0,y:0,radius:17,speed:260,angle:-Math.PI/2},keys=new Set()
const npc={x:0,y:0,radius:19,hp:5,maxHp:5,flash:0}
const pointer={x:0,y:0,active:false}
canvas.addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=true})
canvas.addEventListener('pointerleave',()=>{pointer.active=false})
const attack={active:false,time:0,duration:.38,angle:0,held:false,hit:false}
function startAttack(){attack.active=true;attack.time=0;attack.angle=player.angle;attack.hit=false}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function swordPose(time){
 if(time<.09)return {rotation:-.8*smooth(time/.09),reach:-3*smooth(time/.09)}
 if(time<.21){const t=(time-.09)/.12;return {rotation:-.8+2.2*(1-(1-t)**3),reach:-3+8*Math.sin(t*Math.PI/2)}}
 const t=smooth((time-.21)/.17);return {rotation:1.4*(1-t),reach:5*(1-t)}
}
canvas.addEventListener('pointerdown',event=>{
 if(event.button!==0||document.hidden)return
 event.preventDefault();pointer.x=event.clientX;pointer.y=event.clientY;pointer.active=true
 if(Math.hypot(pointer.x-player.x,pointer.y-player.y)>2)player.angle=Math.atan2(pointer.y-player.y,pointer.x-player.x)
 attack.held=true;if(!attack.active)startAttack()
})
addEventListener('pointerup',event=>{if(event.button===0)attack.held=false})
addEventListener('pointercancel',()=>{attack.held=false})
let width=0,height=0,last=performance.now(),initialized=false
function resize(){
 width=innerWidth;height=innerHeight
 const dpr=Math.min(devicePixelRatio||1,2)
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)
 npc.x=width/2;npc.y=height/2
 if(!initialized){player.x=width/2-125;player.y=height/2;initialized=true}
 keepInside()
}
function keepInside(){
 player.x=Math.max(Math.min(player.radius,width/2),Math.min(width-player.radius,player.x))
 player.y=Math.max(Math.min(player.radius,height/2),Math.min(height-player.radius,player.y))
}
const movementKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
addEventListener('keydown',event=>{if(movementKeys.has(event.code)){event.preventDefault();keys.add(event.code)}})
addEventListener('keyup',event=>keys.delete(event.code))
addEventListener('blur',()=>{keys.clear();attack.active=false;attack.held=false})
document.addEventListener('visibilitychange',()=>{keys.clear();attack.active=false;attack.held=false;last=performance.now()})
addEventListener('resize',resize)
function drawWoodenSword(){
 const pose=attack.active?swordPose(attack.time):{rotation:0,reach:0}
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle+pose.rotation);ctx.translate(12+pose.reach,13)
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
function drawSlash(){
 if(!attack.active||attack.time<.09||attack.time>.27)return
 const t=Math.min(1,(attack.time-.09)/.12),end=player.angle-.8+2.2*(1-(1-t)**3)
 ctx.save();ctx.translate(player.x,player.y);ctx.lineCap='round'
 for(let i=0;i<3;i++){
  ctx.beginPath();ctx.arc(0,0,52+i*3,end-.5-Math.min(1,t)*.45,end-.03)
  ctx.strokeStyle=`rgba(181,132,66,${(.18-i*.04)*Math.min(1,(.27-attack.time)/.06)})`;ctx.lineWidth=5-i;ctx.stroke()
 }
 ctx.restore()
}
function drawNpc(){
 ctx.save();ctx.globalAlpha=npc.hp>0?1:.3
 ctx.beginPath();ctx.arc(npc.x,npc.y,npc.radius,0,Math.PI*2);ctx.fillStyle=npc.flash>0?'#e7a49b':'#a9544c';ctx.fill()
 const barWidth=58,left=npc.x-barWidth/2,top=npc.y-npc.radius-15
 ctx.fillStyle='#e9e9e9';ctx.beginPath();ctx.roundRect(left,top,barWidth,6,3);ctx.fill()
 if(npc.hp>0){ctx.fillStyle='#69a36d';ctx.beginPath();ctx.roundRect(left,top,barWidth*npc.hp/npc.maxHp,6,3);ctx.fill()}
 ctx.fillStyle='#555';ctx.font='11px Arial';ctx.textAlign='center';ctx.fillText(npc.hp+'/'+npc.maxHp,npc.x,top-5);ctx.restore()
}
function segmentDistance(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
function updateCombat(dt,previousAngle){
 npc.flash=Math.max(0,npc.flash-dt)
 if(!attack.active||attack.hit||npc.hp<=0||attack.time<.09||attack.time-dt>.21)return
 // Sweep the blade through the frame, including any player-controlled turn.
 const from=Math.max(.09,attack.time-dt),to=Math.min(.21,attack.time),angleDelta=Math.atan2(Math.sin(player.angle-previousAngle),Math.cos(player.angle-previousAngle))
 for(let i=0;i<=12;i++){
  const fraction=i/12,t=from+(to-from)*fraction,pose=swordPose(t),angle=previousAngle+angleDelta*fraction+pose.rotation,c=Math.cos(angle),s=Math.sin(angle)
  const base=12+pose.reach
  const ax=player.x+c*(base+9)-s*13,ay=player.y+s*(base+9)+c*13
  const bx=player.x+c*(base+48)-s*13,by=player.y+s*(base+48)+c*13
  if(segmentDistance(npc.x,npc.y,ax,ay,bx,by)<=npc.radius+4){npc.hp=Math.max(0,npc.hp-1);npc.flash=.14;attack.hit=true;break}
 }
}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(Math.max(0,(now-last)/1000),.05);last=now
 const previousAngle=player.angle
 if(!document.hidden){
  if(attack.active){attack.time+=dt;if(attack.time>=attack.duration){attack.active=false;attack.time=0}}
  let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  let y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
  const length=Math.hypot(x,y)
  if(length){if(!pointer.active)player.angle=Math.atan2(y,x);player.x+=x/length*player.speed*dt;player.y+=y/length*player.speed*dt;keepInside()}
 }
 if(pointer.active&&Math.hypot(pointer.x-player.x,pointer.y-player.y)>2)player.angle=Math.atan2(pointer.y-player.y,pointer.x-player.x)
 if(!document.hidden&&attack.held&&!attack.active)startAttack()
 if(!document.hidden)updateCombat(dt,previousAngle)
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,width,height)
 drawNpc()
 drawSlash()
 ctx.beginPath();ctx.arc(player.x,player.y,player.radius,0,Math.PI*2);ctx.fillStyle='#252525';ctx.fill()
 drawWoodenSword()
}
resize();requestAnimationFrame(frame)
