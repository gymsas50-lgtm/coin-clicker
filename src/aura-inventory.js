export const AURAS=[['Default',2],['Common',4],['Uncommon',6],['Normal',8],['Basic',10],['Plain',12],['Simple',15],['Standard',21],['Regular',26],['Ordinary',32],['Usual',45],['Casual',52],['Secret',64],['In-Dev',16],['Lucky',24],['Monster',96],['ogru',74],['sleep',124],['time',199],['Developer',256],['Speed',50],['doll',159],['ERROR',404]].map(([name,denominator])=>({name,denominator,weight:name==='Developer'?0:1/denominator,special:name==='In-Dev'||name==='Developer',exclusive:name==='Developer'}));
const AURA_COLORS=['#f2f2f2','#b5dfc0','#8fe0a3','#90c9f4','#75b4ff','#8ce5e3','#61dbdc','#b5a0ff','#c788fa','#ee9dda','#ffbb70','#ffe18a','#ff7698','#ffb52e','#83ef75','#68ef65','#246aff','#bb9aff','#8a9dff','#4abfff','#eeeeee','#ffadde','#ff234b'];
AURAS.forEach((a,i)=>a.color=AURA_COLORS[i]);
const AURA_BY_NAME=new Map(AURAS.map(a=>[a.name,a]));
const TOTAL_WEIGHT=AURAS.reduce((sum,a)=>sum+a.weight,0);
export function pickAura(random=Math.random){
 // The displayed 1 in N is a rarity weight; one normalized draw picks the winner.
 let ticket=random()*TOTAL_WEIGHT;
 for(const aura of AURAS){ticket-=aura.weight;if(ticket<0)return aura;}
 return AURAS.findLast(a=>a.weight>0);
}
export function pickLuckyAura(random=Math.random){const first=pickAura(random),second=pickAura(random);return second.denominator>first.denominator?second:first;}
export function initAuraInventory({onEquip=()=>{},getRollSpeed=()=>1,getLuckBonus=()=>0}={}){
 const counts=Object.fromEntries(AURAS.map(a=>[a.name,0]));
 let exclusiveAccess=false;let nextItemId=1;const items=[],discovered=new Set();
 // Remove the former save; rolls now exist only for this page session.
 try{localStorage.removeItem('arena-aura-inventory-v1');}catch{}
 const roll=document.querySelector('#roll'),toggle=document.querySelector('#inventory-toggle'),panel=document.querySelector('#inventory'),close=document.querySelector('#inventory-close'),list=document.querySelector('#aura-list'),total=document.querySelector('#inventory-total'),result=document.querySelector('#roll-result');let busy=false,resultTimer,autoTimer,auto=false,equipped=null,rollCount=0,selected=null,tab='auras';
 const autoButton=document.querySelector('#auto-roll');
 const tabs=[...document.querySelectorAll('[data-inventory-tab]')];tabs.forEach(button=>button.addEventListener('click',()=>{tab=button.dataset.inventoryTab;selected=null;tabs.forEach(b=>b.setAttribute('aria-selected',String(b===button)));render();}));
 function queueAuto(){clearTimeout(autoTimer);if(auto&&!busy)autoTimer=setTimeout(()=>{if(auto&&!busy)roll.click();},1100);}
 autoButton.addEventListener('click',()=>{if(auto)return;auto=true;autoButton.textContent=auto?'AUTO: ON':'AUTO ROLL';autoButton.setAttribute('aria-pressed',String(auto));clearTimeout(autoTimer);if(auto&&!busy)roll.click();});
 function chance(a){return a.exclusive?'Developer exclusive':'1 in '+a.denominator;}
 const symbols=['✦','❧','▲','◌','ϟ','≋','≈','◇','♦','⋈','♨','☀','◉','⌘','♣','♜','◈','☾','◷','✧','➤','❀','⚠'];
 function render(){
  document.dispatchEvent(new Event('progress-change'));
  const remaining=10-rollCount%10;document.querySelector('#luck-status').textContent=remaining===1?'NEXT ROLL · 2× LUCK':(rollCount%10)+' / 10 · 2× LUCK';document.querySelector('#luck-fill').style.width=(rollCount%10/10*100)+'%';document.querySelector('#luck-meter').classList.toggle('ready',remaining===1);
  document.querySelector('#inventory-count').textContent=items.length;
  if(panel.hidden)return;
  const sum=items.length,filtered=items.filter(item=>!!AURA_BY_NAME.get(item.aura).special===(tab==='special'));
  const stacks=new Map();for(const item of filtered)if(!stacks.has(item.aura)||item.id===equipped)stacks.set(item.aura,item);if(selected){const chosen=items.find(i=>i.id===selected),representative=chosen&&stacks.get(chosen.aura);if(representative)selected=representative.id;}
  const owned=([...stacks.values()]).sort((a,b)=>AURA_BY_NAME.get(b.aura).denominator-AURA_BY_NAME.get(a.aura).denominator||a.id-b.id),unique=AURAS.filter(a=>counts[a.name]>0).length;
  total.textContent=sum+' auras · '+unique+'/'+AURAS.length+' types';document.querySelector('#inventory-count').textContent=sum;list.replaceChildren();
  for(const item of owned){
   const a=AURA_BY_NAME.get(item.aura);
   const index=AURAS.indexOf(a),row=document.createElement('div');row.className='aura-row aura-slot owned'+(equipped===item.id?' equipped':'')+(selected===item.id?' selected':'');row.style.setProperty('--aura-color',a.color);
   const button=document.createElement('button');button.type='button';button.className='equip-button slot-click';button.setAttribute('aria-label','View '+a.name);button.setAttribute('aria-pressed',String(selected===item.id));
   const icon=document.createElement('span');icon.className='slot-icon';icon.textContent=symbols[index];icon.setAttribute('aria-hidden','true');
   const name=document.createElement('strong');name.textContent=a.name;name.style.color=a.color;
   const odds=document.createElement('small');odds.textContent=chance(a);odds.title='Rarity weight: 1/N. Drop probability is normalized across all auras.';
   const state=document.createElement('span');state.className='slot-state';state.textContent=equipped===item.id?'EQUIPPED':'VIEW';
   row.dataset.itemId=String(item.id);row.dataset.aura=a.name;button.append(icon,name,odds,state);{const amount=document.createElement('span');amount.className='slot-count special-stack';amount.textContent='×'+counts[a.name];button.append(amount);}button.addEventListener('click',()=>{selected=item.id;render();});row.append(button);list.append(row);
  }
  const slots=Math.max(36,Math.ceil((owned.length+9)/9)*9);for(let i=owned.length;i<slots;i++){const empty=document.createElement('div');empty.className='aura-slot empty-slot';empty.setAttribute('aria-hidden','true');list.append(empty);}
  renderDetails();
 }
 const detailEmpty=document.querySelector('#detail-empty'),detailContent=document.querySelector('#detail-content'),equipButton=document.querySelector('#detail-equip'),deleteButton=document.querySelector('#detail-delete');
 function renderDetails(){const item=items.find(i=>i.id===selected);detailEmpty.hidden=!!item;detailContent.hidden=!item;if(!item)return;const aura=AURA_BY_NAME.get(item.aura);document.querySelector('#detail-icon').textContent=symbols[AURAS.indexOf(aura)];document.querySelector('#detail-name').classList.toggle('dev-gradient-text',aura.name==='In-Dev');document.querySelector('#detail-name').textContent=aura.name;document.querySelector('#detail-name').style.color=aura.color;document.querySelector('#detail-icon').style.color=aura.color;document.querySelector('#detail-chance').textContent=chance(aura);document.querySelector('#detail-roll').textContent=item.exclusiveGrant?'Developer exclusive':item.testGrant?'Test grant':'#'+item.rolledAt.toLocaleString('en-US');equipButton.textContent=equipped===item.id?'Unequip':'Equip';document.querySelector('#detail-stack-row').hidden=false;document.querySelector('#detail-stack').textContent=counts[aura.name];deleteButton.disabled=!!aura.special;deleteButton.textContent=aura.special?'Protected':'Delete ×1';deleteButton.title=aura.special?'Special auras cannot be deleted':'';}
 equipButton.addEventListener('click',()=>{const item=items.find(i=>i.id===selected);if(!item)return;const aura=AURA_BY_NAME.get(item.aura);equipped=equipped===item.id?null:item.id;onEquip(equipped?aura:null,equipped?AURAS.indexOf(aura):-1);render();});
 deleteButton.addEventListener('click',()=>{const index=items.findIndex(i=>i.id===selected);if(index<0)return;const item=items[index];if(AURA_BY_NAME.get(item.aura)?.special)return;if(equipped===item.id){equipped=null;onEquip(null,-1);}counts[item.aura]--;items.splice(index,1);selected=items.find(i=>i.aura===item.aura)?.id||null;render();});
 function setOpen(open){if(open&&document.body.classList.contains('login-open'))return;if(open&&document.pointerLockElement)document.exitPointerLock();panel.hidden=!open;document.body.classList.toggle('inventory-open',open);toggle.setAttribute('aria-expanded',String(open));if(open){render();close.focus();}else toggle.focus();}
 toggle.addEventListener('click',()=>setOpen(panel.hidden));close.addEventListener('click',()=>setOpen(false));document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!panel.hidden)setOpen(false);if(e.code==='KeyI'&&!e.repeat)setOpen(panel.hidden);});
 const rollPool=AURAS.filter(a=>!a.exclusive);
 const resultName=document.querySelector('#result-name'),resultChance=document.querySelector('#result-chance'),resultStatus=document.querySelector('#result-status'),resultTitle=result.querySelector('small');
 roll.addEventListener('click',()=>{
  if(busy||document.body.classList.contains('login-open'))return;clearTimeout(autoTimer);busy=true;roll.disabled=true;roll.textContent='ROLLING';roll.classList.add('rolling');roll.style.setProperty('--cooldown','1');
  const boosted=(rollCount+1)%10===0;let aura=boosted?pickLuckyAura():pickAura();if(getLuckBonus()>0&&Math.random()<getLuckBonus()){const extra=pickAura();if(extra.denominator>aura.denominator)aura=extra;}const duration=3000/Math.max(1,getRollSpeed()),start=performance.now();let finished=false,completionTimer;let nextChange=0,index=Math.floor(Math.random()*rollPool.length);if(boosted){roll.textContent='2× LUCK';roll.classList.add('lucky-roll');}
  clearTimeout(resultTimer);result.hidden=false;result.classList.remove('settling','revealed');result.classList.add('spinning');result.setAttribute('aria-live','off');resultTitle.textContent='';resultStatus.textContent='';resultChance.textContent='';resultName.textContent='';
  function frame(now){
   if(finished)return;
   const elapsed=now-start,progress=Math.min(1,elapsed/duration);roll.style.setProperty('--cooldown',String(1-progress));
   if(progress>=.93&&progress<1)result.classList.add('settling');
   if(elapsed>=nextChange&&progress<.93){index=(index+1+Math.floor(Math.random()*3))%rollPool.length;const preview=rollPool[index];resultName.textContent=preview.name;resultName.style.color=preview.color;resultChance.textContent='';resultName.classList.remove('flip');void resultName.offsetWidth;resultName.classList.add('flip');nextChange=elapsed+65+Math.pow(progress,2.5)*290;}
   if(progress<1){requestAnimationFrame(frame);return;}
   finished=true;clearTimeout(completionTimer);
   const firstDrop=!discovered.has(aura.name)&&counts[aura.name]===0,item={id:nextItemId++,aura:aura.name,rolledAt:rollCount+1,luck:boosted?2:1};
   discovered.add(aura.name);counts[aura.name]++;items.push(item);
   if(firstDrop){equipped=item.id;onEquip(aura,AURAS.indexOf(aura));}
   rollCount++;document.querySelector('#roll-count').textContent=rollCount.toLocaleString('en-US');render();
   result.classList.remove('spinning','settling');result.classList.add('revealed');result.setAttribute('aria-live','polite');resultTitle.textContent='';resultName.classList.remove('flip');resultName.textContent=aura.name;resultName.style.color=aura.color;resultChance.textContent=chance(aura);resultStatus.textContent='';
   busy=false;roll.disabled=false;roll.textContent='ROLL';roll.classList.remove('rolling','lucky-roll');roll.style.setProperty('--cooldown','0');resultTimer=setTimeout(()=>result.hidden=true,4000);queueAuto();
  }
  completionTimer=setTimeout(()=>frame(performance.now()),duration);
  requestAnimationFrame(frame);
 });
 function consumeIngredients(recipe){
  const remove=[];for(const [name,amount] of Object.entries(recipe)){if(AURA_BY_NAME.get(name)?.special)return false;const candidates=items.filter(i=>i.aura===name).sort((a,b)=>Number(a.id===equipped)-Number(b.id===equipped));if(candidates.length<amount)return false;remove.push(...candidates.slice(0,amount));}
  const ids=new Set(remove.map(i=>i.id));if(ids.has(equipped)){equipped=null;onEquip(null,-1);}if(ids.has(selected))selected=null;
  for(let i=items.length-1;i>=0;i--)if(ids.has(items[i].id)){counts[items[i].aura]--;items.splice(i,1);}render();return true;
 }
 render();return{auras:AURAS,consumeIngredients,setExclusiveAccess(allowed){exclusiveAccess=allowed===true;},grantDeveloper(){if(!exclusiveAccess||items.some(i=>i.aura==='Developer'))return;const aura=AURA_BY_NAME.get('Developer'),item={id:nextItemId++,aura:'Developer',rolledAt:0,exclusiveGrant:true};items.push(item);counts.Developer++;discovered.add('Developer');equipped=item.id;onEquip(aura,AURAS.indexOf(aura));render();},exportSave(){return{items,rollCount,equipped,discovered:[...discovered]};},restoreSave(data){if(!data||!Array.isArray(data.items))return;items.length=0;equipped=null;discovered.clear();for(const name of (Array.isArray(data.discovered)?data.discovered:[]))if(AURAS.some(a=>a.name===name))discovered.add(name);for(const a of AURAS)counts[a.name]=0;rollCount=Number.isSafeInteger(data.rollCount)&&data.rollCount>=0?data.rollCount:0;nextItemId=1;for(const item of data.items){if(!AURAS.some(a=>a.name===item.aura)||(!exclusiveAccess&&item.aura==='Developer'))continue;const id=nextItemId++;items.push({...item,id});discovered.add(item.aura);counts[item.aura]++;if(item.id===data.equipped)equipped=id;}const item=items.find(i=>i.id===equipped),index=AURAS.findIndex(a=>a.name===item?.aura);onEquip(index>=0?AURAS[index]:null,index);document.querySelector('#roll-count').textContent=rollCount.toLocaleString('en-US');render();},get counts(){return{...counts};},get items(){return items.map(item=>({...item}));},get equipped(){return equipped;},get rollCount(){return rollCount;},get auto(){return auto;}};
}
