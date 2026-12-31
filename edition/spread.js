// The reading plate and the moving study have different compositions.
// Use a path in the local edition and the same drawing as a blob offline.
;(() => {
  const printURL = file => "url('"+asset('art/'+file+'.webp')+"')";
  // The full story and either example share their chapter's landscape.
  // Theme changes swap the impression in CSS without turning the page.
  const chapterInk = index =>
    `--day-horizon:${printURL('print-house/shore-'+index)};`+
    `--dusk-horizon:${printURL('print-house/night-'+index)};`+
    `--pocket-shore:${printURL('phone/print-house/shore-'+index)};`+
    `--pocket-night:${printURL('phone/print-house/night-'+index)};`+
    `--tailpiece:${printURL('print-house/ornament-'+index)};`;
  // Matte-free mobile prints stay transparent when a phone puts the
  // scrolling reader on a separate compositing layer. The original URLs
  // remain the desktop sources and the portable edition uses blob URLs.
  const pocket = (key,day,night) =>
    `--day-${key}:${printURL('phone/atelier/'+day)};--dusk-${key}:${printURL('phone/nocturne/'+night)};`;
  const spot = name=>{
    const night = 'reader-'+name;
    return `<img class="spot ${name}" src="${etching(name)}" style="${pocket('spot',name,night)}" alt="" aria-hidden="true">`;
  };
  const row = (symbol,title,text)=>`<div class="observation"><dt>${symbol}${title}</dt><dd>${escapeText(text)}</dd></div>`;

  function also(e) {
    const {title,links,alt}=window.essays[e.id];
    // The three crops share a single request. Each follows its own caption
    // when the reader reflows from a panorama into a narrow column.
    const src=asset('art/endings/'+e.id+'.webp');
    const prints=links.map(([id,stage,caption],i)=>{
      const target=lookup[id];
      const href=mode==='posters'||activeList.includes(target)?pathFor(target):'#'+slug(target.family)+'/'+id;
      return `<a class="link-idea" href="${href}" aria-labelledby="link-title-${i}" aria-describedby="link-note-${i}">
        <div class="story-third"><img src="${src}" alt="" width="1086" height="362" loading="lazy" decoding="async"></div>
        <div class="link-copy">
          <span class="moment">${escapeText(stage)}</span>
          <h3 id="link-title-${i}">${escapeText(target.name)}</h3>
          <p id="link-note-${i}">${escapeText(caption)}</p>
        </div>
      </a>`;
    }).join('');
    return `<section class="related" aria-labelledby="related-title">
      <span class="related-kicker">See also</span>
      <h2 id="related-title">${escapeText(title[0])} <i>${escapeText(title[1])}</i></h2>
      <div class="suggestions" role="group" aria-label="${escapeText(alt)}">${prints}</div>
    </section>`;
  }

  function comparison(e){
    const [question,trap,exception]=window.essays[e.id].pair;
    return `<section class="comparison" aria-labelledby="comparison-question">
      <div class="comparison-topic">
        <img src="${asset('art/contrasts/'+e.id+'.webp')}" alt="" width="298" height="298" loading="lazy" decoding="async">
        <h2 id="comparison-question">${escapeText(question)}</h2>
      </div>
      <div><h3>The trap</h3><p>${escapeText(trap)}</p></div>
      <div><h3>But sometimes…</h3><p>${escapeText(exception)}</p></div>
    </section>`;
  }

  function historyObject(e){
    const [,title]=window.essays[e.id].object;
    return `<button type="button" class="history-object" aria-haspopup="dialog"
      aria-label="View illustration, ${escapeText(title)}" title="${escapeText(title)}">
      <img width="298" height="298" alt="" class="object-ink" src="${asset('art/objects/'+e.id+'.webp')}">
      ${icon('search')}
    </button>`;
  }

  function studyObject(e){
    const [year,title,caption]=window.essays[e.id].object;
    // Put the work depicted here ahead of other milestones in the same history.
    const sources=[...e.historySources].sort(([a],[b])=>Number(b.includes(year))-Number(a.includes(year)));
    const view=document.createElement('dialog');
    view.className='object-view';
    view.setAttribute('aria-labelledby','object-caption');
    view.innerHTML=`<button type="button" aria-label="Close illustration" autofocus>${icon('close')}</button>
      <img width="298" height="298" src="${asset('art/objects/'+e.id+'.webp')}" alt="">
      <div class="object-label">Illustrated history · ${escapeText(year)}</div>
      <h2 id="object-caption">${escapeText(title)}</h2>
      <p>${escapeText(caption)}</p>
      <div class="object-references">${sources.map(([name,url])=>
        `<a href="${escapeText(url)}" target="_blank" rel="noreferrer">${escapeText(name)} ${icon('up')}</a>`).join('')}</div>`;
    document.body.append(view);
    const close=()=>view.close();
    view.querySelector('button').addEventListener('click',close);
    view.addEventListener('click',event=>{
      if(event.target!==view)return;
      const r=view.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();
    });
    window.addEventListener('hashchange',close,{once:true});
    view.addEventListener('close',()=>{
      window.removeEventListener('hashchange',close);
      view.remove();
    },{once:true});
    view.showModal();
  }

  function notes(e) {
    const references=new Map([...e.historySources,...e.sources].map(([name,url])=>[url,name]));
    return `<div class="folio-notes">
      <details>
        <summary>${spot('book')}Research notes</summary>
        <div class="citations">
          <p>${escapeText(e.note)}</p>
          <div>${[...references].map(([source,name])=>`<a href="${escapeText(source)}" target="_blank" rel="noreferrer">${escapeText(name)} ${icon('up')}</a>`).join('')}</div>
        </div>
      </details>
    </div>`;
  }

  function historyLinks(e){
    return e.historySources.map(([label,url],i,all)=>{
      const credit=label.match(/^([^,(]+?)(?:, .*?)? \((\d{4})\)/);
      const fallback=all.length>1?'Source '+(i+1):'Source';
      const author=label.split(/,| \(/)[0].replace(' and colleagues',' et al.')
        .replace('Stanford Encyclopedia of Philosophy','Stanford Encyclopedia')
        .replace('American Psychological Association','APA');
      const short=credit&&author.length<=24?author+' · '+credit[2]:
        author==='Stanford Encyclopedia'&&all.length>1&&all.every(([s])=>s.startsWith(author))?
          author+' · '+(i+1):author.length<26?author:fallback;
      return `<a href="${escapeText(url)}" target="_blank" rel="noreferrer"
        aria-label="${escapeText(label)}" title="${escapeText(label)}">${escapeText(short)}</a>`;
    }).join('');
  }

  function scenes(e) {
    return `<section class="casebook">
      <div class="case-title">
        <h2>In real life</h2>
        <button type="button" class="turn-scene" aria-label="Show second example">
          <span>1 / 2</span>${icon('next')}
        </button>
      </div>
      <div class="scenes" aria-live="polite" aria-atomic="true">
        ${e.cases.map(([title,story,alt],j)=>`<a class="case" href="${pathFor(e)}/case-${j+1}">
          <div class="case-print">${img(e.spots[j],alt)}</div>
          <div class="case-text"><h3>${escapeText(title)}</h3><p>${escapeText(story)}</p></div>
          <span class="open-scene">${spot('book')}Read the story</span>
        </a>`).join('')}
      </div>
    </section>`;
  }

  window.printExample = function(e,index) {
    const [title,scene,alt]=e.cases[index];
    const [other]=e.cases[1-index];
    const coast=chapterInk(byGroup[slug(e.family)].index);
    return `<article class="folio vignette-page" style="${coast}">
      <div class="scene-nav">
        <button class="return" data-dismiss>${icon('back')} Back</button>
        <span>Example ${index+1} of 2</span>
        <a class="next-scene" href="${pathFor(e)}/case-${2-index}" aria-label="Other example, ${escapeText(other)}">Other example ${icon('next')}</a>
      </div>
      <div class="case">
        <figure class="case-print">${img(e.spots[index],alt)}</figure>
        <div class="scene-copy">
          <a class="scene-family" href="#${slug(e.family)}">${familyLabel(e.family)}</a>
          <h1 id="dialog-title">${escapeText(title)}</h1>
          <p>${escapeText(scene)}</p>
          <a class="scene-idea" href="${pathFor(e)}">
            <div class="link-print">${img(e.plate,e.art,'thumbnail')}</div>
            <div><h2>${escapeText(e.name)} ${icon('next')}</h2><p>${escapeText(e.line)}</p></div>
          </a>
        </div>
      </div>
    </article>`;
  };

  window.printSpread = function (e,list) {
    const parent=byGroup[slug(e.family)];
    const next=list[(list.indexOf(e)+1)%list.length];
    // Fit the longest words to the type area without splitting them.
    const titleSize = {
      'the-will-rogers-phenomenon':13.9, 'the-professional-lens':15.2,
      'switching-groups-in-a-trial':14.2, 'rosy-retrospection':14.8, 'denominator-neglect':15.1,
      'strategic-misrepresentation':11.9, 'reconstructed-memory':14.5,
      procrastination:13.9, overconfidence:13.9, 'house-money-effect':15.7,
      'cherry-picking':14.6, 'inattentional-blindness':16.5, confirmation:16.4
    }[e.id] || (e.name.length>22 ? 15.5 : 17.35);
    const whale = e.id==='inattentional-blindness';
    const feature = e.id!=='gambler';
    const art = whale ? printURL('ornaments/whale') : feature && printURL('folio/'+e.plate);
    const alt = whale ? 'An enormous whale rises out of the surf beside a tiny lighthouse.' : window.folioArt[e.plate];
    const background = `--frame:${printURL('ornaments/cartouche')};`+chapterInk(parent.index);
    const scenery = pocket('mist','mist0','mist')+pocket('cirrus','mist1','cirrus');
    const trial = feature&&typeof e.plate==='number' ? pocket('spot',e.id,'reader-'+e.id) : '';
    const experiment = window.experiments.markup(e.id);
    return `<article class="t${parent.index} folio${feature?' frontispiece':''}" style="${background}${scenery}${trial}--title-size:${titleSize}cqw">
      <div class="spread">
        <div class="first">
          <div class="folio-chapter">
            <button type="button" class="return" data-dismiss aria-label="Back to ${label()}" title="Back to ${label()} (Esc)">${icon('back')} Back</button>
            ${feature ? `<div class="margin-print">${img(e.plate,e.art,'main-art')}</div>` : ''}
            <a class="chapter-link" href="#${parent.id}">${familyLabel(parent.family)}</a>
            ${list.length>1?`<button type="button" class="turn-page" aria-label="Next idea, ${escapeText(next.name)}">Next ${icon('next')}</button>`:''}
          </div>
          <h1 id="dialog-title">${escapeText(e.name)}</h1>
          <p class="${e.idea.length>168?'long-lead':''}">${escapeText(e.idea)}</p>
        </div>
        <figure class="hero-plate">
          ${feature ? `<div class="full-plate" role="img" aria-label="${escapeText(alt)}" style="background-image:${art}"></div>` : `<div class="plate-ink">${dieExperiment()}</div>`}
        </figure>
        <section class="glance">
          <h2>At a glance</h2>
          <dl>
            ${row(window.familyIcon('Attention'),'The idea',e.line)}
            ${row(spot('quotes'),'What it sounds like',e.thought)}
            ${row(spot('scope'),'Ask yourself',e.question)}
          </dl>
        </section>
        <aside class="second">
          <section class="lessons">
            <h2>${spot('quill')}History${historyObject(e)}</h2>
            <div class="lesson">
              <p>${escapeText(e.history)}</p>
              <div class="history-links">${historyLinks(e)}</div>
            </div>
            ${experiment?`<button class="jump">${spot('rose')}Try it yourself ${icon('next')}</button>`:''}
          </section>
          ${scenes(e)}
        </aside>
      </div>
      ${experiment}
      ${comparison(e)}
      ${notes(e)}
      ${also(e)}
      <footer class="read-on">
        <a href="#${parent.id}">${familyLabel(e.family)} · ${parent.articles.length} ideas</a>
        ${list.length>1?`<a href="${pathFor(next)}">Next · ${next.name} ${icon('next')}</a>`:''}
      </footer>
    </article>`;
  };

  document.querySelector('dialog').addEventListener('click',event=>{
    if(event.target.closest('.history-object'))return studyObject(selected);
    if(event.target.closest('.turn-page')){
      turnBy(1);
      return;
    }
    const button=event.target.closest('.turn-scene');
    if(!button)return;
    const second=button.closest('.casebook').classList.toggle('other-scene');
    button.querySelector('span').textContent=second?'2 / 2':'1 / 2';
    button.setAttribute('aria-label',second?'Show first example':'Show second example');
  });
})();
