// Inspect chosen poses without waiting for GIF encoding.
// node scripts/motion/study.cjs reports/proof.jpg 180 2 0,.32,.64 p0 p1 p2
process.chdir(require('node:path').resolve(__dirname,'../..'));
const {stage,sharp}=require('./stage.cjs');
const [file,height,columns,steps,...ids]=process.argv.slice(2);
(async()=>{
 const times=steps.split(',').map(Number),parts=[],h=+height,cols=+columns,W=ids[0].startsWith('wide')?h*2:h;
 for(const [i,id] of ids.entries()){
   const {w,frame}=await stage(id,h);
   for(const [j,t] of times.entries()){
     parts.push({input:frame(t),raw:{width:w,height:h,channels:4},left:(i%cols)*(W*times.length+6)+W*j,top:Math.floor(i/cols)*(h+4)});
   }
 }
 await sharp({create:{width:(W*times.length+6)*cols,height:(h+4)*Math.ceil(ids.length/cols),channels:3,background:'#fff'}}).composite(parts).jpeg({quality:96}).toFile(file);
})().catch(e=>{console.error(e);process.exitCode=1});
