import * as THREE from 'three';

// Display-only contact constraints. Never offset live joints or the flange.
// The flexible 10 mm pad can compress by up to the existing 3 mm release.
// Rigid overlaps remain visible and are reported, never visually corrected.
const axes=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)];
const signs=[-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].map(z=>[x,y,z])));
export function slabContactShape(top,thickness){
 const vertices=[...top.map(p=>p.clone()),...top.map(p=>p.clone().add(new THREE.Vector3(0,-thickness,0)))];
 const faces=[[0,2,1],[0,3,2],[4,5,6],[4,6,7],...[0,1,2,3].map(i=>[i,(i+1)%4,(i+1)%4+4])];
 const normals=faces.map(([a,b,c])=>vertices[b].clone().sub(vertices[a]).cross(vertices[c].clone().sub(vertices[a])).normalize());
 const edges=[...top.map((p,i)=>top[(i+1)%4].clone().sub(p).normalize()),new THREE.Vector3(0,1,0),top[2].clone().sub(top[0]).normalize()];
 return {vertices,normals,edges};
}
function overlap(vertices,normals,edges,bounds){
 const center=bounds.vertices?new THREE.Vector3():bounds.getCenter(new THREE.Vector3()),half=bounds.vertices?null:bounds.getSize(new THREE.Vector3()).multiplyScalar(.5);
 const tests=[...(bounds.normals||axes),...normals,...edges.flatMap(e=>(bounds.edges||axes).map(a=>new THREE.Vector3().crossVectors(e,a)))];
 for(const axis of tests){
  if(axis.lengthSq()<1e-12)continue;
  const n=axis.clone().normalize(),projection=vertices.map(p=>n.dot(p.clone().sub(center)));
  const slab=bounds.vertices?.map(p=>n.dot(p));
  const radius=half?Math.abs(n.x)*half.x+Math.abs(n.y)*half.y+Math.abs(n.z)*half.z:0;
  if(Math.min(...projection)>=(slab?Math.max(...slab):radius)-1e-6||Math.max(...projection)<=(slab?Math.min(...slab):-radius)+1e-6)return false;
 }
 return true;
}
export function toolContact(tool,bounds){
 if(!tool?.userData?.contactSpec||!bounds)return {kind:'clear',compression:0};
 tool.updateWorldMatrix(true,false);
 const spec=tool.userData.contactSpec,matrix=tool.matrixWorld;
 const point=p=>new THREE.Vector3(...p).applyMatrix4(matrix);
 const direction=p=>new THREE.Vector3(...p).transformDirection(matrix);
 const basis=axes.map(a=>a.clone().transformDirection(matrix));
 for(const box of spec.collision_boxes_mm){
  const vertices=signs.map(s=>point(s.map((v,i)=>box.center[i]+v*box.half[i])));
  if(overlap(vertices,basis,basis,bounds))return {kind:'collision',compression:0,part:box.name,message:'Model overlap: '+box.name+' / slab'};
 }
 const angles=Array.from({length:32},(_,i)=>i*Math.PI/16),radius=spec.installed_pad_diameter_mm/2/Math.cos(Math.PI/32);
 const normals=[...angles.map(a=>direction([Math.cos(a+Math.PI/32),Math.sin(a+Math.PI/32),0])),basis[2]];
 const edges=[...angles.map(a=>direction([-Math.sin(a+Math.PI/32),Math.cos(a+Math.PI/32),0])),basis[2]];
 const padOverlap=compression=>overlap([spec.tcp_length_mm-10,spec.tcp_length_mm-compression].flatMap(z=>angles.map(a=>point([radius*Math.cos(a),radius*Math.sin(a),z]))),normals,edges,bounds);
 if(!padOverlap(0))return {kind:'clear',compression:0};
 if(padOverlap(3))return {kind:'collision',compression:0,part:'pad',message:'Pad overlaps slab beyond the contact model; check slab alignment'};
 let low=0,high=3;
 for(let i=0;i<16;i++){const mid=(low+high)/2;if(padOverlap(mid))low=mid;else high=mid;}
 return {kind:'contact',compression:high,message:'Pad contact · compression shown approximately'};
}
export function applyPadContact(tool,report){
 if(!tool)return;
 const depth=report?.kind==='contact'?report.compression:0,factor=(10-depth)/10;
 tool.traverse(mesh=>{
  if(mesh.userData?.padRestZ===undefined)return;
  mesh.position.z=tool.userData.contactSpec.tcp_length_mm-10+(mesh.userData.padRestZ-(tool.userData.contactSpec.tcp_length_mm-10))*factor;
  mesh.scale.y=factor;
 });
 tool.userData.padCompressionMm=depth;
}
