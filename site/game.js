import {drawSword} from './sword-art.js'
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
const player={x:0,y:0,radius:17,speed:260,angle:-Math.PI/2,hp:5,maxHp:5,invulnerable:0},keys=new Set()
const death={remaining:0,sword:null}
const npcs=[]
function npcLimit(){return Math.min(15,5+Math.floor((xp.level-1)/5))}
function spawnInterval(){const factor=.9**Math.floor((xp.level-1)/2);return {min:Math.max(.25,3*factor),max:Math.max(.25,6*factor)}}
function randomSpawnDelay(){const interval=spawnInterval();return interval.min+Math.random()*(interval.max-interval.min)}
let spawnTimer=0
function npcMaxHp(){return 5+Math.floor(xp.level/3)}
function newNpc(){const hp=npcMaxHp();return {x:0,y:0,radius:19,hp,maxHp:hp,flash:0,displayHp:hp,trailHp:hp,trailDelay:0,hitTime:0,kickX:0,kickY:0,speed:95}}
const hitParticles=[],damageLabels=[],impactRings=[],corpses=[]
const pointer={x:0,y:0,active:false}
canvas.addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=true})
canvas.addEventListener('pointerleave',()=>{pointer.active=false})
const attack={active:false,time:0,duration:.38,angle:0,held:false,hit:false}
let tester=null,showHitboxes=false
const shop=createShop(()=>{keys.clear();attack.active=false;attack.held=false;if(shop.opened)tester?.close()})
const xp=createXp(document.querySelector('#game-hud'))
spawnTimer=randomSpawnDelay()
function gainXp(amount){
 const previousLevel=xp.level
 xp.add(amount)
 if(xp.level!==previousLevel)spawnTimer=Math.min(spawnTimer,randomSpawnDelay())
 const maxHp=npcMaxHp()
 for(const npc of npcs){
  if(npc.hp<=0)continue
  const bonus=maxHp-npc.maxHp
  if(bonus>0){npc.maxHp=maxHp;npc.hp+=bonus;npc.displayHp+=bonus;npc.trailHp+=bonus}
 }
}
const health=document.createElement('div');health.id='player-health';document.querySelector('#game-hud').append(health)
function refreshHealth(){health.textContent=player.hp+'/'+player.maxHp;health.setAttribute('aria-label','Health '+player.hp+' of '+player.maxHp)}
function resetArena(){death.remaining=0;death.sword=null;player.hp=player.maxHp;player.invulnerable=1.5;player.x=width/2;player.y=height/2;keepInside();npcs.length=0;corpses.length=0;hitParticles.length=0;damageLabels.length=0;impactRings.length=0;coinDrops.clear();snowflakeDrops.clear();spawnTimer=randomSpawnDelay();keys.clear();attack.active=false;attack.held=false;refreshHealth()}
function die(){
 if(death.remaining>0)return
 const pose=attack.active?swordPose(attack.time):{rotation:0,reach:0},angle=player.angle+pose.rotation
 death.remaining=3;death.sword={x:player.x+Math.cos(angle)*(12+pose.reach)-Math.sin(angle)*13,y:player.y+Math.sin(angle)*(12+pose.reach)+Math.cos(angle)*13,angle,vx:Math.cos(angle)*95,vy:Math.sin(angle)*95,z:13,vz:65,bounces:0,landed:false,spin:5,weapon:shop.weapon,twin:shop.weapon==='atomic'}
 npcs.length=0;corpses.length=0;hitParticles.length=0;damageLabels.length=0;impactRings.length=0;coinDrops.clear();snowflakeDrops.clear();keys.clear();attack.active=false;attack.held=false
}
function hurtPlayer(){if(death.remaining>0||player.invulnerable>0)return;player.hp=Math.max(0,player.hp-1);player.invulnerable=.85;refreshHealth();if(player.hp===0)die()}
function updateDeath(dt){
 if(death.remaining<=0)return
 death.remaining=Math.max(0,death.remaining-dt)
 const sword=death.sword
 if(sword&&!sword.landed){
  sword.x+=sword.vx*dt;sword.y+=sword.vy*dt;sword.angle+=sword.spin*dt
  sword.x=Math.max(22,Math.min(Math.max(22,width-55),sword.x));sword.y=Math.max(22,Math.min(Math.max(22,height-22),sword.y))
  sword.vz-=460*dt;sword.z+=sword.vz*dt
  const friction=Math.exp(-dt*2);sword.vx*=friction;sword.vy*=friction
  if(sword.z<=0){sword.z=0;if(sword.bounces===0){sword.bounces++;sword.vz=Math.abs(sword.vz)*.22;sword.vx*=.45;sword.vy*=.45;sword.spin*=.3}else{sword.landed=true;sword.vz=0;sword.vx=0;sword.vy=0;sword.spin=0}}
 }
 if(death.remaining===0)resetArena()
}
function drawDeathSword(){
 if(!death.sword)return
 const sword=death.sword
 ctx.save();ctx.translate(sword.x,sword.y+3);ctx.rotate(sword.angle);ctx.globalAlpha=.19/(1+sword.z*.035);ctx.fillStyle='#171717';ctx.beginPath();ctx.ellipse(17,0,28,4,0,0,Math.PI*2);ctx.fill();ctx.restore()
 ctx.save();ctx.translate(sword.x,sword.y-sword.z);ctx.rotate(sword.angle);drawSword(ctx,sword.weapon);ctx.restore()
 if(sword.twin){ctx.save();ctx.translate(sword.x-28,sword.y-sword.z-26);ctx.rotate(-sword.angle);drawSword(ctx,sword.weapon);ctx.restore()}
}

