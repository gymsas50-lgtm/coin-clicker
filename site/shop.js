export function createShop(onOpen){
 let coins=0,damageLevel=0,speedLevel=0,opened=false
 try{const s=JSON.parse(localStorage.getItem('circle-upgrades')||'{}');coins=Number.isSafeInteger(s.coins)?Math.max(0,s.coins):0;damageLevel=Number.isSafeInteger(s.damageLevel)?Math.max(0,Math.min(4,s.damageLevel)):0;speedLevel=Number.isSafeInteger(s.speedLevel)?Math.max(0,Math.min(5,s.speedLevel)):0}catch{}
 const hud=document.createElement('div');hud.id='game-hud';hud.innerHTML='<button id="shop-toggle" type="button">Shop</button><div id="coin-counter" aria-label="Coins"><span class="coin-icon"></span><span id="coin-count">0</span></div>';document.body.append(hud)
 const overlay=document.createElement('div');overlay.id='shop-overlay';overlay.hidden=true;overlay.innerHTML=`<section id="shop-panel" role="dialog" aria-modal="true" aria-labelledby="shop-title"><header><div><small>SPEND YOUR COINS</small><h1 id="shop-title">Sword upgrades</h1></div><button id="shop-close" aria-label="Close shop">×</button></header><div class="upgrade"><div class="upgrade-icon">⚔</div><div class="upgrade-info"><h2>Damage</h2><p>+1 damage per hit</p><small id="damage-level"></small></div><button id="buy-damage"></button></div><div class="upgrade"><div class="upgrade-icon">↗</div><div class="upgrade-info"><h2>Attack speed</h2><p>+15% attack rate per level</p><small id="speed-level"></small></div><button id="buy-speed"></button></div><p class="shop-note">Progress is saved automatically · Game paused</p></section>`;document.body.append(overlay)
 // Mouse clicks should not leave a focused button that Space can activate later.
 for(const root of [hud,overlay])root.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()})
 addEventListener('keydown',e=>{if(e.code==='Space')e.preventDefault()},{capture:true})
 const counter=hud.querySelector('#coin-count'),damageButton=overlay.querySelector('#buy-damage'),speedButton=overlay.querySelector('#buy-speed')
 function save(){try{localStorage.setItem('circle-upgrades',JSON.stringify({coins,damageLevel,speedLevel}))}catch{}}
 function refresh(){
  counter.textContent=String(coins)
  overlay.querySelector('#damage-level').textContent=`Level ${damageLevel}/4 · ${1+damageLevel} damage`
  overlay.querySelector('#speed-level').textContent=`Level ${speedLevel}/5 · ${Math.round((1+speedLevel*.15)*100)}% speed`
  damageButton.textContent=damageLevel>=4?'MAX':`${10+damageLevel*10} coins`;damageButton.disabled=damageLevel>=4||coins<10+damageLevel*10
  speedButton.textContent=speedLevel>=5?'MAX':`${8+speedLevel*8} coins`;speedButton.disabled=speedLevel>=5||coins<8+speedLevel*8
 }
 function setOpen(value){opened=value;overlay.hidden=!opened;onOpen();if(opened)overlay.querySelector('#shop-close').focus();else{const canvas=document.querySelector('#game');canvas.tabIndex=-1;canvas.focus({preventScroll:true})}}
 hud.querySelector('#shop-toggle').onclick=()=>setOpen(!opened);overlay.querySelector('#shop-close').onclick=()=>setOpen(false);overlay.onclick=e=>{if(e.target===overlay)setOpen(false)}
 addEventListener('keydown',e=>{if(opened&&e.code==='Escape'){e.preventDefault();setOpen(false)}if(opened&&e.code==='Tab'){const buttons=[...overlay.querySelectorAll('button:not(:disabled)')];const i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}})
 damageButton.onclick=()=>{const price=10+damageLevel*10;if(damageLevel>=4||coins<price)return;coins-=price;damageLevel++;save();refresh()}
 speedButton.onclick=()=>{const price=8+speedLevel*8;if(speedLevel>=5||coins<price)return;coins-=price;speedLevel++;save();refresh()}
 refresh()
 return {get opened(){return opened},get damage(){return 1+damageLevel},get attackRate(){return 1+speedLevel*.15},addCoins(amount){if(!Number.isSafeInteger(amount)||amount<=0)return;coins=Math.min(Number.MAX_SAFE_INTEGER,coins+amount);save();refresh()}}
}
