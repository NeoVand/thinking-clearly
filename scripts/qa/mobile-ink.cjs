// A single sheet of paper must show through on both sides of the masthead.
// Substitute a conspicuous colour for the page grain to detect a second
// paper layer, even one that happens to match the daytime palette.
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {familyNames}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const pkg=name=>require(require.resolve(name,{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const {chromium,webkit}=pkg('playwright'),sharp=pkg('sharp');
const home=process.env.EDITION_PORT?'http://127.0.0.1:'+process.env.EDITION_PORT+'/':pathToFileURL('edition/index.html').href;
const galleries=['posters','examples',...familyNames.map(name=>name.toLowerCase())];
const paper=[150,81,173];

(async()=>{
  const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const issues=[];
    let count=0;
    for(const [width,height] of [[390,844],[365,640],[540,740],[605,478],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      page.setDefaultTimeout(8000);
      for(const theme of ['light','dark']){
        await page.goto(home+'?theme='+theme+'#map',{waitUntil:'domcontentloaded'});
        await page.addStyleTag({content:`body{background:rgb(${paper})!important}body:after{content:none!important}`});
        for(const route of width===390?['map',...galleries]:['map']){
          const map=route==='map',mode=route==='examples'?'life':route;
          const label=width+' '+theme+' '+route;
          if(!map)await page.evaluate(id=>location.hash=id,route);
          const image=page.locator(`body[data-mode="${mode}"] ${map?'.pocket-chart':'.intro img.scene'}:not([data-waiting])`);
          await image.waitFor();
          if(map){
            const kind=width===540?'chart-wide':width>height?'scape':'chart';
            const src=await image.getAttribute('src');
            assert.equal(new URL(src,home).pathname.split('/').at(-1),(theme==='light'?'sun':'star')+kind+'.webp',label);
          }
          const {edge,top,soft}=await image.evaluate(async img=>{
            await Promise.all([img.decode(),document.fonts.ready]);
            const edge=document.querySelector('#masthead header').getBoundingClientRect().bottom;
            const layers=[img,img.parentElement,document.querySelector('header')];
            const soft=layers.some(el=>{
              const css=getComputedStyle(el);
              return /gradient/.test(css.maskImage)||/blur/.test(css.filter+css.backdropFilter);
            });
            return {edge,top:img.getBoundingClientRect().top,soft};
          });
          if(soft)issues.push(label+' fade or blur');
          const y0=Math.floor(edge)-2;
          const strip=await page.screenshot({clip:{x:0,y:y0,width,height:Math.floor(Math.max(edge,top))+4-y0}});
          const {data,info}=await sharp(strip).removeAlpha().raw().toBuffer({resolveWithObject:true});
          // Allow the engraved clouds, rays and stars to cross the seam.
          for(const y of [0,info.height-1]){
            let clear=0;
            for(let i=0;i<info.width;i++){
              const j=(y*info.width+i)*3;
              if(paper.every((v,c)=>Math.abs(data[j+c]-v)<=4))clear++;
            }
            if(clear/info.width < (map ? .4 : .8))issues.push(label+' '+(y?'banner':'header')+' only '+Math.round(clear/info.width*100)+'% paper');
          }
          count++;
        }
      }
      await page.close();
    }
    assert.deepEqual(issues,[]);
    console.log('Verified continuous paper and crisp mobile headings in',count,'views.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
