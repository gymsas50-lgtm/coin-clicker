import * as THREE from 'three';
export function createVisibility(camera){
 const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4(),sphere=new THREE.Sphere(),center=new THREE.Vector3();
 return{update(){camera.updateMatrixWorld();matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix);},intersects(object,radius=10){object.getWorldPosition(center);sphere.center.copy(center);sphere.center.y+=1.5;sphere.radius=radius;return frustum.intersectsSphere(sphere);}};
}
