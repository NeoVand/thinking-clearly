// Share a stable public address, including from a saved offline copy.
// No platform widgets or connections are needed to open the chooser.
;(() => {
  const home='https://neovand.github.io/thinking-clearly/';
  const encode=encodeURIComponent;
  const engraving=paths=>`<svg class="ink-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill-rule="evenodd">${paths}</svg>`;
  const linked=engraving(`
    <g fill="none" stroke-width="2.35" stroke-linecap="round">
      <path class="link-upper" stroke="var(--ink)" d="M9.9 6.6 13 3.5a5.3 5.3 0 0 1 7.5 7.5l-3.1 3.1"/>
      <path class="link-lower" stroke="var(--red)" d="M14.1 17.4 11 20.5A5.3 5.3 0 0 1 3.5 13l3.1-3.1"/>
      <path stroke="currentColor" d="M8.4 15.6 15.6 8.4"/>
    </g>`);
  const envelope=engraving(`
    <path d="M.9 4.9Q.9 3.8 2.2 3.8H21.8Q23.1 3.8 23.1 4.9V19Q23.1 20.2 21.8 20.2H2.2Q.9 20.2.9 19ZM3.9 5.6 12 12.2 20.1 5.6ZM2.8 7.1V17.2L8.3 11.7ZM21.2 7.1 15.7 11.7 21.2 17.2ZM3.7 18.4H20.3L14.5 12.7 12 14.6 9.5 12.7Z"/>
    <circle fill="var(--red)" cx="12" cy="12.9" r="2.65"/>
    <path fill="#ffdda2" d="M10.2 12.8Q10.4 11.1 12.2 11.3Z"/>`);
  const tick=inkIcon('check');
  // Keep the destinations in their own recognizable silhouettes. Align the
  // wordmarks on the same optical centre as the envelope and chain.
  const marks={
    x:'M1.5 2.2H7.9L13.6 9.8 20.3 2.2H22.5L14.6 11.1 22.5 21.8H16.1L10 13.6 2.7 21.8H.5L9 12.2ZM4.6 3.8 16.9 20.2H19.4L7.1 3.8Z',
    linkedin:'M2.5 8.8H6.4V21.8H2.5ZM4.45 2.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 1 0 0-4.6ZM9.1 8.8H12.9V10.6H13Q14.1 8.45 16.85 8.45C20.8 8.45 21.6 10.9 21.6 14.5V21.8H17.6V15.3C17.6 13.5 17.55 11.8 15.5 11.8Q13.1 11.8 13.1 15.1V21.8H9.1Z',
    facebook:'M14 22.2V13.3H17.3L17.9 9.6H14V7.1Q14 5 16.2 5H18V1.9Q16.6 1.6 15 1.6C11.7 1.6 9.8 3.5 9.8 6.9V9.6H6.3V13.3H9.8V22.2Z',
    whatsapp:'M1.15 22.85 2.7 17.2A10.6 10.6 0 1 1 6.65 21.2ZM3.8 20.25 6.9 19.44A8.8 8.8 0 1 0 4.6 16.95ZM7.1 7.75Q7.7 6.65 8.45 6.65H9.05Q9.45 6.65 9.65 7.1L10.7 9.65Q10.85 10.05 10.2 10.8L9.7 11.4Q11.2 14.05 13.95 14.85L15.15 13.4Q15.4 13.1 15.9 13.3L18.45 14.5Q18.55 17.6 15.4 17.6C11.45 17.3 4.65 11.2 7.1 7.75Z'
  };
  const mark=name=>engraving(`<path d="${marks[name]}"/>`);
  const publicURL=e=>e.exampleURL||home+'ideas/'+encode(e.slug)+'/'+(e.noteSlug?encode(e.noteSlug)+'/':'');

  const trigger=document.getElementById('share');
  const kit=trigger.closest('.share-kit'), notice=kit.querySelector('.share-notice');
  const shareMark=engraving(`
    <g class="send-arrow">
      <path fill="var(--send-ink,currentColor)" d="M12 .7 19.6 9.3 13.35 6.65 13 16.4 12 17.4 11 16.4 10.65 6.65 4.4 9.3Z"/>
      <path fill="var(--send-cut,currentColor)" d="M12 .7 19.6 9.3 13.35 6.65 12 14.7Z"/>
    </g>
    <path d="M2.15 10.3 5.8 11.5 4.9 12.65V19.65Q12 20 19.1 19.65V12.65L18.2 11.5 21.85 10.3 21.45 20.6Q21.4 22 19.9 22.1Q12 22.55 4.1 22.1Q2.6 22 2.55 20.6Z"/>`);
  trigger.innerHTML=shareMark;
  let entry,noticeTimer,revision=0;

  // One masthead travels between the gallery and the article dialog. A
  // clipboard request or device share can finish after the reader moves on.
  window.syncShare=(idea,example=-1)=>{
    close(false,true);
    entry=example<0?idea:{
      name:idea.cases[example][0],line:idea.line,
      exampleURL:home+'#examples/'+encode(idea.slug)+'/case-'+(example+1)
    };
    trigger.title=example>=0?'Share this example':idea?'Share this idea':'Share this page';
    trigger.setAttribute('aria-label',trigger.title);
    if(idea)trigger.setAttribute('aria-expanded','false');
    else trigger.removeAttribute('aria-expanded');
  };

  function panel(e){
    const url=publicURL(e),title=e.name+' — Second Look',message=e.name+'\n'+e.line;
    const networks=[
      ['email','Email','mailto:?subject='+encode(title)+'&body='+encode(e.line+'\n\n'+url)],
      ['whatsapp','WhatsApp','https://wa.me/?text='+encode(message+'\n'+url)],
      ['linkedin','LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+encode(url)],
      ['facebook','Facebook','https://www.facebook.com/sharer/sharer.php?u='+encode(url)],
      ['x','Post on X','https://twitter.com/intent/tweet?url='+encode(url)+'&text='+encode(message)]
    ];
    const action=(key,label)=>`<button type="button" data-share="${key}">${key==='share'?shareMark:linked}${label}</button>`;
    return `<section class="share-options" id="share-options" aria-labelledby="share-title">
      <div class="share-heading">
        <h2 id="share-title">${trigger.title}</h2>
        <button type="button" data-share="close" aria-label="Close sharing">${inkIcon('close')}</button>
      </div>
      <p class="share-name">${escapeText(e.name)}</p>
      <div class="share-links">
        ${action('copy','Copy link')}
        ${networks.map(([key,label,href])=>`<a href="${escapeText(href)}" target="_blank" rel="noopener noreferrer">${key==='email'?envelope:mark(key)}${label}</a>`).join('')}
      </div>
      ${typeof navigator.share==='function'?action('share','Share via device'):''}
      <p class="share-status" role="status"></p>
    </section>`;
  }

  function close(restore=false,navigating=false){
    revision++;
    clearTimeout(noticeTimer);
    notice.textContent='';
    if(entry)trigger.setAttribute('aria-expanded','false');
    else trigger.removeAttribute('aria-expanded');
    trigger.removeAttribute('aria-controls');
    const options=kit.querySelector('.share-options');
    if(options){
      if(navigating||kit.closest('[hidden]'))options.remove();
      else retireSurface(options);
    }
    if(restore)trigger.focus({preventScroll:true});
  }
  function show(html){
    kit.querySelector('[data-retiring]')?.remove();
    kit.insertAdjacentHTML('beforeend',html);
    trigger.setAttribute('aria-controls','share-options');
    trigger.setAttribute('aria-expanded','true');
  }
  function manualCopy(url){
    if(!entry)show(`<section class="share-options" id="share-options" aria-labelledby="share-title">
      <div class="share-heading">
        <h2 id="share-title">Copy this link</h2>
        <button type="button" data-share="close" aria-label="Close sharing">${inkIcon('close')}</button>
      </div>
    </section>`);
    const options=kit.querySelector('.share-options');
    const status=options.querySelector('.share-status');
    if(status)status.textContent='Copy the selected link';
    let field=options.querySelector('input');
    if(!field){
      field=document.createElement('input');
      field.type='url';
      field.value=url;
      field.readOnly=true;
      field.setAttribute('aria-label',entry?.exampleURL?'Link to this example':entry?'Link to this idea':'Link to this page');
      options.append(field);
    }
    field.focus();
    field.select();
  }

  async function send(action){
    const stamp=++revision;
    const url=entry?publicURL(entry):home+backURL();
    const options=kit.querySelector('.share-options');
    if(action==='share'&&typeof navigator.share==='function'){
      const payload=entry?{title:entry.name+' — Second Look',text:entry.line,url}:{title:document.title,url};
      try{
        await navigator.share(payload);
        if(stamp===revision)close(true);
        return;
      }catch(error){
        if(stamp!==revision||error.name==='AbortError')return;
        if(options){
          options.querySelector('.share-status').textContent='Device sharing is unavailable. Try Copy link.';
          return;
        }
      }
    }
    try{
      await navigator.clipboard.writeText(url);
    }catch{
      if(stamp===revision)manualCopy(url);
      return;
    }
    if(stamp!==revision)return;
    if(options){
      options.querySelector('input')?.remove();
      options.querySelector('.share-status').innerHTML=tick+'Link copied';
      options.scrollTop=options.scrollHeight;
    }else{
      notice.innerHTML=tick+'Link copied';
      clearTimeout(noticeTimer);
      noticeTimer=setTimeout(()=>{notice.textContent=''},2400);
    }
  }

  // Keep the main share sheet pointed at the illustrated chapter. The
  // bibliography has its own link that lands on the expanded research.
  window.studyLinkButton=e=>`<button type="button" class="copy-study" data-study="${e.slug}">${linked}<span aria-live="polite">Copy link to notes</span></button>`;
  async function copyStudy(button){
    const url=home+'#posters/'+encode(button.dataset.study)+'/research';
    try{
      await navigator.clipboard.writeText(url);
      const label=button.querySelector('span');
      label.textContent='Link copied';
      setTimeout(()=>{label.textContent='Copy link to notes'},2500);
    }catch{
      if(!button.isConnected)return;
      const field=document.createElement('input');
      field.type='url';
      field.value=url;
      field.readOnly=true;
      field.className='study-url';
      field.setAttribute('aria-label','Link to these research notes');
      button.replaceWith(field);
      field.focus();
      field.select();
      field.addEventListener('blur',()=>field.replaceWith(button),{once:true});
    }
  }

  const expanded=()=>trigger.getAttribute('aria-expanded')==='true';
  document.addEventListener('click',event=>{
    const study=event.target.closest('.copy-study');
    if(study)return copyStudy(study);
    if(!kit.contains(event.target)){
      if(expanded()||notice.textContent)close();
      return;
    }
    const button=event.target.closest('button');
    if(!button)return;
    if(button===trigger){
      if(expanded())return close(true);
      if(!entry)return send('share');
      show(panel(entry));
      // Request a preview only on the published origin and only on demand.
      if(!entry.exampleURL&&location.href.startsWith(home)&&matchMedia('(min-height:680px)').matches){
        const label=kit.querySelector('.share-name');
        label.classList.add('preview-slot');
        const image=new Image(1200,630);
        image.alt=entry.name+' — '+entry.line;
        image.className='share-preview';
        image.onload=()=>label.replaceWith(image);
        image.onerror=()=>label.classList.remove('preview-slot');
        image.src=publicURL(entry)+'card.jpg';
      }
      if(event.detail===0)kit.querySelector('[data-share="copy"]').focus({preventScroll:true});
    }else if(button.dataset.share==='close')close(true);
    else if(button.dataset.share)send(button.dataset.share);
  });
  document.addEventListener('focusin',event=>{
    // Safari can refocus the enclosing dialog on pointer-down on a button.
    // Wait for the actual click before deciding whether it landed outside.
    if(expanded()&&!kit.contains(event.target)&&event.target!==kit.closest('dialog'))close();
  });
  document.addEventListener('keydown',event=>{
    if(!expanded())return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight')event.stopPropagation();
    if(event.key==='Escape'){
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
  },true);
})();
