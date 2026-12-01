import * as THREE from 'three';
import {UR10eGeometry} from './ur10e-model.js';
export const PREVIEW_LAYOUT=await(await fetch('/demos/honing/assets/preview-layout.json')).json();
export class UR10e{
 constructor(scene){this.root=new THREE.Group();this.root.scale.setScalar(1000);scene.add(this.root);this.model=new UR10eGeometry();this.root.add(this.model.arm,this.model.flange);this.joints=this.model.links;this.base=[...PREVIEW_LAYOUT.base_mm];this.setBase(this.base);this.ready=this.model.ready.then(()=>{this.tool=this.model.tool;return this;});}
 setPlacement(layout){this.setBase(layout.base_mm);const r=layout.rotation||[[1,0,0],[0,1,0],[0,0,1]],m=new THREE.Matrix4().set(r[0][0],r[0][1],r[0][2],0,r[1][0],r[1][1],r[1][2],0,r[2][0],r[2][1],r[2][2],0,0,0,0,1),up=new THREE.Matrix4().makeRotationX(-Math.PI/2);this.root.quaternion.setFromRotationMatrix(up.multiply(m));this.registered=layout.registered;this.yaw=THREE.MathUtils.radToDeg(Math.atan2(r[1][0],r[0][0]));}
 setBase(base,yaw=PREVIEW_LAYOUT.yaw_deg){this.yaw=yaw;const r=new THREE.Matrix4().makeRotationX(-Math.PI/2).multiply(new THREE.Matrix4().makeRotationZ(THREE.MathUtils.degToRad(yaw)));this.root.quaternion.setFromRotationMatrix(r);this.registered=false;this.base=[...base];this.root.position.set(base[0],base[2],-base[1]);}
 setJoints(q){this.model.setJoints(q);this.q=[...q];this.root.updateMatrixWorld(true);}
}
