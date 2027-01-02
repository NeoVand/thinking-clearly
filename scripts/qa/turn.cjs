// Stop the main portrait in transit. The correct drawing and a working
// article must remain available even when the large illustration never arrives.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const base=process.env.EDITION_URL||(process.env.EDITION_PORT?'http://127.0.0.1:'+process.env.EDITION_PORT+'/':pathToFileURL('edition/index.html').href);
const folder='reports/turn/';
fs.mkdirSync(folder,{recursive:true});

(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  const errors=[];
  try{
    for(const phone of [false,true]){
      const p=await browser.newPage({
        viewport:phone?{width:390,height:844}:{width:1440,height:900},
        hasTouch:phone,isMobile:phone,reducedMotion:'no-preference'
      });
      p.setDefaultTimeout(process.env.EDITION_URL?20000:5500);
      p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(()=>{
        window.turns=[];
        // The outgoing sheet must be gone before the next one settles.
        // No old snapshot, no transport or masks on a separate art layer.
        const capture=document.startViewTransition;
        if(capture)document.startViewTransition=function(...args){
          window.turns.push('unexpected snapshot');
          return capture.apply(this,args);
        };
        const animate=Element.prototype.animate;
        Element.prototype.animate=function(frames,options){
          const mode=document.documentElement.dataset.readerTurn;
          if(mode&&this.matches('dialog > article,main')){
            window.turns.push(mode);
            if(frames.some(f=>Object.keys(f).some(k=>k!=='opacity')||f.opacity<.65) ||
               options.duration>180)window.turns.push('intrusive motion');
          }else if(this.closest('.folio')){
            window.turns.push('unexpected '+this.className);
          }
          return animate.call(this,frames,options);
        };
      });
      let release,masterRequests=0;
      const waitForPlate=new Promise(resolve=>release=resolve);
      await p.route('**/art/portrait-stills/0.webp*',async route=>{
        await waitForPlate;
        await route.continue();
      });
      p.on('request',r=>{if(r.url().includes('/art/folio/0.webp'))masterRequests++});
      await p.route('**/art/portrait-stills/2.webp*',route=>route.abort());
      const page=slug=>p.waitForFunction(slug=>selected?.slug===slug&&document.querySelector('dialog[open] h1')?.textContent===selected.name,slug);
      const clean=()=>p.waitForFunction(()=>!document.querySelector('[data-reader-turn],dialog[open] .full-plate [aria-busy]'));
      const read=()=>p.evaluate(()=>window.turns.splice(0));
      const after=async action=>assert.deepEqual(await read(),[action]);
      const snap=tag=>p.screenshot({path:folder+(safari?'webkit-':'')+(phone?'phone-':'desk-')+tag+'.jpg',quality:86});
      const click=el=>phone?el.tap():el.click();
      const idea=p.locator('.broadside[href="#posters/confirmation-bias"]');
      const sheet=p.locator('dialog.detail');
      const player=sheet.locator('.full-plate .portrait-player');
      const still=player.locator('.portrait-still');
      const status=sheet.locator('.portrait-status .family-mark');
      const t=base+(base.includes('?')?'&':'?')+'theme='+(phone?'dark':'light');
      await p.goto(t+'#posters',{waitUntil:'domcontentloaded'});
      const source=await idea.locator('.portrait-still').getAttribute('src');
      await click(idea);
      await page('confirmation-bias');
      assert.equal(await sheet.locator('.bar,.paging').count(),0);
      assert.ok(await sheet.getByRole('button',{name:'Back to Posters'}).isVisible());
      await status.waitFor();
      assert.equal(await sheet.evaluate(el=>el.scrollTop),0);
      await after('open');
      assert.equal(await sheet.locator('.margin-print,.full-plate [data-playing]').count(),0);
      assert.equal(await player.getAttribute('aria-busy'),'true');
      assert.equal(await still.getAttribute('src'),source,'gallery and reader should share the first frame');
      const mask=()=>player.evaluate(el=>getComputedStyle(el.parentElement).maskImage);
      const before=await mask();
      assert.equal(before==='none',!phone,'the night mask should be in place before loading');
      await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-reader-turn'));
      if(!phone){
        await click(sheet.locator('.turn-scene'));
        assert.equal(await sheet.locator('.turn-scene span').textContent(),'2 / 2');
        await sheet.evaluate(d=>d.scrollTop=0);
        await sheet.locator('.case:last-child').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      }
      await p.evaluate(()=>document.fonts.ready);
      await snap('waiting');
      const box=await sheet.locator('.hero-plate').boundingBox();
      release();
      await clean();
      await still.evaluate(el=>el.decode());
      assert.ok(await status.isHidden());
      assert.equal(await mask(),before);
      assert.equal(masterRequests,0,'only the first frame is needed for normal playback');
      assert.deepEqual(await read(),[],'no separate transition when the portrait arrives');
      const ready=await sheet.locator('.hero-plate').boundingBox();
      assert.ok(Math.abs(box.height-ready.height)<1&&Math.abs(box.y-ready.y)<1,'portrait arrival shifted the article');
      await snap('plate');
      await p.keyboard.press('ArrowRight');
      await page('social-proof');
      await clean();
      await still.evaluate(el=>el.decode());
      assert.match(await still.getAttribute('src'),/folio\/2\.webp/,'a missing frame should show the original portrait');
      assert.equal(await player.getAttribute('aria-label'),await still.getAttribute('alt'));
      assert.equal(await player.getAttribute('role'),'img');
      await after('page');
      await p.keyboard.press('ArrowLeft');
      await page('confirmation-bias');
      await after('page');
      await p.keyboard.press('Escape');
      await sheet.waitFor({state:'hidden'});
      await after('close');
      await clean();
      await click(idea);
      await page('confirmation-bias');
      await clean();
      await player.locator('img[data-playing]').waitFor();
      assert.equal(await mask(),before);
      await after('open');
      // Printing during playback should use the original full-resolution
      // illustration. Closing the preview should restore the same page.
      await p.emulateMedia({media:'print'});
      await player.locator('img[data-master]').waitFor();
      await clean();
      assert.equal(await player.locator('img[data-playing]').count(),0);
      assert.match(await still.getAttribute('src'),/folio\/0\.webp/);
      const print=await player.boundingBox();
      assert.ok(Math.abs(print.width/print.height-.75)<.005,'the print should fill a 3:4 frame');
      await p.emulateMedia({media:'screen'});
      await player.locator('img.portrait-still:not([data-master])').waitFor();
      await clean();
      assert.equal(await still.getAttribute('src'),source);
      assert.equal(await mask(),before);
      // The entry stays the same, but each example and the return to the
      // original idea should still turn a page, on touch as well as desktop.
      for(const [index,control] of ['.casebook .case:first-child','.next-scene'].entries()){
        await click(sheet.locator(control));
        await p.waitForFunction(i=>document.querySelector('dialog[open] .vignette-page h1')?.textContent===
          lookup.confirmation.cases[i][0],index);
        await clean();
        await after('page');
      }
      await click(sheet.locator('.scene-idea'));
      await page('confirmation-bias');
      await clean();
      await after('page');
      assert.equal(await p.locator('[data-carry], [data-transfer]').count(),0,'illustration still pinned');
      const target=sheet.locator('.link-idea').first();
      await target.scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>{
        const image=document.querySelector('dialog[open] .link-idea img:not([data-playing])');
        return image?.complete&&image.naturalWidth>0;
      });
      const slug=await target.evaluate(a=>a.hash.split('/')[1]);
      await read();
      await click(target);
      await page(slug);
      await after('page');
      await p.goBack();
      await page('confirmation-bias');
      await clean();
      assert.ok(await target.evaluate(a=>a===document.activeElement));
      // Request reduced motion as soon as the next portrait is in place.
      await p.keyboard.press('ArrowRight');
      await page('social-proof');
      await clean();
      await p.emulateMedia({reducedMotion:'reduce'});
      await p.locator('html[data-motion=off]').waitFor({state:'attached'});
      await clean();
      await read();
      await p.keyboard.press('ArrowLeft');
      await page('confirmation-bias');
      await clean();
      assert.match(await still.getAttribute('src'),/folio\/0\.webp/,'quiet mode should load the full master');
      assert.equal(await player.getAttribute('role'),'img');
      await p.keyboard.press('Escape');
      await sheet.waitFor({state:'hidden'});
      assert.deepEqual(await read(),[],'system motion preference should apply immediately');
      await p.emulateMedia({reducedMotion:'no-preference'});
      await p.goto(t+'&direct#posters/anchoring');
      await page('anchoring');
      assert.equal(new URL(p.url()).hash,'#posters/anchoring');
      assert.deepEqual(await read(),[],'a direct link should not animate from a blank page');
      // Two arrow keys within a single frame must turn exactly two pages.
      const two=await p.evaluate(()=>{
        const wanted=activeList[(activeList.indexOf(selected)+2)%activeList.length].slug;
        for(let n=0;n<2;n++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
        return wanted;
      });
      await page(two);
      await clean();
      assert.deepEqual(await read(),['page','page']);
      await click(p.locator('#find'));
      await p.waitForFunction(()=>document.activeElement.matches('input[type=search]'));
      await after('close');
      await clean();
      await p.getByRole('combobox',{name:'Search ideas or situations'}).fill('sunny apartment');
      const choice=p.locator('.finder a[href="#posters/confirmation-bias/case-1"]');
      await choice.locator('img').evaluate(i=>i.decode());
      await click(choice);
      await p.waitForFunction(()=>selected?.id==='confirmation'&&
        document.querySelector('dialog[open] .vignette-page h1')?.textContent===lookup.confirmation.cases[0][0]);
      assert.ok(await p.evaluate(()=>!!document.activeElement.closest('.case')));
      await after('open');
      await p.keyboard.press('/');
      await p.waitForFunction(()=>document.activeElement.matches('input[type=search]'));
      assert.equal(await p.getByRole('combobox').inputValue(),'sunny apartment');
      await after('close');
      await p.route('**/art/folio/p14.webp*',route=>route.abort());
      await p.route('**/art/portrait-stills/p14.webp*',route=>route.abort());
      await p.goto(t+'&missing#posters/survivorship-bias');
      await page('survivorship-bias');
      await clean();
      await status.waitFor();
      assert.equal(await player.getAttribute('aria-label'),'Illustration unavailable');
      assert.equal(await player.getAttribute('role'),'img');
      assert.equal(await player.locator('img[data-playing]').count(),0);
      await p.emulateMedia({reducedMotion:'reduce'});
      await p.goto(t+'&quiet#posters/inattentional-blindness');
      await page('inattentional-blindness');
      await clean();
      await p.keyboard.press('ArrowRight');
      await p.waitForFunction(()=>selected?.id!=='inattentional-blindness');
      await p.keyboard.press('Escape');
      await sheet.waitFor({state:'hidden'});
      assert.deepEqual(await read(),[],'reduced motion on direct visit, page turn and close');
      if(phone){
        // A shared link renders the article before the playback script runs.
        await p.emulateMedia({reducedMotion:'no-preference'});
        masterRequests=0;
        await p.goto(t+'&shared#posters/confirmation-bias');
        await page('confirmation-bias');
        await player.locator('img[data-playing]').waitFor();
        await player.evaluate(el=>window.originalPlayer=el);
        await p.setViewportSize({width:844,height:390});
        await clean();
        assert.ok(await player.evaluate(el=>el===window.originalPlayer),'rotation should keep the same player');
        assert.equal(await still.getAttribute('src'),source);
        assert.equal(masterRequests,0,'rotation should not download a second drawing');
      }
      await p.close();
    }
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','passed reader opening, slow and missing art, paging, closing, related ideas, direct links and reduced motion.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
