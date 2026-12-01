import * as THREE from 'three';
import {UR10eGeometry,poseMatrix,placementMatrix,fadeModel} from './ur10e-model.js';
export {poseMatrix,placementMatrix};
// Display validity only: a connected controller can send placeholder joints
// before the arm is initialized. This does not change motion admission.
export function livePoseStatus(status){
 if(!status?.fresh)return {available:false,label:status?.connecting?'UR10 · connecting':'UR10 · offline',detail:status?.error||'Waiting for fresh telemetry'};
 const sample=status.sample,mode=sample?.robot_mode;
 if(mode===3)return {available:false,label:'UR10 · arm powered off',detail:'Joint position unavailable. Power on and initialize the arm on the pendant.'};
 if(![5,6,7].includes(mode))return {available:false,label:'UR10 · position unavailable',detail:'Waiting for initialized joint positions from the controller.'};
 if(!['actual_q','actual_TCP_pose','tcp_offset'].every(key=>Array.isArray(sample[key])&&sample[key].length===6&&sample[key].every(Number.isFinite)))return {available:false,label:'UR10 · position unavailable',detail:'Waiting for complete joint and tool position measurements.'};
 return {available:true,label:status.self_collision?'UR10e · tool/arm overlap':'UR10e · live',detail:''};
}
export class LiveUR10 {
 constructor(scene){
  this.root=new THREE.Group();this.root.visible=false;this.root.matrixAutoUpdate=false;scene.add(this.root);
  this.model=new UR10eGeometry();this.arm=this.model.arm;this.flange=this.model.flange;this.links=this.model.links;this.root.add(this.arm,this.flange);
  this.tcp=new THREE.Group();this.tcp.matrixAutoUpdate=false;this.root.add(this.tcp);this.tcp.add(new THREE.AxesHelper(.085));this.tcp.add(new THREE.Mesh(new THREE.SphereGeometry(.009,20,16),new THREE.MeshBasicMaterial({color:0x298bc8,depthTest:false})));
  this.ready=this.model.ready.then(()=>{this.tool=this.model.tool;if(this.sample)this.setSample(this.sample);return this;});
 }
 setPlacement(layout){this.layout=layout;const up=new THREE.Matrix4().makeRotationX(-Math.PI/2),scale=new THREE.Matrix4().makeScale(1000,1000,1000);this.root.matrix.copy(up.multiply(scale).multiply(placementMatrix(layout)));this.root.updateMatrixWorld(true);}
 setSample(s){
  this.sample=s;if(!this.layout?.registered||!livePoseStatus({fresh:true,sample:s}).available){this.root.visible=false;return;}
  this.model.setJoints(s.actual_q);const nominal=new THREE.Vector3().setFromMatrixPosition(this.flange.matrix),tcp=poseMatrix(s.actual_TCP_pose);this.tcp.matrix.copy(tcp);this.flange.matrix.copy(tcp).multiply(poseMatrix(s.tcp_offset).invert());
  this.nominalErrorMm=nominal.distanceTo(new THREE.Vector3().setFromMatrixPosition(this.flange.matrix))*1000;this.root.visible=true;this.root.updateMatrixWorld(true);
 }
 setGhost(on,toolGhost=false){this.model.setGhost(on,toolGhost);fadeModel(this.tcp,toolGhost);this.flange.visible=true;}
 setCollision(hit){
  this.collision=hit;
  this.arm.children.forEach(link=>link.traverse(m=>{if(m.material?.emissive)m.material.emissive.setHex(hit?.link===link.name?0x662010:0);}));
  this.flange.traverse(m=>{if(m.material?.emissive)m.material.emissive.setHex(hit?0x662010:0);});
 }
}
