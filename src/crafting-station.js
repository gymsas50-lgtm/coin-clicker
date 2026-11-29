import * as THREE from 'three';
export function createCraftingStation(scene){
 const group=new THREE.Group();group.name='Crafting station';group.position.set(-22,0,-24);scene.add(group);
 const wood=new THREE.MeshStandardMaterial({color:0x785339,roughness:.85}),frame=new THREE.MeshStandardMaterial({color:0x313b43,metalness:.7,roughness:.38}),metal=new THREE.MeshStandardMaterial({color:0x879aa1,metalness:.75,roughness:.32}),dark=new THREE.MeshStandardMaterial({color:0x1d272e,roughness:.6}),gold=new THREE.MeshStandardMaterial({color:0xbf9860,metalness:.6,roughness:.38});
 function box(size,pos,mat){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;}
 box([2.65,.17,1.35],[0,1.02,0],wood);box([2.75,.07,1.43],[0,.92,0],frame);
 for(const x of [-1.12,1.12])for(const z of [-.49,.49]){box([.13,.92,.13],[x,.46,z],frame);box([.23,.07,.23],[x,.035,z],metal);}
 box([2.3,.1,1.05],[0,.24,0],wood);box([2.5,.11,.09],[0,.6,.53],frame);
 for(const x of [-1.25,1.25])box([.065,.18,1.37],[x,1.02,0],metal);
 // Anvil and hammer on the left of the work surface.
 box([.6,.08,.38],[-.64,1.15,0],frame);box([.23,.23,.25],[-.64,1.29,0],metal);box([.66,.13,.32],[-.64,1.47,0],metal);
 const horn=new THREE.Mesh(new THREE.ConeGeometry(.14,.35,4),metal);horn.rotation.z=-Math.PI/2;horn.position.set(-.16,1.47,0);horn.castShadow=true;group.add(horn);
 const handle=box([.065,.065,.48],[-.7,1.15,.4],wood);handle.rotation.y=.5;const hammer=box([.23,.14,.13],[-.59,1.18,.2],metal);hammer.rotation.y=.5;
 // Luminous crafting pad and a small supply chest.
 box([.72,.05,.68],[.7,1.13,0],dark);
 const rune=new THREE.Mesh(new THREE.RingGeometry(.2,.23,6),new THREE.MeshBasicMaterial({color:0xffc77d,side:THREE.DoubleSide,toneMapped:false}));rune.rotation.x=-Math.PI/2;rune.position.set(.7,1.162,0);group.add(rune);
 for(const x of [-.95,-.3]){box([.48,.34,.5],[x,.46,0],dark);box([.06,.36,.52],[x,.46,0],gold);}
 for(const x of [-1.15,1.15]){box([.08,1.1,.08],[x,1.5,-.58],frame);}
 box([2.38,.09,.09],[0,2.04,-.58],frame);
 const glow=new THREE.PointLight(0xffbb71,1.4,3,2);glow.position.set(.7,1.5,0);group.add(glow);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 48px Arial';ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#152028';ctx.strokeText('CRAFTING',256,62);ctx.fillStyle='#ffe0af';ctx.fillText('CRAFTING',256,62);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthWrite:false,toneMapped:false}));sign.position.set(0,2.4,0);sign.scale.set(2,.5,1);group.add(sign);
 return{group,resolve(player,previous){const x=player.position.x-group.position.x,z=player.position.z-group.position.z;if(Math.abs(x)<1.7&&Math.abs(z)<1.08&&player.position.y<1.55){player.position.x=previous.x;player.position.z=previous.z;}}};
}
