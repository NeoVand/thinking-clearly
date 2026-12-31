// Set the pages from the same entries as the site. This runs at publication
// time only. The offline book stays independent of this downloadable PDF.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const sharp = require(
  require.resolve('sharp', {
    paths: [
      process.cwd(),
      path.join(
        process.env.HOME,
        '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
      )
    ]
  })
);

const origin = 'http://guide.test/';
const filename = 'Second-Look.pdf';

async function guide(browser, root, home) {
  const p = await browser.newPage({ viewport: { width: 960, height: 1200 }, reducedMotion: 'reduce' });
  // Use a local origin for untainted canvas exports. Serve only the build
  // tree and the in-memory JPEGs. No network connections are needed here.
  const images = new Map();
  await p.route('**/*', (r) => {
    const url = new URL(r.request().url());
    if (url.origin + '/' !== origin) return r.abort();
    const name = url.pathname.slice(1);
    if (images.has(name)) return r.fulfill({ body: images.get(name), contentType: 'image/jpeg' });
    const file = path.resolve(root, name || 'index.html');
    return file.startsWith(root + path.sep) && fs.existsSync(file)
      ? r.fulfill({ path: file })
      : r.fulfill({ status: 404 });
  });
  await p.goto(origin + '#posters');
  await p.locator('#collection-print').click();
  await p.locator('.collection-room [aria-busy=false]').waitFor();
  const { items, links, brand, fonts, cover, plates } = await p.evaluate(() => {
    const sheet = document.querySelector('.collection-room .print-original');
    return {
      items: atlas,
      links: window.connections,
      brand: document.querySelector('.brand').innerHTML,
      fonts: Array.from(document.styleSheets[0].cssRules)
        .filter((r) => r.type === 5)
        .map((r) => r.cssText)
        .join('\n'),
      cover: sheet.toDataURL('image/jpeg', 0.97).split(',')[1],
      plates: sheet.plates
    };
  });
  assert.deepEqual(
    plates.map((t) => t.id),
    items.map((e) => e.id),
    'Every plate must link to its own story'
  );
  images.set('proof-index.jpg', Buffer.from(cover, 'base64'));

  // Constrain the decoded area and retain fine colour detail in the type
  // and hatching. The source artwork stays untouched.
  async function engrave(key, plate, width) {
    const print = /^[ps]\d+$/.test(plate) ? 'prints/' + plate : 'press-' + plate;
    const bytes = await sharp(path.join(root, 'art', print + '.webp'))
      .resize({ width, withoutEnlargement: true })
      .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
      .toBuffer();
    images.set(key + '.jpg', bytes);
  }
  for (const [i, e] of items.entries()) {
    await Promise.all(
      [e.plate, ...e.spots].map((value, j) => engrave('proof-p' + i + '-' + j, value, j ? 295 : 770))
    );
  }
  const coverLink = ({ name, id }, i) => {
    const { x, y, width, height } = plates[i];
    return (
      '<a aria-label="' +
      clean(name) +
      '" href="#item-' +
      id +
      '" style="left:' +
      x / 5 +
      'px;top:' +
      y / 5 +
      'px;width:' +
      width / 5 +
      'px;height:' +
      height / 5 +
      'px"></a>'
    );
  };
  const byId = new Map(items.map((e) => [e.id, e]));
  const clean = (text) =>
    text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const read = (e, i) => {
    const sources = (refs) =>
      refs
        .map(([label, url]) => '<a href="' + clean(url) + '">' + clean(label) + '</a>')
        .join(' <span>·</span> ');
    const refs = e.sources.filter(([, url]) => !e.historySources.some((h) => h[1] === url));
    const historical = refs.length
      ? e.historySources
      : e.historySources.filter(([, url]) => !e.sources.some((h) => h[1] === url));
    const joins = links[e.id]
      .map(([id]) => '<a href="#item-' + id + '">' + clean(byId.get(id).name) + '</a>')
      .join(' <b>·</b> ');
    const image = (name, alt) => '<img src="proof-' + name + '.jpg" alt="' + clean(alt) + '">';
    const website = home + '#posters/' + e.id;
    const paired = e.cases
      .map(
        ([title, story, alt], j) =>
          '<section>' +
          image('p' + i + '-' + (j + 1), alt) +
          '<h3>' +
          clean(title) +
          '</h3><p>' +
          clean(story) +
          '</p></section>'
      )
      .join('');
    const medallion = brand
      .replaceAll('brand-aperture', 'brand-aperture-' + i)
      .replaceAll('id="second-look-seal"', '');
    return `<article class="page" id="item-${e.id}">
 <header><a href="#wall" class="logo">${medallion}</a><a href="#wall" class="return">Back to poster</a><div class="number">${e.family} <span>${String(i + 1).padStart(2, '0')}</span></div></header>
 <main>${image('p' + i + '-0', e.art)}<div><h1>${clean(e.name)}</h1><p class="lead">${clean(e.idea)}</p><div class="thought">${clean(e.thought)}</div></div></main>
 <div class="bar"><h2>In real life</h2></div>
 <div class="pair">${paired}</div>
 <div class="pair background">
 <section><h2><img src="art/atelier/quill.webp" alt="">History</h2><p>${clean(e.history)}</p><small>${sources(historical)}</small></section>
 <section><h2><img src="art/atelier/book.webp" alt="">Research notes</h2><p>${clean(e.note)}</p><small>${sources(refs.length ? refs : e.sources)}</small></section>
 </div>
 <aside><img src="art/atelier/rose.webp" alt=""><div><h3>${clean(e.question)}</h3><p>${clean(e.action)}</p></div></aside>
 <footer><div class="related"><strong>See also</strong>${joins}</div><a class="online" href="${website}">Try it online ↗</a></footer>
 <img class="shore" src="art/atelier/horizon-${e.family.toLowerCase()}.webp" alt="">
 </article>`;
  };
  const html =
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Second Look • An illustrated guide to ' +
    items.length +
    ' thinking traps</title><style>' +
    fonts +
    '\n' +
    fs.readFileSync('scripts/guide.css', 'utf8') +
    '</style><body><div class="cover" id="wall"><img alt="Second Look. Choose an illustration to read its story." src="proof-index.jpg">' +
    items.map(coverLink).join('') +
    '</div>' +
    items.map(read).join('') +
    '</body></html>';
  await p.route('**/guide.html', (r) => r.fulfill({ body: html, contentType: 'text/html' }));
  await p.emulateMedia({ media: 'print' });
  await p.goto(origin + 'guide.html', { waitUntil: 'load' });
  await p.evaluate(async () => {
    await Promise.all([...document.images].map((i) => i.decode()));
    await document.fonts.ready;
  });
  // Fit headlines and distribute spare space around the stories. A crowded
  // page must fail the build instead of silently cutting off its last lines.
  const issues = await p.evaluate(() => {
    const bad = [];
    const bottom = (e) => e.getBoundingClientRect().bottom,
      top = (e) => e.getBoundingClientRect().top;
    for (const page of document.querySelectorAll('article')) {
      const el = (s) => page.querySelector(s);
      const title = el('h1'),
        head = el('main div'),
        body = el('main'),
        cols = el('.background');
      for (let n = 66; n >= 43; n--) {
        title.style.fontSize = n + 'px';
        if (title.scrollWidth <= title.offsetWidth + 1 && head.offsetHeight <= body.offsetHeight - 4) break;
      }
      if (head.offsetHeight > body.offsetHeight || title.scrollWidth > title.clientWidth + 1)
        bad.push([page.id, 'title', head.offsetHeight]);
      const space = () => top(el('footer')) - bottom(el('aside'));
      for (let j = 0; j <= 18; j++) {
        page.style.setProperty('--delta', j * 0.16 + 'px');
        if (space() >= 20) break;
      }
      const gap = space();

      if (gap < 11) bad.push([page.id, 'gap', gap]);
      else {
        const extra = (gap - 15) / 5;
        for (const x of ['.bar', '.background', 'aside']) {
          const y = el(x);
          y.style.marginTop = parseFloat(getComputedStyle(y).marginTop) + extra + 'px';
        }
        cols.style.paddingTop = parseFloat(getComputedStyle(cols).paddingTop) + extra + 'px';
      }
      for (const n of page.querySelectorAll('h1,h2,h3,p,main,aside,footer,small,header'))
        if (n.scrollWidth > n.clientWidth + 2)
          bad.push([page.id, n.tagName, 'x', n.scrollWidth - n.clientWidth]);
      if (space() < 10) bad.push([page.id, 'overlap', space()]);
    }
    return bad;
  });
  assert.deepEqual(issues, []);
  const pdf = await p.pdf({
    path: path.join(root, filename),
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
    outline: true,
    timeout: 120000
  });
  await p.close();
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
  assert.equal(pages, items.length + 1, 'One cover and one page per idea');
  const mb = Math.ceil(pdf.length / 1e6);
  const hint =
    '<link rel="alternate" type="application/pdf" href="' +
    filename +
    '" title="Download the illustrated guide PDF (' +
    pages +
    ' pages, ' +
    mb +
    ' MB)">';
  const index = path.join(root, 'index.html');
  const text = fs
    .readFileSync(index, 'utf8')
    .replace(/\s*<link rel="alternate" type="application\/pdf"[^>]+>/g, '');
  fs.writeFileSync(index, text.replace('</head>', '  ' + hint + '\n</head>'));
  console.log(
    'Linked ' + plates.length + ' prints to ' + items.length + ' articles in ' + filename + ' (' + mb + ' MB)'
  );
}

module.exports = guide;
