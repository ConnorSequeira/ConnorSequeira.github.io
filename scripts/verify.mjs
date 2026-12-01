import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const projects=JSON.parse(fs.readFileSync(path.join(root,'content/projects.json')));
const originals=JSON.parse(fs.readFileSync(path.join(root,'content/original-projects.json')));
const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
assert.equal(projects.length,17);
for(const o of originals){const p=projects.find(p=>p.id===o.id);assert(p,`Missing original project ${o.id}`);for(const [old,now] of Object.entries({name:'title',date:'period',category:'category',status:'stage',summary:'short',problem:'challenge',built:'built',role:'role',results:'result'}))assert.equal(p[now],o[old],`${o.id}: ${old} changed`);assert.deepEqual(p.skills,o.skills);assert.equal(p.originalImage||'',o.image);assert.equal(p.repo||undefined,o.repoUrl);assert.deepEqual(p.originalGallery,o.galleryImages||[]);const html=decode(fs.readFileSync(path.join(root,'projects',o.id,'index.html'),'utf8'));for(const field of ['name','summary','problem','built','role','results'])assert(html.includes(o[field]),`${o.id}: ${field} absent from page`);}
const files=['index.html',...projects.map(p=>`projects/${p.id}/index.html`)];let refs=0;
for(const f of files){const html=fs.readFileSync(path.join(root,f),'utf8');assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length,1,`${f}: h1`);assert(html.includes('name="viewport"'));const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,`${f}: duplicate IDs`);for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){const raw=decode(m[1]);if(/^(https?:|mailto:|data:)/.test(raw))continue;const [urlWithQuery,hash]=raw.split('#');const url=urlWithQuery.split('?')[0];if(!url){if(hash)assert(ids.includes(hash),`${f}: missing anchor ${hash}`);continue;}let local=path.resolve(raw.startsWith('/')?root:path.dirname(path.join(root,f)),decodeURIComponent(url.replace(/^\//,'')));assert(local.startsWith(root));if(url.endsWith('/'))local=path.join(local,'index.html');assert(fs.existsSync(local),`${f}: missing ${raw}`);refs++;}for(const m of html.matchAll(/<img\b[^>]*>/g))assert(/\balt="/.test(m[0]),`${f}: image has no alt`);}
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(home.includes('https://formspree.io/f/xlddobdz'));assert(home.includes('mailto:sequeira.connor@gmail.com'));assert(home.includes('https://ca.linkedin.com/in/connor-sequeira-202a272b6'));assert.equal(fs.readFileSync(path.join(root,'CNAME'),'utf8').trim(),'www.connorsequeira.com');
const js=fs.statSync(path.join(root,'assets/portfolio/site.js')).size;assert(js<15000,'JS budget exceeded');
const honing=fs.readFileSync(path.join(root,'projects/vision-guided-honing/index.html'),'utf8');
assert(!honing.includes('cell-cad')&&!honing.includes('fixture-cad'),'Deburring CAD must not appear in honing');
assert(honing.includes('honing-operator')&&honing.includes('force-chart')&&honing.includes('load-demo'));
const demo=JSON.parse(fs.readFileSync(path.join(root,'demos/honing/assets/honing-demo.json')));
assert(!demo.simulation.material?.import,'Private import metadata in demo');
const data=JSON.parse(fs.readFileSync(path.join(root,'assets/data/honing-force-measured.json')));
assert.equal(data.samples.length,1086);assert.equal(data.samples.filter(s=>s.filtered_normal_n===null).length,730);
assert.equal(data.outcome.completed_honing_traverses,2);
for(const p of projects)assert(p.skillUse?.length>=2,p.id+' missing applied skills');
console.log(`PASS: ${originals.length} original projects preserved verbatim; ${files.length} pages; ${refs} local references; JS ${js} bytes.`);
