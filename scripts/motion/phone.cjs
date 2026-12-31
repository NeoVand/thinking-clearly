// Export the existing drawings without black/white backing paper for mobile
// compositors. Run after import.cjs when any of the twelve map films change.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {sharp} = require('./stage.cjs');
const art = process.env.ART_ROOT ? path.resolve(process.env.ART_ROOT) : path.resolve(__dirname,'../../edition/art');
const output = path.join(art,'phone');
const names = ['map','night'].flatMap(prefix=>Array.from({length:6},(_,i)=>prefix+i));

// Reproduce screen/multiply against the actual sky and paper inks using
// straight RGBA instead. Full-strength ink stays opaque. Fade the hatching
// at the silhouette and discard the low-level compression noise in the sky.
function removeMatte(data,dark,isMap) {
  const paper=dark?[8,22,36]:[255,252,239];
  for(let i=0;i<data.length;i+=4){
    const strength=dark ? Math.max(data[i],data[i+1],data[i+2])
      : 255-Math.min(data[i],data[i+1],data[i+2]);
    if(strength<=(isMap?16:4)){
      data.fill(0,i,i+4);
      continue;
    }
    const alpha=Math.min(255,strength*5);
    for(let k=0;k<3;k++){
      const bg=paper[k],fg=data[i+k];
      // Compute the foreground that gives the intended printed color under
      // normal alpha compositing. This also avoids pale halos at the edges.
      const delta=dark ? fg*(255-bg) : (fg-255)*bg;
      data[i+k]=Math.max(0,Math.min(255,Math.round(bg+delta/alpha)));
    }
    data[i+3]=alpha;
  }
}

async function convert(name,{film=false,maxWidth}={}) {
  const source=path.join(art,name+'.webp');
  const destination=path.join(output,name+'.webp');
  const input=sharp(source,{animated:film});
  const {pageHeight,delay,hasAlpha}=await input.metadata();
  if(!film && hasAlpha && !maxWidth){
    // The two clock prints are supplied on transparent stock.
    fs.mkdirSync(path.dirname(destination),{recursive:true});
    fs.copyFileSync(source,destination);
    return;
  }
  if(maxWidth)input.resize({width:maxWidth,withoutEnlargement:true});
  const {data,info:{width,height}}=await input.ensureAlpha().raw().toBuffer({resolveWithObject:true});
  removeMatte(data,/night|nocturne/.test(name),/(?:map|night)[0-5]$/.test(name));
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  const raw={width,height,channels:4};
  if(film)raw.pageHeight=pageHeight;
  const encoded=await sharp(data,{raw}).webp({
    quality:film?85:94, effort:4, ...(film?{delay,loop:0}:{}),
  }).toBuffer();
  const check=await sharp(encoded,{animated:film}).metadata();
  assert.ok(check.hasAlpha,name+' must have transparent edges');
  if(film){
    assert.equal(check.loop,0);
    // The encoder can merge consecutive identical poses into a longer hold.
    const duration=frames=>frames.reduce((sum,ms)=>sum+ms,0);
    assert.equal(duration(check.delay),duration(delay),name+' timing');
    assert.ok(check.pages>1);
  }
  fs.writeFileSync(destination,encoded);
  console.log(name,Math.round(encoded.length/1024)+' KiB');
}

async function maps() {
  for(const id of names)await convert('press-'+id);
  for(const id of names)await convert('motion/'+id,{film:true});
}
async function nightClouds() {
  for(const id of ['mist','cirrus','wisp'])await convert('nocturne/'+id,{maxWidth:640});
}
async function run() {
  if(process.argv.includes('--maps'))return maps();
  if(process.argv.includes('--night-clouds'))return nightClouds();
  for(const id of ['ornaments/shore','nocturne/coast'])await convert(id,{maxWidth:1200});
  for(let i=0;i<6;i++)for(const plate of ['shore','night']){
    await convert('print-house/'+plate+'-'+i,{maxWidth:1200});
  }
  if(process.argv.includes('--dividers'))return;
  for(const id of ['quotes','scope','book','swift','quill','rose','confirmation','social-proof',
    'anchoring','sunk-cost','planning']){
    await convert('atelier/'+id);
    await convert('nocturne/reader-'+(id==='swift'?'swallow':id));
  }
  for(const id of ['atelier/astrolabe','ornaments/radiant-eye'])await convert(id,{maxWidth:576});
  for(const id of ['atelier/mist0','atelier/mist1','atelier/mist2']){
    await convert(id,{maxWidth:640});
  }
  await nightClouds();
  await maps();
}
run().catch(error=>{console.error(error);process.exitCode=1});
