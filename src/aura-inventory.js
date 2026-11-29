export const AURAS=[['Default',2],['Common',4],['Uncommon',6],['Normal',8],['Basic',10],['Plain',12],['Simple',15],['Standard',21],['Regular',26],['Ordinary',32],['Usual',45],['Casual',52],['Secret',64]].map(([name,denominator])=>({name,denominator}));
export function pickAura(random=Math.random){
 // All checks are independent. Ties go to the rarest successful aura.
 // An empty batch is retried; the inventory receives exactly one winner.
 for(;;){let winner=null;for(const aura of AURAS)if(random()<1/aura.denominator)winner=aura;if(winner)return winner;}
}
export function initAuraInventory(){
 const key='arena-aura-inventory-v1',counts=Object.fromEntries(AURAS.map(a=>[a.name,0]));
 let storageWarning=false;try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const a of AURAS)if(Number.isSafeInteger(saved[a.name])&&saved[a.name]>0)counts[a.name]=saved[a.name];}catch{}
 const roll=document.querySelector('#roll'),toggle=document.querySelector('#inventory-toggle'),panel=document.querySelector('#inventory'),close=document.querySelector('#inventory-close'),list=document.querySelector('#aura-list'),total=document.querySelector('#inventory-total'),result=document.querySelector('#roll-result');let busy=false,resultTimer;
 function chance(a){return '1 in '+a.denominator;}
 function render(){const sum=Object.values(counts).reduce((s,n)=>s+n,0);total.textContent=sum+' аур · '+AURAS.filter(a=>counts[a.name]>0).length+'/13 видов';document.querySelector('#inventory-count').textContent=sum;list.replaceChildren();for(const a of AURAS){const row=document.createElement('div');row.className='aura-row'+(counts[a.name]?' owned':'');const label=document.createElement('div'),name=document.createElement('strong'),odds=document.createElement('small'),amount=document.createElement('span');name.textContent=a.name;odds.title='Независимая проверка. При нескольких успехах выдаётся самая редкая аура; пустой розыгрыш повторяется. Это не итоговый шанс получения.';odds.textContent=chance(a)+' · проверка';amount.textContent=counts[a.name]?'×'+counts[a.name]:'—';label.append(name,odds);row.append(label,amount);list.append(row);}}
 function setOpen(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)close.focus();else toggle.focus();}
 toggle.addEventListener('click',()=>setOpen(panel.hidden));close.addEventListener('click',()=>setOpen(false));document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!panel.hidden)setOpen(false);if(e.code==='KeyI'&&!e.repeat)setOpen(panel.hidden);});
 roll.addEventListener('click',()=>{if(busy)return;busy=true;roll.disabled=true;roll.textContent='ROLLING';const aura=pickAura();counts[aura.name]++;try{localStorage.setItem(key,JSON.stringify(counts));storageWarning=false;}catch{storageWarning=true;}render();clearTimeout(resultTimer);result.hidden=false;document.querySelector('#result-name').textContent=aura.name;document.querySelector('#result-chance').textContent=chance(aura)+' · шанс проверки';document.querySelector('#result-status').textContent=storageWarning?'Добавлено · сохранение в браузере недоступно':'Добавлено в инвентарь';setTimeout(()=>{busy=false;roll.disabled=false;roll.textContent='ROLL';},650);resultTimer=setTimeout(()=>result.hidden=true,4000);});
 render();return{auras:AURAS,get counts(){return{...counts};}};
}
