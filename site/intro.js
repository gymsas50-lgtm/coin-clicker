const text='Сегодня я стою в наряде, обычный день.....'
const typed=document.querySelector('#typed'),reveal=document.querySelector('#reveal'),caret=document.querySelector('#caret'),note=document.querySelector('#end-note')
let index=0,timer
function finish(){clearTimeout(timer);index=text.length;typed.textContent=text;reveal.hidden=true;caret.hidden=true;note.hidden=false}
function type(){if(index>=text.length){finish();return}typed.textContent=text.slice(0,++index);timer=setTimeout(type,text[index-1]===','?360:text[index-1]==='.'?180:48)}
reveal.addEventListener('click',finish)
addEventListener('keydown',event=>{if(event.code==='Space'||event.code==='Enter'){event.preventDefault();finish()}})
if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else timer=setTimeout(type,1700)
addEventListener('pointermove',event=>{if(event.pointerType==='touch')return;const scene=document.querySelector('#scene');scene.style.setProperty('--mx',((event.clientX/innerWidth-.5)*-9)+'px');scene.style.setProperty('--my',((event.clientY/innerHeight-.5)*-5)+'px')})
