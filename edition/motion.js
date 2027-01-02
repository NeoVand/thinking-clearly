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
  const visible = new Set();
  const played = new WeakSet(), failed = new WeakSet();
  const fade = 90;
  let active, pending, nextTimer, serial = Date.now();

  function syncMotion(){
    const value=preference.matches ? 'off' : 'on';
    const state=document.documentElement.dataset;
    if(state.motion!==value)state.motion=value;
  }

  function queue(wait = 240){
    if(!available() || pending || active) return;
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => {
      const here = [...visible].filter(e=>root().contains(e) && !failed.has(e));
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
      let next = eligible.find(e=>e.classList.contains('main-art'));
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
    if(run.transparent){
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
    // Any paper blending belongs on the parent. A multiplying film would let
    // the original pose show through every white portion of the animation.
    layer.style.cssText = 'position:absolute;top:0;left:0;margin:0;width:0;height:0;max-width:none;pointer-events:none;transform:none;mix-blend-mode:normal;opacity:0;transition:opacity '+fade+'ms linear';
    function align(){
      const style = getComputedStyle(el);
      // A raised poster has perspective. Its screen rectangle includes the
      // bend, so use the image's original fractional size in the print.
      if(parent.matches('.impression')){
        const wide=getComputedStyle(parent).flexDirection==='row';
        Object.assign(layer.style,{
          width:style.width,height:style.height,top:wide?'50%':'0',
          translate:wide?'0 -50%':'none',objectFit:style.objectFit
        });
        return;
      }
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
    // Swap back during the matching first pose of the next cycle. Leave
    // a little headroom for the browser to start the animation clock.
    run.timer = setTimeout(retire, 16 * 160 + 40);
  }

  async function start(run){
    const {el} = run;
    try {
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
      if(!available() || !root().contains(el) || !el.getClientRects().length){
        cancel();
        queue();
        return;
      }
    } catch {
      if(pending !== run) return;
      failed.add(el);
      cancel();
      queue();
      return;
    }
    failed.delete(el);
    played.add(el);
    pending = null;
    active = run;
    mount(run);
  }
  function play(el, hover){
    if(!available() || !root().contains(el) || pending?.el === el)return;
    clearTimeout(nextTimer);
    cancel();
    if(active?.el === el && !active.done)return;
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
        if(target.classList.contains('main-art'))opening=true;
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
  function refresh(){
    // A preference change can coincide with a view transition. Check the
    // media query again as the new view takes over the playback queue.
    syncMotion();
    const container = root();
    const group = new Set(container.querySelectorAll(selector));
    if(observedRoot !== container){
      observedRoot=container;
      for(const el of group)played.delete(el);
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
    if(!available() || event.pointerType==='touch' || !(event.target instanceof Element))return;
    const region = event.target.closest('.door, .cut, .broadside, .vignette, .cover, .link-idea, .case, .main-art, .reader');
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
