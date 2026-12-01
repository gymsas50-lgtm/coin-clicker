import {createXp} from './xp.js'
import {createSnowAura} from './snow-aura.js'
import {createLogin} from './login.js'
import {createTester} from './tester.js'
import {createShop} from './shop.js'
import {createCoins} from './coins.js'
import {createStoneFloor} from './stone-floor.js'
const stoneFloor=createStoneFloor()
const snowAura=createSnowAura()
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d')
const player={x:0,y:0,radius:17,speed:260,angle:-Math.PI/2},keys=new Set()
const npc={x:0,y:0,radius:19,hp:5,maxHp:5,flash:0,displayHp:5,trailHp:5,trailDelay:0,hitTime:0,kickX:0,kickY:0,speed:95,respawnTimer:0}
const hitParticles=[],damageLabels=[],impactRings=[],corpses=[]
const pointer={x:0,y:0,active:false}
canvas.addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=true})
canvas.addEventListener('pointerleave',()=>{pointer.active=false})
const attack={active:false,time:0,duration:.38,angle:0,held:false,hit:false}
let tester=null
const shop=createShop(()=>{keys.clear();attack.active=false;attack.held=false;if(shop.opened)tester?.close()})
const xp=createXp(document.querySelector('#game-hud'))
document.querySelector('#game-hud').hidden=true
const login=createLogin(nickname=>{
 document.querySelector('#game-hud').hidden=false
 keys.clear();attack.active=false;attack.held=false
 if(nickname==='acedia')tester=createTester(amount=>shop.addCoins(amount),amount=>shop.addSnowflakes(amount),opened=>{keys.clear();attack.active=false;attack.held=false;if(opened)shop.close()},()=>({coins:shop.coins,snowflakes:shop.snowflakes,xp:xp.total}),amount=>xp.add(amount))
})
function isPaused(){return !login.entered||shop.opened||Boolean(tester?.opened)}
const coinDrops=createCoins(amount=>shop.addCoins(amount))
const snowflakeDrops=createCoins(amount=>shop.addSnowflakes(amount),{kind:'snowflake',min:0,max:3})
function startAttack(){attack.active=true;attack.time=0;attack.angle=player.angle;attack.hit=false}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function swordPose(time){
 if(time<.09)return {rotation:-.8*smooth(time/.09),reach:-3*smooth(time/.09)}
 if(time<.21){const t=(time-.09)/.12;return {rotation:-.8+2.2*(1-(1-t)**3),reach:-3+8*Math.sin(t*Math.PI/2)}}
 const t=smooth((time-.21)/.17);return {rotation:1.4*(1-t),reach:5*(1-t)}
}
canvas.addEventListener('pointerdown',event=>{
 if(event.button!==0||document.hidden||isPaused())return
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
 const firstSpawn=!initialized
 if(firstSpawn){player.x=width/2;player.y=height/2;initialized=true}
 keepInside()
 if(firstSpawn)spawnNpc()
 else{npc.x=Math.max(Math.min(35,width/2),Math.min(width-35,npc.x));npc.y=Math.max(Math.min(65,height/2),Math.min(height-35,npc.y))}
}
function keepInside(){
 player.x=Math.max(Math.min(player.radius,width/2),Math.min(width-player.radius,player.x))
 player.y=Math.max(Math.min(player.radius,height/2),Math.min(height-player.radius,player.y))
}
const movementKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
addEventListener('keydown',event=>{if(isPaused())return;if(movementKeys.has(event.code)){event.preventDefault();keys.add(event.code)}})
addEventListener('keyup',event=>keys.delete(event.code))
addEventListener('blur',()=>{keys.clear();attack.active=false;attack.held=false})
document.addEventListener('visibilitychange',()=>{keys.clear();attack.active=false;attack.held=false;last=performance.now()})
addEventListener('resize',resize)
function spawnNpc(){
 const left=Math.min(38,width/2),right=Math.max(left,width-38),top=Math.min(65,height/2),bottom=Math.max(top,height-38)
 const desiredDistance=Math.min(200,Math.hypot(width,height)*.35)
 let best=null,bestDistance=-1
 for(let i=0;i<50;i++){
  const x=left+Math.random()*(right-left),y=top+Math.random()*(bottom-top),distance=Math.hypot(x-player.x,y-player.y)
  if(distance>bestDistance){best={x,y};bestDistance=distance}
  if(distance>=desiredDistance){best={x,y};break}
 }
 npc.x=best.x;npc.y=best.y;npc.hp=npc.maxHp;npc.displayHp=npc.maxHp;npc.trailHp=npc.maxHp
 npc.flash=0;npc.hitTime=0;npc.kickX=0;npc.kickY=0;npc.trailDelay=0;npc.respawnTimer=0
}
function updateNpc(dt){
 if(npc.hp<=0){npc.respawnTimer=Math.max(0,npc.respawnTimer-dt);if(npc.respawnTimer<=0)spawnNpc();return}
 const dx=player.x-npc.x,dy=player.y-npc.y,distance=Math.hypot(dx,dy),stop=player.radius+npc.radius+2
 if(distance>stop){const movement=Math.min(distance-stop,npc.speed*dt*(npc.hitTime>.1?.3:1));npc.x+=dx/distance*movement;npc.y+=dy/distance*movement}
 else if(distance<player.radius+npc.radius&&distance>.001){const push=player.radius+npc.radius-distance;npc.x-=dx/distance*push;npc.y-=dy/distance*push}
 npc.x=Math.max(Math.min(npc.radius,width/2),Math.min(width-npc.radius,npc.x));npc.y=Math.max(Math.min(npc.radius,height/2),Math.min(height-npc.radius,npc.y))
}
function drawWoodenSword(){
 const pose=attack.active?swordPose(attack.time):{rotation:0,reach:0}
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle+pose.rotation);ctx.translate(12+pose.reach,13)
 const tin=shop.weapon==='tin',stone=shop.weapon==='stone'||tin,tip=shop.bladeTip
 ctx.lineJoin='round';ctx.lineWidth=1.5;ctx.strokeStyle=stone?'#50585f':'#654222'
 // Carved wooden blade with a broad bevel and a rounded point.
 ctx.beginPath();ctx.moveTo(9,-4);ctx.lineTo(tip-8,-4);ctx.lineTo(tip,0);ctx.lineTo(tip-8,4);ctx.lineTo(9,4);ctx.closePath();ctx.fillStyle=tin?'#a5b1b8':stone?'#858d95':'#c39459';ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.moveTo(10,-3);ctx.lineTo(tip-9,-3);ctx.lineTo(tip-2,0);ctx.lineTo(10,0);ctx.closePath();ctx.fillStyle=tin?'#e1e7eb':stone?'#b9c0c6':'#dfb47b';ctx.fill()
 ctx.strokeStyle=stone?'#626b74':'#ae7c43';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(15,1.8);ctx.lineTo(37,1.4);ctx.moveTo(21,-1.7);ctx.lineTo(35,-1.4);ctx.stroke()
 ctx.fillStyle='#886033';ctx.strokeStyle='#5f4023';ctx.lineWidth=1.5
 ctx.beginPath();ctx.roundRect(5,-10,5,20,2);ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.roundRect(-8,-3,13,6,1.5);ctx.fillStyle='#9b6b37';ctx.fill();ctx.stroke()
 ctx.strokeStyle='#694725';ctx.lineWidth=1;for(let x=-5;x<4;x+=3){ctx.beginPath();ctx.moveTo(x,-2);ctx.lineTo(x+1,2);ctx.stroke()}
 ctx.beginPath();ctx.arc(-9,0,3.5,0,Math.PI*2);ctx.fillStyle='#80562d';ctx.fill();ctx.stroke()
 // Small matching hand grips the hilt.
 ctx.beginPath();ctx.arc(-1,0,4.5,0,Math.PI*2);ctx.fillStyle='#383838';ctx.fill()
 if(shop.snowAura)snowAura.draw(ctx,shop.bladeTip)
 ctx.restore()
}
function drawSlash(){
 if(!attack.active||attack.time<.09||attack.time>.33)return
 const end=Math.min(.21,attack.time),start=Math.max(.09,end-.095)
 const fade=Math.min(1,(.33-attack.time)/.12)
 const stone=shop.weapon!=='wood',color=stone?'200,207,215':'202,153,84'
 // Sweep the complete blade segment, from the guard to the actual weapon tip.
 // Both ends follow the same pose and lateral offset as the rendered sword.
 function point(time,tip){
  const pose=swordPose(time),angle=player.angle+pose.rotation
  const x=12+pose.reach+(tip?shop.bladeTip:9)
  return {x:Math.cos(angle)*x-Math.sin(angle)*13,y:Math.sin(angle)*x+Math.cos(angle)*13}
 }
 ctx.save();ctx.translate(player.x,player.y)
 const steps=24
 for(let i=0;i<steps;i++){
  const t0=start+(end-start)*i/steps,t1=start+(end-start)*(i+1)/steps
  const a=point(t0,false),b=point(t0,true),c=point(t1,true),d=point(t1,false)
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath()
  ctx.fillStyle=`rgba(${color},${(.10+.48*(i+1)/steps)*fade})`;ctx.fill()
 }
 ctx.restore()
}

