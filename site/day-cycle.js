export const PHASE_HOURS={morning:6,day:12,evening:18,night:0}
export function sampleTime(hours){
 const hour=((hours%24)+24)%24,names=['night','morning','day','evening','night'],index=Math.floor(hour/6)
 const f=(hour-index*6)/6
 return {a:names[index],b:names[index+1],t:f*f*(3-2*f),hour}
}
export function advanceTime(hour,seconds,speed){return ((hour+Math.max(0,seconds)*Math.max(0,speed)/60)%24+24)%24}
export function formatTime(hour){const minutes=Math.floor((((hour%24)+24)%24)*60);return `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`}
