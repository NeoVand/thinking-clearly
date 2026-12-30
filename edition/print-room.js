// The poster on the easel and the saved PNG are the same 2:3 impression.
// Draw only the current sheet, from the artwork and fonts already on the page.
;(() => {
  const magnify = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22M10 6.8V13.2M6.8 10H13.2"/></svg>';
  const save = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2V15M6.5 10L12 15.5 17.5 10M3 15.5V21H21V15.5"/></svg>';
  const local = location.protocol === 'file:' && !window.resolvePlate;
  const palette = {
    marigold:'#ffce1c', rose:'#fab3a4', straw:'#feebc9', cyan:'#9bcee5',
    vermilion:'#c52a0c', marine:'#04585c', midnight:'#0d2639'
  };
  const carbon = '#181309', ivory = '#fff2d6';

  // Test the possible breaks in a short quotation. Fit the actual ink, not
  // the character count. Avoid ending the first line on a stranded article.
  function setQuote(c, text) {
    const words = text.split(' ');
    const font = size => {
      c.font = 'italic 765 '+size+'px News, Georgia, serif';
      c.letterSpacing = -size*.013+'px';
    };
    font(100);
    let best;
    function measure(lines) {
      const widths = lines.map(s=>c.measureText(s).width);
      const widest = Math.max(...widths);
      const size = Math.min(145,76500/widest,245/lines.length);
      let score = size * (.75+.25*Math.min(...widths)/widest);
      for (const line of lines.slice(0,-1)) {
        if (/\b(a|an|the|to|for|of|in|I)$/i.test(line)) score*=.78;
        if (/[.!?]$/.test(line)) score*=1.15;
      }
      if (!best || score > best.score) best = {score, lines, size};
    }
    measure([text]);
    for (let a=1; a<words.length; a++) {
      const first = words.slice(0,a).join(' ');
      measure([first, words.slice(a).join(' ')]);
      for (let b=a+1; b<words.length; b++) {
        measure([first, words.slice(a,b).join(' '), words.slice(b).join(' ')]);
      }
    }
    const {lines,size} = best;
    font(size);
    // Some glyphs, including the dollar sign, rise above the capital line.
    const metrics=lines.map(s=>c.measureText(s));
    const step=Math.max(size,...metrics.slice(1).map((m,i)=>
      metrics[i].actualBoundingBoxDescent+m.actualBoundingBoxAscent+5));
    const start=1017-(lines.length-1)*step/2;
    lines.forEach((s,i)=>c.fillText(s,450,start+i*step+size*.285,765));
  }
  function imprint(c, entry, number) {
    c.fillStyle = carbon;
    c.textAlign = 'left';
    c.font = '800 31px AlegreyaSC, Georgia, serif';
    c.letterSpacing = '1px';
    c.fillText(entry.family,35,1310);
    c.textAlign = 'right';
    c.fillText('Nº '+String(number).padStart(2,'0'),865,1310);
    c.letterSpacing = '-1.5px';
    c.font = 'italic 700 35px Print, Georgia, serif';
    c.textAlign = 'center';
    c.fillText('Second Look',484,1312);
    c.fill(new Path2D('M212 1300L289 1299L315 1300L289 1301Z M688 1300L611 1299L585 1300L611 1301Z'));
    // An open, engraved eye, fixed at the optical centre of the imprint.
    c.translate(352,1301);
    c.lineWidth=3.4;
    c.stroke(new Path2D('M-24 0Q0 -26 24 0Q0 26 -24 0ZM-23 -11L-26 -14M-15 -15L-17 -20M-7 -18L-8 -22M0 -18V-24M7 -18L8 -22M15 -15L17 -20M23 -11L26 -14'));
    for (const [x,y,r,ink] of [[0,0,11,carbon],[0,0,9,'#ce321c'],[0,0,5.8,carbon],[2.5,-2.8,2.1,ivory]]) {
      c.fillStyle=ink; c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fill();
    }
  }
  async function engrave(canvas, entry) {
    const image = new Image();
    const plate = entry.plate;
    image.src = asset('art/'+(String(plate).startsWith('p')?'prints/':'press-')+plate+'.webp');
    const paper = new Image();
    paper.src = asset('art/ornaments/paper.webp');
    await Promise.all([
      image.decode(), paper.decode().catch(()=>{}),
      ...['italic 765 100px News','italic 700 35px Print','800 42px AlegreyaSC'].map(f=>document.fonts.load(f).catch(()=>{}))
    ]);
    if (!canvas.isConnected) return;
    canvas.width=1800; canvas.height=2700;
    const c=canvas.getContext('2d');
    c.scale(2,2);
    const ink=posterInk(entry);
    const letter=['marine','midnight','vermilion'].includes(ink)?ivory:carbon;
    c.fillStyle=ivory;
    c.fillRect(0,0,900,1350);
    c.fillStyle=palette[ink];
    c.fillRect(32,32,836,1226);
    c.imageSmoothingQuality='high';
    c.drawImage(image,32,32,836,836);
    c.lineWidth=3;
    c.strokeStyle=carbon;
    c.strokeRect(32,32,836,1226);
    c.lineWidth=1.5;
    c.stroke(new Path2D('M32 868H868'));
    c.strokeRect(25,25,850,1240);
    c.strokeStyle=letter;
    c.fillStyle=letter;
    c.textAlign='center';
    setQuote(c,entry.thought);
    c.fill(new Path2D('M86 1157L402 1155L434 1157L402 1159Z M814 1157L498 1155L466 1157L498 1159Z M450 1146Q451 1156 466 1157Q451 1158 450 1168Q449 1158 434 1157Q449 1156 450 1146Z'));
    c.letterSpacing='2.2px';
    const title = entry.name.toUpperCase();
    c.font='800 47px AlegreyaSC, Georgia, serif';
    const size=Math.min(47,47*751/c.measureText(title).width);
    c.font='800 '+size+'px AlegreyaSC, Georgia, serif';
    c.fillText(title,450,1205+size*.31,750);
    c.save(); imprint(c,entry,wall.indexOf(entry)+1); c.restore();
    if (paper.naturalWidth) {
      c.globalCompositeOperation='multiply';
      c.globalAlpha=.64;
      c.drawImage(paper,0,0,900,1350);
    }
  }

  let room;
  window.previewPoster = (entry, opener=document.activeElement) => {
    if (room?.open || document.body.dataset.mode!=='posters') return;
    const entries=wallEntries();
    let position=entry?entries.indexOf(entry):page*wallSize(false);
    if(position<0 || position>=entries.length) return;
    const viewer=document.createElement('dialog');
    room=viewer;
    viewer.className='print-room';
    viewer.setAttribute('aria-label','Poster preview');
    viewer.innerHTML=`
      <div class="press-tools">
        <button type="button" data-turn="-1" aria-label="Previous poster">${inkIcon('back')}</button>
        <span class="print-count"></span>
        <button type="button" data-turn="1" aria-label="Next poster">${inkIcon('next')}</button>
        <button type="button" autofocus class="print-close" aria-label="Close preview">${inkIcon('close')}</button>
      </div>
      <div class="print-easel" aria-busy="true"></div>
      <div class="print-actions">
        <a class="print-read">Read the idea ${inkIcon('next')}</a>
        <button type="button" class="print-save">${save}${local?'Print poster':'Download PNG'}</button>
      </div>
      <span class="print-status sr" role="status" aria-atomic="true"></span>`;
    const easel=viewer.querySelector('.print-easel');
    const download=viewer.querySelector('.print-save');
    const read=viewer.querySelector('.print-read');
    const status=viewer.querySelector('.print-status');
    const count=viewer.querySelector('.print-count');
    const close=()=>viewer.close();
    // Give the browser back the full-resolution bitmap on every page turn.
    // A single sheet can occupy nearly 19 MiB of canvas memory on a phone.
    function discard(sheet) {
      sheet.remove();
      sheet.width=0;
    }
    let pending;
    const failure=message=>{
      status.textContent=message;
      status.classList.remove('sr');
    };
    async function display(step) {
      position=(position+step+entries.length)%entries.length;
      const e=entries[position];
      count.textContent=(position+1)+' of '+entries.length;
      read.href=pathFor(e);
      status.classList.add('sr');
      status.textContent=e.name+', '+count.textContent;
      const sheet=document.createElement('canvas');
      pending?.remove();
      pending=sheet;
      sheet.hidden=true;
      sheet.setAttribute('role','img');
      sheet.setAttribute('aria-label',e.name+'. '+e.thought+' '+e.art);
      easel.setAttribute('aria-busy','true');
      download.setAttribute('aria-disabled','true');
      easel.append(sheet);
      try {
        await engrave(sheet,e);
        if(!sheet.isConnected) return;
        pending=null;
        if(easel.firstElementChild!==sheet)discard(easel.firstElementChild);
        sheet.hidden=false;
        easel.setAttribute('aria-busy','false');
        download.removeAttribute('aria-disabled');
      } catch {
        if(!sheet.isConnected)return;
        pending=null;
        easel.querySelectorAll('canvas').forEach(discard);
        easel.setAttribute('aria-busy','false');
        failure('This print didn’t load. Try the next poster or reopen this one.');
      }
    }
    for(const b of viewer.querySelectorAll('[data-turn]')) b.onclick=()=>display(Number(b.dataset.turn));
    viewer.querySelector('.print-close').onclick=close;
    read.onclick=e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey) close();
    };
    viewer.onclick=e=>{if(e.target===viewer) close()};
    const keys=e=>{
      if(!viewer.open)return;
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.metaKey||e.altKey) return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
        e.preventDefault();
        display(e.key==='ArrowRight'?1:-1);
      }
    };
    window.addEventListener('keydown',keys,true);
    let touch;
    viewer.ontouchstart=e=>{
      e.stopPropagation();
      touch=e.touches.length===1 && easel.contains(e.target)?e.touches[0]:null;
    };
    viewer.ontouchend=e=>{
      e.stopPropagation();
      if(!touch) return;
      const finger=e.changedTouches[0],dx=finger.clientX-touch.clientX,dy=finger.clientY-touch.clientY;
      touch=null;
      if(Math.abs(dx)>Math.max(48,2*Math.abs(dy)))display(dx<0?1:-1);
    };
    download.onclick=()=>{
      if(download.hasAttribute('aria-disabled'))return;
      if(local)return window.print();
      const sheet=easel.firstElementChild;
      const filename='second-look-'+entries[position].id+'.png';
      download.setAttribute('aria-disabled','true');
      function finish(blob){
        // Saving can finish after the reader has already turned the page.
        if(sheet.isConnected && !pending){
          download.removeAttribute('aria-disabled');
          if(!blob)failure('The image couldn’t be saved. Please try again.');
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
      easel.querySelectorAll('canvas').forEach(discard);
      viewer.remove();
      if(room===viewer)room=null;
      if(opener?.isConnected && !document.querySelector('dialog[open]'))opener.focus({preventScroll:true});
    };
    window.addEventListener('hashchange',close,{once:true});
    document.body.append(viewer);
    viewer.showModal();
    display(0);
  };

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
