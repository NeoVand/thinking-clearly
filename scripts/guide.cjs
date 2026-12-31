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
  const {items,fonts,cover,plates}=await p.evaluate(async()=>{
    const sheet=document.querySelector('.collection-room .print-original');
    await window.posterPage.ready();
    return {
      items:atlas.map(e=>({name:e.name,id:e.id,...posterPage.plan(e,{guide:true})})),
      fonts:[...document.styleSheets].flatMap(s=>[...s.cssRules])
        .filter(r=>r.type===5).map(r=>r.cssText).join('\n'),
      cover:sheet.toDataURL('image/jpeg',.97).split(',')[1],
      plates:sheet.plates
    };
  });
  assert.deepEqual(plates.map(t=>t.id),items.map(e=>e.id),'Every print links to its article');
  images.set('proof-index.jpg',Buffer.from(cover,'base64'));

  // Place the raster parts separately, preserving full-size portraits and
  // reusing each chapter engraving. Type stays live and links stay clickable.
  async function engrave(m){
    const key='proof-'+m.path.replaceAll('/','-')+'.jpg';
    m.src=key;
    if(images.has(key))return;
    const source=name=>path.join(root,'art',name+'.webp');
    let picture=sharp(source(m.path));
    if(m.mask){
      const cut=await sharp(source(m.mask)).resize(360,360).png().toBuffer();
      const pixels=await picture.resize(360,360).ensureAlpha()
        .composite([{input:cut,blend:'dest-out'}]).png().toBuffer();
      picture=sharp(pixels).flatten({background:'white'});
    }
    // At page scale a 1536 px portrait is over twice its layout height.
    // Keep PDF downloads practical without downsampling the original prints.
    const portrait=m.path.startsWith('folio/') || m.path==='ornaments/whale';
    if(portrait)picture.resize({height:1536,withoutEnlargement:true});
    const bytes=await picture.jpeg({quality:portrait?89:93,chromaSubsampling:'4:4:4'}).toBuffer();
    images.set(key,bytes);
  }
  for(const entry of items)await Promise.all(entry.images.map(engrave));
  const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const rect=(x,y,w,h)=>`left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
  const anchor=(href,name,box)=>`<a href="${clean(href)}" aria-label="${clean(name)}" style="${box}"></a>`;
  const links=plates.map(({x,y,width,height,id},i)=>anchor('#item-'+id,items[i].name,
    rect(x/5,y/5,width/5,height/5))).join('');
  const read=e=>{
    const engravings=e.images.map(({src,alt,x,y,w,h,flip})=>
      `<img alt="${clean(alt)}" src="${src}" style="${rect(x,y,w,h)}${flip?'transform:scaleX(-1)':''}">`).join('');
    const targets=[];
    const words=e.lines.map(({s,t,x,y,w,href,heading},i)=>{
      assert(x>10 && x+w<950 && y>0 && y<1440, e.name+' overflows at '+s);
      if(href)targets.push(anchor(href.startsWith('#posters/')?home+href:href,s,
        rect(x,y-t.size*.85,w,t.size*1.12)));
      // Align a two-em spacer to the type baseline. HTML text preserves
      // spaces when a reader copies a passage from the PDF.
      const start=heading && !e.lines[i-1]?.heading?`<h1 aria-label="${clean(e.name)}">`:'';
      const end=heading && !e.lines[i+1]?.heading?'</h1>':'';
      return `${start}<span class="line" style="left:${x}px;top:${y-t.size*2}px;color:${t.color};font:${t.italic?'italic ':''}${t.weight} ${t.size}px/1 ${t.family};letter-spacing:${t.tracking}px"><i></i><span>${clean(s)}${heading&&!end?" ":""}</span></span>${end}`;
    }).join('');
    return `<article id="item-${e.id}" aria-label="${clean(e.name)}">${engravings}${words}${targets.join('')}</article>`;
  };
  const css=fs.readFileSync(path.join(__dirname,'guide.css'),'utf8');
  const html=`<!doctype html><html lang="en"><meta charset="utf-8">
    <title>Second Look • An illustrated guide to ${items.length} thinking traps</title>
    <style>${fonts}\n${css}</style><body><div class="cover" id="wall"><img
    alt="Second Look. Choose an illustration to read its story." src="proof-index.jpg">${links}</div>${items.map(read).join('')}</body></html>`;
  await p.route('**/guide.html',r=>r.fulfill({body:html,contentType:'text/html'}));
  await p.emulateMedia({media:'print'});
  await p.goto(origin+'guide.html');
  const bad=await p.evaluate(async()=>{
    await Promise.all([...document.images].map(i=>i.decode()));
    await document.fonts.ready;
    return [...document.querySelectorAll('.line>span')].filter(n=>{
      const box=n.getBoundingClientRect();
      const top=box.top-n.closest('article').getBoundingClientRect().top;
      return box.left<4 || box.right>956 || top<0 || top+box.height>1440;
    }).map(n=>n.textContent);
  });
  assert.deepEqual(bad,[]);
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
