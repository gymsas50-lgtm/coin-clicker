import * as THREE from 'three';
const TAU=Math.PI*2;
// Tree-native second-generation designs. Special auras never enter this sampler.
export function createTreeRework(){
 const result={x:0,y:0,z:0,alpha:1,size:.07,shape:0,angle:0};
 const butterflies=Array.from({length:12},()=>({}));let time=0;
 const white=new THREE.Color('#fff4f4'),gold=new THREE.Color('#ffdf86'),pink=new THREE.Color('#ff75c7'),blue=new THREE.Color('#7fd4ff');
 function update(t){time=t;for(let b=0;b<12;b++){const f=butterflies[b],angle=b*2.399+t*(.17+b*.008),pulse=Math.sin(t*1.1+b);f.x=Math.cos(angle)*(1.75+b%3*.22);f.y=.35+(b%4)*.44+pulse*.17;f.z=Math.sin(angle)*(1.75+b%3*.22);f.cs=Math.cos(angle);f.sn=Math.sin(angle);const flap=(.2+.8*(.5+.5*Math.sin(t*(6.8+b%3*.35)+b)))*1.27;f.fc=Math.cos(flap);f.fs=Math.sin(flap);f.bank=Math.sin(t*.8+b)*.14;}}
 function sample(theme,i,s,palette,tint){const t=time,u=s.u,v=s.v,w=s.w,a=s.a,k=i%20,ca=s.cos,sa=s.sin;const life=(u+t*(.12+w*.08))%1;let x=0,y=0,z=0,alpha=.85,size=.07,shape=0,angle=a;
 tint.copy(palette[0]).lerp(palette[1],w);
 switch(theme){
 case 0:{// Wishing tree: drifting luminous leaves and a braided wishing root.
  if(k<9){const leaf=i%16,theta=leaf*2.399+t*.09,age=(v+t*.14)%1,r=1.25+Math.sin(age*Math.PI)*.45;x=Math.cos(theta)*r+Math.sin(t*1.4+leaf)*.1;y=2.2-age*2.7;z=Math.sin(theta)*r;shape=5;size=.1;angle=theta+Math.sin(t+leaf)*.4;alpha=Math.sin(age*Math.PI)*.8;}
  else if(k<15){const theta=a+t*.14,r=.35+v*1.55;x=Math.cos(theta)*r;y=-.57+Math.sin(v*TAU*2+t)*.03;z=Math.sin(theta)*r;size=.04;alpha=.25+.65*Math.sin(v*8-t)**2;}
  else{const theta=u*TAU*2+t*.32,r=.27+Math.sin(u*Math.PI)*.08;x=Math.cos(theta)*r;y=-.5+u*2;z=Math.sin(theta)*r;size=.045;shape=k===19?1:0;}
 }break;
 case 1:{// Firefly orchard: independent curved swarms and lantern-lit leaf tips.
  if(k<15){const cluster=i%15,theta=cluster*2.399+t*(.12+(cluster%3)*.02),r=1.15+Math.sin(t*.65+cluster)*.4,orbit=a+t*(.65+w*.4);x=Math.cos(theta)*r+Math.cos(orbit)*.24;y=.1+(cluster%5)*.43+Math.sin(t*1.2+cluster)*.19+Math.sin(orbit)*.17;z=Math.sin(theta)*r+Math.sin(orbit*1.3)*.21;alpha=(.25+.75*Math.sin(t*1.7+cluster)**2)*(.5+w*.5);size=k<2?.12:.055;tint.lerp(gold,.4);}
  else{const theta=a+t*.03,r=1+v*.55,vertical=w*2-1;x=Math.cos(theta)*r;y=1.4+vertical*.64;z=Math.sin(theta)*r;shape=5;size=.06;alpha=.35;}
 }break;
 case 2:{// Living sap: double helix climbing bark, then cascading emerald fountains.
  if(k<10){const theta=u*TAU*2+(i%2)*Math.PI-t*.65,r=.23+w*.055;x=Math.cos(theta)*r;y=-.55+u*2.25;z=Math.sin(theta)*r;alpha=.4+.6*Math.sin(u*6-t*2)**2;size=.06;}
  else if(k<17){const theta=a+t*.06,age=(v+t*.24)%1,r=.3+age*1.5;x=Math.cos(theta)*r;y=1.7+Math.sin(age*Math.PI)*.65-age*1.8;z=Math.sin(theta)*r;shape=5;size=.065;alpha=Math.sin(age*Math.PI);}
  else{const theta=a,r=.35+u*1.5;x=Math.cos(theta)*r;y=-.57;z=Math.sin(theta)*r;shape=2;size=.06;alpha=.4;}
 }break;
 case 3:{// Frost: crystalline branch fans, circling snow and snowflake ground rosette.
  if(k<9){const branch=i%9,theta=branch*TAU/9;const extent=u*1.35,twig=Math.sin(Math.floor(u*8)*2.4)*(.03+u*.08);x=Math.cos(theta)*(.2+extent)+Math.cos(theta+Math.PI/2)*twig;y=1.1+Math.sin(u*Math.PI)*.55;z=Math.sin(theta)*(.2+extent)+Math.sin(theta+Math.PI/2)*twig;shape=2;size=.055;tint.lerp(white,.45);}
  else if(k<17){const age=(v+t*.15)%1,theta=a+t*.1,r=1.4+w*.75;x=Math.cos(theta)*r+Math.sin(t+a)*.14;y=2.5-age*3.05;z=Math.sin(theta)*r;shape=k%3===0?7:1;size=.09;angle=t*.15+a;alpha=Math.sin(age*Math.PI);}
  else{const ray=Math.floor(v*12)*TAU/12,r=.4+u*1.7;x=Math.cos(ray)*r;y=-.575;z=Math.sin(ray)*r;shape=1;size=.05;alpha=.5;}
 }break;
 case 4:{// Ion storm: rotating charged belts with forked discharges onto roots.
  if(k<9){const belt=i%3,theta=a+t*(belt%2?-.55:.48),r=1.55+v*.1;x=Math.cos(theta)*r;y=.2+belt*.62+Math.sin(theta*2+t)*.14;z=Math.sin(theta)*r;size=.05;shape=k%4===0?1:0;}
  else if(k<17){const bolt=i%11,epoch=Math.floor((t+bolt*.039)/.47),age=(t+bolt*.039)%.47,theta=bolt*2.399+epoch*.31,along=u,jag=Math.sin(Math.floor(u*17)*7.3+epoch*5)*.14*(1-u*.6);x=Math.cos(theta)*(.25+along*1.7)+jag;y=2.2-along*2.75;z=Math.sin(theta)*(.25+along*1.7)-jag;alpha=age<.16?(1-age/.16):0;size=.075;tint.lerp(white,.65);}
  else{const wave=(v+t*.6)%1,theta=a;r=.5+wave*1.9;x=Math.cos(theta)*r;y=-.56;z=Math.sin(theta)*r;alpha=(1-wave)*.65;size=.04;}
 }break;
 case 5:{// Nebula: two inclined gaseous arms wrapped around a star-filled canopy.
  const theta=a+t*.08;
  if(k<14){const arm=i%2,turn=u*TAU*1.7+arm*Math.PI+t*.1,r=.3+u*1.65;const px=Math.cos(turn)*r,py=Math.sin(turn)*r;x=px;y=1.05+py*.47+(v-.5)*.28;z=py*.7+(w-.5)*.35;alpha=(.08+.12*w)*Math.sin(u*Math.PI);size=.2;}
  else if(k<18){const vertical=v*2-1,r=Math.sqrt(1-vertical*vertical)*1.35;x=Math.cos(theta)*r;y=1.15+vertical*.8;z=Math.sin(theta)*r;shape=1;size=.06;alpha=.35+.5*Math.sin(t*.8+a)**2;tint.lerp(white,.55);}
  else{const r=.3+v*.9;x=Math.cos(theta)*r;y=-.54+Math.sin(v*4+t)*.04;z=Math.sin(theta)*r;size=.09;alpha=.15;}
 }break;
 case 6:{// Ocean: rising water ribbons feed sweeping root tides; droplets spill from boughs.
  if(k<8){const ribbon=i%4,theta=u*TAU*1.2+ribbon*Math.PI/2-t*.4,r=.24+u*.6;x=Math.cos(theta)*r;y=-.56+u*2.1;z=Math.sin(theta)*r;size=.06;alpha=.6;}
  else if(k<15){const wave=(u+t*.3)%1,r=.45+wave*1.85,theta=a;x=Math.cos(theta)*r;y=-.55+Math.sin(wave*Math.PI)*.12;z=Math.sin(theta)*r;size=.06;alpha=(1-wave)*.75;}
  else{const age=(v+t*.28)%1,theta=a+t*.06,r=1.15+age*.5;x=Math.cos(theta)*r;y=1.7-age*2.25;z=Math.sin(theta)*r;size=.065;shape=5;alpha=Math.sin(age*Math.PI);}
 }break;
 case 7:{// Arcane grimoire: segmented runic tablets and tilted spell circles.
  if(k<9){const circle=i%3,theta=a+t*(circle%2?-.16:.13),r=1.45+circle*.2;const px=Math.cos(theta)*r,py=Math.sin(theta)*r;x=px;y=.9+py*.36;z=py*.75;size=.045;alpha=.7;}
  else if(k<16){const glyph=i%12,theta=glyph*TAU/12+t*.12,px=(u-.5)*.17,py=(v-.5)*.25,stroke=i%3;const gx=stroke===0?0:px,gy=stroke===1?0:py;x=Math.cos(theta)*1.85-Math.sin(theta)*gx;y=1.05+gy;z=Math.sin(theta)*1.85+Math.cos(theta)*gx;shape=2;size=.045;tint.lerp(white,.25);}
  else{const sides=6,edge=Math.floor(a/TAU*sides),f=a/TAU*sides-edge;const start=edge*TAU/sides,end=(edge+1)*TAU/sides;const r=1.65;x=(Math.cos(start)*(1-f)+Math.cos(end)*f)*r;y=-.57;z=(Math.sin(start)*(1-f)+Math.sin(end)*f)*r;size=.045;alpha=.55;}
 }break;
 case 8:{// Amethyst: floating faceted crystal buds with orbiting shard satellites.
  if(k<13){const crystal=i%13,theta=crystal*2.399+t*.06,cy=.45+(crystal%4)*.43,r=1.2+(crystal%3)*.16,along=v*2-1,edge=1-Math.abs(along),phi=Math.floor(u*4)*Math.PI/2;const localR=.13*edge;x=Math.cos(theta)*r+Math.cos(phi)*localR;y=cy+along*.24+Math.sin(t*.8+crystal)*.08;z=Math.sin(theta)*r+Math.sin(phi)*localR;shape=2;size=.055;alpha=.9;}
  else if(k<17){const theta=a+t*.4,r=1.7+v*.3;x=Math.cos(theta)*r;y=-.25+life*2.8;z=Math.sin(theta)*r;shape=2;size=.085;alpha=Math.sin(life*Math.PI);}
  else{const theta=u*TAU*2+t*.2,r=.25+w*.025;x=Math.cos(theta)*r;y=-.5+u*2.2;z=Math.sin(theta)*r;shape=2;size=.05;}
 }break;
 case 9:{// Rose arbor: five-petal blooms on bough tips and spiralling falling petals.
  if(k<11){const bloom=i%17,theta=bloom*2.399,r=.55+(bloom%4)*.25,cy=1.3+Math.sin(bloom*1.8)*.5;x=Math.cos(theta)*r;y=cy+Math.sin(t*.65+bloom)*.04;z=Math.sin(theta)*r;shape=6;size=.19+(bloom%3)*.025;alpha=.75;angle=Math.sin(t*.5+bloom)*.08;}
  else if(k<17){const age=(v+t*.13)%1,theta=a+age*1.8+t*.07,r=1.2+age*.65;x=Math.cos(theta)*r;y=2-age*2.55;z=Math.sin(theta)*r;shape=5;size=.11;angle=a+t*.6;alpha=Math.sin(age*Math.PI);}
  else{const spiral=a+t*.13,r=.4+v*1.55;x=Math.cos(spiral)*r;y=-.56;z=Math.sin(spiral)*r;shape=6;size=.12;alpha=.5;}
 }break;
 case 10:{// Emberwood: glowing bark cracks, rising coals and crown fire curls.
  if(k<7){const seam=i%7,vertical=u*2.1,theta=seam*TAU/7+Math.sin(Math.floor(u*10)+seam)*.18;x=Math.cos(theta)*.25;y=-.55+vertical;z=Math.sin(theta)*.25;size=.055;alpha=.5+.4*Math.sin(t*2+u*8)**2;}
  else if(k<15){const age=(v+t*.27)%1,theta=a+t*.12,r=.4+age*1.15;x=Math.cos(theta)*r+Math.sin(t*2+a)*age*.17;y=-.55+age*3;z=Math.sin(theta)*r;shape=k%3===0?2:0;size=(.1-w*.035)*(1-age*.45);alpha=(1-age)*.85;}
  else{const flame=i%9,theta=flame*2.399+t*.08,age=(v+t*.35)%1,r=1.1-age*.27;x=Math.cos(theta)*r;y=1.25+age*.9;z=Math.sin(theta)*r;shape=5;size=.09*(1-age*.6);alpha=Math.sin(age*Math.PI)*.7;}
 }break;
 case 11:{// Daybreak: rising sun halo, moving sunbeams and warm pollen showers.
  if(k<8){const theta=a+t*.05,r=1.15+v*.08;x=Math.cos(theta)*r;y=1.6+Math.sin(theta)*r;z=.25;shape=0;size=.055;tint.lerp(gold,.6);}
  else if(k<14){const ray=i%18,theta=ray*TAU/18+t*.04,r=1.3+u*.6;x=Math.cos(theta)*r;y=1.6+Math.sin(theta)*r;z=.25;size=.045;alpha=(1-u)*(.4+.4*Math.sin(t+ray)**2);}
  else if(k<18){const age=(v+t*.17)%1,theta=a,r=.5+w*1.4;x=Math.cos(theta)*r;y=2.5-age*3.05;z=Math.sin(theta)*r;shape=1;size=.065;alpha=Math.sin(age*Math.PI)*.7;}
  else{const theta=a+t*.08,r=.3+u*1.7;x=Math.cos(theta)*r;y=-.56;z=Math.sin(theta)*r;size=.05;alpha=.5;}
 }break;
 case 12:{// Riftwood: three jagged vertical portals, shards and falling meteor streaks.
  if(k<11){const portal=i%3,turn=portal*TAU/3+t*.035,theta=a,r=1.05,ex=Math.cos(theta)*.35+Math.sin(Math.floor(u*17)*7.7+portal)*.045,ey=Math.sin(theta)*r;const cx=Math.cos(turn)*1.6,cz=Math.sin(turn)*1.6;x=cx-Math.sin(turn)*ex;y=.95+ey;z=cz+Math.cos(turn)*ex;size=.06;alpha=.45+.5*Math.sin(t*1.3+portal)**2;}
  else if(k<17){const meteor=i%8,age=(v+t*.3+meteor*.12)%1,theta=meteor*2.399;x=Math.cos(theta)*(2.3-age*.7);y=2.9-age*3.4;z=Math.sin(theta)*(2.3-age*.7);shape=2;size=.1*(1-age*.5);alpha=Math.sin(age*Math.PI);}
  else{const theta=a+t*.14,r=.2+u*1.6;x=Math.cos(theta)*r;y=-.52+Math.sin(t+u*6)*.08;z=Math.sin(theta)*r;size=.14;alpha=.14;}
 }break;
 case 14:{// Fortune orchard: golden-green luck fruits, four-leaf glyphs and floating coins.
  if(k<9){const fruit=i%16,theta=fruit*2.399,r=.65+fruit%3*.3;x=Math.cos(theta)*r;y=1.15+Math.sin(fruit*2)*.5+Math.sin(t+fruit)*.035;z=Math.sin(theta)*r;shape=3;size=.15;alpha=.9;tint.lerp(gold,.6);}
  else if(k<15){const age=(u+t*.17)%1,theta=a+t*.25,r=.8+age*1.2;x=Math.cos(theta)*r;y=-.45+age*2.6;z=Math.sin(theta)*r;shape=3;size=.105;alpha=Math.sin(age*Math.PI);angle=t+a;}
  else{const clover=i%8,theta=clover*TAU/8,petal=k%4*TAU/4,r=.1+v*.04;x=Math.cos(theta)*1.55+Math.cos(petal)*r;y=-.56;z=Math.sin(theta)*1.55+Math.sin(petal)*r;shape=0;size=.1;alpha=.6;}
 }break;
 case 15:{// Ravager: hooked thorn spirals, dripping venom and red warning spores.
  if(k<10){const thorn=i%14,theta=thorn*2.399,along=u,r=.25+along*1.5,curve=along*along*.45;x=Math.cos(theta+curve)*r;y=.3+(thorn%3)*.55+Math.sin(along*Math.PI)*.5;z=Math.sin(theta+curve)*r;shape=2;size=.075*(1-along*.75);alpha=.9;tint.copy(k%4===0?palette[1]:palette[0]);}
  else if(k<16){const age=(v+t*.22)%1,theta=a,r=1.1+w*.4;x=Math.cos(theta)*r;y=1.45-age*2;z=Math.sin(theta)*r;shape=5;size=.085;alpha=Math.sin(age*Math.PI);}
  else{const theta=a+t*.12,r=.5+v*1.4;x=Math.cos(theta)*r;y=-.53+Math.sin(t+a)*.07;z=Math.sin(theta)*r;size=.13;alpha=.15+.2*Math.sin(t*2+a)**2;tint.copy(palette[1]);}
 }break;
 case 16:{// Midnight vessel: electric blue bark, spectral eye sigils and dark-blue orbit embers.
  if(k<10){const seam=i%9,theta=seam*TAU/9+Math.sin(Math.floor(u*16)*5+seam)*.1,r=.245+w*.018;x=Math.cos(theta)*r;y=-.55+u*2.15;z=Math.sin(theta)*r;tint.copy(palette[1]);size=.05;alpha=.6+.3*Math.sin(t*.7+u*5)**2;}
  else if(k<16){const eye=i%5,theta=eye*TAU/5+t*.08,px=Math.cos(a)*.23,py=Math.sin(a)*.07;x=Math.cos(theta)*1.5-Math.sin(theta)*px;y=1.25+Math.sin(eye*2)*.25+py;z=Math.sin(theta)*1.5+Math.cos(theta)*px;tint.copy(palette[1]);size=.05;alpha=.7;}
  else{const theta=a-t*.15,r=1.25+v*.6;x=Math.cos(theta)*r;y=.2+w*1.8;z=Math.sin(theta)*r;size=.1;tint.copy(palette[1]);alpha=.15+.35*Math.sin(t+a)**2;}
 }break;
 case 17:{// Lunar slumber: hollow crescent orbit, historical moon wake and hanging dream threads.
  if(k<10){const moonAngle=t*.23,cx=Math.cos(moonAngle)*1.8,cz=Math.sin(moonAngle)*1.8,vertical=v*2-1,circle=Math.sqrt(1-vertical*vertical);x=cx+ca*circle*.48;y=2.02+Math.sin(t*.36)*.25+vertical*.48;z=cz+sa*circle*.48;size=.045;alpha=.9;if(ca>.25&&sa>-.55){alpha=.12;}tint.lerp(white,.4);}
  else if(k<16){const past=t-u*4,theta=past*.23;x=Math.cos(theta)*1.8+(v-.5)*.13;y=2.02+Math.sin(past*.36)*.25+(w-.5)*.13;z=Math.sin(theta)*1.8;size=.065;alpha=(1-u)*.55;}
  else{const strand=i%14,theta=strand*2.399,r=1.1+strand%3*.2;x=Math.cos(theta)*r+Math.sin(t*.7+strand)*u*.07;y=1.6-u*1.85;z=Math.sin(theta)*r+Math.cos(t*.7+strand)*u*.07;size=.04;alpha=.15+.35*Math.sin(u*8-t)**2;shape=k===19?1:0;}
 }break;
 case 18:{// Chronotree: three turning clocks, root dial and a rising sand-of-time stream.
  if(k<14){const clock=i%3,theta=clock*TAU/3+t*.12,cx=Math.cos(theta)*1.65,cz=Math.sin(theta)*1.65,cy=1.15+Math.sin(t*.35+clock)*.18,r=clock===0?.72:.46;let px,py;if(k<8){px=sa*r;py=ca*r;}else if(k<11){const mark=Math.floor(u*12)*TAU/12;px=Math.sin(mark)*r*(.78+v*.2);py=Math.cos(mark)*r*(.78+v*.2);}else{const turn=k%2===0?-t*.8-clock:-t*.16-clock;px=Math.sin(turn)*u*r*.78;py=Math.cos(turn)*u*r*.78;}x=cx-Math.sin(theta)*px;y=cy+py;z=cz+Math.cos(theta)*px;size=.045;alpha=.9;tint.copy(k%2?palette[0]:palette[1]);}
  else if(k<18){const theta=a-t*.05,r=1.55;x=Math.cos(theta)*r;y=-.56;z=Math.sin(theta)*r;size=.05;shape=k===17?1:0;alpha=.65;}
  else{const age=(u+t*.25)%1,theta=a+t*.6,r=.25+Math.sin(age*Math.PI)*.09;x=Math.cos(theta)*r;y=-.5+age*2.3;z=Math.sin(theta)*r;size=.05;alpha=Math.sin(age*Math.PI);}
 }break;
 case 20:{// Velocity: white-black comet racetracks with compressed wake segments.
  const lane=i%5,speed=lane%2?1.4:-1.25,tail=(v+t*.08)%1,theta=a+t*speed-tail*.65,r=1.15+lane*.18;const px=Math.cos(theta)*r,pz=Math.sin(theta)*r;
  if(k<15){x=px;y=.1+lane*.4+Math.sin(theta)*.18;z=pz;shape=5;size=.1*(1-tail*.5);alpha=(1-tail)*.9;const mono=i%3===0?.035:.65+.35*w;tint.setRGB(mono,mono,mono);angle=theta;}
  else{const wave=(v+t*.7)%1,theta=a;x=Math.cos(theta)*(.4+wave*1.8);y=-.56;z=Math.sin(theta)*(.4+wave*1.8);size=.045;alpha=(1-wave)*.6;tint.copy(white);}
 }break;
 case 21:{// Butterfly garden: petal-edged wings, coloured wake ribbons and flowering bough tips.
  if(k<11){const b=Math.floor(i/20)%12,f=butterflies[b],side=k%2?1:-1,upper=k<6,fill=w<.22?1:Math.sqrt(v),lobe=upper?.2:.135,wx=side*(.025+(1+ca)*lobe*fill),wy=sa*lobe*fill+(upper?.09:-.125),wz=Math.abs(wx)*f.fs,bx=wx*f.fc;const bankY=wy+bx*f.bank;x=f.x+bx*f.cs+wz*f.sn;y=f.y+bankY;z=f.z-bx*f.sn+wz*f.cs;tint.copy(b%2?pink:blue);size=.039;alpha=.95;if(w<.22)tint.lerp(white,.7);if(k===10){x=f.x+ca*.008;y=f.y+(u-.5)*.32;z=f.z+sa*.008;size=.037;tint.copy(gold);if(u>.8){const antenna=(u-.8)*5;x=f.x+side*antenna*.065*f.cs;y=f.y+.16+antenna*.09;z=f.z-side*antenna*.065*f.sn;}}}
  else if(k<15){const b=Math.floor(i/20)%12,age=(v+t/(1.1+w*.9))%1,past=t-age*1.5,theta=b*2.399+past*(.17+b*.008),r=1.75+b%3*.22,swirl=a+age*5;x=Math.cos(theta)*r+Math.sin(swirl)*age*.16;y=.35+b%4*.44+Math.sin(past*1.1+b)*.17-age*.24;z=Math.sin(theta)*r+Math.cos(swirl)*age*.16;shape=k===11?1:0;size=k===11?.08:.06;alpha=(1-age)*(.65+.3*Math.sin(t*7+a)**2);tint.copy(b%2?pink:blue);}
  else if(k<18){const bloom=i%19,theta=bloom*2.399,r=.45+(bloom%4)*.27;x=Math.cos(theta)*r;y=1.3+Math.sin(bloom*1.7)*.55;z=Math.sin(theta)*r;shape=6;size=.17;angle=Math.sin(t*.5+bloom)*.1;alpha=.8;tint.copy(bloom%2?pink:white);}
  else{const age=(u+t*.16)%1,theta=a+t*.13,r=.4+age*1.55;x=Math.cos(theta)*r;y=-.48+Math.sin(age*Math.PI)*.55;z=Math.sin(theta)*r;shape=6;size=.13;angle=a+t*.15;alpha=Math.sin(age*Math.PI)*.7;}
 }break;
 case 22:{// Corruption: displaced scan bands, red broken brackets and teleporting data sparks.
  const tick=Math.floor(t*32+v*4),hash=n=>{const f=Math.sin(n*127.1+u*311.7+w*73.3)*43758.545;return f-Math.floor(f);};
  if(k<9){const band=i%7,theta=a+Math.floor(t*8)*.22,r=1.3+hash(tick+3)*.28;x=Math.cos(theta)*r;y=-.2+band*.35+Math.sin(tick+band)*.025;z=Math.sin(theta)*r;shape=4;size=.055;alpha=hash(tick+5)>.2?.75:.05;}
  else if(k<16){const theta=hash(tick+1)*TAU,vertical=hash(tick+4)*2-1,rr=Math.sqrt(-2*Math.log(Math.max(.01,hash(tick+8))))*.95,circle=Math.sqrt(1-vertical*vertical);x=Math.cos(theta)*circle*rr;y=1+vertical*rr*.85;z=Math.sin(theta)*circle*rr;shape=k%2?4:1;size=.065;alpha=Math.exp(-rr*rr*.4)*.85;}
  else{const bracket=i%6,theta=bracket*TAU/6+Math.floor(t*.8)*.45,cx=Math.cos(theta)*1.85,cz=Math.sin(theta)*1.85,edge=k%3;let px=edge===0?-.14:edge===1?.14:(u-.5)*.28,py=edge===2?(v>.5?.28:-.28):(u-.5)*.56;x=cx-Math.sin(theta)*px+Math.sin(tick+bracket)*.035;y=.9+py;z=cz+Math.cos(theta)*px;shape=4;size=.04;alpha=hash(tick+11)>.15?.85:0;tint.copy(palette[0]);}
 }break;
 default:throw new Error('Special aura entered ordinary rework sampler');
 }
 result.x=x;result.y=y;result.z=z;result.alpha=alpha;result.size=size;result.shape=shape;result.angle=angle;return result;
 }
 return{update,sample};
}
