// Check the two grids, including all chapter filters and deep links.
const fs = require('node:fs'), path = require('node:path'), {pathToFileURL}=require('node:url');
const assert = require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
const { chromium,webkit } = require(require.resolve('playwright',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const safari=process.argv.includes('--webkit');
const dest='reports/walls/';
const url=pathToFileURL('edition/index.html').href;
fs.mkdirSync(dest,{recursive:true});
async function run(){
  const browser=await (safari?webkit.launch():chromium.launch({channel:'chrome'}));
  try {
    const errors=new Set(), p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.add(e.message));
    p.setDefaultTimeout(5200);
    for(const route of ['posters','life']){
      await p.goto(url+'#'+route);
      const family=p.locator('.wall-filter select');
      await family.waitFor();
      for(const [width,height] of [[1440,900],[1280,780],[1024,768],[941,700],[820,1180],[740,820],[390,844],[360,800],[320,568]]){
        await p.setViewportSize({width,height});
        await p.evaluate(()=>document.fonts.ready);
        await p.evaluate(()=>Promise.all([...document.querySelectorAll('.deck img')].map(i=>i.decode())));
        if(!safari)await p.screenshot({path:dest+route+width+'.jpg',quality:92,fullPage:true});
        const failures=await p.evaluate(async()=>{
          const bad=[],all=new Set();
          const check=el=>{
            if(!el.clientWidth)return;
            if(el.scrollWidth > el.clientWidth+1) bad.push([el.tagName,el.className,el.textContent.trim().slice(0,35),'overflow',el.scrollWidth-el.clientWidth].join(' '));
          };
          for(let i=0;i<Math.ceil(wall.length/wallSize(mode==='life'));i++){
            // Paint every batch without exhausting the browser’s history rate limit.
            page=i;paintWall();
            if(i===0)await document.fonts.ready;
            document.querySelectorAll('.deck h2,.deck b,.deck p,.deck a,.quote,.leaf,.wall-tools,.wall-topics').forEach(check);
            document.querySelectorAll('.deck a').forEach(a=>{
              all.add(a.hash);
              if(a.innerHTML.includes('undefined'))bad.push(a.hash+' missing content');
              if(a.clientHeight<a.scrollHeight-1)bad.push(a.hash+' vertical overflow');
              const quote=a.querySelector('.quote');
              if(quote&&quote.clientHeight>quote.clientWidth*.85)bad.push(a.hash+' long quote');
            });
            if(document.documentElement.scrollWidth>innerWidth)bad.push('horizontal scroll');
          }
          if(all.size!==wall.length)bad.push('lost a page');
          page=0;paintWall();
          return bad;
        });
        failures.forEach(e=>errors.add(route+' '+width+' '+e));
      }
      await p.setViewportSize({width:1280,height:800});
      for(const [id,count] of await p.evaluate(()=>sections.map(g=>[g.id,g.articles.length]))){
        await family.selectOption(id);
        await p.waitForFunction(id=>activeList===byGroup[id].articles,id);
        assert.equal(await p.locator('.deck a').count(),route==='life'?6:8);
        const total=await p.locator('.counter .sheet-no').textContent();
        assert.ok(total.endsWith(' of '+count));
        await p.locator('.counter [data-shift="-1"]').click();
        const sheetHash=await p.evaluate(()=>location.hash);
        assert.match(sheetHash,new RegExp('/page-[23]/'+id+'$'));
        await p.locator('.deck a').last().click();
        await p.locator('dialog[open]').waitFor();
        assert.equal(await p.evaluate(()=>selected.family===byGroup[wallFamily()].family),true);
        await p.keyboard.press('Escape');
        assert.equal(await p.evaluate(()=>location.hash),sheetHash);
        await p.reload();
        assert.equal(await family.inputValue(),id);
        await p.locator('.counter [data-shift="1"]').click();
        assert.equal(await p.evaluate(()=>page),0);
        if(route==='life'){
          await p.locator('.wall-topics [aria-current="true"]').click();
          await p.waitForFunction(()=>activeList===wall);
        }
      }
    }
    if(errors.size)throw Error([...errors].join('\n'));
    console.log(safari?'WebKit':'Chrome','passed all 87 posters, 87 examples, 12 filters and 9 viewport widths.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
