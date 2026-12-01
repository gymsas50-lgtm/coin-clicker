export function createLogin(onEnter){
 let nickname=''
 const valid=name=>typeof name==='string'&&name.trim().length>0&&name.trim().length<=24&&!/[\u0000-\u001f\u007f]/.test(name)
 try{const saved=localStorage.getItem('circle-nickname');if(valid(saved))nickname=saved.trim()}catch{}
 if(nickname){onEnter(nickname);return {get entered(){return true},get nickname(){return nickname}}}
 const overlay=document.createElement('div');overlay.id='login-overlay'
 overlay.innerHTML='<form id="login-panel"><h1>Enter nickname</h1><input id="nickname" aria-label="Nickname" placeholder="Nickname" maxlength="24" autocomplete="off" required><button type="submit">Play</button><p id="login-error" role="status"></p></form>'
 document.body.append(overlay)
 const input=overlay.querySelector('#nickname')
 overlay.querySelector('#login-panel').onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!valid(name)){overlay.querySelector('#login-error').textContent='Enter a valid nickname.';return}nickname=name;try{localStorage.setItem('circle-nickname',name)}catch{}onEnter(name);overlay.remove();const canvas=document.querySelector('#game');canvas.tabIndex=-1;canvas.focus({preventScroll:true})}
 input.focus()
 overlay.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Tab'){const controls=[input,overlay.querySelector('button')];e.preventDefault();controls[(controls.indexOf(document.activeElement)+1)%2].focus()}})
 return {get entered(){return Boolean(nickname)},get nickname(){return nickname}}
}
