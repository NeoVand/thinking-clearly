// Turn the entire page together, including its illustration and matte.
;(() => {
  const root=document.documentElement;
  const sheet=document.querySelector('dialog');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const print=matchMedia('print');
  let current,timer,shownPart;
  root.dataset.motion ??= quiet.matches?'off':'on';

  function motion(){
    return !quiet.matches&&!print.matches&&!document.hidden&&root.dataset.motion==='on';
  }
  function settle(){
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
  function intent(event){
    const link=event.target.closest?.('.door,.wall-topics a,.cover,.chapter-link,.chapter-turn>a');
    if(!link||event.relatedTarget instanceof Node&&link.contains(event.relatedTarget))return;
    clearTimeout(timer);
    if(event.type==='pointerout'||event.type==='focusout'||event.pointerType==='touch')return;
    const network=navigator.connection;
    if(network?.saveData||/2g/.test(network?.effectiveType)||!navigator.onLine||window.resolvePlate)return;
    timer=setTimeout(()=>{
      if(!link.isConnected||document.hidden)return;
      const hash=link.hash.slice(1);
      if(Object.hasOwn(byGroup,hash)&&hash!==mode)window.warmChapter(hash);
    },145);
  }
  for(const event of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(event,intent);

  window.turnReader=render=>{
    clearTimeout(timer);
    settle();
    const {entry:next,part}=readRoute(), last=selected;
    const samePage=next===last&&shownPart===part;
    shownPart=part;
    if(!mode || (!next&&!last) || samePage ||
       !motion() || !Element.prototype.animate || root.classList.contains('eclipse'))return false;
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
})();
