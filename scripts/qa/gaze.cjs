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
    // Measure the *drawn* tapers against the clipping path on every lid
    // update, including the frames in which lashes turn over in a blink.
    await p.locator('.sun-eye .lens').evaluate(lens=>{
      const aperture=lens.querySelector('#map-aperture path');
      const stats=window.lashProof={frames:0,maxGap:0,shadowGap:0,minCount:Infinity,roll:[],rimMatches:true};
      function lidAt(lid,x){
        const u=(x-lid[0][0])/(lid[1][0]-lid[0][0]),i=Math.floor(u);
        return lid[i][1]+(u-i)*(lid[i+1][1]-lid[i][1]);
      }
      function inspect(){
        const d=aperture.getAttribute('d');
        stats.frames++;
        stats.rimMatches &&= lens.querySelector('.rim').getAttribute('d')===d;
        const points=d.slice(1,-1).trim().split(/\s+/).map(pair=>pair.split(',').map(Number));
        const mid=points.length/2;
        const top=points.slice(0,mid),bottom=points.slice(mid).reverse();
        // The two corners open by different amounts. Check both ends of
        // every curved cut against the actual aperture, even mid-blink.
        const cuts=lens.querySelector('.hatching').getAttribute('d').split('Z').filter(Boolean);
        stats.minCount=Math.min(stats.minCount,cuts.length);
        for(const cut of cuts){
          const [x,y,,,bx,by]=cut.match(/-?\d+(?:\.\d+)?/g).map(Number);
          stats.shadowGap=Math.max(stats.shadowGap,Math.abs(y-lidAt(top,x)),Math.abs(by-lidAt(bottom,bx)));
        }
        for(const [selector,lid] of [['.lash',top],['.lowerLash',bottom]]){
          const tapers=lens.querySelector(selector).getAttribute('d').split('Z').filter(Boolean);
          stats.minCount=Math.min(stats.minCount,tapers.length);
          for(const taper of tapers){
            // Each taper starts and ends on opposite sides of its root.
            const coords=taper.match(/-?\d+(?:\.\d+)?/g).map(Number);
            const x=(coords[0]+coords.at(-2))/2,y=(coords[1]+coords.at(-1))/2;
            stats.maxGap=Math.max(stats.maxGap,Math.abs(y-lidAt(lid,x)));
            if(selector==='.lash'&&Math.abs(x-lid[Math.floor(mid/2)][0])<12)stats.roll.push(coords[5]-y);
          }
        }
      }
      new MutationObserver(inspect).observe(aperture,{attributes:true,attributeFilter:['d']});
      inspect();
    });
    async function aim(x,y){
      await p.mouse.move(x,y);
      await p.clock.runFor(180);
      return gaze(p);
    }
    await proof('open');
    assert.ok((await aim(1350,cy))[0]>140,'look right');
    assert.ok((await aim(25,cy))[0]<-140,'look left');
    assert.ok((await aim(cx,2))[1]<-40,'look up');
    assert.ok(await opening(p)>open+5,'upper lid should lift when looking up');
    await proof('up');
    assert.ok((await aim(cx,850))[1]>40,'look down');
    assert.ok(await opening(p)<open-10,'lid should follow the iris down');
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
    const {frames,maxGap,shadowGap,minCount,roll,rimMatches}=await p.evaluate(()=>window.lashProof);
    assert.ok(frames>50 && minCount>=35 && rimMatches,'missing moving fringes or mismatched lid');
    assert.ok(maxGap<.25,'lash detached from lid by '+maxGap+' SVG units');
    assert.ok(shadowGap<.25,'corner hatching detached from lid by '+shadowGap+' SVG units');
    assert.ok(Math.min(...roll)<-20 && Math.max(...roll)>20,'upper lashes should roll over during a blink');
    console.log(engine,frames,'lid poses, max lash and hatching errors',maxGap.toFixed(3),shadowGap.toFixed(3),'SVG units');
    for(const state of ['reduced','printing']){
      if(state==='reduced')await p.emulateMedia({reducedMotion:'reduce'});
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
    console.log(engine,'passed map gaze, blink, touch, reduced motion and print.');
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
