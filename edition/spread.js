// The reading plate and the moving study have different compositions.
// Use a path in the local edition and the same drawing as a blob offline.
;(() => {
  const printURL = file => "url('"+asset('art/'+file+'.webp')+"')";
  const spot = name=>`<img class="spot ${name}" src="${etching(name)}" alt="" aria-hidden="true">`;
  const row = (symbol,title,text)=>`<div class="observation"><dt>${symbol}${title}</dt><dd>${escapeText(text)}</dd></div>`;

  function also(e) {
    const prints = window.connections[e.id].map(([id,why])=>{
      const target=lookup[id];
      // A linked idea may be outside the current chapter or filtered wall.
      const href=mode==='all'||activeList.includes(target)?pathFor(target):'#'+slug(target.family)+'/'+id;
      return `<a class="link-idea" href="${href}">
        <div class="link-print">${img(target.plate,target.art,'thumbnail')}</div>
        <div class="link-copy">
          <span class="link-family">${familyLabel(target.family)}</span>
          <h3>${escapeText(target.name)} ${icon('next')}</h3>
          <p>${escapeText(why)}</p>
        </div>
      </a>`;
    }).join('');
    return `<section class="related" aria-labelledby="related-title">
      <h2 id="related-title">${spot('swift')}See also${spot('swift')}</h2>
      <div class="suggestions">${prints}</div>
    </section>`;
  }

  function notes(e) {
    return `<div class="folio-notes">
      <details>
        <summary>${spot('book')}Research notes</summary>
        <div class="citations">
          <p>${escapeText(e.note)}</p>
          <div>${e.sources.map(([name,source])=>`<a href="${source}" target="_blank" rel="noreferrer">${escapeText(name)} ${icon('up')}</a>`).join('')}</div>
        </div>
      </details>
    </div>`;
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
        ${e.cases.map(([title,story,alt],j)=>`<section class="case">
          <div class="case-print">${img(e.spots[j],alt)}</div>
          <div class="case-text"><h3>${escapeText(title)}</h3><p>${escapeText(story)}</p></div>
        </section>`).join('')}
      </div>
    </section>`;
  }

  window.printSpread = function (e,list) {
    const parent=byGroup[slug(e.family)];
    const i=list.indexOf(e),prev=list.at(i-1),next=list[(i+1)%list.length];
    // Fit the longest words to the type area without splitting them.
    const titleSize = {
      'strategic-misrepresentation':11.9, 'reconstructed-memory':14.5,
      procrastination:13.9, overconfidence:13.9, 'house-money-effect':15.7,
      'cherry-picking':14.6, 'inattentional-blindness':16.5, confirmation:16.4
    }[e.id] || (e.name.length>22 ? 15.5 : 17.35);
    const whale = e.id==='inattentional-blindness';
    const feature = e.id!=='gambler';
    const art = whale ? printURL('ornaments/whale') : feature && printURL('folio/'+e.plate);
    const alt = whale ? 'An enormous whale rises out of the surf beside a tiny lighthouse.' : window.folioArt[e.plate];
    const background = `--frame:${printURL('ornaments/cartouche')};--shore:${printURL('atelier/horizon-'+parent.id)};`;
    const experiment = window.experiments.markup(e.id);
    return `<article class="t${parent.index} folio${feature?' frontispiece':''}" style="${background}--title-size:${titleSize}cqw">
      <div class="bar">
        <div class="folio-start">
          <a class="return" data-dismiss href="${backURL()}">${icon('back')}${label()}</a>
        </div>
        ${list.length===1?'<span></span>':`<div class="paging">
          <a href="${pathFor(prev)}" aria-label="Previous idea, ${prev.name}">${icon('back')}</a>
          <span>${i+1} / ${list.length}</span>
          <a href="${pathFor(next)}" aria-label="Next idea, ${next.name}">${icon('next')}</a>
        </div>`}
        <div class="folio-actions">
          ${window.shareButton?.(e)||''}
          <button data-dismiss aria-label="Close article">${icon('close')}</button>
        </div>
      </div>
      <div class="spread">
        <div class="first">
          <div class="folio-chapter">
            ${feature ? `<div class="margin-print">${img(e.plate,e.art,'main-art')}</div>` : ''}
            <a class="chapter-link" href="#${parent.id}">${familyLabel(parent.family)}</a>
          </div>
          <h1 id="dialog-title">${escapeText(e.name)}</h1>
          <p>${escapeText(e.idea)}</p>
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
            <h2>Key takeaways</h2>
            <div class="lesson">
              <h3>${spot('quill')}Try this</h3>
              <p>${escapeText(e.action)}</p>
              ${experiment?`<button class="jump">Try the experiment ${icon('next')}</button>`:''}
            </div>
            <section class="exception">
              <h3>${spot('rose')}When it makes sense</h3>
              <p>${escapeText(e.limit)}</p>
            </section>
          </section>
          ${scenes(e)}
        </aside>
      </div>
      ${experiment}
      ${notes(e)}
      ${also(e)}
      <footer class="read-on">
        <a href="#${parent.id}">${familyLabel(e.family)} · ${parent.articles.length} ideas</a>
        ${list.length>1?`<a href="${pathFor(next)}">Next · ${next.name} ${icon('next')}</a>`:''}
      </footer>
    </article>`;
  };

  document.querySelector('dialog').addEventListener('click',event=>{
    const button=event.target.closest('.turn-scene');
    if(!button)return;
    const second=button.closest('.casebook').classList.toggle('other-scene');
    button.querySelector('span').textContent=second?'2 / 2':'1 / 2';
    button.setAttribute('aria-label',second?'Show first example':'Show second example');
  });
})();
