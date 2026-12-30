// Walk each independent orbit to its four extremes rather than relying on a
// lucky screenshot at time zero. Also exercise parallax and idle behaviour.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const home=process.env.EDITION_PORT?'http://127.0.0.1:'+process.env.EDITION_PORT+'/':pathToFileURL('edition/index.html').href;
const sizes=[[320,568],[360,800],[375,667],[390,844],[430,932],[549,700],[550,740],
  [696,900],[768,1024],[820,1180],[844,390],[925,600],[926,641],[926,830],
  [1024,1366],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1080]];
(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    for(const theme of ['light','dark']){
      await page.goto(home+'?theme='+theme+'#map');
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
      assert.equal(await page.locator('.sky > .drift > .mist').count(),6,'all six clouds must share the mask');
      const noInertia=await page.addStyleTag({content:'.sky .mist{transition:none!important}'});
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        const faults=await page.evaluate(async()=>{
          // Account for a resize that lands on the next rendering update.
          const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
          await tick();
          await tick(); // Let ResizeObserver register each new medallion position.
          const rect=el=>el.getBoundingClientRect();
          const sky=rect(document.querySelector('.sky'));
          const top=Math.max(sky.top,rect(document.querySelector('header')).bottom);
          const layers=[...document.querySelectorAll('.sky .mist')].filter(el=>el.offsetWidth);
          const failures=[];
          // Check the effective mask after every resize. Six repeated holes at
          // one location, or six layers added instead of intersected, leak ink.
          const drift=document.querySelector('.sky .drift');
          const box=rect(drift),mask=getComputedStyle(drift);
          const holes=[...mask.maskImage.matchAll(/radial-gradient\((?:circle )?([\d.]+)px at ([\d.]+)px ([\d.]+)px, (?:transparent|rgba\(0, 0, 0, 0\)) ([\d.]+)%/g)];
          const prints=[...document.querySelectorAll('.door .cameo')].map(rect);
          if(!mask.maskComposite.split(/,\s*/).every(op=>op==='intersect'))failures.push('cloud mask composite');
          if(holes.length!==6||prints.length!==6)failures.push('six masked medallions');
          for(const [i,r] of prints.entries()){
            const x=r.left+r.width/2-box.left,y=r.top+r.height/2-box.top;
            if(!holes.some(([,radius,cx,cy,clear])=>Math.hypot(cx-x,cy-y)<1&&
              radius*clear/100>=r.width*.47&&radius<=r.width*.65))failures.push('clouds over medallion '+i);
          }
          const expected=matchMedia('(max-width:925px),(max-aspect-ratio:10/9)').matches?2:6;
          if(layers.length!==expected)failures.push('visible cloud count');
          for(const el of layers){
            if(el.getAnimations().length!==2)failures.push(el.className+' axes');
            for(const a of el.getAnimations())a.pause();
          }
          for(const corner of [0,1]){
            document.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:corner*innerWidth,clientY:corner*innerHeight}));
            await tick();
            for(const el of layers){
              if(!parseFloat(el.style.getPropertyValue('--x')))failures.push(el.className+' pointer');
              for(const x of [0,1])for(const y of [0,1]){
                for(const a of el.getAnimations()){
                  const {duration,delay}=a.effect.getTiming();
                  a.currentTime=delay+duration*(a.animationName==='breeze'?x:y);
                }
                const b=rect(el);
                if(b.left<sky.left||b.right>sky.right||b.top<top||b.bottom>sky.bottom)
                  failures.push([el.className,b.left,b.right,b.top,sky.width,top]);
              }
            }
          }
          return failures;
        });
        assert.deepEqual(faults,[],theme+' '+width+'x'+height+' bounds '+JSON.stringify(faults.slice(0,3)));
      }
      await noInertia.evaluate(node=>node.remove());
    }

    await page.setViewportSize({width:1440,height:900});
    await page.reload();
    const layers=page.locator('.sky .mist');
    const profiles=await layers.evaluateAll(ns=>ns.map(n=>{
      const style=getComputedStyle(n);
      const times=name=>n.getAnimations().find(a=>a.animationName===name).effect.getTiming();
      const horizontal=times('breeze'),vertical=times('billow');
      return [horizontal.duration,horizontal.delay,vertical.duration,vertical.delay,style.transitionDuration,
        style.getPropertyValue('--drift'),style.getPropertyValue('--lift')];
    }));
    for(const k of profiles[0].keys())assert.equal(new Set(profiles.map(p=>p[k])).size,6,'shared wind property '+k);
    await page.mouse.move(1350,750);
    await page.waitForFunction(()=>parseFloat(document.querySelector('.mist4').style.getPropertyValue('--x'))<-6);
    const updates=await layers.evaluateAll(async ns=>{
      let writes=0;
      const observer=new MutationObserver(rows=>writes+=rows.length);
      for(const el of ns)observer.observe(el,{attributes:true,attributeFilter:['style']});
      await new Promise(resolve=>setTimeout(resolve,400));
      observer.disconnect();
      return writes;
    });
    assert.equal(updates,0,'idle script still writing cloud styles');
    await page.locator('#about').click();
    await page.waitForSelector('.sky[data-still]');
    assert.ok(await layers.evaluateAll(ns=>ns.every(n=>n.getAnimations().every(a=>!a.animationName||a.playState==='paused'))));
    await page.keyboard.press('Escape');
    await page.waitForSelector('.sky:not([data-still])');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('.sky[data-still]');
    assert.ok(await layers.evaluateAll(ns=>ns.every(n=>!n.getAnimations().length)));
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','verified cloud edges and six medallion masks in both themes at',sizes.length,'sizes, distinct paths, inertia, idle and reduced motion.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
