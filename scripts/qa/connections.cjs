// Follow several paths through the book and back, including a filtered wall.
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const base=process.env.EDITION_URL||pathToFileURL('edition/index.html').href;

(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(process.env.EDITION_URL?22000:5000);
    const selectedIdea=async(slug)=>{
      await p.waitForFunction(slug=>selected?.slug===slug&&document.querySelector('dialog[open] h1')?.textContent===selected.name,slug);
      await p.evaluate(()=>document.fonts.ready);
    };
    // Intercept clipboard writes in the test page only.
    await p.setViewportSize({width:390,height:844});
    await p.goto(base+'#posters/confirmation-bias/research');
    await selectedIdea('confirmation-bias');
    const article=p.locator('.folio-notes details[open]');
    assert.ok(await article.locator('summary').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<8));
    await p.goto(base+'#posters/denominator-neglect/research');
    await selectedIdea('denominator-neglect');
    await article.locator('.study-print').evaluate(img=>img.decode());
    assert.ok(await article.locator('summary').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<8));
    assert.deepEqual(await article.locator('.bean-grid').evaluateAll(grids=>
      grids.map(el=>[el.childElementCount,el.querySelectorAll('i').length])),[[100,10],[100,7]]);
    const url='https://neovand.github.io/thinking-clearly/#posters/denominator-neglect/research';
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{
      writeText:async value=>{window.testLink=value}
    },configurable:true}));
    await article.locator('.copy-study').click();
    assert.equal(await p.evaluate(()=>window.testLink),url);
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:null}));
    await article.locator('.copy-study').click();
    assert.equal(await article.locator('.study-url').inputValue(),url);
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'hidden'});
    for(const [width,height] of [[1440,900],[820,1060],[390,844],[320,568]]){
      await p.setViewportSize({width,height});
      for(const start of ['posters','value','examples','examples/value']){
        await p.goto(base+'#'+start+'/sunk-cost-fallacy');
        await selectedIdea('sunk-cost-fallacy');
        const sheet=p.locator('dialog:not(.object-view)');
        if(start==='posters'){
          const opener=sheet.locator('.history-object');
          await opener.focus();
          await p.keyboard.press('Enter');
          const view=p.locator('dialog.object-view');
          await view.waitFor();
          await view.locator('img').evaluate(i=>i.decode());
          assert.ok(await view.locator('a[href^="https://"]').count()>0);
          await p.keyboard.press('ArrowRight');
          assert.equal(await p.evaluate(()=>selected.id),'sunk-cost');
          await p.keyboard.press('Escape');
          await view.waitFor({state:'detached'});
          assert.ok(await opener.evaluate(n=>n===document.activeElement));
        }
        if(width>1040)await sheet.locator('.turn-scene').click();
        await sheet.locator('summary').click();
        const target=sheet.locator('.link-idea').last();
        const slug=await target.evaluate(a=>a.hash.split('/').at(-1));
        const name=await target.locator('h3').textContent();
        await target.focus();
        await target.scrollIntoViewIfNeeded();
        const top=await sheet.evaluate(d=>d.scrollTop);
        await p.keyboard.press('Enter');
        await selectedIdea(slug);
        assert.equal(await sheet.locator('h1').textContent(),name);
        assert.equal(await sheet.evaluate(d=>d.scrollTop),0);
        await p.goBack();
        await selectedIdea('sunk-cost-fallacy');
        assert.ok(await sheet.evaluate(d=>d.querySelector('details').open));
        assert.ok(await target.evaluate(a=>document.activeElement===a));
        assert.ok(Math.abs(await sheet.evaluate(d=>d.scrollTop)-top)<3,'back position '+width+' from '+start);
        if(width>1040)assert.equal(await sheet.locator('.turn-scene span').textContent(),'2 / 2');
        await p.keyboard.press('Escape');
        await sheet.waitFor({state:'hidden'});
        assert.equal(p.url(),base+'#'+start);
        if(start==='examples/value'||start==='value')assert.equal(await p.locator('.wall-topics [aria-current=true]').getAttribute('data-group'),'value');
      }
    }
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','passed historical illustrations, related links, keyboard focus, return to examples, expanded notes and filtered walls.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
