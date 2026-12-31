// Keep the two impressions exactly in register. The browser retains the
// previous pixels (including the scroll position and the actual GIF frame)
// until the new article, dialog controls and focus are all in place.
;(() => {
  const root=document.documentElement;
  const sheet=document.querySelector('dialog');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const pocket=matchMedia('screen and (max-width:680px)');
  const print=matchMedia('print');
  let current,hot,timer,drying;

  function motion(){
    return !quiet.matches&&!print.matches&&!document.hidden&&root.dataset.motion==='on';
  }
  function registerInk(){
    const focus=document.activeElement?.closest('.case,.link-idea');
    const image=focus?.querySelector('.case-print,.story-third')||sheet.querySelector('.hero-plate');
    if(!image)return;
    const box=image.getBoundingClientRect();
    if(!box.width||box.bottom<0||box.top>=innerHeight)return;
    root.style.setProperty('--reader-art',box.x+'px '+box.y+'px / '+box.width+'px '+box.height+'px');
  }
  function draw(job){
    if(job!==current||!job.pending)return;
    job.pending=false;
    job.render();
    if(sheet.open)registerInk();
  }
  function clear(job){
    if(current!==job)return;
    current=null;
    delete root.dataset.readerTurn;
    root.style.removeProperty('--reader-head');
    root.style.removeProperty('--reader-art');
  }
  function stop(){
    drying?.cancel();
    if(current){
      const job=current;
      job.transition.skipTransition();
      clear(job);
    }
  }
  function settle(){
    if(current)draw(current);
    stop();
  }
  for(const mq of [quiet,print])mq.addEventListener('change',settle);
  new MutationObserver(records=>{
    if(!motion()||records.some(r=>r.attributeName==='data-theme'))settle();
  }).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']});
  document.addEventListener('visibilitychange',settle);
  window.addEventListener('resize',settle);
  // A second arrow key can arrive before the first capture. Resolve the
  // first navigation now so that the second key reads the right page number.
  window.addEventListener('keydown',event=>{
    if(current?.pending&&['ArrowLeft','ArrowRight','Escape'].includes(event.key))draw(current);
  },true);

  function warm(entry,priority){
    if(!entry||entry.id==='gambler'||window.resolvePlate)return;
    if(pocket.matches && !quiet.matches)return;
    const file=entry.id==='inattentional-blindness'?'ornaments/whale':'folio/'+entry.plate;
    const source=asset('art/'+file+'.webp');
    if(hot?.getAttribute('src')!==source){
      hot=new Image();
      hot.fetchPriority=priority;
      hot.src=source;
    }else hot.fetchPriority=priority;
  }
  function intent(event){
    const link=event.target.closest?.('.cut,.broadside,a.vignette,.spot-result a,.link-idea,.read-on a:last-child,.door,.wall-topics a,.cover,.chapter-link,.chapter-turn>a');
    if(!link||event.relatedTarget instanceof Node&&link.contains(event.relatedTarget))return;
    clearTimeout(timer);
    if(event.type==='pointerout'||event.type==='focusout'||event.pointerType==='touch')return;
    const network=navigator.connection;
    if(network?.saveData||/2g/.test(network?.effectiveType)||!navigator.onLine||window.resolvePlate)return;
    timer=setTimeout(()=>{
      if(!link.isConnected||document.hidden)return;
      const hash=link.hash.slice(1);
      if(Object.hasOwn(byGroup,hash)){
        if(hash!==mode)window.warmChapter(hash);
      }else warm(lookup[hash.split('/')[1]],'low');
    },145);
  }
  for(const event of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(event,intent);

  window.turnReader=render=>{
    clearTimeout(timer);
    stop();
    const id=location.hash.split('/')[1];
    const next=Object.hasOwn(lookup,id)?lookup[id]:null;
    // Direct visits and browsers without native snapshots open immediately.
    if(!mode||next===selected||!motion()||!document.startViewTransition||
       root.classList.contains('eclipse'))return false;
    warm(next,'high');
    root.dataset.readerTurn=next?(selected?'page':'open'):'close';
    const stable=header.getBoundingClientRect().top===0&&
      (next?!history.state?.reader&&!location.hash.includes('/case-'):scrollY===0);
    if(stable){
      root.style.setProperty('--reader-head',Math.ceil(header.getBoundingClientRect().bottom)+'px');
    }
    if(!next)registerInk();
    const job=current={render,pending:true};
    const t=job.transition=document.startViewTransition(()=>draw(job));
    t.ready.catch(()=>{}); // A rapid turn can intentionally skip this snapshot.
    t.finished.then(()=>clear(job),()=>clear(job));
    return true;
  };

  // Use the existing square study while the portrait decodes. The preview
  // lives in the portrait’s final space and cannot change the page geometry.
  let waiting;
  function develop(plate,entry){
    if(!plate)return;
    const small=sheet.querySelector('.margin-print img');
    const fallback=()=>{
      if(!small.isConnected)return;
      plate.closest('.frontispiece').classList.add('no-study');
      small.parentElement.innerHTML=window.familyIcon(entry.family);
    };
    if(small.complete&&!small.naturalWidth)fallback();
    else small.addEventListener('error',fallback,{once:true});
    // Only request the full portrait if it will be seen. A rotation,
    // motion preference change or unavailable film still can reveal it.
    if(!plate.getClientRects().length){
      waiting=new ResizeObserver(([box],observer)=>{
        if(!box.contentRect.width||!plate.isConnected)return;
        observer.disconnect();
        developPortrait(plate,entry,small);
      });
      waiting.observe(plate);
      return;
    }
    developPortrait(plate,entry,small);
  }
  function developPortrait(plate,entry,small){
    const source=plate.style.backgroundImage.replace(/^url\(["']?|["']?\)$/g,'');
    const image=hot?.getAttribute('src')===source?hot:new Image();
    hot=null;
    image.fetchPriority='high';
    if(!image.src)image.src=source;
    if(image.complete&&image.naturalWidth)return;
    const begin=performance.now();
    const proof=document.createElement('span');
    proof.className='ink-proof';
    proof.setAttribute('aria-hidden','true');
    proof.innerHTML=window.familyIcon(entry.family);
    plate.append(proof);
    const stamp=()=>{
      if(!proof.isConnected||!small.naturalWidth)return;
      proof.style.backgroundImage='url("'+small.src+'")';
      proof.classList.add('has-study');
      if(proof.classList.contains('only-study'))plate.setAttribute('aria-label',small.alt);
    };
    if(small.complete)stamp();
    else small.addEventListener('load',stamp,{once:true});
    const done=()=>{
      if(!sheet.open||!plate.isConnected){proof.remove();return}
      if(!image.complete||!image.naturalWidth){
        // Even offline the smaller, independently loaded drawing can stand in.
        plate.setAttribute('aria-label',small.naturalWidth?small.alt:'Illustration unavailable');
        proof.classList.add('only-study');
        return;
      }
      if(!motion()||performance.now()-begin<100){proof.remove();return}
      // The large drawing is complete beneath the study. No empty frame
      // or geometry change, including when it arrives late on a shared link.
      proof.style.opacity='0';
      drying=proof.animate([{opacity:1},{opacity:0}],{
        duration:174,easing:'cubic-bezier(.4,0,.26,1)'
      });
      drying.onfinish=drying.oncancel=()=>proof.remove();
    };
    image.decode().then(done,done);
  }

  window.beginTurn=(last,next)=>{
    // A direct visit draws the article before motion.js starts. Choose the
    // visible print before layout can request the hidden portrait.
    root.dataset.motion ??= quiet.matches?'off':'on';
    waiting?.disconnect();
    waiting=null;
    if(next)return ()=>develop(sheet.querySelector('.full-plate'),next);
  };
})();
