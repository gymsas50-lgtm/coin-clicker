import * as THREE from 'three';
export function createDeveloperField(){
 let t=0;const result={alpha:1,size:1,shade:0},point=new THREE.Vector3();
 function ribbon(node,u,out){const side=node%2?1:-1,lane=Math.floor(node/2),breath=.92+.1*Math.sin(t*.65+lane*.4);out.set(side*(.35+u*(1.8+lane*.13))*breath,1.32+Math.sin(u*Math.PI)*(.55+lane*.1)+u*(.15+lane*.12),.24+u*lane*.14+Math.sin(u*4-t*.65+lane)*u*.17);}
 return{get pulse(){return .25+.2*Math.sin(t*.7);},update(time){t=time;},sample(i,s,out){const node=Math.floor(i/12)%12;ribbon(node,s.u,out);result.alpha=.55+.22*Math.sin(t*.8+node);result.size=1;return result;},sampleParticle(i,s,out){const motif=i%10,side=Math.floor(i/10)%2?1:-1;
 if(motif<5){const lane=Math.floor(i/10)%12;ribbon(lane,s.u,out);const spread=.015+Math.sin(s.u*Math.PI)*.065;out.x+=(s.v-.5)*spread;out.y+=(s.w-.5)*spread;result.alpha=.6+.3*Math.sin(s.u*Math.PI);result.size=.6+s.w*.7;}
 else if(motif===5){const tip=Math.floor(i/10)%9,u=s.u,angle=tip*Math.PI*2/9,peak=Math.sin(u*Math.PI);out.set(Math.cos(angle)*(.35+peak*.08),2.45+peak*(tip%2?.38:.25),Math.sin(angle)*(.35+peak*.08));result.alpha=.85;result.size=.8;}
 else if(motif===6){const shard=Math.floor(i/10)%8,u=s.u*Math.PI*2,radius=.09+Math.sin(t*.7+shard)*.018;out.set(Math.sin(shard*2.399)*1.38+Math.cos(u)*radius,.7+(shard%4)*.52+Math.sin(t*.6+shard)*.14+Math.sin(u)*radius*1.8,Math.cos(shard*2.399)*1.1+(s.v-.5)*.025);result.alpha=.8;result.size=.75;}
 else if(motif===7){const age=(s.u+t*.16)%1,angle=s.phase;out.set(Math.cos(angle)*(.5+age*.8),.06+age*1.9,Math.sin(angle)*(.5+age*.8));result.alpha=Math.sin(age*Math.PI)*.5;result.size=.65;}
 else if(motif===8){const angle=s.u*Math.PI*2,wave=(s.v+t*.19)%1,radius=wave*1.8;out.set(Math.cos(angle)*radius,.035+s.w*.015,Math.sin(angle)*radius);result.alpha=Math.pow(1-wave,1.7)*.24;result.size=2.3;}
 else{const age=(s.u+t*.26)%1;out.set(side*(.65+age*1.9),2.7-age*1.7,(s.v-.5)*2);result.alpha=Math.sin(age*Math.PI)*.55;result.size=.7;}
 result.shade=.5+.5*Math.sin(out.y*.9+out.x*.35-t*.45);return result;
 }};
}
