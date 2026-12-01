import {StoneScene} from './scene.js';
import {SimulatedForceDisplay} from './sim-force.js';
const $=id=>document.getElementById(id),clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const force=new SimulatedForceDisplay($('simForcePanel'));document.addEventListener('visibilitychange',()=>{if(document.hidden&&scene){scene.playing=false;scene.setSimulationTime(scene.simTime);}});
let scene,data,portfolioVisible=true,portfolioReduced=false;window.addEventListener('message',event=>{if(event.origin!==location.origin)return;if(event.data?.type==='portfolio-visibility'){portfolioVisible=!!event.data.visible;portfolioReduced=!!event.data.reduceMotion;if(scene){scene.renderVisible=portfolioVisible;if(!portfolioVisible||portfolioReduced){scene.playing=false;scene.setSimulationTime(scene.simTime);}}}});
try{
 data=await(await fetch('/demos/honing/assets/honing-demo.json')).json();
 scene=new StoneScene({onEdge:i=>scene.focusEdge(i),onStart:()=>{},onEnd:()=>{},onSimulation:p=>{
  $('demoPhase').textContent=`${p.phase} · ${p.angle}°`;$('simTimeline').value=p.time;$('simTime').textContent=clock(p.time)+' / '+clock(p.duration);$('simPlay').textContent=p.playing?'Pause':p.time>=p.duration?'Replay':'Play';force.render(p.time);
 }});
 await scene.robot.ready;scene.liveEnabled=false;
 scene.setRobotPlacement({base_mm:data.simulation.base_mm,rotation:data.simulation.world_rotation,registered:true});
 const lengths=Array.from({length:8},(_,i)=>Math.hypot(...data.corners[i%4].map((v,j)=>v-data.corners[(i+1)%4][j])));
 scene.setGeometry(data.corners,lengths,data.thickness);scene.environment.setModel(data.environment);
 force.setData(data.simulation);scene.simulationVisible=true;scene.setSimulation(data.simulation);
 scene.simLoop=true;scene.simSpeed=4;$('simTimeline').max=data.simulation.duration_s;scene.renderVisible=portfolioVisible;scene.restartSimulation(portfolioVisible&&!portfolioReduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
 $('simPlay').onclick=()=>{if(scene.simTime>=data.simulation.duration_s)scene.restartSimulation(true);else{scene.playing=!scene.playing;scene.setSimulationTime(scene.simTime);}};
 $('simReset').onclick=()=>scene.restartSimulation(false);
 $('simLoop').onclick=()=>{scene.simLoop=!scene.simLoop;$('simLoop').setAttribute('aria-pressed',String(scene.simLoop));$('simLoop').textContent=scene.simLoop?'Loop on':'Loop off';};
 $('simTimeline').oninput=()=>{scene.playing=false;scene.setSimulationTime(Number($('simTimeline').value));};
 $('simSpeed').onchange=()=>scene.simSpeed=Number($('simSpeed').value);
 $('cellView').onclick=()=>scene.cellView();$('overview').onclick=()=>scene.overview();$('toolView').onclick=()=>scene.toolView();$('topView').onclick=()=>scene.top();
}catch(e){$('demoError').hidden=false;$('demoError').textContent=e.message;console.error(e);}
