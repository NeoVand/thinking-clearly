// The normal Examples shelf, a keyboard round, and all answer keys on mobile.
const assert=require('node:assert/strict'),path=require('node:path');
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
    const toggle=p.locator('.spot-toggle'), filter=p.locator('.wall-filter select');
    assert.equal(await p.locator('.deck>a.vignette').count(),6);
    await toggle.click();
    assert.equal(await p.locator('.spot-options button').count(),18);
    await p.locator('.spot-card').first().getByRole('button',{name:'Confirmation bias',exact:true}).press('Enter');
    assert.equal(await p.locator('.spot-score').textContent(),'1 of 6 answered');
    await p.locator('.spot-result a:focus').press('Enter');
    assert.equal(await p.locator('dialog[open] h1').textContent(),'Confirmation bias');
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'hidden'});
    await filter.selectOption('evidence');
    await p.waitForFunction(()=>activeList===byGroup.evidence.articles);
    assert.equal(await p.locator('.spot-card .spot-yes').count(),1);
    await filter.selectOption('');
    await p.waitForFunction(()=>activeList===wall);
    await p.locator('#theme').click();
    await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
    await p.setViewportSize({width:320,height:568});
    await p.evaluate(()=>document.fonts.ready);
    // Paint the remaining sheets directly to avoid the browser's history rate limit.
    const total=await p.evaluate(()=>{
      const size=wallSize(true), tested=new Set();
      for(let sheet=0;sheet<Math.ceil(wall.length/size);sheet++){
        page=sheet;
        paintWall();
        document.querySelectorAll('.spot-card').forEach((card,i)=>{
          const entry=wall[page*size+i], buttons=[...card.querySelectorAll('button')];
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
        if(!document.querySelector('.spot-finish button')||document.documentElement.scrollWidth>innerWidth+1)throw Error('Sheet '+page);
      }
      return tested.size;
    });
    assert.equal(total,87);
    await p.locator('.spot-finish button').click();
    assert.equal(await p.locator('.spot-options').count(),3);
    await toggle.click();
    assert.equal(await p.locator('.deck>a.vignette').count(),3);
    assert.deepEqual(errors,[]);
    console.log('Examples quiz passed for '+total+' scenes');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
