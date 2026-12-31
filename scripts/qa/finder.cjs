// Exercise illustrated suggestions on the real search field, with and without a keyboard.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {ideaCount,familyNames}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const url=pathToFileURL('edition/index.html').href;
const dest='reports/finder/';
fs.mkdirSync(dest,{recursive:true});

async function run(){
 const browser=await (safari?webkit.launch():chromium.launch({channel:'chrome'}));
 const expectedTitles=ideaCount*3+familyNames.length;
 try{
  for(const mobile of [false,true]){
    const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},
      hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    const q=p.getByRole('combobox',{name:'Search ideas or situations'});
    const menu=p.getByRole('listbox'),options=menu.getByRole('option');
    const open=async()=>{
      await menu.waitFor();
      assert.equal(await q.getAttribute('aria-expanded'),'true');
      const issue=await menu.evaluate(async box=>{
        await Promise.all([...box.querySelectorAll('img')].map(img=>img.decode()));
        const r=box.getBoundingClientRect(),f=document.querySelector('.search').getBoundingClientRect();
        if(r.left<0||r.right>innerWidth+1||box.scrollWidth>box.clientWidth+1)return 'too wide';
        if(r.top<0||r.bottom>innerHeight+1||r.top<f.bottom&&r.bottom>f.top)return 'overlap';
        const tabs=document.querySelector('header nav');
        if(getComputedStyle(tabs).position==='fixed' && r.bottom>tabs.getBoundingClientRect().top)return 'overlaps navigation';
        if(!box.querySelector('[role=group]'))return 'missing group';
        return '';
      });
      assert.equal(issue,'');
    };
    const closed=async()=>{
      await p.locator('.finder').waitFor({state:'hidden'});
      assert.equal(await q.getAttribute('aria-expanded'),'false');
      assert.equal(await q.getAttribute('aria-activedescendant'),null);
    };
    const activate=el=>mobile?el.tap():el.click();
    await p.goto(url+'#map');
    await activate(p.locator('#find'));
    await q.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await open();
    assert.equal(await q.inputValue(),'');
    assert.equal(await p.locator('.broadside').count(),ideaCount);
    if(!mobile){
      // An exact title should win over the same words buried in another story.
      const {count,mismatches,other}=await q.evaluate(field=>{
        const bad=[];
        let count=0;
        function check(title,href){
          count++;
          field.value=title;
          field.dispatchEvent(new Event('input',{bubbles:true}));
          const first=document.querySelector('.finder:not([hidden]) [role=option]');
          if(first?.hash!==href)bad.push([title,href,first?.hash]);
        }
        // Public paths describe the title in print, regardless of the art key.
        // Examples also reserves one path segment per family filter.
        const paths=new Set(sections.map(g=>g.id));
        const canonical=title=>title.normalize('NFKD').toLowerCase().replace(/[’'\p{M}]/gu,'').split(/[^a-z0-9]+/).filter(Boolean).join('-');
        for(const e of atlas){
          if(!e.slug||e.slug!==canonical(e.name)||paths.has(e.slug))bad.push([e.name,canonical(e.name),e.slug]);
          paths.add(e.slug);
          check(e.name,'#posters/'+e.slug);
          e.cases.forEach(([title],i)=>check(title,'#posters/'+e.slug+'/case-'+(i+1)));
        }
        for(const g of sections)check(g.family,'#'+g.id);
        const titles=count;
        for(const e of atlas){
          for(const name of e.aliases)check(name,'#posters/'+e.slug);
          for(const n of e.notes)check(n.title,'#posters/'+e.slug+'/'+canonical(n.title));
          for(const name of [...e.related,...e.terms,...(vocabulary[e.id].nearby||[])]){
            if(!searchResults(searchQuery(name)).includes(e))bad.push([name,e.id]);
          }
        }
        return {count:titles,mismatches:bad,other:count-titles};
      });
      assert.equal(count,expectedTitles);
      assert.ok(other>=60,'missing alternate names or field notes');
      assert.deepEqual(mismatches,[]);
    }
    const swimmer='#posters/swimmers-body-illusion';
    for(const query of ["Swimmer's Body Fallacy",'“swimmers   body-fallacy”','Swimer’s body illusion']){
      await q.fill(query);
      await open();
      assert.equal(await options.first().getAttribute('href'),swimmer,query);
      assert.equal(await p.locator('#shelf .broadside').first().getAttribute('href'),swimmer);
    }
    await q.fill('Swimmer’s body fallacy');
    assert.match(await options.first().innerText(),/Also called/);
    assert.equal(await menu.getByRole('group',{name:'See also'}).count(),1);
    await q.press('Enter');
    await p.locator('.folio .other-names').waitFor();
    assert.equal(await p.locator('#dialog-title').innerText(),'Swimmer’s body illusion');
    assert.match(await p.locator('.other-names').textContent(),/Swimmer’s body fallacy/);
    assert.ok(await p.locator('.other-names').evaluate(el=>
      el.getBoundingClientRect().top>=document.getElementById('dialog-title').getBoundingClientRect().bottom-1));
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'hidden'});
    await q.fill('Action bias');
    await open();
    assert.equal(await options.first().getAttribute('href'),'#posters/omission-bias/action-bias');
    await activate(options.first());
    await p.locator('.field-note').waitFor();
    assert.equal(await p.locator('#dialog-title').textContent(),'Action bias');
    await activate(p.locator('.field-note .scene-idea'));
    await p.locator('.comparison').waitFor();
    assert.equal(await p.locator('#dialog-title').textContent(),'Omission bias');
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'hidden'});
    for(const query of ['Kahneman','Rolf Dobelli','Thinking, Fast and Slow','Chauffeur knowledge','ZeiGArnik effect']){
      await q.fill(query);
      assert.ok((await p.locator('#shelf .broadside').count())>0,query);
    }
    await q.fill('Hyndman 2026');
    await open();
    assert.equal(await options.first().getAttribute('href'),'#posters/procrastination/research');
    await activate(options.first());
    const article=p.locator('.folio-notes details[open]');
    await article.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    assert.ok(await article.locator('summary').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<8));
    assert.ok((await article.innerText()).includes('Hyndman'));
    await article.locator('summary').click();
    await p.waitForFunction(()=>location.hash==='#posters/procrastination');
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'hidden'});
    await q.fill('cafe');
    await open();
    assert.ok((await menu.locator('mark').allTextContents()).some(v=>v.toLowerCase()==='café'));
    assert.ok(await p.locator('.broadside').count()>0);
    await q.fill('café');
    await open();
    await q.fill('zzzzyxx');await closed();
    assert.equal(await p.locator('.broadside').count(),0);
    await q.fill('camera');
    await open();
    assert.equal(await options.first().getAttribute('href'),'#posters/anchoring/case-1');
    assert.ok(await p.locator('.broadside').count()>0);
    if(!safari)await p.screenshot({path:dest+(mobile?'phone':'desktop')+'.jpg',quality:92});
    // A matching poster may sit directly under an open autocomplete panel.
    if(mobile)await activate(menu.locator('.finder-all'));
    await activate(p.locator('.broadside').first());
    await p.locator('dialog[open]').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'detached'});
    assert.equal(await q.inputValue(),'camera');
    await closed();
    await q.fill('second opinion');
    await open();
    const top=options.first();
    assert.equal(await top.getAttribute('href'),'#posters/confirmation-bias/case-2');
    if(mobile)await activate(top);
    else {
      await p.keyboard.press('ArrowDown');
      assert.equal(await q.getAttribute('aria-activedescendant'),await top.getAttribute('id'));
      assert.equal(await top.getAttribute('aria-selected'),'true');
      await p.keyboard.press('ArrowUp');
      assert.equal(await options.last().getAttribute('aria-selected'),'true');
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('Enter');
    }
    await p.waitForFunction(()=>document.activeElement?.textContent==='A second opinion');
    assert.ok(await p.locator('.case:last-child').isVisible());
    assert.equal(await p.evaluate(()=>location.hash),'#posters/confirmation-bias/case-2');
    await p.reload();
    await p.waitForFunction(()=>document.activeElement?.textContent==='A second opinion');
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({state:'detached'});
    await q.fill('gambler’s');
    await open();
    assert.equal(await options.first().getAttribute('href'),'#posters/gamblers-fallacy');
    await q.press('Escape');
    await closed();
    assert.equal(await q.inputValue(),'gambler’s');
    await q.press('Escape');
    assert.equal(await q.inputValue(),'');
    await q.fill('bike');
    await open();
    await q.press('Tab');
    await closed();
    await activate(p.locator('.clear'));
    await closed();
    assert.equal(await p.locator('.broadside').count(),ideaCount);
    await q.fill('planning');await open();
    await activate(p.locator('.intro h1'));
    await closed();
    await q.fill('noise');
    await open();
    await activate(menu.locator('.finder-all'));
    await closed();
    assert.ok(await p.evaluate(()=>document.activeElement.matches('#shelf .broadside')));
    await q.fill('evidence');
    await open();
    assert.equal(await options.first().getAttribute('href'),'#evidence');
    await activate(options.first());
    await p.locator('.chapter').waitFor();
    assert.equal(await p.evaluate(()=>location.hash),'#evidence');
    await activate(p.locator('#find'));
    await q.waitFor();
    await q.fill('con');
    await open();
    for(const [width,height] of (mobile?[[390,420],[320,568],[844,390]]:[[820,1024],[1280,720],[1440,900]])){
      await p.setViewportSize({width,height});
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await open();
    }
    await q.fill('anchoring');
    await q.press('Enter');
    await p.locator('dialog[open]').waitFor();
    assert.equal(await p.locator('#dialog-title').textContent(),'Anchoring');
    assert.deepEqual(errors,[]);
    await p.close();
  }
  console.log(safari?'WebKit':'Chrome','passed all '+expectedTitles+' suggestion titles, accents, keyboard, touch, case links, filtering and reset.');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
