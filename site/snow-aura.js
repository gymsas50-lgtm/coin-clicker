export function createSnowAura(){
 let time=0
 return {update(dt){time+=dt},draw(ctx,player){
  ctx.save();ctx.translate(player.x,player.y)
  for(let i=0;i<12;i++){
   const angle=time*.48+i*Math.PI/6,radius=31+Math.sin(time*1.3+i*2)*6
   const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius
   ctx.save();ctx.translate(x,y);ctx.rotate(-time*.5+i)
   ctx.globalAlpha=.5+.4*(.5+.5*Math.sin(time*2+i));ctx.strokeStyle='#c9f0ff';ctx.lineWidth=1.2;ctx.shadowColor='#a5e4ff';ctx.shadowBlur=5
   const size=3+(i%3)*.6
   ctx.beginPath()
   for(let arm=0;arm<6;arm++){
    const a=arm*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
    ctx.moveTo(0,0);ctx.lineTo(c*size,s*size)
    for(const side of [-1,1]){const b=a+side*2.2;ctx.moveTo(c*size*.6,s*size*.6);ctx.lineTo(c*size*.6+Math.cos(b)*size*.4,s*size*.6+Math.sin(b)*size*.4)}
   }
   ctx.stroke();ctx.restore()
  }
  ctx.restore()
 }}
}
