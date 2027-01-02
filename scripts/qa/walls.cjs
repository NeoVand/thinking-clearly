// Check continuous galleries, including filters and direct links.
const fs = require('node:fs'), path = require('node:path'), {pathToFileURL}=require('node:url');
const assert = require('node:assert/strict');
const {ideaCount,perFamily,familyNames}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const { chromium,webkit } = require(require.resolve('playwright',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const safari=process.argv.includes('--webkit');
const sizes=[[1440,900],[1280,780],[1151,720],[1101,760],[1100,760],[1024,768],
  [1000,800],[999,800],[971,800],[970,800],[941,700],[820,1180],[740,820],[696,800],[695,800],[681,840],[680,840],[651,820],[650,800],[590,850],[390,844],[360,800],[320,568]];
const dest='reports/walls/';
const url=pathToFileURL('edition/index.html').href;
fs.mkdirSync(dest,{recursive:true});
async function run(){
  const browser=await (safari?webkit.launch():chromium.launch({channel:'chrome'}));
  try {
    const errors=new Set(), p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.add(e.message));
    p.setDefaultTimeout(5200);
    for(const route of ['posters','examples']){
      const examples=route==='examples';
      const home=url+'#'+route;
      await p.goto(home);
      await p.waitForFunction(mode=>document.body.dataset.mode===mode,examples?'life':route);
      const family=p.locator('.wall-topics [aria-current=true]'), cards=p.locator('.deck a');
      await family.waitFor();
      assert.equal(await cards.count(),ideaCount);
      assert.equal(await p.locator('.sheet-jump,[data-shift]').count(),0);
      assert.equal(await cards.last().locator('img').getAttribute('loading'),'lazy');
      for(const [width,height] of sizes){
        await p.setViewportSize({width,height});
        await p.evaluate(()=>document.fonts.ready);
        if(!safari){
          // A resize can replace the banner while decode() is pending.
          // Wait for the actual visible sources, with the page timeout.
          await p.waitForFunction(()=>[...document.querySelectorAll('.intro img,.deck img')]
            .filter(i=>i.offsetWidth && i.getBoundingClientRect().top<innerHeight)
            .every(i=>i.complete && i.naturalWidth>0));
          await p.screenshot({path:dest+route+width+'.jpg',quality:92});
        }
        const failures=await p.evaluate(()=>{
          const bad=[],all=new Set();
          const check=el=>{
            if(!el.clientWidth)return;
            if(el.scrollWidth > el.clientWidth+1) bad.push([el.tagName,el.className,el.textContent.trim().slice(0,35),'overflow',el.scrollWidth-el.clientWidth].join(' '));
          };
          document.querySelectorAll('.deck h2,.deck b,.deck p,.deck a,.quote,.wall-tools,.wall-tools>*,.wall-topics a').forEach(check);
          const controls=[...document.querySelectorAll('.family-picker,.wall-topics a,.spot-toggle,.index-toggle,#collection-print')]
            .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
          if((innerWidth>800||innerWidth<=680)&&Math.max(...controls.map(r=>r.top))>=Math.min(...controls.map(r=>r.bottom)))
            bad.push('wall controls split across rows');
          if(innerWidth<=680 && controls.some(r=>r.height<44||r.width<44))bad.push('undersized phone control');
          document.querySelectorAll('.deck a').forEach((a,i)=>{
            all.add(a.hash);
            const destination=(mode==='life'?'#examples/':'#posters/')+wall[i].slug+(mode==='life'?'/case-1':'');
            if(!a.clientHeight||a.hash!==destination)bad.push(a.hash+' missing or reordered');
            if(!a.querySelector('img')?.alt||a.innerHTML.includes('undefined'))bad.push(a.hash+' missing content');
            if(a.clientHeight<a.scrollHeight-1)bad.push(a.hash+' vertical overflow');
            const quote=a.querySelector('.quote');
            if(quote&&(!quote.querySelector('.caption')?.textContent.trim()||!quote.querySelector('b')?.textContent.trim()))bad.push(a.hash+' missing explanation');
            if(quote){
              const print=a.querySelector('img').getBoundingClientRect();
              const frame=a.querySelector('.portrait-print').getBoundingClientRect();
              const sheet=a.querySelector('.impression');
              if(!sheet.dataset.ink || !getComputedStyle(sheet).getPropertyValue('--stock'))
                bad.push(a.hash+' missing paper color');
              if(Math.abs(print.width*4/3-print.height)>1||Math.abs(print.width-frame.width)>1||
                 Math.abs(print.height-frame.height)>1)bad.push(a.hash+' cropped portrait');
              const [voice,name,definition]=['h2','b','.concise'].map(s=>quote.querySelector(s).getBoundingClientRect());
              if(sheet.getBoundingClientRect().bottom-definition.bottom<9)
                bad.push(a.hash+' caption touches the cut edge');
              if(!definition.height||name.top<voice.bottom-1||definition.top<name.bottom-1||
                 (voice.left<frame.right-1&&voice.top<frame.bottom-1))bad.push(a.hash+' overlapping lines');
            }
          });
          for(const label of document.querySelectorAll('.spot-toggle span,#collection-print')){
            const text=document.createRange();
            text.selectNodeContents(label);
            if(text.getBoundingClientRect().height>parseFloat(getComputedStyle(label).fontSize)*1.6)
              bad.push(label.textContent+' wraps');
          }
          if(document.documentElement.scrollWidth>innerWidth)bad.push('horizontal scroll');
          if(all.size!==wall.length)bad.push('incomplete collection');
          return bad;
        });
        failures.forEach(e=>errors.add(route+' '+width+' '+e));
      }
      if(!examples){
        await p.setViewportSize({width:920,height:940});
        const input=p.getByRole('combobox',{name:'Search ideas or situations'});
        await input.fill('strategic misrepresentation');
        const match=p.locator('.single-match .print-card');
        await match.waitFor();
        assert.ok(await match.evaluate(card=>card.clientWidth>=250&&card.scrollWidth<=card.clientWidth+1),
          'A single search result should fill its column beside the reading list');
        await input.fill('');
        await input.blur();
        await p.waitForFunction(()=>activeList===wall);
      }
      // Keep the filter's close control and the backdrop available even on
      // a short landscape display. Rotating back restores the inline rail.
      const picker=p.locator('.family-picker'),sheet=p.locator('.family-sheet[open]');
      await p.setViewportSize({width:568,height:320});
      await picker.click();
      await sheet.waitFor();
      await p.mouse.click(100,12);
      await sheet.waitFor({state:'detached'});
      await picker.click();
      await sheet.waitFor();
      await p.setViewportSize({width:1280,height:800});
      await sheet.waitFor({state:'detached'});
      await family.waitFor();
      // Walk across the gallery, then open the idea at the very end.
      const size=examples?6:8;
      await cards.nth(size-1).press('ArrowRight');
      assert.ok(await cards.nth(size).evaluate(a=>a===document.activeElement));
      await p.keyboard.press('ArrowLeft');
      assert.ok(await cards.nth(size-1).evaluate(a=>a===document.activeElement));
      await cards.last().scrollIntoViewIfNeeded();
      await cards.last().focus();
      const y=await p.evaluate(()=>scrollY);
      assert.ok(y>800);
      await p.keyboard.press('Enter');
      await p.locator('dialog[open]').waitFor();
      await p.keyboard.press('Escape');
      await p.locator('dialog[open]').waitFor({state:'hidden'});
      assert.ok(await cards.last().evaluate((a,y)=>a===document.activeElement&&Math.abs(scrollY-y)<3,y),
        route+' should restore focus and scroll position');
      await p.locator('.wall-top').click();
      await p.waitForFunction(()=>scrollY===0&&document.activeElement===document.querySelector('main'));
      for(const [id,count] of await p.evaluate(()=>sections.map(g=>[g.id,g.articles.length]))){
        assert.equal(count,perFamily,id+' idea count');
        await p.locator('.wall-topics [data-group="'+id+'"]').click();
        await p.waitForFunction(id=>activeList===byGroup[id].articles,id);
        assert.equal(await cards.count(),count);
        if(route==='posters')assert.equal(await p.locator('.family-title span').last().textContent(),count+' ideas');
        const filtered=examples?home+'/'+id:url+'#'+id;
        assert.equal(p.url(),filtered);
        const {slug,title}=await p.evaluate(examples=>{
          const e=activeList.at(-1);
          return {slug:e.slug,title:examples?e.cases[0][0]:e.name};
        },examples);
        const direct=filtered+'/'+slug+(examples?'/case-1':'');
        await cards.last().click();
        await p.locator('dialog[open]').waitFor();
        assert.equal(p.url(),direct);
        await p.reload();
        assert.equal(await p.locator('dialog[open] h1').textContent(),title);
        assert.equal(await p.evaluate(id=>selected.family===byGroup[id].family,id),true);
        await p.keyboard.press('Escape');
        assert.equal(p.url(),filtered);
        await p.reload();
        assert.equal(await family.getAttribute('data-group'),id);
        await p.locator('.wall-topics [data-group=""]').click();
        await p.waitForFunction(()=>activeList===wall);
        assert.equal(await cards.count(),ideaCount);
      }
    }
    if(errors.size)throw Error([...errors].join('\n'));
    console.log(safari?'WebKit':'Chrome','passed all',ideaCount,'posters,',ideaCount,'examples,',2*familyNames.length,'filters, direct links and',sizes.length,'viewport widths.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
