// The home screen has room for the full engraved dial. Its four cardinal
// points and both eyelids fit inside the circular crop of a maskable icon.
const path=require('node:path');
const {sharp}=require('./motion/stage.cjs');
const folder=path.join(__dirname,'../edition');
async function run(){
  const plate=await sharp(path.join(folder,'art/nocturne/sidereal-eye.webp'))
    .resize(1050,700).png().toBuffer();
  const master=await sharp({create:{width:1050,height:1050,channels:3,background:'#081624'}})
    .composite([{input:plate,left:0,top:175}]).png().toBuffer();
  await Promise.all([180,192,512].map(size=>sharp(master).resize(size)
    .png({compressionLevel:9}).toFile(path.join(folder,'icon-'+size+'.png'))));
}
run().catch(e=>{console.error(e);process.exitCode=1});
