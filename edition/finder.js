// Keep the search field in control while its illustrated list is open.
// Type to filter the gallery, use the arrows to pick a particular page.
;(() => {

  // Keep offsets into the original type, including apostrophes, hyphens and accents.
  function highlight(text,terms) {
    if(!terms.length)return escapeText(text);
    const original=[];
    let folded='';
    for(const letter of text){
      const part=normalize(letter);
      if(part)original.push(letter);
      else if(original.length)original[original.length-1]+=letter;
      folded+=part;
    }
    const lit=new Set();
    for(const t of terms){
      let i=wordStart(folded,t);
      while(i!==-1){
        for(let j=i;j<i+t.length;j++)lit.add(j);
        i=wordStart(folded,t,i+t.length);
      }
    }
    return original.map((letter,i)=>
      (lit.has(i)&&!lit.has(i-1)?'<mark>':'')+escapeText(letter)+
      (lit.has(i)&&!lit.has(i+1)?'</mark>':'')).join('');
  }

  function rank(text,terms) {
    const s=normalize(text);
    if(!matchesWords(s,terms))return 0;
    const query=terms.join(' ');
    if(s===query)return 10;
    if(s.startsWith(query))return 9;
    if(s.includes(' '+query))return 8;
    return terms.every(t=>s.startsWith(t)||s.includes(' '+t))?7:1;
  }

  // Prefer the whole sentence that earned this suggestion. A late match
  // needs enough context to read naturally on the narrowest screen.
  function excerpt(text,terms) {
    const sentences=text.split(/(?<=[.!?])\s+/);
    const hit=sentences.find(s=>matchesWords(normalize(s),terms))||
      sentences.find(s=>terms.some(t=>wordStart(normalize(s),t)>=0))||text;
    const words=hit.split(/\s+/);
    const found=words.findIndex(w=>terms.some(t=>wordStart(normalize(w),t)>=0));
    let line=found<3||words.slice(0,found).join(' ').length<=22?hit:'… '+words.slice(found-2).join(' ');
    if(line.length>64)line=line.slice(0,line.lastIndexOf(' ',64)).replace(/[.,?!]+$/,'')+'…';
    return line;
  }

  function grouped(query,terms) {
    const families=[],ideas=[],scenes=[],research=[],neighbors=[];
    if(!query){
      for(const id of ['confirmation','sunk-cost','gambler']){
        const e=lookup[id];
        ideas.push({title:e.name,sub:e.line,href:pathFor(e),plate:e.plate});
      }
      for(const id of ['anchoring','inattentional-blindness']){
        const e=lookup[id];
        scenes.push({title:e.cases[0][0],sub:e.name,href:pathFor(e)+'/case-1',plate:e.spots[0]});
      }
    }else{
      for(const g of sections){
        const score=rank(g.family,terms);
        if(score)families.push({score,title:g.family,sub:g.prompt,href:'#'+g.id,
          symbol:window.familyIcon(g.family),count:g.articles.length+' ideas'});
      }
      for(const e of activeList){
        const title=rank(e.name,terms);
        const hit=searchHits.get(e);
        const match=hit?.match;
        const detail=[e.line,e.thought,e.question,e.idea,e.history,e.action].find(s=>matchesWords(normalize(s),terms));
        let scenario=false;
        e.cases.forEach(([name,text],i)=>{
          if(!matchesWords(normalize(name+' '+text),terms))return;
          const heading=rank(name,terms);
          const score=heading||(rank(text,terms)>=8?4:2);
          const sub=heading?e.name:excerpt(text,terms);
          scenes.push({score,title:name,sub,href:pathFor(e)+'/case-'+(i+1),
            plate:e.spots[i],context:e.name});
          scenario=true;
        });
        const category=normalize(e.family)===query;
        const note=query.length>=3&&studyMatch(e,terms);
        if(note&&(note.source||!(title||match||category||scenario||detail))){
          research.push({score:note.source?4:1,title:e.name,sub:excerpt(note.line,terms),
            plate:e.plate,href:pathFor(e)+'/research',context:e.family});
        }
        if(match||title||category||detail||(!scenario&&!note)){
          const score=match?hit.score:title||(category?6:detail===e.line?5:detail?3:1);
          const sub=match&&!['topic','title'].includes(match.kind)?match.kind+' · '+match.label:
            title||category||!detail?e.line:excerpt(detail,terms);
          if(match?.note){
            const {note}=match;
            ideas.push({score,title:note.title,sub:note.line,plate:e.plate,href:pathFor(e)+'/'+note.slug,context:e.name});
          }else ideas.push({score,title:e.name,sub,plate:e.plate,href:pathFor(e),context:e.family});
        }
      }
      for(const e of searchNeighbors(query)){
        neighbors.push({title:e.name,sub:e.line,href:pathFor(e),plate:e.plate,context:e.family});
      }
    }
    const order=(a,b)=>(b.score||0)-(a.score||0);
    const groups=[
      {name:'Families',items:families},
      {name:query?'Ideas':'Try an idea',items:ideas},
      {name:'In real life',items:scenes},
      {name:'Research notes',items:research},
      {name:'See also',items:neighbors}
    ].filter(g=>g.items.length);
    for(const g of groups)g.items.sort(order);
    groups.sort((a,b)=>order(a.items[0],b.items[0]));
    // Reserve room for at least one result of each kind.
    let remaining=groups.length>=3?Math.max(groups.length,4):5;
    for(const [i,g] of groups.entries()){
      g.items=g.items.slice(0,Math.min(groups.length===1?5:3,remaining-(groups.length-1-i)));
      remaining-=g.items.length;
    }
    return groups;
  }

  window.mountFinder = field => {
    const form=field.form, index=field.closest('.index');
    const box=document.createElement('div');
    box.className='finder';
    box.id='finder-options';
    box.hidden=true;
    box.setAttribute('role','listbox');
    box.setAttribute('aria-label','Search suggestions');
    index.querySelector('.voyage').after(box);
    field.autocomplete='off';
    field.setAttribute('role','combobox');
    field.setAttribute('aria-controls',box.id);
    field.setAttribute('aria-autocomplete','list');
    field.setAttribute('aria-haspopup','listbox');
    field.setAttribute('aria-expanded','false');
    field.setAttribute('enterkeyhint','search');
    const viewport=window.visualViewport;
    let items=[],chosen=-1,listeners=null;
    function close(){
      listeners?.abort();
      listeners=null;
      box.hidden=true;
      field.setAttribute('aria-expanded','false');
      field.removeAttribute('aria-activedescendant');
      chosen=-1;
    }

    function place(reveal=false){
      if(!field.isConnected||dialog.open){close();return}
      const top=viewport?.offsetTop||0;
      // Stop at whichever is higher, the keyboard or the fixed phone tabs.
      const dock=document.querySelector('#masthead header>nav');
      const edge=dock && getComputedStyle(dock).position==='fixed'?dock.getBoundingClientRect().top:Infinity;
      const bottom=Math.min(top+(viewport?.height||innerHeight),edge);
      let b=form.getBoundingClientRect();
      if(reveal&&(bottom-b.bottom<225||b.top<top+8)&&Math.abs(b.top-top-15)>1){
        window.scrollBy({top:b.top-top-15,behavior:'instant'});
        b=form.getBoundingClientRect();
      }
      if(b.bottom<top||b.top>bottom){close();return}
      const gap=Math.max(12,b.height*.23);
      const room=bottom-b.bottom-gap-10;
      const above=room<165&&b.top-top>room;
      const anchor=index.getBoundingClientRect().top;
      box.style.top=(above?b.top-gap:b.bottom+gap)-anchor+'px';
      box.style.maxHeight=Math.max(0,above?b.top-top-gap-10:room)+'px';
      box.classList.toggle('finder-above',above);
    }

    function open(){
      if(!field.isConnected||dialog.open)return;
      const query=searchQuery(field.value);
      const terms=query?[...new Set(query.split(/\s+/))]:[];
      const groups=grouped(query,terms);
      if(!groups.length){close();return}
      let n=0;
      function option(o) {
        // Use a still in the list so the gallery keeps its animation budget.
        const print=o.symbol||img(o.plate).replace('data-motion=', 'data-study=');
        const extra=o.count||o.context;
        return `<a id="choice-${n++}" role="option" aria-selected="false" tabindex="-1" href="${o.href}">
          <span class="finder-picture">${print}</span>
          <span class="finder-copy"><strong>${highlight(o.title,terms)}</strong>
            <span>${highlight(o.sub,terms)}</span></span>
          ${extra&&extra!==o.sub?`<span class="finder-context">${escapeText(extra)}</span>`:''}
          ${icon('next')}</a>`;
      }
      const label=query?'View '+activeList.length+' matching '+(activeList.length===1?'idea':'ideas'):'Explore all '+atlas.length+' ideas';
      box.innerHTML=groups.map(g=>`<div role="group" aria-label="${g.name}">
        <div class="finder-label" aria-hidden="true">${g.name}</div>${g.items.map(option).join('')}</div>`).join('')+
        `<div class="finder-all" id="choice-${n}" tabindex="-1" role="option" aria-selected="false">${icon('gallery')}${label} ${icon('next')}</div>`;
      chosen=-1;
      field.removeAttribute('aria-activedescendant');
      items=[...box.querySelectorAll('[role=option]')];
      box.hidden=false;
      box.scrollTop=0;
      field.setAttribute('aria-expanded','true');
      place(true);
      if(listeners||box.hidden)return;
      listeners=new AbortController();
      const settings={signal:listeners.signal,passive:true};
      const outside=event=>{
        if(!form.contains(event.target)&&!box.contains(event.target))close();
      };
      document.addEventListener('pointerdown',outside,settings);
      document.addEventListener('focusin',outside,settings);
      // WebKit may deliver the hash change for the search shortcut after the
      // new input receives focus. Only dismiss when leaving the gallery.
      window.addEventListener('hashchange',()=>{
        if(!field.isConnected||location.hash!=='#posters')close();
      },settings);
      window.addEventListener('scroll',()=>place(),settings);
      window.addEventListener('resize',()=>place(true),settings);
      viewport?.addEventListener('resize',()=>place(true),settings);
      viewport?.addEventListener('scroll',()=>place(),settings);
    }

    function choose(next){
      if(chosen!==-1)items[chosen].setAttribute('aria-selected','false');
      chosen=(next+items.length)%items.length;
      const el=items[chosen];
      el.setAttribute('aria-selected','true');
      field.setAttribute('aria-activedescendant',el.id);
      const b=box.getBoundingClientRect(),r=el.getBoundingClientRect();
      if(chosen===0)box.scrollTop=0;
      else if(r.bottom>b.bottom)box.scrollTop+=r.bottom-b.bottom+4;
      else if(r.top<b.top)box.scrollTop-=b.top-r.top+4;
    }

    field.addEventListener('input',()=>{if(field.value.trim())open();else close()});
    field.addEventListener('focus',event=>{
      if(!field.value||event.relatedTarget?.id==='find')open();
    });
    field.addEventListener('click',()=>{if(box.hidden)open()});
    field.addEventListener('keydown',event=>{
      if(event.isComposing||event.metaKey||event.ctrlKey||event.altKey)return;
      if(event.key==='Escape'&&!box.hidden){
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
      }else if(event.key==='Tab'){
        close();
      }else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
        event.preventDefault();
        if(box.hidden)open();
        if(box.hidden)return;
        const forward=event.key==='ArrowDown';
        choose(chosen<0?(forward?0:-1):chosen+(forward?1:-1));
      }
    },true);
    form.addEventListener('submit',event=>{
      if(box.hidden||(!field.value.trim()&&chosen<0)){close();return}
      event.preventDefault();
      event.stopImmediatePropagation();
      items[Math.max(chosen,0)].click();
    },true);
    form.querySelector('.clear').addEventListener('click',close);
    // Keep keyboard focus in the input. A touch drag must still scroll the list.
    box.addEventListener('mousedown',event=>event.preventDefault());
    box.addEventListener('click',event=>{
      const hit=event.target.closest('[role=option]');
      if(!hit)return;
      if(event.ctrlKey||event.metaKey||event.shiftKey)return;
      close();
      if(hit.classList.contains('finder-all')){
        const shelf=index.querySelector('#shelf');
        shelf.querySelector('a')?.focus({preventScroll:true});
        shelf.scrollIntoView({block:'start'});
      }
    });
  };
})();
