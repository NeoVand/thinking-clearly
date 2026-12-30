// Keep the type still. Loaded ink arrives together, and late illustrations
// resolve in their own allotted space without replaying the whole spread.
;(()=>{
  const root=document.documentElement,main=document.querySelector('main');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)'),paper=matchMedia('print');
  const developing=new Set(),jobs=new WeakMap();
  let initial='on',transition,sequence=0;
  try{initial=localStorage.getItem('second-look.motion')||'on'}catch{}
  const canMove=()=>(root.dataset.motion||initial)==='on'&&!quiet.matches&&!paper.matches&&!document.hidden&&!!Element.prototype.animate;
  const covered=()=>document.querySelector('dialog[open]');
  function settle(){
    for(const a of developing)a.cancel();
    developing.clear();
  }
  function resolve(el,duration,from=0){
    const a=el.animate([{opacity:from},{opacity:1}],{
      duration,easing:'cubic-bezier(.22,.61,.36,1)',fill:'backwards'
    });
    a.id='second-look-ink';
    developing.add(a);
    a.onfinish=a.oncancel=()=>developing.delete(a);
  }
  function ready(img){
    const since=jobs.get(img);
    if(since===undefined)return;
    jobs.delete(img);
    img.parentElement.classList.remove('at-press');
    if(!img.naturalWidth){
      if(img.dataset.motion)img.parentElement.classList.add('missing-print');
      return;
    }
    if(!canMove()||covered()||!img.isConnected)return;
    // On a warm navigation the page dissolve already covers the new art.
    if(transition&&performance.now()-since<120)return;
    const rect=img.getBoundingClientRect();
    if(!rect.width||rect.bottom<0||rect.top>innerHeight||img.closest('a:is(:hover,:focus-visible)'))return;
    resolve(img,235);
  }
  main.addEventListener('load',e=>ready(e.target),true);
  main.addEventListener('error',e=>ready(e.target),true);
  function compose(container){
    const full=container===main;
    if(full)settle();
    const opening=canMove()&&!covered()&&!transition;
    if(opening&&full){
      const eye=main.querySelector('.sun-eye');
      if(eye)resolve(eye,390,.54);
      const sky=main.querySelector('.sky');
      if(sky)resolve(sky,510,.28);
    }
    const search=!!container.querySelector('.results');
    const now=performance.now();
    for(const img of container.querySelectorAll('img[data-motion]:not([data-playing]),.calligraphy,.horizon,.breaker,.scene,.landscape,.wave-frame,.coast')){
      if(img.complete||search)continue;
      jobs.set(img,now);
      if(img.dataset.motion)img.parentElement.classList.add('at-press');
    }
    if(opening&&!full&&!search&&container.firstElementChild)resolve(container,185,.46);
  }
  new MutationObserver(list=>{
    if(list.some(m=>m.target===main))compose(main);
    else for(const record of list){
      if(record.target.matches('#shelf,.deck')&&record.target.isConnected)compose(record.target);
    }
  }).observe(main,{childList:true,subtree:true});
  if(main.firstElementChild)compose(main);

  // Preserve a live, fixed masthead. Dissolve just the impressions below it,
  // with no geometric wipes or moving hit targets. Latest intent always wins.
  window.changeView=render=>{
    const token=++sequence;
    transition?.skipTransition();
    const next=location.hash.slice(1)||'map';
    if(!canMove()||!document.startViewTransition||covered()||next.includes('/')||
       next===document.body.dataset.mode||root.classList.contains('eclipse')){
      render();
      return;
    }
    root.classList.add('changing-scene');
    const current=transition=document.startViewTransition(()=>{if(sequence===token)render()});
    current.ready.catch(()=>{});
    const release=()=>{
      if(current===transition){
        transition=null;
        root.classList.remove('changing-scene');
      }
    };
    current.finished.then(release,release);
  };
  function stop(){
    transition?.skipTransition();
    settle();
  }
  for(const query of [quiet,paper])query.addEventListener('change',stop);
  document.addEventListener('visibilitychange',stop);
  window.addEventListener('beforeprint',stop);
  new MutationObserver(records=>{
    if(!canMove()||records.some(r=>r.attributeName==='data-theme'))stop();
  }).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']});
})();
