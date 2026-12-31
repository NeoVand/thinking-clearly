// Measure the ink rather than the square WebP backing. Include the resting
// print and every pose, since the head lifts and the die leaves the ground.
const path=require('node:path'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
const pkg=name=>require(require.resolve(name,{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const sharp=pkg('sharp'),{chromium,webkit}=pkg('playwright');
const home='http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/';
const sizes=[[1440,900],[1920,1080],[1280,720],[820,1180],[1024,1024],[680,680],[390,844],[320,568],[844,390]];
const cache=new Map();
async function ink(key){
  if(cache.has(key))return cache.get(key);
  const {data,info:{width:w,height:h}}=await sharp('edition/art/'+key+'.webp',{animated:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const night=key.includes('night'),frames=[];
  for(let f=0;f<h/w;f++){
    let l=w,r=0,t=w,b=0;
    for(let y=0,j=4*f*w*w;y<w;y++)for(let x=0;x<w;x++,j+=4){
      // Day multiplies against paper. Night screens against deep blue.
      // Ignore faint compression noise around each print's silhouette.
      const tone=night?Math.max(data[j],data[j+1],data[j+2]):255-Math.min(data[j],data[j+1],data[j+2]);
      if(tone*data[j+3]<53*255)continue;
      l=Math.min(x,l);r=Math.max(x+1,r);t=Math.min(y,t);b=Math.max(y+1,b);
    }
    assert(r>l&&b>t,key+' empty frame '+f);
    frames.push({l:l/w,t:t/w,r:r/w,b:b/w,size:Math.max(r-l,b-t)/w});
  }
  cache.set(key,frames);
  return frames;
}
async function run(){
  const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    const measurements=[];
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      const day=[],night=[];
      for(const theme of ['light','dark']){
        await page.goto(home+'?theme='+theme+'#map',{waitUntil:'domcontentloaded'});
        await page.waitForSelector('.door.t5 .cameo img:not([data-waiting])');
        const prints=await page.locator('.door .cameo img').evaluateAll(async imgs=>{
          await Promise.all([document.fonts.ready,...imgs.map(i=>i.decode())]);
          const box=n=>n.getBoundingClientRect().toJSON();
          return imgs.map(i=>({key:new URL(i.currentSrc).pathname.split('/art/')[1].replace('.webp',''),
            image:box(i),square:box(i.parentElement),label:box(i.closest('.door').querySelector('.legend'))}));
        });
        assert.equal(prints.length,6);
        for(const [i,{image,square,label,key}] of prints.entries()){
          const frames=[...await ink(key),...await ink(key.replace('press-','motion/'))];
          const lengths=frames.map(f=>f.size*image.width);
          if(theme==='light'){day.push(lengths);continue}
          const mark=width+'×'+height+' '+key;
          const extent={l:image.left+image.width*Math.min(...frames.map(f=>f.l)),r:image.left+image.width*Math.max(...frames.map(f=>f.r)),
            t:image.top+image.height*Math.min(...frames.map(f=>f.t)),b:image.top+image.height*Math.max(...frames.map(f=>f.b))};
          assert(extent.l>=Math.max(0,square.left)&&extent.r<=Math.min(width,square.right)&&extent.t>=square.top&&extent.b<=square.bottom,mark+' clipped');
          const clear=box=>extent.l>=box.right||extent.r<=box.left||extent.b<=box.top||extent.t>=box.bottom;
          assert(clear(label)&&night.every(clear),mark+' overlaps a caption or adjacent print');
          night.push({left:extent.l,right:extent.r,top:extent.t,bottom:extent.b});
          const mean=values=>values.reduce((a,v)=>a+v,0)/values.length;
          for(const ratio of [lengths[0]/day[i][0],mean(lengths.slice(1))/mean(day[i].slice(1))]){
            assert(ratio>=.90&&ratio<=1.10,mark+' ink ratio '+ratio);
            measurements.push(ratio);
          }
        }
      }
    }
    console.log('Map ink at',sizes.length,'sizes. Night/day span for stills and moving averages:',
      Math.round(100*Math.min(...measurements))+'% to '+Math.round(100*Math.max(...measurements))+'%.');
  }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1});
