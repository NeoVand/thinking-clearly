const $ = id => document.getElementById(id);
const all = (selector, fn) => document.querySelectorAll(selector).forEach(fn);
const labels = {good:'Good',redo:'Redo',idea:'New idea'};
const opinions = {pass:'Checked',flag:'Take a look',redo:'I’d redraw this'};
let items=[], total=0, selected='', mode='loop', waiting=false, locked=false, refreshing=false, stamp=0;
const historyStack=[], drafts=new Map(), thumbnails=new Map();
const get = key=>items.find(x=>x.key===key);
const active = ()=>get(selected);
const latest = ()=>[...new Map(items.map(x=>[x.slug,x])).values()].sort((a,b)=>a.number-b.number);
const startQuery=new URLSearchParams(location.search);
if(startQuery.has('flags'))$('filter').value='flags';
const isWall=()=>location.hash==='#wall';
const deepStocks=new Set(['#cc280d','#056364','#0d2639']);
function paper(plate,x){
  plate.style.setProperty('--stock',x.stock);
  plate.classList.toggle('deep',deepStocks.has(x.stock));
  plate.classList.toggle('long',x.thought.length>38);
  plate.dataset.slug=x.slug;
}
function paintWall(rows){
  const wall=$('wall');
  const version=rows.map(x=>x.key+':'+(x.vote?.decision||'')+':'+(x.audit?.status||'')).join(',');
  if(wall.dataset.version===version)return;
  const printed=new Map([...wall.children].map(b=>[b.dataset.key,b]));
  const posters=rows.map(x=>{
    let btn=printed.get(x.key);
    if(!btn){
      btn=document.createElement('button');
      btn.className='plate';
      btn.dataset.key=x.key;
      paper(btn,x);
      const image=document.createElement('img');
      image.loading='lazy';image.alt='';
      const still=`/frame/${x.key}/0.png`;
      image.style.background=`url('/stills/${x.key}.webp') center / cover`;
      image.src=still;
      const preview=()=>{image.src=`/films/${x.key}.gif`};
      const stop=()=>{image.src=still};
      btn.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
      btn.onpointerleave=stop;
      btn.onfocus=preview;btn.onblur=stop;
      btn.onclick=()=>{
        stop();setMode('poster');choose(x.key);
        location.hash='review';
      };
      btn.append(image);
      for(const [type,copy] of [['b',x.thought],['strong',x.name],['span',x.line],['i','']]){
        const el=document.createElement(type);
        el.textContent=copy;btn.append(el);
      }
    }
    const mark=btn.lastChild;
    mark.textContent=labels[x.vote?.decision]||(['flag','redo'].includes(x.audit?.status)?'Check':'');
    mark.hidden=!mark.textContent;
    return btn;
  });
  wall.replaceChildren(...posters);
  wall.dataset.version=version;
}
function layout(){
  const wall=isWall();
  document.querySelector('main').hidden=wall||!items.length;
  $('strip').hidden=wall;
  $('wall').hidden=!wall;
  $('wallLink').href=wall?'#review':'#wall';
  $('wallLink').textContent=wall?'Review':'Poster wall';
  if(wall)paintWall(filtered());
  else if(active())updateStrip(true);
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',layout);
function filtered(){
  const f=$('filter').value, group=$('group').value;
  const recent=new Set(latest());
  return items.filter(x=>{
    if(group!=='all'&&group!==x.family)return false;
    if(f==='prior')return !recent.has(x);
    if(!recent.has(x))return false;
    if(f==='flags')return ['redo','flag'].includes(x.audit?.status);
    if(f==='open')return !x.vote?.decision;
    return f==='all'||x.vote?.decision===f;
  });
}
function after(rows, from=active()?.number || 0){
  return rows.find(x=>x.number>from)||rows[0];
}
function browse(delta){
  const rows=filtered();
  const x=delta===1 ? after(rows) : rows.filter(x=>x.number<active().number).pop()||rows.at(-1);
  if(x)choose(x.key);
}
function nextOpen(){
  const x=after(filtered().filter(y=>!y.vote?.decision));
  if(x)choose(x.key);
  else {
    waiting=true;
    $('live').textContent=latest().length<total?'Caught up here. Waiting for more…':'All reviewed in this selection.';
  }
}
function updateStrip(scroll=false){
  const fresh=latest(), rows=filtered();
  if(isWall())paintWall(rows);
  $('count').textContent=`${fresh.filter(x=>x.vote?.decision).length} reviewed · ${fresh.length}/${total} ready`;
  if(!waiting)$('live').textContent=rows.length?`${rows.length} shown · ${fresh.filter(x=>['flag','redo'].includes(x.audit?.status)).length} flagged`:'No prints in this selection.';
  const strip=$('strip');
  const order=rows.map(x=>x.key).join(',');
  if(strip.dataset.order!==order){
    const left=strip.scrollLeft;
    strip.replaceChildren(...rows.map(x=>{
      if(!thumbnails.has(x.key)){
        const button=document.createElement('button'),img=document.createElement('img'), badge=document.createElement('i');
        img.src=`/stills/${x.key}.webp`;
        img.alt=x.name;
        button.title=x.name;
        button.append(img,badge);
        button.onclick=()=>{choose(x.key);window.scrollTo(0,0)};
        thumbnails.set(x.key,button);
      }
      return thumbnails.get(x.key);
    }));
    strip.dataset.order=order;
    strip.scrollLeft=left;
  }
  for(const x of rows){
    const btn=thumbnails.get(x.key), tag=btn.lastChild, mark=x.vote?.decision;
    btn.setAttribute('aria-current',x.key===selected);
    tag.className=mark||'';
    tag.textContent=({good:'✓',redo:'↻',idea:'★'})[mark] || (['flag','redo'].includes(x.audit?.status)?'!':'');
    tag.hidden=!tag.textContent;
  }
  const tile=thumbnails.get(selected);
  if(scroll&&tile?.isConnected)strip.scrollLeft+=tile.getBoundingClientRect().x-strip.getBoundingClientRect().x-strip.clientWidth/2+30;
  $('prev').disabled=$('next').disabled=rows.length<2 && rows[0]===active() || !rows.length;
  $('undo').disabled=!historyStack.length||locked;
}
function showAudit(){
  const x=active(), a=x.audit;
  $('audit').className=a?.status||'';
  $('status').textContent=opinions[a?.status]||'Awaiting audit';
  $('comment').textContent=a?.note||'You can review this print now.';
  const takes=items.filter(y=>y.slug===x.slug);
  $('family').textContent=x.family;
  $('takes').hidden=takes.length<=1;
  if($('takes').dataset.slug!==x.slug||$('takes').length!==takes.length){
    $('takes').dataset.slug=x.slug;
    $('takes').replaceChildren(...takes.map((w,i)=>new Option('Take '+(i+1)+' / '+takes.length,w.key)));
  }
  $('takes').value=selected;
  for(const key in labels)$(key).setAttribute('aria-pressed',x.vote?.decision===key);
  $('clear').disabled=locked||!x.vote?.decision;
}
function message(text,err=false){
  $('saved').textContent=text;
  $('saved').className=err?'error':'';
}
function savedLabel(){
  const {vote}=active();
  message(drafts.has(selected)?'Saving…':labels[vote?.decision]|| (vote?.note?'Saved':''));
}
function choose(key){
  if(locked||!get(key))return;
  if(selected!==key)flush();
  waiting=false;
  selected=key;
  const x=active();
  localStorage.setItem('last-print',key);
  for(const id of ['name','line','thought'])$(id).textContent=x[id];
  $('title').textContent=x.name;
  $('caption').textContent=x.line;
  const place=latest().findIndex(w=>w.slug===x.slug)+1;
  $('position').textContent=place+' / '+latest().length;
  $('note').value=drafts.get(key)??x.vote?.note??'';
  paper($('print'),x);
  $('proof').href=`/proofs/${key}.jpg`;
  $('compare').disabled=!x.original;
  $('art').alt=x.name;
  if(mode==='compare'&&!x.original)setMode('loop');
  else if(mode==='compare')$('previous').firstChild.src=`/current/${key}.gif`;
  animate();
  savedLabel();
  showAudit();
  updateStrip(true);
}
function setMode(m){
  mode=m;
  $('stage').className=m;
  all('.modes button',b=>b.setAttribute('aria-pressed',b.id===m));
  if(m==='compare'&&active())$('previous').firstChild.src=`/current/${selected}.gif`;
  else $('previous').firstChild.removeAttribute('src');
}
function animate(){
  $('art').src=`/films/${selected}.gif`;
  $('frame').value=0;
  $('time').textContent='Loop';
  $('play').textContent='Inspect';
}
function showFrame(index){
  $('art').src=`/frame/${selected}/${index}.png`;
  $('frame').value=index;
  $('time').textContent=`${index+1}/16`;
  $('play').textContent='Play';
}
let writes=Promise.resolve(),timer;
function save(key,decision,note){
  ++stamp;
  const task=writes.then(async()=>{
    const res=await fetch('/api/vote',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({key,decision,note}),keepalive:true});
    if(!res.ok)throw Error();
    const row=await res.json();
    get(key).vote=row;
    if(drafts.get(key)===note)drafts.delete(key);
    if(selected===key){savedLabel();showAudit()}
    updateStrip();
  }).catch(()=>{
    message('Save failed. Try again.',true);
    return false;
  }).finally(()=>stamp++);
  writes=task;
  return task;
}
function flush(){
  clearTimeout(timer);
  if(drafts.has(selected))return save(selected,active()?.vote?.decision||'',drafts.get(selected));
}
function lock(value){
  locked=value;
  $('note').readOnly=locked;
  all('.choices button',btn=>btn.disabled=locked);
}
async function decide(decision){
  if(locked||!active())return;
  clearTimeout(timer);
  const x=active(), last=x.vote?.decision||'';
  lock(true);
  message('Saving…');
  const ok=await save(selected,decision,$('note').value);
  lock(false);
  if(ok===false)return;
  if(last!==decision)historyStack.push({key:selected,last});
  showAudit();
  updateStrip();
  if(decision){
    document.activeElement.blur();
    nextOpen();
    window.scrollTo(0,0);
  }
}
$('undo').onclick=async()=>{
  if(locked||!historyStack.length)return;
  const {key,last}=historyStack.at(-1);
  choose(key);
  lock(true);
  const ok=await save(key,last,$('note').value);
  lock(false);
  if(ok!==false)historyStack.pop();
  showAudit();updateStrip(true);
};
$('note').oninput=()=>{
  drafts.set(selected,$('note').value);
  message('Saving…');
  clearTimeout(timer);
  timer=setTimeout(flush,500);
};
window.addEventListener('pagehide',flush);
$('frame').oninput=()=>showFrame(Number($('frame').value));
$('takes').onchange=()=>{choose($('takes').value);$('takes').blur()};
$('play').onclick=()=>$('play').textContent==='Play'?animate():showFrame(0);
$('next').onclick=()=>browse(1);
$('prev').onclick=()=>browse(-1);
$('pending').onclick=nextOpen;
$('clear').onclick=()=>decide('');
all('.modes button',btn=>btn.onclick=()=>setMode(btn.id));
all('.choices button',btn=>btn.onclick=()=>decide(btn.id));
$('filter').onchange=$('group').onchange=()=>{
  const rows=filtered();
  if(rows.length&&!rows.includes(active()))choose(rows[0].key);
  else {waiting=false;updateStrip(true)}
  document.activeElement.blur();
  if(!isWall()&&rows.length)window.scrollTo(0,0);
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')document.activeElement.blur();
  if(isWall()||e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.target.matches('textarea,input,select')||!active())return;
  if(['1','2','3'].includes(e.key))decide(Object.keys(labels)[Number(e.key)-1]);
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();browse(e.key==='ArrowRight'?1:-1)}
  else if(e.key.toLowerCase()==='n'){e.preventDefault();$('note').focus()}
  else if(e.key===','||e.key==='.')showFrame((Number($('frame').value)+(e.key==='.'?1:15))%16);
});
async function refresh(){
  if(refreshing||locked)return;
  refreshing=true;
  const version=stamp;
  try {
    const res=await fetch('/api');
    if(!res.ok)throw Error();
    const data=await res.json();
    if(version!==stamp||locked)return;
    const initial=!items.length;
    const oldCount=items.length;
    items=data.works;
    total=data.total;
    if(!items.length)return;
    for(const family of new Set(items.map(x=>x.family))){
      if(![...$('group').options].some(o=>o.value===family))$('group').add(new Option(family,family));
    }
    if(initial){
      setMode('loop');
      const recent=filtered().length?filtered():latest();
      const last=get(localStorage.getItem('last-print'));
      const requested=recent.find(x=>x.slug===startQuery.get('print'));
      choose((requested||(last&&recent.includes(last)&&!last.vote?.decision?last:recent.find(x=>!x.vote?.decision)||recent[0])).key);
      layout();
    } else {
      if(document.activeElement!==$('note')&&!drafts.has(selected)){
        $('note').value=active().vote?.note||'';
        if(!$('saved').classList.contains('error'))savedLabel();
      }
      showAudit();
      updateStrip();
      if(waiting&&items.length>oldCount&&!isWall()&&document.activeElement!==$('note'))nextOpen();
    }
  } catch { $('live').textContent='Disconnected. Retrying…' }
  finally { refreshing=false }
}
refresh();
setInterval(refresh,3500);
