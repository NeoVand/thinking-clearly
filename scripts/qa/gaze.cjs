// Test the large engraved eye independently of the small masthead mark.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit'), engine=safari?'webkit':'chrome';
const out='reports/gaze/';
fs.mkdirSync(out,{recursive:true});

(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try {
    const errors=[];
    async function setup(viewport,mobile=false){
      const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
      p.on('pageerror',err=>errors.push(err.message));
      const start = new Date('2026-01-01T00:00:00Z');
      await p.clock.install({time:start});
      await p.clock.pauseAt(new Date(start.getTime()+200));
      await p.goto(pathToFileURL('edition/index.html').href+'#map');
      await p.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.sun-eye img').decode()});
      return p;
    }
    const gaze=p=>p.locator('.lens .pupil').evaluate(el=>{
      const m=el.transform.baseVal.getItem(0).matrix;
      return [m.e,m.f];
    });
    const opening=p=>p.locator('#map-aperture path').evaluate(el=>{
      const points=el.getAttribute('d').slice(1,-1).trim().split(/\s+/);
      const midY=point=>Number(point.split(',')[1]);
      return midY(points.at(-25))-midY(points[24]);
    });
    const p=await setup({width:1440,height:900});
    const box=await p.locator('.sun-eye').boundingBox();
    const proof=state=>p.screenshot({path:out+engine+'-'+state+'.png',clip:box});
    const cx=box.x+box.width/2,cy=box.y+box.height/2;
    const open=await opening(p);
    assert.ok(open>50,'missing eye opening');
    async function aim(x,y){
      await p.mouse.move(x,y);
      await p.clock.runFor(180);
      return gaze(p);
    }
    await proof('open');
    assert.ok((await aim(1350,cy))[0]>140,'look right');
    assert.ok((await aim(25,cy))[0]<-140,'look left');
    assert.ok((await aim(cx,2))[1]<-40,'look up');
    assert.ok((await aim(cx,850))[1]>40,'look down');
    const [x,y]=await aim(1300,850);
    assert.ok(x>75 && y>24,'follow diagonally');
    await proof('diagonal');
    const [nx,ny]=await aim(cx+8,cy+3);
    assert.ok(nx>10 && nx<30 && ny>3 && ny<17,'follow a nearby pointer');
    await aim(cx,cy);
    // First blink begins 1550 ms after the map appears.
    await p.clock.runFor(410);
    assert.ok(await opening(p)<1,'lids failed to meet');
    await proof('closed');
    await p.clock.runFor(300);
    assert.ok(Math.abs(await opening(p)-open)<1,'lids failed to reopen');
    const stop=p.locator('header [data-switch-motion]');
    await stop.evaluate(el=>el.click());
    for(const state of ['paused','reduced','printing']){
      if(state==='reduced'){
        await p.emulateMedia({reducedMotion:'reduce'});
        await stop.evaluate(el=>el.click());
      }
      if(state==='printing')await p.emulateMedia({reducedMotion:'no-preference',media:'print'});
      await aim(80,50);
      await p.clock.runFor(1500);
      assert.deepEqual(await gaze(p),[0,0],state+' gaze should be still');
      assert.equal(await opening(p),open,state+' eye should stay open');
    }
    for(const viewport of [{width:390,height:844},{width:820,height:1180}]){
      const phone=await setup(viewport,true);
      await phone.locator('main').dispatchEvent('pointerdown',{pointerType:'touch',clientX:viewport.width-30,clientY:viewport.height-20});
      await phone.clock.runFor(250);
      const [x,y]=await gaze(phone);
      assert.ok(x>25 && y>20,'glance toward touch');
      await phone.clock.runFor(1100);
      assert.deepEqual(await gaze(phone),[0,0],'touch gaze failed to settle');
      await phone.close();
    }
    assert.deepEqual(errors,[]);
    console.log(engine,'passed map gaze, blink, touch, pause, reduced motion and print.');
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
