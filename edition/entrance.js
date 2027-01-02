// Keep the type still. Loaded ink arrives together, and late illustrations
// resolve in their own allotted space without replaying the whole spread.
;(()=>{
  const root=document.documentElement,main=document.querySelector('main');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)'),paper=matchMedia('print');
  const developing=new Set(),jobs=new WeakMap();
  let transition,sequence=0;
  const canMove=()=>root.dataset.motion!=='off'&&!quiet.matches&&!paper.matches&&!document.hidden&&!!Element.prototype.animate;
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
    const opening=canMove()&&!covered()&&!transition&&!root.hasAttribute('data-reader-turn');
    if(opening&&full){
      const eye=main.querySelector('.sun-eye');
      if(eye)resolve(eye,390,.54);
      const sky=main.querySelector('.sky');
      if(sky)resolve(sky,510,.28);
    }
    const search=!!container.querySelector('.results');
    const now=performance.now();
    for(const img of container.querySelectorAll('img[data-motion]:not([data-playing]),.calligraphy,.scene,.coast')){
      if(img.complete||search)continue;
      jobs.set(img,now);
      if(img.dataset.motion)img.parentElement.classList.add('at-press');
    }
    if(opening&&!full&&!search&&container.firstElementChild){
      settle();
      introduce(container);
    }
  }
  new MutationObserver(list=>{
    if(list.some(m=>m.target===main))compose(main);
    else for(const record of list){
      if(record.target.matches('#shelf,.deck')&&record.target.isConnected)compose(record.target);
    }
  }).observe(main,{childList:true,subtree:true});
  if(main.firstElementChild)compose(main);

  // One reusable mask. The two curved margins are mirrors, so returning
  // through a chapter runs the same cut in the opposite direction.
  function makePlate(){
    const nib=y=>Math.round(1201-92*Math.sin(.003*y)-y*.017);
    let edge='M1751 -4 L'+nib(0)+' -4',lines='';
    for(let y=0;y<=1000;y+=5){
      const x=nib(y);
      edge+='L'+x+' '+y;
      const reach=9+Math.round(18*(1+Math.sin(y*7.7))**2);
      lines+=`M${x+5} ${y}q-13 0 -${reach} -9L${x+5} ${y+4}Z`;
    }
    const art=`<path d="${edge}V1004 H1751Z${lines}"/>`;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3500 1000" preserveAspectRatio="none">${art}<g transform="translate(3500) scale(-1 1)">${art}</g></svg>`;
    root.style.setProperty('--proof-edge','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  }
  if(document.startViewTransition)makePlate();

  // Reprints inside the current spread get a shorter passage. Keep the
  // search box, toolbar and scroll anchor live while reprinting the results.
  function introduce(container){
    const cards=container.querySelectorAll('.print-card, .cut, .vignette, .spot-card, .topic, .cover');
    let count=0;
    for(const card of cards){
      if(count>=12)break;
      const rect=card.getBoundingClientRect();
      if(rect.top>=innerHeight)break;
      if(!rect.width||rect.bottom<=0)continue;
      const a=card.animate([
        {opacity:.32,clipPath:'inset(0 0 12% 0)'},
        {opacity:1,clipPath:'inset(-24px)'}
      ],{duration:310,delay:Math.min(count++,6)*19,easing:'cubic-bezier(.23,.72,.18,1)',fill:'backwards'});
      a.id='second-look-ink';
      developing.add(a);
      a.onfinish=a.oncancel=()=>developing.delete(a);
    }
    if(!count)resolve(container,215,.46);
  }

  // The reader owns article, example and field-note changes. The gallery
  // owns transitions between sections, including filtered Examples URLs.
  window.changeView=render=>{
    const token=++sequence;
    stop();
    const next=readRoute();
    const prev=document.body.dataset.mode;
    if(selected || next.entry || !canMove() || covered() || next.view===prev ||
       root.classList.contains('eclipse')){
      render();
      return;
    }
    if(!document.startViewTransition){
      render();
      resolve(main,260,.4);
      return;
    }
    const order=['map','posters',...sections.map(g=>g.id),'life'];
    root.toggleAttribute('data-reverse',order.indexOf(next.view)<order.indexOf(prev));
    root.classList.add('changing-scene');
    const current=transition=document.startViewTransition(()=>{if(sequence===token)render()});
    current.ready.catch(()=>{});
    const release=()=>{
      if(current===transition){
        transition=null;
        root.classList.remove('changing-scene');
        root.removeAttribute('data-reverse');
      }
    };
    current.finished.then(release,release);
  };
  function stop(){
    if(transition){
      transition.skipTransition();
      transition=null;
      root.classList.remove('changing-scene');
      root.removeAttribute('data-reverse');
    }
    settle();
  }
  for(const query of [quiet,paper])query.addEventListener('change',stop);
  document.addEventListener('visibilitychange',stop);
  window.addEventListener('beforeprint',stop);
  new MutationObserver(records=>{
    if(!canMove()||records.some(r=>r.attributeName==='data-theme'))stop();
  }).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']});
})();
