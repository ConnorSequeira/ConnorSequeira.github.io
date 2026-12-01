import * as THREE from 'three';
import {placementMatrix} from './live-robot.js';

// A display of the server's fixed robot-frame obstacles. Visibility is local
// to this group and is never sent to any planning or motion endpoint.
export class CellEnvironment {
 constructor(scene){this.root=new THREE.Group();this.root.name='Cell boundaries';this.root.matrixAutoUpdate=false;this.root.visible=false;scene.add(this.root);this.enabled=true;}
 setPlacement(layout){
  this.registered=!!layout?.registered;
  if(this.registered)this.root.matrix.copy(new THREE.Matrix4().makeRotationX(-Math.PI/2).multiply(new THREE.Matrix4().makeScale(1000,1000,1000)).multiply(placementMatrix(layout)));
  this.root.visible=this.enabled&&this.registered;
 }
 setVisible(on){this.enabled=!!on;this.root.visible=this.enabled&&this.registered;}
 clear(){this.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});this.root.clear();}
 line(points,color,opacity=.5,dashed=false){
  const material=dashed?new THREE.LineDashedMaterial({color,transparent:true,opacity,depthWrite:false,dashSize:.025,gapSize:.018}):new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),material);if(dashed)line.computeLineDistances();this.root.add(line);return line;
 }
 setModel(model){
  this.clear();this.model=model;
  const stand=model.stand,r=stand.diameter_mm/2000,top=stand.top_z_mm/1000,bottom=stand.display_bottom_z_mm/1000;
  const standGroup=new THREE.Group();standGroup.name='Robot stand';this.root.add(standGroup);
  const cylinder=new THREE.Mesh(new THREE.CylinderGeometry(r,r,top-bottom,48,1,true),new THREE.MeshBasicMaterial({color:0x557f93,side:THREE.DoubleSide,transparent:true,opacity:.035,depthWrite:false}));
  cylinder.rotation.x=Math.PI/2;cylinder.position.z=(top+bottom)/2;standGroup.add(cylinder);
  for(const z of [top,bottom])this.line(Array.from({length:65},(_,i)=>[r*Math.cos(i*Math.PI/32),r*Math.sin(i*Math.PI/32),z]),0x557f93,z===top?.65:.25);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;this.line([[r*Math.cos(a),r*Math.sin(a),top],[r*Math.cos(a),r*Math.sin(a),bottom]],0x557f93,.3,true);}
  for(const wall of model.walls){
   if(wall.kind==='horizontal_half_plane'){
    const p=wall.point_m,u=wall.axis_u,n=wall.outward_normal,w=wall.display_width_mm/2000,d=wall.display_depth_mm/1000;
    const point=(side,depth)=>p.map((x,i)=>x+u[i]*w*side+n[i]*depth);
    const points=[point(-1,0),point(1,0),point(1,d),point(-1,d)];
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));geometry.setIndex([0,1,2,0,2,3]);
    const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0x838b94,side:THREE.DoubleSide,transparent:true,opacity:.025,depthWrite:false}));mesh.name=wall.label;this.root.add(mesh);
    this.line([...points,points[0]],0x838b94,.4,true);this.line(points.slice(0,2),0x838b94,.65);
    continue;
   }
   if(wall.kind==='vertical_prism'){
    const p=wall.point_m,u=wall.axis_u,v=wall.outward_normal,h=wall.size_mm.map(s=>s/2000),lo=wall.display_bottom_z_mm/1000,hi=wall.display_top_z_mm/1000;
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[p[0]+a*h[0]*u[0]+b*h[1]*v[0],p[1]+a*h[0]*u[1]+b*h[1]*v[1]]);
    for(const z of [lo,hi,p[2]])this.line([...corners,corners[0]].map(q=>[...q,z]),0xb7833b,z===p[2]?.8:.4);
    for(const q of corners)this.line([[...q,lo],[...q,hi]],0xb7833b,.55,true);
    const geometry=new THREE.BoxGeometry(wall.size_mm[0]/1000,wall.size_mm[1]/1000,hi-lo);
    const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xb7833b,transparent:true,opacity:.035,depthWrite:false}));mesh.name=wall.label;mesh.position.set(p[0],p[1],(lo+hi)/2);mesh.rotation.z=Math.atan2(u[1],u[0]);this.root.add(mesh);
    this.line([p.map((x,i)=>x-v[i]*wall.reference_gap_mm/1000),p],0xb7833b,.8);
    continue;
   }
   const p=wall.point_m,n=wall.outward_normal,t=[-n[1],n[0],0],half=wall.display_width_mm/2000,lo=wall.display_bottom_z_mm/1000,hi=wall.display_top_z_mm/1000;
   const corner=(side,z)=>[p[0]+t[0]*half*side,p[1]+t[1]*half*side,z];
   const points=[corner(-1,lo),corner(1,lo),corner(1,hi),corner(-1,hi)];
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));geometry.setIndex([0,1,2,0,2,3]);
   const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xb7833b,side:THREE.DoubleSide,transparent:true,opacity:.025,depthWrite:false}));mesh.name=wall.label;this.root.add(mesh);
   this.line([...points,points[0]],0xb7833b,.45,true);
   this.line([corner(-1,p[2]),corner(1,p[2])],0xb7833b,.65);
   const edgePoint=p.map((x,i)=>x-n[i]*wall.reference_gap_mm/1000);this.line([edgePoint,p],0xb7833b,.8);
  }
 }
}