refreshHealth()
document.querySelector('#game-hud').hidden=true
const login=createLogin(nickname=>{
 document.querySelector('#game-hud').hidden=false
 keys.clear();attack.active=false;attack.held=false
 if(nickname==='acedia')tester=createTester(amount=>shop.addCoins(amount),amount=>shop.addSnowflakes(amount),opened=>{keys.clear();attack.active=false;attack.held=false;if(opened)shop.close()},()=>({coins:shop.coins,snowflakes:shop.snowflakes,xp:xp.total,npcLimit:npcLimit(),spawnMin:spawnInterval().min,spawnMax:spawnInterval().max}),amount=>gainXp(amount),{heal(){if(death.remaining>0)return;player.hp=player.maxHp;refreshHealth()},damage(){player.invulnerable=0;hurtPlayer()},unlockAll(){shop.unlockAllSwords()},giveAtomic(){shop.giveAtomic();attack.active=false;attack.held=false},reset:resetArena,toggleHitboxes(){showHitboxes=!showHitboxes;return showHitboxes}})
})
function isPaused(){return death.remaining>0||!login.entered||shop.opened||Boolean(tester?.opened)}
const coinDrops=createCoins(amount=>shop.addCoins(amount))
const snowflakeDrops=createCoins(amount=>shop.addSnowflakes(amount),{kind:'snowflake',min:0,max:3})
function startAttack(){attack.active=true;attack.time=0;attack.angle=player.angle;attack.hit=false;attack.targets=new Set()}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function swordPose(time){
 if(time<.10){const t=smooth(time/.10);return {rotation:-.8*t,reach:-3*t}}
 if(time<.19){const t=smooth((time-.10)/.09);return {rotation:-.8+2.2*t,reach:-3+8*t}}
 const t=smooth((time-.19)/.19);return {rotation:1.4*(1-t),reach:5*(1-t)}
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
 if(!firstSpawn)for(const npc of npcs){npc.x=Math.max(Math.min(35,width/2),Math.min(width-35,npc.x));npc.y=Math.max(Math.min(65,height/2),Math.min(height-35,npc.y))}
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
 if(npcs.length>=npcLimit())return
 const npc=newNpc()
 const left=Math.min(38,width/2),right=Math.max(left,width-38),top=Math.min(65,height/2),bottom=Math.max(top,height-38)
 const desiredDistance=Math.min(200,Math.hypot(width,height)*.35)
 let best=null,bestDistance=-1
 for(let i=0;i<50;i++){
  const x=left+Math.random()*(right-left),y=top+Math.random()*(bottom-top),distance=Math.hypot(x-player.x,y-player.y)
  if(distance>bestDistance){best={x,y};bestDistance=distance}
  if(distance>=desiredDistance&&npcs.every(n=>Math.hypot(n.x-x,n.y-y)>n.radius*2+8)){best={x,y};break}
 }
 npc.x=best.x;npc.y=best.y;npc.hp=npc.maxHp;npc.displayHp=npc.maxHp;npc.trailHp=npc.maxHp
 npc.flash=0;npc.hitTime=0;npc.kickX=0;npc.kickY=0;npc.trailDelay=0;npc.respawnTimer=0;npcs.push(npc)
}
function updateNpc(npc,dt){
 const dx=player.x-npc.x,dy=player.y-npc.y,distance=Math.hypot(dx,dy),stop=player.radius+npc.radius+2
 if(distance>stop){const movement=Math.min(distance-stop,npc.speed*dt*(npc.hitTime>.1?.3:1));npc.x+=dx/distance*movement;npc.y+=dy/distance*movement}
 else if(distance<player.radius+npc.radius&&distance>.001){const push=player.radius+npc.radius-distance;npc.x-=dx/distance*push;npc.y-=dy/distance*push}
 npc.x=Math.max(Math.min(npc.radius,width/2),Math.min(width-npc.radius,npc.x));npc.y=Math.max(Math.min(npc.radius,height/2),Math.min(height-npc.radius,npc.y))
}
function drawWoodenSword(){
 const pose=attack.active?swordPose(attack.time):{rotation:0,reach:0}
 for(const hand of shop.weapon==='atomic'?[1,-1]:[1]){
  ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle+pose.rotation*hand);ctx.translate(12+pose.reach,13*hand)
  drawSword(ctx,shop.weapon)
  ctx.beginPath();ctx.arc(-1,0,4.5,0,Math.PI*2);ctx.fillStyle='#383838';ctx.fill()
  if(shop.snowAura)snowAura.draw(ctx,shop.bladeTip)
  ctx.restore()
 }
}
function drawSlash(hand=1){
 const silver=shop.weapon==='longSilver'||shop.weapon==='forgedSilver',trailEnd=.38
 if(!attack.active||attack.time<.10||attack.time>trailEnd)return
 const end=Math.min(.19,attack.time),start=Math.max(.10,end-(silver?.12:.095))
 const fade=Math.min(1,(trailEnd-attack.time)/(trailEnd-.19))
 const stone=shop.weapon!=='wood',color=(shop.weapon==='gold'||shop.weapon==='goldPlatinum')?'255,214,104':(shop.weapon==='copper'||shop.weapon==='longCopper')?'223,146,91':shop.weapon==='atomic'?'124,255,40':stone?'200,207,215':'202,153,84'
 // Sweep the complete blade segment, from the guard to the actual weapon tip.
 // Both ends follow the same pose and lateral offset as the rendered sword.
 function point(time,tip){
  const pose=swordPose(time),angle=player.angle+pose.rotation*hand
  const x=12+pose.reach+(tip?shop.bladeTip:9)
  return {x:Math.cos(angle)*x-Math.sin(angle)*13*hand,y:Math.sin(angle)*x+Math.cos(angle)*13*hand}
 }
 ctx.save();ctx.translate(player.x,player.y)
 const steps=24
 for(let i=0;i<steps;i++){
  const t0=start+(end-start)*i/steps,t1=start+(end-start)*(i+1)/steps
  const a=point(t0,false),b=point(t0,true),c=point(t1,true),d=point(t1,false)
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath()
  ctx.fillStyle=`rgba(${color},${((silver?.25:.10)+(silver?.60:.48)*(i+1)/steps)*fade})`;ctx.fill()
 }
 ctx.restore()
}

