// A single reader preference. A link may also preview either edition without
// overwriting the visitor's preference until they choose it themselves.
;(()=>{
 const root=document.documentElement,button=document.getElementById('theme');
 const quiet=matchMedia('(prefers-reduced-motion:reduce)');
 const key='second-look.theme';
 let preview=new URLSearchParams(location.search).get('theme'),current,pending;
 if(!['light','dark'].includes(preview))preview=null;
 root.toggleAttribute('data-local-files',location.protocol==='file:'&&!window.resolvePlate);

 // Choose the right printing before attaching a picture. Keep the same image
 // element and aspect ratio when switching, even in the self-contained file.
 const editions={
  'atelier/solar-eye':['sidereal-eye',534,1050,'(max-width: 925px) 43vw, 33vw',534],
  'ornaments/shore':['coast'],
  'atelier/map-sunset':['moonrise',1080,2172,'100vw',1120],
  'atelier/map-title':['lettering',520,1110,'(max-width:550px) 47vw, 30vw',512],
  'atelier/mist0':['mist'],'atelier/mist1':['cirrus'],'atelier/mist2':['wisp']
 };
 const horizons=new Map(sequence.map(({family},i)=>['atelier/horizon-'+family.toLowerCase(),i]));
 // Keep the stacked title only where a portrait composition fits.
 const handset=matchMedia('(width < 480px), (max-width: 680px) and (aspect-ratio < 4/5)');
 // These engravings carry their own transparency, including in the offline
 // edition where blob URLs do not identify the active rendition.
 const sideways=matchMedia('(min-width:510px) and (max-width:960px) and (max-height:500px) and (orientation:landscape)');
 const square=matchMedia('(460px <= width <= 680px) and (height > 500px) and (min-aspect-ratio:11/20), (400px <= width < 510px) and (min-aspect-ratio:7/10)');
 const phoneMap=window.phoneMap=matchMedia('(max-width:680px),'+sideways.media);
 // The pocket chart includes its own title and horizon. Keep the unused
 // plates in the layout for rotation and the reflection canvas, with no I/O.
 // A former srcset density can round a single blank pixel down to zero
 // on rotation. Give the clear plate a nonzero size at every density.
 const blank="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='32'%20height='32'/%3E";
 function source(id,theme){
   if(id==='pocket-chart'){
     if(!phoneMap.matches)return {src:blank};
     return {src:asset('art/phone/'+(theme==='dark'?'star':'sun')+(sideways.matches?'scape':square.matches?'chart-wide':'chart')+'.webp')};
   }
   if(phoneMap.matches){
     if(id==='atelier/map-title'||id==='atelier/map-sunset')return {src:blank};
   }
   if(id.startsWith('frontispieces/')){
     const format=handset.matches?'-small':'';
     return {src:asset('art/'+id+format+(theme==='dark'?'-night':'-day')+'.webp')};
   }
   if(horizons.has(id)){
     const print=theme==='dark'?'night':'shore';
     return {src:asset((phoneMap.matches?'art/phone/':'art/')+'print-house/'+print+'-'+horizons.get(id)+'.webp')};
   }
   if(id.startsWith('press-map')){
     const path=theme==='dark'?id.replace('press-map','press-night'):id;
     return {src:asset((phoneMap.matches?'art/phone/':'art/')+path+'.webp')};
   }
   const [name,small,large,sizes,daySize]=editions[id]||[];
   const night=theme==='dark'&&name;
   const path=night?'nocturne/'+name:id;
   if(phoneMap.matches && (id.startsWith('atelier/mist')||id==='ornaments/shore')){
     return {src:asset('art/phone/'+path+'.webp')};
   }
   const file=suffix=>asset('art/'+path+suffix+'.webp');
   const src=file('');
   if(!small||(!night&&!daySize))return {src};
   return {sizes,srcset:file('-small')+' '+(night?small:daySize)+'w, '+src+' '+large+'w',src};
 }
 window.sceneSource=id=>'data-scene="'+id+'" '+Object.entries(source(id,root.dataset.theme)).map(([k,v])=>k+'="'+v+'"').join(' ');
 // Use the same responsive source as bookTitle, even if the reader changed
 // the theme or rotated the device while looking at the category list.
 window.warmChapter=id=>Object.assign(new Image(),{fetchPriority:'low'},source('frontispieces/'+id,root.dataset.theme));

 // Browsers retain the previous pixels until a replacement is decoded.
 // A daylight print has a white base, a night print a black one. Never blend
 // old ink into the opposite paper, even if the new scene takes seconds.
 document.addEventListener('load',event=>{
   const el=event.target;
   if(!el.matches?.('img[data-waiting]')||!el.complete||!el.naturalWidth)return;
   el.removeAttribute('data-waiting');
 },true);
 function refresh(theme){
  const dark=theme==='dark';
  if(root.dataset.theme!==theme)root.dataset.theme=theme;
  button.setAttribute('aria-pressed',String(dark));
  button.title=dark?'Switch to daylight':'Switch to night';
  root.style.colorScheme=theme;
  root.style.backgroundColor=dark?'#081624':'';
  document.querySelector('meta[name="theme-color"]').content=dark?'#081624':'#fffcef';
  const visible=[];
  for(const img of document.querySelectorAll('img[data-scene]')){
    const next=source(img.dataset.scene,theme);
    if(img.getAttribute('src')===next.src)continue;
    if(img.matches('.cameo img')){
      const i=img.dataset.motion.slice(3);
      img.alt=(dark?nightSubjects:mapSubjects)[i];
    }
    img.setAttribute('data-waiting','');
    if(img.hasAttribute('srcset')&&!next.srcset){img.removeAttribute('srcset');img.removeAttribute('sizes')}
    Object.assign(img,next);
    const rect=img.getBoundingClientRect();
    if(rect.height&&rect.bottom>0&&rect.top<innerHeight&&!document.querySelector('dialog[open]'))visible.push(img.decode());
  }
  return Promise.allSettled(visible);
 }
 refresh(root.dataset.theme);
 handset.addEventListener('change',()=>refresh(root.dataset.theme));
 phoneMap.addEventListener('change',()=>refresh(root.dataset.theme));
 square.addEventListener('change',()=>refresh(root.dataset.theme));
 sideways.addEventListener('change',()=>refresh(root.dataset.theme));
 function choose(){
  const theme=(pending||root.dataset.theme)==='dark'?'light':'dark';
  preview=null;
  try{localStorage.setItem(key,theme)}catch{}
  if(new URLSearchParams(location.search).has('theme')){
    const url=new URL(location.href);url.searchParams.delete('theme');
    history.replaceState(history.state,'',url);
  }
  current?.skipTransition();
  pending=null;
  if(!document.startViewTransition||quiet.matches||root.dataset.motion!=='on'){
   current=null;
   root.classList.remove('eclipse');
   refresh(theme);
   return;
  }
  const box=button.getBoundingClientRect();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)));
  root.style.setProperty('--eclipse-origin',x+'px '+y+'px');
  root.style.setProperty('--eclipse-radius',radius+'px');
  root.classList.add('eclipse');
  // A bounded wait lets a cold cache catch up without trapping a slow reader.
  pending=theme;
  const transition=document.startViewTransition(()=>{
    if(transition!==current)return;
    pending=null;
    return Promise.race([refresh(theme),new Promise(done=>setTimeout(done,165))]);
  });
  transition.ready.catch(()=>{});
  current=transition;
  const release=()=>{
   if(transition===current){
    current=null;
    root.classList.remove('eclipse');
    root.style.removeProperty('--eclipse-origin');
    root.style.removeProperty('--eclipse-radius');
   }
  };
  transition.finished.then(release,release);
 }
 // If the pointer rests on the switch, fetch only the alternate scenery
 // for this screen. Don't preload any GIFs or compete with a metered link.
 let timer;
 function prepare(){
   clearTimeout(timer);
   const network=navigator.connection;
   if(network?.saveData||/2g/.test(network?.effectiveType)||window.resolvePlate)return;
   timer=setTimeout(()=>{
     if(document.querySelector('dialog[open]')||current)return;
     const next=root.dataset.theme==='dark'?'light':'dark',seen=new Set();
     for(const img of document.querySelectorAll('img[data-scene]')){
       const id=img.dataset.scene;
       if(seen.has(id)||img.getBoundingClientRect().top>=innerHeight)continue;
       seen.add(id);
       Object.assign(new Image(),{fetchPriority:'low'},source(id,next));
     }
   },120);
 }
 button.addEventListener('pointerenter',prepare);
 button.addEventListener('pointerleave',()=>clearTimeout(timer));
 button.addEventListener('click',()=>{clearTimeout(timer);choose()});
 window.addEventListener('storage',e=>{
   if(preview||e.storageArea!==localStorage||(e.key!==key&&e.key!==null))return;
   refresh(e.newValue==='dark'?'dark':'light');
 });
 const stop=()=>current?.skipTransition();
 window.addEventListener('hashchange',stop);
 quiet.addEventListener('change',stop);
 new MutationObserver(()=>{if(root.dataset.motion==='off')stop()})
   .observe(root,{attributes:true,attributeFilter:['data-motion']});
})();
