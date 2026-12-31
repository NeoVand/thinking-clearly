const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const masthead=document.getElementById('masthead');
const header=masthead.querySelector('header');
const modes = ['map','posters','life'];
const views = ['Map','Posters','Examples'];
// The single-file edition supplies an offline resolver for the same illustrations.
// Keep each revised animation and its resting print on the same cache key.
const asset = window.resolvePlate || (path=>{
  const press=/^art\/(?:frontispieces\/|folio\/|endings\/|sheet\/|ornaments\/whale\.|prints\/|(?:phone\/)?(?:motion\/|press-))/;
  const chart=/^art\/(?:phone\/)?(?:nocturne\/(?:mist|cirrus|wisp)|starchart)\.webp$/;
  return path+'?edition='+(chart.test(path)?28:press.test(path)?26:path.endsWith("/confirmation.webp")?7:6);
});
function img(file,alt='',cls='') {
  const url=asset(/^[ps]\d+$/.test(file)?`art/prints/${file}.webp`:`art/press-${file}.webp`);
  const wide=typeof file==='string'&&file.startsWith('wide');
  const sizes=mode==='map'?'(max-width: 925px) 43vw, 22vw':'(max-width: 925px) 50vw, 34vw';
  const choices=wide?`srcset="${asset('art/press-'+file.replace('wide','small')+'.webp')} 414w, ${url} 704w" sizes="${sizes}"`:'';
  return `<img data-motion="${file}" class="${cls}" ${cls==="thumbnail"?'loading="lazy" decoding="async"':""} ${choices} src="${url}" alt="${escapeText(alt)}" draggable="false">`;
}
document.documentElement.style.setProperty('--grain','url("'+asset('art/ornaments/paper.webp')+'")');
const phoneNav=header.querySelector('nav');
for(const plate of ['binding-day','binding-night','seals-day','seals-night']){
  phoneNav.style.setProperty('--'+plate,'url("'+asset('art/phone/'+plate+'.webp')+'")');
}
const etching=name=>asset('art/atelier/'+name+'.webp');
for(let i=0;i<9;i++){
 document.documentElement.style.setProperty('--edge'+i,'url("'+etching('edge'+i)+'")');
}
document.documentElement.style.setProperty('--sprig','url("'+etching('sprig')+'")');
const nightPrint=name=>asset('art/nocturne/'+name+'.webp');
for(const [name,key] of Object.entries({impression:'reader-impression',cat:'reader-cat',coast:'coast'})){
  document.documentElement.style.setProperty('--night-'+name,'url("'+nightPrint(key)+'")');
}
const icon=window.inkIcon;
// The matte is applied to the parent of the still and its playing frame.
document.documentElement.style.setProperty('--cameo','url("'+asset('art/readings/cut.webp')+'")');
const searchLeaf=`<svg class="crest" aria-hidden="true" viewBox="0 0 154 76">
  <path d="M152 56Q128 79 92 55C64 36 56 21 21 29C7 32 1 29 1 29Q11 12 30 17C32 8 49 2 66 13C55 17 55 23 68 28Q79 7 93 13C80 22 85 43 107 49Q83 19 109 6C133 -6 148 21 129 27C116 30 113 14 125 16C119 9 104 23 123 40Q135 45 151 38Z"/>
  <path d="M118 61Q89 79 69 61C49 46 36 45 30 50Q49 46 56 63Q31 56 15 62Q20 48 32 43Q46 34 73 48Q48 25 24 34Q49 18 93 51C98 56 105 61 118 61Z"/>
  <path fill="none" d="M7 26Q40 9 75 38T131 56M35 19Q51 11 62 13M76 36Q74 25 86 18M104 45C80 8 129 -6 130 13M51 44Q70 47 84 60Q95 67 111 62M21 57Q31 49 46 55"/>
  <path fill="#632804" stroke="none" d="M112 47Q102 36 106 23Q104 53 144 43Q127 55 112 47M122 23C134 23 134 12 123 8C142 13 134 30 122 23M81 42Q60 25 53 24Q65 25 81 42M71 30Q73 21 85 16Q78 21 71 30M53 49L63 52Q75 63 87 66Q71 65 53 49M24 61Q38 54 52 61Q45 59 24 61M11 27Q31 18 51 25Q30 22 11 27"/>
  <path fill="none" stroke="#fff0ae" stroke-width="2" d="M32 19Q39 11 51 11M17 24Q37 14 60 28M23 54Q38 37 61 46M82 49Q96 61 118 57M100 38C85 8 119 -4 130 11M115 33Q120 43 133 43"/>
  <path fill="none" stroke-width=".72" d="M102 49Q86 42 86 30M93 42Q83 35 84 23M81 21Q77 31 85 39M52 22Q39 18 30 20M54 19Q47 16 40 18M38 27Q54 27 74 40M45 30Q55 31 65 37M33 47Q39 43 52 47M37 52Q47 51 53 58M62 44Q80 54 86 61M70 46Q86 57 92 59M106 18Q96 29 109 44M111 15Q101 29 113 41M116 16Q105 29 117 40M135 25Q130 31 123 28M111 54Q122 57 137 50M121 54L128 52"/>
</svg>`;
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
function nameEntry(entry){
  const {title,aliases,related,terms,notes}=vocabulary[entry.id];
  return {...entry,name:title||entry.name,previousName:title?entry.name:null,aliases,related,terms,notes};
}
const sections=sequence.map((lead,index)=>{
  const family=lead.family, id=slug(family);
  const articles=outline[family].filter(([title])=>title!==lead.name).map(([name,question])=>{
    return nameEntry({...stories[name],family,name,id:slug(name),question});
  });
  lead=nameEntry(lead);
  return {family,id,index,lead,prompt:questions[family],articles:[lead,...articles]};
});
const byGroup=Object.fromEntries(sections.map(group=>[group.id,group]));
const atlas=sections.flatMap(group=>group.articles);
const lookup=Object.fromEntries(atlas.map(e=>[e.id,e]));
const label=()=>byGroup[mode]?.family||views[modes.indexOf(mode)];
const wallSuffix=()=>mode==='life' && wallFamily() ? `/${wallFamily()}` : "";
const pathFor=e=>`#${mode}/${e.id}${wallSuffix()}`;
const searchIcon=icon('search');
const findButton=document.getElementById('find');
findButton.innerHTML=searchIcon;
function findIdeas(){
  if(mode!=='posters'){searchRequested=true;location.hash='posters';return}
  if(dialog.open){searchRequested=true;dismiss();return}
  const field=main.querySelector('input');
  field.scrollIntoView({block:'center'});
  field.focus({preventScroll:true});
  if(field.value){
    field.select();
    if(field.getAttribute('aria-expanded')==='false')field.click();
  }
}
findButton.onclick=findIdeas;
document.addEventListener('click',ev=>{
 if(!ev.target.closest('header a[href="#posters"],.wall-topics a[href="#posters"]'))return;
 if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||mode!=='posters')return;
 const field=main.querySelector('input');
 if(field.value){
   field.value='';
   field.dispatchEvent(new Event('input'));
 }
 lastFocus=null;
 window.scrollTo(0,0);
});
const print=(group,wide=false)=>img(wide?'wide'+group.index:group.lead.plate,group.lead.art,group.lead.id);
// The engravings share the same paper as the text. Only the iris and
// reflected light travel, within the unprinted area between the eyelids.
function ornament(name,cls=name){
  return `<img class="etching ${cls}" aria-hidden="true" ${sceneSource('ornaments/'+name)} alt="" draggable="false">`;
}
const mapSubjects=[
 'A flock is reflected in a man’s round red spectacles.',
 'One red goose looks out from a flock of black geese.',
 'An iron anchor hangs from a scarlet balloon.',
 'Gold coins weigh down a paper boat in the surf.',
 'A winding road climbs to a red summit flag.',
 'An ivory die tumbles across the page.'
];
const nightSubjects=[
 'A man tips his head back to follow one red bird reflected in his round spectacles.',
 'One red goose turns left and honks while five black geese look right.',
 'A gold anchor hangs from a brocade balloon.',
 'A red paper boat sinks under a shower of gold coins.',
 'A winding gold road climbs to a red summit flag.',
 'A blue die with gold pips and one red dot tumbles in the dark.'
];
const shortLines=[
 'We favor evidence that agrees with us.',
 'We assume the crowd knows best.',
 'A first price shapes our estimate.',
 'We keep spending to justify past costs.',
 'We forget to allow for delays.',
 'A losing streak can make a win feel due.'
];
function drawMap(){
  const doors=sections.map(({id,index,lead,family,articles})=>`
   <a href="#${id}" class="door t${index}">
     <div class="print"><span class="cameo"><img data-motion="map${index}" class="${lead.id}" ${sceneSource('press-map'+index)} alt="${(document.documentElement.dataset.theme==='dark'?nightSubjects:mapSubjects)[index]}" draggable="false"></span></div>
     <div class="legend"><h2>${familyLabel(family)}</h2><span class="count">${articles.length} ideas</span>
     <span class="map-question">${questions[family]}</span>
     <p><strong>${lead.name}.</strong> <span class="full-line">${lead.line}</span><span class="brief-line">${shortLines[index]}</span></p></div>
   </a>`).join('');
  main.innerHTML=`<section class="compass" aria-label="Six families of thinking traps">
    <div class="sky" aria-hidden="true">
      <img class="pocket-chart" data-waiting fetchpriority="high" ${sceneSource('pocket-chart')} alt="">
      <div class="drift">${[0,0,1,1,2,2].map((n,i)=>`<img class="etching mist mist${i}" ${sceneSource('atelier/mist'+n)} alt="">`).join('')}</div>
      <div class="sea-stack"><img class="etching seascape" ${sceneSource('atelier/map-sunset')} alt=""></div>
    </div>
    <div class="hub">${frontispiece()}
      <h1><span>How we fool <i>ourselves</i></span><img class="etching calligraphy" data-waiting width="1110" height="555" ${sceneSource('atelier/map-title')} alt=""></h1>
      <a href="#posters" class="browse">${searchIcon} Explore the posters</a>
    </div>${doors}</section>`;
  // On a short, square chart the lettering and the coast need different
  // amounts of space. Reuse the decoded plate, including in the offline book.
  const chart=main.querySelector('.pocket-chart');
  chart.addEventListener('load',()=>{
    if(window.phoneMap.matches)chart.parentElement.style.setProperty('--chart-ink','url("'+chart.currentSrc+'")');
  });
}
// Interleave the six families so neighboring prints come from different chapters.
const wall=Array.from({length:Math.max(...sections.map(g=>g.articles.length))},(_,i)=>sections.map(g=>g.articles[i]).filter(Boolean)).flat();
// Place the die next to the balloon in the opening row.
[wall[3],wall[5]]=[wall[5],wall[3]];
// The lettering is part of each engraving. The HTML heading stays in the
// accessibility tree and stands in for the print on a slow connection.
function bookTitle(title){
  return `<div class="intro">
    <h1><span>${title}</span><img class="etching scene" fetchpriority="high" data-waiting ${sceneSource('frontispieces/'+mode)} alt=""></h1>
  </div>`;
}
function drawExamples(){
  main.innerHTML=`<section class="wall wrap">${bookTitle('Examples')}
    <div class="wall-tools">${familyRail(true)}${window.spotIt.button()}</div>
    <span class="sr wall-announcement" role="status"></span>
    <div class="deck"></div>${toTop()}${ornament('shore','coast')}</section>`;
  paintWall();
}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘`']/g,'').replace(/[-‐‑–—]/g,' ');
// Match word starts while typing. A search for “time” should not pull in
// every page that happens to say “sometimes”. Keep the offset for highlighting.
function wordStart(text,term,from=0){
  if(!term)return -1;
  for(let i=text.indexOf(term,from);i!==-1;i=text.indexOf(term,i+1)){
    if(!i||!/[\p{L}\p{N}]/u.test(text[i-1]))return i;
  }
  return -1;
}
const matchesWords=(s,terms)=>terms.every(t=>wordStart(s,t)!==-1);
function tile(e,showFamily=false){
 return `<a href="${pathFor(e)}" class="cut">
   <div>${img(e.plate,e.art,'thumbnail')}</div>
   ${showFamily?`<b>${familyLabel(e.family)}</b>`:''}
   <h3>${e.name}</h3><p>${e.line}</p>
  </a>`;
}
const directory=()=>`<div class="columns">${sections.map(g=>`<section class="col t${g.index}">
  <a class="cover" href="#${g.id}">${print(g,true)}<div><h2>${familyLabel(g.family)}</h2><span>${g.articles.length}</span></div></a>
  <p class="index-question">${g.prompt}</p>
  ${g.articles.map(e=>`<a class="topic" href="${pathFor(e)}">${escapeText(e.name)}${e.aliases.length?'<span class="index-names">'+e.aliases.map(escapeText).join(' · ')+'</span>':''}</a>`).join('')}
</section>`).join('')}</div>`;
// A matching study should take the reader straight to the relevant note.
// Keep each credit beside its own description so two unrelated references
// can't accidentally produce a match together.
const studyIndex=new Map(atlas.map(e=>{
  const s=window.studies[e.id];
  const lines=[...s.sources.map(([author,topic])=>author+' · '+topic),s.title,
    ...s.paragraphs.flatMap(p=>p.replace(/\[\d+\]/g,'').split(/(?<=[.!?])\s+/))];
  return [e,lines.map((line,i)=>({line,text:normalize(line),source:i<s.sources.length}))];
}));
function studyMatch(e,terms){
  return studyIndex.get(e).find(item=>matchesWords(item.text,terms));
}
// Use the same term hits in the gallery and in the suggestion menu. In
// particular, never claim an adjacent concept is another name for this one.
const searchEntries=atlas.map(e=>{
  const labels=[];
  const add=(kind,score,items,note)=>items.forEach(label=>{
    const text=searchQuery(label);
    if(!labels.some(v=>v.text===text))labels.push({label,text,kind,score,note});
  });
  add('title',10,[e.name]);
  add('Also called',9.9,e.aliases);
  if(e.previousName)add('Earlier title',9.8,[e.previousName]);
  for(const note of e.notes){
    add('Comparison',9.7,[note.title],note);
    add('Comparison',8.4,note.terms,note);
  }
  add('Related term',7.8,e.related);
  add('Related term',7.4,vocabulary[e.id].nearby||[]);
  add('topic',6.5,e.terms);
  return {
    e,labels,family:normalize(e.family),
    cases:e.cases.map(c=>searchQuery(c[0])),
    text:normalize([e.name,e.family,e.line,e.thought,e.question,e.idea,e.action,e.history,e.limit,...e.cases.flatMap(c=>c.slice(0,2))].join(' '))
  };
});
function searchQuery(value){
  return normalize(value).replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^the /,'');
}
// Only correct a single slip in a substantial word of a known name. Do
// not guess about surnames, numbers or words buried in the research notes.
function oneSlip(a,b){
  if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
function closeName(text,words){
  const parts=text.split(' ');
  if(parts.length!==words.length)return false;
  let slips=0;
  return words.every((w,i)=>w===parts[i]||(++slips===1&&oneSlip(w,parts[i])));
}
const searchHits=new Map();
function searchResults(query){
  const terms=query.split(' ');
  const reading=query.length>=5&&readingPaths.find(({lookups})=>
    lookups.some(title=>searchQuery(title).startsWith(query)));
  searchHits.clear();
  for(const {e,labels,family,cases,text} of searchEntries){
    let best;
    const offer=(score,match)=>{
      if(score&&(!best||score>best.score))best={e,score,match};
    };
    for(const label of labels){
      if(label.text===query)offer(label.score,label);
      else if(matchesWords(label.text,terms)){
        // An ordinary phrase should never outrank the name of an entry.
        const penalty=label.text.startsWith(query)?1:2;
        offer(label.score-penalty,label);
      }
    }
    if(cases.includes(query))offer(10);
    if(family===query)offer(9.95);
    if(reading&&reading.ideas.includes(e.id))offer(2);
    if(cases.some(title=>matchesWords(title,terms)))offer(6);
    if(matchesWords(text,terms))offer(family.startsWith(query)?3:1);
    if(!best&&query.length>=3){
      const match=studyMatch(e,terms);
      if(match)offer(match.source ? .9 : .5);
    }
    if(best)searchHits.set(e,best);
  }
  if(!searchHits.size&&query.length>=5){
    for(const {e,labels} of searchEntries){
      const candidate=labels.find(l=>l.score>9&&closeName(l.text,terms));
      if(candidate)searchHits.set(e,{e,score:candidate.score,match:{...candidate,kind:'Closest name'}});
    }
  }
  return [...searchHits.values()].sort((a,b)=>b.score-a.score).map(hit=>hit.e);
}
function searchNeighbors(query){
  const first=activeList[0],match=searchHits.get(first)?.match;
  if(!match||match.score<=9||(match.text!==query&&match.kind!=='Closest name'))return [];
  return window.connections[first.id].map(([id])=>lookup[id]).filter(e=>!searchHits.has(e));
}

function compareIdeas(entries){
  if(!entries.length)return '';
  return `<section class="further"><h2>See also</h2>
    ${entries.map(e=>`<a href="${pathFor(e)}">
      <span class="finder-picture">${img(e.plate,e.art,'thumbnail')}</span>
      <span><b>${escapeText(e.name)}</b>${escapeText(e.line)}</span>
    </a>`).join('')}
  </section>`;
}

// The same catalogue has two formats, an illustrated wall and a compact index.
let compact=false,chapterCompact=false,searchRequested=false;
function galleryRibbon(group){
  return `<div class="wall-tools">
    ${familyRail(false,group?.id)}
    <button type="button" class="index-toggle"></button>
    <button type="button" id="collection-print" title="Preview, save or print the entire collection on one sheet">
      <svg viewBox="0 0 30 34" fill="none" aria-hidden="true">
        <path d="M2 1H28V33H2Z" stroke="currentColor" stroke-width="2" />
        <path stroke="currentColor" stroke-width="2" d="M6 6H24M6 10H24M6 25H11M13 25H17M19 25H24M6 29H11M13 29H17M19 29H24"/>
        <path fill="#ffcc61" d="M6 13h5v8H6zM13 13h4v8h-4zM19 13h5v8h-5z"/>
      </svg><span class="wide-print-label">All in one poster</span><span class="phone-print-label">Full poster</span>
    </button>
  </div>`;
}
function galleryLayout(group,paint){
  const toggle=main.querySelector('.index-toggle');
  const update=()=>{
    const list=group?chapterCompact:compact;
    toggle.innerHTML=list?icon('gallery')+'Gallery':icon('index')+'Index';
    toggle.title=list?'Show illustrated posters':'Browse by name';
    paint(list);
  };
  toggle.onclick=()=>{
    if(group)chapterCompact=!chapterCompact;
    else compact=!compact;
    update();
  };
  main.querySelector('#collection-print').onclick=ev=>openCollectionPrint(ev.currentTarget);
  update();
}
function drawIndex(){
  main.innerHTML=`<section class="wall index wrap">
    <div class="voyage">
      ${bookTitle('Posters')}
      <div class="scrollwork">
        ${searchLeaf}${searchLeaf}
        <form class="search" role="search">
          ${searchIcon}<input type="search" placeholder="Search ideas or situations…" aria-label="Search ideas or situations">
          <button class="clear" type="button" aria-label="Clear search" hidden>${icon('close')}</button>
          <button class="submit" type="submit" aria-label="Open first result">${icon('next')}</button>
        </form>
      </div>
    </div>
    ${galleryRibbon()}
    <div id="shelf"></div>${toTop()}
    ${ornament('shore','coast')}
  </section>`;
  const field=main.querySelector('input'),clear=main.querySelector('.clear'),shelf=main.querySelector('#shelf');
  function filter(){
    const input=field.value.trim(),query=searchQuery(input);
    clear.hidden=!input;
    main.querySelector('.wall-topics [data-group=""]').setAttribute('aria-current',String(!query));
    field.form.querySelector('.submit').setAttribute('aria-label',input?'Open first result':'Browse the collection');
    if(!query){
      activeList=wall;
      shelf.innerHTML=compact?directory():posterDeck(activeList);
    }else{
      activeList=searchResults(query);
      const hit=searchHits.get(activeList[0])?.match;
      const exact=activeList.length===1&&hit;
      const status=exact?escapeText(hit.note?.title||activeList[0].name):
        `${activeList.length} ${activeList.length===1?'result':'results'} for “${escapeText(input)}”`;
      const reason=hit?.note?`<a class="match-reason note-hit" href="${pathFor(activeList[0])}/${hit.note.slug}">Read about ${escapeText(hit.note.title)} ${icon('next')}</a>`:
        hit&&!['title','topic'].includes(hit.kind)?
        '<p class="match-reason">'+escapeText(hit.kind)+' · <i>'+escapeText(hit.label)+'</i></p>':'';
      const empty='<div class="try-search">Try '+['money','crowd','planning'].map(word=>'<button type="button">'+word+'</button>').join(' ')+'</div>';
      const results=compact?`<div class="cuts text-only">${activeList.map(e=>tile(e,true)).join('')}</div>`:posterDeck(activeList);
      const more=compareIdeas(searchNeighbors(query));
      const heading=`<p class="results" role="status">${status}</p>`+reason;
      if(more&&activeList.length===1&&!compact){
        shelf.innerHTML=`<div class="single-match"><div>${heading}${results}</div>${more}</div>`;
      }else shelf.innerHTML=heading+(activeList.length?results:empty)+more;
    }
  }
  shelf.addEventListener('click',ev=>{
    if(!ev.target.matches('.try-search button'))return;
    field.value=ev.target.textContent;
    field.focus();
    field.dispatchEvent(new Event('input',{bubbles:true}));
  });
  field.form.onsubmit=ev=>{
    ev.preventDefault();
    if(!field.value.trim()){
      document.querySelector('#shelf').scrollIntoView({block:'start'});
      shelf.querySelector('a')?.focus({preventScroll:true});
    }else if(activeList.length){
      const note=searchHits.get(activeList[0])?.match?.note;
      location.hash=pathFor(activeList[0])+(note?'/'+note.slug:'');
    }
    else field.focus();
  };
  field.oninput=filter;
  field.onkeydown=ev=>{
    if(ev.key==='Escape'){ev.preventDefault();field.value='';filter()}
  };
  clear.onclick=()=>{field.value='';filter();field.focus()};
  galleryLayout(null,filter);
  window.mountFinder?.(field);
}
function drawSection(group){
 const {family,articles,prompt,index,id}=group;
 const previous=sections[(index+sections.length-1)%sections.length];
 const nextGroup=sections[(index+1)%sections.length];
 main.innerHTML=`<section class="wall chapter index wrap t${index}">
  ${bookTitle(family)}
  <p class="family-title">${familyIcon(family)}${prompt} <span>${articles.length} ideas</span></p>
  ${galleryRibbon(group)}
  <div id="shelf"></div>
  <nav class="chapter-turn" aria-label="Continue exploring">
    <a href="#${previous.id}" rel="prev">${icon('back')}${familyLabel(previous.family)}</a>
    <div>
      <a href="#posters">${icon('posters')}All posters</a>
      <a href="#life/page-1/${id}">${icon('life')}${family} examples</a>
    </div>
    <a href="#${nextGroup.id}" rel="next">${familyLabel(nextGroup.family)} ${icon('next')}</a>
  </nav>
  <img class="etching chapter-foot coast" loading="lazy" alt="" ${sceneSource('atelier/horizon-'+id)}>
 </section>`;
 const shelf=main.querySelector('#shelf');
 galleryLayout(group,list=>{
   shelf.innerHTML=list?`<div class="cuts register" style="--offset:${atlas.indexOf(articles[0])}">${articles.map(e=>tile(e)).join('')}</div>`:posterDeck(articles);
 });
}
function drawGallery(){
 document.body.dataset.mode=mode;
 const group=byGroup[mode];
 activeList=group?group.articles:wall;
 document.querySelectorAll('header nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+(group?'posters':mode)?'page':'false'));
 if(group)drawSection(group);
 else if(mode==='map')drawMap();
 else if(mode==='posters')drawIndex();
 else drawExamples();
}
const readingOrder=e=>activeList.includes(e)?activeList:byGroup[slug(e.family)].articles;
function study(e){
 return printSpread(e,readingOrder(e));
}
function turnBy(step){
 if(dialog.querySelector('.vignette-page')){
   dialog.querySelector('.next-scene').click();
   return;
 }
 const list=readingOrder(selected);
 if(list.length>1)pageTo(pathFor(list[(list.indexOf(selected)+step+list.length)%list.length]));
}
function openSheet(markup,isAbout=false) {
  dialog.className=isAbout?'about':'detail';
  if(isAbout)masthead.append(header);
  dialog.innerHTML=markup;
  if(!isAbout)dialog.prepend(header);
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
const backURL=()=>mode==='life'?wallURL():'#'+mode;
function render(immediate=false){
  if(!immediate&&window.turnReader?.(()=>render(true)))return;
  // Preserve older shared stories, case links and saved positions on a wall.
  let [route,id,filter]=location.hash.slice(1).split('/');
  if(route==='all'){
    route='posters';
    history.replaceState(history.state,'',location.hash.replace(/^#all/,'#posters'));
  }
  if(route==='posters'&&Object.hasOwn(byGroup,filter)){
    route=filter;
    history.replaceState(history.state,'','#'+route+(id&&!/^page-1$/.test(id)?'/'+id:''));
  }
  const newMode=modes.includes(route)||Object.hasOwn(byGroup,route)?route:'map';
  const last=selected;
  selected=Object.hasOwn(lookup,id)?lookup[id]:null;
  const finishTurn=window.beginTurn?.(last,selected);
  clearTimeout(rollTimeout);
  rolls=[];
  if(mode!==newMode){
    mode=newMode;
    lastFocus=null;
    drawGallery();
    window.scrollTo(0,0);
  }
  else if(mode==='life'&&activeList!==wallEntries()){
    paintWall();
    window.scrollTo(0,0);
  }
  const scene=selected && location.hash.match(/\/case-([12])$/);
  const example=scene?Number(scene[1])-1:-1;
  const note=selected?.notes.find(n=>location.hash.endsWith('/'+n.slug));
  const title=scene?selected.cases[example][0]:note?.title||selected?.name;
  document.title=title?title+' — Second Look':(mode==='map'?'Second Look — How we fool ourselves':label()+' — Second Look');
  window.syncShare(note?{id:selected.id,name:note.title,line:note.line,noteSlug:note.slug}:selected,example);
  window.syncPocket(!!selected);
  if(selected){
   if(!dialog.open)lastFocus=document.activeElement;
   openSheet(note?printNote(selected,note):scene?printExample(selected,example):study(selected));
   if(!scene&&!note)window.experiments?.mount(dialog,selected.id);
   // Back from an illustrated recommendation returns to that link, including
   // the open research notes and the scene the reader was comparing.
   const bookmark=history.state?.reader;
   if(!scene&&!note&&bookmark?.id===selected.id){
     dialog.querySelector('details').open=bookmark.notes;
     if(bookmark.second)dialog.querySelector('.turn-scene').click();
     const link=dialog.querySelectorAll(bookmark.case?'.casebook .case':'.link-idea')[bookmark.index];
     link?.focus({preventScroll:true});
     if(bookmark.width===innerWidth)dialog.scrollTop=bookmark.scroll;
     else link?.scrollIntoView({block:'center'});
   }else if(!scene&&location.hash.endsWith('/research')){
     const details=dialog.querySelector('.folio-notes details');
     const summary=details.querySelector('summary');
     details.open=true;
     const heading=details.querySelector('#study-title');
     heading.tabIndex=-1;
     heading.focus({preventScroll:true});
     const reveal=()=>summary.scrollIntoView({block:'start',behavior:'instant'});
     reveal();
     // On a cold load, font swaps can move the heading and the browser's
     // scroll anchor by different amounts. Let any reader input take priority.
     const waiting=new AbortController();
     for(const event of ['wheel','pointerdown','keydown','touchstart']){
       dialog.addEventListener(event,()=>waiting.abort(),{signal:waiting.signal,passive:true});
     }
     document.fonts.ready.then(()=>{
       if(!waiting.signal.aborted&&details.isConnected&&details.open&&document.activeElement===heading)reveal();
       waiting.abort();
     });
     details.addEventListener('toggle',()=>{
       if(!details.open&&details.isConnected&&location.hash.endsWith('/research'))
         history.replaceState(history.state,'',location.hash.replace(/\/research$/,''));
     });
   }
  }else{
    if(header.parentElement!==masthead)masthead.append(header);
    dialog.close();
    if(searchRequested&&mode==='posters')findIdeas();
    else if(last&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    else if(!last&&mode!=='map')restoreWall(id);
    searchRequested=false;
  }
  finishTurn?.();
}
// Treat a reading session as one step in browser history, including swipes.
function pageTo(hash){
  history.replaceState(null,'',hash);
  render();
}
function dismiss(){
 if(history.state?.fromStory&&dialog.querySelector('.vignette-page'))return history.back();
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
  const pool=(mode==='map'||(mode==='posters'&&activeList.length<2)?atlas:activeList).filter(e=>e!==selected);
  location.hash=pathFor(pool[Math.floor(Math.random()*pool.length)]);
});
document.getElementById('about').addEventListener('click',()=>{
 const markup=`
  <div class="bar"><button data-dismiss aria-label="Close about">${icon('close')}</button></div>
  <img class="reader" alt="A cat in red spectacles studies an open book." src="${etching('reader')}">
  <h1 id="dialog-title">Second Look</h1>
  <p class="byline">Designed and curated by <strong>Neo Mohsenvand</strong></p>
  <div class="author-links">
    <a href="https://neovand.github.io/" target="_blank" rel="noopener">See more on my homepage</a>
    <a href="https://github.com/NeoVand" target="_blank" rel="noopener">GitHub</a>
    <a href="https://linkedin.com/in/mohsenvand" target="_blank" rel="noopener">LinkedIn</a>
  </div>
  <p>Why does a long line make ice cream taste better before you’ve tried it? Second Look explores ${atlas.length} ways our judgment can go astray.</p>
  <p>Each idea has a short history and two illustrated stories. The stories are fictional. Open Research notes to see the evidence, including studies that disagree, or <a class="study-index" href="https://neovand.github.io/thinking-clearly/Second-Look-sources.csv" download>download the source index (CSV)</a>.</p>
  <p>Search by name, situation or author. Swipe or use the arrow keys to turn pages. Press / to search and Escape to close a story.</p>
  <a href="#posters" data-dismiss class="browse">Browse the collection</a>`;
 if(!dialog.open)return openSheet(markup,true);
 // Keep the reader's place, including any experiment in progress.
 const guide=document.createElement('dialog');
 guide.className='about';
 guide.setAttribute('aria-label','About Second Look');
 guide.innerHTML=markup.replace('id="dialog-title"','');
 document.body.appendChild(guide);
 guide.addEventListener('click',e=>{
   if(e.target.closest('[data-dismiss]'))guide.close();
   else if(e.target===guide){
     const r=guide.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)guide.close();
   }
 });
 const leave=()=>guide.close();
 guide.addEventListener('close',()=>{
   window.removeEventListener('hashchange',leave);
   guide.remove();
 },{once:true});
 window.addEventListener('hashchange',leave,{once:true});
 guide.showModal();
});
window.addEventListener('keydown',ev=>{
 if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches('input,select')||ev.target.closest('dialog.about,dialog.object-view'))return;
 if(ev.key==='/'&&(!dialog.open||selected)){
   ev.preventDefault();
   findIdeas();
 }else if(!dialog.open&&/^[1-3]$/.test(ev.key))location.hash=modes[+ev.key-1];
 else if(selected&&['ArrowRight','ArrowLeft'].includes(ev.key)){
   turnBy(ev.key==='ArrowRight'?1:-1);
 }
});
dialog.addEventListener('cancel',ev=>{ev.preventDefault();dismiss()});
dialog.addEventListener('click',ev=>{
  if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  const sceneLink=ev.target.closest('.next-scene,.scene-idea');
  if(sceneLink){
    ev.preventDefault();
    if(sceneLink.matches('.next-scene')){
      history.replaceState(history.state,'',sceneLink.hash);
      render();
    }else if(history.state?.fromStory)history.back();
    else pageTo(sceneLink.hash);
    return;
  }
  const link=ev.target.closest('.link-idea,.casebook .case');
  if(link&&selected){
    ev.preventDefault();
    const scene=link.matches('.case');
    const reader={id:selected.id,width:innerWidth,scroll:dialog.scrollTop,
      case:scene,index:[...dialog.querySelectorAll(scene?'.casebook .case':'.link-idea')].indexOf(link),
      notes:dialog.querySelector('details').open,
      second:!!dialog.querySelector('.other-scene')};
    history.replaceState({reader},'',location.href);
    history.pushState(scene?{fromStory:true}:null,'',link.hash);
    render();
    return;
  }
  const turn=ev.target.closest('.read-on a:last-child');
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
let startTouch;
window.addEventListener('touchstart',ev=>{
 const touch=ev.touches[0];
 startTouch=ev.touches.length===1&&!ev.target.closest('input,select,button,summary,dialog.about,dialog.object-view,.share-options,.finder')&&touch.clientX>24&&touch.clientX<innerWidth-24?touch:null;
},{passive:true});
window.addEventListener('touchend',ev=>{
 if(!startTouch)return;
 const point=ev.changedTouches[0],dx=point.clientX-startTouch.clientX,dy=point.clientY-startTouch.clientY;
 startTouch=null;
 if(Math.abs(dx)<Math.max(62,2*Math.abs(dy)))return;
 if(selected)turnBy(dx<0?1:-1);
},{passive:true});
window.addEventListener('hashchange',()=>window.changeView(render));
render();
