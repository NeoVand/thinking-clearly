// Check the full examples independently of their short gallery captions.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const {ideaCount}=require('./catalogue.cjs');
const safari=process.argv.includes('--webkit');
const base='http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/';

(async()=>{
 const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8500);
  await p.goto(base+'?theme=light#life');
  const first=p.locator('.vignette').first();
  await first.tap();
  const heading=p.locator('dialog[open] h1');
  const title=t=>p.waitForFunction(t=>document.querySelector('dialog[open] h1')?.textContent===t,t);
  await title('The sunny apartment');
  assert.equal(await p.locator('#share').getAttribute('aria-label'),'Share this example');
  await p.locator('.next-scene').tap();
  await title('A second opinion');
  assert.ok(p.url().endsWith('#life/confirmation/case-2'));
  await p.reload();
  await title('A second opinion');
  assert.equal(await p.locator('.scene-copy>p').textContent(),await p.evaluate(()=>selected.cases[1][1]));
  await p.locator('.scene-idea').tap();
  await title('Confirmation bias');
  assert.equal(await p.locator('.lessons h2').innerText(),'History');
  assert.equal(await p.locator('.exception').count(),0);
  await p.locator('.casebook .case').last().tap();
  await title('A second opinion');
  await p.locator('.return').tap();
  await title('Confirmation bias');
  await p.waitForFunction(()=>document.activeElement===document.querySelector('.casebook .case:last-child'));
  await p.locator('.jump').tap();
  assert.equal(await p.locator('.exp-practice').isVisible(),false);
  await p.locator('.exp-picks button').last().tap();
  assert.equal(await p.locator('.exp-practice').textContent(),await p.evaluate(()=>selected.action));
  assert.ok(await p.locator('.exp-practice').isVisible());
  await p.keyboard.press('Escape');
  await first.waitFor();
  await p.goto(base+'?theme=dark#posters/confirmation');
  await heading.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[320,568],[768,1024],[1440,960]]){
   await p.setViewportSize({width,height});
   const report=await p.evaluate(()=>{
    const sample=document.createElement('div'),bad=[];
    // Render with the same dialog width, type and paper as the real view.
    dialog.append(sample);
    let scenes=0;
    for(const e of atlas){
      sample.innerHTML=study(e);
      const cases=sample.querySelector('.casebook'),glance=sample.querySelector('.glance');
      const links=[...sample.querySelectorAll('.history-links a')].map(a=>a.textContent);
      if(new Set(links).size!==links.length)bad.push(e.id+' duplicate history labels');
      if(!glance.querySelector('h2').offsetHeight)bad.push(e.id+' missing glance heading');
      for(const alternate of innerWidth>1040?[false,true]:[false]){
        cases.classList.toggle('other-scene',alternate);
        if(innerWidth>1040 && Math.abs(glance.getBoundingClientRect().bottom-cases.getBoundingClientRect().bottom)>1)
          bad.push(e.id+' uneven reading columns');
        for(const node of sample.querySelectorAll('.spread :is(h1,h2,h3,p,.history-links,.open-scene,.case,dd)')){
          if(node.scrollWidth>node.clientWidth+2)bad.push(e.id+' reading overflow '+node.className);
        }
      }
      for(const [i,[title,story,alt]] of e.cases.entries()){
        sample.innerHTML=window.printExample(e,i);
        const link=sample.querySelector('.scene-idea'),pic=sample.querySelector('.case-print img');
        if(sample.querySelector('h1').textContent!==title||sample.querySelector('.scene-copy>p').textContent!==story||
            pic.alt!==alt||!pic.getAttribute('src')||link.hash!==pathFor(e))bad.push(e.id+' lost scene '+i);
        for(const node of sample.querySelectorAll('h1,h2,p,.scene-nav,.case,.scene-copy')){
          if(node.scrollWidth>node.clientWidth+2)bad.push(e.id+' '+node.className+' overflow');
        }
        scenes++;
      }
    }
    sample.remove();
    return {scenes,bad};
   });
   assert.equal(report.scenes,2*ideaCount);
   assert.deepEqual(report.bad,[],width+'px '+report.bad.join(', '));
  }
  assert.deepEqual(errors,[]);
  console.log(safari?'WebKit':'Chrome','checked',ideaCount*2,'expanded scenes at three widths, deep links, return focus and practice feedback.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
