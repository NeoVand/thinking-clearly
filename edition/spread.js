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
      const href=mode==='posters'||activeList.includes(target)?pathFor(target):'#'+slug(target.family)+'/'+target.slug;
      return `<a class="link-idea" href="${href}" aria-labelledby="link-title-${i}" aria-describedby="link-note-${i}">
        <div class="story-third"><img src="${src}" alt="" width="2304" height="768" loading="lazy" decoding="async"></div>
        <div class="link-copy">
          <span class="moment">${escapeText(stage)}</span>
          <h3 id="link-title-${i}"><span>${escapeText(target.name)}</span></h3>
          <p id="link-note-${i}">${escapeText(caption)}</p>
        </div>
      </a>`;
    }).join('');
    return `<section class="related" data-idea="${e.id}" aria-labelledby="related-title">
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

  const authorArt=id=>asset('art/authors/'+id+'.webp');
  // Typeset excerpts as sentences. Preserve the original words, including
  // internal punctuation and any editorial ellipses, in the source data.
  function passage(text){
    const line=text[0].toUpperCase()+text.slice(1);
    return '“'+escapeText(line)+(/[.!?…’]$/.test(line)?'':'.')+'”';
  }

  function epigraph(e){
    const [author,text,,url,context]=quotations[e.id];
    return `<figcaption class="epigraph${text.length>102?' long-quote':''}">
      <blockquote cite="${escapeText(url)}">${passage(text)}</blockquote>
      <button class="byline" type="button" aria-haspopup="dialog"
        aria-label="${escapeText(author)}${context?", "+escapeText(context):""}, view portrait and quotation source" title="View portrait and source">
        <img src="${authorArt(e.id)}" alt="" width="352" height="352" decoding="async">
        <span>${escapeText(author)}${context?` <small>· ${escapeText(context)}</small>`:''}</span>
      </button>
    </figcaption>`;
  }

  function showCredit(e){
    const [author,text,work,url]=quotations[e.id];
    showEngraving(`<img width="352" height="352" src="${authorArt(e.id)}" alt="Illustrated likeness of ${escapeText(author)}">
      <h2 id="object-caption">${escapeText(author)}</h2>
      <p class="source-quote">${passage(text)}</p>
      <div class="object-references"><a href="${escapeText(url)}" target="_blank" rel="noreferrer">${escapeText(work)} ${icon('up')}</a></div>`);
  }

  function studyObject(e){
    const [year,title,caption]=window.essays[e.id].object;
    // Put the work depicted here ahead of other milestones in the same history.
    const sources=[...e.historySources].sort(([a],[b])=>Number(b.includes(year))-Number(a.includes(year)));
    showEngraving(`<img width="298" height="298" src="${asset('art/objects/'+e.id+'.webp')}" alt="">
      <div class="object-label">Illustrated history · ${escapeText(year)}</div>
      <h2 id="object-caption">${escapeText(title)}</h2>
      <p>${escapeText(caption)}</p>
      <div class="object-references">${sources.map(([name,url])=>
        `<a href="${escapeText(url)}" target="_blank" rel="noreferrer">${escapeText(name)} ${icon('up')}</a>`).join('')}</div>`);
  }

  function showEngraving(body){
    const view=document.createElement('dialog');
    view.className='object-view';
    view.setAttribute('aria-labelledby','object-caption');
    view.innerHTML=`<button type="button" aria-label="Close illustration" autofocus>${icon('close')}</button>${body}`;
    document.body.append(view);
    const close=()=>window.retireSurface(view,()=>view.close());
    view.addEventListener('cancel',event=>{event.preventDefault();close()});
    view.querySelector('button').addEventListener('click',close);
    view.addEventListener('click',event=>{
      if(event.target!==view)return;
      const r=view.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();
    });
    const leave=()=>view.close();
    window.addEventListener('hashchange',leave,{once:true});
    view.addEventListener('close',()=>{
      window.removeEventListener('hashchange',leave);
      view.remove();
    },{once:true});
    view.showModal();
  }

  // The bowls are an illustration. Countable marks below the example put
  // both draws on the same scale, one dot per percentage point.
  function beanComparison(){
    const row=(label,n)=>`<div><span aria-hidden="true" class="bean-grid">${'<i></i>'.repeat(n)}${'<b></b>'.repeat(100-n)}</span>${label}</div>`;
    return `<figure class="bean-comparison">
      ${row('1 in 10 = 10%',10)}${row('7 in 100 = 7%',7)}
      <figcaption>Chance of drawing red on one try</figcaption>
    </figure>`;
  }

  function notes(e) {
    const {title,paragraphs,sources,alt}=window.studies[e.id];
    // Every link carries its own attribution, including the small in-text ones.
    // Keep the citation numbers local to the article, never to a search result.
    const cite=(_,num)=>{
      const [credit,label,href]=sources[num-1];
      const description=escapeText(credit+' — '+label);
      return `<sup><a class="note-ref" href="${escapeText(href)}" aria-label="Source ${num}, ${description}" title="${description}" target="_blank" rel="noreferrer">${num}</a></sup>`;
    };
    const sourceLinks=sources.map(([credit,label,url],i)=>
      `<li><a href="${escapeText(url)}" target="_blank" rel="noreferrer">
        <span class="ref-number">${i+1}</span>
        <span><strong>${escapeText(credit)}</strong> ${escapeText(label)}&nbsp;${icon('up')}</span>
      </a></li>`).join('');
    // Keep the short print's additional reading, omitting works already linked
    // in either the history or the note (which may use another edition or URL).
    const extras=e.sources.filter(([name,url])=>
      !e.historySources.some(([,other])=>url===other)&&
      !sources.some(([credit,,href])=>url===href||name.startsWith(credit)));
    return `<div class="folio-notes">
      <details>
        <summary>${spot('book')}Research notes<span class="note-count">${sources.length} sources</span>
          <svg class="note-key" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <circle cx="20" cy="20" r="18.65" fill="var(--paper)" stroke="var(--rim)" stroke-width="var(--hairline)"/>
            <circle cx="20" cy="20" r="16.15" fill="none" stroke="var(--brass)" stroke-width=".85"/>
            <path fill="var(--brass)" d="M2.4 20A17.6 17.6 0 0 1 20 2.4Q5 5 2.4 20ZM37.6 20A17.6 17.6 0 0 1 20 37.6Q35 35 37.6 20Z"/>
            <g fill="var(--brass)" transform="rotate(45 20 20)">
              <path d="M20 4 21.4 7 20 10 18.6 7ZM36 20 33 21.4 30 20 33 18.6ZM20 36 21.4 33 20 30 18.6 33ZM4 20 7 18.6 10 20 7 21.4Z"/>
            </g>
            <path fill="currentColor" d="M7 20 10 18.3Q20 18.9 30 18.3L33 20 30 21.7Q20 21.1 10 21.7Z"/>
            <path class="key-stem" fill="currentColor" d="M20 7 21.7 10Q21.1 20 21.7 30L20 33 18.3 30Q18.9 20 18.3 10Z"/>
          </svg>
        </summary>
        <div class="study-leaf"><section class="citations" aria-labelledby="study-title">
          <div class="study-article">
            <div class="study-subject">${escapeText(e.name)}</div>
            <h2 id="study-title">${escapeText(title)}</h2>
            <div class="study-text">${paragraphs.map(s=>`<p>${escapeText(s).replace(/\[(\d+)\]/g,cite)}</p>`).join('')}</div>
            ${e.id==='denominator-neglect'?beanComparison():''}
            ${e.related.length? `<div class="study-terms"><b>Related terms</b> ${e.related.map(escapeText).join(' · ')}</div>`:''}
          </div>
          <div class="study-plate">
            <img class="study-print" src="${asset('art/studies/'+e.id+'.webp')}" width="710" height="469" loading="lazy" decoding="async" alt="${escapeText(alt)}">
            <div class="source-list">
            <h3>Sources</h3>
            <ol>${sourceLinks}</ol>
            ${extras.length?`<div class="also-cited"><h3>Further reading</h3>
              ${extras.map(([name,url])=>`<a target="_blank" rel="noreferrer" href="${escapeText(url)}">${escapeText(name)}&nbsp;${icon('up')}</a>`).join('')}
            </div>`:''}
            ${window.studyLinkButton(e)}
            </div>
          </div>
        </section></div>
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

  // Short companion pieces get a stable address of their own, while the
  // original entry keeps its place in the illustrated set of sixteen.
  function companions(e){
    if(!e.notes.length)return '';
    return `<section class="companions" aria-label="Read alongside">
      ${e.notes.map(n=>`<a href="${pathFor(e)}/${n.slug}">
        <h3>${escapeText(n.title)} ${icon('next')}</h3>
        <p>${escapeText(n.line)}</p>
      </a>`).join('')}
    </section>`;
  }

  window.printNote = function(e,n){
    const coast=chapterInk(byGroup[slug(e.family)].index);
    return `<article class="folio vignette-page field-note" style="${coast}">
      <div class="scene-nav">
        <button class="return" data-dismiss>${icon('back')} Back</button>
        <span>Field note</span>
        <a class="next-scene" href="${pathFor(e)}">Compare ${icon('next')}</a>
      </div>
      <div class="case">
        <figure class="case-print">${img(e.plate,e.art)}</figure>
        <div class="scene-copy">
          <a class="scene-family" href="#${slug(e.family)}">${familyLabel(e.family)}</a>
          <h1 id="dialog-title">${escapeText(n.title)}</h1>
          <p><strong>${escapeText(n.line)}</strong></p>
          <p>${escapeText(n.body)}</p>
          <a class="scene-idea" href="${pathFor(e)}">
            <div class="link-print">${img(e.spots[0],e.cases[0][2])}</div>
            <div><h2>${escapeText(e.name)} ${icon('next')}</h2><p>${escapeText(e.line)}</p></div>
          </a>
        </div>
      </div>
    </article>`;
  };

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
      'strategic-misrepresentation':11.9, 'reconstructed-memory':14.5, 'rewards-and-motivation':12.6,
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
          ${e.aliases.length?`<div class="other-names"><b>Also called</b> ${e.aliases.map(escapeText).join(' · ')}</div>`:''}
          <p class="${e.idea.length>168?'long-lead':''}">${escapeText(e.idea)}</p>
        </div>
        <figure class="reading-print">
          <div class="hero-plate">
            ${feature ? `<div class="full-plate" role="img" aria-label="${escapeText(alt)}" style="background-image:${art}"></div>` : `<div class="plate-ink">${dieExperiment()}</div>`}
          </div>
          ${epigraph(e)}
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
      ${companions(e)}
      ${notes(e)}
      ${also(e)}
      <footer class="read-on">
        <a href="#${parent.id}">${familyLabel(e.family)} · ${parent.articles.length} ideas</a>
        ${list.length>1?`<a href="${pathFor(next)}">Next · ${next.name} ${icon('next')}</a>`:''}
      </footer>
    </article>`;
  };

  const reader=document.querySelector('dialog');
  reader.addEventListener('animationend',event=>{
    if(event.animationName==='refit-example')event.target.classList.remove('turning');
  });
  reader.addEventListener('click',event=>{
    // Leave programmatic opens instantaneous for /research and history restores.
    const summary=event.target.closest('.folio-notes summary');
    if(summary)summary.parentElement.classList.add('hand-opened');
    if(event.target.closest('.byline'))return showCredit(selected);
    if(event.target.closest('.history-object'))return studyObject(selected);
    if(event.target.closest('.turn-page')){
      turnBy(1);
      return;
    }
    const button=event.target.closest('.turn-scene');
    if(!button)return;
    const book=button.closest('.casebook');
    const scenes=book.querySelector('.scenes');
    const animate=event.isTrusted && document.documentElement.dataset.motion==='on';
    const before=animate && scenes.getBoundingClientRect().height;
    scenes.classList.remove('turning');
    const second=book.classList.toggle('other-scene');
    button.querySelector('span').textContent=second?'2 / 2':'1 / 2';
    button.setAttribute('aria-label',second?'Show first example':'Show second example');
    // The two stories wrap around different drawings. Let the surrounding
    // columns absorb the height change in time with the arriving example.
    if(before){
      const after=scenes.getBoundingClientRect().height;
      scenes.style.setProperty('--from-story',before+'px');
      scenes.style.setProperty('--to-story',after+'px');
      scenes.classList.add('turning');
    }
  });
})();
