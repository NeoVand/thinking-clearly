// Let the paper stay under the reader's fingers. Only the sky has depth.
;(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('dialog');
  let layers=[], frame=0, timestamp=0, x=0,y=0,tx=0,ty=0;
  function paint(t){
    frame=0;
    const ease=1-Math.exp(-Math.min(t-timestamp,50)/165);
    timestamp=t;
    x+=(tx-x)*ease;
    y+=(ty-y)*ease;
    if(Math.abs(tx-x)+Math.abs(ty-y)<.01){x=tx;y=ty}
    else frame=requestAnimationFrame(paint);
    layers.forEach((el,i)=>{
      const scale=1+(i>>1)*.66;
      el.style.setProperty('--x',(x*scale).toFixed(2)+'px');
      el.style.setProperty('--y',(y*scale).toFixed(2)+'px');
    });
  }
  function shift(a=0,b=0){
    if(!layers.length)return;
    tx=a;ty=b;
    if(!frame){timestamp=performance.now();frame=requestAnimationFrame(paint)}
  }
  function sync(){
    cancelAnimationFrame(frame);
    frame=x=y=tx=ty=0;
    for(const layer of layers)layer.removeAttribute('style');
    layers=[];
    if(!reduced.matches&&!dialog.open&&!document.hidden&&document.documentElement.dataset.motion==='on')
      layers=[...document.querySelectorAll('.sky .mist')].filter(el=>el.offsetWidth);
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
      shift((.5-e.clientX/innerWidth)*13,(.5-e.clientY/innerHeight)*8);
  },{passive:true});
  document.addEventListener('pointerleave',()=>shift());
  window.addEventListener('blur',()=>shift());
})();