function emitHit(npc,damage=1){
 let dx=npc.x-player.x,dy=npc.y-player.y,length=Math.hypot(dx,dy)||1;dx/=length;dy/=length
 npc.hitTime=.22;npc.kickX=dx*4;npc.kickY=dy*4;npc.trailDelay=.18
 const x=npc.x-dx*npc.radius*.7,y=npc.y-dy*npc.radius*.7
 for(let i=0;i<13;i++){const angle=Math.atan2(-dy,-dx)+(Math.random()-.5)*2.9,speed=45+Math.random()*100;hitParticles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,age:0,life:.2+Math.random()*.2,size:1.2+Math.random()*2.2})}
 damageLabels.push({x:npc.x+(Math.random()-.5)*14,y:npc.y-npc.radius-24,age:0,life:.65,damage})
 impactRings.push({x,y,age:0,life:.22})
}
function updateHitEffects(dt){
 for(const npc of npcs){
 npc.hitTime=Math.max(0,npc.hitTime-dt)
 npc.displayHp+=(npc.hp-npc.displayHp)*(1-Math.exp(-dt*22))
 if(Math.abs(npc.hp-npc.displayHp)<.001)npc.displayHp=npc.hp
 npc.trailDelay=Math.max(0,npc.trailDelay-dt)
 if(npc.trailDelay===0)npc.trailHp+=(npc.hp-npc.trailHp)*(1-Math.exp(-dt*8))
 if(Math.abs(npc.hp-npc.trailHp)<.001)npc.trailHp=npc.hp
 }
 for(let i=hitParticles.length-1;i>=0;i--){const p=hitParticles[i];p.age+=dt;if(p.age>=p.life){hitParticles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*5);p.vy*=Math.exp(-dt*5)}
 for(const list of [damageLabels,impactRings])for(let i=list.length-1;i>=0;i--){list[i].age+=dt;if(list[i].age>=list[i].life)list.splice(i,1)}
}
function drawCorpses(){
 ctx.save();ctx.fillStyle='#b98783'
 for(const corpse of corpses){ctx.beginPath();ctx.arc(corpse.x,corpse.y,corpse.radius,0,Math.PI*2);ctx.fill()}
 ctx.restore()
}
function drawNpc(npc){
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
 for(let i=1;i<Math.min(npc.maxHp,32);i++){ctx.fillStyle='rgba(255,255,255,.48)';ctx.fillRect(left+barWidth*i/Math.min(npc.maxHp,32)-.5,top,1,7)}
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
function weaponReach(){return shop.bladeTip+(shop.weapon==='iron'?14:0)}
function drawHitboxes(){
 if(!showHitboxes)return
 ctx.save();ctx.lineWidth=1.5;ctx.setLineDash([4,3])
 ctx.strokeStyle='#72e6ac';ctx.beginPath();ctx.arc(player.x,player.y,player.radius,0,Math.PI*2);ctx.stroke()
 ctx.strokeStyle='#ff8282';for(const npc of npcs){ctx.beginPath();ctx.arc(npc.x,npc.y,npc.radius,0,Math.PI*2);ctx.stroke()}
 ctx.setLineDash([])
 if(death.remaining<=0){
  const pose=attack.active?swordPose(attack.time):{rotation:0,reach:0},angle=player.angle+pose.rotation,base=12+pose.reach
  ctx.translate(player.x,player.y);ctx.rotate(angle)
  const active=attack.active&&attack.time>=.19&&attack.time<.23
  ctx.strokeStyle=active?'#fff19b':'#87d6ff';ctx.fillStyle=active?'#fff19b30':'#87d6ff18'
  ctx.beginPath();ctx.roundRect(base+9-4,9,weaponReach()-9+8,8,4);ctx.fill();ctx.stroke()
  if(shop.weapon==='atomic'){
   ctx.beginPath();ctx.roundRect(base+34,-9,30,44,4);ctx.fill();ctx.stroke()
   ctx.rotate(-2*pose.rotation);ctx.beginPath();ctx.roundRect(base+34,-35,30,44,4);ctx.fill();ctx.stroke()
  }
 }
 ctx.restore()
}
function segmentDistance(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
function updateCombat(npc,dt,previousAngle,attackDt=dt){
 npc.flash=Math.max(0,npc.flash-dt)
 if(!attack.active||attack.targets?.has(npc)||npc.hp<=0||attack.time<.19||attack.time-attackDt>=.19)return
 // Sweep the blade through the frame, including any player-controlled turn.
 const from=.10,to=.19,angleDelta=Math.atan2(Math.sin(player.angle-previousAngle),Math.cos(player.angle-previousAngle))
 for(let i=0;i<=12;i++){
  const fraction=i/12,t=from+(to-from)*fraction,pose=swordPose(t),angle=previousAngle+angleDelta*fraction+pose.rotation,c=Math.cos(angle),s=Math.sin(angle)
  const base=12+pose.reach
  const ax=player.x+c*(base+9)-s*13,ay=player.y+s*(base+9)+c*13
  const bx=player.x+c*(base+weaponReach())-s*13,by=player.y+s*(base+weaponReach())+c*13
  const headX=player.x+c*(base+49)-s*13,headY=player.y+s*(base+49)+c*13
  let hammerHit=shop.weapon==='atomic'&&segmentDistance(npc.x,npc.y,headX+s*17,headY-c*17,headX-s*17,headY+c*17)<=npc.radius+15
  if(shop.weapon==='atomic'){
   const leftAngle=previousAngle+angleDelta*fraction-pose.rotation,lc=Math.cos(leftAngle),ls=Math.sin(leftAngle)
   const hx=player.x+lc*(base+49)+ls*13,hy=player.y+ls*(base+49)-lc*13
   hammerHit=hammerHit||segmentDistance(npc.x,npc.y,hx+ls*17,hy-lc*17,hx-ls*17,hy+lc*17)<=npc.radius+15
  }
  if(hammerHit||segmentDistance(npc.x,npc.y,ax,ay,bx,by)<=npc.radius+4){const damage=Math.min(npc.hp,shop.damage);npc.hp=Math.max(0,npc.hp-damage);npc.flash=.10;emitHit(npc,damage);if(npc.hp===0){const coinBonus=xp.level-1;gainXp(1+Math.floor(Math.random()*2));npc.respawnTimer=1.2;corpses.push({x:npc.x,y:npc.y,radius:npc.radius});coinDrops.drop(npc.x,npc.y,coinBonus);snowflakeDrops.drop(npc.x,npc.y)};attack.targets.add(npc);break}
 }
}
function drawFloor(){stoneFloor.draw(ctx,width,height)}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(Math.max(0,(now-last)/1000),.05);last=now
 if(!document.hidden&&login.entered&&!shop.opened&&!tester?.opened)updateDeath(dt)
 const previousAngle=player.angle
 if(!document.hidden&&!isPaused()){
  if(attack.active){attack.time=Math.min(attack.duration,attack.time+dt*shop.attackRate)}
  let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  let y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
  const length=Math.hypot(x,y)
  if(length){if(!pointer.active)player.angle=Math.atan2(y,x);player.x+=x/length*player.speed*dt;player.y+=y/length*player.speed*dt;keepInside()}
 }
 if(!isPaused()&&pointer.active&&Math.hypot(pointer.x-player.x,pointer.y-player.y)>2)player.angle=Math.atan2(pointer.y-player.y,pointer.x-player.x)
 if(!document.hidden&&!isPaused()&&attack.held&&!attack.active)startAttack()
 if(!document.hidden&&!isPaused()){
  player.invulnerable=Math.max(0,player.invulnerable-dt)
  spawnTimer-=dt;if(spawnTimer<=0){spawnNpc();spawnTimer=randomSpawnDelay()}
  for(const npc of npcs)updateNpc(npc,dt)
  for(let i=0;i<npcs.length;i++)for(let j=i+1;j<npcs.length;j++){const a=npcs[i],b=npcs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),gap=a.radius+b.radius;if(d<gap){const nx=d>.001?dx/d:1,ny=d>.001?dy/d:0,push=(gap-d)/2;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push}}
  for(const npc of npcs)updateCombat(npc,dt,previousAngle,dt*shop.attackRate)
  for(let i=npcs.length-1;i>=0;i--)if(npcs[i].hp<=0)npcs.splice(i,1)
  if(npcs.some(n=>Math.hypot(n.x-player.x,n.y-player.y)<=n.radius+player.radius+3))hurtPlayer()
  updateHitEffects(dt);coinDrops.update(dt,player);snowflakeDrops.update(dt,player);snowAura.update(dt)}
 if(attack.active&&attack.time>=attack.duration){attack.active=false;attack.time=0}
 drawFloor()
 drawCorpses()
 coinDrops.draw(ctx)
 snowflakeDrops.draw(ctx)
 for(const npc of npcs)drawNpc(npc)
 drawSlash()
 if(shop.weapon==='atomic')drawSlash(-1)
 ctx.save();if(death.remaining>0)ctx.globalAlpha=.25
 ctx.beginPath();ctx.arc(player.x,player.y,player.radius,0,Math.PI*2);ctx.fillStyle=player.invulnerable>0&&Math.floor(player.invulnerable*12)%2?'#a96b6b':'#252525';ctx.fill()
 ctx.restore()
 if(death.remaining>0)drawDeathSword();else drawWoodenSword()
 health.style.left=player.x+'px';health.style.top=Math.max(14,player.y-player.radius-17)+'px';health.style.opacity=death.remaining>0?'.35':'1'
 drawHitEffects()
 drawHitboxes()
}
resize();requestAnimationFrame(frame)
