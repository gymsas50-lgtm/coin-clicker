const tips={wood:48,stone:56,tin:43}
function details(kind){
 const tip=tips[kind],metal=kind==='tin',stone=kind==='stone'
 const edge=metal?'#566775':stone?'#41494e':'#654125'
 const blade=metal?'#b7c5ce':stone?'#77828a':'#bb874b'
 const light=metal?'#f1f8fc':stone?'#b4bdc2':'#edc58a'
 const dark=metal?'#6c8190':stone?'#566169':'#986333'
 const guard=metal?'#6f8590':stone?'#626d74':'#9a6939'
 const grain=kind==='wood'?`<g fill="none" stroke="#70451f" stroke-width=".45" opacity=".6"><path d="M13 1Q22-1 30 1T${tip-7} 0M12 2.7Q25 1 35 2.5M15-2Q23-3 30-1.5T${tip-8}-2"/><ellipse cx="27" cy=".7" rx="3" ry=".65"/></g>`:stone?`<g stroke="#35434b" stroke-width=".55" fill="none" opacity=".8"><path d="m19-3 3 3-2 2m2-2 5-1 3 3m7-5-2 3 3 1 1 2m8-3-2 2"/></g><g fill="#d2d8dc" opacity=".35"><path d="m15-2 3 1-2 1zm17 3 3-1-1 2zm11-3 3 1-2 1z"/></g>`:`<path d="M12-2.8H${tip-10}L${tip-3}-.4H12Z" fill="#fff" opacity=".42"/><path d="m19 1 4-2m6 3 3-2m-8 2 1-.5" stroke="#f6fcff" stroke-width=".45" opacity=".8"/><path d="M12 .7H${tip-9}" stroke="#536e80" stroke-width=".45"/>`
 return `<g stroke-linejoin="round"><path d="M9-4H${tip-8}L${tip} 0 ${tip-8} 4H9Z" fill="${blade}" stroke="${edge}" stroke-width="1.2"/><path d="M10-3.2H${tip-8}L${tip-1} 0H10Z" fill="${light}"/><path d="M10 0H${tip-1}L${tip-8} 3.2H10Z" fill="${dark}"/>${grain}<path d="M10-3.6H${tip-8}L${tip-.7} 0" fill="none" stroke="${light}" stroke-width=".6"/><path d="M5-10 9-9 11-6 10-4V4l1 2-2 3-4 1 1-5V-5Z" fill="${guard}" stroke="${edge}" stroke-width="1"/><path d="M6-8 8-7V7L6 8" fill="none" stroke="${light}" stroke-width=".65"/><rect x="-8" y="-3" width="13" height="6" rx="1.3" fill="${metal?'#48525b':'#775133'}" stroke="#3e3027" stroke-width="1"/><path d="m-7-2 2 4m1-4 2 4m1-4 2 4m1-4 2 4" stroke="${metal?'#9ba4aa':'#c08f58'}" stroke-width=".8"/><path d="M-11-3-8-4-7-2V2l-1 2-3-1Z" fill="${guard}" stroke="${edge}" stroke-width="1"/><circle cx="7.5" cy="0" r="1.2" fill="${metal?'#cde3ec':stone?'#b8c2c6':'#f0c17b'}"/></g>`
}
export function swordSvg(kind){
 return `<svg class="weapon-art" viewBox="0 0 260 260" role="img" aria-label="${{wood:'Wooden',stone:'Stone',tin:'Tin'}[kind]} sword"><g transform="translate(85 182) rotate(-50) scale(2.35)">${details(kind)}</g></svg>`
}
const cache=new Map()
export function drawSword(ctx,kind){
 if(!cache.has(kind)){
  const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="312" height="112" viewBox="-16 -14 78 28">${details(kind)}</svg>`);cache.set(kind,image)
 }
 const image=cache.get(kind)
 if(image.complete&&image.naturalWidth)ctx.drawImage(image,-16,-14,78,28)
 else{ctx.fillStyle=kind==='wood'?'#bb874b':'#a8b3bc';ctx.fillRect(9,-3,tips[kind]-9,6)}
}
