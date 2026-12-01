export const edgeLength=(corners,i)=>Math.hypot(...corners[(i+1)%4].map((v,k)=>v-corners[i][k]));
export function section(length,{mode='entire',start=0,distance=100,reverse=false}={}){
 if(mode==='entire')return {mode,start:0,distance:length,reverse,valid:Number.isFinite(length)&&length>0};
 start=Number(start);distance=Number(distance);
 return {mode,start,distance,reverse,valid:Number.isFinite(start)&&Number.isFinite(distance)&&start>=0&&distance>0&&start+distance<=length+1e-6};
}
export function segment(corners,index,state){
 const L=edgeLength(corners,index),s=section(L,state);if(!s.valid)return null;
 let a=corners[index],b=corners[(index+1)%4];if(s.reverse)[a,b]=[b,a];
 return {start:a.map((v,k)=>v+(b[k]-v)*s.start/L),end:a.map((v,k)=>v+(b[k]-v)*(s.start+s.distance)/L),...s};
}
export const mm=v=>Number(v).toLocaleString(undefined,{maximumFractionDigits:1});

// Moving one endpoint leaves the other endpoint fixed.
export function moveEndpoint(length,state,which,value){
 const end=Math.min(length,state.start+state.distance);
 if(which==='start'){
  const start=Math.max(0,Math.min(end-1,Number(value)));
  return {...state,start,distance:end-start};
 }
 const nextEnd=Math.max(state.start+1,Math.min(length,Number(value)));
 return {...state,distance:nextEnd-state.start};
}
