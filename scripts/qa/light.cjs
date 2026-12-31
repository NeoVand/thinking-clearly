// Verify the small moving reflection, and the intact print without WebGL.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const url=pathToFileURL('edition/index.html').href+'#map';

(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const errors=[];
    async function open(disableGL){
      const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
      page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(6000);
      await page.addInitScript(disableGL=>{
        const original=HTMLCanvasElement.prototype.getContext;
        window.proof={attempts:0,frames:0,colors:[]};
        HTMLCanvasElement.prototype.getContext=function(type,options){
          if(type!=='webgl'||!this.classList.contains('sun-path'))return original.call(this,type,options);
          ++proof.attempts;
          const gl=disableGL?null:original.call(this,type,options);
          proof.supported=!!gl;
          if(!gl)return null;
          // Read one strip before compositing clears the drawing buffer.
          const draw=gl.drawArrays.bind(gl);
          gl.drawArrays=(...args)=>{
            draw(...args);
            if(++proof.frames%4!==0||proof.colors.length>=2)return;
            const width=gl.drawingBufferWidth;
            const pixels=new Uint8Array(width*4);
            gl.readPixels(0,Math.floor(gl.drawingBufferHeight*.4),width,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
            proof.colors.push([...pixels]);
          };
          return gl;
        };
      },disableGL);
      await page.goto(url);
      await page.waitForFunction(()=>window.proof.attempts>0);
      await page.locator('.sea-stack .seascape').evaluate(img=>img.decode());
      return page;
    }
    const p=await open(false);
    const light=p.locator('.sea-stack .sun-path');
    const supported=await p.evaluate(()=>proof.supported);
    if(supported){
      await p.waitForFunction(()=>proof.colors.length===2);
      const [one,two]=await p.evaluate(()=>proof.colors);
      assert.ok(one.some(v=>v>60),'reflection was blank');
      assert.notDeepEqual(one,two,'reflection was still');
      for(const [width,height] of [[1440,900],[820,1180],[390,844],[320,568]]){
        await p.setViewportSize({width,height});
        await p.locator('.seascape:not([data-waiting])').waitFor();
        const valid=await light.evaluate(el=>{
          const box=el.getBoundingClientRect(),sea=el.parentElement.querySelector('img').getBoundingClientRect();
          return el.width<=1024&&el.height<=220&&getComputedStyle(el).pointerEvents==='none'&&
            Math.abs(box.top-sea.top-.7*sea.height)<1.5&&Math.abs(box.bottom-sea.bottom)<1.5&&
            Math.abs(box.left-sea.left-.34*sea.width)<1.5&&box.width>0&&box.height>0;
        });
        assert.ok(valid,'light registration at '+width);
      }
      const still=async()=>{
        await light.waitFor({state:'detached'});
        const n=await p.evaluate(()=>proof.frames);
        await p.waitForTimeout(140);
        assert.equal(await p.evaluate(()=>proof.frames),n,'stale drawing loop');
      };
      const play=async()=>{
        await light.waitFor();
        const n=await p.evaluate(()=>proof.frames);
        await p.waitForFunction(n=>proof.frames>n,n);
      };
      await p.emulateMedia({reducedMotion:'reduce'});await still();
      await p.emulateMedia({reducedMotion:'no-preference'});await play();
      await p.locator('#more').click();
      await p.locator('#about').click();await still();
      await p.keyboard.press('Escape');await play();
      await p.emulateMedia({reducedMotion:'reduce'});await still();
      await p.emulateMedia({reducedMotion:'no-preference',media:'print'});await still();
      await p.emulateMedia({media:'screen'});await play();
      await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
      await still();
      await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
      await play();
      await p.goto(url.replace('#map','#posters'));await still();
      await p.goto(url);await play();
      assert.equal(await p.evaluate(()=>proof.attempts),1,'allocated a second context');
    } else assert.equal(await light.count(),0);
    const fallback=await open(true);
    assert.equal(await fallback.locator('.sun-path').count(),0);
    assert.equal(await fallback.locator('.sea-stack img').isVisible(),true);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome',supported?'passed water reflection, alignment, motion settings and static fallback.':'WebGL unavailable, verified static fallback.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
