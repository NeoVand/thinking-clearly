// Run directly against edition/ with node scripts/qa/families.cjs [--webkit].
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
process.chdir(path.resolve(__dirname, '../..'));
const {chromium, webkit} = require(require.resolve('playwright', {paths:[
  process.cwd(), path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari = process.argv.includes('--webkit');
const sizes = [[1440,900],[1191,940],[1024,768],[926,830],[768,1024],[696,880],[430,932],[390,844],[375,667],[360,800],[351,690],[320,568]];
const {familyNames:names,perFamily,ideaCount}=require('./catalogue.cjs');
const out = 'reports/marks';
fs.mkdirSync(out,{recursive:true});

async function run(){
  const errors = [];
  const browser = safari ? await webkit.launch() : await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({reducedMotion:'reduce',colorScheme:'light'});
    page.on('pageerror', err=>errors.push(err.message));
    await page.goto(pathToFileURL('edition/index.html').href);
    await page.evaluate(()=>document.fonts.ready);
    const groups=await page.evaluate(()=>sections.map(g=>[g.family,g.articles.length]));
    if(groups.length!==names.length||groups.some(([name,n],i)=>name!==names[i]||n!==perFamily))
      errors.push('Expected '+perFamily+' ideas per family, got '+JSON.stringify(groups));
    const counts=await page.locator('.door .count').allTextContents();
    if(counts.length!==names.length||counts.some(text=>text.trim()!==perFamily+' ideas'))errors.push('incorrect map counts');
    const picker=page.locator('.family-picker'),sheet=page.locator('.family-sheet[open]');
    async function openFilters(){
      if(page.viewportSize().width>680)return;
      await picker.click();
      await sheet.waitFor();
      const samples=await sheet.locator('.wall-topics a:not([data-group=""])').evaluateAll(links=>links.map(link=>{
        const art=getComputedStyle(link,'::before').backgroundImage;
        return link.dataset.prompt && link.getBoundingClientRect().height>=44 && art!=='none'?art:'';
      }));
      if(samples.includes('') || new Set(samples).size!==names.length)errors.push('missing artwork or prompts on phone filters');
    }
    async function closeFilters(){
      if(page.viewportSize().width>680)return;
      await page.keyboard.press('Escape');
      await sheet.waitFor({state:'detached'});
      if(await picker.getAttribute('aria-expanded')!=='false')errors.push('filter still expanded');
    }
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      const check = async (view,selector) => {
        const links = page.locator(selector);
        await links.first().waitFor();
        const problems = await links.evaluateAll((links,expected)=>{
          const failures = [];
          const paths = new Set();
          for (const [i,a] of links.entries()){
            const symbol = a.querySelector('.family-mark');
            if (a.hash!=='#'+expected[i].toLowerCase() || !symbol || symbol.ariaHidden!=='true' || symbol.getAttribute('focusable')!=='false') {
              failures.push('family link '+i);
              continue;
            }
            paths.add(symbol.innerHTML);
            // On phones the moving engraving is the family symbol. A question
            // replaces the small count and the repeated icon in the heading.
            if(innerWidth<=680 && a.matches('.door')){
              const question=a.querySelector('.map-question');
              const art=a.querySelector('.cameo img');
              const box=a.getBoundingClientRect();
              const print=art.getBoundingClientRect(),prompt=question.getBoundingClientRect();
              if(!art.alt || print.width<50 || print.height<50 || print.top<box.top-1 ||
                 print.bottom>prompt.top || prompt.bottom>box.bottom+1 ||
                 prompt.bottom>document.querySelector('header nav').getBoundingClientRect().top ||
                 !question.textContent.endsWith('?') || question.scrollWidth>question.clientWidth+1 ||
                 prompt.height<14 || prompt.height>parseFloat(getComputedStyle(question).lineHeight)+1)
                failures.push(expected[i]+' illustration or question');
              continue;
            }
            const rect = symbol.getBoundingClientRect();
            const bounds = a.getBoundingClientRect();
            if (rect.width<16 || rect.left<bounds.left-1 || rect.right>bounds.right+1) failures.push(expected[i]+' icon');
            const label = symbol.parentElement;
            if (label.scrollWidth>label.clientWidth+1 || a.scrollWidth>a.clientWidth+1) failures.push(expected[i]+' overflow');
            const count = a.querySelector('.count');
            if (count && window.matchMedia('(max-width:925px),(max-aspect-ratio:10/9)').matches && count.getBoundingClientRect().top>=rect.bottom) failures.push(expected[i]+' count wrapped');
            if (count && innerWidth>=360 && innerHeight>=667 && a.querySelector('.legend').getBoundingClientRect().bottom>innerHeight+5) failures.push(expected[i]+' below fold');
          }
          if (paths.size!==expected.length) failures.push('missing or duplicated symbol');
          if (document.documentElement.scrollWidth>innerWidth+1) failures.push('page overflow');
          return failures;
        },names);
        if (problems.length) errors.push([width,view,...problems].join(' '));
        if ([1440,768,696,390,320].includes(width) && view!=='nav') {
          await page.screenshot({path:out+'/'+(safari?'webkit-':'')+width+'-'+view+'.png'});
        }
      };
      await page.locator('header nav [href="#map"]').click();
      await check('map','.door');
      await page.locator('header [href="#posters"]').click();
      const toggle=page.locator('.index-toggle');
      if((await toggle.textContent()).trim()==='Gallery')await toggle.click();
      await openFilters();
      await check('gallery','.wall-topics a:not([data-group=""])');
      const gallery = await page.locator('#shelf .broadside').evaluateAll((cards,total)=>cards.length===total && cards.every((card,i)=>
        card.hash==='#posters/'+wall[i].id && card.querySelector('img')?.alt &&
        card.scrollWidth<=card.clientWidth+2 && card.querySelector('.quote b').textContent===wall[i].name && card.querySelector('.caption').textContent===wall[i].idea && card.querySelector('.concise').textContent===wall[i].line),ideaCount);
      if (!gallery) errors.push(width+' gallery order, artwork or layout');
      const nav = page.getByRole('navigation',{name:'Filter posters'});
      for (const name of names) {
        if (await nav.getByRole('link',{name,exact:true}).count()!==1) errors.push(width+' link '+name);
      }
      await closeFilters();
      const search = page.getByRole('combobox',{name:'Search ideas or situations'});
      await search.fill('planning');
      const matches = page.locator('.print-mark');
      if (!await matches.count() || await matches.count()!==await matches.locator('.family-mark').count()) {
        errors.push(width+' search labels');
      }
      await search.fill('');
      await page.getByRole('button',{name:'Index',exact:true}).click();
      await check('directory','.cover');
      await page.locator('.cover[href="#attention"]').click();
      await page.locator('.family-title .family-mark').waitFor();
      await openFilters();
      await check('chapter','.wall-topics a:not([data-group=""])');
      await closeFilters();
    }
    // Walk the same path as a reader, including all four illustrations of each
    // family. The layouts must share their link targets and their saved place.
    for(const width of [1366,390]){
      await page.setViewportSize({width,height:width===390?844:768});
      for(const theme of ['day','night']){
        const dark=theme==='night';
        if(await page.locator('#theme').getAttribute('aria-pressed')!==String(dark)){
          await page.locator('#theme').click();
        }
        for(const name of names){
          const id=name.toLowerCase();
          await openFilters();
          await page.locator('.wall-topics a[href="#'+id+'"]').click();
          await sheet.waitFor({state:'detached'});
          await page.locator('body[data-mode="'+id+'"] .chapter h1 img:not([data-waiting])').waitFor({timeout:6000});
          const failures=await page.evaluate(async id=>{
            const bad=[], group=byGroup[id];
            const img=document.querySelector('.chapter h1 img');
            await img.decode();
            const plate=id+(innerWidth<=695?'-small':'')+(document.documentElement.dataset.theme==='dark'?'-night':'-day');
            if(!new URL(img.currentSrc).pathname.endsWith('/frontispieces/'+plate+'.webp'))bad.push('wrong plate');
            const foot=document.querySelector('.chapter-foot');
            const shore=document.documentElement.dataset.theme==='dark'?'night':'shore';
            const folder=phoneMap.matches?'/art/phone/':'/art/';
            if(!new URL(foot.src).pathname.endsWith(folder+'print-house/'+shore+'-'+group.index+'.webp'))bad.push('wrong chapter landscape');
            if(phoneMap.matches&&getComputedStyle(foot).mixBlendMode!=='normal')bad.push('blended pocket landscape');
            if(img.parentElement.textContent!==group.family)bad.push('missing accessible name');
            if(!document.querySelector('header nav a[href="#posters"][aria-current=page]'))bad.push('wrong section');
            if(document.querySelector('.wall-topics [aria-current=true]')?.hash!=='#'+id)bad.push('wrong family');
            if(!document.querySelector('.family-title').textContent.includes(group.prompt))bad.push('missing question');
            const correct=()=>{const cards=[...document.querySelectorAll('#shelf .broadside,#shelf .register .cut')];
            return cards.length===group.articles.length && cards.every((a,i)=>
              a.hash==='#'+id+'/'+group.articles[i].id && !a.querySelector('.corners') && getComputedStyle(a).boxShadow==='none' &&
              a.querySelector('img')?.alt && a.scrollWidth<=a.clientWidth+2)};
            if(!correct())bad.push('wrong gallery contents');
            const list=document.querySelector('.index-toggle');
            list.click();
            if(!correct()||list.textContent.trim()!=='Gallery'||!document.querySelector('.register'))bad.push('wrong index');
            if(document.documentElement.scrollWidth>innerWidth+1)bad.push('overflow');
            list.click();
            if(!document.querySelector('.chapter-turn a[href="#posters"]'))bad.push('missing posters link');
            for(const wall of ['life']){
              if(!document.querySelector('.chapter-turn a[href="#'+wall+'/page-1/'+id+'"]'))bad.push(wall+' missing');
            }
            return bad;
          },id);
          if(failures.length)errors.push([width,theme,id,...failures].join(' '));
        }
      }
    }
    await page.locator('.index-toggle').click();
    await page.locator('.chapter-turn [rel=next]').click();
    const card=page.locator('.register a[href="#evidence/confirmation"]');
    await card.press('Enter');
    await page.locator('dialog.detail[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('dialog.detail[open]').waitFor({state:'detached'});
    if(!await card.evaluate(a=>document.activeElement===a))errors.push('lost focus on return');
    await page.locator('.chapter-turn a[href="#life/page-1/evidence"]').click();
    await openFilters();
    await page.locator('.wall-topics [data-group=evidence][aria-current=true]').waitFor();
    if(await page.locator('.wall-topics [aria-current=true]').getAttribute('data-group')!=='evidence')errors.push('lost examples filter');
    await closeFilters();
  } finally {
    await browser.close();
  }
  if (errors.length) throw Error(errors.join('\n'));
  console.log(safari?'WebKit':'Chrome',sizes.length,'viewports passed');
}
run().catch(err=>{console.error(err);process.exitCode=1});
