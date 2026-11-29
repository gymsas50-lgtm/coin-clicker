export function initGameCursor(){
 const cursor=document.querySelector('#game-cursor');let x=innerWidth/2,y=innerHeight/2,inside=true,pressed=false;
 function draw(){const pointerLocked=!!document.pointerLockElement,locked=pointerLocked&&document.body.classList.contains('shift-locked');cursor.classList.toggle('locked',locked);cursor.hidden=!inside&&!pointerLocked;cursor.style.transform=`translate3d(${x}px,${y}px,0)`;}
 document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(document.pointerLockElement||pressed){draw();return;}x=e.clientX;y=e.clientY;inside=true;cursor.classList.toggle('over-action',!!e.target.closest?.('button,[role="tab"],a'));draw();},{passive:true});
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){cursor.hidden=true;return;}x=e.clientX;y=e.clientY;inside=true;const onUI=!!e.target.closest?.('button,a,input,select,textarea,[role=\"button\"],[role=\"tab\"]');pressed=e.button===2&&e.target.tagName==='CANVAS'&&!onUI&&!document.body.matches('.login-open');cursor.classList.toggle('pressed',pressed);draw();},{passive:true});
 addEventListener('pointerup',()=>{pressed=false;cursor.classList.remove('pressed');draw();});document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement){pressed=false;cursor.classList.remove('pressed');}draw();});
 document.addEventListener('shiftlockchange',draw);
 document.documentElement.addEventListener('pointerleave',()=>{inside=false;draw();});document.documentElement.addEventListener('pointerenter',()=>{inside=true;draw();});
 addEventListener('blur',()=>{inside=false;pressed=false;cursor.classList.remove('pressed');draw();});addEventListener('focus',()=>{inside=true;draw();});addEventListener('resize',draw);draw();
}
