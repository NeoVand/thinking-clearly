// Draw at print resolution only on request. Zooming never rerasterizes a plate.
;(() => {
  const magnify = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22M10 6.8V13.2M6.8 10H13.2"/></svg>';
  const save = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2V15M6.5 10L12 15.5 17.5 10M3 15.5V21H21V15.5"/></svg>';
  const printer = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8V2H18V8M6 17H2V8H22V17H18M6 13H18V22H6ZM18 10.5H19"/></svg>';
  const local = location.protocol==='file:' && !window.resolvePlate;
  const ink = '#20170e', red = '#a72b13', stock = '#fff4da';
  const fonts = ['italic 765 100px News','italic 700 35px Print','800 42px AlegreyaSC',
    '500 36px News','735 64px Print'];
  async function load(path) {
    const image = new Image();
    image.src = asset('art/'+path+'.webp');
    try{
      await image.decode();
    }catch(error){
      // One failed request should not cost the reader a whole sheet. Use
      // a fresh URL once, since the browser may have cached a broken image.
      const retry=new URL(image.src);
      if(!/^https?:$/.test(retry.protocol))throw error;
      retry.searchParams.set('retry','1');
      image.src=retry.href;
      await image.decode();
    }
    return image;
  }
  function surface(canvas,width,height,scale,paper) {
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    const c = canvas.getContext('2d',{alpha:false});
    if(!c)throw Error('Insufficient canvas space');
    c.fillStyle=stock;
    c.fillRect(0,0,canvas.width,canvas.height);
    c.save();
    c.globalCompositeOperation='multiply';
    c.globalAlpha=.75;
    c.fillStyle=c.createPattern(paper,'repeat');
    c.fillRect(0,0,canvas.width,canvas.height);
    c.restore();
    c.scale(scale,scale);
    c.imageSmoothingQuality='high';
    c.textAlign='center';
    return c;
  }
  function type(c,face,size,spacing=0) {
    c.font=face.replace('*',size+'px')+', Georgia, serif';
    c.letterSpacing=spacing*size+'px';
  }
  // Choose actual line breaks in the loaded font. Keep a short pronoun or
  // article with its noun, and favor lines of similar optical weight.
  function lettering(c,text,x,y,width,height,face,maximum,lines,leading,tracking=0) {
    const words=text.split(' ');
    for(let size=maximum;size>=10;size--){
      type(c,face,size,tracking);
      const rows=Math.min(lines,Math.floor((height-size)/(size*leading))+1);
      const fits=new Map([[0,{words:[],score:0}]]);
      for(let i=0;i<words.length;i++){
        const start=fits.get(i);
        if(!start||start.words.length>=rows)continue;
        for(let j=i+1;j<=words.length;j++){
          const phrase=words.slice(i,j).join(' ');
          const w=c.measureText(phrase).width;
          if(w>width)break;
          const orphan=j<words.length&&/\b(a|an|on|for|the|to|of|in|I|we)$/i.test(phrase);
          const score=start.score+1+(1-w/width)**2+(orphan ? .12 : 0);
          if(!fits.has(j)||score<fits.get(j).score)fits.set(j,{words:[...start.words,phrase],score});
        }
      }
      const result=fits.get(words.length)?.words;
      if(!result)continue;
      const metrics=result.map(line=>c.measureText(line));
      const step=Math.max(size*leading,...metrics.slice(1).map((m,i)=>
        metrics[i].actualBoundingBoxDescent+m.actualBoundingBoxAscent+size*.07));
      const h=metrics[0].actualBoundingBoxAscent+metrics.at(-1).actualBoundingBoxDescent+step*(result.length-1);
      if(h>height)continue;
      const first=y-h/2+metrics[0].actualBoundingBoxAscent;
      result.forEach((line,i)=>c.fillText(line,x,first+i*step));
      return result.length;
    }
    throw Error('Text did not fit the print');
  }
  function signature(c,x,y,size){
    c.save();
    type(c,'italic 700 * Print',size,-.045);
    c.fillStyle=ink;
    const width=c.measureText('Second Look').width;
    c.fillText('Second Look',x+size*.86,y+size*.34);
    c.translate(x-width/2-size*.06,y+size*.07);
    c.scale(size/35,size/35);
    c.lineWidth=3.5;
    c.strokeStyle=ink;
    c.stroke(new Path2D('M-24 0Q0 -26 24 0Q0 26 -24 0ZM-23 -11L-26 -14M-15 -15L-17 -20M-7 -18L-8 -22M0 -18V-24M7 -18L8 -22M15 -15L17 -20M23 -11L26 -14'));
    for(const [cx,cy,r,color] of [[0,0,11,ink],[0,0,9,'#ce321c'],[0,0,5.8,ink],[2.5,-2.8,2.1,stock]]) {
      c.fillStyle=color;c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.fill();
    }
    c.restore();
  }
  async function single(canvas,e,paper) {
    const {ready,plan,draw}=window.posterPage;
    await ready();
    if(!canvas.isConnected)return;
    const sheet=plan(e);
    canvas.setAttribute('aria-label',[e.name,...e.aliases,e.art,e.thought,e.idea,...e.cases.flatMap(c=>c.slice(0,2)),
      e.history,e.note,e.question,e.action].join(' '));
    await draw(surface(canvas,960,1440,2.5,paper),sheet,load);
  }

  // The six chapter engravings carry the hierarchy without a ruled grid.
  // Multiply the cuts into the stock so their hand-hatched edges show.
  function panel(c,g,index,banner,ornament,art){
    const x=826+(index%3)*1574,y=index<3?390:3050;
    // Keep the zoom target with the engraving it describes. Fractions work
    // at both the print resolution and the smaller mobile backing size.
    c.canvas.chapters.push({x:x/4800,y:(y+1320)/6000,w:1574/4800,h:2660/6000});
    c.save();
    c.globalCompositeOperation='multiply';
    c.drawImage(banner,x-752,y+20,1504,1504*banner.naturalHeight/banner.naturalWidth);
    type(c,'italic 765 * News',58,-.015);
    c.fillStyle=red;
    c.fillText(g.prompt,x,y+379);
    const gap=690-c.measureText(g.prompt).width/2;
    const flourish=Math.min(390,gap-34),rise=flourish*ornament.naturalHeight/ornament.naturalWidth;
    for(const direction of [-1,1]){
      c.save();
      c.translate(x+direction*(690-gap/2),y+360);
      c.scale(direction,1);
      c.drawImage(ornament,-flourish/2,-rise/2,flourish,rise);
      c.restore();
    }
    const rows=4, cols=Math.ceil(g.articles.length/rows);
    const stride=1504/cols;
    // Preserve each plate's natural proportions. The last nine cuts are
    // slightly taller and narrower than the originals.
    const height=425,pitch=560;
    let i=0;
    for(let row=0;row<rows;row++){
      const n=Math.ceil((g.articles.length-i)/(rows-row));
      const top=y+400+row*pitch;
      for(let col=0;col<n;col++,i++){
        const center=x+(col-(n-1)/2)*stride;
        const width=height*art[i].naturalWidth/art[i].naturalHeight;
        c.drawImage(art[i],center-width/2,top,width,height);
        c.fillStyle=ink;
        const entry=g.articles[i];
        // The guide links each print and both lines of type to its article.
        // Record the actual positions so its cover follows the print layout.
        c.canvas.plates.push({id:entry.id,x:center-stride/2,y:top-5,width:stride,height:pitch-8});
        const lines=lettering(c,entry.name,center,top+height+39,stride-10,65,'735 * Print',36,2,1.01,-.035);
        lettering(c,entry.line,center,top+height+(lines===1?89:99),stride-16,50,'500 * News',24,2,1.09,-.01);
      }
    }
    c.restore();
  }
  async function collection(canvas,paper,report) {
    // Stay below the smaller canvas limits of touch devices. Print directly
    // to one backing store and decode only one chapter at a time.
    const compact=matchMedia('(pointer: coarse)').matches || navigator.deviceMemory<4;
    const c=surface(canvas,4800,6000,compact?2/3:1,paper);
    canvas.plates=[];
    canvas.chapters=[];
    const [ship,lighthouse,shore]=await Promise.all(['ship','lighthouse','shore'].map(n=>load('ornaments/'+n)));
    if(!canvas.isConnected)return;
    c.save();
    c.globalCompositeOperation='multiply';
    c.drawImage(ship,111,-13,1272,424);
    c.drawImage(lighthouse,3417,-13,1272,424);
    // Let the foreground rocks bleed off the paper below the last row.
    c.drawImage(shore,0,5610,4800,489);
    c.restore();
    signature(c,2400,157,224);
    c.fillStyle=red;
    lettering(c,'An illustrated guide to '+atlas.length+' thinking traps',2400,323,2010,98,'italic 765 * News',82,1,1,-.02);
    for(const [index,g] of sections.entries()){
      report(g.family);
      const [banner,ornament,...art]=await Promise.all([
        load('frontispieces/'+g.id+'-day'),load('print-house/ornament-'+index),
        // The sheet has 440px slots. Avoid decoding 96 full-page portraits.
        ...g.articles.map(e=>load('sheet/'+e.plate))
      ]);
      if(!canvas.isConnected)return;
      panel(c,g,index,banner,ornament,art);
    }
  }

  // Adjust the displayed size only. Keep the part under the pointer steady
  // while zooming, and support native scrolling on touch screens.
  function loupe(viewer,easel,full){
    const minus=viewer.querySelector('.zoom-out');
    const plus=viewer.querySelector('.zoom-in');
    const fit=viewer.querySelector('.zoom-fit');
    const original=()=>easel.querySelector('.print-original:not([hidden])');
    const proof=document.createElement('canvas');
    proof.className='screen-proof';
    proof.setAttribute('role','img');
    const visible=()=>proof.isConnected?proof:original();
    const limit=full?18:5;
    let zoom=1,fillWidth=false,chapter=null;
    // WebKit can drop fine strokes when scaling a 6,000px print directly
    // to a small viewport. Halve in stages, then fit the physical pixels.
    function show(sheet,width) {
      const pixels=Math.round(width*devicePixelRatio);
      const small=pixels<sheet.width*.45;
      sheet.classList.toggle('offscreen',small);
      if(!small){
        proof.remove();
        proof.width=0;
        sheet.style.width=width+'px';
        return;
      }
      if(proof.previousElementSibling!==sheet||proof.width!==pixels){
        proof.width=pixels;
        proof.height=Math.round(pixels*sheet.height/sheet.width);
        const c=proof.getContext('2d',{alpha:false});
        c.imageSmoothingQuality='high';
        let source=sheet,w=sheet.width,h=sheet.height;
        if(w>pixels*2){
          const scratch=document.createElement('canvas');
          scratch.width=Math.ceil(w/2);
          scratch.height=Math.ceil(h/2);
          const step=scratch.getContext('2d',{alpha:false});
          if(step){
            step.imageSmoothingQuality='high';
            while(w>pixels*2 && w>1){
              const half=Math.ceil(w/2),height=Math.ceil(h/2);
              step.drawImage(source,0,0,w,h,0,0,half,height);
              source=scratch;
              w=half;
              h=height;
            }
          }
        }
        c.drawImage(source,0,0,w,h,0,0,proof.width,proof.height);
        if(source!==sheet)source.width=0;
        proof.setAttribute('aria-label',sheet.getAttribute('aria-label'));
        sheet.after(proof);
      }
      proof.style.width=width+'px';
    }
    function size(to,x,y){
      const sheet=original();
      if(!sheet)return;
      const frame=easel.getBoundingClientRect();
      const box=visible().getBoundingClientRect();
      const available=easel.clientWidth-12;
      const width=Math.min(available,(easel.clientHeight-6)*sheet.width/sheet.height);
      const wide=available/width;
      chapter=typeof to==='object'?to:null;
      if(chapter)to=Math.min(wide/chapter.w,(easel.clientHeight-8)*sheet.width/(sheet.height*width*chapter.h));
      const left=(x ?? frame.left+easel.clientWidth/2);
      const top=(y ?? frame.top+easel.clientHeight/2);
      const u=(left-box.left)/box.width,v=(top-box.top)/box.height;
      fillWidth=to==='width';
      zoom=Math.min(limit,Math.max(1,fillWidth?wide:to));
      viewer.classList.toggle('enlarged',zoom>1);
      show(sheet,width*zoom);
      const resized=visible().getBoundingClientRect();
      easel.scrollBy({left:resized.left+(chapter?.x??u)*resized.width-left,
        top:resized.top+(chapter?.y??v)*resized.height-top,behavior:'instant'});
      minus.disabled=zoom===1;
      plus.disabled=zoom===limit;
      const canWiden=zoom===1&&wide>1.02;
      fit.disabled=zoom===1&&!canWiden;
      fit.textContent=canWiden?'Width':zoom===1?'100%':'Fit';
      fit.title=canWiden?'Fit poster to width':'Fit poster to screen';
      fit.setAttribute('aria-label',fit.title);
    }
    minus.onclick=()=>size(zoom/1.6);
    plus.onclick=()=>size(zoom*1.6);
    viewer.querySelectorAll('.print-chapters button').forEach((button,i)=>button.onclick=()=>{
      const target=original()?.chapters?.[i];
      if(target)size(target);
    });
    const reset=()=>size(1);
    fit.onclick=()=>size(zoom===1?'width':1);
    function start(){
      // The whole wall can be tiny in a wide window. Start at the masthead
      // with one vertical scroll. Fit and the 0 key still show the full sheet.
      size(full?'width':1);
      easel.scrollTo({left:0,top:0,behavior:'instant'});
    }
    let drag,moved;
    easel.onpointerdown=e=>{
      moved=false;
      if(zoom===1 || e.pointerType!=='mouse' || e.button!==0 || e.target!==visible())return;
      drag=[e.clientX+easel.scrollLeft,e.clientY+easel.scrollTop];
      e.target.setPointerCapture(e.pointerId);
    };
    easel.onpointermove=e=>{
      if(!drag)return;
      moved=true;
      easel.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY);
    };
    easel.onlostpointercapture=()=>{drag=null};
    easel.onclick=e=>{
      if(moved||e.target!==visible())return;
      // On phones, enlarge a whole chapter first. Tap again to read a print.
      if(full&&zoom===1&&easel.clientWidth<850){
        const r=e.target.getBoundingClientRect();
        const col=Math.floor(3*(e.clientX-r.left)/r.width);
        const chapters=original().chapters;
        const row=(e.clientY-r.top)/r.height>=chapters[3].y-chapters[3].h/2?1:0;
        size(chapters[row*3+Math.min(col,2)]);
        return;
      }
      const reading=full?3950:990;
      if(chapter&&!chapter.single){
        const r=e.target.getBoundingClientRect();
        const x=4800*(e.clientX-r.left)/r.width,y=6000*(e.clientY-r.top)/r.height;
        const cut=original().plates.find(p=>x>=p.x&&x<p.x+p.width&&y>=p.y&&y<p.y+p.height);
        if(cut){
          size({single:true,x:(cut.x+cut.width/2)/4800,y:(cut.y+cut.height/2)/6000,
            w:cut.width/4800,h:cut.height/6000});
          return;
        }
      }
      if(zoom===1||fillWidth||chapter&&!chapter.single)size(zoom*Math.max(1.5,reading/e.target.clientWidth),e.clientX,e.clientY);
      else size(full?'width':1,e.clientX,e.clientY);
    };
    const resize=new ResizeObserver(()=>{
      const atTop=easel.scrollTop===0;
      size(chapter||(fillWidth?'width':zoom));
      if(atTop&&!chapter)easel.scrollTop=0;
    });
    resize.observe(easel);
    return {start,reset,destroy:()=>resize.disconnect(),get zoom(){return zoom}};
  }

  let room;
  function open(entry,opener,full){
    if(room?.open)return;
    const entries=full?atlas:activeList;
    let position=entry?entries.indexOf(entry):0;
    if(position<0)return;
    const viewer=document.createElement('dialog');
    room=viewer;
    viewer.className='print-room'+(full?' collection-room':'');
    viewer.setAttribute('aria-label',full?'Collection poster preview':'Poster preview');
    const guide=full && document.querySelector('link[rel="alternate"][type="application/pdf"]');
    viewer.innerHTML=`
      <div class="press-tools">
        <div class="print-paging">
          ${full?'<span class="collection-title">All '+entries.length+' ideas</span>':
          '<button type="button" data-turn="-1" aria-label="Previous poster">'+inkIcon('back')+'</button><span class="print-count"></span><button type="button" data-turn="1" aria-label="Next poster">'+inkIcon('next')+'</button>'}
        </div>
        <div class="zoom-tools">
          <button type="button" class="zoom-out" aria-label="Zoom out" disabled>−</button>
          <button type="button" class="zoom-fit" aria-label="Fit poster to screen" title="Fit poster to screen" disabled>Fit</button>
          <button type="button" class="zoom-in" aria-label="Zoom in" disabled>+</button>
        </div>
        <button type="button" autofocus class="print-close" aria-label="Close preview">${inkIcon('close')}</button>
      </div>
      <div class="print-easel" aria-busy="true"></div>
      ${full?'<div class="print-chapters" role="group" aria-label="Zoom to a chapter">'+
        sections.map(g=>'<button type="button" disabled aria-label="Zoom to '+g.family+'">'+
          familyLabel(g.family)+'</button>').join('')+'</div>':''}
      <div class="print-actions">
        ${guide?'<a class="print-read guide-download" download>'+save+'<span>Guide PDF</span></a>':''}
        ${full?'':'<a class="print-read">Read the idea '+inkIcon('next')+'</a>'}
        <button type="button" class="print-paper" aria-label="Print poster" title="Print poster">${printer}<span>Print</span></button>
        ${local?'':'<button type="button" class="print-save">'+save+'Download PNG</button>'}
      </div>
      <span class="print-status sr" role="status" aria-atomic="true"></span>`;
    const easel=viewer.querySelector('.print-easel');
    const download=viewer.querySelector('.print-save');
    const read=viewer.querySelector('.print-read');
    if(guide){
      read.href=guide.href;
      read.title=guide.title;
      read.setAttribute('aria-label',guide.title);
    }
    const print=viewer.querySelector('.print-paper');
    const status=viewer.querySelector('.print-status');
    const count=viewer.querySelector('.print-count');
    const close=()=>viewer.close();
    const zoom=loupe(viewer,easel,full);
    const say=(message,visible=false)=>{
      status.textContent=message;
      status.classList.toggle('sr',!visible);
    };
    // Return each large bitmap to the browser on close or page turn.
    function discard(sheet){
      sheet.remove();
      sheet.width=0;
    }
    let pending;
    async function display(step){
      position=(position+step+entries.length)%entries.length;
      const e=full?null:entries[position];
      if(e){
        count.textContent=(position+1)+' of '+entries.length;
        read.href=pathFor(e);
      }
      if(pending)discard(pending);
      const sheet=pending=document.createElement('canvas');
      sheet.className='print-original';
      sheet.hidden=true;
      sheet.setAttribute('role','img');
      sheet.setAttribute('aria-label',full?'All '+entries.length+' ideas. '+
        sections.map(g=>g.family+'. '+g.articles.map(e=>e.name+'. '+e.line).join(' ')).join(' '):
        [e.name+'.',...e.aliases,e.art,e.thought,e.idea].join(' '));
      say('Setting the type…',!easel.childElementCount);
      easel.setAttribute('aria-busy','true');
      easel.append(sheet);
      print.disabled=true;
      if(download)download.disabled=true;
      try{
        const [paper]=await Promise.all([load('ornaments/paper'),...fonts.map(f=>document.fonts.load(f))]);
        if(!sheet.isConnected)return;
        if(full)await collection(sheet,paper,f=>say('Laying out '+f+'…',true));
        else await single(sheet,e,paper);
        if(!sheet.isConnected)return;
        pending=null;
        if(easel.firstElementChild!==sheet)discard(easel.firstElementChild);
        sheet.hidden=false;
        easel.setAttribute('aria-busy','false');
        print.disabled=false;
        if(download)download.disabled=false;
        viewer.querySelectorAll('.print-chapters button').forEach(b=>b.disabled=false);
        zoom.start();
        say(full?'Collection poster ready.':e.name+', '+count.textContent);
      }catch{
        if(!sheet.isConnected)return;
        pending=null;
        easel.querySelectorAll('canvas').forEach(discard);
        easel.setAttribute('aria-busy','false');
        say('The artwork couldn’t load. Please reopen this print to try again.',true);
      }
    }
    for(const b of viewer.querySelectorAll('[data-turn]'))b.onclick=()=>display(Number(b.dataset.turn));
    viewer.querySelector('.print-close').onclick=close;
    if(read)read.onclick=e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)close();
    };
    viewer.onclick=e=>{if(e.target===viewer||e.target===easel)close()};
    const keys=e=>{
      if(!viewer.open)return;
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='+'||e.key==='=')viewer.querySelector('.zoom-in').click();
      else if(e.key==='-')viewer.querySelector('.zoom-out').click();
      else if(e.key==='0')zoom.reset();
      else if(e.key.startsWith('Arrow')){
        e.preventDefault();
        const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
        const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
        if(zoom.zoom>1)easel.scrollBy(dx*120,dy*120);
        else if(dx&&!full)display(dx);
      }
    };
    window.addEventListener('keydown',keys,true);
    let touch;
    viewer.ontouchstart=e=>{
      e.stopPropagation();
      touch=!full&&zoom.zoom===1&&e.touches.length===1&&easel.contains(e.target)?e.touches[0]:null;
    };
    viewer.ontouchend=e=>{
      e.stopPropagation();
      if(!touch)return;
      const finger=e.changedTouches[0],dx=finger.clientX-touch.clientX,dy=finger.clientY-touch.clientY;
      touch=null;
      if(Math.abs(dx)>Math.max(48,2*Math.abs(dy)))display(dx<0?1:-1);
    };
    print.onclick=()=>window.print();
    if(download)download.onclick=()=>{
      const sheet=easel.querySelector('.print-original');
      const filename=full?'Second-Look.png':'second-look-'+entries[position].slug+'.png';
      download.disabled=true;
      function finish(blob){
        if(sheet.isConnected&&!pending){
          download.disabled=false;
          if(!blob)say('The image couldn’t be saved. Please try again.',true);
        }
        if(!blob)return;
        const link=document.createElement('a');
        link.download=filename;
        link.href=URL.createObjectURL(blob);
        (viewer.isConnected?viewer:document.body).append(link);
        link.click();
        link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      }
      try{sheet.toBlob(finish,'image/png')}catch{finish(null)}
    };
    viewer.onclose=()=>{
      window.removeEventListener('keydown',keys,true);
      window.removeEventListener('hashchange',close);
      zoom.destroy();
      easel.querySelectorAll('canvas').forEach(discard);
      viewer.remove();
      if(room===viewer)room=null;
      if(opener?.isConnected&&!document.querySelector('dialog[open]'))opener.focus({preventScroll:true});
    };
    window.addEventListener('hashchange',close,{once:true});
    document.body.append(viewer);
    viewer.showModal();
    display(0);
  }
  window.previewPoster=(entry,opener=document.activeElement)=>open(entry,opener,false);
  window.openCollectionPrint=(opener=document.activeElement)=>open(null,opener,true);

  // Pair each article and print action in reading and keyboard order.
  window.printButton = entry => `<button class="view-print" type="button"
    data-print="${entry.id}" aria-label="View print of ${entry.name}"
    aria-haspopup="dialog" title="Preview or save this poster">
    ${magnify}<span>View print</span>
  </button>`;
  document.getElementById('map-view').addEventListener('click',event=>{
    const opener=event.target.closest('[data-print]');
    if(opener)window.previewPoster(lookup[opener.dataset.print],opener);
  });
})();
