// Keep the two impressions exactly in register. The browser retains the
// previous pixels (including the scroll position and the actual GIF frame)
// until the new article, dialog controls and focus are all in place.
;(() => {
  const root=document.documentElement;
  const sheet=document.querySelector('dialog');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const pocket=matchMedia('screen and (max-width:680px)');
  const print=matchMedia('print');
  // WebKit sometimes paints a live root over the incoming named layers
  // (especially in modal dialogs). Leave the destination in the page there
  // and move just the outgoing impression to meet it.
  const single=CSS.supports('-webkit-nbsp-mode:space');
  let current,hot,timer,drying;

  function motion(){
    return !quiet.matches&&!print.matches&&!document.hidden&&root.dataset.motion==='on';
  }
  // Capture the illustration the reader actually pressed, including the
  // current film frame. Keyboard activation and touch don't always focus it.
  let pressed, shownPart;
  document.addEventListener('click',event=>{
    pressed=event.target.closest?.('a[href^="#"]');
  },true);
  function visible(el){
    if(!el?.isConnected)return false;
    const r=el.getBoundingClientRect();
    return r.width>0 && r.height>0 && r.bottom>0 && r.top<innerHeight &&
      r.right>0 && r.left<innerWidth && getComputedStyle(el).visibility!=='hidden';
  }
  function studyIn(link){
    if(!link || !visible(link))return;
    if(link.matches('.broadside,.cut')){
      // Keep a playing image and its still together. CSS names only the
      // last layer even if a frame starts or stops during capture.
      const media=link.querySelector('.impression,div');
      return visible(media?.querySelector('img'))?media:null;
    }
    return link.querySelector('.example-print,.case-print,.story-third,.link-print');
  }
  function picture(){
    const page=sheet.querySelector('.vignette-page');
    if(page)return page.querySelector('.case-print');
    const full=sheet.querySelector('.full-plate');
    return visible(full)?full:sheet.querySelector('.margin-print,.die-game .main-art');
  }
  function returningTo(entry){
    // Next and previous can change which print is now under the reader.
    // Never transport the portrait to a neighbouring or offscreen card.
    if(!entry)return;
    for(const a of document.querySelectorAll('main :is(.broadside,.cut,.vignette)[href]')){
      if(readRoute(a.hash).entry===entry)return studyIn(a);
    }
  }
  function imprint(job,el){
    if(!visible(el))return;
    job.art=el;
    el.dataset.carry=el.matches('.impression,.cut>div')?'film':'print';
    if(single){
      const frame=el.dataset.carry==='film'?el.querySelector('img:last-of-type'):el;
      job.box=frame.getBoundingClientRect();
    }
    root.setAttribute('data-transfer','');
  }
  function unpin(job){
    job.art?.removeAttribute('data-carry');
    job.art=null;
  }
  function draw(job){
    if(job!==current||!job.pending)return;
    job.pending=false;
    unpin(job);
    job.render();
    if(job.transfer){
      const to=!sheet.open?returningTo(job.last):job.restore?studyIn(document.activeElement):picture();
      if(!single)imprint(job,to);
      else if(job.box && visible(to)){
        const a=job.box;
        const b=(to.matches('.impression,.cut>div')?to.querySelector('img'):to).getBoundingClientRect();
        const x=b.x-a.x+(b.width-a.width)/2,y=b.y-a.y+(b.height-a.height)/2;
        const scale=Math.min(b.width/a.width,b.height/a.height);
        root.style.setProperty('--destination',`translate(${x}px,${y}px) scale(${scale})`);
      }
    }
  }
  function clear(job){
    if(current!==job)return;
    unpin(job);
    current=null;
    if(single)root.style.removeProperty('--destination');
    for(const attr of ['reader-turn','stationary-head','transfer','reverse'])root.removeAttribute('data-'+attr);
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
      }else warm(readRoute(link.hash).entry,'low');
    },145);
  }
  for(const event of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(event,intent);

  window.turnReader=render=>{
    clearTimeout(timer);
    stop();
    const {entry:next,part}=readRoute(), last=selected;
    const link=pressed?.hash===location.hash?pressed:null;
    pressed=null;
    if(!mode || (!next&&!last) || (next===last && shownPart===part) ||
       !motion() || root.classList.contains('eclipse'))return false;
    warm(next,'high');
    if(!document.startViewTransition){
      render();
      // In engines without snapshots, develop the destination in place.
      const target=sheet.open?sheet:document.querySelector('main');
      target.animate?.([{opacity:.58},{opacity:1}],{duration:240,easing:'ease-out'});
      return true;
    }
    const restore=next&&history.state?.reader?.id===next.id;
    const action=next?(last?'page':'open'):'close';
    const stable=header.getBoundingClientRect().top===0 && (next ?
      !restore && part!=='research' : scrollY===0 || readRoute().view!==mode);
    const list=last&&readingOrder(last);
    const previous=list && list[(list.indexOf(last)+list.length-1)%list.length];
    const back=!next || restore || (last===next && !!shownPart && (!part || part==='case-1'))
      || (next===previous && !link);
    const from=studyIn(link);
    const job=current={render,pending:true,restore,last,
      transfer:!!from || !!restore || (!next && !!returningTo(last)) ||
        (action==='page' && visible(picture()) && part!=='research')};
    root.dataset.readerTurn=action;
    root.toggleAttribute('data-stationary-head',stable);
    root.toggleAttribute('data-reverse',back);
    if(job.transfer)imprint(job,from || picture());
    const t=job.transition=document.startViewTransition(()=>draw(job));
    t.ready.catch(()=>{}); // Superseded by a faster second gesture.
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
    shownPart=readRoute().part;
    // A direct visit draws the article before motion.js starts. Choose the
    // visible print before layout can request the hidden portrait.
    root.dataset.motion ??= quiet.matches?'off':'on';
    waiting?.disconnect();
    waiting=null;
    if(next)return ()=>develop(sheet.querySelector('.full-plate'),next);
  };
})();
