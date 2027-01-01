// Keep the whole phone map usable even when the browser bar shrinks the sky,
// a device rotates mid-session, or an illustrated heading is slow to arrive.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const home='http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/';
const sizes=[[365,640],[640,365],[320,568],[568,320],[375,667],[390,844],[844,390],[393,659],[430,932],[932,430],[540,740],[390,844,34]];
(async()=>{
 const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({hasTouch:true,isMobile:true,deviceScaleFactor:2,viewport:{width:365,height:640},reducedMotion:'reduce'});
  // Exercise a home indicator on the final portrait size and throughout the reading flow.
  const cdp=safari?null:await p.context().newCDPSession(p);
  let bottom=0;
  const checkNav=async(active,binding)=>{
    const issues=await p.locator('header nav').evaluate(async(nav,{active,binding,bottom})=>{
      const errors=[],frame=getComputedStyle(nav,'::before'),fixed=getComputedStyle(nav).position==='fixed';
      const links=[...nav.querySelectorAll('a')];
      if(links.map(a=>a.hash).join()!=='#map,#posters,#examples')errors.push('destinations');
      const current=links.filter(a=>a.matches('[aria-current="page"]'));
      if(active && (current.length!==1||current[0].hash!=='#'+active))errors.push('current tab');
      if(!binding){
        if(fixed||frame.content!=='none')errors.push('unexpected bottom frame');
        return errors;
      }
      if(!fixed||frame.content==='none'||frame.display==='none')errors.push('missing bottom frame');
      const art=async(source,name)=>{
        const src=source.match(/url\("([^"]+)"\)/)?.[1];
        if(!src?.includes('/art/phone/'+name+'-'+binding+'.webp'))return errors.push('missing '+binding+' '+name);
        const image=new Image();
        image.src=src;
        await image.decode();
      };
      await art(frame.borderImageSource,'binding');
      const seals=links.map(a=>a.querySelector('svg'));
      if(seals.map(svg=>svg.dataset.mark).join()!=='map,posters,life')errors.push('wrong navigation artwork');
      if(seals.some(svg=>!svg.querySelector('path') || !svg.firstElementChild.getBoundingClientRect().width))errors.push('invisible seal');
      for(const a of links){
        // Measure the text itself, since the whole anchor can fit while its label wraps.
        const range=new Range();
        range.selectNodeContents(a.lastChild);
        const label=range.getBoundingClientRect(),icon=a.querySelector('svg').getBoundingClientRect(),box=a.getBoundingClientRect();
        // A DOM range includes font extents beyond the flex item's line box.
        const lineTop=label.top+(label.height-parseFloat(getComputedStyle(a).lineHeight))/2;
        const overlap=icon.right>label.left && icon.bottom>lineTop+1;
        if(range.getClientRects().length!==1 || overlap || label.left<box.left+4 || label.right>box.right-4 ||
           label.bottom>box.bottom+1 || icon.top<box.top-1 || icon.left<box.left+4)errors.push(a.hash+' fit');
        if(box.bottom>innerHeight-bottom+1)errors.push(a.hash+' unsafe');
        for(const r of [icon,label]){
          if(!a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push(a.hash+' obstructed');
        }
      }
      return errors;
    },{active,binding,bottom});
    assert.deepEqual(issues,[],(active||'article')+' '+p.viewportSize().width+'px '+issues);
  };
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
    for(const [width,height,inset=0] of sizes){
      await p.setViewportSize({width,height});
      if(cdp&&bottom!==inset){
        bottom=inset;
        await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:bottom?47:0,bottom}});
      }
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
      await checkNav('map',width>height?null:ink==='sun'?'day':'night');
    }
  }
  await p.locator('.t0.door').tap();
  await p.locator('.chapter .family-title').waitFor();
  await checkNav('posters','day');
  await p.locator('.broadside').first().tap();
  await p.locator('dialog.detail[open]').waitFor();
  assert.ok(await p.locator('#share').isVisible());
  await p.locator('#more').tap();
  await checkNav(null,null);
  await p.locator('#phone-tools nav [href="#examples"]').tap();
  await p.locator('.vignette').first().waitFor();
  await checkNav('examples','day');
  await p.locator('header nav [href="#posters"]').tap();
  await p.locator('.broadside').first().waitFor();
  await checkNav('posters','day');
  await p.locator('header nav [href="#examples"]').tap();
  await p.locator('.vignette').first().waitFor();
  await p.evaluate(()=>window.scrollBy(0,900));
  await checkNav('examples','day');
  await p.locator('header nav [href="#map"]').tap();
  await p.locator('.compass').waitFor();
  await checkNav('map','day');
  assert.deepEqual(errors,[]);
  console.log(safari?'WebKit':'Chrome','verified mobile heading fallback, 24 map layouts, day and night frames, tap targets, rotation, and reading navigation.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
