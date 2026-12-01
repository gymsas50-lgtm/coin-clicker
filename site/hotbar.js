import {createBatteryNeonMaterial} from './battery-neon.js'
import {seedText} from './world-seed.js'
import * as THREE from './vendor/three.module.js'
export const flashlightEnabled=(slot,phase)=>slot===0&&(phase==='morning'||phase==='night')
export function createHotbar(scene,renderer){
 const bar=document.createElement('nav');bar.id='hotbar';bar.setAttribute('aria-label','Quick slots')
 const icon=`<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-35 24 24)"><path d="M18 19h12v21H18z" fill="#737f87" stroke="#d3dce1" stroke-width="1.5"/><path d="M14 10h20l-4 10H18z" fill="#aebbc5"/><ellipse cx="24" cy="10" rx="10" ry="4" fill="#e2edf3"/><ellipse cx="24" cy="10" rx="7" ry="2.4" fill="#a5c8db"/><path d="M21 24h6v5h-6z" fill="#28343d"/></g></svg>`
 let selected=0,battery=100,batteryUseSeconds=0,saveTimer=0,lastPercent=-1
 try{const saved=localStorage.getItem('flashlight-battery');if(saved!==null&&Number.isFinite(Number(saved)))battery=Math.max(0,Math.min(100,Number(saved)))}catch{}
 const saveBattery=()=>{try{localStorage.setItem('flashlight-battery',String(battery))}catch{}}
 addEventListener('pagehide',saveBattery)
 const inventoryKey='battery-inventory:'+seedText
 const inventory=Array(7).fill(null)
 try{const saved=JSON.parse(localStorage.getItem(inventoryKey)||'[]');for(let i=1;i<7;i++)if(['battery','battery-empty'].includes(saved[i]))inventory[i]=saved[i]}catch{}
 const batteryIcon='<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="16" y="9" width="16" height="33" rx="4" fill="#aaa" stroke="#eee"/><path d="M21 5h6v4h-6z" fill="#ddd"/><path d="M17 17h14v18H17z" fill="#eee"/><path d="M25 19l-6 9h5l-2 6 7-10h-5z" fill="#222"/></svg>'
 const slots=[]
 for(let i=0;i<7;i++){
  const button=document.createElement('button');button.type='button';button.className='slot';button.setAttribute('aria-label',i===0?'Flashlight, fixed slot':'Empty slot '+(i+1));button.title=i===0?'Flashlight · Cannot be dropped':'Empty'
  button.innerHTML=`<span class="slot-key">${i+1}</span>${i===0?icon+'<span class="slot-lock">◆</span>':''}`
  if(inventory[i]){button.insertAdjacentHTML('beforeend',batteryIcon);button.classList.toggle('empty-battery',inventory[i]==='battery-empty');button.setAttribute('aria-label',(inventory[i]==='battery-empty'?'Empty battery':'Battery')+', slot '+(i+1));button.title=inventory[i]==='battery-empty'?'Empty battery':'Battery'}
  button.onclick=()=>{select(i);button.blur()};button.draggable=false;bar.append(button);slots.push(button)
 }
 const batteryUI=document.createElement('div');batteryUI.id='flashlight-battery';batteryUI.setAttribute('role','meter');batteryUI.setAttribute('aria-label','Flashlight battery');batteryUI.setAttribute('aria-valuemin','0');batteryUI.setAttribute('aria-valuemax','100');batteryUI.innerHTML='<span class="battery-shell"><span class="battery-fill"></span></span><span class="battery-percent"></span>'
 bar.append(batteryUI)
 const batteryFill=batteryUI.querySelector('.battery-fill'),batteryText=batteryUI.querySelector('.battery-percent')
 document.body.append(bar)
 const itemHint=document.createElement('div');itemHint.id='item-hint';bar.append(itemHint)
 function saveInventory(){try{localStorage.setItem(inventoryKey,JSON.stringify(inventory))}catch{}}
 function refreshSlot(index){
  slots[index].innerHTML=`<span class="slot-key">${index+1}</span>`+(inventory[index]?batteryIcon:'')
  const empty=inventory[index]==='battery-empty';slots[index].classList.toggle('empty-battery',empty)
  slots[index].title=inventory[index]?(empty?'Empty battery':'Battery'):'Empty'
  slots[index].setAttribute('aria-label',slots[index].title+', slot '+(index+1))
 }
 function useSelected(){
  if(!interactive||inventory[selected]!=='battery'||battery>=100)return false
  battery=Math.min(100,battery+15);inventory[selected]='battery-empty';lastPercent=-1
  refreshSlot(selected);saveInventory();saveBattery();return true
 }
 renderer.domElement.addEventListener('mousedown',e=>{if(e.button===0&&document.pointerLockElement===renderer.domElement)useSelected()})
 function select(slot){selected=slot;slots.forEach((b,i)=>{b.classList.toggle('selected',i===selected);b.setAttribute('aria-pressed',String(i===selected))})}
 select(0)
 addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea,[contenteditable=true]'))return;if(/^[1-7]$/.test(e.key)){e.preventDefault();select(Number(e.key)-1)}})
 const light=new THREE.SpotLight(0xfff1d8,0,30,.43,.60,1.6);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.025;scene.add(light,light.target)
 const model=new THREE.Group()
 const metal=new THREE.MeshStandardMaterial({color:0x252e35,roughness:.32,metalness:.72}),rim=new THREE.MeshStandardMaterial({color:0x8998a3,roughness:.23,metalness:.85}),rubber=new THREE.MeshStandardMaterial({color:0x111820,roughness:.82}),lens=new THREE.MeshStandardMaterial({color:0xa9cbdc,roughness:.12,metalness:.35})
 // A single revolved closed shell, widening continuously into the reflector head.
 const profile=[[-.15,0],[-.15,.021],[-.145,.025],[-.12,.026],[.035,.026],[.05,.029],[.075,.043],[.10,.047],[.12,.047],[.125,.043],[.125,0]]
 const shell=new THREE.Mesh(new THREE.LatheGeometry(profile.map(([z,r])=>new THREE.Vector2(r,z)),64),metal);shell.rotation.x=-Math.PI/2;model.add(shell)
 function ring(radius,tube,z,material){const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,64),material);m.position.z=z;model.add(m)}
 for(let i=0;i<9;i++)ring(.0265,.0015,.105-i*.013,rubber)
 ring(.044,.0035,-.119,rim);ring(.025,.002,.14,rim)
 const glass=new THREE.Mesh(new THREE.CircleGeometry(.041,64),lens);glass.position.z=-.126;glass.rotation.y=Math.PI;model.add(glass)
 const reflector=new THREE.Mesh(new THREE.ConeGeometry(.036,.025,48,1,true),rim);reflector.rotation.x=-Math.PI/2;reflector.position.z=-.108;model.add(reflector)
 const button=new THREE.Mesh(new THREE.SphereGeometry(.009,16,10),rubber);button.scale.set(1,.4,1.5);button.position.set(0,.027,-.012);model.add(button)
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});scene.add(model)
 // Depth-tested optical glare: hidden by terrain and strongest along the lens axis.
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128
 const glowContext=glowCanvas.getContext('2d'),gradient=glowContext.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'rgba(255,255,245,1)');gradient.addColorStop(.07,'rgba(255,250,224,.95)');gradient.addColorStop(.22,'rgba(255,237,194,.40)');gradient.addColorStop(.55,'rgba(218,234,255,.09)');gradient.addColorStop(1,'rgba(218,234,255,0)')
 glowContext.fillStyle=gradient;glowContext.fillRect(0,0,128,128)
 const glowTexture=new THREE.CanvasTexture(glowCanvas);glowTexture.colorSpace=THREE.SRGBColorSpace
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:0xfff4df,transparent:true,blending:THREE.AdditiveBlending,depthTest:true,depthWrite:false,toneMapped:false,opacity:0}));scene.add(glow)
 const heldBattery=new THREE.Group(),batteryBodyMat=new THREE.MeshStandardMaterial({color:0xb4b8b9,metalness:.6,roughness:.35}),batteryNeonMat=createBatteryNeonMaterial(),batteryCapMat=new THREE.MeshStandardMaterial({color:0xdddddd,metalness:.7,roughness:.3})
 const batteryBody=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.13,24),batteryBodyMat),batteryBand=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.075,32),batteryNeonMat),batteryTip=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.012,16),batteryCapMat)
 batteryBand.position.y=-.002;batteryTip.position.y=.069;heldBattery.add(batteryBody,batteryBand,batteryTip);heldBattery.visible=false;scene.add(heldBattery)
 const viewer=new THREE.Vector3()
 let glare=0
 const orientation=new THREE.Quaternion(),lag=new THREE.Quaternion(),direction=new THREE.Vector3(),position=new THREE.Vector3(),offset=new THREE.Vector3(.29,-.21,-.43),gripPoint=new THREE.Vector3(0,-1.02,0)
 let initialized=false,wasHeld=false,drawProgress=0,interactive=true
 const drawOffset=new THREE.Vector3(),tilt=new THREE.Quaternion()
 return {setInteractive(value){interactive=value},useSelected,dropSelected(place){
  const item=inventory[selected];if(!item||selected===0)return false
  if(!place(item==='battery-empty'))return false
  inventory[selected]=null;refreshSlot(selected);saveInventory();return true
 },get hasSpace(){return inventory.slice(1).includes(null)},addBattery(used=false){
  const index=inventory.findIndex((item,i)=>i>0&&item===null);if(index<0)return false
  inventory[index]=used?'battery-empty':'battery';refreshSlot(index)
  try{localStorage.setItem(inventoryKey,JSON.stringify(inventory))}catch{}
  return true
 },update(dt,phase,camera,player,eye,yaw,pitch,showModel,grip){
  const batteryHeld=['battery','battery-empty'].includes(inventory[selected]),usedBattery=inventory[selected]==='battery-empty'
  itemHint.textContent=batteryHeld?(usedBattery?'Empty battery · Q to drop':'LMB · Recharge +15%   /   Q · Drop'):''
  batteryBand.visible=!usedBattery
  const held=selected===0
  drawProgress=THREE.MathUtils.clamp(drawProgress+(held?1:-1)*Math.max(0,dt)/(held?.38:.28),0,1)
  const drawAmount=drawProgress*drawProgress*(3-2*drawProgress),lowered=1-drawAmount
  const wantsLight=flashlightEnabled(selected,phase)&&drawProgress===1
  light.intensity=wantsLight&&battery>0?48:0
  if(light.intensity>0&&!document.hidden){
   batteryUseSeconds+=Math.max(0,Math.min(dt,.1))
   if(batteryUseSeconds>=5){const spent=Math.floor(batteryUseSeconds/5);batteryUseSeconds-=spent*5;battery=Math.max(0,battery-spent);saveBattery()}
  }
  const lit=wantsLight&&battery>0,percent=battery>0?Math.ceil(battery):0
  if(percent!==lastPercent){lastPercent=percent;batteryFill.style.width=battery+'%';batteryText.textContent=percent+'%';batteryUI.setAttribute('aria-valuenow',String(percent));batteryUI.title=percent?'Flashlight battery':'Battery empty'}
  saveTimer+=dt;if(saveTimer>=5){saveTimer=0;saveBattery()}
  slots[0].classList.toggle('lit',lit)
  light.intensity=lit?48:0
  orientation.setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'))
  if(!initialized||held&&!wasHeld){lag.copy(orientation);initialized=true}
  // Lag both the orbit around the eyes and the aim, using camera rotation only.
  // Translation stays immediate: walking adds no inertia or procedural bob.
  lag.slerp(orientation,1-Math.exp(-Math.min(dt,.05)*13));wasHeld=held
  model.visible=drawProgress>0
  tilt.setFromAxisAngle(new THREE.Vector3(1,0,0),-.85*lowered)
  model.quaternion.copy(lag).multiply(tilt)
  if(showModel){model.position.copy(drawOffset.copy(offset).add(new THREE.Vector3(.035*lowered,-.48*lowered,.13*lowered))).applyQuaternion(lag).add(camera.position)}
  else if(grip){grip.updateWorldMatrix(true,false);model.position.copy(gripPoint).applyMatrix4(grip.matrixWorld)}
  else{model.position.set(player.x,player.y+eye-.25,player.z)}
  heldBattery.visible=batteryHeld
  if(batteryHeld){
   heldBattery.quaternion.copy(lag)
   if(showModel){heldBattery.position.set(.26,-.20,-.40).applyQuaternion(lag).add(camera.position)}
   else if(grip){grip.updateWorldMatrix(true,false);heldBattery.position.copy(gripPoint).applyMatrix4(grip.matrixWorld)}
  }
  direction.set(0,0,-1).applyQuaternion(model.quaternion)
  position.set(0,0,-.129).applyQuaternion(model.quaternion).add(model.position)
  light.position.copy(position);light.target.position.copy(position).addScaledVector(direction,20)
  viewer.copy(camera.position).sub(position)
  const distance=viewer.length(),facing=viewer.normalize().dot(direction)
  const alignment=THREE.MathUtils.smoothstep(facing,.76,.997)
  const targetGlare=lit?(.035*Math.max(0,facing)+alignment*.92):0
  glare+=(targetGlare-glare)*(1-Math.exp(-Math.min(dt,.05)*16))
  glow.visible=lit&&glare>.001;glow.position.copy(position).addScaledVector(direction,.004)
  glow.material.opacity=glare
  const haloSize=.12+alignment*Math.min(2.6,.30+distance*.11)
  glow.scale.setScalar(haloSize)
  lens.emissive.setHex(lit?0xddefff:0x000000);lens.emissiveIntensity=lit?4:0
 },get selected(){return selected},get drawAmount(){return inventory[selected]?1:drawProgress*drawProgress*(3-2*drawProgress)}}
}
