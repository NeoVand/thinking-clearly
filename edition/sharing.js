// Share a stable public address, including from a saved offline copy.
// No platform widgets or connections are needed to open the chooser.
;(() => {
  const home='https://neovand.github.io/thinking-clearly/';
  const encode=encodeURIComponent;
  const marks={
    copy:'M8 8.2 11.8 4.4Q17.3-1.4 21.3 3.2Q25.3 7.4 20 12.2L16.1 16.1 14.1 14.1 18.3 10Q21.6 6.9 19.2 5.1Q17.1 2.9 13.8 6.4L10 10.3Z M16 15.8 12.1 19.6Q6.9 25.2 2.7 21Q-1.6 16.7 4.1 11.6L8 7.8 10 9.9 5.6 14Q2.6 17 4.8 19Q7 21 10.2 17.6L14.1 13.7Z M6.9 15 15.1 6.9 17.1 9 9 17.1Z',
    email:'M1 4 23 4.2 22.7 20 1.4 20.2Z M4.8 6.4 12 12.5 19.6 6.4Z M3.6 9 3.7 17.5 20.3 17.4 20.4 8.9 12 15.8Z',
    x:'M2 2H8.5L13 8.5 18.8 2H21.6L14.3 10.3 22 22H15.5L10.3 14.4 3.7 22H.9L9 12.6ZM5.8 4 16.7 20H18.2L7.4 4Z',
    linkedin:'M2 9H6V22H2ZM4 2A2.36 2.36 0 1 0 4 6.72A2.36 2.36 0 1 0 4 2ZM9 9H13V10.8Q14.5 8.5 17.1 8.5Q22 8.5 22 14V22H18V15Q18 12 15.7 12Q13 12 13 15V22H9Z',
    facebook:'M14.8 23V13.3H18L18.7 9.4H14.8V7Q14.7 4.7 17.1 4.7H19V1.3Q17.6 1 15.9 1Q10.1 1 10.1 6.7V9.4H6.5V13.3H10.1V23Z',
    whatsapp:'M1 23 2.7 17.3A10.8 10.8 0 1 1 6.4 21.5ZM4 20 6.6 19.3A8.7 8.7 0 1 0 5 17ZM7.4 7Q8.2 6.2 9.5 6.7L10.7 9.4Q10.9 10 9.6 11Q11.3 13.9 13.8 14.3L15.2 12.8 18.2 14.1Q18.3 17.2 15.3 17.2Q9 16.5 6.8 10Q6.3 8.3 7.4 7Z',
    close:'M4.4 2.7 12 10.2 19.8 2.6 21.5 4.5 13.9 12 21.5 19.5 19.7 21.4 11.9 13.9 4.4 21.6 2.5 19.7 10.1 12 2.5 4.6Z'
  };
  const mark=name=>`<svg class="ink-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="${marks[name]}"/></svg>`;
  const publicURL=e=>e.exampleURL||home+'ideas/'+encode(e.slug)+'/'+(e.noteSlug?encode(e.noteSlug)+'/':'');

  const trigger=document.getElementById('share');
  const kit=trigger.closest('.share-kit'), notice=kit.querySelector('.share-notice');
  const shareMark=`<svg class="ink-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path class="send-arrow" d="M11 1.1Q12 .2 13 1.1L19.4 7.5 17.1 9.6 13.5 5.5 13.3 15 10.5 15 10.7 5.5 6.7 9.6 4.6 7.6Z"/>
    <path d="M2.1 10.6 5.1 10.4 4.9 19.6 19.2 19.5 19 10.6 21.9 10.5 22.1 20.8Q22 22 20.5 22.2L3.6 22.4Q2 22.3 2 20.6Z"/>
  </svg>`;
  trigger.innerHTML=shareMark;
  let entry,noticeTimer,revision=0;

  // One masthead travels between the gallery and the article dialog. A
  // clipboard request or device share can finish after the reader moves on.
  window.syncShare=(idea,example=-1)=>{
    close();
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
    const action=(key,label)=>`<button type="button" data-share="${key}">${key==='share'?shareMark:mark(key)}${label}</button>`;
    return `<section class="share-options" id="share-options" aria-labelledby="share-title">
      <div class="share-heading">
        <h2 id="share-title">${trigger.title}</h2>
        <button type="button" data-share="close" aria-label="Close sharing">${mark('close')}</button>
      </div>
      <p class="share-name">${escapeText(e.name)}</p>
      <div class="share-links">
        ${action('copy','Copy link')}
        ${networks.map(([key,label,href])=>`<a href="${escapeText(href)}" target="_blank" rel="noopener noreferrer">${mark(key)}${label}</a>`).join('')}
      </div>
      ${typeof navigator.share==='function'?action('share','Share via device'):''}
      <p class="share-status" role="status"></p>
    </section>`;
  }

  function close(restore=false){
    revision++;
    clearTimeout(noticeTimer);
    notice.textContent='';
    if(entry)trigger.setAttribute('aria-expanded','false');
    else trigger.removeAttribute('aria-expanded');
    trigger.removeAttribute('aria-controls');
    kit.querySelector('.share-options')?.remove();
    if(restore)trigger.focus({preventScroll:true});
  }
  function show(html){
    kit.insertAdjacentHTML('beforeend',html);
    trigger.setAttribute('aria-controls','share-options');
    trigger.setAttribute('aria-expanded','true');
  }
  function manualCopy(url){
    if(!entry)show(`<section class="share-options" id="share-options" aria-labelledby="share-title">
      <div class="share-heading">
        <h2 id="share-title">Copy this link</h2>
        <button type="button" data-share="close" aria-label="Close sharing">${mark('close')}</button>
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
      options.querySelector('.share-status').textContent='Link copied';
      options.scrollTop=options.scrollHeight;
    }else{
      notice.textContent='Link copied';
      clearTimeout(noticeTimer);
      noticeTimer=setTimeout(()=>{notice.textContent=''},2400);
    }
  }

  // Keep the main share sheet pointed at the illustrated chapter. The
  // bibliography has its own link that lands on the expanded research.
  window.studyLinkButton=e=>`<button type="button" class="copy-study" data-study="${e.slug}">${mark('copy')}<span aria-live="polite">Copy link to notes</span></button>`;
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
