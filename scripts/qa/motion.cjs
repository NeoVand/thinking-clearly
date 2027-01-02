// Serve edition/ on EDITION_PORT, or use scripts/polish.cjs for the offline proof.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
process.chdir(path.resolve(__dirname, '../..'));
const { chromium, webkit } = require(require.resolve('playwright', { paths: [
  process.cwd(), path.join(process.env.HOME, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari = process.argv.includes('--webkit');
const offline = process.argv.includes('--offline');
const local = process.argv.includes('--file');
const base = local ? pathToFileURL(path.resolve(offline ? 'output/Second-Look-Complete.html' : 'edition/index.html')).href :
  'http://127.0.0.1:' + (process.env.EDITION_PORT || '4179') + '/' + (offline ? 'proof.html' : '');
const report = 'reports/motion' + (safari ? '-webkit' : '') + (offline ? '-offline' : '') + (local ? '-file' : '') + '.json';
const passed = [], errors = new Set();

async function check(label, test) {
  try {
    await test();
    passed.push(label);
  } catch (err) {
    errors.add(label + ' · ' + err.message);
  }
}

async function openMap(browser, reducedMotion) {
  // Each preference starts with fresh storage. Subsequent reloads share it.
  const p = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion });
  p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.add(e.message));
  p.on('response', r => {
    if (r.status() >= 400) errors.add(r.status() + ' ' + r.url());
  });
  await p.addInitScript(() => {
    // Catch overlap even if it happens between the hover and the next assertion.
    window.motionPeak = 0;
    new MutationObserver(() => {
      window.motionPeak = Math.max(window.motionPeak, document.querySelectorAll('img[data-playing]').length);
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-playing'] });
  });
  await p.goto(base + '#map', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p.locator('.compass').waitFor();
  return p;
}

async function visibleImages(p) {
  await p.waitForFunction(() => {
    const root = document.querySelector('dialog[open]') || document.querySelector('main');
    const visible = [...root.querySelectorAll('img')].filter(i => {
      const box = i.getBoundingClientRect();
      return box.width && box.height && box.top < innerHeight && box.bottom > 0;
    });
    if(visible.length)return visible.every(i => i.complete && i.naturalWidth > 0);
    // The reduced-motion pocket edition opens with an engraved background
    // that can fill the entire viewport before any <img> scrolls into view.
    const portrait=root.querySelector('.full-plate');
    if(!portrait?.offsetWidth || portrait.getBoundingClientRect().top>=innerHeight)return false;
    const src=getComputedStyle(portrait).backgroundImage.match(/^url\("(.+)"\)$/)?.[1];
    if(!src)return false;
    const image=new Image();
    image.src=src;
    return image.decode().then(()=>image.naturalWidth>0,()=>false);
  });
}

async function playing(p, selector, timeout = 6000) {
  const handle = await p.waitForFunction(selector => {
    const layer = document.querySelector('img[data-motion][data-playing]');
    const still = layer?.previousElementSibling;
    if (!still?.matches(selector) || !layer.complete || !layer.naturalWidth ||
        !still.complete || !still.naturalWidth || Number(getComputedStyle(layer).opacity) < .95) return;
    const a = layer.getBoundingClientRect(), b = still.getBoundingClientRect();
    const shift = Math.max(...['left','top','width','height'].map(k => Math.abs(a[k]-b[k])));
    return { url: layer.currentSrc, shift, same: layer.dataset.motion === still.dataset.motion,
      accessible: layer.getAttribute('aria-hidden') === 'true' && !still.hasAttribute('aria-hidden') };
  }, selector, { timeout });
  const {url, shift, same, accessible} = await handle.jsonValue();
  await handle.dispose();
  assert.ok(same && accessible, selector + ' must keep the original accessible still');
  assert.ok(shift < .5, selector + ' drifted by ' + shift.toFixed(2) + 'px');
  if (local && !offline) assert.match(url,/\.webp\?/);
  else {
    assert.match(url,/^blob:/);
    const header = await p.evaluate(async url => (await (await fetch(url)).blob()).slice(0,64).text(), url);
    assert.ok(header.startsWith('RIFF') && header.includes('WEBP') && header.includes('ANIM'), selector + ' did not load an animated WebP');
  }
  await visibleImages(p);
  return url;
}

async function staticPrints(p) {
  await p.locator('html[data-motion="off"]').waitFor({ state: 'attached' });
  await visibleImages(p);
  const invalid = await p.evaluate(async offline => {
    const root = document.querySelector('dialog[open]') || document.querySelector('main');
    const images = [...root.querySelectorAll('img')];
    const bad = [];
    for (const img of images) {
      const url = img.currentSrc || img.src;
      if(img.matches('.pocket-chart,.calligraphy,.seascape,.sun-eye img') && url.startsWith('data:image/svg+xml,') && !url.includes('animate') && img.naturalWidth>0 && img.naturalWidth<=32)continue;
      let still = /\.webp(?:[?#]|$)/i.test(url) && !/\/(tumble|motion\/|rolls\/)/.test(url);
      if (offline && url.startsWith('blob:')) {
        const file = await (await fetch(url)).blob();
        still = (await file.slice(8, 12).text()) === 'WEBP' && (await file.slice(0, 64).text()).indexOf('ANIM') === -1;
      }
      if (!still || img.hasAttribute('data-playing')) bad.push(img.alt || url);
    }
    return bad;
  }, offline);
  assert.deepEqual(invalid, []);
}

async function normal(browser) {
  const p = await openMap(browser, 'no-preference');
  const card = '.broadside[href="#posters/confirmation-bias"]';
  await check('Map starts a print', async () => {
    await p.locator('html[data-motion="on"]').waitFor();
    assert.equal(await p.locator('[data-switch-motion], #motion').count(),0);
    await playing(p, '.door img');
  });
  await check('All six map illustrations play in place', async () => {
    for(let i = 0; i < 6; i++) {
      const door = '.door.t' + i;
      await p.locator(door).hover();
      await playing(p, door + ' img[data-motion="map' + i + '"]');
    }
    assert.equal(await p.evaluate(() => window.motionPeak), 1);
  });
  await p.locator('header a[href="#posters"]').click();
  await check('A tilted poster keeps the film registered with its still', async () => {
    const poster = '.broadside[href="#posters/anchoring"]';
    await p.locator(poster).hover({position:{x:32,y:52}});
    await p.waitForFunction(selector => {
      const link = document.querySelector(selector);
      const sheet = link.querySelector('.impression');
      return sheet.getBoundingClientRect().top < link.getBoundingClientRect().top - 2 &&
        !new DOMMatrix(getComputedStyle(sheet).transform).is2D;
    }, poster);
    await playing(p, poster + ' img');
  });
  await check('Hover transfers playback between gallery prints', async () => {
    const first = '.broadside[href="#posters/social-proof"]';
    const before = await p.locator(first + ' img:not([data-playing])').evaluate(i => i.src);
    const urls = [];
    for (const selector of [first, card, first, card]) {
      await p.locator(selector).hover();
      urls.push(await playing(p, selector + ' img'));
    }
    assert.equal(new Set(urls).size, urls.length, 'A replay reused a running animation');
    assert.equal(await p.locator(first + ' img:not([data-playing])').evaluate(i => i.src), before);
    assert.equal(await p.evaluate(() => window.motionPeak), 1);
  });
  await check('Crossing a card does not restart or steal playback', async () => {
    const before = await playing(p, card + ' img');
    await p.locator(card + ' h2').hover();
    await p.evaluate(() => {
      const other = document.querySelector('.broadside[href="#posters/social-proof"]');
      for(const type of ['pointerover','pointerout']){
        other.dispatchEvent(new PointerEvent(type, {bubbles:true, pointerType:'mouse', relatedTarget:document.body}));
      }
    });
    await p.waitForTimeout(190);
    assert.equal(await playing(p, card + ' img'), before);
  });
  await check('Keyboard focus transfers a print exactly once', async () => {
    const next = '.broadside[href="#posters/social-proof"]';
    await p.locator(next).focus();
    await playing(p, next + ' img');
    assert.equal(await p.evaluate(() => window.motionPeak), 1);
  });
  await p.locator(card).click();
  await p.locator('dialog[open]').waitFor();
  await check('Article animates its main print', () => playing(p, 'dialog[open] .main-art', 5000));
  await check('Changing system motion preferences clears the active article', async () => {
    await p.emulateMedia({reducedMotion:'reduce'});
    await staticPrints(p);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await playing(p, 'dialog[open] .main-art');
    assert.equal(await p.evaluate(() => window.motionPeak), 1);
  });
  await p.keyboard.press('Escape');
  await p.locator('dialog[open]').waitFor({ state: 'detached' });
  await check('Reduced motion restores the gallery and blocks hover', async () => {
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator(card).hover();
    await staticPrints(p);
    assert.equal(await p.locator(card + ' .impression').evaluate(el=>getComputedStyle(el).transform),'none');
    assert.equal(await p.locator('.broadside[data-lift]').count(),0);
  });
  await check('Reduced motion survives navigation and reload', async () => {
    await p.locator('header nav a[href="#map"]').click();
    await p.locator('.compass').waitFor();
    await p.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await p.locator('.door').first().hover();
    await staticPrints(p);
  });
  await p.context().close();
}

async function reduced(browser) {
  const p = await openMap(browser, 'reduce');
  await check('Reduced motion defaults to stills', async () => {
    await p.locator('.door').last().hover();
    await staticPrints(p);
  });
  await check('Reduced motion preserves the die exercise', async () => {
    await p.goto(base + '#chance/gamblers-fallacy');
    await p.locator('#roll').click();
    await p.locator('#roll:enabled').waitFor();
    assert.equal(await p.locator('.odds b').innerText(), '1 in 6');
    await staticPrints(p);
  });
  await check('Poster proof uses stills', async () => {
    await p.goto(base + '#posters');
    await p.locator('.broadside').first().waitFor();
    await p.emulateMedia({ media: 'print' });
    await staticPrints(p);
  });
  await p.context().close();
}

// Measure the painted pixels. Canvas drawImage(animatedImage) would only
// expose the first frame, even when the visible animation was halfway done.
async function replay(browser) {
  const sharp = require(require.resolve('sharp', {paths:[
    process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
  ]}));
  const film = await sharp(Buffer.from([255,0,0, 0,0,255, 255,0,0]),
    {raw:{width:1,height:3,pageHeight:1,channels:3}})
    .webp({lossless:true,delay:[670,1700,270],loop:0}).toBuffer();
  const p = await browser.newPage({viewport:{width:1280,height:900}, reducedMotion:'no-preference'});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.add(e.message));
  const card = '.print-card:nth-child(2) .broadside';
  await p.route('**/art/motion/*.webp*', route => route.fulfill({contentType:'image/webp',body:film}));
  async function color(channel, selector = card) {
    const layer = p.locator(selector + ' [data-playing]');
    assert.equal(await layer.evaluate(el => getComputedStyle(el).mixBlendMode), 'normal',
      'The still must not show through the animated ink');
    const box = await layer.boundingBox();
    const clip = {x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2),width:4,height:4};
    const pixels = await sharp(await p.screenshot({clip})).removeAlpha().raw().toBuffer();
    assert.ok(pixels[channel]>220 && pixels[2-channel]<35, 'Unexpected animation pixel '+[...pixels.subarray(0,3)]);
  }
  try {
    await p.goto(base+'#posters');
    await p.locator(card).hover();
    const first = await playing(p, card+' img');
    await color(0);
    await p.waitForTimeout(720);
    await color(2);
    await p.locator('.broadside').first().hover();
    await playing(p,'.print-card:first-child .broadside img');
    await p.locator(card).hover();
    assert.notEqual(await playing(p,card+' img'),first);
    await color(0);
    await p.locator(card+' [data-playing]').waitFor({state:'detached'});
    assert.equal(await p.locator(card+' img').count(),1,'The still should be the only remaining image');
    await p.getByRole('button', {name:'Index', exact:true}).click();
    const cover = '.cover[href="#influence"]';
    await p.locator(cover).hover();
    await playing(p, cover+' img');
    await color(0,cover);
    await p.emulateMedia({reducedMotion:'reduce'});
    await staticPrints(p);
  } finally {await p.context().close()}
}

// A mobile compositor can isolate a picture from the page's blend layer.
// Both the print and every moving replacement must stand on their own.
async function phoneMap(browser){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>errors.add(e.message));
  async function transparent(img){
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.naturalWidth;
    canvas.height=img.naturalHeight;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(img,0,0);
    const corners=[[0,0],[0,canvas.height-1],[canvas.width-1,0],[canvas.width-1,canvas.height-1]];
    return corners.every(([x,y])=>ctx.getImageData(x,y,1,1).data[3]<10);
  }
  try{
    for(const theme of ['light','dark']){
      await p.goto(base+'?theme='+theme+'#map',{waitUntil:'domcontentloaded',timeout:30000});
      await p.addStyleTag({content:'.compass,.compass *{mix-blend-mode:normal!important}'});
      const prints=p.locator('.cameo img[data-motion]:not([data-playing])');
      await prints.last().waitFor();
      assert.equal(await prints.count(),6);
      for(const img of await prints.all())assert.ok(await img.evaluate(transparent),theme+' map print has a visible matte');
      await p.emulateMedia({reducedMotion:'no-preference'});
      for(let i=0;i<6;i++){
        const door=p.locator('.door.t'+i);
        await door.focus();
        const layer=door.locator('img[data-playing]');
        assert.ok(await layer.evaluate(transparent),theme+' map film '+i+' has a visible matte');
        assert.equal(await layer.evaluate(i=>getComputedStyle(i.previousElementSibling).opacity),'0','Double exposure');
      }
      await p.emulateMedia({reducedMotion:'reduce'});
      await p.locator('[data-playing]').waitFor({state:'detached'});
      assert.ok(await prints.evaluateAll(images=>images.every(i=>getComputedStyle(i).opacity==='1')));
    }
  }finally{await p.context().close()}
}

async function touch(browser,width,height){
  const p = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>errors.add(e.message));
  try{
    await p.goto(base+'#posters',{waitUntil:'domcontentloaded',timeout:30000});
    await check(width+'px · touch gallery and article playback',async()=>{
      await playing(p,'.broadside img');
      await p.locator('.broadside[href="#posters/confirmation-bias"]').tap();
      await playing(p,'dialog[open] .main-art');
      if(width<=680){
        const frame=await p.locator('dialog[open] .margin-print').boundingBox();
        assert(frame && frame.width>=width*.68 && frame.y>=0 && frame.y+frame.height<=height,
          'the opening animation should be large and entirely in view');
      }
      await p.emulateMedia({reducedMotion:'reduce'});
      await staticPrints(p);
      if(width<=680){
        assert(await p.locator('dialog[open] .full-plate').isVisible());
        assert(await p.locator('dialog[open] .margin-print').isHidden());
      }
      await p.emulateMedia({reducedMotion:'no-preference'});
      await playing(p,'dialog[open] .main-art');
      await p.locator('dialog button[data-dismiss]').tap();
      await p.locator('dialog[open]').waitFor({state:'detached'});
      await playing(p,'.broadside img');
    });
    await check(width+'px · animate an example after scrolling',async()=>{
      await p.locator('header a[href="#examples"]').tap();
      await p.locator('.vignette').last().scrollIntoViewIfNeeded();
      await playing(p,'.vignette img');
      await visibleImages(p);
    });
  }finally{await p.context().close()}
}

async function run() {
  const browser = safari ? await webkit.launch({ headless: true }) : await chromium.launch({ channel: 'chrome', headless: true });
  try {
    await normal(browser);
    await reduced(browser);
    if(!offline && !local)await check('A replay paints the first frame and retires cleanly',()=>replay(browser));
    if(!offline && !local)await check('Phone map prints and films have their own transparency',()=>phoneMap(browser));
    await touch(browser,390,844);
    await touch(browser,820,1180);
  } finally {
    await browser.close();
  }
}
run().catch(err => errors.add(err.stack)).finally(() => {
  fs.mkdirSync('reports', { recursive: true });
  const result = { engine: safari ? 'webkit' : 'chrome', offline, checks: passed.length, passed, errors: [...errors] };
  fs.writeFileSync(report, JSON.stringify(result, null, 2) + '\n');
  console.log(report, passed.length, 'motion checks passed.');
  if (errors.size) {
    console.error([...errors]);
    process.exitCode = 1;
  }
});
