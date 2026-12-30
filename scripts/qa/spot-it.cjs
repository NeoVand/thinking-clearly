// The normal Examples shelf, a keyboard round, and all answer keys on mobile.
const assert=require('node:assert/strict'),path=require('node:path');
const {ideaCount,perFamily}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const home='http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/';
(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:820},colorScheme:'light',reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(6000);
    await p.goto(home+'#life');
    const toggle=p.locator('.spot-toggle'), filter=id=>p.locator('.wall-topics [data-group="'+id+'"]').click();
    assert.equal(await p.locator('.deck>a.vignette').count(),ideaCount);
    // A long collection should keep the same story in view when switching
    // between reading and quiz layouts, even if the rows above have grown.
    await p.locator('.deck>a.vignette').nth(Math.floor(ideaCount/2)).scrollIntoViewIfNeeded();
    const firstVisible=()=>p.evaluate(()=>{
      const edge=0;
      const heading=[...document.querySelectorAll('.deck h2')].find(h=>h.getBoundingClientRect().top>=edge);
      return [heading.textContent,heading.getBoundingClientRect().top];
    });
    const [title,y]=await firstVisible();
    for(let i=0;i<2;i++){
      await toggle.evaluate(b=>b.click());
      const [now,top]=await firstVisible();
      assert.equal(now,title);
      assert.ok(Math.abs(top-y)<3,'moved the visible story');
    }
    await p.evaluate(()=>scrollTo(0,0));
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('.spot-options button').count(),ideaCount*3);
    await p.locator('.spot-card').first().getByRole('button',{name:'Confirmation bias',exact:true}).press('Enter');
    assert.equal(await p.locator('.spot-score').textContent(),'1 of '+ideaCount+' answered');
    await p.locator('.spot-result a:focus').press('Enter');
    assert.equal(await p.locator('dialog[open] h1').textContent(),'Confirmation bias');
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'hidden'});
    await filter('evidence');
    await p.waitForFunction(()=>activeList===byGroup.evidence.articles);
    const count=await p.locator('.spot-card').count();
    assert.equal(count,perFamily);
    assert.equal(await p.locator('.spot-score').textContent(),'1 of '+count+' answered');
    assert.deepEqual(await p.locator('.spot-progress').evaluate(el=>[el.value,el.max]),[1,count]);
    assert.equal(await p.locator('.spot-card .spot-yes').count(),1);
    await filter('');
    await p.waitForFunction(()=>activeList===wall);
    await p.locator('#theme').click();
    await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
    await p.setViewportSize({width:320,height:568});
    await p.evaluate(()=>document.fonts.ready);
    await p.locator('.spot-continue button').click();
    assert.ok(await p.locator('.spot-card').nth(1).evaluate(card=>card.contains(document.activeElement)));
    // Keep the first correct answer and try a wrong option on every other scene.
    const total=await p.evaluate(()=>{
      const tested=new Set();
      document.querySelectorAll('.spot-card').forEach((card,i)=>{
        const entry=wall[i], buttons=[...card.querySelectorAll('button')];
        const labels=buttons.map(b=>b.lastChild.textContent.trim());
        if(!card.querySelector('.spot-result')){
          if(labels.length!==3||new Set(labels).size!==3||!labels.includes(entry.name))throw Error(entry.id+' choices');
          const pick=buttons.find((b,j)=>labels[j]!==entry.name);
          if(buttons.some(b=>b.scrollWidth>b.clientWidth+1))throw Error(entry.id+' overflow');
          pick.click();
          if(!card.querySelector('.spot-no'))throw Error(entry.id+' feedback');
        }
        const link=card.querySelector('.spot-result a');
        if(link.hash!==pathFor(entry)||link.textContent.trim()!==entry.name||!card.querySelector('.spot-result p').textContent.trim())
          throw Error(entry.id+' answer');
        if(card.scrollWidth>card.clientWidth+1||getComputedStyle(card).paddingLeft==='0px')throw Error(entry.id+' frame');
        tested.add(entry.id);
      });
      if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Quiz overflow');
      return tested.size;
    });
    assert.equal(total,ideaCount);
    assert.equal(await p.locator('.spot-score').textContent(),'1 of '+total+' correct');
    assert.deepEqual(await p.locator('.spot-progress').evaluate(el=>[el.value,el.max]),[total,total]);
    await p.locator('.spot-finish button').click();
    assert.equal(await p.locator('.spot-options').count(),ideaCount);
    assert.equal(await p.locator('.spot-score').textContent(),'0 of '+total+' answered');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    assert.equal(await p.locator('.deck>a.vignette').count(),ideaCount);
    assert.deepEqual(errors,[]);
    console.log('Examples quiz passed for '+total+' scenes');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
