import * as THREE from 'three';
export function createAuraObjects(player,index,color){
 const root=new THREE.Group();root.name='Aura solid ornaments';const moving=[],attachments=[],materials=[];
 const base=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.65,metalness:.65,roughness:.25,transparent:true,opacity:.88});materials.push(base);
 const accent=new THREE.MeshStandardMaterial({color:index===15?0xe53946:0xf0eeff,emissive:index===15?0xcc1122:color,emissiveIntensity:.45,metalness:.5,roughness:.3});materials.push(accent);
 function mesh(geometry,pos,mat=base,parent=root){const m=new THREE.Mesh(geometry,mat);m.position.set(...pos);parent.add(m);return m;}
 function ring(radius,pos,axis='z',mat=base){const m=mesh(new THREE.TorusGeometry(radius,.018+index*.001,8,72),pos,mat);if(axis==='y')m.rotation.x=Math.PI/2;return m;}
 function crystal(pos,size=.15,mat=base,parent=root){return mesh(new THREE.OctahedronGeometry(size),pos,mat,parent);}
 function spin(object,speed,axis='y'){moving.push({object,speed,axis});return object;}
 function hand(side,kind){const arm=player.getObjectByName(side<0?'Left Arm':'Right Arm'),g=new THREE.Group();arm.add(g);g.position.y=-.28;attachments.push(g);if(kind==='claw'){for(let i=0;i<3;i++){const c=mesh(new THREE.ConeGeometry(.035,.38,5),[(i-1)*.12,-.24,-.19],accent,g);c.rotation.x=-.4;}}else{const r=mesh(new THREE.TorusGeometry(.24,.025,8,40),[0,0,0],base,g);r.rotation.x=Math.PI/2;spin(r,side*1.8);if(kind==='orb')crystal([0,-.16,0],.13,accent,g);}}
 switch(index){
 case 0:spin(crystal([0,2.25,0],.13),.7);break;
 case 1:for(const side of [-1,1]){const leaf=mesh(new THREE.SphereGeometry(1,12,8),[side*.7,1.3,.2]);leaf.scale.set(.11,.32,.045);leaf.rotation.z=-side*.6;}break;
 case 2:for(let i=0;i<3;i++)spin(ring(.28+i*.12,[0,.12+i*.1,0],'y'),.3+i*.2);break;
 case 3:{const g=new THREE.Group();root.add(g);g.position.y=1.2;for(let i=0;i<4;i++)crystal([Math.sin(i*Math.PI/2)*.85,0,Math.cos(i*Math.PI/2)*.85],.12,i%2?accent:base,g);spin(g,.7);break;}
 case 4:hand(-1,'orb');hand(1,'orb');for(const s of [-1,1]){const bolt=mesh(new THREE.ConeGeometry(.07,.5,3),[s*.78,1.7,0],accent);bolt.rotation.z=s*.5;}break;
 case 5:for(let i=0;i<3;i++){const r=ring(.5,[0,.6+i*.42,0],'y');r.scale.z=.65;spin(r,(i%2?1:-1)*.6);}break;
 case 6:for(let i=0;i<7;i++){const c=crystal([Math.sin(i*.9)*.75,.25+i*.25,Math.cos(i*.9)*.75],.12);spin(c,1.3);}break;
 case 7:{const r=ring(.7,[0,1.4,.5]);spin(r,.25,'z');for(let i=0;i<6;i++)crystal([Math.sin(i*Math.PI/3)*.7,1.4+Math.cos(i*Math.PI/3)*.7,.5],.1,accent);ring(.65,[0,.04,0],'y');break;}
 case 8:for(const s of [-1,1]){for(let i=0;i<3;i++){const c=crystal([s*(.55+i*.19),1.75+i*.12,.12],.2);c.scale.y=1.8;c.rotation.z=-s*.5;}}ring(.82,[0,.04,0],'y');break;
 case 9:for(const s of [-1,1])for(let i=0;i<6;i++){const petal=mesh(new THREE.SphereGeometry(1,12,8),[s*(.45+i*.14),1.15+Math.sin(i*.45)*.6,.34],i%2?accent:base);petal.scale.set(.1,.42-i*.035,.045);petal.rotation.z=-s*(.4+i*.18);}break;
 case 10:for(const s of [-1,1]){const crescent=mesh(new THREE.TorusGeometry(.48,.075,8,48,Math.PI*1.5),[s*.8,1.5,.2]);crescent.rotation.z=s*.7;spin(crescent,s*.35,'z');}crystal([0,2.35,0],.19,accent);break;
 case 11:ring(.7,[0,1.65,.45]);for(let i=0;i<12;i++){const ray=mesh(new THREE.ConeGeometry(.07,.3,4),[Math.sin(i*Math.PI/6)*.9,1.65+Math.cos(i*Math.PI/6)*.9,.45],accent);ray.rotation.z=-i*Math.PI/6;}ring(.3,[0,2.23,0],'y');break;
 case 12:for(let i=0;i<7;i++){const angle=i*Math.PI*2/7,c=crystal([Math.sin(angle)*.42,2.25+(i%2)*.12,Math.cos(angle)*.42],.14,i%2?accent:base);c.scale.y=2;}for(let i=0;i<2;i++){const r=ring(1+i*.2,[0,.08+i*.06,0],'y');spin(r,(i?1:-1)*.4);}for(const side of [-1,1]){const c=crystal([side*1.05,1.65,.25],.3);c.scale.y=2;spin(c,side*.5);}break;
 case 13:for(const s of [-1,1]){const box=mesh(new THREE.BoxGeometry(.32,.32,.32),[s*.8,1.5,.1]);box.rotation.z=Math.PI/4;spin(box,s*.9);}ring(.65,[0,.07,0],'y',accent);hand(1,'ring');break;
 case 14:for(let i=0;i<4;i++){const a=i*Math.PI/2,c=mesh(new THREE.SphereGeometry(.17,12,8),[Math.sin(a)*.17,2.3+Math.cos(a)*.17,0]);c.scale.z=.28;}hand(-1,'orb');ring(.7,[0,.04,0],'y');break;
 case 15:for(const s of [-1,1]){const horn=mesh(new THREE.ConeGeometry(.15,.65,6),[s*.31,2.15,0]);horn.rotation.z=-s*.45;hand(s,'claw');for(let i=0;i<3;i++){const spike=mesh(new THREE.ConeGeometry(.12,.45,5),[s*(.57+i*.17),1.65+i*.09,.15],i%2?accent:base);spike.rotation.z=-s*.7;}}ring(.9,[0,.05,0],'y');break;
 }
 return{root,update(dt){for(const item of moving)item.object.rotation[item.axis]+=dt*item.speed;},dispose(){for(const g of [root,...attachments]){g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});g.removeFromParent();}materials.forEach(m=>m.dispose());}};
}
