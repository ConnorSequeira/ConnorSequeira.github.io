// Illustrative process response only. Never reads sensors or drives a robot.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function simulatedForce(data,time){
 const target=Number(data?.recipe?.recipe?.force_n)||15;
 if(!data||data.simulation_mode!=='hone')return {force:0,target,phase:'Air path'};
 if(time>=data.duration_s)return {force:0,target,phase:'Complete'};
 const s=data.segments.find(s=>time>=s.t0&&time<s.t0+s.duration);
 if(!s)return {force:0,target,phase:'Complete'};
 const elapsed=time-s.t0,f=elapsed/s.duration;let force=0;
 if(s.phase==='Honing pass')force=target*(1+.015*Math.sin(elapsed*2.1)*smooth(elapsed)*smooth(s.duration-elapsed));
 else if(['Nominal contact search','Touch-off · sander off'].includes(s.phase))force=target*smooth((f-.65)/.35);
 else if(['Retract','Touch-off pad relief'].includes(s.phase))force=target*(1-smooth(f));
 return {force,target,phase:s.phase};
}
export function simulationEvents(data){
 const events=[{t:0,label:'Start'}];let touch=false;
 for(const s of data.segments){
  if(s.phase==='Touch-off · sander off'&&!touch){events.push({t:s.t0,label:'Touch'});touch=true;}
  if(s.phase==='Honing pass'||s.phase==='Air pass')events.push({t:s.t0,label:`${s.angle_deg}°`,edge:s.edge_label});
 }
 events.push({t:data.duration_s,label:'End'});return events;
}
export class SimulatedForceDisplay{
 constructor(host){this.host=host;this.graph=host.querySelector('svg');this.value=host.querySelector('[data-force-value]');this.phase=host.querySelector('[data-force-phase]');}
 setData(data){this.data=data;this.lastTime=null;this.render(0);}
 render(time){
  const data=this.data;if(!data)return;
  if(this.lastTime!==null&&Math.abs(time-this.lastTime)<.08)return;this.lastTime=time;
  const {force,target,phase}=simulatedForce(data,time),W=900,H=190,left=46,right=18,top=16,bottom=43,max=Math.max(20,target*1.35);
  const x=t=>left+clamp(t/data.duration_s)*(W-left-right),y=f=>H-bottom-f/max*(H-top-bottom);
  this.value.textContent=force.toFixed(1)+' N';this.phase.textContent=phase;
  let html='';
  for(let i=0;i<=4;i++){const f=max*i/4;html+=`<path d="M${left} ${y(f)}H${W-right}" stroke="#e3e9e5"/><text x="${left-10}" y="${y(f)+4}" text-anchor="end">${f.toFixed(0)}</text>`;}
  html+=`<text x="12" y="12">N</text><path d="M${left} ${y(target)}H${W-right}" stroke="#bc975b" stroke-dasharray="5 5"/><text x="${W-right}" y="${y(target)-6}" text-anchor="end">Target ${target} N</text>`;
  const points=[];
  const count=Math.max(1,Math.ceil(1000*clamp(time/data.duration_s)));
  for(let i=0;i<=count;i++){const t=Math.min(time,data.duration_s)*i/count;points.push(`${x(t).toFixed(2)},${y(simulatedForce(data,t).force).toFixed(2)}`);}
  html+=`<polyline points="${points.join(' ')}" fill="none" stroke="#087f73" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x(time)} ${top}V${H-bottom}" stroke="#087f73" opacity=".35"/><circle cx="${x(time)}" cy="${y(force)}" r="4" fill="#087f73"/>`;
  let previous=-100;
  for(const e of simulationEvents(data)){const px=x(e.t);html+=`<path d="M${px} ${H-bottom}v6" stroke="#b68a45"/>`;if(px-previous>35||e.label==='End'){html+=`<text x="${px}" y="${H-bottom+20}" text-anchor="${e.label==='End'?'end':e.label==='Start'?'start':'middle'}">${e.label}</text>`;previous=px;}}
  html+=`<text x="${W/2}" y="${H-3}" text-anchor="middle">Program time · ${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')} / ${Math.floor(data.duration_s/60)}:${String(Math.floor(data.duration_s%60)).padStart(2,'0')}</text>`;
  this.graph.innerHTML=html;
 }
}
