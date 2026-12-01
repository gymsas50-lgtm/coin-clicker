export function createSnowAura(){
 let time=0
 return {update(dt){time+=dt},draw(ctx,bladeTip){
  // Coordinates are local to the sword, after its swing and reach transforms.
  ctx.save()
  for(let i=0;i<12;i++){
   const phase=time*1.8+i*Math.PI*2/12
   const x=11+(bladeTip-13)*((i+.5)/12)+Math.cos(phase)*2
   const y=Math.sin(phase)*(6+(i%3)*1.5)
   ctx.save();ctx.translate(x,y);ctx.rotate(-time*.5+i)
   ctx.globalAlpha=.5+.4*(.5+.5*Math.sin(time*2+i));ctx.strokeStyle='#c9f0ff';ctx.lineWidth=1.2;ctx.shadowColor='#a5e4ff';ctx.shadowBlur=5
   const size=1.8+(i%3)*.4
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
