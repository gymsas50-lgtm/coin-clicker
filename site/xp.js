export function createXp(hud){
 let total=0
 const root=document.createElement('div');root.id='xp-bar'
 root.innerHTML='<div id="xp-track" role="progressbar" aria-label="Experience" aria-valuemin="0" aria-valuemax="10" aria-valuenow="0"><div id="xp-fill"></div><span id="xp-text">0/10</span></div><span id="xp-level" aria-label="Level 1">1</span>'
 hud.append(root)
 const track=root.querySelector('#xp-track'),fill=root.querySelector('#xp-fill'),text=root.querySelector('#xp-text')
 function refresh(){
  const target=total<10?10:30+Math.floor((total-10)/20)*20
  const start=target===10?0:target===30?10:target-20
  const level=total<10?1:2+Math.floor((total-10)/20)
  const badge=root.querySelector('#xp-level');badge.textContent=String(level);badge.setAttribute('aria-label','Level '+level)
  text.textContent=total+'/'+target
  fill.style.width=((total-start)/(target-start)*100)+'%'
  track.setAttribute('aria-valuemin',String(start));track.setAttribute('aria-valuemax',String(target));track.setAttribute('aria-valuenow',String(total));track.setAttribute('aria-valuetext',total+' / '+target+' XP')
 }
 refresh()
 return {get total(){return total},add(amount){if(!Number.isSafeInteger(amount)||amount<=0)return;total=Math.min(Number.MAX_SAFE_INTEGER-40,total+amount);refresh()}}
}
