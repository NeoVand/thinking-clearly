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
            window.turns.push(this.matches('.full-plate')?'late portrait':'unexpected '+this.className);
          }
          return animate.call(this,frames,options);
        };
      });
      let release,portraitRequests=0;
      const waitForPlate=new Promise(resolve=>release=resolve);
      await p.route('**/art/folio/0.webp*',async route=>{
        portraitRequests++;
        await waitForPlate;
        await route.continue();
      });
      await p.route('**/art/folio/2.webp*',route=>route.abort());
      const page=slug=>p.waitForFunction(slug=>selected?.slug===slug&&document.querySelector('dialog[open] h1')?.textContent===selected.name,slug);
      const clean=()=>p.waitForFunction(()=>!document.querySelector('[data-reader-turn],.full-plate[aria-busy],.awaiting-portrait'));
      const read=()=>p.evaluate(()=>window.turns.splice(0));
      const after=async action=>{
        const actions=(await read()).filter(name=>name!=='late portrait');
        assert.deepEqual(actions,[action]);
      };
      const snap=tag=>p.screenshot({path:folder+(safari?'webkit-':'')+(phone?'phone-':'desk-')+tag+'.jpg',quality:86});
      const click=el=>phone?el.tap():el.click();
      const idea=p.locator('.broadside[href="#posters/confirmation-bias"]');
      const sheet=p.locator('dialog.detail');
      const t=base+(base.includes('?')?'&':'?')+'theme='+(phone?'dark':'light');
      await p.goto(t+'#posters',{waitUntil:'domcontentloaded'});
      await idea.locator('img:not([data-playing])').evaluate(el=>el.decode());
      await click(idea);
      await page('confirmation-bias');
      assert.equal(await sheet.locator('.bar,.paging').count(),0);
      assert.ok(await sheet.getByRole('button',{name:'Back to Posters'}).isVisible());
      if(phone)await sheet.locator('.margin-print img[data-playing]').waitFor();
      else await sheet.locator('.awaiting-portrait').waitFor();
      assert.equal(await sheet.evaluate(el=>el.scrollTop),0);
      await after('open');
      if(phone){
        assert.equal(portraitRequests,0,'avoid downloading the hidden portrait');
        assert.ok(await sheet.locator('.full-plate').isHidden());
      }else{
        assert.equal(await sheet.locator('.ink-proof').count(),0,'no square study while the portrait loads');
        assert.equal(await sheet.locator('.full-plate').getAttribute('aria-busy'),'true');
        assert.ok(await sheet.locator('.full-plate').evaluate(el=>Number(getComputedStyle(el).opacity)>=.65),'do not hide a drawable portrait while decoding');
        assert.match(await sheet.locator('.full-plate').evaluate(el=>el.style.backgroundImage),/folio\/0\.webp/);
      }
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
      assert.deepEqual(await read(),phone?[]:['late portrait'],'only a visible slow portrait should develop, in its final frame');
      const ready=await sheet.locator('.hero-plate').boundingBox();
      assert.ok(Math.abs(box.height-ready.height)<1&&Math.abs(box.y-ready.y)<1,'portrait arrival shifted the article');
      if(!phone)await sheet.locator('.full-plate').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      await snap('plate');
      await p.keyboard.press('ArrowRight');
      await page('social-proof');
      if(phone)await sheet.locator('.margin-print img[data-playing]').waitFor();
      else{
        await sheet.locator('.ink-proof.has-study').waitFor();
        assert.ok(await sheet.evaluate(d=>d.querySelector('.full-plate').getAttribute('aria-label')===d.querySelector('.margin-print img').alt));
      }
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
      await after('open');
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
      // Request reduced motion as soon as the next study is in place.
      await p.keyboard.press('ArrowRight');
      await page('social-proof');
      if(phone)await sheet.locator('.margin-print img[data-playing]').waitFor();
      else await sheet.locator('.ink-proof.has-study').waitFor();
      await p.emulateMedia({reducedMotion:'reduce'});
      await p.locator('html[data-motion=off]').waitFor({state:'attached'});
      await sheet.locator('.ink-proof.has-study').waitFor();
      await clean();
      await read();
      await p.keyboard.press('ArrowLeft');
      await page('confirmation-bias');
      await p.keyboard.press('Escape');
      await sheet.waitFor({state:'hidden'});
      assert.deepEqual(await read(),[],'system motion preference should apply immediately');
      await p.emulateMedia({reducedMotion:'no-preference'});
      await p.goto(t+'&direct#posters/anchoring');
      await page('anchoring');
      assert.equal(new URL(p.url()).hash,'#posters/anchoring');
      assert.deepEqual((await read()).filter(t=>t!=='late portrait'),[],'a direct link should not animate from a blank page');
      // Two arrow keys within a single frame must turn exactly two pages.
      const two=await p.evaluate(()=>{
        const wanted=activeList[(activeList.indexOf(selected)+2)%activeList.length].slug;
        for(let n=0;n<2;n++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
        return wanted;
      });
      await page(two);
      await clean();
      assert.deepEqual((await read()).filter(t=>t!=='late portrait'),['page','page']);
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
      await p.route('**/art/prints/p14.webp*',route=>route.abort());
      await p.goto(t+'&missing#posters/survivorship-bias');
      await page('survivorship-bias');
      await sheet.locator('.margin-print>.family-mark').waitFor({state:phone?'attached':'visible'});
      await sheet.locator('.ink-proof:not(.has-study) .family-mark').waitFor();
      assert.equal(await sheet.locator('.full-plate').getAttribute('aria-label'),'Illustration unavailable');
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
        portraitRequests=0;
        await p.goto(t+'&shared#posters/confirmation-bias');
        await page('confirmation-bias');
        await sheet.locator('.margin-print img[data-playing]').waitFor();
        assert.equal(portraitRequests,0,'a direct phone link should not load the hidden portrait');
        await Promise.all([
          p.waitForResponse('**/art/folio/0.webp*'),
          p.setViewportSize({width:844,height:390})
        ]);
        await sheet.locator('.full-plate').waitFor();
        await clean();
        assert.equal(await sheet.locator('.ink-proof').count(),0,'rotation should reveal the full portrait');
      }
      await p.close();
    }
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','passed reader opening, slow and missing art, paging, closing, related ideas, direct links and reduced motion.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
