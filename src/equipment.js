import * as THREE from 'three';
export function initEquipment({player,inventory,station}){
 const recipe={Default:3,Common:2,Normal:1},items=[];let nextId=1,equipped=null,wasNear=false,dismissed=false,signature='';
 const gearPanel=document.querySelector('#equipment-panel'),craftPanel=document.querySelector('#craft-panel'),gearToggle=document.querySelector('#equipment-toggle'),craftButton=document.querySelector('#craft-glove'),gearList=document.querySelector('#equipment-list');
 const glove=new THREE.Group();glove.name='Crafted speed glove';glove.visible=false;player.getObjectByName('Right Arm').add(glove);
 const leather=new THREE.MeshStandardMaterial({color:0x303b46,roughness:.65}),metal=new THREE.MeshStandardMaterial({color:0xd1b27c,metalness:.6,roughness:.35});
 function part(size,pos,material){const o=new THREE.Mesh(new THREE.BoxGeometry(...size),material);o.position.set(...pos);o.castShadow=true;glove.add(o);}
 part([.39,.24,.39],[0,-.255,0],leather);part([.405,.06,.405],[0,-.15,0],metal);part([.24,.13,.03],[0,-.26,-.21],metal);
 function closeInventory(){const panel=document.querySelector('#inventory');if(!panel.hidden)document.querySelector('#inventory-close').click();}
 function closeGear(){gearPanel.hidden=true;document.body.classList.remove('gear-open');gearToggle.setAttribute('aria-expanded','false');}
 function closeCraft(manual=true){craftPanel.hidden=true;document.body.classList.remove('crafting-open');if(manual)dismissed=true;}
 function prepare(){closeInventory();if(document.pointerLockElement)document.exitPointerLock();}
 function renderGear(){document.dispatchEvent(new Event('progress-change'));gearList.replaceChildren();document.querySelector('#equipment-empty').hidden=items.length>0;document.querySelector('#equipment-count').textContent=String(items.length);for(const item of items){const row=document.createElement('div');row.className='gear-item'+(equipped===item.id?' equipped':'');const text=document.createElement('div'),name=document.createElement('strong'),bonus=document.createElement('small'),button=document.createElement('button');name.textContent='Swift Glove';bonus.textContent='+25% roll speed · 2.4s';text.append(name,bonus);button.textContent=equipped===item.id?'Unequip':'Equip';button.type='button';button.addEventListener('click',()=>{equipped=equipped===item.id?null:item.id;glove.visible=equipped!==null;renderGear();});row.append(text,button);gearList.append(row);}}
 function renderRecipe(){const counts=inventory.counts;let enough=true;for(const [name,amount] of Object.entries(recipe)){const have=counts[name]||0,element=document.querySelector('[data-recipe="'+name+'"]');element.textContent=have+' / '+amount;element.classList.toggle('enough',have>=amount);if(have<amount)enough=false;}craftButton.disabled=!enough;craftButton.textContent=enough?'Craft Swift Glove':'Not enough auras';}
 gearToggle.addEventListener('click',()=>{if(!gearPanel.hidden){closeGear();return;}prepare();closeCraft();gearPanel.hidden=false;document.body.classList.add('gear-open');gearToggle.setAttribute('aria-expanded','true');renderGear();});
 document.querySelector('#equipment-close').addEventListener('click',closeGear);document.querySelector('#craft-close').addEventListener('click',()=>closeCraft());
 document.querySelector('#inventory-toggle').addEventListener('click',()=>{closeGear();closeCraft();});
 document.addEventListener('keydown',e=>{if(e.code==='Escape'){closeGear();closeCraft();}if(e.code==='KeyI'){closeGear();closeCraft();}});
 craftButton.addEventListener('click',()=>{if(!inventory.consumeIngredients(recipe)){renderRecipe();return;}items.push({id:nextId++,name:'Swift Glove'});renderRecipe();renderGear();document.querySelector('#craft-status').textContent='Swift Glove crafted! Open Equipment to equip it.';});
 renderRecipe();renderGear();
 return{exportSave(){return{items,equipped};},restoreSave(data){items.length=0;equipped=null;nextId=1;for(const item of (Array.isArray(data?.items)?data.items:[])){const id=nextId++;items.push({id,name:'Swift Glove'});if(item.id===data.equipped)equipped=id;}glove.visible=equipped!==null;renderGear();renderRecipe();},get speed(){return equipped!==null?1.25:1;},get items(){return items.map(i=>({...i}));},get equipped(){return equipped;},glove,
 update(){if(document.body.classList.contains('login-open'))return;const distance=Math.hypot(player.position.x-station.group.position.x,player.position.z-station.group.position.z),near=distance<3;if(!near){dismissed=false;if(!craftPanel.hidden)closeCraft(false);}if(near&&!wasNear&&!dismissed){prepare();closeGear();craftPanel.hidden=false;document.body.classList.add('crafting-open');document.querySelector('#craft-status').textContent='';renderRecipe();}wasNear=near;
 const current=JSON.stringify(inventory.counts);if(current!==signature){signature=current;if(!craftPanel.hidden)renderRecipe();}
 }};
}
