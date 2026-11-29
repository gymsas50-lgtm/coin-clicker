export function initGameCursor(){
 const cursor=document.querySelector('#game-cursor');let x=innerWidth/2,y=innerHeight/2,inside=true;
 function draw(){const locked=!!document.pointerLockElement;cursor.classList.toggle('locked',locked);cursor.hidden=!inside&&!locked;cursor.style.transform=`translate3d(${locked?innerWidth/2:x}px,${locked?innerHeight/2:y}px,0)`;}
 document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;x=e.clientX;y=e.clientY;inside=true;cursor.classList.toggle('over-action',!!e.target.closest?.('button,[role="tab"],a'));draw();},{passive:true});
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){cursor.hidden=true;return;}x=e.clientX;y=e.clientY;inside=true;cursor.classList.add('pressed');draw();},{passive:true});
 addEventListener('pointerup',()=>cursor.classList.remove('pressed'));document.addEventListener('pointerlockchange',()=>{cursor.classList.remove('pressed');draw();});
 document.documentElement.addEventListener('pointerleave',()=>{inside=false;draw();});document.documentElement.addEventListener('pointerenter',()=>{inside=true;draw();});
 addEventListener('blur',()=>{inside=false;cursor.classList.remove('pressed');draw();});addEventListener('focus',()=>{inside=true;draw();});addEventListener('resize',draw);draw();
}
