export function createXp(hud){
 let total=0,currentLevel=1
 const root=document.createElement('div');root.id='xp-bar'
 root.innerHTML='<span id="xp-level" aria-label="Level 1">1</span><div id="xp-track" role="progressbar" aria-label="Experience" aria-valuemin="0" aria-valuemax="10" aria-valuenow="0"><div id="xp-fill"></div><span id="xp-text">0/10</span></div>'
 hud.append(root)
 const track=root.querySelector('#xp-track'),fill=root.querySelector('#xp-fill'),text=root.querySelector('#xp-text')
 function refresh(){
  // Cumulative thresholds: 10, 20, 35, 55, 80, 110, ...
  const threshold=n=>n===0?0:5+2.5*n*(n+1)
  let low=1,high=Math.max(1,Math.ceil(Math.sqrt(total/2.5))+1)
  while(low<high){const mid=Math.floor((low+high)/2);if(threshold(mid)<=total)low=mid+1;else high=mid}
  currentLevel=low
  const level=low,target=threshold(level),start=threshold(level-1)
  const badge=root.querySelector('#xp-level');badge.textContent=String(level);badge.setAttribute('aria-label','Level '+level)
  text.textContent=total+'/'+target
  fill.style.width=((total-start)/(target-start)*100)+'%'
  track.setAttribute('aria-valuemin',String(start));track.setAttribute('aria-valuemax',String(target));track.setAttribute('aria-valuenow',String(total));track.setAttribute('aria-valuetext',total+' / '+target+' XP')
 }
 refresh()
 return {get level(){return currentLevel},get total(){return total},add(amount){if(!Number.isSafeInteger(amount)||amount<=0)return;total=Math.min(Number.MAX_SAFE_INTEGER-40,total+amount);refresh()}}
}
