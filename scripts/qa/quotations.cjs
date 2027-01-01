// Enforce the baseline on both versions of every example. Check the real
// ink and the tappable credit in the running reader on each form factor.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const home=process.env.EDITION_URL||'http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/';
const {ideaCount}=require('./catalogue.cjs');

(async()=>{
  const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({channel:'chrome'});
  const errors=[];
  try{
    const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce'});
    page.setDefaultTimeout(12000);
    page.on('pageerror',error=>errors.push(error.message));
    const sizes=[[1440,900],[320,568],[390,844],[680,680],[768,1024],[1041,760],[1100,1100],[1280,800],[1920,1080]];
    for(const [width,height] of sizes){
      const theme=width%3?'dark':'light';
      await page.setViewportSize({width,height});
      await page.goto(home+'?theme='+theme+'#posters/sunk-cost-fallacy',{waitUntil:'domcontentloaded'});
      const portrait=page.locator('.byline img');
      await portrait.evaluate(img=>img.decode());
      await page.evaluate(()=>document.fonts.ready);
      await portrait.tap();
      const source=page.locator('.object-view');
      assert.equal(await source.locator('h2').textContent(),'Warren Buffett');
      assert.equal(await source.locator('a').getAttribute('href'),await page.locator('.epigraph blockquote').getAttribute('cite'));
      assert.ok(await source.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await page.keyboard.press('Escape');
      await source.waitFor({state:'detached'});
      await page.locator('.byline').focus();
      await page.keyboard.press('Enter');
      await source.locator('button').click();
      await source.waitFor({state:'detached'});
      const result=await page.evaluate(()=>{
        const sample=document.createElement('div'),bad=[];
        dialog.append(sample);
        const get=s=>sample.querySelector(s),box=s=>get(s).getBoundingClientRect();
        for(const e of atlas){
          sample.innerHTML=study(e);
          const [author,,,url]=quotations[e.id];
          const pic=get('.byline img');
          if(!pic.src.includes('/authors/'+e.id+'.webp')||get('blockquote').getAttribute('cite')!==url||
             !get('.byline').textContent.includes(author))bad.push(e.id+' mismatched engraving or credit');
          const three=getComputedStyle(get('.spread')).gridTemplateAreas.includes('intro picture side');
          for(const alt of three?[false,true]:[false]){
            get('.casebook').classList.toggle('other-scene',alt);
            const quote=box('.epigraph'),art=box('.hero-plate'),face=box('.byline img');
            if(quote.top<art.bottom-1||face.right>box('blockquote').left||face.width<50||face.height<50||
               quote.left<0||quote.right>innerWidth+1||get('.epigraph').scrollWidth>quote.width+1||
               get('.byline').scrollWidth>get('.byline').clientWidth+1)bad.push(e.id+' overlap or overflow');
            if(three&&['.glance','.casebook'].some(s=>Math.abs(quote.bottom-box(s).bottom)>1))
              bad.push(e.id+' uneven columns');
          }
        }
        sample.remove();
        return {bad,count:atlas.length};
      });
      assert.equal(result.count,ideaCount);
      if(result.bad.length)errors.push([width,result.bad.length,result.bad.slice(0,5)]);
    }
    assert.deepEqual(errors,[]);
    console.log('Verified attribution, portrait and reading columns for '+ideaCount+' ideas across '+sizes.length+' sizes.');
  } finally {await browser.close()}
})();