function emitHit(damage=1){
 let dx=npc.x-player.x,dy=npc.y-player.y,length=Math.hypot(dx,dy)||1;dx/=length;dy/=length
 npc.hitTime=.22;npc.kickX=dx*4;npc.kickY=dy*4;npc.trailDelay=.18
 const x=npc.x-dx*npc.radius*.7,y=npc.y-dy*npc.radius*.7
 for(let i=0;i<13;i++){const angle=Math.atan2(-dy,-dx)+(Math.random()-.5)*2.9,speed=45+Math.random()*100;hitParticles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,age:0,life:.2+Math.random()*.2,size:1.2+Math.random()*2.2})}
 damageLabels.push({x:npc.x+(Math.random()-.5)*14,y:npc.y-npc.radius-24,age:0,life:.65,damage})
 impactRings.push({x,y,age:0,life:.22})
}
function updateHitEffects(dt){
 npc.hitTime=Math.max(0,npc.hitTime-dt)
 npc.displayHp+=(npc.hp-npc.displayHp)*(1-Math.exp(-dt*22))
 if(Math.abs(npc.hp-npc.displayHp)<.001)npc.displayHp=npc.hp
 npc.trailDelay=Math.max(0,npc.trailDelay-dt)
 if(npc.trailDelay===0)npc.trailHp+=(npc.hp-npc.trailHp)*(1-Math.exp(-dt*8))
 if(Math.abs(npc.hp-npc.trailHp)<.001)npc.trailHp=npc.hp
 for(let i=hitParticles.length-1;i>=0;i--){const p=hitParticles[i];p.age+=dt;if(p.age>=p.life){hitParticles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*5);p.vy*=Math.exp(-dt*5)}
 for(const list of [damageLabels,impactRings])for(let i=list.length-1;i>=0;i--){list[i].age+=dt;if(list[i].age>=list[i].life)list.splice(i,1)}
}
function drawCorpses(){
 ctx.save();ctx.fillStyle='#b98783'
 for(const corpse of corpses){ctx.beginPath();ctx.arc(corpse.x,corpse.y,corpse.radius,0,Math.PI*2);ctx.fill()}
 ctx.restore()
}
function drawNpc(){
 if(npc.hp<=0)return
 ctx.save()
 const hit=npc.hitTime/.22,shake=Math.sin(hit*Math.PI*5)*hit*1.8
 ctx.translate(npc.x+npc.kickX*hit+shake,npc.y+npc.kickY*hit)
 ctx.scale(1+.10*hit,1-.08*hit)
 ctx.beginPath();ctx.arc(0,0,npc.radius,0,Math.PI*2);ctx.fillStyle=npc.flash>0?'#f5d8be':'#bd4b47';ctx.fill();ctx.restore()
 // Health stays anchored and legible while the body reacts to the hit.
 const barWidth=64,left=npc.x-barWidth/2,top=npc.y-npc.radius-16
 ctx.save();ctx.fillStyle='#eaecea';ctx.beginPath();ctx.rect(left,top,barWidth,7);ctx.fill()
 ctx.save();ctx.beginPath();ctx.rect(left,top,barWidth,7);ctx.clip()
 ctx.fillStyle='#e9b467';ctx.fillRect(left,top,barWidth*npc.trailHp/npc.maxHp,7)
 ctx.fillStyle=npc.hp<=1?'#c86559':npc.hp<=2?'#bd9b52':'#69a36d';ctx.fillRect(left,top,barWidth*npc.displayHp/npc.maxHp,7)
 for(let i=1;i<npc.maxHp;i++){ctx.fillStyle='rgba(255,255,255,.48)';ctx.fillRect(left+barWidth*i/npc.maxHp-.5,top,1,7)}
 ctx.restore();ctx.fillStyle='#555';ctx.font='11px Arial';ctx.textAlign='center';ctx.fillText(npc.hp+'/'+npc.maxHp,npc.x,top-6);ctx.restore()
}
function drawHitEffects(){
 ctx.save()
 for(const ring of impactRings){const t=ring.age/ring.life;ctx.globalAlpha=(1-t)*.65;ctx.strokeStyle='#c59756';ctx.lineWidth=2*(1-t)+.5;ctx.beginPath();ctx.arc(ring.x,ring.y,4+t*19,0,Math.PI*2);ctx.stroke()}
 for(const p of hitParticles){const t=p.age/p.life;ctx.globalAlpha=1-t;ctx.fillStyle=t<.3?'#eac78c':'#b7884e';ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-t*.6),0,Math.PI*2);ctx.fill()}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 16px Arial'
 for(const label of damageLabels){const t=label.age/label.life;ctx.globalAlpha=Math.min(1,(1-t)*3);ctx.fillStyle='#a9453f';ctx.fillText('−'+label.damage,label.x,label.y-27*(1-(1-t)**2))}
 ctx.restore()
}
function segmentDistance(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
function updateCombat(dt,previousAngle,attackDt=dt){
 npc.flash=Math.max(0,npc.flash-dt)
 if(!attack.active||attack.hit||npc.hp<=0||attack.time<.09||attack.time-attackDt>.21)return
 // Sweep the blade through the frame, including any player-controlled turn.
 const from=Math.max(.09,attack.time-attackDt),to=Math.min(.21,attack.time),angleDelta=Math.atan2(Math.sin(player.angle-previousAngle),Math.cos(player.angle-previousAngle))
 for(let i=0;i<=12;i++){
  const fraction=i/12,t=from+(to-from)*fraction,pose=swordPose(t),angle=previousAngle+angleDelta*fraction+pose.rotation,c=Math.cos(angle),s=Math.sin(angle)
  const base=12+pose.reach
  const ax=player.x+c*(base+9)-s*13,ay=player.y+s*(base+9)+c*13
  const bx=player.x+c*(base+shop.bladeTip)-s*13,by=player.y+s*(base+shop.bladeTip)+c*13
  if(segmentDistance(npc.x,npc.y,ax,ay,bx,by)<=npc.radius+4){const damage=Math.min(npc.hp,shop.damage);npc.hp=Math.max(0,npc.hp-damage);npc.flash=.10;emitHit(damage);if(npc.hp===0){xp.add(1+Math.floor(Math.random()*2));npc.respawnTimer=1.2;corpses.push({x:npc.x,y:npc.y,radius:npc.radius});coinDrops.drop(npc.x,npc.y);snowflakeDrops.drop(npc.x,npc.y)};attack.hit=true;break}
 }
}
function drawFloor(){stoneFloor.draw(ctx,width,height)}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(Math.max(0,(now-last)/1000),.05);last=now
 const previousAngle=player.angle
 if(!document.hidden&&!isPaused()){
  if(attack.active){attack.time+=dt*shop.attackRate;if(attack.time>=attack.duration){attack.active=false;attack.time=0}}
  let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  let y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
  const length=Math.hypot(x,y)
  if(length){if(!pointer.active)player.angle=Math.atan2(y,x);player.x+=x/length*player.speed*dt;player.y+=y/length*player.speed*dt;keepInside()}
 }
 if(!isPaused()&&pointer.active&&Math.hypot(pointer.x-player.x,pointer.y-player.y)>2)player.angle=Math.atan2(pointer.y-player.y,pointer.x-player.x)
 if(!document.hidden&&!isPaused()&&attack.held&&!attack.active)startAttack()
 if(!document.hidden&&!isPaused()){updateNpc(dt);updateCombat(dt,previousAngle,dt*shop.attackRate);updateHitEffects(dt);coinDrops.update(dt,player);snowflakeDrops.update(dt,player);snowAura.update(dt)}
 drawFloor()
 drawCorpses()
 coinDrops.draw(ctx)
 snowflakeDrops.draw(ctx)
 drawNpc()
 drawSlash()
 ctx.beginPath();ctx.arc(player.x,player.y,player.radius,0,Math.PI*2);ctx.fillStyle='#252525';ctx.fill()
 drawWoodenSword()
 drawHitEffects()
}
resize();requestAnimationFrame(frame)
