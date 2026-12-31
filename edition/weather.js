// The wind is CSS. Only update the parallax targets while the pointer moves,
// letting each cloud's transition supply its own weight and settling time.
;(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('dialog');
  // Maximum excursions as percentages of the sky. The upper bank needs
  // very little vertical travel to stay clear of both the rule and lettering.
  const depth=[[.56,.17],[.72,.23],[.81,.51],[.69,.42],[1.24,.64],[1.02,.73]];
  let layers=[],frame=0,x=0,y=0;
  function paint(){
    frame=0;
    for(const {el,dx,dy} of layers){
      el.style.setProperty('--x',(x*dx).toFixed(2)+'px');
      el.style.setProperty('--y',(y*dy).toFixed(2)+'px');
    }
  }
  function shift(a=0,b=0){
    if(!layers.length)return;
    // A captured pointer can be dragged beyond the viewport.
    x=Math.max(-1,Math.min(1,a));
    y=Math.max(-1,Math.min(1,b));
    if(!frame)frame=requestAnimationFrame(paint);
  }
  // Knock each medallion out of the cloud layer once per layout. This also
  // keeps a still frame and its moving, transparent overlay on the same paper.
  function clearPrints(){
    const drift=document.querySelector('.sky .drift');
    if(!drift)return;
    const sky=drift.getBoundingClientRect();
    const holes=Array.from(document.querySelectorAll('.door .cameo'),el=>{
      const r=el.getBoundingClientRect();
      const x=r.x-sky.x+r.width/2,y=r.y-sky.y+r.height/2;
      return `radial-gradient(circle ${r.width*.56}px at ${x}px ${y}px,transparent 86%,#000)`;
    });
    // Broad, shallow curves leave a channel of sky between rows while
    // protecting the first and last letters as the lines rewrap.
    for(const el of document.querySelectorAll('.door .legend')){
      const r=el.getBoundingClientRect();
      const x=r.x-sky.x+r.width/2,y=r.y-sky.y+r.height/2;
      holes.push(`radial-gradient(ellipse ${r.width*2}px ${r.height*.56+2}px at ${x}px ${y}px,transparent 92%,#000)`);
    }
    drift.style.maskImage=holes.join(',');
  }
  const layout=new ResizeObserver(clearPrints);
  function sync(){
    cancelAnimationFrame(frame);
    frame=0;
    for(const {el} of layers){
      el.style.removeProperty('--x');
      el.style.removeProperty('--y');
    }
    layers=[];
    const sky=document.querySelector('.compass .sky');
    layout.disconnect();
    if(!sky)return;
    layout.observe(sky);
    document.querySelectorAll('.compass .door,.cameo,.door .legend').forEach(el=>layout.observe(el));
    clearPrints();
    const still=dialog.open||document.hidden||reduced.matches||document.documentElement.dataset.motion!=='on';
    sky.toggleAttribute('data-still',still);
    if(still)return;
    const w=sky.clientWidth/100,h=sky.clientHeight/100;
    sky.querySelectorAll('.mist').forEach((el,i)=>{
      if(el.offsetWidth)layers.push({el,dx:w*depth[i][0],dy:h*depth[i][1]});
    });
  }
  const observer=new MutationObserver(sync);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  observer.observe(document.querySelector('main'),{childList:true});
  observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',sync);
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='touch'&&layers.length)
      shift(1-2*e.clientX/innerWidth,1-2*e.clientY/innerHeight);
  },{passive:true});
  document.addEventListener('pointerleave',()=>shift());
  window.addEventListener('blur',()=>shift());
  sync();
})();
