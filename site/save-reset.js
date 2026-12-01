// One-time reset on the next launch, limited to this game's saved data.
export function resetGameSavesIfNeeded(storage=localStorage){
 const marker='circle-save-reset-version',version='1'
 try{
  if(storage.getItem(marker)===version)return
  const exact=new Set(['circle-upgrades','flashlight-battery','world-seed'])
  const prefixes=['battery-inventory:','collected-batteries:','dropped-batteries:']
  for(let i=storage.length-1;i>=0;i--){const key=storage.key(i);if(exact.has(key)||prefixes.some(prefix=>key?.startsWith(prefix)))storage.removeItem(key)}
  storage.setItem(marker,version)
 }catch{}
}
