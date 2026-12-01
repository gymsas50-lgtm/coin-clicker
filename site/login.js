export function createLogin(onEnter){
 let nickname=''
 const overlay=document.createElement('div');overlay.id='login-overlay'
 overlay.innerHTML='<form id="login-panel"><h1>Enter nickname</h1><input id="nickname" aria-label="Nickname" placeholder="Nickname" maxlength="24" autocomplete="off" required><button type="submit">Play</button><p id="login-error" role="status"></p></form>'
 document.body.append(overlay)
 const input=overlay.querySelector('#nickname')
 overlay.querySelector('#login-panel').onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name||/[\u0000-\u001f\u007f]/.test(name)){overlay.querySelector('#login-error').textContent='Enter a valid nickname.';return}nickname=name;onEnter(name);overlay.remove();const canvas=document.querySelector('#game');canvas.tabIndex=-1;canvas.focus({preventScroll:true})}
 input.focus()
 overlay.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Tab'){const controls=[input,overlay.querySelector('button')];e.preventDefault();controls[(controls.indexOf(document.activeElement)+1)%2].focus()}})
 return {get entered(){return Boolean(nickname)},get nickname(){return nickname}}
}
