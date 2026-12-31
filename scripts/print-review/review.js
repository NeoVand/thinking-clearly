// Each artwork has its own address, e.g. ideas/0 and portraits/0.
const labels={accept:'Accept',reject:'Reject',regenerate:'Regenerate',rethink:'Try a new idea'};
const hints={accept:'Keep the new artwork',reject:'Go back to the original',regenerate:'Redraw the same idea',rethink:'Find a different visual metaphor'};
const marks=['M3 12l6 6L21 5','M5 5l14 14M5 19L19 5','M20 10a8 8 0 1 0 0 5M20 4v6h-6','M9 18h6M10 21h4M9 15c0-3-3-3-3-7a6 6 0 1 1 12 0c0 4-3 4-3 7M2 5l1 1M22 5l-1 1'];
const notes=$('#notes'),filter=$('#filter'),storageKey='second-look:sunburst:review:v1';
const endpoint=location.protocol==='file:'?'http://127.0.0.1:4296/review':'/review';
const headers={'X-Print-Room':'REVIEW_KEY','Content-Type':'application/json'};
const records=Object.create(null),pending=new Set(),works=new Map(data.map(d=>[slug(d),d]));
let selected='',connected=false,durable=false,timer;
try{
 const cached=JSON.parse(localStorage.getItem(storageKey)||'{}');
 for(const [key,v] of Object.entries(cached))if(works.has(key)&&v&&v.key===key&&typeof v.note==='string'&&(v.decision===''||Object.hasOwn(labels,v.decision)))records[key]=v;
 durable=true;
}catch{}
function status(){
 const text=connected?(pending.size?'Saving…':'Saved on Mac'):durable?'Browser only · export a copy':'Unsaved · export a copy';
 for(const el of all('.sync')){
  el.textContent=text;el.classList.toggle('local',!connected);
 }
}
function cache(){
 try{localStorage.setItem(storageKey,JSON.stringify(records));durable=true}catch{durable=false}
 status();
}
async function send(key){
 const row=records[key];
 try{
  const response=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify(row),keepalive:true});
  if(!response.ok)throw Error();
  const saved=await response.json();
  connected=true;
  if(records[key]===row){
   pending.delete(key);records[key]=saved;
   if(saved.updated!==row.updated&&key===selected)paintReview();
  }
 }catch{connected=false}
 cache();
}
function flush(){
 clearTimeout(timer);
 for(const key of pending)send(key);
}
async function connect(){
 try{
  const response=await fetch(endpoint,{headers,cache:'no-store'});
  if(!response.ok)throw Error();
  const saved=(await response.json()).records;
  for(const key of works.keys()){
   if(saved[key]&&(!records[key]||saved[key].updated>=records[key].updated)){
    records[key]=saved[key];pending.delete(key);
   }else if(records[key])pending.add(key);
  }
  connected=true;
  if(dialog.open)paintReview();else render();
  flush();
 }catch{connected=false}
 cache();
}
window.addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else connect()});
window.addEventListener('online',connect);
setInterval(()=>{if(!document.hidden&&!connected)connect()},12000);
function save(decision,immediate){
 if(!selected)return;
 const d=works.get(selected);
 const updated=Math.max(Date.now(),(records[selected]?.updated||0)+1);
 records[selected]={key:selected,title:d.name,art:d.now,master:d.master,decision,note:notes.value,updated,at:new Date(updated).toISOString()};
 pending.add(selected);cache();
 clearTimeout(timer);
 if(immediate)flush();else timer=setTimeout(flush,400);
}
const choices=$('#choices');
Object.entries(labels).forEach(([id,label],i)=>{
 const button=document.createElement('button');
 button.className=id;button.dataset.decision=id;
 button.title=hints[id]+' ('+(i+1)+')';
 button.setAttribute('aria-keyshortcuts',String(i+1));
 button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+marks[i]+'"/></svg>'+label;
 button.onclick=()=>choose(id);choices.append(button);
});
function fitNote(){
 notes.style.height='auto';
 if(notes.offsetWidth)notes.style.height=Math.min(120,notes.scrollHeight+2)+'px';
}
function paintReview(){
 const current=records[selected],pick=current?.decision;
 for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.decision===pick));
 if(notes.value!==(current?.note||''))notes.value=current?.note||'';
 notes.placeholder=({accept:'Anything worth preserving?',reject:'Why go back to the original?',regenerate:'What needs fixing in this drawing?',rethink:'What should the new idea show?'})[pick]||'Add a note or suggest a change…';
 requestAnimationFrame(fitNote);
 $('#clear').disabled=!pick;
 $('#next').disabled=!data.some(d=>slug(d)!==selected&&!records[slug(d)]?.decision);
 status();
}
function choose(id){save(id,true);paintReview()}
function bindReview(d){
 if(selected!==slug(d))flush();
 selected=slug(d);paintReview();
}
notes.oninput=()=>{fitNote();save(records[selected]?.decision||'',false)};
notes.onblur=flush;
notes.onkeydown=e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();notes.blur();nextReview()}
};
$('#clear').onclick=()=>choose('');
function matchesDecision(d,value=filter.value){
 const r=records[slug(d)];
 switch(value){
  case 'all':return true;
  case 'pending':return !r?.decision;
  case 'notes':return !!r?.note.trim();
  case 'changes':return ['regenerate','rethink'].includes(r?.decision);
  default:return r?.decision===value;
 }
}
function updateLedger(items){
 const active=filter.value||'all';
 filter.replaceChildren();
 for(const [value,label] of Object.entries({all:'All decisions',pending:'Unreviewed',accept:'Accepted',reject:'Rejected',changes:'Redraw queue',regenerate:'Regenerate',rethink:'Try a new idea',notes:'With notes'})){
  const n=items.filter(d=>matchesDecision(d,value)).length;
  filter.add(new Option(label+' · '+n,value,false,value===active));
 }
 const done=data.filter(d=>records[slug(d)]?.decision).length;
 $('#progress').textContent=done+' of '+data.length+' reviewed';
 $('#resume').disabled=done===data.length;
 status();
}
filter.onchange=()=>turn(0);
function nextReview(){
 const start=dialog.open?data.indexOf(works.get(selected))+1:data.indexOf(shown[0]);
 const target=data.slice(Math.max(0,start)).concat(data.slice(0,Math.max(0,start)))
  .find(d=>(!dialog.open||slug(d)!==selected)&&!records[slug(d)]?.decision);
 if(!target)return;
 kind=target.kind;input.value='';filter.value='all';page=0;
 render();openArt(shown.indexOf(target));
}
$('#resume').onclick=$('#next').onclick=nextReview;
$('#export').onclick=()=>{
 const requested=data.map(d=>records[slug(d)]).filter(r=>r?.decision||r?.note);
 const payload=JSON.stringify({edition:'Sunburst',exported:new Date().toISOString(),choices:hints,reviews:requested},null,2);
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
 a.download='Second-Look-decisions.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
