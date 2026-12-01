export function createTester(addCoins,addSnowflakes,onChange){
 let opened=false
 const toggle=document.createElement('button');toggle.id='tester-toggle';toggle.type='button';toggle.textContent='Tester';toggle.setAttribute('aria-expanded','false');document.body.append(toggle)
 const overlay=document.createElement('div');overlay.id='tester-overlay';overlay.hidden=true
 overlay.innerHTML='<section id="tester-panel" role="dialog" aria-modal="true" aria-labelledby="tester-title"><header><h2 id="tester-title">Tester</h2><button id="tester-close" type="button" aria-label="Close tester">×</button></header><label for="tester-currency">Currency</label><select id="tester-currency"><option value="coins">Coins</option><option value="snowflakes">Snowflakes</option></select><label for="tester-amount">Amount</label><div class="tester-presets"><button type="button" data-coins="100">+100</button><button type="button" data-coins="1000">+1,000</button><button type="button" data-coins="10000">+10,000</button></div><form id="tester-give"><input id="tester-amount" type="number" min="1" max="1000000" step="1" value="100" required aria-label="Coin amount"><button type="submit">Give</button></form><p id="tester-feedback" role="status" aria-live="polite"></p></section>'
 document.body.append(overlay)
 const input=overlay.querySelector('#tester-amount'),feedback=overlay.querySelector('#tester-feedback')
 function setOpen(value){if(opened===value)return;opened=value;overlay.hidden=!value;toggle.setAttribute('aria-expanded',String(value));onChange(value);if(value)overlay.querySelector('#tester-close').focus();else{const canvas=document.querySelector('#game');canvas.tabIndex=-1;canvas.focus({preventScroll:true})}}
 function give(amount){if(!Number.isSafeInteger(amount)||amount<1||amount>1000000){feedback.textContent='Enter a whole number from 1 to 1,000,000.';return}const snow=overlay.querySelector('#tester-currency').value==='snowflakes';(snow?addSnowflakes:addCoins)(amount);feedback.textContent='+'+amount.toLocaleString('en-US')+(snow?' snowflakes':' coins')}
 toggle.onclick=()=>setOpen(!opened);overlay.querySelector('#tester-close').onclick=()=>setOpen(false)
 overlay.onclick=e=>{if(e.target===overlay)setOpen(false)}
 for(const button of overlay.querySelectorAll('[data-coins]'))button.onclick=()=>give(Number(button.dataset.coins))
 overlay.querySelector('#tester-give').onsubmit=e=>{e.preventDefault();give(Number(input.value))}
 for(const root of [toggle,overlay])root.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()})
 addEventListener('keydown',e=>{if(!opened)return;if(e.code==='Escape'){e.preventDefault();setOpen(false)}else if(e.code==='Tab'){const controls=[...overlay.querySelectorAll('button,input,select')];const index=controls.indexOf(document.activeElement);e.preventDefault();controls[(index+(e.shiftKey?-1:1)+controls.length)%controls.length].focus()}})
 return {get opened(){return opened},close(){setOpen(false)}}
}
