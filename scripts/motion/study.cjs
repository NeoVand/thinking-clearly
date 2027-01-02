// Sample the decoded, published animation, including holds and the return
// to the cover pose. Times are fractions of the loop's duration.
// node scripts/motion/study.cjs reports/proof.jpg 180 2 0,.32,.64 p0 p1 p2
process.chdir(require('node:path').resolve(__dirname,'../..'));
const {sharp}=require('./stage.cjs');
const [file,height,columns,steps,...ids]=process.argv.slice(2);
(async()=>{
 const times=steps.split(',').map(Number),parts=[],h=+height,cols=+columns,W=ids[0].startsWith('wide')?h*2:ids.every(id=>/^(?:[0-5]|p\d+)$/.test(id))?Math.round(h*.75):h;
 for(const [i,id] of ids.entries()){
   const src='edition/art/motion/'+id+'.webp';
   const {delay}=await sharp(src,{animated:true}).metadata();
   let duration=0;
   const ends=delay.map(ms=>(duration+=ms));
   for(const [j,t] of times.entries()){
     const page=ends.findIndex(ms=>ms>=t*duration);
     const input=await sharp(src,{page}).resize(W,h,{fit:'contain',background:'#fff'}).png().toBuffer();
     parts.push({input,left:(i%cols)*(W*times.length+6)+W*j,top:Math.floor(i/cols)*(h+4)});
   }
 }
 await sharp({create:{width:(W*times.length+6)*cols,height:(h+4)*Math.ceil(ids.length/cols),channels:3,background:'#fff'}}).composite(parts).jpeg({quality:96}).toFile(file);
})().catch(e=>{console.error(e);process.exitCode=1});
