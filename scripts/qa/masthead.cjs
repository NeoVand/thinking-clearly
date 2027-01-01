// The same navigation must work inside the reader as well as on every wall.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const home=process.env.EDITION_PORT?'http://127.0.0.1:'+process.env.EDITION_PORT+'/':pathToFileURL('edition/index.html').href;
(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const errors=[];
    const p=await browser.newPage({reducedMotion:'reduce'});
    p.setDefaultTimeout(6000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(home+'#map');
    await p.evaluate(()=>document.fonts.ready);
    for(const [width,height] of [[1440,960],[1024,768],[820,1180],[696,900],[390,844],[375,667],[320,568]]){
      await p.setViewportSize({width,height});
      const signature=()=>p.evaluate(()=>[...document.querySelectorAll('header nav a')].map(a=>{
        const b=a.getBoundingClientRect();
        const icon=a.querySelector('svg').getBoundingClientRect();
        return [a.hash,Math.round(b.left),Math.round(b.top),Math.round(b.width),icon.width>0];
      }));
      const phone=width<=680;
      await p.waitForFunction(mobile=>document.querySelector('#phone-tools').contains(document.querySelector('#about'))===mobile,phone);
      const initial=await signature();
      assert.deepEqual(initial.map(i=>i[0]),['#map','#posters','#examples']);
      assert.ok(initial.every(i=>i[4]),'missing nav icons');
      for(const view of ['posters','examples','attention','attention/anchoring','map']){
        if(view.includes('/')||view==='attention')await p.goto(home+'#'+view);
        else await p.locator('header nav [href="#'+view+'"]').click();
        await p.waitForFunction(view=>document.body.dataset.mode===(view==='examples'?'life':view.split('/')[0])&&!!document.querySelector('dialog[open]')===view.includes('/'),view);
        if(phone){
          assert.equal(await p.locator('#share').isVisible(),view.includes('/'));
          await p.locator('#more').click();
          assert.equal(await p.locator('#more').getAttribute('aria-expanded'),'true');
        }
        const tabs=await signature();
        if(phone&&view.includes('/')){
          assert.deepEqual(tabs.map(i=>i[0]),initial.map(i=>i[0]));
          assert.ok(tabs.every(i=>i[4]&&i[1]>=0&&i[1]+i[3]<=width&&i[3]>=44),'small reader links');
        }else assert.deepEqual(tabs,initial,view+' '+width);
        const active=view.startsWith('attention')?'posters':view;
        assert.equal(await p.locator('header nav a[aria-current=page]').getAttribute('href'),'#'+active);
        assert.equal(await p.locator('[data-switch-motion], #motion').count(),0);
        assert.ok(await p.locator('header #share').isVisible());
        if(phone&&view!=='attention/anchoring'){
          await p.keyboard.press('Escape');
          assert.ok(await p.locator('#phone-tools').isHidden());
        }
        assert.equal(await p.locator('header #share').getAttribute('aria-label'),view.includes('/')?'Share this idea':'Share this page');
      }
    }
    await p.goto(home+'#attention/anchoring');
    await p.locator('#more').click();
    await p.locator('#about').click();
    await p.locator('dialog.about[open]').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('dialog.about').waitFor({state:'detached'});
    assert.equal(await p.locator('dialog[open] h1').textContent(),'Anchoring');
    await p.locator('#find').click();
    await p.waitForFunction(()=>document.activeElement.matches('input[type=search]'));
    await p.locator('input[type=search]').fill('sunk-cost');
    await p.keyboard.press('Enter');
    await p.waitForURL(home+'#posters/sunk-cost-fallacy');
    await p.locator('#more').click();
    await p.locator('header nav [href="#map"]').click();
    await p.locator('.compass').waitFor();
    await p.setViewportSize({width:1440,height:900});
    const clouds=p.locator('.sky .mist');
    assert.equal(await clouds.count(),6);
    const drifting=()=>clouds.evaluateAll(ns=>ns.filter(n=>n.getAnimations().length).length);
    assert.equal(await drifting(),0);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.waitForFunction(()=>document.documentElement.dataset.motion==='on');
    assert.equal(await drifting(),6);
    await p.mouse.move(1350,700);
    await p.waitForFunction(()=>parseFloat(document.querySelector('.mist4').style.getPropertyValue('--x')) < -6);
    // A written parallax target can precede the first painted frame. Wait
    // for all six CSS timelines to advance before reversing the preference.
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('.sky .mist')).every(
      n=>n.getAnimations().some(a=>a.animationName==='breeze'&&a.currentTime>150)
    ),null,{timeout:15000});
    await p.emulateMedia({reducedMotion:'reduce'});
    // Avoid depending on an animation frame to detect stopped animation.
    await p.locator('html[data-motion="off"] .sky[data-still]').waitFor({state:'attached',timeout:15000});
    assert.equal(await drifting(),0);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','verified shared masthead across 7 sizes, article search, cloud drift, parallax and reduced motion.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
