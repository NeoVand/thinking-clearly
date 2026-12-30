// Article spreads share the guide's controls, scenes and research notes.
// A featured spread pairs a full-page engraving with a small moving study.
;(() => {
  const sun = '<path fill="currentColor" d="' + Array.from({length:18}, (_,i)=>{
    const t=Math.PI*i/9, r=i%2?15:20;
    const point=(a,d)=>[20+Math.cos(a)*d,20+Math.sin(a)*d].map(v=>v.toFixed(2)).join(' ');
    return 'M'+point(t-.12,8)+'L'+point(t,r)+' '+point(t+.12,8)+'Z';
  }).join('')+'"/><circle cx="20" cy="20" r="6.9" fill="currentColor"/>';
  const spiral = '<path fill="none" stroke="currentColor" stroke-width="3.7" stroke-linecap="round" d="M19 20c2-3 6 0 4 3-3 5-11 1-10-5 1-8 14-10 17 0 4 12-13 19-22 9S10 2 21 3c16 1 22 21 9 31-7 5-17 3-21 0"/>';
  const stamp = path => '<svg class="engravers-mark" viewBox="0 0 40 40" aria-hidden="true">'+path+'</svg>';
  const row = (symbol,title,text)=>`<div class="observation"><dt>${symbol}${title}</dt><dd>${escapeText(text)}</dd></div>`;
  const ornamentURL = name => "url('"+asset('art/ornaments/'+name+'.webp')+"')";

  window.printSpread = function (e, originalMarkup) {
    const template = document.createElement('template');
    template.innerHTML = originalMarkup;
    const book = template.content.querySelector('article');
    const pick = selector => book.querySelector(selector)?.outerHTML || '';
    // Fit the longest words to the type area without splitting them.
    const titleSize = {
      'strategic-misrepresentation':11.9, 'reconstructed-memory':15.2,
      procrastination:13.9, overconfidence:13.9, 'house-money-effect':15.7,
      'cherry-picking':14.6, 'inattentional-blindness':17.3, confirmation:16.4
    }[e.id] || (e.name.length>22 ? 15.5 : 17.35);
    const whale = e.id==='inattentional-blindness';
    const feature = whale || (e.id!=='gambler' && Object.hasOwn(window.folioArt||{},e.plate));
    const hero = pick('.die-game') || pick('.main-art');
    const current = pick('.paging') || '<span></span>';
    const examples = Array.from(book.querySelectorAll('.case'), scene=>scene.outerHTML).join('');
    const background = `--frame:${ornamentURL('cartouche')};--shore:${ornamentURL('shore')};`;
    const art = feature && (whale ? ornamentURL('whale') : "url('"+asset('art/folio/'+e.plate+'.webp')+"')");
    const alt = whale ? 'An enormous whale rises out of the surf beside a tiny lighthouse.' : window.folioArt?.[e.plate];
    const featureArt = feature && `<div class="full-plate" role="img" aria-label="${escapeText(alt)}" style="background-image:${art}"></div>`;

    return `<article class="${book.className} folio${feature?' frontispiece':''}" style="${background}--title-size:${titleSize}cqw">
      <div class="bar">
        <div class="folio-start">
          <a class="brand" href="#map" aria-label="Second Look, home">
            <svg class="seal" viewBox="0 0 102 80" aria-hidden="true"><use href="#second-look-seal"/></svg>
            Second Look
          </a>
          ${pick('.return')}
        </div>
        ${current}
        <div class="folio-actions">${pick('.article-motion')}${pick('button[data-dismiss]')}</div>
      </div>
      <div class="spread">
        <div class="first">
          <div class="folio-chapter">
            ${feature ? `<div class="margin-print">${hero}</div>` : ''}
            ${pick('.chapter-link')}
          </div>
          ${pick('h1')}${pick('.first>p')}
        </div>
        <figure class="hero-plate">
          ${feature ? featureArt : `<div class="plate-ink">${hero}</div>`}
        </figure>
        <section class="glance">
          <h2>At a glance</h2>
          <dl>
            ${row(window.familyIcon('Attention'),'The idea',e.line)}
            ${row(stamp(sun),'What it sounds like',e.thought)}
            ${row(stamp(spiral),'Ask yourself',e.question)}
          </dl>
        </section>
        <aside class="second">
          <section class="lessons">
            <h2>Key takeaways</h2>
            <div class="lesson">
              <h3>Try this</h3><p>${escapeText(e.action)}</p>
              ${pick('.jump')}
            </div>
            ${pick('.exception')}
          </section>
          <section class="casebook">
            <div class="case-title">
              <h2>In real life</h2>
              <button type="button" class="turn-scene" aria-label="Show second example">
                <span>1 / 2</span>${icon('next')}
              </button>
            </div>
            <div class="scenes" aria-live="polite" aria-atomic="true">${examples}</div>
          </section>
        </aside>
      </div>
      ${pick('.experiment')}
      <div class="folio-notes">${pick('details')}</div>
      ${pick('.read-on')}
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
