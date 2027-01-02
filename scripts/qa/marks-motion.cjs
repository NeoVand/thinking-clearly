// Exercise the vector details independently of the GIF player.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const pkg=name=>require(require.resolve(name,{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const {chromium,webkit}=pkg('playwright'),sharp=pkg('sharp');
const url = pathToFileURL('edition/index.html').href;
const safari = process.argv.includes('--webkit');

// The actual printed symbols should carry roughly equal amounts of red,
// even where the foreground engraving obscures the red sunset.
async function palette(browser) {
  const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const families=[], lineWeights=[];
  for(const theme of ['light','dark']){
    await p.goto(url+'?theme='+theme+'#map');
    await p.evaluate(()=>document.fonts.ready);
    const {masthead,compass,symbols}=await p.evaluate(()=>{
      const colors=selector=>[...document.querySelector(selector).querySelectorAll('circle')].map(el=>getComputedStyle(el).fill);
      const marks=[...document.querySelectorAll('.door svg.family-mark')];
      return {
        masthead:colors('header .gaze'),compass:colors('.lens .pupil'),
        symbols:marks.map(svg=>[...svg.querySelectorAll('path,circle')].map(el=>getComputedStyle(el).fill))
      };
    });
    assert.deepEqual(masthead,compass,theme+' matched irises, black pupils and pinlights');
    assert.equal(masthead[2],'rgb(255, 255, 255)');
    assert.equal(symbols.length,6);
    families.push(symbols);
    lineWeights.push(await p.evaluate(()=>[
      '[data-mark=map] circle','[data-mark=search] circle',
      '.door [data-family=Evidence] circle','.door [data-family=Chance] [data-side="5"] path'
    ].map(selector=>parseFloat(getComputedStyle(document.querySelector(selector)).strokeWidth))));
    const screen=await p.screenshot(),reds=[];
    for(const icon of await p.locator('header nav .ink-mark').all()){
      const box=await icon.boundingBox();
      const {data}=await sharp(screen).extract({
        left:Math.round(box.x),top:Math.round(box.y),width:Math.round(box.width),height:Math.round(box.height)
      }).removeAlpha().raw().toBuffer({resolveWithObject:true});
      let red=0;
      for(let i=0;i<data.length;i+=3)if(data[i]-data[i+1]>85&&data[i]-data[i+2]>105)red++;
      reds.push(red);
    }
    assert.equal(reds.length,3);
    assert.ok(Math.min(...reds)>24&&Math.max(...reds)<2*Math.min(...reds),theme+' red coverage '+reds);
  }
  for(const [i,mark] of families[0].entries())assert.notDeepEqual(mark,families[1][i],'missing night printing '+i);
  for(const [i,weight] of lineWeights[0].entries()){
    assert.ok(lineWeights[1][i]>0 && lineWeights[1][i]<weight,'night line weight '+i);
  }
  await p.close();
}

