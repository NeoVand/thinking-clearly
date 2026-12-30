// The reader changes pages synchronously. Only the ink travels, so the new
// controls and the Back button always work, even halfway through a turn.
;(() => {
  const root=document.documentElement;
  const sheet=document.querySelector('dialog');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const print=matchMedia('print');
  const card='.cut, .broadside, .vignette, .link-idea';
  const moving=new Map();
  const ease='cubic-bezier(.22,.74,.22,1)';
  let pressed=null,hot=null,timer;

  function motion(){
    if(quiet.matches||print.matches||document.hidden||!Element.prototype.animate)return false;
    // On a direct link the first spread mounts just before motion.js starts.
    if(root.dataset.motion)return root.dataset.motion==='on';
    try{return localStorage.getItem('second-look.motion')!=='off'}catch{return true}
  }
  function play(el,frames,ms,delay=0,done=()=>{},curve=ease){
    const a=el.animate(frames,{duration:ms,delay,easing:curve,fill:'backwards'});
    a.id='second-look-turn';
    const finish=()=>{if(moving.delete(a))done()};
    a.onfinish=a.oncancel=finish;
    moving.set(a,finish);
  }
  function settle(){
    for(const [a,finish] of moving){a.cancel();finish()}
  }
  for(const mq of [quiet,print])mq.addEventListener('change',settle);
  new MutationObserver(records=>{
    if(!motion()||records.some(r=>r.attributeName==='data-theme'))settle();
  }).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme']});
  document.addEventListener('visibilitychange',settle);
  window.addEventListener('resize',settle);

  // Warm one relevant portrait after deliberate intent. A sweep of the mouse
  // across a shelf shouldn’t start a download for every print it crosses.
  function intent(event){
    const link=event.target.closest?.(card+', .paging a, .read-on a:last-child');
    if(!link||event.relatedTarget instanceof Node&&link.contains(event.relatedTarget))return;
    clearTimeout(timer);
    if(event.type==='pointerout'||event.type==='focusout'||event.pointerType==='touch')return;
    const network=navigator.connection;
    if(network?.saveData||/2g/.test(network?.effectiveType)||window.resolvePlate||!navigator.onLine)return;
    timer=setTimeout(()=>{
      const e=lookup[link.hash.split('/')[1]];
      if(!e||e.id==='gambler'||!link.isConnected||document.hidden)return;
      const file=e.id==='inattentional-blindness'?'ornaments/whale':'folio/'+e.plate;
      hot=new Image();
      hot.fetchPriority='low';
      hot.src=asset('art/'+file+'.webp');
    },145);
  }
  for(const event of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(event,intent);
  document.addEventListener('click',event=>{
    // Search suggestions close on selection. Capture their geometry before
    // the list disappears, for both a tap and an Enter key selection.
    const link=event.target.closest?.(card+', .finder a[role=option]');
    pressed=link&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&motion()
      ?{id:link.hash.split('/')[1],from:thumb(link)}:null;
  },true);

  // Use the existing square study while the portrait decodes. The preview
  // lives in the portrait’s final space and cannot change the page geometry.
  function develop(plate,entry){
    if(!plate)return;
    const source=plate.style.backgroundImage.replace(/^url\(["']?|["']?\)$/g,'');
    const small=sheet.querySelector('.margin-print img');
    const mark=()=>window.familyIcon(entry.family);
    const fallback=()=>{
      if(!small.isConnected)return;
      small.parentElement.innerHTML=mark();
    };
    if(small.complete&&!small.naturalWidth)fallback();
    else small.addEventListener('error',fallback,{once:true});
    const image=hot?.getAttribute('src')===source?hot:new Image();
    hot=null;
    image.fetchPriority='high';
    if(!image.src)image.src=source;
    if(image.complete&&image.naturalWidth)return;
    const begin=performance.now();
    const proof=document.createElement('span');
    proof.className='ink-proof';
    proof.setAttribute('aria-hidden','true');
    proof.innerHTML=mark();
    plate.append(proof);
    const stamp=()=>{
      if(!proof.isConnected||!small.naturalWidth)return;
      proof.style.backgroundImage='url("'+small.src+'")';
      proof.classList.add('has-study');
      if(proof.classList.contains('only-study'))plate.setAttribute('aria-label',small.alt);
    };
    if(small.complete)stamp();
    else small.addEventListener('load',stamp,{once:true});
    const done=()=>{
      if(!sheet.open||!plate.isConnected){proof.remove();return}
      if(!image.complete||!image.naturalWidth){
        // Even offline the smaller, independently loaded drawing can stand in.
        plate.setAttribute('aria-label',small.naturalWidth?small.alt:'Illustration unavailable');
        proof.classList.add('only-study');
        return;
      }
      if(!motion()||performance.now()-begin<100){proof.remove();return}
      // The incoming portrait is on the page already. Lift the study from
      // its left edge so the two compositions never sit on top of each other.
      proof.style.opacity='0';
      const edge={maskImage:'linear-gradient(115deg,transparent 36%,black 60%)',maskSize:'345% 100%'};
      play(proof,[{...edge,maskPosition:'100% 0%',opacity:1},{opacity:1,offset:.8},
        {...edge,maskPosition:'0% 0%',opacity:0}],325,0,()=>proof.remove(),'cubic-bezier(.31,.12,.24,1)');
    };
    image.decode().then(done,done);
  }

  function picture(el){
    if(!el)return null;
    const box=el.getBoundingClientRect();
    if(!box.width||!box.height||box.bottom<12||box.top>innerHeight-12)return null;
    const still=el.querySelector('.ink-proof.has-study');
    const rejected=el.matches('img')&&el.complete&&!el.naturalWidth;
    if(rejected)return null;
    const src=el.matches('img')?'url("'+(el.currentSrc||el.src)+'")':(still||el).style.backgroundImage;
    return {box,src,el,portrait:el.matches('.full-plate')&&!still};
  }
  const thumb=link=>picture(link?.querySelector('img:not([data-playing])'));
  const hero=()=>sheet.querySelector('.full-plate,.die-game img');

  // Travel between the measured centers with a uniform scale. On the return
  // trip dissolve into the actual thumbnail, even for a case or poster.
  function fly(host,source,destination,retreat=false){
    const a=source.box,b=destination?.box;
    const paper=document.createElement('div');
    paper.className='turn-layer'+(source.portrait?' portrait':'')+(b?'':' dissolve');
    paper.inert=true;
    paper.setAttribute('aria-hidden','true');
    const stamp=({box,src},tag)=>{
      const ink=document.createElement(tag);
      Object.assign(ink.style,{left:box.x+'px',top:box.y+'px',width:box.width+'px',
        height:box.height+'px',backgroundImage:src});
      paper.append(ink);
      return ink;
    };
    const ink=stamp(source,'span');
    host.append(paper);
    if(!b){
      play(ink,[{opacity:1},{opacity:0}],128,0,()=>paper.remove(),'ease-in-out');
      return;
    }
    const tile=(retreat?destination:source).el.parentElement;
    const lift=tile?.isConnected;
    if(lift)tile.classList.add('turn-lift');
    const land=()=>{
      paper.remove();
      if(lift)tile.classList.remove('turn-lift');
    };
    const x=b.left-a.left+(b.width-a.width)/2,y=b.top-a.top+(b.height-a.height)/2;
    const scale=Math.min(b.width/a.width,b.height/a.height);
    const shift=(dx,dy,s)=>({transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+s+')'});
    const still={transform:'none'};
    if(retreat){
      const seal=stamp(destination,'i');
      const curve='cubic-bezier(.32,.05,.19,1)';
      play(ink,[still,shift(x,y,scale)],262,0,land,curve);
      play(ink,[{opacity:1},{opacity:0}],108,41);
      play(seal,[shift(-x,-y,1/scale),still],262,0,undefined,curve);
      play(seal,[{opacity:0},{opacity:1}],87,58);
    }else{
      play(ink,[still,shift(x,y,scale)],295,0,land,'cubic-bezier(.17,.72,.19,1)');
      play(ink,[{opacity:1},{opacity:0}],102,126,undefined,'ease-in-out');
    }
  }

  function washIn(){
    sheet.classList.add('turn-open');
    const folio=sheet.querySelector('.folio');
    play(folio,[{opacity:0},{opacity:1}],156,0,()=>sheet.classList.remove('turn-open'));
  }
  function washOut(travel){
    const veil=document.createElement('div');
    veil.className='turn-veil';
    veil.setAttribute('aria-hidden','true');
    veil.inert=true;
    if(scrollY>0)veil.style.top='0';
    document.body.append(veil);
    play(veil,[{opacity:travel ? .96 : .54},{opacity:0}],travel?237:152,0,()=>veil.remove(),'ease-in-out');
  }
  function typeset(selector,x,y,delay,duration=250){
    const el=sheet.querySelector(selector);
    if(el)play(el,[{opacity:0,transform:'translate3d('+x+'px,'+y+'px,0)'},{opacity:1,transform:'none'}],duration,delay);
  }

  window.beginTurn=(last,next)=>{
    clearTimeout(timer);
    settle();
    const picked=pressed;
    pressed=null;
    if(!last&&!next)return;
    const same=last&&last===next;
    const before=last&&motion()?picture(hero()):null;
    const from=next&&picked?.id===next.id?picked.from:null;
    const back=last&&sheet.querySelector('.paging a')?.hash.split('/')[1]===next?.id;
    return ()=>{
      if(next)develop(sheet.querySelector('.full-plate'),next);
      if(same||!motion())return;
      if(!next){
        const tile=[...main.querySelectorAll(card)].find(a=>a.hash.split('/')[1]===last.id);
        const origin=thumb(tile);
        washOut(before&&origin);
        if(before)fly(document.body,before,origin,true);
        return;
      }
      // A return from a recommendation lands on the selected illustration,
      // not at the beginning of the previous article.
      if(document.activeElement.matches('.link-idea')){
        const target=thumb(document.activeElement);
        if(before&&target)fly(sheet,before,target,true);
        return;
      }
      const scene=document.activeElement.closest('.case');
      if(scene){
        const target=thumb(scene);
        if(from&&target)fly(sheet,from,target);
        typeset('.case:focus-within .case-text',0,9,0);
        return;
      }
      const incoming=hero();
      const dest=picture(incoming);
      const shared=from&&dest;
      const direction=last&&!shared?(back?-1:1):0;
      if(!last)washIn();
      if(shared)fly(sheet,from,dest);
      else if(before)fly(sheet,before);
      if(dest){
        const shift=direction*Math.min(55,dest.box.width*.14);
        const start=direction?'translate3d('+shift+'px,0,0)':'scale(.94)';
        play(incoming,[{opacity:0,transform:start},{opacity:1,transform:'none'}],shared?231:292,shared?119:before?55:0);
      }
      const offset=direction*17,lead=shared||!last?48:0;
      typeset('.folio-chapter',offset,5,lead+8,185);
      typeset('.first h1',offset,10,lead+22);
      typeset('.first>p',offset,8,lead+56);
      typeset('.glance',offset,6,lead+84);
      typeset('.lessons',offset,8,lead+68);
      typeset('.casebook',offset,7,lead+101);
    };
  };
  sheet.addEventListener('click',e=>{
    if(!e.isTrusted||!e.target.closest('.turn-scene')||!motion())return;
    const second=sheet.querySelector('.other-scene');
    typeset(second?'.case:last-child':'.case:first-child',second?10:-10,0,0,185);
  });
})();
