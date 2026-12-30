// A single active print. On a quiet screen the illustrations take one turn
// each, then rest. Tabbing to or hovering a print always gives it priority.
;(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const paper = matchMedia('print');
  const dialog = document.querySelector('dialog');
  const main = document.querySelector('main');
  const key = 'second-look.motion';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch {}
  const enabled = () => choice === 'on' || (choice !== 'off' && !preference.matches);
  const available = () => enabled() && !document.hidden && !paper.matches;
  window.printMotion = { get enabled(){return enabled()} };
  const root = () => dialog.open ? dialog : main;
  const selector = 'img[data-motion]:not([data-playing])';
  const visible = new Set();
  const played = new WeakSet();
  const fade = 90;
  let active, pending, nextTimer, serial = Date.now();

  function controls(){
    const on = enabled();
    document.documentElement.dataset.motion = on ? 'on' : 'off';
    for(const b of document.querySelectorAll('[data-switch-motion]')){
      if(b.getAttribute('aria-pressed') === String(on)) continue;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label','Animated illustrations');
      b.title = on ? 'Pause animations' : 'Play animations';
      b.innerHTML = window.inkIcon(on ? 'motion' : 'still');
    }
  }

  function queue(wait = 240){
    if(!available() || pending || active) return;
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => {
      const eligible = [...visible].filter(e=>root().contains(e) && !played.has(e));
      const next = eligible.find(e=>e.classList.contains('main-art')) || eligible[0];
      if(next) play(next);
    }, wait);
  }

  // A cached animated image can share a clock with another element (including
  // a detached preload). Cache the bytes, but give each run a fresh decoder.
  async function source(run){
    const name=run.el.dataset.motion;
    const reel=document.documentElement.dataset.theme==='dark'?name.replace(/^map/,'night'):name;
    const path='art/motion/'+reel+'.gif';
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
  // while decoding. Nothing swaps sizes or goes blank between still and GIF.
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
    // Any paper blending belongs on the parent. A multiplying GIF would let
    // the original pose show through every white portion of the animation.
    layer.style.cssText = 'position:absolute;top:0;left:0;margin:0;width:0;height:0;max-width:none;pointer-events:none;transform:none;mix-blend-mode:normal;opacity:0;transition:opacity '+fade+'ms linear';
    function align(){
      const box = el.getBoundingClientRect(), bounds = parent.getBoundingClientRect();
      const style = getComputedStyle(el);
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
    layer.style.opacity = '1';
    // The last pose is held for the handoff back to the unchanged print.
    const ms = /^(wide)?5$/.test(el.dataset.motion) ? 2510 : 2540;
    run.timer = setTimeout(retire, ms - fade);
  }

  async function start(run){
    const {el} = run;
    try {
      // A slow still must not consume any of the GIF's first frame.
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
      played.add(el);
      cancel();
      queue();
      return;
    }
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
    // Don't fetch a GIF for each tile crossed on the way to another one.
    if(hover) run.timer = setTimeout(() => start(run), 65);
    else start(run);
  }

  const observer = new IntersectionObserver(records => {
    for(const {target,isIntersecting,intersectionRatio} of records){
      if(isIntersecting && intersectionRatio >= .36 && root().contains(target)){
        visible.add(target);
      }else{
        visible.delete(target);
        if(pending?.el === target)cancel();
        if(active?.el === target)retire();
      }
    }
    queue();
  }, {threshold:[0,.36]});

  let observedRoot;
  const observed = new Set();
  function refresh(){
    const container = root();
    const group = new Set(container.querySelectorAll(selector));
    if(observedRoot !== container){
      observedRoot=container;
      for(const el of group)played.delete(el);
    }
    if(active && !group.has(active.el))clear();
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
    controls();
    queue();
  }
  function restart(){
    clear();
    for(const el of observed)played.delete(el);
    controls();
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
  document.addEventListener('click',event=>{
    if(!event.target.closest('[data-switch-motion]'))return;
    choice=enabled()?'off':'on';
    try{localStorage.setItem(key,choice)}catch{}
    restart();
  });
  function watch(query,fn){
    if(query.addEventListener)query.addEventListener('change',fn);
    else query.addListener(fn);
  }
  watch(preference,()=>{
    // Let a new system request for less motion take effect immediately.
    if(preference.matches && choice==='on'){
      choice=null;
      try{localStorage.removeItem(key)}catch{}
    }
    restart();
  });
  // The map has two separately engraved sets of films. Retire the previous
  // decoder before changing inks, even in the middle of a hover.
  new MutationObserver(()=>{if(main.querySelector('.compass'))restart()})
    .observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',restart);
  window.addEventListener('beforeprint',clear);
  window.addEventListener('afterprint',restart);
  watch(paper,restart);
  refresh();
})();
