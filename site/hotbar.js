import * as THREE from './vendor/three.module.js'
export const flashlightEnabled=(slot,phase)=>slot===0&&(phase==='morning'||phase==='night')
export function createHotbar(scene,renderer){
 const bar=document.createElement('nav');bar.id='hotbar';bar.setAttribute('aria-label','Quick slots')
 const icon=`<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-35 24 24)"><path d="M18 19h12v21H18z" fill="#737f87" stroke="#d3dce1" stroke-width="1.5"/><path d="M14 10h20l-4 10H18z" fill="#aebbc5"/><ellipse cx="24" cy="10" rx="10" ry="4" fill="#e2edf3"/><ellipse cx="24" cy="10" rx="7" ry="2.4" fill="#a5c8db"/><path d="M21 24h6v5h-6z" fill="#28343d"/></g></svg>`
 let selected=0
 const slots=[]
 for(let i=0;i<7;i++){
  const button=document.createElement('button');button.type='button';button.className='slot';button.setAttribute('aria-label',i===0?'Flashlight, fixed slot':'Empty slot '+(i+1));button.title=i===0?'Flashlight · Cannot be dropped':'Empty'
  button.innerHTML=`<span class="slot-key">${i+1}</span>${i===0?icon+'<span class="slot-lock">◆</span>':''}`
  button.onclick=()=>{select(i);button.blur()};button.draggable=false;bar.append(button);slots.push(button)
 }
 document.body.append(bar)
 function select(slot){selected=slot;slots.forEach((b,i)=>{b.classList.toggle('selected',i===selected);b.setAttribute('aria-pressed',String(i===selected))})}
 select(0)
 addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea,[contenteditable=true]'))return;if(/^[1-7]$/.test(e.key)){e.preventDefault();select(Number(e.key)-1)}})
 const light=new THREE.SpotLight(0xfff1d8,0,30,.43,.60,1.6);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.025;scene.add(light,light.target)
 const model=new THREE.Group(),metal=new THREE.MeshStandardMaterial({color:0x394248,roughness:.38,metalness:.55}),rim=new THREE.MeshStandardMaterial({color:0x87959e,metalness:.7,roughness:.25}),lens=new THREE.MeshStandardMaterial({color:0xb6d2df,roughness:.15})
 const part=(radius,length,z,material)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,24),material);m.rotation.x=Math.PI/2;m.position.z=z;model.add(m)}
 part(.022,.15,0,metal);part(.036,.055,-.095,rim);part(.029,.004,-.125,lens);scene.add(model)
 const orientation=new THREE.Quaternion(),direction=new THREE.Vector3(),position=new THREE.Vector3(),offset=new THREE.Vector3(.23,-.23,-.44)
 return {update(dt,phase,camera,player,eye,yaw,pitch,showModel){
  const held=selected===0,lit=flashlightEnabled(selected,phase)
  slots[0].classList.toggle('lit',lit)
  light.intensity=lit?48:0
  orientation.setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));direction.set(0,0,-1).applyQuaternion(orientation)
  position.set(player.x,player.y+eye,player.z);light.position.copy(position);light.target.position.copy(position).addScaledVector(direction,20)
  model.visible=held&&showModel
  if(model.visible){model.position.copy(offset).applyQuaternion(camera.quaternion).add(camera.position);model.quaternion.copy(camera.quaternion)}
  lens.emissive.setHex(lit?0xddefff:0x000000);lens.emissiveIntensity=lit?.7:0
 },get selected(){return selected}}
}
