export function createCoins(onCollect,{kind='coin',min=2,max=3}={}){
 const coins=[]
 return {clear(){coins.length=0},drop(x,y,bonus=0){
  const extra=Number.isSafeInteger(bonus)?Math.max(0,bonus):0
  const count=min+Math.floor(Math.random()*(max-min+1))+extra
  for(let i=0;i<count;i++){const angle=Math.random()*Math.PI*2,speed=65+Math.random()*65;coins.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,z:5,vz:95+Math.random()*45,age:0,phase:Math.random()*6})}
 },update(dt,player){
  for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.age+=dt;c.phase+=dt*7;c.vz-=400*dt;c.z+=c.vz*dt;if(c.z<0){c.z=0;c.vz=Math.abs(c.vz)>.8?-c.vz*.3:0}
   if(c.age>.4){const dx=player.x-c.x,dy=player.y-c.y,distance=Math.hypot(dx,dy);if(distance<player.radius+8){coins.splice(i,1);onCollect(1);continue}const speed=Math.min(650,110+(c.age-.4)*230),blend=1-Math.exp(-dt*10);c.vx+=(dx/distance*speed-c.vx)*blend;c.vy+=(dy/distance*speed-c.vy)*blend;const travel=Math.hypot(c.vx,c.vy)*dt;if(distance<=travel+player.radius){coins.splice(i,1);onCollect(1);continue}}
   c.x+=c.vx*dt;c.y+=c.vy*dt
  }
 },draw(ctx){
  for(const c of coins){ctx.save();ctx.fillStyle='rgba(58,44,16,.15)';ctx.beginPath();ctx.ellipse(c.x,c.y+4,6,2.5,0,0,Math.PI*2);ctx.fill();ctx.translate(c.x,c.y-c.z);if(kind==='snowflake'){
   ctx.rotate(c.phase*.16);ctx.strokeStyle='#477f9d';ctx.lineWidth=2.9;drawSnowflake(ctx);ctx.strokeStyle='#d9f7ff';ctx.lineWidth=1.5;drawSnowflake(ctx);ctx.restore();continue
  }
  ctx.scale(.65+.35*Math.abs(Math.cos(c.phase)),1);ctx.fillStyle='#e9b947';ctx.strokeStyle='#aa7827';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#ffe49a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,3.8,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(0,2);ctx.stroke();ctx.restore()}
 },get count(){return coins.length}}
}

function drawSnowflake(ctx){
 ctx.beginPath()
 for(let i=0;i<6;i++){
  const angle=i*Math.PI/3,c=Math.cos(angle),s=Math.sin(angle)
  ctx.moveTo(0,0);ctx.lineTo(c*7,s*7)
  for(const side of [-1,1]){const a=angle+side*Math.PI*.72;ctx.moveTo(c*4.3,s*4.3);ctx.lineTo(c*4.3+Math.cos(a)*2.5,s*4.3+Math.sin(a)*2.5)}
 }
 ctx.stroke()
}
