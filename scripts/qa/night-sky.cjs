// The night chart shares one pupil with the day engraving. Test registration,
// the six matching stars, theme changes and disabled motion on the real map.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit} = require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari = process.argv.includes('--webkit');
const offline = process.argv.includes('--offline');
const url = pathToFileURL(offline?'output/Second-Look-Complete.html':'edition/index.html').href+'#map';

(async()=>{
  const browser = safari ? await webkit.launch() : await chromium.launch({channel:'chrome'});
  try{
    const errors=[];
    const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'light',reducedMotion:'no-preference'});
    page.on('pageerror',err=>errors.push(err.message));
    const start=new Date('2026-01-01T00:00:00Z');
    await page.clock.install({time:start});
    await page.clock.pauseAt(new Date(start.getTime()+200));
    await page.goto(url);
    await page.evaluate(()=>document.fonts.ready);
    page.setDefaultTimeout(5000);
    const theme=async value=>{
      await page.evaluate(value=>{
        if(document.documentElement.dataset.theme!==value) document.getElementById('theme').click();
      },value);
      await page.locator('html[data-theme="'+value+'"]').waitFor();
      await page.locator('.seascape').evaluate(img=>img.decode());
      await page.clock.runFor(100);
    };
    const lens=page.locator('.sun-eye .lens');
    const dial=lens.locator('.night-dial');
    const sky=page.locator('.compass .star-atlas');
    const centers=async()=>lens.evaluate(el=>{
      const m=el.querySelector('.pupil').transform.baseVal.getItem(0).matrix;
      return [m.e,m.f];
    });
    await theme('light');
    const box=await lens.boundingBox();
    await theme('dark');
    await dial.waitFor();
    assert.ok(await sky.isVisible());
    assert.equal(await sky.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
    assert.equal(await lens.locator('.north-star').count(),6);
    assert.equal(await lens.locator('.sclera').evaluate(el=>el.parentNode.getAttribute('clip-path')),'url(#map-aperture)');
    async function plate(name){
      const source=await page.locator('.sun-eye .dial-plate').evaluate(async img=>{
        await img.decode();
        return img.currentSrc;
      });
      if(offline)assert.ok(source.startsWith('blob:'));
      else assert.ok(source.includes('/'+name+'-eye'),source);
      return source;
    }
    const nightSource=await plate('sidereal');
    const night=await lens.boundingBox();
    assert.ok(Math.abs(box.width-night.width)<1.5,'theme changed the eye size');
    await page.evaluate(()=>{
      window.closedLids=0;
      const lid=document.querySelector('#map-aperture path');
      new MutationObserver(()=>{
        const pts=lid.getAttribute('d').slice(1,-1).trim().split(/\s+/);
        if(Number(pts.at(-25).split(',')[1])-Number(pts[24].split(',')[1])<1) ++window.closedLids;
      }).observe(lid,{attributes:true});
    });
    await page.mouse.move(1420,night.y+night.height/2);
    await page.clock.runFor(240);
    assert.ok((await centers())[0]>125,'night pupil did not track');
    await page.clock.runFor(1500);
    assert.ok(await page.evaluate(()=>window.closedLids>0),'night blink missed');
    for(let i=0;i<6;i++){
      await page.locator('.door.t'+i).hover();
      assert.ok(await lens.locator('.guiding-star-'+i).evaluate(el=>getComputedStyle(el).getPropertyValue('--gem').trim()),'missing star '+i);
    }
    // A browser without WebGL keeps the static image in either theme.
    const reflection=()=>page.evaluate(()=>{
      const gl=document.querySelector('.sea-stack canvas.sun-path')?.getContext('webgl');
      if(!gl)return null;
      const program=gl.getParameter(gl.CURRENT_PROGRAM);
      return gl.getUniform(program,gl.getUniformLocation(program,'night'));
    });
    const shade=await reflection();
    if(shade!==null)assert.equal(shade,1);
    await theme('light');
    assert.ok(!await dial.isVisible()&&!await sky.isVisible());
    assert.notEqual(await plate('solar'),nightSource);
    assert.equal(await page.locator('.seascape').evaluate(img=>getComputedStyle(img).clipPath),'none');
    if(shade!==null)assert.equal(await reflection(),0);
    await theme('dark');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.clock.runFor(200);
    await page.mouse.move(5,140);
    await page.clock.runFor(300);
    assert.deepEqual(await centers(),[0,0]);
    assert.equal(await sky.evaluate(el=>el.getAnimations({subtree:true}).length),0,'twinkle on reduced motion');
    for(const width of [1440,820,390,320]){
      await page.setViewportSize({width,height:840});
      const box=await lens.boundingBox();
      assert.ok(box.x>=0&&box.x+box.width<=width+1,'eye margin at '+width);
      assert.equal(await lens.locator('.night-dial').count(),1);
      if(width<=680)await page.locator('.pocket-chart:not([src^="data:"]):not([data-waiting])').waitFor();
      const registered=await page.locator('.sea-stack .seascape').evaluate(async img=>{
        if(innerWidth<=680){
          const chart=document.querySelector('.pocket-chart');
          await chart.decode();
          return chart.naturalWidth>700 && getComputedStyle(chart).visibility==='visible'
            && getComputedStyle(img.parentNode,'::after').opacity==='0';
        }
        await img.decode();
        const moon=getComputedStyle(img.parentNode,'::after');
        return moon.backgroundImage.includes(img.currentSrc)&&
          Math.abs(parseFloat(moon.width)-parseFloat(moon.height)*226/198)<1;
      });
      assert.ok(registered,'distorted or missing moon at '+width);
    }
    await page.goto(url.replace('#map','#posters'));
    await page.goto(url);
    await dial.waitFor();
    assert.equal(await sky.count(),1);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','passed the night dial, blink, six guiding stars and motion preferences.');
  } finally { await browser.close() }
})().catch(error=>{console.error(error);process.exitCode=1});
