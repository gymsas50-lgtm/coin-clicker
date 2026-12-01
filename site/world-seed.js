export function hashSeed(text){
 let h=2166136261
 for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}
 h=Math.imul(h^(h>>>16),0x7feb352d);return (h^(h>>>15))>>>0
}
export function randomSeed(){const value=new Uint32Array(2);crypto.getRandomValues(value);return Array.from(value,n=>n.toString(36)).join('-')}
const url=new URL(location.href)
let stored='';try{stored=localStorage.getItem('world-seed')||''}catch{}
export const seedText=url.searchParams.get('seed')?.trim()||stored||randomSeed()
export const WORLD_SEED=hashSeed(seedText)
try{localStorage.setItem('world-seed',seedText)}catch{}
try{url.searchParams.set('seed',seedText);history.replaceState(null,'',url)}catch{}
export function setupSeedControls(){
 const form=document.createElement('form');form.id='seed-controls'
 form.innerHTML='<label for="world-seed">World seed</label><input id="world-seed" type="text" maxlength="128" autocomplete="off" spellcheck="false"><div class="seed-buttons"><button type="submit">Apply</button><button type="button" id="random-seed">Random</button></div><p class="note">Same seed = same world. Applying a seed reloads the world.</p>'
 const input=form.querySelector('input');input.value=seedText
 function apply(value){const next=new URL(location.href);next.searchParams.set('seed',value);location.assign(next.href)}
 form.onsubmit=e=>{e.preventDefault();const value=input.value.trim();if(value)apply(value)}
 form.querySelector('#random-seed').onclick=()=>apply(randomSeed())
 document.querySelector('#tester').append(form)
}
