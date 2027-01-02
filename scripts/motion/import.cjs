// Import a directory of original GIFs. Preserve the 16 drawings, dimensions
// and timing. Extract the resting print from the actual delivered first frame.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const { sharp } = require('./stage.cjs');

const source = process.argv[2], dest = process.argv[3];
if (!source || !dest) throw Error('Expected a GIF directory and an output art directory.');
const checking=process.argv.includes('--check-portraits');
const originals=new Map(require('../../art/edition/sunburst/films.json').works
  .filter(work=>work.gifSha256).map(work=>[work.id,work.gifSha256]));
const all = checking ? Array.from(originals.keys(),id=>id+'.gif')
  : fs.readdirSync(source).filter(f => /^(?:wide|map|night|s|p)?\d+\.gif$/.test(f));
if(checking){
  assert.equal(originals.size,96);
  assert.ok(!process.argv.includes('--support-only'));
}else for (const sub of ['motion', 'prints', 'portrait-stills']) fs.mkdirSync(path.join(dest,sub),{recursive:true});

function clearPaper(rgb) {
  // Two map plates have a pale grey wash in the outer margin.
  // Lift the grey range into the paper without touching the scarlet ink.
  for(let i=0;i<rgb.length;i+=3) {
    const lo=Math.min(rgb[i],rgb[i+1],rgb[i+2]);
    if(lo<116)continue;
    const clear=Math.min(1,(lo-116)/80);
    for(let k=i;k<i+3;k++)rgb[k]=Math.round(rgb[k]+(255-rgb[k])*clear);
  }
}

// Some wide takes drift upwards in four-frame groups. Align the fixed
// engraving at the edges to frame zero, using whole rows to keep ink sharp.
// Extend only the top edge. Do not scale, smooth or blend neighboring poses.
const registration={
  wide0:[0,1,3,4],
  wide1:[0,0,2,3],
  wide2:[0,1,2,4],
  wide4:[0,1,2,4]
};
function alignPrint(pixels,width,height,rows){
  const line=width*3;
  for(let frame=4;frame<16;frame++){
    const shift=rows[Math.floor(frame/4)];
    if(!shift)continue;
    const start=frame*height*line, end=start+height*line;
    pixels.copyWithin(start+shift*line,start,end-shift*line);
    for(let row=0;row<shift;row++){
      const source=start+(2*shift-1-row)*line;
      pixels.copyWithin(start+row*line,source,source+line);
    }
  }
}

async function convert(file) {
  const id=path.basename(file,'.gif');
  const input=path.join(source,file), film=path.join(dest,'motion',id+'.webp');
  const portrait=/^(?:[0-5]|p\d+)$/.test(id);
  if(portrait&&process.argv.includes('--support-only'))return;
  const print=path.join(dest,(portrait?'portrait-stills/':id.startsWith('s')?'prints/':'press-')+id+'.webp');
  if(checking){
    const digest=createHash('sha256').update(fs.readFileSync(input)).digest('hex');
    assert.equal(digest,originals.get(id),id+' does not match the selected model output');
  }else if (fs.existsSync(film)&&fs.existsSync(print)&&fs.statSync(film).mtimeMs>=fs.statSync(input).mtimeMs&&!process.argv.includes('--force')) return;
  const gif=sharp(input,{animated:true});
  const {width,pageHeight,delay,pages,loop}=await gif.metadata();
  assert.equal(pages,16,id);
  assert.equal(loop,0,id);
  assert.ok(delay.every(t=>t===160),id);
  const aspect=portrait?3/4:id.startsWith('wide')?2:1;
  assert.equal(width,aspect*pageHeight,id+' has the wrong aspect ratio');
  assert.ok(width>=(portrait?576:512),id);
  const background=id.startsWith('night')?'#000':'#fff';
  const pixels=await gif.flatten({background}).toColourspace('srgb').raw().toBuffer();
  const stride=width*pageHeight*3;
  assert.equal(pixels.length,stride*pages,id);
  if(id==='map2'||id==='map3')clearPaper(pixels);
  if(registration[id])alignPrint(pixels,width,pageHeight,registration[id]);
  const raw={width,height:pageHeight*pages,pageHeight,channels:3};
  // Use each complete portrait frame as drawn. No registration, matte,
  // replacement opening frame or retiming. Compress once for the web.
  const settings=portrait?{quality:75,effort:5}:{quality:84,effort:4};
  const data=await sharp(pixels,{raw}).webp({...settings,delay,loop}).toBuffer();
  const meta=await sharp(data,{animated:true}).metadata();
  assert.equal(meta.pages,pages,id+' lost a frame');
  assert.deepEqual(meta.delay,delay,id+' timing');
  assert.equal(meta.pageHeight,pageHeight,id+' height');
  // Each first frame is opaque and covers the entire canvas. Copy its VP8
  // chunk directly into a standalone WebP to avoid a second lossy encode.
  let pos=12;
  while(pos+8<data.length&&data.toString('ascii',pos,pos+4)!=='ANMF'){
    const len=data.readUInt32LE(pos+4);
    pos+=8+len+(len%2);
  }
  assert.equal(data.toString('ascii',pos,pos+4),'ANMF',id);
  const frame=data.subarray(pos+24,pos+8+data.readUInt32LE(pos+4));
  const still=Buffer.concat([Buffer.from('RIFF    WEBP'),frame]);
  still.writeUInt32LE(still.length-8,4);
  const img=sharp(still), m=await img.metadata();
  assert.ok(m.width===width&&m.height===pageHeight,id+' first frame cropped');
  if(checking){
    assert.ok(fs.readFileSync(film).equals(data),id+' differs from the full-frame GIF conversion');
    assert.ok(fs.readFileSync(print).equals(still),id+' differs from the first encoded frame');
    return;
  }
  if (id.startsWith('wide')) await img.resize(414,207).webp({quality:92}).toFile(path.join(dest,'press-'+id.replace('wide','small')+'.webp'));
  fs.writeFileSync(print,still);
  fs.writeFileSync(film,data);
  console.log(id,Math.round(data.length/1024)+'K');
}

(async()=>{
 let next=0;const errors=[];
 async function job(){
   while(next<all.length){
     const id=all[next++];
     try{await convert(id)}catch(e){console.error(id,e.message);errors.push(id)}
   }
 }
 await Promise.all([job(),job(),job()]);
 if(errors.length)throw Error('Check '+errors.join(', '));
 if(checking)console.log('Verified '+all.length+' original GIFs, web animations and resting images.');
})().catch(error=>{console.error(error.message);process.exitCode=1});
