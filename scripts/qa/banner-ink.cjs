// Exercise the plates after responsive selection, compositing and CSS masks.
// Use plain paper for the test so grain cannot be mistaken for stray ink.
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {familyNames}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const pkg=name=>require(require.resolve(name,{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const {chromium,webkit}=pkg('playwright'), sharp=pkg('sharp');
const base=process.env.EDITION_PORT?'http://127.0.0.1:'+process.env.EDITION_PORT+'/':pathToFileURL('edition/index.html').href;
const routes=['posters','life',...familyNames.map(s=>s.toLowerCase())];

(async()=>{
  const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const errors=[];
    let count=0;
    for(const width of [1980,390]){
      const small=width<=695;
      const page=await browser.newPage({
        viewport:{width,height:940},deviceScaleFactor:small?2:1,reducedMotion:'reduce'
      });
      page.setDefaultTimeout(8000);
      for(const theme of ['light','dark']){
        const light=theme==='light';
        await page.goto(base+'?theme='+theme+'#posters',{waitUntil:'domcontentloaded'});
        await page.addStyleTag({content:'.intro h1{background:'+(light?'white':'black')+'!important}.scrollwork{visibility:hidden}'});
        for(const route of routes){
          const plate=route+(small?'-small':'')+(light?'-day':'-night')+'.webp';
          await page.evaluate(id=>location.hash=id,route==='life'?'examples':route);
          const scene=page.locator('body[data-mode="'+route+'"] .intro h1 img.scene');
          await page.waitForFunction(id=>{
            const img=document.querySelector('body[data-mode="'+id+'"] .intro h1 img.scene:not([data-waiting])');
            return img?.complete&&img.naturalWidth>0;
          },route);
          const {src,pixels,stretch}=await scene.evaluate(img=>{
            const {width,height}=img.getBoundingClientRect();
            return {src:new URL(img.currentSrc).pathname,pixels:img.naturalWidth,stretch:width*img.naturalHeight/(height*img.naturalWidth)};
          });
          if(!src.endsWith('/frontispieces/'+plate))errors.push(plate+' loaded '+src);
          if(pixels<(small?1100:2400))errors.push(plate+' only '+pixels+' source pixels wide');
          if(Math.abs(stretch-1)>.06)errors.push(plate+' aspect ratio changed by '+Math.round((stretch-1)*100)+'%');
          const shot=await scene.screenshot({type:'jpeg',quality:92});
          const {data,info:{width:w,height:h}}=await sharp(shot).greyscale().raw().toBuffer({resolveWithObject:true});
          // On plain stock the final two device pixels should show mostly
          // paper. Allow isolated tips of woodcut lines at either edge.
          const fields=[0,0,0],edges=[0,0];
          for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const ink=light?255-data[y*w+x]:data[y*w+x];
            if(ink<48)continue;
            fields[Math.floor(x*3/w)]++;
            if(y<2)edges[0]++;
            if(y>=h-2)edges[1]++;
          }
          if(Math.min(...fields)<.06*w*h/3)errors.push(plate+' missing illustration or lettering');
          edges.forEach((n,i)=>{
            if(n>.08*2*w)errors.push(plate+' '+(i?'bottom':'top')+' edge has '+Math.round(n*50/w)+'% ink');
          });
          count++;
        }
      }
      await page.close();
    }
    assert.deepEqual(errors,[]);
    console.log('Verified sources, proportions and printed edges of',count,'banners.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
