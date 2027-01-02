// A single active print. On a quiet screen the illustrations take one turn
// each, then the visible set repeats. Tabbing to or hovering a print always gives it priority.
;(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover: none), (pointer: coarse)');
  const paper = matchMedia('print');
  const dialog = document.querySelector('dialog');
  const main = document.querySelector('main');
  const available = () => !preference.matches && !document.hidden && !paper.matches && !document.querySelector('.print-room[open]');
  window.printMotion = { get enabled(){return !preference.matches} };
  const root = () => dialog.open ? dialog : main;
  const selector = 'img[data-motion]:not([data-playing])';
  const portrait = el => el.classList.contains('portrait-still');
  const readerPortrait = el => portrait(el) && !!el.closest('.full-plate');
  const featured = el => el.classList.contains('main-art') || readerPortrait(el);
  const visible = new Set();
  const played = new WeakSet(), failed = new WeakSet();
  const fade = 90;
  const cycle = 16 * 160;
  let active, pending, nextTimer, serial = Date.now();

  function syncMotion(){
    const value=preference.matches ? 'off' : 'on';
    const state=document.documentElement.dataset;
    if(state.motion!==value)state.motion=value;
    const plate=dialog.open&&dialog.querySelector('.full-plate .portrait-still');
    if(plate)window.syncPortrait(plate);
  }

  function queue(wait = 240){
    if(!available() || pending || active) return;
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => {
      // Let the opening illustration settle after its first run. A new hover,
      // click or keyboard activation can then play it again on request.
      const here = [...visible].filter(e=>root().contains(e) && !failed.has(e) && !e.hasAttribute('data-fallback') &&
        !(readerPortrait(e) && played.has(e)));
      const eligible = here.filter(e=>!played.has(e));
      if(here.length && !eligible.length){
        // Leave a breath after the last frame. Recheck visibility when the
        // next cycle starts, and never automatically retry a missing film.
        for(const el of here)played.delete(el);
        queue(here.length===1 ? 1800 : 750);
        return;
      }
      // On touch screens, start with the print the reader brought into view.
      // Resolve ties in reading order, and let each visible print take a turn.
      let next = eligible.find(featured);
      if(!next && touch.matches && eligible.length>1){
        let best = -Infinity;
        for(const el of eligible){
          const {top,bottom,height}=el.getBoundingClientRect();
          if(!height)continue;
          const fraction=(Math.min(innerHeight,bottom)-Math.max(0,top))/height;
          const distance=Math.abs(top+bottom-innerHeight)/(2*innerHeight);
          const score=Math.min(1,fraction)-.25*distance;
          if(score>best){best=score;next=el}
        }
      }
      next ||= eligible[0];
      if(next) play(next);
    }, wait);
  }

  // A cached animated image can share a clock with another element (including
  // a detached preload). Cache the bytes, but give each run a fresh decoder.
  async function source(run){
    const name=run.el.dataset.motion;
    const reel=document.documentElement.dataset.theme==='dark'?name.replace(/^map/,'night'):name;
    run.transparent=window.phoneMap.matches && /^map[0-5]$/.test(name);
    const path=(run.transparent ? 'art/phone/motion/' : 'art/motion/')+reel+'.webp';
    if(!window.resolvePlate && location.protocol === 'file:'){
      // Browsers generally block fetch() between local files.
      return path + '?play=' + (++serial);
    }
    const src = window.resolvePlate ? window.resolvePlate(path) : asset(path);
    const response = await fetch(src, {cache:'force-cache', signal:run.controller.signal});
    if(!response.ok) throw Error('Could not load ' + path);
    const bytes = await response.blob();
    if(pending !== run) return;
    run.url = URL.createObjectURL(bytes);
    return run.url;
  }

  function release(run){
    clearTimeout(run.timer);
    run.controller.abort();
    if(run.unwatch) run.unwatch();
    if(run.layer){
      run.layer.remove();
      run.layer.removeAttribute('src');
    }
    if(run.restore) run.restore();
    if(run.stillOpacity!==undefined)run.el.style.opacity=run.stillOpacity;
    if(run.url) URL.revokeObjectURL(run.url);
    if(run.resolve) run.resolve();
  }
  function cancel(){
    if(pending) release(pending);
    pending = null;
  }
  function clear(){
    clearTimeout(nextTimer);
    cancel();
    if(active) release(active);
    active = null;
  }
  // Retire the old print before starting the next clock. A rapid sweep can
  // change its destination several times during this single fade.
  function retire(){
    const run = active;
    if(!run || run.done) return run?.done;
    if(run.transparent || portrait(run.el)){
      active=null;
      release(run);
      queue(390);
      return;
    }
    clearTimeout(run.timer);
    run.layer.style.opacity = '0';
    run.done = new Promise(resolve => {run.resolve = resolve});
    run.timer = setTimeout(() => {
      active = null;
      release(run);
      queue(390);
    }, fade);
    return run.done;
  }

  // The WebP loops on its own. Keep its decoder running while a poster or
  // illustration is under the pointer, then retire on the matching first
  // pose. Measure from the original start so long hovers never drift.
  function finishCycle(run, opening = false){
    clearTimeout(run.timer);
    const elapsed = (performance.now() - run.started) % cycle;
    const extra = opening && elapsed > 800 ? cycle : 0;
    run.timer = setTimeout(() => {
      if(active !== run) return;
      if(run.hover?.matches(':hover') && run.hover.closest('.wall.index, .folio')){
        finishCycle(run);
      }else retire();
    }, cycle - elapsed + extra + 40);
  }

  // Keep the responsive WebP as the layout and accessibility source, even
  // while decoding. Nothing swaps sizes or goes blank between still and film.
  function mount(run){
    const {el,layer} = run;
    const parent = el.parentElement;
    if(getComputedStyle(parent).position === 'static'){
      const position = parent.style.position;
      parent.style.position = 'relative';
      run.restore = () => {parent.style.position = position};
    }
    layer.alt = '';
    layer.setAttribute('aria-hidden','true');
    layer.dataset.motion = el.dataset.motion;
    layer.dataset.playing = '';
    if(portrait(el)){
      // The still and film share a frame and one mask. No per-frame geometry
      // measurements and no fade that would double-expose the engraving.
      el.after(layer);
      run.started=performance.now();
      finishCycle(run);
      return;
    }
    // Any paper blending belongs on the parent. A multiplying film would let
    // the original pose show through every white portion of the animation.
    layer.style.cssText = 'position:absolute;top:0;left:0;margin:0;width:0;height:0;max-width:none;pointer-events:none;transform:none;mix-blend-mode:normal;opacity:0;transition:opacity '+fade+'ms linear';
    function align(){
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect(), bounds = parent.getBoundingClientRect();
      Object.assign(layer.style,{
        left: (box.left - bounds.left - parent.clientLeft + parent.scrollLeft) + 'px',
        top: (box.top - bounds.top - parent.clientTop + parent.scrollTop) + 'px',
        width: box.width+'px', height: box.height+'px',
        objectFit: style.objectFit, objectPosition: style.objectPosition, borderRadius: style.borderRadius
      });
    }
    el.after(layer);
    align();
    if(window.ResizeObserver){
      const resize = new ResizeObserver(align);
      resize.observe(el);
      resize.observe(parent);
      run.unwatch = () => resize.disconnect();
    }else{
      window.addEventListener('resize',align);
      run.unwatch = () => window.removeEventListener('resize',align);
    }
    if(run.transparent){
      // A transparent film would otherwise show both poses at once. Swap
      // the decoded layer and its matching still in the same paint.
      layer.style.transition='none';
      run.stillOpacity=el.style.opacity;
      // Override an entrance dissolve if a late still just finished loading.
      el.style.setProperty('opacity','0','important');
    }
    layer.style.opacity = '1';
    run.started=performance.now();
    finishCycle(run);
  }

  async function start(run){
    try {
      const {el} = run;
      // A slow still must not consume any of the film's first frame.
      const still = !el.complete && el.decode ? el.decode().catch(()=>{}) : null;
      const [url] = await Promise.all([source(run),retire(),still]);
      if(pending !== run) return;
      const layer = run.layer = new Image();
      // Decode the very element we will show, never a separate preloader.
      if(layer.decode){
        layer.src = url;
        await layer.decode();
      }else{
        await new Promise((resolve,reject)=>{
          layer.onload = resolve;
          layer.onerror = reject;
          layer.src = url;
        });
      }
      if(pending !== run) return;
      if(portrait(run.el)&&4*layer.naturalWidth!==3*layer.naturalHeight){
        // A stale, square film could cover a newly installed portrait.
        throw Error('Unexpected portrait dimensions');
      }
      if(!available() || !root().contains(run.el) || !run.el.getClientRects().length ||
         run.el.hasAttribute('data-fallback') || (portrait(run.el)&&!run.el.naturalWidth)){
        cancel();
        queue();
        return;
      }
    } catch {
      if(pending !== run) return;
      failed.add(run.el);
      if(readerPortrait(run.el)){
        run.el.parentElement.setAttribute('data-reel-failed','');
        window.syncPortrait(run.el);
      }
      cancel();
      queue();
      return;
    }
    failed.delete(run.el);
    played.add(run.el);
    pending = null;
    active = run;
    mount(run);
  }
  function play(el, hover){
    if(!available() || !root().contains(el) || el.hasAttribute('data-fallback'))return;
    // The pointer may arrive during an automatic preview or its download.
    if(pending?.el === el){
      if(hover)pending.hover = hover;
      return;
    }
    clearTimeout(nextTimer);
    cancel();
    if(active?.el === el && !active.done){
      if(hover)active.hover = hover;
      return;
    }
    const run = pending = {el,hover,controller:new AbortController()};
    // Don't fetch a film for each tile crossed on the way to another one.
    if(hover) run.timer = setTimeout(() => start(run), 65);
    else start(run);
  }

  const observer = new IntersectionObserver(records => {
    let opening = false;
    for(const {target,isIntersecting,intersectionRatio} of records){
      if(isIntersecting && intersectionRatio >= .36 && root().contains(target)){
        visible.add(target);
        if(featured(target))opening=true;
      }else{
        visible.delete(target);
        if(pending?.el === target)cancel();
        if(active?.el === target)retire();
      }
    }
    queue(opening ? 90 : 240);
  }, {threshold:[0,.36]});

  let observedRoot;
  const observed = new Set();
  // Reparent the live decoder, including its current pose. Moving between a
  // wall and a reader never restarts a film or creates a second copy. Match
  // only the same portrait, not a similarly named thumbnail or a study.
  function handoff(run,container){
    if(!run||!portrait(run.el)||run.done)return;
    const el=container.querySelector('.portrait-still[data-motion="'+run.el.dataset.motion+'"]');
    if(!el||el.hasAttribute('data-fallback'))return;
    run.el=el;
    run.hover=null;
    if(run!==active)return;
    played.add(el);
    el.after(run.layer);
    // Clicking late in a loop should still reveal the full action in context.
    finishCycle(run,readerPortrait(el));
  }
  function refresh(){
    // A preference change can coincide with a view transition. Check the
    // media query again as the new view takes over the playback queue.
    syncMotion();
    const container = root();
    const group = new Set(container.querySelectorAll(selector));
    if(observedRoot !== container){
      observedRoot=container;
      for(const el of group)played.delete(el);
      if(available()){
        handoff(active,container);
        handoff(pending,container);
      }
    }
    if(!available() || (active && !group.has(active.el)))clear();
    if(pending && !group.has(pending.el))cancel();
    for(const el of observed){
      if(!group.has(el)){
        observer.unobserve(el);
        observed.delete(el);
        visible.delete(el);
      }
    }
    for(const el of group)if(!observed.has(el)){
      if(el.matches('.main-art,.reader'))el.style.pointerEvents='auto';
      observer.observe(el);
      observed.add(el);
    }
    queue();
  }
  function restart(){
    syncMotion();
    clear();
    for(const el of observed)played.delete(el);
    queue(80);
  }
  const changes = new MutationObserver(list=>{
    if(list.some(m=>m.type==='attributes'||[...m.addedNodes,...m.removedNodes].some(n=>n.matches?.(selector)||n.querySelector?.(selector))))refresh();
  });
  changes.observe(main,{childList:true,subtree:true});
  changes.observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});

  function focusPrint(event){
    // Restoring focus to a card as a dialog closes runs before the mutation
    // observer. Let handoff keep its clock instead of starting a fresh run.
    if(observedRoot!==root() || !available() || event.pointerType==='touch' || !(event.target instanceof Element))return;
    // A stationary cursor can land over an example when the new page opens.
    // That synthetic crossing must not steal the portrait's opening loop.
    if(event.type==='pointerover' && document.documentElement.hasAttribute('data-reader-turn') &&
       !(event.relatedTarget instanceof Node && root().contains(event.relatedTarget)))return;
    const region = event.target.closest('.door, .cut, .broadside, .vignette, .cover, .link-idea, .case, .main-art, .reader, .full-plate .portrait-player[role=button]');
    if(!region || (event.relatedTarget instanceof Node && region.contains(event.relatedTarget)))return;
    const el = region.matches(selector)?region:region.querySelector(selector);
    if(el)play(el, event.type === 'pointerover' ? region : null);
  }
  document.addEventListener('pointerover',focusPrint);
  document.addEventListener('pointerout',event=>{
    const region = pending?.hover;
    if(region && region.contains(event.target) && !(event.relatedTarget instanceof Node && region.contains(event.relatedTarget))){
      cancel();
      queue();
    }
  });
  document.addEventListener('focusin',focusPrint);
  function replay(event){
    const player=event.target.closest('.full-plate .portrait-player[role=button]');
    if(!player)return;
    if(event.type==='keydown'){
      if(event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();
    }
    play(player.querySelector('.portrait-still'));
  }
  dialog.addEventListener('click',replay);
  dialog.addEventListener('keydown',replay);
  function watch(query,fn){
    if(query.addEventListener)query.addEventListener('change',fn);
    else query.addListener(fn);
  }
  watch(preference,restart);
  // A browser can coalesce media changes while it captures the reader.
  // Reconcile the final preference once the page turn releases the view.
  new MutationObserver(()=>{
    if(!document.documentElement.hasAttribute('data-reader-turn') &&
       (document.documentElement.dataset.motion==='off')!==preference.matches)restart();
  }).observe(document.documentElement,{attributeFilter:['data-reader-turn']});
  watch(window.phoneMap,()=>{if(main.querySelector('.compass'))restart()});
  // The map has two separately engraved sets of films. Retire the previous
  // decoder before changing inks, even in the middle of a hover.
  new MutationObserver(()=>{if(main.querySelector('.compass'))restart()})
    .observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new MutationObserver(()=>{
    if(document.querySelector('.print-room[open]'))clear();
    else queue();
  }).observe(document.body,{childList:true});
  document.addEventListener('visibilitychange',restart);
  window.addEventListener('beforeprint',clear);
  window.addEventListener('afterprint',restart);
  watch(paper,restart);
  refresh();
})();
