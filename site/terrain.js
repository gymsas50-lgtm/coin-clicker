export function chunkHeight(x,z){
 if(x===0&&z===0)return 0
 let h=(Math.imul(x,374761393)+Math.imul(z,668265263))|0
 h=Math.imul(h^(h>>>13),1274126177);h=(h^(h>>>16))>>>0
 return (h%5)*.25
}