(async()=>{
  const browser = safari ? await webkit.launch() : await chromium.launch({channel:'chrome'});
  try {
    const errors = [];
    const page = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
    page.on('pageerror',err=>errors.push(err.message));
    // A cold load of the whole gallery can outlast the 880 ms first cue.
    // Take the reference before starting any of the six animations.
    const start=new Date('2026-01-01T00:00:00Z');
    await page.clock.install({time:start});
    await page.clock.pauseAt(new Date(start.getTime()+200));
    await page.goto(url+'#posters');
    const links = page.locator('.wall-topics a:has(.family-mark)');
    const marks = links.locator('.family-mark');
    const frames = ()=>marks.evaluateAll(list=>list.map(x=>x.innerHTML));
    const gaze = (device=page)=>device.locator('.seal .gaze').evaluate(el=>{
      const m=el.transform.baseVal.getItem(0).matrix;
      return [m.e,m.f];
    });
    const still = await frames();
    assert.equal(still.length,6);
    const iris = page.locator('header .gaze circle').first();
    assert.equal(await iris.evaluate(el=>getComputedStyle(el).fill),'rgb(223, 55, 21)','masthead vermilion');
    await page.evaluate(()=>{
      window.blinks=0;
      window.order=[];
      for(const mark of document.querySelectorAll('.wall-topics .family-mark')){
        const track = new MutationObserver(()=>{window.order.push(mark.dataset.family);track.disconnect()});
        track.observe(mark,{subtree:true,attributes:true});
      }
      const lid = document.querySelector('.seal clipPath path');
      const open = lid.getAttribute('d');
      new MutationObserver(()=>{if(lid.getAttribute('d')!==open) window.blinks++}).observe(lid,{attributes:true});
    });
    await page.clock.runFor(9000);
    assert.ok(await page.evaluate(()=>window.blinks>0),'no blink in nine seconds');
    assert.deepEqual(await page.evaluate(()=>window.order),await links.allTextContents(),'staggered entry');
    assert.deepEqual(await frames(),still,'intro did not settle');
    await page.clock.resume();
    await page.mouse.move(1320,860);
    await page.clock.runFor(240);
    const [x,y] = await gaze();
    assert.ok(x>8 && y>3,'logo did not follow pointer');
    await page.mouse.move(1,2);
    await page.clock.runFor(240);
    assert.ok((await gaze()).every(v=>v<0),'logo did not follow direction change');
    for(const event of ['hover','focus']){
      for(let i=0;i<6;i++){
        const link=links.nth(i);
        await link[event]();
        await page.clock.runFor(350);
        assert.notEqual((await frames())[i],still[i],event+' missed '+i);
        await page.clock.runFor(670);
        assert.deepEqual(await frames(),still,event+' did not settle');
      }
    }
    for(const a of await page.locator('header nav a').all()){
      await a.hover();
      assert.ok(await a.evaluate(el=>el.getAnimations({subtree:true}).length>0),'header motion missing');
    }
    // With the gallery scrolled down, the visible eye belongs to the article.
    await page.locator('.deck .broadside').last().click();
    const eye = page.locator('dialog[open] .brand .seal');
    await eye.waitFor();
    const rect = await eye.boundingBox();
    await page.mouse.move(rect.x+rect.width/2,rect.y);
    await page.clock.runFor(250);
    assert.ok((await gaze())[1]<-6,'article eye tracked the hidden masthead');
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({state:'hidden'});
    await page.evaluate(()=>window.scrollTo(0,0));
    await links.first().hover();
    await page.clock.runFor(150);
    for(const policy of ['reduced','print']){
      if(policy==='reduced')await page.emulateMedia({reducedMotion:'reduce'});
      if(policy==='print') await page.emulateMedia({media:'print',reducedMotion:'no-preference'});
      await page.mouse.move(730,325);
      await links.nth(3).dispatchEvent('pointerover',{pointerType:'mouse'});
      await page.clock.runFor(300);
      assert.deepEqual(await frames(),still,policy+' did not stop icon');
      assert.deepEqual(await gaze(),[0,0],policy+' did not stop eye');
    }
    // The same engravings appear below the last poster in every chapter.
    await page.emulateMedia({media:'screen',reducedMotion:'no-preference'});
    await page.goto(url+'#value');
    for(const [part,gesture] of [['dawn','sunrise'],['speech','speak']]){
      const link=page.locator('.chapter-turn a:has(.'+part+')');
      await link.hover();
      assert.equal(await link.locator('.'+part).first().evaluate(el=>getComputedStyle(el).animationName),
        gesture,'missing chapter footer animation');
    }
    const phone = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    phone.on('pageerror',err=>errors.push(err.message));
    await phone.clock.install();
    await phone.goto(url+'?theme=dark#posters');
    await phone.clock.runFor(900);
    assert.ok((await gaze(phone))[0]>6,'no short glance on touch device');
    await phone.locator('header').dispatchEvent('pointerdown',{pointerType:'touch',clientX:30,clientY:709});
    await phone.clock.runFor(235);
    assert.ok((await gaze(phone))[1]>10,'no tracking on touch');
    await phone.clock.runFor(1250);
    assert.ok((await gaze(phone)).every(d=>Math.abs(d)<.2),'touch glance did not settle');
    // The phone borrows the rail from the wall. It should introduce the
    // visible engravings once the sheet is open, without a hover gesture.
    await phone.clock.pauseAt(new Date(await phone.evaluate(()=>Date.now()+500)));
    await phone.locator('.family-picker').dispatchEvent('click');
    const mobile=phone.locator('.family-sheet[open] .family-mark');
    const impressions=()=>mobile.evaluateAll(list=>list.map(el=>el.innerHTML));
    const first=await impressions();
    assert.equal(first.length,6);
    await phone.clock.runFor(530);
    assert.notEqual((await impressions())[0],first[0],'no touch introduction');
    await phone.clock.runFor(800);
    assert.deepEqual(await impressions(),first,'first sheet icon did not settle');
    assert.ok(await phone.evaluate(()=>{
      const lids=[...document.querySelectorAll('.family-mark clipPath')];
      return lids.length>1 && lids.every(lid=>document.getElementById(lid.id)===lid &&
        lid.closest('svg').querySelector('[clip-path]').getAttribute('clip-path')==='url(#'+lid.id+')');
    }),'blinking icons share a clipping path');
    await palette(browser);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','passed mark interaction and motion preferences.');
  } finally {
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
