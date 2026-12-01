export function createStoneFloor(){
 let cached=null,cachedWidth=0,cachedHeight=0,cachedDpr=0
 function build(width,height,dpr){
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr)
  const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr)
  ctx.fillStyle='#777a77';ctx.fillRect(0,0,width,height)
  const tile=64
  for(let row=0;row<Math.ceil(height/tile);row++)for(let col=0;col<Math.ceil(width/tile);col++){
   let seed=(Math.imul(col+1,73856093)^Math.imul(row+1,19349663)^0x49ef271)>>>0
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   const x=col*tile,y=row*tile,shade=174+Math.floor(random()*24)
   ctx.save();ctx.translate(x,y)
   const corners=[[.55+random()*.3,.55+random()*.3],[63.45-random()*.3,.55+random()*.3],[63.45-random()*.3,63.45-random()*.3],[.55+random()*.3,63.45-random()*.3]]
   ctx.beginPath();corners.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath()
   ctx.fillStyle=`rgb(${shade},${shade+2},${shade-2})`;ctx.fill();ctx.clip()
   const wash=ctx.createLinearGradient(0,0,64,64);wash.addColorStop(0,'rgba(255,255,240,.12)');wash.addColorStop(.5,'rgba(105,110,100,.02)');wash.addColorStop(1,'rgba(50,57,50,.13)');ctx.fillStyle=wash;ctx.fillRect(0,0,64,64)
   for(let i=0;i<125;i++){
    const px=random()*64,py=random()*64,size=.35+random()*1.8
    ctx.fillStyle=random()>.5?'rgba(255,255,245,.10)':'rgba(45,51,43,.09)';ctx.fillRect(px,py,size,size*.65)
   }
   // A broken polyline with smaller branches, rather than a repeated crack stamp.
   if(random()<.7){
    const horizontal=random()>.5,points=[];let offset=12+random()*38
    for(let i=0;i<=6;i++){offset=Math.max(6,Math.min(58,offset+(random()-.5)*15));points.push(horizontal?[i*11-2,offset]:[offset,i*11-2])}
    const crack=(path,width,alpha)=>{
     ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=width+.5;ctx.strokeStyle='rgba(242,241,220,.24)';ctx.beginPath();path.forEach(([px,py],i)=>i?ctx.lineTo(px+.7,py+.8):ctx.moveTo(px+.7,py+.8));ctx.stroke()
     ctx.lineWidth=width;ctx.strokeStyle=`rgba(54,59,51,${alpha})`;ctx.beginPath();path.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.stroke()
    }
    crack(points,.65+random()*.6,.55)
    for(let b=0;b<2;b++){
     const start=points[1+Math.floor(random()*4)],branch=[start];let px=start[0],py=start[1]
     const direction=random()>.5?1:-1
     for(let j=0;j<3;j++){px+=horizontal?(random()-.5)*10:direction*(4+random()*6);py+=horizontal?direction*(4+random()*6):(random()-.5)*10;branch.push([px,py])}
     crack(branch,.45,.37)
    }
   }
   ctx.restore()
   ctx.lineWidth=1;ctx.strokeStyle='rgba(243,241,220,.27)';ctx.beginPath();ctx.moveTo(x+corners[3][0],y+corners[3][1]);ctx.lineTo(x+corners[0][0],y+corners[0][1]);ctx.lineTo(x+corners[1][0],y+corners[1][1]);ctx.stroke()
   ctx.strokeStyle='rgba(46,51,44,.25)';ctx.beginPath();ctx.moveTo(x+corners[1][0],y+corners[1][1]);ctx.lineTo(x+corners[2][0],y+corners[2][1]);ctx.lineTo(x+corners[3][0],y+corners[3][1]);ctx.stroke()
  }
  return canvas
 }
 return {draw(ctx,width,height){
  const dpr=Math.min(globalThis.devicePixelRatio||1,2)
  if(!cached||cachedWidth!==width||cachedHeight!==height||cachedDpr!==dpr){cached=build(width,height,dpr);cachedWidth=width;cachedHeight=height;cachedDpr=dpr}
  ctx.drawImage(cached,0,0,width,height)
 }}
}
