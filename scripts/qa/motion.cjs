// Serve edition/ on EDITION_PORT, or use scripts/polish.cjs for the offline proof.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
process.chdir(path.resolve(__dirname, '../..'));
const { chromium, webkit } = require(require.resolve('playwright', { paths: [
  process.cwd(), path.join(process.env.HOME, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari = process.argv.includes('--webkit');
const offline = process.argv.includes('--offline');
const base = 'http://127.0.0.1:' + (process.env.EDITION_PORT || '4179') + '/' + (offline ? 'proof.html' : '');
const report = 'reports/motion' + (safari ? '-webkit' : '') + (offline ? '-offline' : '') + '.json';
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
    window.galleryPeak = 0;
    new MutationObserver(() => {
      window.galleryPeak = Math.max(window.galleryPeak, document.querySelectorAll('.cut img[data-playing]').length);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-playing'] });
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
  // Capture the loaded source in the same frame as the playing flag.
  const handle = await p.waitForFunction(({ selector, offline }) => {
    const image = [...document.querySelectorAll(selector)].find(i =>
      i.matches('img[data-motion][data-playing]') && i.complete && i.naturalWidth &&
      (offline ? i.currentSrc.startsWith('blob:') : /\.gif(?:[?#]|$)/i.test(i.currentSrc)));
    return image && image.currentSrc;
  }, { selector, offline }, { timeout });
  if (offline) {
    const header = await handle.evaluate(async url => (await (await fetch(url)).blob()).slice(0, 4).text());
    assert.equal(header, 'GIF8', selector + ' did not load a GIF');
  }
  await handle.dispose();
  await visibleImages(p);
}

async function staticPrints(p) {
  await p.locator('#motion[aria-pressed="false"]').waitFor({ state: 'attached' });
  await visibleImages(p);
  const invalid = await p.evaluate(async offline => {
    const root = document.querySelector('dialog[open]') || document.querySelector('main');
    const images = [...root.querySelectorAll('img')];
    const bad = [];
    for (const img of images) {
      const url = img.currentSrc || img.src;
      let still = /\.webp(?:[?#]|$)/i.test(url) && !/\/(tumble|rolls\/)/.test(url);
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
  const card = '.cut[href="#all/confirmation"]';
  await check('Map starts a print', async () => {
    await p.locator('#motion[aria-pressed="true"]').waitFor();
    await playing(p, '.door img');
  });
  await p.locator('header a[href="#all"]').click();
  await check('Hover transfers playback between gallery prints', async () => {
    for (const selector of ['.cut[href="#all/survivorship-bias"]', card]) {
      await p.locator(selector).hover();
      await playing(p, selector + ' img');
    }
    assert.equal(await p.evaluate(() => window.galleryPeak), 1);
  });
  await p.locator(card).click();
  await p.locator('dialog[open]').waitFor();
  await check('Article animates its main print', () => playing(p, 'dialog[open] .main-art', 5000));
  await p.keyboard.press('Escape');
  await p.locator('dialog[open]').waitFor({ state: 'detached' });
  await check('Pause restores the gallery and blocks hover', async () => {
    await p.locator('#motion').click();
    await p.locator(card).hover();
    await staticPrints(p);
  });
  await check('Pause survives navigation and reload', async () => {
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
    await p.goto(base + '#chance/gambler');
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

async function touch(browser,width,height){
  const p = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>errors.add(e.message));
  try{
    await p.goto(base+'#all',{waitUntil:'domcontentloaded',timeout:30000});
    await check(width+'px · touch gallery and article playback',async()=>{
      await playing(p,'.cut img');
      await p.locator('.cut[href="#all/confirmation"]').tap();
      await playing(p,'dialog[open] .main-art');
      await p.locator('dialog .article-motion').tap();
      await staticPrints(p);
      await p.locator('dialog .article-motion').tap();
      await playing(p,'dialog[open] .main-art');
      await p.locator('dialog button[data-dismiss]').tap();
      await p.locator('dialog[open]').waitFor({state:'detached'});
      await playing(p,'.cut img');
    });
    await check(width+'px · animate an example after scrolling',async()=>{
      await p.locator('header a[href="#life"]').tap();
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
