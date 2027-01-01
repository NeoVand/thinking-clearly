// Use the live map engraving in its resting pose, including its moving lid,
// for the launch icons. The smaller browser favicon is cut separately.
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const pkg = name => require(require.resolve(name,{paths:[
  path.resolve(__dirname,'..'),
  path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const {chromium} = pkg('playwright'), sharp = pkg('sharp');
const edition = path.resolve(__dirname,'../edition');

(async()=>{
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1536,height:1536},reducedMotion:'reduce'});
    await page.goto(pathToFileURL(path.join(edition,'index.html')).href+'?theme=dark#map');
    await page.locator('.sun-eye .lens').waitFor();
    await page.evaluate(async()=>{
      const dial = document.querySelector('.sun-eye');
      const plate = dial.querySelector('.dial-plate');
      plate.removeAttribute('srcset');
      await plate.decode();
      if(!plate.currentSrc.includes('sidereal-eye.webp')) throw Error('Missing night plate');
      const frame = document.createElement('div');
      frame.style.cssText='position:fixed;inset:0;display:grid;place-content:center;background:#081624;z-index:9999';
      document.body.append(frame);
      frame.append(dial);
      dial.style.cssText='margin:0;width:107vw';
      dial.querySelector('.lens').style.cssText='position:absolute;inset:0;width:100%;height:100%';
    });
    // The outer stars fit within the 80% safe circle of a maskable icon.
    const art = await page.screenshot();
    for(const size of [180,192,512]){
      await sharp(art).resize(size).removeAlpha().png({compressionLevel:9})
        .toFile(path.join(edition,'icon-'+size+'.png'));
    }
  } finally {
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
