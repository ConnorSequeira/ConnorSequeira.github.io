(() => {
 'use strict';
 const root=document.documentElement;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const motionButton=document.querySelector('.motion-toggle');
 let savedMotion=null;
 try{savedMotion=localStorage.getItem('portfolio-motion');}catch{}
 const applyMotion=()=>{const off=savedMotion==='off'||(savedMotion!=='on'&&media.matches);root.dataset.motion=off?'off':'on';motionButton.hidden=false;motionButton.textContent=off?'Motion: off':'Motion: on';motionButton.setAttribute('aria-pressed',String(off));motionButton.setAttribute('aria-label',off?'Enable animation':'Pause animation');};
 applyMotion();media.addEventListener('change',applyMotion);
 motionButton.addEventListener('click',()=>{savedMotion=root.dataset.motion==='off'?'on':'off';try{localStorage.setItem('portfolio-motion',savedMotion);}catch{}applyMotion();});
 const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
 menu.hidden=false;document.querySelector('.site-header').classList.add('menu-ready');
 const closeMenu=()=>{nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu';};
 menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){closeMenu();menu.focus();}});
 matchMedia('(min-width: 651px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
 const progress=document.querySelector('.reading-progress');let scrollQueued=false;
 function drawProgress(){const range=root.scrollHeight-innerHeight;progress.style.transform=`scaleX(${range>0?scrollY/range:0})`;scrollQueued=false;}
 addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(drawProgress);}},{passive:true});addEventListener('resize',drawProgress);drawProgress();
 if('IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('is-visible');reveal.unobserve(target);}}),{threshold:.04});
  document.querySelectorAll('[data-reveal]').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal-ready');reveal.observe(el);}});
  const display=document.querySelector('.hero-display');
  if(display){let visible=true;const update=()=>{display.style.setProperty('--animation-state',visible&&!document.hidden?'running':'paused');display.querySelectorAll('.trace-flow,.vision-scan span').forEach(el=>el.style.animationPlayState=visible&&!document.hidden?'running':'paused');};new IntersectionObserver(([e])=>{visible=e.isIntersecting;update();}).observe(display);document.addEventListener('visibilitychange',update);}
 }
 const viewButtons=[...document.querySelectorAll('[data-view]')];
 const views={photo:['VISION-GUIDED HONING / 2026','ENHANCED PHOTO'],layout:['ROBOTIC FINISHING / LAYOUT STUDY','SIMULATION STUDY'],cell:['ROBOT-CELL DESIGN / ONSHAPE','CAD ASSEMBLY'],tool:['EDGE HONING / TOOL INTEGRATION','SIMULATED TOOL VIEW']};
 if(viewButtons.length){document.querySelector('.display-tabs').hidden=false;viewButtons.forEach(button=>button.addEventListener('click',()=>{viewButtons.forEach(b=>{const selected=b===button;b.setAttribute('aria-pressed',String(selected));document.querySelector('#hero-'+b.dataset.view).hidden=!selected;});const [title,caption]=views[button.dataset.view];document.querySelector('#display-title').textContent=title;document.querySelector('#view-caption').textContent=caption;const projectLinks={photo:['vision-guided-honing','Vision-guided robotic honing'],layout:['mobile-honing-layout','Mobile honing layout study'],cell:['robot-cell-fixturing','Robot-cell design & fixturing']};const target=projectLinks[button.dataset.view];if(target){const link=document.querySelector('.hero-project-link a');link.href='/projects/'+target[0]+'/';link.textContent=target[1];}}));}
 const grid=document.querySelector('.project-grid');
 if(grid){
  const cards=[...grid.querySelectorAll('[data-project]')],search=document.querySelector('#search'),category=document.querySelector('#category'),skill=document.querySelector('#skill'),status=document.querySelector('#status'),sort=document.querySelector('#sort');let collection='all';
  document.querySelector('.work-toolbar').hidden=false;
  const filter=()=>{let count=0;const query=search.value.trim().toLowerCase();cards.forEach(c=>{const d=c.dataset;const show=(!query||d.search.includes(query))&&(collection==='all'||(collection==='current')===(d.current==='true'))&&(category.value==='all'||d.category===category.value)&&(skill.value==='all'||d.skills.split('|').includes(skill.value))&&(status.value==='all'||d.status===status.value);c.hidden=!show;if(show){count++;c.classList.add('is-visible');}});let ordered=[...cards];if(sort.value!=='featured')ordered.sort((a,b)=>(Number(a.dataset.date)-Number(b.dataset.date))*(sort.value==='oldest'?1:-1));ordered.forEach(c=>grid.append(c));grid.classList.toggle('is-filtered',collection!=='all'||query!==''||category.value!=='all'||skill.value!=='all'||status.value!=='all'||sort.value!=='featured');document.querySelector('.filter-count').textContent=`Showing ${count} of ${cards.length} projects`;document.querySelector('.empty-state').hidden=count!==0;drawProgress();};
  search.addEventListener('input',filter);[category,skill,status,sort].forEach(el=>el.addEventListener('change',filter));
  document.querySelectorAll('[data-collection]').forEach(b=>b.addEventListener('click',()=>{collection=b.dataset.collection;document.querySelectorAll('[data-collection]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));filter();}));
  document.querySelectorAll('.reset-filters').forEach(b=>b.addEventListener('click',()=>{search.value='';[category,skill,status].forEach(e=>e.value='all');sort.value='featured';collection='all';document.querySelectorAll('[data-collection]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.collection==='all')));filter();}));
  const legacyHash=location.hash.slice(1);if(cards.some(c=>c.querySelector('h3 a').getAttribute('href')===`/projects/${legacyHash}/`))location.replace(`/projects/${legacyHash}/`);else if(legacyHash==='projects')document.querySelector('#work').scrollIntoView();else if(legacyHash==='home')scrollTo(0,0);
 }
 const lightbox=document.querySelector('.lightbox');
 if(typeof lightbox.showModal==='function'){
  document.querySelectorAll('.zoom-image').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();const img=lightbox.querySelector('img');img.src=link.href;img.alt=link.querySelector('img')?.alt||'Project image';lightbox.querySelector('p').textContent=link.dataset.caption||'';lightbox.showModal();}));
  lightbox.querySelector('button').addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('click',e=>{if(e.target===lightbox){const r=lightbox.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)lightbox.close();}});
 }
 const form=document.querySelector('.contact-form');
 if(form&&window.fetch){form.addEventListener('submit',async event=>{event.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('button'),notice=form.querySelector('.form-status');button.disabled=true;button.textContent='Sending…';notice.textContent='';const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);try{const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'},signal:controller.signal});if(!response.ok)throw Error('Send failed');form.reset();notice.textContent='Thanks — your message has been sent.';}catch{notice.textContent='Your message could not be sent. Please try again, or email sequeira.connor@gmail.com. Your message is still here.';}finally{clearTimeout(timeout);button.disabled=false;button.textContent='Send message';}});}
})();
