(() => {
 'use strict';
 const loadButton=document.querySelector('#load-demo');
 if(loadButton){
  loadButton.hidden=false;
  loadButton.addEventListener('click',()=>{
   const shell=document.querySelector('.demo-shell');
   const frame=document.createElement('iframe');
   frame.title='Interactive offline honing simulation';
   frame.src='/demos/honing/';
   frame.setAttribute('allow','fullscreen');
   shell.replaceChildren(frame);
   let visible=true;
   const notify=()=>frame.contentWindow?.postMessage({type:'portfolio-visibility',visible:visible&&!document.hidden,reduceMotion:document.documentElement.dataset.motion==='off'},location.origin);
   frame.addEventListener('load',notify);
   new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;notify();},{threshold:0}).observe(frame);
   document.addEventListener('visibilitychange',notify);
   new MutationObserver(notify).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  },{once:true});
 }
 const panel=document.querySelector('.force-panel');
 if(!panel)return;
 const initialize=async()=>{
  try{
   const response=await fetch('/assets/data/honing-force-measured.json');
   if(!response.ok)throw Error('Data unavailable');
   const data=await response.json();
   const range=document.querySelector('#force-time'),out=document.querySelector('#force-readout'),cursor=document.querySelector('#force-cursor');
   const format=n=>Number.isFinite(n)?n.toFixed(2)+' N':'unavailable';
   const update=()=>{
    const sample=data.samples[Number(range.value)];
    const x=64+sample.t_s/180*936;
    cursor.hidden=false;cursor.removeAttribute('hidden');cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);
    out.textContent=`${sample.t_s.toFixed(2)} s · Measured ${format(sample.filtered_normal_n)} · Command ${format(sample.command_n)} · ${data.phase_labels[String(sample.phase)]||'Recorded phase'}${sample.angle_deg===null?'':' · '+sample.angle_deg+'°'}`;
    range.setAttribute('aria-valuetext',out.textContent);
   };
   range.addEventListener('input',update);
   document.querySelector('#force-chart').addEventListener('click',event=>{
    const bounds=event.currentTarget.getBoundingClientRect();
    const t=Math.max(0,Math.min(data.duration_s,((event.clientX-bounds.left)/bounds.width*1060-64)/936*180));
    let index=0;for(let i=1;i<data.samples.length;i++)if(Math.abs(data.samples[i].t_s-t)<Math.abs(data.samples[index].t_s-t))index=i;
    range.value=index;update();
   });
   document.querySelector('.force-inspector').hidden=false;update();
  }catch{/* The static measured chart and downloadable record remain usable. */}
 };
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();initialize();}},{rootMargin:'400px'});observer.observe(panel);}else initialize();
})();
