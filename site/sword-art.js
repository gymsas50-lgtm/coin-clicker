const tips={wood:48,stone:56,tin:43,iron:64,atomic:62}
function details(kind){
 if(kind==='atomic')return `<g stroke-linejoin="round"><path d="M9-4H49L62-1 53 4H9Z" fill="#68ff16" stroke="#1c6c0c" stroke-width="1.2"/><path d="M11-2H49L59-1 12 0Z" fill="#efffd2"/><path d="M12 1H51" stroke="#b3ff58"/><path d="m20-3 3 6m8-6 3 6m8-6 3 6" stroke="#25b809" stroke-width=".7"/><path d="M5-10 10-8 10 8 5 10 6 3 6-3Z" fill="#26352b" stroke="#6dff36"/><rect x="-9" y="-3" width="14" height="6" rx="1" fill="#15251a" stroke="#5deb23"/><path d="m-7-2 2 4m1-4 2 4m1-4 2 4m1-4 2 4" stroke="#79c64e" stroke-width=".8"/><path d="M-12-4H-9V4H-12Z" fill="#82ff2b"/><circle cx="8" cy="0" r="1.8" fill="#d6ff87"/></g>`
 const tip=tips[kind],metal=kind==='tin'||kind==='iron',stone=kind==='stone'
 const edge=metal?'#566775':stone?'#41494e':'#654125'
 const blade=metal?'#b7c5ce':stone?'#77828a':'#bb874b'
 const light=metal?'#f1f8fc':stone?'#b4bdc2':'#edc58a'
 const dark=metal?'#6c8190':stone?'#566169':'#986333'
 const guard=metal?'#6f8590':stone?'#626d74':'#9a6939'
 const grain=kind==='wood'?`<g fill="none" stroke="#70451f" stroke-width=".45" opacity=".6"><path d="M13 1Q22-1 30 1T${tip-7} 0M12 2.7Q25 1 35 2.5M15-2Q23-3 30-1.5T${tip-8}-2"/><ellipse cx="27" cy=".7" rx="3" ry=".65"/></g>`:stone?`<g stroke="#35434b" stroke-width=".55" fill="none" opacity=".8"><path d="m19-3 3 3-2 2m2-2 5-1 3 3m7-5-2 3 3 1 1 2m8-3-2 2"/></g><g fill="#d2d8dc" opacity=".35"><path d="m15-2 3 1-2 1zm17 3 3-1-1 2zm11-3 3 1-2 1z"/></g>`:`<path d="M12-2.8H${tip-10}L${tip-3}-.4H12Z" fill="#fff" opacity=".42"/><path d="m19 1 4-2m6 3 3-2m-8 2 1-.5" stroke="#f6fcff" stroke-width=".45" opacity=".8"/><path d="M12 .7H${tip-9}" stroke="#536e80" stroke-width=".45"/>`
 if(kind==='iron')return `<g stroke-linejoin="round"><path d="M9-4Q37-2 64-9Q61-2 53 1Q32 6 9 4Z" fill="#8396a3" stroke="#405360" stroke-width="1.2"/><path d="M10-3Q39-1 63-8Q43 2 10 0Z" fill="#d8e4ec"/><path d="M10 .5Q39 4 60-5" fill="none" stroke="#526c7d" stroke-width=".9"/><path d="M11-3Q40-1 62-8" fill="none" stroke="#f5fcff" stroke-width=".7"/><path d="m24-1 4-.6m7 .4 5-1" stroke="#fff" stroke-width=".4" opacity=".65"/><path d="M5-10Q10-11 12-7L9-4V4l3 3q-3 5-7 3l1-6V-4Z" fill="#687f8d" stroke="#354b59"/><path d="M6-8 9-8M6 8 9 8" stroke="#c3d4df" stroke-width=".7"/><rect x="-8" y="-3" width="13" height="6" rx="1" fill="#39454e" stroke="#25343e"/><path d="m-7-2 2 4m1-4 2 4m1-4 2 4m1-4 2 4" stroke="#8a9aa4" stroke-width=".8"/><path d="M-12-3-8-4V4l-4-1Z" fill="#7b919f" stroke="#405360"/><circle cx="7.5" cy="0" r="1.4" fill="#d9e9f2"/></g>`
 return `<g stroke-linejoin="round"><path d="M9-4H${tip-8}L${tip} 0 ${tip-8} 4H9Z" fill="${blade}" stroke="${edge}" stroke-width="1.2"/><path d="M10-3.2H${tip-8}L${tip-1} 0H10Z" fill="${light}"/><path d="M10 0H${tip-1}L${tip-8} 3.2H10Z" fill="${dark}"/>${grain}<path d="M10-3.6H${tip-8}L${tip-.7} 0" fill="none" stroke="${light}" stroke-width=".6"/><path d="M5-10 9-9 11-6 10-4V4l1 2-2 3-4 1 1-5V-5Z" fill="${guard}" stroke="${edge}" stroke-width="1"/><path d="M6-8 8-7V7L6 8" fill="none" stroke="${light}" stroke-width=".65"/><rect x="-8" y="-3" width="13" height="6" rx="1.3" fill="${metal?'#48525b':'#775133'}" stroke="#3e3027" stroke-width="1"/><path d="m-7-2 2 4m1-4 2 4m1-4 2 4m1-4 2 4" stroke="${metal?'#9ba4aa':'#c08f58'}" stroke-width=".8"/><path d="M-11-3-8-4-7-2V2l-1 2-3-1Z" fill="${guard}" stroke="${edge}" stroke-width="1"/><circle cx="7.5" cy="0" r="1.2" fill="${metal?'#cde3ec':stone?'#b8c2c6':'#f0c17b'}"/></g>`
}
export function swordSvg(kind){
 return `<svg class="weapon-art" viewBox="0 0 260 260" role="img" aria-label="${{wood:'Wooden',stone:'Stone',tin:'Tin',iron:'Iron',atomic:'Atomic'}[kind]} sword"><g transform="translate(85 182) rotate(-50) scale(2.35)">${details(kind)}</g></svg>`
}
const cache=new Map()
export function drawSword(ctx,kind){
 if(!cache.has(kind)){
  const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="336" height="112" viewBox="-16 -14 84 28">${details(kind)}</svg>`);cache.set(kind,image)
 }
 const image=cache.get(kind)
 if(kind==='atomic'){
  ctx.save();const glow=ctx.createRadialGradient(30,0,2,30,0,62);glow.addColorStop(0,'rgba(112,255,30,.24)');glow.addColorStop(1,'rgba(94,255,20,0)');ctx.fillStyle=glow;ctx.fillRect(-32,-62,124,124);ctx.restore()
 }
 ctx.save();if(kind==='atomic'){ctx.shadowColor='#80ff22';ctx.shadowBlur=14}
 if(image.complete&&image.naturalWidth)ctx.drawImage(image,-16,-14,84,28)
 else{ctx.fillStyle=kind==='wood'?'#bb874b':'#a8b3bc';ctx.fillRect(9,-3,tips[kind]-9,6)}
 ctx.restore()
}
