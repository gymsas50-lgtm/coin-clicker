export const AURAS=[['Default',2],['Common',4],['Uncommon',6],['Normal',8],['Basic',10],['Plain',12],['Simple',15],['Standard',21],['Regular',26],['Ordinary',32],['Usual',45],['Casual',52],['Secret',64]].map(([name,denominator])=>({name,denominator}));
const AURA_COLORS=['#f2f2f2','#b5dfc0','#8fe0a3','#90c9f4','#75b4ff','#8ce5e3','#61dbdc','#b5a0ff','#c788fa','#ee9dda','#ffbb70','#ffe18a','#ff7698'];
AURAS.forEach((a,i)=>a.color=AURA_COLORS[i]);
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
 function render(){const sum=Object.values(counts).reduce((s,n)=>s+n,0);total.textContent=sum+' auras · '+AURAS.filter(a=>counts[a.name]>0).length+'/13 types';document.querySelector('#inventory-count').textContent=sum;list.replaceChildren();for(const a of AURAS){const row=document.createElement('div');row.className='aura-row'+(counts[a.name]?' owned':'');const label=document.createElement('div'),name=document.createElement('strong'),odds=document.createElement('small'),amount=document.createElement('span');name.textContent=a.name;name.style.color=counts[a.name]?a.color:'';odds.title='Independent check. The rarest success wins; empty draws repeat. This is not the final drop probability.';odds.textContent=chance(a)+' · check';amount.textContent=counts[a.name]?'×'+counts[a.name]:'—';label.append(name,odds);row.append(label,amount);list.append(row);}}
 function setOpen(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)close.focus();else toggle.focus();}
 toggle.addEventListener('click',()=>setOpen(panel.hidden));close.addEventListener('click',()=>setOpen(false));document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!panel.hidden)setOpen(false);if(e.code==='KeyI'&&!e.repeat)setOpen(panel.hidden);});
 const resultName=document.querySelector('#result-name'),resultChance=document.querySelector('#result-chance'),resultStatus=document.querySelector('#result-status'),resultTitle=result.querySelector('small');
 roll.addEventListener('click',()=>{
  if(busy)return;busy=true;roll.disabled=true;roll.textContent='ROLLING';roll.classList.add('rolling');roll.style.setProperty('--cooldown','1');
  const aura=pickAura(),duration=3000,start=performance.now();let nextChange=0,index=Math.floor(Math.random()*AURAS.length);
  clearTimeout(resultTimer);result.hidden=false;result.classList.remove('settling','revealed');result.classList.add('spinning');result.setAttribute('aria-live','off');resultTitle.textContent='';resultStatus.textContent='';resultChance.textContent='';resultName.textContent='';
  function frame(now){
   const elapsed=now-start,progress=Math.min(1,elapsed/duration);roll.style.setProperty('--cooldown',String(1-progress));
   if(progress>=.93&&progress<1)result.classList.add('settling');
   if(elapsed>=nextChange&&progress<.93){index=(index+1+Math.floor(Math.random()*3))%AURAS.length;const preview=AURAS[index];resultName.textContent=preview.name;resultName.style.color=preview.color;resultChance.textContent='';resultName.classList.remove('flip');void resultName.offsetWidth;resultName.classList.add('flip');nextChange=elapsed+65+Math.pow(progress,2.5)*290;}
   if(progress<1){requestAnimationFrame(frame);return;}
   counts[aura.name]++;try{localStorage.setItem(key,JSON.stringify(counts));storageWarning=false;}catch{storageWarning=true;}render();
   result.classList.remove('spinning','settling');result.classList.add('revealed');result.setAttribute('aria-live','polite');resultTitle.textContent='';resultName.classList.remove('flip');resultName.textContent=aura.name;resultName.style.color=aura.color;resultChance.textContent=chance(aura);resultStatus.textContent='';if(storageWarning)console.warn('Aura added, but browser storage is unavailable.');
   busy=false;roll.disabled=false;roll.textContent='ROLL';roll.classList.remove('rolling');roll.style.setProperty('--cooldown','0');resultTimer=setTimeout(()=>result.hidden=true,4000);
  }
  requestAnimationFrame(frame);
 });
 render();return{auras:AURAS,get counts(){return{...counts};}};
}
