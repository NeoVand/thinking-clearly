// The back of the turned corner must fit below or beside the last line.
// Measure once on entry, never on each pointer move or animation frame.
;(()=>{
  const main=document.querySelector('main');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let current;

  function fit(link){
    const sheet=link.querySelector('.impression').getBoundingClientRect();
    const text=document.createRange();
    text.selectNodeContents(link.querySelector('.caption.concise'));
    // Allow for the curved tip and its contact shadow, including the
    // landscape posters whose caption runs alongside the engraving.
    let width=Math.min(52,sheet.width*.14,sheet.height*.13);
    for(const line of text.getClientRects()){
      const right=sheet.right-line.right-4;
      const bottom=sheet.bottom-line.bottom-5;
      width=Math.min(width,Math.max(right/.85,bottom/.68));
    }
    link.style.setProperty('--curl-size',Math.max(0,Math.floor(width))+'px');
  }
  function reset(){
    if(current)current.removeAttribute('data-lift');
    current=null;
  }
  function enter(e){
    if(e.pointerType==='touch'||reduce.matches||document.hidden||e.buttons)return;
    const link=e.target.closest?.('.broadside');
    if(!link||(e.relatedTarget instanceof Node && link.contains(e.relatedTarget)))return;
    if(link!==current)fit(link);
    if(e.type==='focusin')return;
    reset();
    current=link;
    current.setAttribute('data-lift','');
  }
  main.addEventListener('pointerover',enter);
  main.addEventListener('focusin',enter);
  main.addEventListener('pointerout',e=>{
    if(current && !(e.relatedTarget instanceof Node && current.contains(e.relatedTarget)))reset();
  });
  for(const event of ['pointercancel','blur','beforeprint','pagehide'])
    window.addEventListener(event,reset);
  window.addEventListener('resize',()=>{
    if(current)fit(current);
    const focus=main.querySelector('.broadside:focus-visible');
    if(focus && focus!==current)fit(focus);
  });
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',reset);
  new MutationObserver(reset).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']});
  new MutationObserver(reset).observe(main,{childList:true});
})();
