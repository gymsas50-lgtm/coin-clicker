import {stepThrownItem} from './thrown-item.js'
import {createBatteryModelFactory} from './battery-model.js'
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
export function createBatteryPickups(scene,hotbar,obstacles=[],solids=[]){
 const items=new Map(),collected=new Set(),storageKey='collected-batteries:'+seedText
 const dropped=new Map(),dropKey='dropped-batteries:'+seedText
 try{const saved=JSON.parse(localStorage.getItem(dropKey)||'[]');for(const item of saved)if(typeof item.key==='string'&&[item.x,item.y,item.z].every(Number.isFinite))dropped.set(item.key,item)}catch{}
 const saveDropped=()=>{try{localStorage.setItem(dropKey,JSON.stringify([...dropped.values()]))}catch{}}
 addEventListener('pagehide',saveDropped)
 try{for(const key of JSON.parse(localStorage.getItem(storageKey)||'[]'))collected.add(key)}catch{}
 const batteryModels=createBatteryModelFactory()
 const outlineMaterial=new THREE.MeshBasicMaterial({color:0x9effe6,side:THREE.BackSide,toneMapped:false})
 const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=64
 const ctx=haloCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32)
 gradient.addColorStop(0,'rgba(100,255,208,.35)');gradient.addColorStop(.3,'rgba(65,255,195,.16)');gradient.addColorStop(1,'rgba(65,255,195,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 const haloMaterial=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(haloCanvas),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}),haloGeo=new THREE.PlaneGeometry(1.3,1.3)
 const nearbyLights=Array.from({length:2},()=>{const light=new THREE.PointLight(0x67ffd1,0,2.2,2);scene.add(light);return light})
 const ray=new THREE.Raycaster(),center=new THREE.Vector2()
 const prompt=document.createElement('div');prompt.id='pickup-prompt';prompt.hidden=true;document.body.append(prompt)

 function spawnItem(p,key,used=false){const x=Math.floor(p.x/16),z=Math.floor(p.z/16)
    const model=batteryModels.create(used),visual=model.group,{mesh,tip}=model,group=new THREE.Group();group.add(visual)
    const outline=new THREE.Group();outline.visible=false
    for(const original of [mesh,tip]){const edge=new THREE.Mesh(original.geometry,outlineMaterial);edge.position.copy(original.position);edge.scale.set(1.14,1.08,1.14);outline.add(edge)}
    visual.add(outline)
    const halo=new THREE.Mesh(haloGeo,haloMaterial);halo.rotation.x=-Math.PI/2;halo.position.y=-.23;halo.visible=!used;group.add(halo)
    group.position.set(p.x,p.center?p.y:p.y+.24,p.z)
    if(p.motion)visual.rotation.set(p.motion.rx,p.motion.ry,p.motion.rz)
    scene.add(group);items.set(key,{key,cx:x,cz:z,group,visual,halo,mesh,outline,baseY:group.position.y,used,motion:p.motion||null})
 }
 let nearest=null,elapsed=0,lastChunk='',saveClock=0
 addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.repeat||!nearest||e.target.closest('input,select,textarea,button,[contenteditable=true]'))return;e.preventDefault();if(!hotbar.addBattery(nearest.used))return;if(dropped.has(nearest.key)){dropped.delete(nearest.key);saveDropped()}else collected.add(nearest.key);scene.remove(nearest.group);items.delete(nearest.key);nearest=null;prompt.hidden=true;try{localStorage.setItem(storageKey,JSON.stringify([...collected]))}catch{}})
 return {drop(player,yaw,used=false,pitch=0,eye=1.62){
  const dir=new THREE.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
  const origin=new THREE.Vector3(player.x,player.y+eye-.16,player.z)
  // Start close to the player so nearby walls intercept the throw rather than being skipped.
  origin.addScaledVector(dir,.28)
  const key='drop:'+Date.now().toString(36)+':'+Math.random().toString(36).slice(2)
  const motion={x:origin.x,y:origin.y,z:origin.z,vx:dir.x*7.5+(player.vx||0)*.45,vy:dir.y*7.5+1.5+(player.vy||0)*.25,vz:dir.z*7.5+(player.vz||0)*.45,rx:0,ry:yaw,rz:0,sx:7,sy:2,sz:3,sleeping:false}
  const record={key,x:origin.x,y:origin.y,z:origin.z,center:true,used,motion}
  dropped.set(key,record);spawnItem(record,key,used);saveDropped();return true
 },update(dt,player,freeCamera,camera){
  if(document.hidden)return
  elapsed+=dt;saveClock+=dt
  for(const [key,record] of dropped){
   const motion=record.motion;if(!motion||!items.has(key))continue
   const wasSleeping=motion.sleeping;stepThrownItem(motion,dt,solids,(x,z)=>{const cx=Math.floor(x/16),cz=Math.floor(z/16);return isEmptyChunk(cx,cz)?null:chunkHeight(cx,cz)})
   record.x=motion.x;record.y=motion.y;record.z=motion.z
   const item=items.get(key)
   if(item){item.group.position.set(motion.x,motion.y,motion.z);item.visual.rotation.set(motion.rx,motion.ry,motion.rz);item.baseY=motion.y;item.cx=Math.floor(motion.x/16);item.cz=Math.floor(motion.z/16)}
   if(motion.y< -35){if(item)scene.remove(item.group);items.delete(key);dropped.delete(key);saveDropped()}
   else if(motion.sleeping!==wasSleeping)saveDropped()
  }
  if(saveClock>=.5){saveClock=0;saveDropped()}
  const cx=Math.floor(player.x/16),cz=Math.floor(player.z/16),signature=cx+','+cz
  if(signature!==lastChunk){lastChunk=signature
   for(const [key,item] of items)if((!item.motion||item.motion.sleeping)&&(Math.abs(item.cx-cx)>7||Math.abs(item.cz-cz)>7)){scene.remove(item.group);items.delete(key)}
   for(let z=cz-7;z<=cz+7;z++)for(let x=cx-7;x<=cx+7;x++){
    const key=x+','+z;if(items.has(key)||collected.has(key))continue;const p=batteryLayout(x,z);if(!p)continue
    spawnItem(p,key)
   }
  }
  for(const record of dropped.values())if(!items.has(record.key)&&Math.abs(Math.floor(record.x/16)-cx)<=7&&Math.abs(Math.floor(record.z/16)-cz)<=7)spawnItem(record,record.key,record.used)
  const closeItems=[...items.values()].map(item=>({item,d:Math.hypot(player.x-item.group.position.x,player.z-item.group.position.z)})).filter(entry=>!entry.item.used&&entry.d<12).sort((a,b)=>a.d-b.d)
  nearbyLights.forEach((light,i)=>{const entry=closeItems[i];light.intensity=entry?.32:0;if(entry)light.position.copy(entry.item.group.position)})
  nearest=null
  const candidates=[]
  for(const item of items.values()){
   if(!item.motion)item.visual.rotation.y+=dt*.45
   if(item.motion){
    const below=solids.filter(b=>item.group.position.x>=b.minX&&item.group.position.x<=b.maxX&&item.group.position.z>=b.minZ&&item.group.position.z<=b.maxZ&&b.maxY<=item.group.position.y).reduce((h,b)=>Math.max(h,b.maxY),-Infinity)
    item.halo.visible=!item.used&&Number.isFinite(below)&&item.group.position.y-below<1
    if(Number.isFinite(below))item.halo.position.y=below-item.group.position.y+.012
   }
   item.outline.visible=false
   const distance=Math.hypot(player.x-item.group.position.x,player.z-item.group.position.z,player.y+.3-item.baseY)
   if(distance<2.4)candidates.push(item)
  }
  if(!freeCamera&&!document.hidden&&camera&&candidates.length){
   camera.updateMatrixWorld();ray.setFromCamera(center,camera);ray.far=5
   for(const item of candidates)item.group.updateMatrixWorld(true)
   const hits=ray.intersectObjects(candidates.map(item=>item.mesh),false)
   if(hits.length){
    const hit=hits[0];ray.far=hit.distance
    const blocked=ray.intersectObjects(obstacles,false).some(block=>block.distance<hit.distance-.015)
    if(!blocked){nearest=candidates.find(item=>item.mesh===hit.object);nearest.outline.visible=true}
   }
  }
  prompt.hidden=!nearest;prompt.textContent=hotbar.hasSpace?(nearest?.used?'E · Pick up empty battery':'E · Pick up battery'):'Inventory full'
 }}
}
