// The print is the moving part. Its link stays in place, including the
// bottom edge where the pointer can move between reading and printing.
;(()=>{
  const root=document.documentElement, main=document.querySelector('main');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let current,frame,point;
  const available=()=>!reduce.matches && root.dataset.motion==='on' && !document.hidden;

  function reset(){
    cancelAnimationFrame(frame);
    frame=null;
    if(!current)return;
    current.removeAttribute('data-lift');
    current.style.removeProperty('--lean');
    current.style.removeProperty('--tip');
    current=null;
  }
  function light(){
    frame=null;
    if(!current?.isConnected || !available())return reset();
    const b=current.getBoundingClientRect();
    // Measure the still link, never the tilting sheet. Clamp the inclination
    // at the edges so walking down the labels can't lever a print too far.
    const slope=f=>Math.min(1,Math.max(-1,2*f-1)).toFixed(3);
    current.style.setProperty('--lean',slope((point.x-b.x)/b.width));
    current.style.setProperty('--tip',slope((point.y-b.y)/b.height));
    current.setAttribute('data-lift','');
  }
  function follow(e){
    if(e.pointerType==='touch'||!available()||e.buttons)return;
    const link=e.target.closest?.('.broadside');
    if(link!==current){
      reset();
      current=link;
    }
    if(!current)return;
    point=e;
    if(frame==null)frame=requestAnimationFrame(light);
  }
  main.addEventListener('pointerover',follow);
  main.addEventListener('pointermove',follow,{passive:true});
  main.addEventListener('pointerout',e=>{
    if(current && (!(e.relatedTarget instanceof Node)||!current.contains(e.relatedTarget)))reset();
  });
  for(const event of ['pointercancel','blur','resize','beforeprint','pagehide'])
    window.addEventListener(event,reset);
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',reset);
  // A modal makes the gallery inert. Reset after the old impression has
  // been captured so it can start its flight at the exact angle of the lift.
  new MutationObserver(reset).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']});
  new MutationObserver(reset).observe(main,{childList:true});
})();
