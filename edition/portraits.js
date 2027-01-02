// A print in the wall and the full-size plate share a first frame. In the
// reader, quiet mode and paper use the original high-resolution engraving.
;(() => {
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const paper=matchMedia('print');
  const still=plate=>asset('art/portrait-stills/'+plate+'.webp');
  const master=plate=>asset(plate==='p4'?'art/ornaments/whale.webp':'art/folio/'+plate+'.webp');
  const staticPage=()=>quiet.matches||paper.matches;

  window.portraitPlayer=(e,description)=>{
    const reader=description!==undefined;
    const alt=description||window.folioArt[e.plate]||
      (e.plate==='p4'?'An enormous whale rises out of the surf beside a tiny lighthouse.':e.art);
    const full=reader&&staticPage();
    const loading=reader?'fetchpriority="high"':'loading="lazy" decoding="async"';
    return `<span class="portrait-player" aria-busy="true"><img class="portrait-still${reader?'':' thumbnail'}" data-motion="${e.plate}" width="576" height="768" ${loading} ${full?'data-master':''} src="${full?master(e.plate):still(e.plate)}" alt="${escapeText(alt)}" draggable="false"></span>`;
  };

  function access(img){
    const player=img.parentElement;
    if(!player.closest('.full-plate'))return;
    const missing=player.hasAttribute('data-portrait-failed');
    const replay=!staticPage()&&!missing&&!player.hasAttribute('data-reel-failed')&&!img.hasAttribute('data-fallback');
    player.setAttribute('role',replay?'button':'img');
    if(replay)player.tabIndex=0;
    else player.removeAttribute('tabindex');
    player.setAttribute('aria-label',missing?'Illustration unavailable':(replay?'Replay animation. ':'')+img.alt);
  }

  // Register listeners before the first visit, including direct links. A
  // failed thumbnail can still show its master and vice versa. Try once.
  function loaded({target:img,type}){
    if(!img.matches?.('.portrait-still')||!img.isConnected)return;
    const player=img.parentElement;
    if(type==='error'&&!img.hasAttribute('data-fallback')){
      img.setAttribute('data-fallback','');
      img.src=img.hasAttribute('data-master')?still(img.dataset.motion):master(img.dataset.motion);
      return;
    }
    player.toggleAttribute('data-portrait-failed',type==='error');
    player.removeAttribute('aria-busy');
    access(img);
  }
  for(const type of ['load','error'])document.addEventListener(type,loaded,true);

  window.syncPortrait=img=>{
    const full=staticPage();
    if(img.hasAttribute('data-master')!==full&&!img.hasAttribute('data-fallback')){
      img.toggleAttribute('data-master',full);
      img.parentElement.setAttribute('aria-busy','true');
      img.src=full?master(img.dataset.motion):still(img.dataset.motion);
    }
    access(img);
  };
})();
