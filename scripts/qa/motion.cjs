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
    return visible.length && visible.every(i => i.complete && i.naturalWidth > 0);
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
  await check('Paper, ink and caption lift together while the link stays still', async () => {
    const poster = '.broadside[href="#posters/anchoring"]';
    const link = p.locator(poster);
    const positions = () => link.evaluate(el => {
      const top = el.getBoundingClientRect().top;
      const box = node => {
        const r = node.getBoundingClientRect();
        return {top:r.top-top,width:r.width,height:r.height};
      };
      return ['.impression','.portrait-print','.portrait-still','.quote h2','.caption.concise','.print-mark']
        .map(s=>box(el.querySelector(s))).concat(box(el.parentNode.querySelector('.view-print')));
    });
    await p.mouse.move(1,1);
    await p.evaluate(()=>document.fonts.ready);
    await link.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const rest=await positions();
    await link.hover({position:{x:32,y:52}});
    await link.locator('.paper-curl').waitFor();
    await link.evaluate(el=>Promise.all(el.querySelector('.impression').getAnimations().map(a=>a.finished)));
    const raised=await positions();
    const lift=rest[0].top-raised[0].top;
    assert.ok(lift>3,'the sheet should lift');
    raised.forEach((r,i)=>{
      assert.ok(Math.abs(r.width-rest[i].width)<.5 && Math.abs(r.height-rest[i].height)<.5,'unexpected zoom');
      assert.ok(Math.abs(rest[i].top-r.top-(i<5?lift:0))<.5,'the artwork, paper or controls slipped');
    });
    await playing(p, poster + ' img');
    const print = link.locator('..').locator('.view-print');
    assert.ok(await print.evaluate(button => {
      const r = button.getBoundingClientRect();
      return button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    }), 'the poster link must leave View print clickable');
    await print.hover();
    await link.locator('.paper-curl').waitFor({state:'hidden'});
    await p.mouse.move(1,1);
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
    // Moving within the card should not scroll its upper half out of view.
    const title = await p.locator(card + ' h2').boundingBox();
    await p.mouse.move(title.x+title.width/2,title.y+title.height/2);
    assert.ok(await p.locator(card+' h2').evaluate(e=>e.matches(':hover')));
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
    await p.locator(card).press('ArrowRight');
    assert.ok(await p.locator(next).evaluate(el=>el.matches(':focus-visible')));
    await playing(p, next + ' img');
    await p.locator(next+' .paper-curl').waitFor();
    assert.equal(await p.evaluate(() => window.motionPeak), 1);
  });
  await p.locator(card).click();
  await p.locator('dialog[open]').waitFor();
  await check('Article animates its full portrait', () => playing(p, 'dialog[open] .full-plate .portrait-still', 5000));
  await check('Changing system motion preferences clears the active article', async () => {
    await p.emulateMedia({reducedMotion:'reduce'});
    await staticPrints(p);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await playing(p, 'dialog[open] .full-plate .portrait-still');
    assert.equal(await p.evaluate(() => window.motionPeak), 1);
  });
  await p.keyboard.press('Escape');
  await p.locator('dialog[open]').waitFor({ state: 'detached' });
  await check('Reduced motion restores the gallery and blocks hover', async () => {
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator(card).hover();
    await staticPrints(p);
    assert.equal(await p.locator(card + ' .impression').evaluate(el=>getComputedStyle(el).transform),'none');
    assert.equal(await p.locator(card + ' .paper-curl').isVisible(),false);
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
  const frames = [[255,0,0],[0,0,255],[255,0,0]].map(color=>Buffer.alloc(24*32*3,Buffer.from(color)));
  const film = await sharp(Buffer.concat(frames), {raw:{width:24,height:96,pageHeight:32,channels:3}})
    .webp({lossless:true,delay:[850,1500,210],loop:0}).toBuffer();
  const p = await browser.newPage({viewport:{width:1280,height:900}, reducedMotion:'no-preference'});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.add(e.message));
  const card = '.print-card:nth-child(2) .broadside';
  await p.route('**/art/motion/*.webp*', route => route.fulfill({contentType:'image/webp',body:film}));
  async function color(channel, selector = card) {
    const layer = p.locator(selector + ' [data-playing]');
    await p.waitForTimeout(170); // wait out the brief entrance of the ink
    assert.equal(await layer.evaluate(el => getComputedStyle(el).mixBlendMode), 'normal',
      'The still must not show through the animated ink');
    const box = await layer.boundingBox();
    const clip = {x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2),width:4,height:4};
    const pixels = await sharp(await p.screenshot({clip})).removeAlpha().raw().toBuffer();
    // Daylight paper darkens the blue channel. Check a saturated primary
    // with the complementary channel absent over the entire 4×4 sample.
    for(let i=0;i<pixels.length;i+=3)assert.ok(pixels[i+channel]>190 && pixels[i+2-channel]<35,
      'Unexpected animation pixel '+[...pixels.subarray(i,i+3)]);
  }
  try {
    await p.goto(base+'#posters');
    await p.locator(card).hover();
    const first = await playing(p, card+' img');
    await color(0);
    await p.waitForTimeout(760);
    await color(2);
    // A source URL alone cannot catch a restarted decoder. Blue must stay
    // blue through opening the plate and returning to the wall mid-film.
    const before = await p.locator(card+' [data-playing]').elementHandle();
    await p.locator(card).evaluate(el=>el.click());
    const article='dialog[open] .full-plate';
    await p.locator(article+' [data-playing]').waitFor();
    assert.ok(await before.evaluate(img=>!!img.closest('dialog[open] .full-plate')));
    await color(2,article);
    await p.keyboard.press('Escape');
    await p.locator(card+' [data-playing]').waitFor();
    assert.ok(await before.evaluate(img=>!!img.closest('.broadside')));
    await color(2);
    await p.locator('.broadside').first().hover();
    await playing(p,'.print-card:first-child .broadside img');
    await p.locator(card).hover();
    const replay = await playing(p,card+' img');
    assert.notEqual(replay,first);
    await color(0);
    // A held hover must actually paint the second cycle, without swapping
    // the image or letting another automatic preview take its place.
    await p.waitForTimeout(16*160+920);
    assert.equal(await playing(p,card+' img'),replay);
    await color(2);
    await p.mouse.move(1,1);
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

// A click can interrupt a download as well as an already playing loop.
// Hold that download, open the reader, then turn the page during a replay.
async function portrait(browser) {
  const p=await browser.newPage({viewport:{width:1400,height:940},reducedMotion:'no-preference'});
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>errors.add(e.message));
  let release,count=0;
  const blocked=new Promise(resolve=>release=resolve);
  await p.route('**/art/motion/0.webp*',async route=>{
    count++;
    await blocked;
    await route.continue();
  });
  // Simulate a cache still holding a square study from an earlier edition.
  await p.route('**/art/motion/2.webp*',r=>r.fulfill({path:'edition/art/motion/s0.webp'}));
  const player=p.locator('dialog[open] .full-plate .portrait-player');
  const film=player.locator('[data-playing]');
  try{
    const request=p.waitForRequest('**/art/motion/0.webp*');
    await p.goto(base+'?theme=dark#posters');
    const first=p.locator('.broadside[href="#posters/confirmation-bias"]');
    await first.focus();
    await request;
    const resting=await first.locator('.portrait-still').getAttribute('src');
    await first.press('Enter');
    await player.locator('.portrait-still').evaluate(img=>img.decode());
    await player.focus();
    assert.equal(await player.locator('.portrait-still').getAttribute('src'),resting);
    assert.equal(await film.count(),0);
    release();
    await film.waitFor();
    const src=await film.getAttribute('src');
    assert.equal(count,1,'opening the same print restarted its download');
    assert.equal(await player.locator('.portrait-still').evaluate(el=>getComputedStyle(el).opacity),'0');
    await film.waitFor({state:'detached'});
    await player.press('Space');
    await film.waitFor();
    assert.notEqual(await film.getAttribute('src'),src,'replay must begin at the first frame');
    await p.keyboard.press('ArrowRight');
    await p.locator('dialog[open] [data-reel-failed]').waitFor();
    assert.equal(await film.count(),0,'stale square film displayed over a tall portrait');
    assert.equal(await player.getAttribute('role'),'img','failed film has no replay action');
    assert.equal(await player.locator('.portrait-still').evaluate(el=>getComputedStyle(el).opacity),'1');
  }finally{
    release();
    await p.context().close();
  }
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
      await playing(p,'dialog[open] .full-plate .portrait-still');
      if(width<=680){
        const frame=await p.locator('dialog[open] .full-plate .portrait-player').boundingBox();
        assert(frame && Math.min(frame.width,frame.height*.75)>=width*.6 && frame.y>=0 && frame.y+frame.height<=height,
          'the opening animation should be large and entirely in view');
      }
      await p.emulateMedia({reducedMotion:'reduce'});
      await staticPrints(p);
      if(width<=680){
        assert(await p.locator('dialog[open] .full-plate').isVisible());
        assert(await p.locator('dialog[open] .portrait-still[data-master]').isVisible());
      }
      await p.emulateMedia({reducedMotion:'no-preference'});
      await playing(p,'dialog[open] .full-plate .portrait-still');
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
    if(!offline && !local)await check('Hover loops the painted frames until pointer exit',()=>replay(browser));
    if(!offline && !local)await check('Interrupted portrait download, keyboard replay and stale film',()=>portrait(browser));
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
