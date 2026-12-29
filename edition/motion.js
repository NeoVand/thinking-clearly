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
  const selector = 'img[data-motion]';
  const visible = new Set();
  const played = new WeakSet();
  let active, pending, nextTimer, stopTimer, generation = 0;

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
  function clear(){
    generation++;
    clearTimeout(nextTimer);
    clearTimeout(stopTimer);
    pending = null;
    if(!active) return;
    const {el,src,srcset} = active;
    active = null;
    el.removeAttribute('data-playing');
    el.src = src;
    if(srcset) el.srcset = srcset;
  }
  function queue(wait = 240){
    if(!available() || pending || active) return;
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => {
      const eligible = [...visible].filter(e=>root().contains(e) && !played.has(e));
      const next = eligible.find(e=>e.classList.contains('main-art')) || eligible[0];
      if(next) play(next);
    },wait);
  }
  function play(el){
    if(!available() || !root().contains(el) || active?.el === el || pending === el)return;
    clear();
    const ticket = generation;
    pending = el;
    played.add(el);
    const path = 'art/motion/' + el.dataset.motion + '.gif';
    // These scenes replaced the original accent loops under the same names.
    const url = window.resolvePlate ? window.resolvePlate(path) : path + '?edition=2';
    const preview = new Image();
    preview.onload = () => {
      if(ticket !== generation) return;
      pending = null;
      if(!available() || !root().contains(el) || !el.getClientRects().length){queue();return}
      active = {el,src:el.src,srcset:el.getAttribute('srcset')};
      el.removeAttribute('srcset');
      el.src = url;
      el.dataset.playing = '';
      // Stop within the final held pose, before the loop restarts.
      const ms = /^(wide)?5$/.test(el.dataset.motion) ? 2510 : 2540;
      stopTimer = setTimeout(()=>{clear();queue(390)},ms);
    };
    preview.onerror = () => {
      if(ticket === generation){pending=null;queue()}
    };
    preview.src = url;
  }
  const observer = new IntersectionObserver(records => {
    for(const {target,isIntersecting,intersectionRatio} of records){
      if(isIntersecting && intersectionRatio >= .36 && root().contains(target)){
        visible.add(target);
      }else{
        visible.delete(target);
        if(active?.el === target || pending === target)clear();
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
    if(!group.has(active?.el || pending))clear();
    for(const el of observed){
      if(!group.has(el)){
        observer.unobserve(el);
        observed.delete(el);
        visible.delete(el);
      }
    }
    for(const el of group)if(!observed.has(el)){observer.observe(el);observed.add(el)}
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
    const region = event.target.closest('.door, .cut, .broadside, .vignette, .cover, .case, .main-art, .reader');
    if(!region || (event.relatedTarget instanceof Node && region.contains(event.relatedTarget)))return;
    const el = region.matches(selector)?region:region.querySelector(selector);
    if(el)play(el);
  }
  document.addEventListener('pointerover',focusPrint);
  document.addEventListener('focusin',focusPrint);
  document.addEventListener('click',event=>{
    if(!event.target.closest('[data-switch-motion]'))return;
    choice=enabled()?'off':'on';
    try{localStorage.setItem(key,choice)}catch{}
    restart();
  });
  preference.addEventListener('change',()=>{
    // Let a new system request for less motion take effect immediately.
    if(preference.matches && choice==='on'){
      choice=null;
      try{localStorage.removeItem(key)}catch{}
    }
    restart();
  });
  document.addEventListener('visibilitychange',restart);
  window.addEventListener('beforeprint',clear);
  window.addEventListener('afterprint',restart);
  paper.addEventListener('change',restart);
  refresh();
})();
