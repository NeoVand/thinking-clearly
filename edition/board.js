const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const modes = ['map','all','posters','life'];
const views = ['Map','All ideas','Posters','Examples'];
// The single-file edition supplies an offline resolver for the same illustrations.
const asset = window.resolvePlate || (path=>path+'?edition=4');
function img(file,alt='',cls='') {
  const url=asset(/^[ps]\d+$/.test(file)?`art/prints/${file}.webp`:`art/press-${file}.webp`);
  const wide=typeof file==='string'&&file.startsWith('wide');
  const sizes=mode==='map'?'(max-width: 925px) 43vw, 22vw':'(max-width: 925px) 50vw, 34vw';
  const choices=wide?`srcset="${asset('art/press-'+file.replace('wide','small')+'.webp')} 414w, ${url} 1254w" sizes="${sizes}"`:'';
  return `<img data-motion="${file}" class="${cls}" ${cls==="thumbnail"?'loading="lazy" decoding="async"':""} ${choices} src="${url}" alt="${escapeText(alt)}" draggable="false">`;
}
const icon=window.inkIcon;
const familyLabel=family=>window.familyIcon(family)+family;
for(const a of document.querySelectorAll('header nav a')){
  a.insertAdjacentHTML('afterbegin',icon(a.hash.slice(1)));
}
for(const name of ['surprise','about']){
  document.getElementById(name).insertAdjacentHTML('afterbegin',icon(name));
}
let mode='', selected=null;
let activeList=[], lastFocus=null;
const slug=s=>s.toLowerCase().replaceAll('’','').replace(/[^a-z0-9]+/g,'-');
const questions={
  Evidence:'What am I missing?',
  Influence:'Who swayed me?',
  Attention:'What caught my eye?',
  Value:'What is it worth?',
  Time:'What happens next?',
  Chance:'What are the odds?'
};
const sections=sequence.map((lead,index)=>{
  const family=lead.family, id=slug(family);
  const articles=outline[family].filter(([title])=>title!==lead.name).map(([name,question])=>{
    return {...stories[name],family,name,id:slug(name),question};
  });
  return {family,id,index,lead,prompt:questions[family],articles:[lead,...articles]};
});
const byGroup=Object.fromEntries(sections.map(group=>[group.id,group]));
const atlas=sections.flatMap(group=>group.articles);
const lookup=Object.fromEntries(atlas.map(e=>[e.id,e]));
const label=()=>byGroup[mode]?.family||views[modes.indexOf(mode)];
const pathFor=e=>`#${mode}/${e.id}`;
const searchIcon=icon('search');
const print=(group,wide=false)=>img(wide?'wide'+group.index:group.lead.plate,group.lead.art,group.lead.id);
// The engravings share the same paper as the text. Only the iris and
// reflected light travel, within the unprinted area between the eyelids.
function ornament(name,cls=name){
  return `<img class="etching ${cls}" aria-hidden="true" src="${asset('art/ornaments/'+name+'.webp')}" alt="" draggable="false">`;
}
function frontispiece(){
 const hatching=Array.from({length:137},(_,i)=>{
   const u=Math.sin(i*177.95),v=Math.cos(i*16.44);
   const r=30+7*u+6*v, thickness=1.25+.7*v;
   return `<path transform="rotate(${i*360/137})" opacity="${.6+.32*u}" d="M0 -${r.toFixed(2)}L-${thickness.toFixed(2)} -51L.6 -51Z"/>`;
 }).join('');
 return `<div class="sun-eye" aria-hidden="true">${ornament('radiant-eye')}
   <svg class="lens" viewBox="0 0 510 340">
    <defs><clipPath id="lid"><path d="M116 173Q254 74 394 173Q256 259 116 173Z"/></clipPath></defs>
    <g clip-path="url(#lid)"><g transform="translate(255 170)"><g class="pupil">
     <circle r="51" fill="#df3715" stroke="#1f1712" stroke-width="3"/>
     <g fill="#221410">${hatching}</g><circle r="26.5" fill="var(--ink)"/>
     <circle cx="18" cy="-19" r="8" fill="#fff7db"/>
    </g></g></g>
   </svg></div>`;
}
const mapSubjects=[
 'A flock is reflected in a man’s round red spectacles.',
 'One red goose looks out from a flock of black geese.',
 'An iron anchor hangs from a scarlet balloon.',
 'Gold coins weigh down a paper boat in the surf.',
 'A winding road climbs to a red summit flag.',
 'An ivory die tumbles across the page.'
];
const flourish=`<svg class="swash" viewBox="0 0 240 36" aria-hidden="true"><path d="M2 32Q31 -6 104 8C164 18 217 41 232 18Q234 6 192 7C174 8 169 10 161 12C177 1 246 -5 238 20C225 47 148 23 97 15Q35 4 2 32Z"/><path d="M8 32Q43 -1 111 12Q39 4 8 32Z"/></svg>`;
const shortLines=[
 'We favor what fits.',
 'We follow the crowd.',
 'The first price sticks.',
 'We stay because we paid.',
 'We forget delays.',
 'A six is never due.'
];
function drawMap(){
  const doors=sections.map(({id,index,lead,family,articles})=>`
   <a href="#${id}" class="door t${index}">
     <div class="print">${img('map'+index,mapSubjects[index],lead.id)}</div>
     <div class="legend"><h2>${familyLabel(family)}</h2><span class="count">${articles.length} ideas</span>
     <p><strong>${lead.name}.</strong> <span class="full-line">${lead.line}</span><span class="brief-line">${shortLines[index]}</span></p></div>
   </a>`).join('');
  main.innerHTML=`<section class="compass" aria-label="Six families of thinking traps">
    <div class="sky" aria-hidden="true">${[0,1,2,3,2,3].map((n,i)=>ornament('cloud'+n,'mist mist'+i)).join('')}${ornament('seascape')}</div>
    <div class="hub">${frontispiece()}<h1>How we fool<br> ourselves</h1>
      ${flourish}<a href="#all" class="browse">${searchIcon} Explore all ${atlas.length} ideas</a>
    </div>${doors}</section>`;
}
// Interleave families so each new sheet starts somewhere different from the last idea.
const wall=Array.from({length:Math.max(...sections.map(g=>g.articles.length))},(_,i)=>sections.map(g=>g.articles[i]).filter(Boolean)).flat();
const size=6, sheets=Math.ceil(wall.length/size);
let page=0;
function movePage(to){
  page=(to+sheets)%sheets;
  history.pushState(null,'',wallURL());
  paintSheet();
  window.scrollTo(0,0);
}
function wallURL(){
  return '#'+mode+(page?'/page-'+(page+1):'');
}
function paintSheet(){
  const life=mode==='life';
  const start=page*size, batch=wall.slice(start,start+size);
  const deck=main.querySelector('.deck');
  deck.innerHTML=batch.map((e,i)=>{
    const section=byGroup[slug(e.family)];
    return life?`<a class="vignette" href="${pathFor(e)}">
      ${img(e.spots[0],e.cases[0][2])}
      <div><h2>${e.cases[0][0]}</h2><p>${e.cases[0][1]}</p><b>${e.name} ${icon('next')}</b></div>
    </a>`:`<a class="broadside t${section.index}" href="${pathFor(e)}">
      ${img(e.plate,e.art)}
      <div><h2>${e.thought}</h2><p><b>${e.name}.</b> ${e.line}</p></div>
    </a>`;
  }).join('');
  main.querySelectorAll('.sheet-no').forEach(element=>element.textContent=(start+1)+'–'+(start+batch.length)+' of '+wall.length);
  main.querySelector('.counter select').value=page;
}
function drawExamples(){
  const controls=`<button data-shift="-1" aria-label="Previous six">${icon('back')}</button><span class="sheet-no"></span><button data-shift="1" aria-label="Next six">${icon('next')}</button>`;
  main.innerHTML=`<section class="wall wrap">
    <div class="counter">
      <h1>${mode==='life'?'In real life':'Poster wall'}</h1>${ornament(mode==="life"?"lighthouse":"voyage","mast-art")}
      <div class="leaf">${controls}
      <select aria-label="Go to sheet">${Array.from({length:sheets},(_,n)=>`<option value="${n}">${n*size+1}–${Math.min((n+1)*size,wall.length)} of ${wall.length}</option>`).join('')}</select></div>
    </div>
    <div class="deck" aria-live="polite" aria-atomic="false"></div>
    <div class="leaf foot">${controls}</div>
  </section>`;
  main.querySelectorAll('button[data-shift]').forEach(b=>b.onclick=()=>movePage(page+Number(b.dataset.shift)));
  main.querySelector('select').onchange=e=>movePage(Number(e.target.value));
  paintSheet();
}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const normalize=s=>s.toLowerCase().replace(/[’'\-]/g,'');
const siblings=group=>`<nav class="siblings" aria-label="Explore families">${sections.map(g=>`<a href="#${g.id}" aria-current="${g===group?'page':'false'}">${familyLabel(g.family)}</a>`).join('')}</nav>`;
function tile(e,showFamily=false){
 return `<a href="${pathFor(e)}" class="cut">
   <div>${img(e.plate,e.art,'thumbnail')}</div>
   ${showFamily?`<b>${familyLabel(e.family)}</b>`:''}
   <h3>${e.name}</h3><p>${e.line}</p>
  </a>`;
}
function shelfRow(g){
 return `<section class="row"><a class="section-title" href="#${g.id}"><h2>${familyLabel(g.family)} ${icon('next')}</h2><span>${g.prompt}</span></a><div class="cuts">${g.articles.map(e=>tile(e)).join('')}</div></section>`;
}
const directory=()=>`<div class="columns">${sections.map(g=>`<section class="col t${g.index}">
  <a class="cover" href="#${g.id}">${print(g,true)}<div><h2>${familyLabel(g.family)}</h2><span>${g.articles.length}</span></div></a>
  ${g.articles.map(e=>`<a class="topic" href="${pathFor(e)}">${e.name}</a>`).join('')}
</section>`).join('')}</div>`;
const haystack=atlas.map(e=>normalize([e.name,e.family,e.line,e.thought,e.question,e.idea,e.action,e.limit,...e.cases.flatMap(c=>c.slice(0,2))].join(' ')));
let compact=false,searchRequested=false;
function drawIndex(){
  main.innerHTML=`<section class="index wrap">
    <div class="head"><h1>All ${atlas.length} ideas</h1>${ornament("ship","mast-art")}
    <div class="options"><label class="search">${searchIcon}<input type="search" placeholder="Search ideas or situations" aria-label="Search ideas or situations"><button class="clear" type="button" aria-label="Clear search" hidden>${icon('close')}</button><kbd aria-hidden="true">/</kbd></label>
    <div class="layout"><button type="button">${icon("gallery")}Gallery</button><button type="button">${icon("index")}Index</button></div></div></div>
    ${siblings()}<div id="shelf"></div></section>`;
  const field=main.querySelector('input'),clear=main.querySelector('.clear'),shelf=main.querySelector('#shelf');
  const buttons=main.querySelectorAll('.layout button');
  function filter(){
    const input=field.value.trim(),query=normalize(input);
    clear.hidden=!input;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(compact))));
    if(!query){
      activeList=atlas;
      shelf.innerHTML=compact?directory():sections.map(shelfRow).join('');
    }else{
      const terms=query.split(/\s+/);
      activeList=atlas.filter((_,i)=>terms.every(k=>haystack[i].includes(k)));
      shelf.innerHTML=`<p class="results" role="status">${activeList.length} ${activeList.length===1?'result':'results'} for “${escapeText(input)}”</p>${activeList.length?`<div class="cuts ${compact?'text-only':''}">${activeList.map(e=>tile(e,true)).join('')}</div>`:'<p>Try “money”, “crowd” or “planning”.</p>'}`;
    }
  }
  buttons.forEach((button,i)=>button.onclick=()=>{compact=Boolean(i);filter()});
  field.oninput=filter;
  field.onkeydown=ev=>{
    if(ev.key==='Enter'&&field.value.trim()&&activeList.length)location.hash=pathFor(activeList[0]);
    if(ev.key==='Escape'){ev.preventDefault();field.value='';filter()}
  };
  clear.onclick=()=>{field.value='';filter();field.focus()};
  filter();
}
function drawSection(group){
 const {family,articles,prompt,index}=group;
 main.innerHTML=`<section class="chapter t${index} wrap">
  ${siblings(group)}
  <div class="family-title"><h1>${familyLabel(family)}</h1><p>${prompt}</p>${ornament("cloud"+(index%4),"chapter-cloud")}</div>
  <div class="cuts">${articles.map(e=>tile(e)).join('')}</div>
  <a class="another" href="#${sections[(index+1)%sections.length].id}">Next family · ${sections[(index+1)%sections.length].family} ${icon('next')}</a>
 </section>`;
}
function drawGallery(){
 document.body.dataset.mode=mode;
 const group=byGroup[mode];
 activeList=group?group.articles:mode==='all'?atlas:wall;
 document.querySelectorAll('header nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+(group?'map':mode)?'page':'false'));
 if(group)drawSection(group);
 else if(mode==='map')drawMap();
 else if(mode==='all')drawIndex();
 else drawExamples();
}
function study(e){
 const list=activeList.includes(e)?activeList:byGroup[slug(e.family)].articles;
 const i=list.indexOf(e),prev=list.at(i-1),next=list[(i+1)%list.length];
 const parent=byGroup[slug(e.family)];
 const top=`<article class="t${parent.index}">
  <div class="bar">
   <a class="return" data-dismiss href="${backURL()}">${icon('back')}${label()}</a>
   ${list.length===1?'':`<div class="paging"><a href="${pathFor(prev)}" aria-label="Previous idea, ${prev.name}">${icon('back')}</a><span>${i+1} / ${list.length}</span><a href="${pathFor(next)}" aria-label="Next idea, ${next.name}">${icon('next')}</a></div>`}
   <button data-dismiss aria-label="Close article">${icon('close')}</button>
  </div>`;
 return top+`
    <div class="spread">
      <div class="first">
        <a class="chapter-link" href="#${parent.id}">${familyLabel(parent.family)}</a>
        <button type="button" data-switch-motion class="article-motion" aria-label="Animated illustrations"></button>
        ${e.id==='gambler'?dieExperiment():img(e.plate,e.art,'main-art')}
        <h1 id="dialog-title" class="${e.name.split(/\s+/).some(w=>w.length>=14)?'long-word':''}">${e.name}</h1>
        <p>${e.idea}</p>
        <div class="try"><strong>Try this</strong> ${e.action}</div>
        ${entries.some(x=>x.id===e.id)&&e.id!=="gambler"?`<button class="jump">Try the experiment ${icon("next")}</button>`:""}
      </div>
      <div class="second">
        <h2>${e.thought}</h2>
        ${e.cases.map((example,j)=>`<section class="case">${img(e.spots[j],example[2])}<div><h3>${example[0]}</h3><p>${example[1]}</p></div></section>`).join('')}
        <section class="exception"><h3>When it makes sense</h3><p>${e.limit}</p></section>
        <details><summary>Research notes</summary><p>${e.note}</p>${e.sources.map(([title,href])=>`<a href="${href}" target="_blank" rel="noreferrer">${title} ${icon('up')}</a>`).join('')}</details>
      </div>
    </div>
    ${window.experiments?.markup(e.id)||''}
    <footer class="read-on"><a href="#${parent.id}">${parent.family} · ${parent.articles.length} ideas</a>
    ${list.length>1?`<a href="${pathFor(next)}">Next · ${next.name} ${icon('next')}</a>`:''}</footer>
  </article>`;
}
function openSheet(markup,isAbout=false) {
  dialog.className=isAbout?'about':'detail';
  dialog.innerHTML=markup;
  dialog.setAttribute('aria-labelledby','dialog-title');
  if(!dialog.open)dialog.showModal();
  const heading=dialog.querySelector('#dialog-title');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  dialog.scrollTop=0;
}
let rollTimeout,rolls=[];
function dieExperiment(){
 return `<div class="die-game">
   <img class="main-art" src="${asset('art/press-5.webp')}" alt="An ivory die showing five on top.">
   <button id="roll" type="button">Roll the die</button>
   <div role="status" aria-live="polite" class="odds"><span>Chance of a six on the next roll</span> <b>1 in 6</b></div>
 </div>`;
}
function roll(button){
 if(button.disabled)return;
 const next=Math.floor(Math.random()*6)+1;
 const art=dialog.querySelector('.die-game img'),odds=dialog.querySelector('.odds');
 const finish=()=>{
   rolls.push(next);
   art.src=asset('art/faces/'+next+'.webp');
   art.alt='The die shows '+next+' on top.';
   odds.innerHTML=`<span>Rolls &nbsp; ${rolls.length>8?'… ':''}${rolls.slice(-8).join(' · ')}<br>Six on the next roll</span> <b>1 in 6</b>`;
   button.disabled=false;
   button.textContent='Roll again';
 };
 if(!window.printMotion?.enabled)finish();
 else{
   button.disabled=true;
   const from=rolls.at(-1)||5;
   art.alt='Rolling';
   const uri=asset('art/rolls/'+from+'-'+next+'.webp');
   const done=()=>{
     art.onload=art.onerror=null;
     if(art.isConnected && dialog.open)finish();
   };
   art.onload=()=>{if(art.isConnected)rollTimeout=setTimeout(done,810)};
   art.onerror=done;
   art.src=uri;
 }
}
const isWall=()=>mode==='life'||mode==='posters';
const backURL=()=>isWall()?wallURL():'#'+mode;
function render(){
  const [route,id]=location.hash.slice(1).split('/');
  const newMode=modes.includes(route)||Object.hasOwn(byGroup,route)?route:'map';
  const last=selected;
  selected=Object.hasOwn(lookup,id)?lookup[id]:null;
  clearTimeout(rollTimeout);
  rolls=[];
  const previousPage=page;
  const pageFromURL=/^page-\d+$/.test(id)?Number(id.slice(5))-1:0;
  if(['posters','life'].includes(newMode))page=selected?Math.floor(wall.indexOf(selected)/size):Math.min(sheets-1,Math.max(0,pageFromURL));
  if(mode!==newMode){
    mode=newMode;
    lastFocus=null;
    drawGallery();
    window.scrollTo(0,0);
    if(mode==='all'&&searchRequested)main.querySelector('input').focus({preventScroll:true});
    searchRequested=false;
  }
  else if(isWall()&&previousPage!==page){
    paintSheet();
    window.scrollTo(0,0);
  }
  document.title=selected?selected.name+' — Second Look':(mode==='map'?'Second Look — How we fool ourselves':label()+' — Second Look');
  if(selected){
   if(!dialog.open)lastFocus=document.activeElement;
   openSheet(study(selected));
   window.experiments?.mount(dialog,selected.id);
  }else{
    dialog.close();
    if(last&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  }
}
// Treat a reading session as one step in browser history, including swipes.
function pageTo(hash){
  history.replaceState(null,'',hash);
  render();
}
function dismiss(){
 if(selected){history.replaceState(null,'',backURL());render()}
 else dialog.close();
}
dialog.addEventListener('click',ev=>{
 const button=ev.target.closest('#roll');
 if(button)roll(button);
 if(ev.target.closest(".jump")){
   const experiment=dialog.querySelector(".experiment");
   experiment.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
   experiment.querySelector("button,input").focus({preventScroll:true});
 }
});
document.getElementById('surprise').addEventListener('click',()=>{
  const pool=(mode==='map'||(mode==='all'&&!activeList.length))?atlas:activeList;
  location.hash=pathFor(pool[Math.floor(Math.random()*pool.length)]);
});
document.getElementById('about').addEventListener('click',()=>openSheet(`
  <div class="bar"><button data-dismiss aria-label="Close about">${icon('close')}</button></div>
  ${img(0,'','reader')}
  <h1 id="dialog-title">Second Look</h1>
  <p>Six questions organize the guide. When a crowd sways you, start with Influence. When a number feels suspiciously persuasive, try Attention. Some ideas belong in several places.</p>
  <p>Each of the 87 prints opens two everyday scenes, a check you can try and an exception. The scenes are invented. Research notes link to the evidence behind each idea.</p>
  <p>Use the arrow keys to turn pages, Escape to close a story and / to search. On a touchscreen, swipe across a story to turn the page.</p>
  <a href="#all" data-dismiss class="browse">Browse the collection</a>`,true));
window.addEventListener('keydown',ev=>{
 if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches('input,select'))return;
 if(!dialog.open&&ev.key==='/'){
   ev.preventDefault();
   if(mode!=='all'){searchRequested=true;location.hash='all'}
   else main.querySelector('input').focus();
 }else if(!dialog.open&&/^[1-4]$/.test(ev.key))location.hash=modes[+ev.key-1];
 else if(!dialog.open&&isWall()&&['ArrowRight','ArrowLeft'].includes(ev.key))movePage(ev.key==='ArrowRight'?page+1:page-1);
 else if(selected&&['ArrowRight','ArrowLeft'].includes(ev.key)){
   const link=dialog.querySelectorAll('.paging a')[Number(ev.key==='ArrowRight')];
   if(link)pageTo(link.hash);
 }
});
dialog.addEventListener('cancel',ev=>{ev.preventDefault();dismiss()});
dialog.addEventListener('click',ev=>{
  const turn=ev.target.closest('.paging a, .read-on a:last-child');
  if(turn?.hash.startsWith('#'+mode+'/')&&!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey){
    ev.preventDefault();
    pageTo(turn.hash);
    return;
  }
  if(ev.target.closest('[data-dismiss]')){
    if(selected)ev.preventDefault();
    dismiss();
  }
  if(ev.target===dialog){
    const b=dialog.getBoundingClientRect();
    if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dismiss();
  }
});
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  window.addEventListener('pointermove',ev=>{
    const eye=document.querySelector('.lens');
    if(!eye||dialog.open||!window.printMotion?.enabled)return;
    const b=eye.getBoundingClientRect();
    const x=ev.clientX-b.x-b.width/2,y=ev.clientY-b.y-b.height/2;
    const d=Math.max(80,Math.hypot(x,y));
    eye.querySelector('.pupil').setAttribute('transform',`translate(${44*x/d} ${11*y/d})`);
  });
}
let startTouch;
window.addEventListener('touchstart',ev=>{
 const touch=ev.touches[0];
 startTouch=ev.touches.length===1&&!ev.target.closest('input,select,button,summary')&&touch.clientX>24&&touch.clientX<innerWidth-24?touch:null;
},{passive:true});
window.addEventListener('touchend',ev=>{
 if(!startTouch)return;
 const point=ev.changedTouches[0],dx=point.clientX-startTouch.clientX,dy=point.clientY-startTouch.clientY;
 startTouch=null;
 if(Math.abs(dx)<Math.max(62,2*Math.abs(dy)))return;
 if(selected){
   const a=dialog.querySelectorAll('.paging a')[Number(dx<0)];
   if(a)pageTo(a.hash);
 }else if(!dialog.open&&isWall())movePage(dx<0?page+1:page-1);
},{passive:true});
window.addEventListener('hashchange',render);
render();
