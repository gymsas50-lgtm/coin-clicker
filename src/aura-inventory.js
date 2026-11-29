export const AURAS=[['Default',2],['Common',4],['Uncommon',6],['Normal',8],['Basic',10],['Plain',12],['Simple',15],['Standard',21],['Regular',26],['Ordinary',32],['Usual',45],['Casual',52],['Secret',64]].map(([name,denominator])=>({name,denominator,weight:1/denominator}));
const AURA_COLORS=['#f2f2f2','#b5dfc0','#8fe0a3','#90c9f4','#75b4ff','#8ce5e3','#61dbdc','#b5a0ff','#c788fa','#ee9dda','#ffbb70','#ffe18a','#ff7698'];
AURAS.forEach((a,i)=>a.color=AURA_COLORS[i]);
const TOTAL_WEIGHT=AURAS.reduce((sum,a)=>sum+a.weight,0);
export function pickAura(random=Math.random){
 // The displayed 1 in N is a rarity weight; one normalized draw picks the winner.
 let ticket=random()*TOTAL_WEIGHT;
 for(const aura of AURAS){ticket-=aura.weight;if(ticket<0)return aura;}
 return AURAS.at(-1);
}
export function initAuraInventory({onEquip=()=>{}}={}){
 const counts=Object.fromEntries(AURAS.map(a=>[a.name,0]));
 // Remove the former save; rolls now exist only for this page session.
 try{localStorage.removeItem('arena-aura-inventory-v1');}catch{}
 const roll=document.querySelector('#roll'),toggle=document.querySelector('#inventory-toggle'),panel=document.querySelector('#inventory'),close=document.querySelector('#inventory-close'),list=document.querySelector('#aura-list'),total=document.querySelector('#inventory-total'),result=document.querySelector('#roll-result');let busy=false,resultTimer,autoTimer,auto=false,equipped=null,rollCount=0;
 const autoButton=document.querySelector('#auto-roll');
 function queueAuto(){clearTimeout(autoTimer);if(auto&&!busy)autoTimer=setTimeout(()=>{if(auto&&!busy)roll.click();},1100);}
 autoButton.addEventListener('click',()=>{auto=!auto;autoButton.textContent=auto?'AUTO: ON':'AUTO ROLL';autoButton.setAttribute('aria-pressed',String(auto));clearTimeout(autoTimer);if(auto&&!busy)roll.click();});
 function chance(a){return '1 in '+a.denominator;}
 function render(){const sum=Object.values(counts).reduce((s,n)=>s+n,0);total.textContent=sum+' auras · '+AURAS.filter(a=>counts[a.name]>0).length+'/13 types';document.querySelector('#inventory-count').textContent=sum;list.replaceChildren();for(const a of AURAS){const row=document.createElement('div');row.className='aura-row'+(counts[a.name]?' owned':'');const label=document.createElement('div'),name=document.createElement('strong'),odds=document.createElement('small'),amount=document.createElement('span');name.textContent=a.name;name.style.color=counts[a.name]?a.color:'';odds.title='Rarity weight: 1/N. Drop probability is normalized across all auras.';odds.textContent=chance(a);amount.textContent=counts[a.name]?'×'+counts[a.name]:'—';label.append(name,odds);const actions=document.createElement('div');actions.className='aura-actions';const equip=document.createElement('button');equip.type='button';equip.className='equip-button';equip.textContent=equipped===a.name?'Unequip':'Equip';equip.disabled=!counts[a.name];equip.setAttribute('aria-label',(equipped===a.name?'Unequip ':'Equip ')+a.name);equip.addEventListener('click',()=>{equipped=equipped===a.name?null:a.name;onEquip(equipped?a:null,equipped?AURAS.indexOf(a):-1);render();});if(equipped===a.name)row.classList.add('equipped');actions.append(amount,equip);row.append(label,actions);list.append(row);}}
 function setOpen(open){panel.hidden=!open;document.body.classList.toggle('inventory-open',open);toggle.setAttribute('aria-expanded',String(open));if(open)close.focus();else toggle.focus();}
 toggle.addEventListener('click',()=>setOpen(panel.hidden));close.addEventListener('click',()=>setOpen(false));document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!panel.hidden)setOpen(false);if(e.code==='KeyI'&&!e.repeat)setOpen(panel.hidden);});
 const resultName=document.querySelector('#result-name'),resultChance=document.querySelector('#result-chance'),resultStatus=document.querySelector('#result-status'),resultTitle=result.querySelector('small');
 roll.addEventListener('click',()=>{
  if(busy)return;clearTimeout(autoTimer);busy=true;roll.disabled=true;roll.textContent='ROLLING';roll.classList.add('rolling');roll.style.setProperty('--cooldown','1');
  const aura=pickAura(),duration=3000,start=performance.now();let nextChange=0,index=Math.floor(Math.random()*AURAS.length);
  clearTimeout(resultTimer);result.hidden=false;result.classList.remove('settling','revealed');result.classList.add('spinning');result.setAttribute('aria-live','off');resultTitle.textContent='';resultStatus.textContent='';resultChance.textContent='';resultName.textContent='';
  function frame(now){
   const elapsed=now-start,progress=Math.min(1,elapsed/duration);roll.style.setProperty('--cooldown',String(1-progress));
   if(progress>=.93&&progress<1)result.classList.add('settling');
   if(elapsed>=nextChange&&progress<.93){index=(index+1+Math.floor(Math.random()*3))%AURAS.length;const preview=AURAS[index];resultName.textContent=preview.name;resultName.style.color=preview.color;resultChance.textContent='';resultName.classList.remove('flip');void resultName.offsetWidth;resultName.classList.add('flip');nextChange=elapsed+65+Math.pow(progress,2.5)*290;}
   if(progress<1){requestAnimationFrame(frame);return;}
   counts[aura.name]++;rollCount++;document.querySelector('#roll-count').textContent=rollCount.toLocaleString('en-US');render();
   result.classList.remove('spinning','settling');result.classList.add('revealed');result.setAttribute('aria-live','polite');resultTitle.textContent='';resultName.classList.remove('flip');resultName.textContent=aura.name;resultName.style.color=aura.color;resultChance.textContent=chance(aura);resultStatus.textContent='';
   busy=false;roll.disabled=false;roll.textContent='ROLL';roll.classList.remove('rolling');roll.style.setProperty('--cooldown','0');resultTimer=setTimeout(()=>result.hidden=true,4000);queueAuto();
  }
  requestAnimationFrame(frame);
 });
 render();return{auras:AURAS,get counts(){return{...counts};},get equipped(){return equipped;},get rollCount(){return rollCount;},get auto(){return auto;}};
}
