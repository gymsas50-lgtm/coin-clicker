import {WORLD_SEED} from './world-seed.js'
export function chunkHeight(x,z){
 if(x===0&&z===0)return 0
 let h=((Math.imul(x,374761393)+Math.imul(z,668265263))^WORLD_SEED)|0
 h=Math.imul(h^(h>>>13),1274126177);h=(h^(h>>>16))>>>0
 return (h%5)*.25
}

// Independent coordinate hash: stable holes without changing terrace heights.
export function isEmptyChunk(x,z){
 if((x===0&&z===0)||isMeadowChunk(x,z))return false
 let h=(Math.imul(x,1597334677)^Math.imul(z,3812015801)^0x6a09e667^WORLD_SEED)>>>0
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 h=(h^(h>>>16))>>>0
 return h/4294967296<.001
}

// Non-overlapping 3x3 regions avoid multiplying the chance through overlapping centres.
export function isMeadowChunk(x,z){
 const rx=Math.floor(x/3),rz=Math.floor(z/3)
 let h=(Math.imul(rx,198491317)^Math.imul(rz,6542989)^WORLD_SEED^0x452ab731)>>>0
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 h=(h^(h>>>16))>>>0
 return h/4294967296<.20
}
