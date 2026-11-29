export const AURAS=[['Default',2],['Common',12],['Uncommon',12],['Normal',16],['Basic',18],['Plain',18],['Simple',27],['Standard',27],['Regular',36],['Ordinary',48],['Usual',81],['Casual',81],['Secret',81]].map(([name,denominator])=>({name,denominator}));
const AURA_COLORS=['#f2f2f2','#b5dfc0','#8fe0a3','#90c9f4','#75b4ff','#8ce5e3','#61dbdc','#b5a0ff','#c788fa','#ee9dda','#ffbb70','#ffe18a','#ff7698'];
AURAS.forEach((a,i)=>a.color=AURA_COLORS[i]);
export function pickAura(random=Math.random){
 // Exactly 1296 equal tickets; each aura owns 1296 / denominator tickets.
 let ticket=Math.floor(random()*1296);
 for(const aura of AURAS){ticket-=1296/aura.denominator;if(ticket<0)return aura;}
 return AURAS.at(-1);
}
export function initAuraInventory(){
 const counts=Object.fromEntries(AURAS.map(a=>[a.name,0]));
 // Remove the former save; rolls now exist only for this page session.
 try{localStorage.removeItem('arena-aura-inventory-v1');}catch{}
 const roll=document.querySelector('#roll'),toggle=document.querySelector('#inventory-toggle'),panel=document.querySelector('#inventory'),close=document.querySelector('#inventory-close'),list=document.querySelector('#aura-list'),total=document.querySelector('#inventory-total'),result=document.querySelector('#roll-result');let busy=false,resultTimer;
 function chance(a){return '1 in '+a.denominator;}
 function render(){const sum=Object.values(counts).reduce((s,n)=>s+n,0);total.textContent=sum+' auras · '+AURAS.filter(a=>counts[a.name]>0).length+'/13 types';document.querySelector('#inventory-count').textContent=sum;list.replaceChildren();for(const a of AURAS){const row=document.createElement('div');row.className='aura-row'+(counts[a.name]?' owned':'');const label=document.createElement('div'),name=document.createElement('strong'),odds=document.createElement('small'),amount=document.createElement('span');name.textContent=a.name;name.style.color=counts[a.name]?a.color:'';odds.title='Exact chance per roll.';odds.textContent=chance(a);amount.textContent=counts[a.name]?'×'+counts[a.name]:'—';label.append(name,odds);row.append(label,amount);list.append(row);}}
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
   counts[aura.name]++;render();
   result.classList.remove('spinning','settling');result.classList.add('revealed');result.setAttribute('aria-live','polite');resultTitle.textContent='';resultName.classList.remove('flip');resultName.textContent=aura.name;resultName.style.color=aura.color;resultChance.textContent=chance(aura);resultStatus.textContent='';
   busy=false;roll.disabled=false;roll.textContent='ROLL';roll.classList.remove('rolling');roll.style.setProperty('--cooldown','0');resultTimer=setTimeout(()=>result.hidden=true,4000);
  }
  requestAnimationFrame(frame);
 });
 render();return{auras:AURAS,get counts(){return{...counts};}};
}
