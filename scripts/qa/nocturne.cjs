// Exercise the actual preference, a cold shelf and a change of section while
// the previous page is still developing. Images use the real HTTP server.
const assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const home='http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/';
(async()=>{
  const b=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  const errors=[];
  try{
    const p=await b.newPage({viewport:{width:1440,height:960},colorScheme:'dark',reducedMotion:'no-preference'});
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(11000);
    await p.addInitScript(()=>{
      const play=Element.prototype.animate;
      window.ink=[];
      Element.prototype.animate=function(...args){
        const a=play.apply(this,args);
        queueMicrotask(()=>{if(a.id==='second-look-ink')window.ink.push(this.className)});
        return a;
      };
    });
    async function expectTheme(theme){
      await p.waitForFunction(t=>document.documentElement.dataset.theme===t&&
        !document.documentElement.classList.contains('eclipse')&&
        document.getElementById('theme')?.getAttribute('aria-pressed')===String(t==='dark'),theme);
      assert.equal(await p.locator('#theme').count(),1);
    }
    const open=async route=>{
      await p.evaluate(hash=>location.hash=hash,route==='life'?'examples':route);
      await p.waitForFunction(r=>document.body.dataset.mode===r&&!document.documentElement.classList.contains('changing-scene'),route);
    };
    const titleBounds=new Map();
    const checkTitle=async(section,theme)=>{
      const size=p.viewportSize().width<=695?'-small':'';
      const {file,x,width}=await p.locator('.intro h1 img').evaluate(async i=>{
        await i.decode();
        const {x,width}=i.getBoundingClientRect();
        return {file:new URL(i.currentSrc).pathname,x,width};
      });
      assert.equal(file,'/art/frontispieces/'+section+size+'-'+theme+'.webp');
      const viewport=JSON.stringify(p.viewportSize());
      if(!titleBounds.has(viewport))titleBounds.set(viewport,{x,width});
      const first=titleBounds.get(viewport);
      assert.ok(width>0&&Math.abs(x-first.x)<=1&&Math.abs(width-first.width)<=1,
        section+' banner edges differ from Posters at '+viewport);
    };
    const reels=new Set();
    p.on('request',r=>{
      const match=r.url().match(/motion\/((?:night|map)\d)\.webp/);
      if(match)reels.add(match[1]);
    });
    // Start with a night preview so the daylight artwork is still cold.
    await p.goto(home+'?theme=dark#map');
    await expectTheme('dark');
    assert.match(await p.locator('.seascape').getAttribute('src'),/nocturne/);
    const checkMap=async prefix=>{
      const phone=p.viewportSize().width<=680;
      const results=await p.locator('.door .cameo>img:not([data-playing])').evaluateAll(nodes=>
        Promise.all(nodes.map(async i=>{await i.decode();return new URL(i.currentSrc).pathname})));
      const folder=phone?'/art/phone/':'/art/';
      assert.deepEqual(results,Array.from({length:6},(_,i)=>folder+'press-'+prefix+i+'.webp'));
      const chart=await p.locator('.pocket-chart').evaluate(async i=>{await i.decode();return i.currentSrc});
      if(phone)assert.equal(new URL(chart).pathname,folder+(prefix==='night'?'starchart':'sunchart')+'.webp');
      else assert.match(chart,/^data:image\//);
    };
    await checkMap('night');
    for(let i=0;i<6;i++){
      const item=p.locator('.door.t'+i);
      await item.hover();
      await item.locator('img[data-playing]').waitFor();
      assert.ok(reels.has('night'+i));
      assert.equal(await p.locator('img[data-playing]').count(),1);
    }
    assert.equal(reels.size,6,'The dark view must never play a daylight film');
    let sunrise;
    const overcast=new Promise(resolve=>{sunrise=resolve});
    await p.route('**/atelier/map-sunset*.webp*',async r=>{await overcast;await r.continue()});
    assert.ok(await p.evaluate(()=>ink.includes('sun-eye')));
    await p.emulateMedia({colorScheme:'light'});
    await p.locator('#theme').click();await expectTheme('light');
    await checkMap('map');
    await p.locator('.door.t0').hover();
    await p.locator('.door.t0 img[data-playing]').waitFor();
    assert.ok(reels.has('map0'));
    const sea=p.locator('.seascape');
    assert.equal(await sea.evaluate(i=>getComputedStyle(i).visibility),'hidden');
    sunrise();
    await sea.waitFor();
    await sea.evaluate(i=>i.decode());
    assert.match(await sea.evaluate(i=>i.currentSrc),/map-sunset/);
    await p.locator('#theme').click();await expectTheme('dark');
    await p.reload();await expectTheme('dark');
    await p.goto(home+'?theme=light#map');
    await expectTheme('light');
    assert.equal(await p.evaluate(()=>localStorage.getItem('second-look.theme')),'dark');
    await p.locator('#theme').click();await expectTheme('dark');
    assert.equal(new URL(p.url()).search,'');
    let release;
    const gate=new Promise(resolve=>{release=resolve});
    await p.route('**/art/portrait-stills/0.webp*',async r=>{await gate;await r.continue()},{times:1});
    await open('posters');
    const first=p.locator('.broadside[href="#posters/confirmation-bias"]');
    const print=first.locator('.portrait-still');
    await first.locator('.at-press').waitFor();
    const before=await print.boundingBox();
    const mask=()=>first.locator('.portrait-print').evaluate(el=>getComputedStyle(el).maskImage);
    const impression=await mask();
    assert.match(impression,/reader-impression/,'The night edge should already be set before the portrait arrives');
    assert.ok(Math.abs(before.width*4/3-before.height)<1,'Reserve the exact shape of the portrait');
    assert.ok(await first.locator('h2').isVisible());
    assert.equal(await print.evaluate(i=>i.complete),false);
    release();
    await print.evaluate(i=>i.decode());
    await p.waitForFunction(()=>ink.includes('portrait-still thumbnail'));
    assert.deepEqual(await print.boundingBox(),before);
    assert.equal(await mask(),impression);
    assert.equal(await print.evaluate(i=>i.parentNode.classList.contains('at-press')),false);
    const original=await print.getAttribute('src');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator('html[data-motion=off]').waitFor();
    await p.locator('#theme').click();await expectTheme('light');
    assert.equal(await print.getAttribute('src'),original);
    assert.equal(await mask(),impression,'the light print also needs a cut edge');
    assert.match(await first.locator('.portrait-print').evaluate(el=>getComputedStyle(el).maskSize),/^103%/);
    assert.equal(await first.locator('.impression').evaluate(el=>getComputedStyle(el).maskImage),'none',
      'the caption box must not clip the lifted portrait');
    await checkTitle('posters','day');
    await p.evaluate(()=>ink.length=0);
    for(const route of ['life','attention','map','posters']){
      await open(route);
      if(route!=='map')await checkTitle(route,'day');
    }
    assert.equal(await p.evaluate(()=>ink.length),0);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.locator('html[data-motion=on]').waitFor();
    await p.evaluate(async()=>{
      for(const hash of ['examples','posters','map','chance','evidence']){
        location.hash=hash;
        await new Promise(requestAnimationFrame);
      }
    });
    await p.waitForFunction(()=>document.body.dataset.mode==='evidence'&&!document.documentElement.classList.contains('changing-scene'));
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.evaluate(()=>ink.length=0);
    await p.locator('#theme').click();await expectTheme('dark');
    const chapters=await p.evaluate(()=>sections.map(g=>g.id));
    for(const [width,height] of [[320,568],[390,844],[820,1180],[1024,768],[1440,960]]){
      await p.setViewportSize({width,height});
      for(const section of ['map','posters','life',...chapters]){
        await open(section);
        if(section==='map'){
          if(width===390){
            await p.locator('#theme').click();await expectTheme('light');
            await checkMap('map');
            await p.locator('#theme').click();await expectTheme('dark');
          }
          await checkMap('night');
        }else await checkTitle(section,'night');
        const problems=await p.evaluate(async()=>{
          await Promise.all([...document.querySelectorAll('img[data-scene]')].filter(i=>!i.loading||i.loading!=='lazy').map(i=>i.decode()));
          const issues=[];
          if(document.documentElement.scrollWidth>innerWidth+2)issues.push('overflow');
          const rects=[...document.querySelectorAll('header>*')].map(x=>x.getBoundingClientRect());
          if(rects.some((a,i)=>rects.slice(i+1).some(b=>Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)))issues.push('header');
          return issues;
        });
        assert.deepEqual(problems,[],section+' at '+width);
      }
    }
    assert.equal(await p.evaluate(()=>ink.length),0);
    // No saved preference. A dark OS must neither select night on load nor
    // switch the artwork when the system setting changes later.
    await p.evaluate(()=>localStorage.removeItem('second-look.theme'));
    await p.emulateMedia({colorScheme:'dark'});
    await p.goto(home);
    await expectTheme('light');
    await checkMap('map');
    for(const colorScheme of ['light','dark']){
      await p.emulateMedia({colorScheme});
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('second-look.theme')),null);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','verified night/day preference, a delayed print, navigation interruptions, quiet modes, five screen sizes and the masthead.');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
