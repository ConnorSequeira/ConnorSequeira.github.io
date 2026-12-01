import * as THREE from 'three';

// Parametric visual reference from Mirka's AIROS 350CV product photos/specifications.
// Dimensions in millimeters; z=0 is the robot flange and +z points to the abrasive.
export function createMirka350CV(spec){
 const root=new THREE.Group();root.name=spec.name;root.scale.setScalar(.001);
 root.rotation.z=THREE.MathUtils.degToRad(spec.mount_yaw_deg||0);
 const black=new THREE.MeshStandardMaterial({color:0x202325,roughness:.62,metalness:.12});
 const yellow=new THREE.MeshStandardMaterial({color:0xf5c92c,roughness:.38,metalness:.16});
 const metal=new THREE.MeshStandardMaterial({color:0x9da2a5,roughness:.28,metalness:.8});
 const rubber=new THREE.MeshStandardMaterial({color:0x111416,roughness:.88});
 const add=(geometry,material,xyz)=>{const m=new THREE.Mesh(geometry,material);m.position.set(...xyz);root.add(m);return m;};
 const cylinder=(r1,r2,h,z,material,x=0,y=0)=>{const m=add(new THREE.CylinderGeometry(r1,r2,h,48),material,[x,y,z]);m.rotation.x=Math.PI/2;return m;};
 const tcp=spec.tcp_length_mm,mount=tcp-spec.body_height_mm;
 // The round flange and rear connector tab are one integral sander plate.
 // Shape dimensions also define its collision envelope in model.json.
 const plate=spec.upper_plate,r=plate.radius_mm,w=plate.tab_width_mm/2;
 const join=-Math.sqrt(r*r-w*w),end=-plate.tab_reach_mm,corner=plate.corner_radius_mm;
 const outline=new THREE.Shape();outline.moveTo(-w,join);outline.lineTo(-w,end+corner);
 outline.quadraticCurveTo(-w,end,-w+corner,end);outline.lineTo(w-corner,end);
 outline.quadraticCurveTo(w,end,w,end+corner);outline.lineTo(w,join);
 const angle=Math.atan2(join,w);outline.absarc(0,0,r,angle,Math.PI-angle,false);outline.closePath();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,hole=new THREE.Path();hole.absarc(Math.cos(a)*40,Math.sin(a)*40,3.5,0,Math.PI*2,true);outline.holes.push(hole);}
 const upper=add(new THREE.ExtrudeGeometry(outline,{depth:plate.thickness_mm,bevelEnabled:false,curveSegments:48}),black,[0,0,plate.z_mm]);upper.name='Integral upper mounting plate';
 cylinder(31,31,plate.z_mm,plate.z_mm/2,black).name='Central mounting boss';
 cylinder(33,33,22,mount+16,black);
 const motor=cylinder(31,31,50,mount+52,yellow.clone());
 cylinder(37,36,23,mount+88.5,black);
 cylinder(34,34,3,tcp-11.5,rubber);
 const padRadius=spec.installed_pad_diameter_mm/2;
 const backing=cylinder(padRadius,padRadius-1,9,tcp-5.5,yellow);
 const abrasive=cylinder(padRadius,padRadius,1,tcp-.5,rubber);
 for(const mesh of [backing,abrasive])mesh.userData.padRestZ=mesh.position.z;
 // Captive central screws, locating pin, and black ventilation slots.
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;cylinder(3.8,3.8,1.2,.6,metal,Math.cos(a)*23,Math.sin(a)*23);}
 cylinder(3,3,7,plate.z_mm-3.5,black,-35,0);
 for(const z of [mount+19,mount+86])for(let i=0;i<12;i++){const a=i*Math.PI/6,r=z>80?37:33;const vent=add(new THREE.BoxGeometry(9,.8,4),rubber,[Math.sin(a)*r,Math.cos(a)*r,z]);vent.rotation.z=-a;}
 // Central vacuum elbow and electrical lead, carried with the wrist.
 const hose=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-29,tcp-25),new THREE.Vector3(0,-47,tcp-34),new THREE.Vector3(0,-59,mount+35),new THREE.Vector3(0,-59,mount-9)]);
 add(new THREE.TubeGeometry(hose,24,13.5,16,false),rubber,[0,0,0]);
 for(let z=mount-9;z<mount+3;z+=4)cylinder(14.5,14.5,1.6,z,black,0,-59);
 const connector=plate.connector_xy_mm;
 cylinder(7,7,12,mount-5,metal,...connector).name='Upper plate electrical connector';
 const wire=new THREE.CatmullRomCurve3([new THREE.Vector3(...connector,mount+6),new THREE.Vector3(25,connector[1],mount+33),new THREE.Vector3(22,-39,mount+48)]);
 add(new THREE.TubeGeometry(wire,24,3.2,10,false),rubber,[0,0,0]);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#f5c92c';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#1b2021';ctx.textAlign='center';for(const x of [256,768]){ctx.font='bold 70px sans-serif';ctx.fillText('MIRKA',x,120);ctx.font='25px sans-serif';ctx.fillText('AIROS 350CV',x,166);}
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;motor.material.color.setHex(0xffffff);motor.material.map=map;motor.material.needsUpdate=true;

 root.userData={tool:spec.name,tcp_mm:[0,0,tcp],mount_yaw_deg:spec.mount_yaw_deg||0,nominal_pad_mm:77,approximate:true,contactSpec:spec};return root;
}
