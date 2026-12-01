import * as THREE from './vendor/three.module.js'
import {WORLD_SEED,seedText} from './world-seed.js'
import {chunkHeight,isEmptyChunk} from './terrain.js'
import {treeLayout} from './trees.js'
import {rockLayout} from './rocks.js'
export function batteryLayout(cx,cz){
 if(isEmptyChunk(cx,cz))return null
 let s=(Math.imul(cx,97861)^Math.imul(cz,627301)^WORLD_SEED^0x137ab83)>>>0
 const random=()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}
 if(random()>=.1)return null
 const blockers=[...treeLayout(cx,cz),...rockLayout(cx,cz)]
 for(let i=0;i<60;i++){const x=cx*16+1+random()*14,z=cz*16+1+random()*14;if(blockers.every(p=>Math.hypot(x-p.x,z-p.z)>1.3))return {x,z,y:chunkHeight(cx,cz)}}
 return null
}
export function createBatteryPickups(scene,hotbar){
 const items=new Map(),collected=new Set(),storageKey='collected-batteries:'+seedText
 try{for(const key of JSON.parse(localStorage.getItem(storageKey)||'[]'))collected.add(key)}catch{}
 const geometry=new THREE.CylinderGeometry(.085,.085,.29,20),capGeo=new THREE.CylinderGeometry(.038,.038,.025,16),bandGeo=new THREE.CylinderGeometry(.086,.086,.07,20)
 const body=new THREE.MeshStandardMaterial({color:0xb4b8b9,metalness:.65,roughness:.35}),dark=new THREE.MeshStandardMaterial({color:0x202326,roughness:.5}),cap=new THREE.MeshStandardMaterial({color:0xe4e6e3,metalness:.7,roughness:.3}),mark=new THREE.MeshBasicMaterial({color:0xe8eee6})
 const plusGeo=new THREE.BoxGeometry(.045,.01,.003),crossGeo=new THREE.BoxGeometry(.01,.045,.003)
 const prompt=document.createElement('div');prompt.id='pickup-prompt';prompt.hidden=true;document.body.append(prompt)
 let nearest=null,elapsed=0,lastChunk=''
 addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.repeat||!nearest||e.target.closest('input,select,textarea,button,[contenteditable=true]'))return;e.preventDefault();if(!hotbar.addBattery())return;collected.add(nearest.key);scene.remove(nearest.group);items.delete(nearest.key);nearest=null;prompt.hidden=true;try{localStorage.setItem(storageKey,JSON.stringify([...collected]))}catch{}})
 return {update(dt,player,freeCamera){
  elapsed+=dt
  const cx=Math.floor(player.x/16),cz=Math.floor(player.z/16),signature=cx+','+cz
  if(signature!==lastChunk){lastChunk=signature
   for(const [key,item] of items)if(Math.abs(item.cx-cx)>7||Math.abs(item.cz-cz)>7){scene.remove(item.group);items.delete(key)}
   for(let z=cz-7;z<=cz+7;z++)for(let x=cx-7;x<=cx+7;x++){
    const key=x+','+z;if(items.has(key)||collected.has(key))continue;const p=batteryLayout(x,z);if(!p)continue
    const group=new THREE.Group(),mesh=new THREE.Mesh(geometry,body),band=new THREE.Mesh(bandGeo,dark),tip=new THREE.Mesh(capGeo,cap)
    band.position.y=.105;tip.position.y=.157;group.add(mesh,band,tip)
    const plus=new THREE.Mesh(plusGeo,mark);plus.position.set(0,.025,.086);const cross=new THREE.Mesh(crossGeo,mark);cross.position.copy(plus.position);group.add(plus,cross)
    group.position.set(p.x,p.y+.24,p.z);scene.add(group);items.set(key,{key,cx:x,cz:z,group,baseY:p.y+.24})
   }
  }
  nearest=null;let closest=2
  for(const item of items.values()){item.group.rotation.y+=dt*.45;const d=Math.hypot(player.x-item.group.position.x,player.z-item.group.position.z,player.y+.3-item.baseY);if(!freeCamera&&!document.hidden&&d<closest){closest=d;nearest=item}}
  prompt.hidden=!nearest;prompt.textContent=hotbar.hasSpace?'E · Pick up battery':'Inventory full'
 }}
}
