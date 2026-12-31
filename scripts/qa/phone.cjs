// Keep the whole phone map usable even when the browser bar shrinks the sky,
// a device rotates mid-session, or an illustrated heading is slow to arrive.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const home='http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/';
const sizes=[[365,640],[640,365],[320,568],[568,320],[375,667],[390,844],[844,390],[393,659],[430,932],[932,430],[540,740],[390,844]];
(async()=>{
 const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({hasTouch:true,isMobile:true,deviceScaleFactor:2,viewport:{width:365,height:640},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  let release;
  const held=new Promise(resolve=>{release=resolve;setTimeout(resolve,10000).unref()});
  await p.route('**/phone/starchart.webp*',async route=>{await held;await route.continue()},{times:1});
  await p.goto(home+'?theme=dark#map',{waitUntil:'domcontentloaded'});
  await p.locator('.compass .door').last().waitFor();
  assert.equal(await p.getByRole('heading',{level:1}).innerText(),'How we fool ourselves');
  assert.ok(await p.locator('.hub h1 span').evaluate(s=>getComputedStyle(s).clipPath==='none' && s.offsetHeight>=20));
  release();
  await p.evaluate(()=>document.fonts.ready);
  for(const ink of ['star','sun']){
    if(ink==='sun')await p.locator('#theme').tap();
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      const bg=ink+(width>height?'scape':'chart');
      await p.locator('.pocket-chart[src*="'+bg+'"]:not([data-waiting])').waitFor();
      await p.waitForFunction(()=>document.querySelectorAll('.cameo img:not([data-waiting])').length===6);
      const issues=await p.evaluate(async()=>{
        const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        await tick();await tick();
        const rect=el=>el.getBoundingClientRect();
        const header=rect(document.querySelector('header'));
        const nav=rect(document.querySelector('header nav'));
        const errors=[];
        if(document.documentElement.scrollWidth>innerWidth+1 || document.body.scrollHeight>innerHeight+1)errors.push('map scroll');
        const links=document.querySelectorAll('header nav a,#theme,#find,#more,.brand,.door');
        if(links.length!==13)errors.push('missing targets');
        for(const el of links){
          const b=rect(el);
          if(b.width<43.9||b.height<43.9||b.left<-.5||b.right>innerWidth+1||b.top<-.5||b.bottom>innerHeight+1||
            !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))errors.push(el.id||el.hash);
          if(el.matches('.door')){
            const image=rect(el.querySelector('.cameo')),copy=rect(el.querySelector('.legend'));
            if(Math.min(image.top,copy.top)<Math.max(header.bottom,b.top)-1||
               Math.max(image.bottom,copy.bottom)>Math.min(b.bottom,innerWidth<innerHeight?nav.top:innerHeight)+1||
               image.width<46||image.height<46||copy.width<90)errors.push(el.hash+' trim');
          }
        }
        return errors;
      });
      assert.deepEqual(issues,[],bg+' '+width+'×'+height+' '+issues);
    }
  }
  await p.locator('.t0.door').tap();
  await p.locator('.chapter .family-title').waitFor();
  await p.locator('.broadside').first().tap();
  await p.locator('dialog.detail[open]').waitFor();
  assert.ok(await p.locator('#share').isVisible());
  await p.locator('#more').tap();
  await p.locator('#phone-tools nav [href="#life"]').tap();
  await p.locator('.vignette').first().waitFor();
  await p.evaluate(()=>window.scrollBy(0,900));
  await p.locator('header nav [href="#map"]').tap();
  await p.locator('.compass').waitFor();
  assert.deepEqual(errors,[]);
  console.log(safari?'WebKit':'Chrome','verified mobile heading fallback, 24 map layouts, tap targets, rotation, and reading navigation.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
