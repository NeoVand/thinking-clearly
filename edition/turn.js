// Commit an entire page together, including its own illustration and matte.
// Neither the thumbnail nor the outgoing portrait belongs to the next page.
;(() => {
  const root=document.documentElement;
  const sheet=document.querySelector('dialog');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const pocket=matchMedia('screen and (max-width:680px)');
  const print=matchMedia('print');
  let current,hot,timer,drying,shownPart;

  function motion(){
    return !quiet.matches&&!print.matches&&!document.hidden&&root.dataset.motion==='on';
  }
  function settle(){
    drying?.cancel();
    if(!current)return;
    current.cancel();
    current=null;
    delete root.dataset.readerTurn;
  }
  for(const mq of [quiet,print])mq.addEventListener('change',settle);
  new MutationObserver(records=>{
    if(!motion()||records.some(r=>r.attributeName==='data-theme'))settle();
  }).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']});
  document.addEventListener('visibilitychange',settle);
  window.addEventListener('resize',settle);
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
      }else{
        const {entry,part}=readRoute(link.hash);
        if(!part)warm(entry,'low');
      }
    },145);
  }
  for(const event of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(event,intent);

  window.turnReader=render=>{
    clearTimeout(timer);
    settle();
    const {entry:next,part}=readRoute(), last=selected;
    if(!mode || (!next&&!last) || (next===last && shownPart===part) ||
       !motion() || !Element.prototype.animate || root.classList.contains('eclipse'))return false;
    if(!part)warm(next,'high');
    const action=next?(last?'page':'open'):'close';
    root.dataset.readerTurn=action;
    // Commit synchronously so fast keys and back gestures always read the
    // right page. The old text and art are gone before this one settles.
    render();
    const target=next?sheet.querySelector('article'):document.querySelector('main');
    const turning=action==='page';
    const a=current=target.animate([{opacity:turning ? .82 : .72},{opacity:1}],{
      duration:turning?120:160,easing:'cubic-bezier(.22,.61,.36,1)'
    });
    a.onfinish=a.oncancel=()=>{
      if(current!==a)return;
      current=null;
      delete root.dataset.readerTurn;
    };
    return true;
  };

  // Reserve the portrait at its final size. The square print only serves
  // as a last resort if the portrait request actually fails.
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
    plate.setAttribute('aria-busy','true');
    // Give a slow connection a quiet loading cue. Never put a second
    // illustration in this space while the real portrait is decoding.
    let mark;
    const notice=setTimeout(()=>{
      if(image.complete||!plate.isConnected||!sheet.open)return;
      mark=document.createElement('span');
      mark.className='awaiting-portrait';
      mark.setAttribute('aria-hidden','true');
      mark.innerHTML=window.familyIcon(entry.family);
      plate.before(mark);
    },400);
    const removeNotice=()=>{
      clearTimeout(notice);
      mark?.remove();
    };
    image.addEventListener('load',removeNotice,{once:true});
    const done=()=>{
      removeNotice();
      plate.removeAttribute('aria-busy');
      if(!sheet.open||!plate.isConnected)return;
      if(!image.complete||!image.naturalWidth){
        missingPortrait(plate,entry,small);
        return;
      }
      if(!motion()||performance.now()-begin<95)return;
      drying=plate.animate([{opacity:.78},{opacity:1}],{duration:130,easing:'ease-out'});
    };
    image.decode().then(done,done);
  }

  function missingPortrait(plate,entry,small){
    const fallback=document.createElement('span');
    fallback.className='ink-proof';
    fallback.setAttribute('aria-hidden','true');
    fallback.innerHTML=window.familyIcon(entry.family);
    plate.append(fallback);
    plate.setAttribute('aria-label','Illustration unavailable');
    const stamp=()=>{
      if(!fallback.isConnected||!small.naturalWidth)return;
      fallback.style.backgroundImage='url("'+small.src+'")';
      fallback.classList.add('has-study');
      plate.setAttribute('aria-label',small.alt);
    };
    if(small.complete)stamp();
    else small.addEventListener('load',stamp,{once:true});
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
