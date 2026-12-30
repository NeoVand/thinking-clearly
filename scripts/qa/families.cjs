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
const names = ['Evidence','Influence','Attention','Value','Time','Chance'];
const out = 'reports/marks';
fs.mkdirSync(out,{recursive:true});

async function run(){
  const errors = [];
  const browser = safari ? await webkit.launch() : await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    page.on('pageerror', err=>errors.push(err.message));
    await page.goto(pathToFileURL('edition/index.html').href);
    await page.evaluate(()=>document.fonts.ready);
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
      await page.locator('header [href="#all"]').click();
      await page.getByRole('button',{name:'Gallery',exact:true}).click();
      await check('gallery','.siblings a');
      const gallery = await page.locator('#shelf .cut').evaluateAll(cards=>cards.length===87 && cards.every((card,i)=>
        card.hash==='#all/'+atlas[i].id && card.querySelector('img')?.alt &&
        card.scrollWidth<=card.clientWidth+2 && card.querySelector('h3').textContent===atlas[i].name));
      if (!gallery) errors.push(width+' gallery order, artwork or layout');
      const nav = page.getByRole('navigation',{name:'Explore families'});
      for (const name of names) {
        if (await nav.getByRole('link',{name,exact:true}).count()!==1) errors.push(width+' link '+name);
      }
      const search = page.getByRole('combobox',{name:'Search ideas or situations'});
      await search.fill('planning');
      const matches = page.locator('.cut b');
      if (!await matches.count() || await matches.count()!==await matches.locator('.family-mark').count()) {
        errors.push(width+' search labels');
      }
      await search.fill('');
      await page.getByRole('button',{name:'Index',exact:true}).click();
      await check('directory','.cover');
      await page.getByRole('link',{name:'Attention',exact:true}).click();
      await page.locator('.family-title .family-mark').waitFor();
      await check('chapter','.siblings a');
    }
  } finally {
    await browser.close();
  }
  if (errors.length) throw Error(errors.join('\n'));
  console.log(safari?'WebKit':'Chrome',sizes.length,'viewports passed');
}
run().catch(err=>{console.error(err);process.exitCode=1});
