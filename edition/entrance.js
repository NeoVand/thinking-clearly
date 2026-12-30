// The scenery is registered to the paper. Develop only the ink, keeping the
// positions of the type, the hit targets and the animation layers stable.
;(()=>{
  const root=document.documentElement,main=document.querySelector('main');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)'),paper=matchMedia('print');
  const moving=new Set(),jobs=new WeakMap(),ease='cubic-bezier(.21,.71,.21,1)';
  let initialMotion='on';
  try{initialMotion=localStorage.getItem('second-look.motion')||'on'}catch{}
  const canMove=()=>(root.dataset.motion||initialMotion)==='on'&&!quiet.matches&&!paper.matches&&!document.hidden&&!!Element.prototype.animate;
  const covered=()=>document.querySelector('dialog[open]');
  const card='.door,.cut,.broadside,.vignette,.cover';
  let transition,sequence=0;
  function draw(el,frames,ms,delay=0,curve=ease){
    if(!el||!canMove())return;
    const a=el.animate(frames,{duration:ms,easing:curve,delay,fill:'backwards'});
    a.id='second-look-ink';
    moving.add(a);
    a.onfinish=a.oncancel=()=>moving.delete(a);
  }
  function settle(container){
    for(const a of moving){
      if(container&&!container.contains(a.effect.target))continue;
      moving.delete(a);
      a.cancel();
    }
  }
  // Sweep a feathered ink edge across the print along the grain of the cut.
  function impress(el,delay,ms){
    const edge='linear-gradient(115deg,#000 36%,rgba(0,0,0,.92) 42%,transparent 61%)';
    draw(el,[{maskImage:edge,maskSize:'345% 100%',maskPosition:'100% 0%',opacity:.2},
             {maskImage:edge,maskSize:'345% 100%',maskPosition:'0% 0%',opacity:1}],
         ms,delay,'cubic-bezier(.29,.54,.23,1)');
  }
  function ready(img){
    const job=jobs.get(img);
    if(!job)return;
    jobs.delete(img);
    const box=img.parentElement;
    box.classList.remove('at-press');
    if(!img.naturalWidth){
      box.classList.add('missing-print');
      return;
    }
    if(!canMove()||covered()||!img.isConnected)return;
    const rect=img.getBoundingClientRect();
    if(!rect.width||rect.bottom<0||rect.top>innerHeight)return;
    const delay=Math.max(0,job.start-performance.now());
    if(img.matches('.calligraphy'))impress(img,delay,700);
    else if(img.matches('.horizon,.breaker,.scene,.landscape,.wave-frame,.coast')){
      const point=img.matches('.breaker')?'100%':img.matches('.wave-frame,.coast')?'50%':'84%';
      draw(img,[{opacity:.04,clipPath:'circle(4% at '+point+' 65%)'},
                {opacity:1,clipPath:'circle(145% at '+point+' 65%)'}],620,delay);
    }else if(img.closest('.door')){
      draw(img.closest('.print'),[{opacity:0,clipPath:'circle(8%)'},{opacity:1,clipPath:'circle(74%)'}],450,delay);
    }else if(!img.closest('a:is(:hover,:focus-visible)')){
      impress(img,delay,job.long?460:340);
    }
  }
  function register(img,delay,long){
    jobs.set(img,{start:performance.now()+delay,long});
    if(img.complete)ready(img);
    else if(img.dataset.motion)img.parentElement.classList.add('at-press');
  }
  main.addEventListener('load',e=>ready(e.target),true);
  main.addEventListener('error',e=>ready(e.target),true);

  function compose(container){
    const full=container===main;
    settle(full?null:container);
    const entry=canMove()&&!covered();
    if(full&&entry){
      draw(main.querySelector('.sun-eye'),[
        {clipPath:'ellipse(16% 0% at 50% 50%)',opacity:.12},
        {clipPath:'ellipse(74% 74% at 50% 50%)',opacity:1}
      ],620);
      draw(main.querySelector('.sky'),[{opacity:0},{opacity:1}],760);
      const ink='.panorama h1,.intro h1,.family-title h1,.panorama p,.intro p,.family-title p,.legend';
      main.querySelectorAll(ink).forEach((el,i)=>draw(el,[
        {opacity:.08,transform:'translateY(9px)'},{opacity:1,transform:'none'}
      ],345,el.matches('.legend')?74+28*i:i*51));
      for(const img of main.querySelectorAll('.calligraphy,.horizon,.breaker,.scene,.landscape,.wave-frame,.coast')){
        register(img,img.matches('.wave-frame,.coast,.calligraphy')?112:0,true);
      }
    }
    // The grid is eagerly typeset. Cached artwork below the fold costs no
    // animation. A late image gets its own short pull as soon as it arrives.
    const searching=!!container.querySelector('.results');
    container.querySelectorAll('img[data-motion]:not([data-playing])').forEach((img,i)=>{
      if(img.complete&&(!entry||searching||i>19))return;
      register(img,entry&&!searching?Math.min(i*34,184)+(full?75:0):0,full);
    });
  }
  const changes=new MutationObserver(list=>{
    if(list.some(m=>m.target===main))compose(main);
    else for(const record of list){
      if(record.target.matches('#shelf,.deck')&&record.target.isConnected)compose(record.target);
    }
  });
  changes.observe(main,{childList:true,subtree:true});
  if(main.firstElementChild)compose(main);
  for(const event of ['pointerdown','focusin']){
    main.addEventListener(event,e=>{
      const link=e.target.closest(card);
      if(link)settle(link);
    },true);
  }
  // Between sections retain the outgoing printing just long enough to let
  // its ink lift. An article has its own, more precise shared-art transition.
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
    // A second click can cancel the browser snapshot before it is ready.
    // The update callback still runs, with only the latest route allowed to draw.
    current.ready.catch(()=>{});
    current.finished.finally(()=>{
      if(current===transition){
        transition=null;
        root.classList.remove('changing-scene');
      }
    });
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
