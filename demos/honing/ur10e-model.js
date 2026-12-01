import * as THREE from 'three';
import {createMirka350CV} from './tool.js';
export function poseMatrix(p){const axis=new THREE.Vector3(...p.slice(3)),angle=axis.length(),m=new THREE.Matrix4();if(angle>1e-12)m.makeRotationAxis(axis.divideScalar(angle),angle);m.setPosition(...p.slice(0,3));return m;}
export function placementMatrix(layout){const r=layout.rotation;return new THREE.Matrix4().set(r[0][0],r[0][1],r[0][2],layout.base_mm[0]/1000,r[1][0],r[1][1],r[1][2],layout.base_mm[1]/1000,r[2][0],r[2][1],r[2][2],layout.base_mm[2]/1000,0,0,0,1);}
export function fadeModel(group,ghost){
 group.traverse(object=>{
  for(const material of object.material?(Array.isArray(object.material)?object.material:[object.material]):[]){
   // Switching from opaque changes Three's compiled shader. Opacity alone
   // cannot fade a mesh that was first rendered with the OPAQUE define.
   if(material.transparent!==ghost){material.transparent=ghost;material.needsUpdate=true;}
   material.opacity=ghost?.18:1;material.depthWrite=!ghost;
  }
 });
}
const modelPath='/demos/honing/assets/ur10e/';let assets;
async function loadAssets(){
 if(!assets)assets=(async()=>{
  const model=await(await fetch(modelPath+'visual-model.json')).json();
  const parts=await Promise.all([model.base,...model.links].map(async link=>{
   const r=await fetch(modelPath+link.mesh);if(!r.ok)throw Error('UR10e visual mesh unavailable: '+link.name);
   const buffer=await r.arrayBuffer();
   return link.parts.map(part=>{
    const data=new THREE.InterleavedBuffer(new Float32Array(buffer,part.byte_offset,part.vertices*6),6),geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.InterleavedBufferAttribute(data,3,0));geometry.setAttribute('normal',new THREE.InterleavedBufferAttribute(data,3,3));geometry.computeBoundingSphere();return {geometry,part};
   });
  }));return {model,parts};
 })();return assets;
}
// Official UR surfaces and nominal joint frames in native robot metres.
export class UR10eGeometry{
 constructor(){this.arm=new THREE.Group();this.arm.name='UR10e';this.links=[];this.flange=new THREE.Group();this.flange.name='UR10e tool flange';this.flange.matrixAutoUpdate=false;this.ready=this.load();}
 async load(){
  const {model,parts}=await loadAssets();this.description=model;
  // Installed cobot has grey housings throughout, with the original blue covers.
  const bodyColor=model.links.flatMap(link=>link.parts).find(part=>part.name.includes('LinkGrey')).color;
  [model.base,...model.links].forEach((link,i)=>{
   const frame=new THREE.Group();frame.name=link.name;frame.matrixAutoUpdate=false;this.arm.add(frame);
   const offset=new THREE.Group();offset.matrixAutoUpdate=false;offset.matrix.copy(poseMatrix(link.mesh_pose));frame.add(offset);
   for(const {geometry,part} of parts[i]){
    const blue=part.name.includes('Blue');
    const material=new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(...(blue?part.color:bodyColor),THREE.SRGBColorSpace),metalness:blue?.12:.42,roughness:.4});
    const mesh=new THREE.Mesh(geometry,material);mesh.name=part.name;offset.add(mesh);
   }if(i)this.links[i-1]=frame;
  });this.origins=model.links.map(link=>poseMatrix(link.origin));
  const spec=await(await fetch('/demos/honing/assets/mirka/model.json')).json();this.tool=createMirka350CV(spec);this.flange.add(this.tool);
  this.setJoints(this.q||[0,-Math.PI/2,0,-Math.PI/2,0,0]);this.setGhost(this.ghost||false,this.toolGhost||false);return this;
 }
 setJoints(q){
  if(!Array.isArray(q)||q.length!==6||!q.every(Number.isFinite))throw Error('Six finite UR10e joints are required.');
  this.q=[...q];if(!this.origins)return;const chain=new THREE.Matrix4();this.links.forEach((link,i)=>{chain.multiply(this.origins[i]).multiply(new THREE.Matrix4().makeRotationZ(q[i]));link.matrix.copy(chain);});this.flange.matrix.copy(chain);
 }
 setGhost(on,toolGhost=false){this.ghost=on;this.toolGhost=toolGhost;fadeModel(this.arm,on);fadeModel(this.flange,toolGhost);}
}
