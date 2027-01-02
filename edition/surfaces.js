// Short exits are visual only. Release any borrowed controls on the very
// next interaction, even if it arrives halfway through closing the sheet.
;(()=>{
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const pending=new Map();
  const clear=()=>{for(const done of pending.values())done()};
  window.retireSurface=(node,release=()=>node.remove())=>{
    if(pending.has(node))return pending.get(node)();
    if(quiet.matches||document.hidden||document.documentElement.dataset.motion!=='on'||!node.getAnimations)return release();
    node.inert=true;
    node.setAttribute('data-retiring','');
    const animations=node.getAnimations().filter(a=>a.playState==='running');
    if(!animations.length)return release();
    function done(){
      if(!pending.delete(node))return;
      release();
    }
    pending.set(node,done);
    Promise.allSettled(animations.map(a=>a.finished)).then(done);
  };
  for(const type of ['pointerdown','keydown','resize','hashchange','beforeprint','visibilitychange'])
    window.addEventListener(type,clear,true);
  quiet.addEventListener('change',clear);

  // WebKit can remove a dialog from the top layer before its last frame.
  // Only intercept explicit dismissals. A link out of About goes straight
  // to its destination and the shared reader dialog stays reusable.
  if(!CSS.supports('overlay:auto')){
    function closeGuide(e){
      const guide=e.target.closest?.('dialog.about[open]');
      if(!guide||quiet.matches)return;
      if(e.type==='click'&&!e.target.closest('button[data-dismiss]')){
        if(e.target!==guide)return;
        const b=guide.getBoundingClientRect();
        if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)return;
      }
      e.preventDefault();
      e.stopPropagation();
      retireSurface(guide,()=>{
        guide.close();
        guide.inert=false;
        guide.removeAttribute('data-retiring');
      });
    }
    document.addEventListener('cancel',closeGuide,true);
    document.addEventListener('click',closeGuide,true);
  }
})();
