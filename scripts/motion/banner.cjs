// A lightweight GitHub preview. Each of the six prints takes one turn.
const fs = require('node:fs'), path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
process.chdir(path.resolve(__dirname,'../..'));
const sharp = require(require.resolve('sharp',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const side=174, gutter=8, width=side*6+gutter*5;
async function decode(id){
 const art=sharp('edition/art/motion/'+id+'.webp',{animated:true});
 const {delay}=await art.metadata();
 const pixels=await art.resize(side,side,{fit:'fill'}).removeAlpha().raw().toBuffer();
 const size=side*side*3;
 let ms=0;
 const ends=delay.map(d=>(ms+=d));
 return t=>{
   let frame=ends.findIndex(v=>v>t);
   if(frame<0)frame=0;
   return pixels.subarray(frame*size,(frame+1)*size);
 };
}
(async()=>{
 const index=require('./impressions.cjs').maps,sources=[];
 for(const id of index)sources.push(await decode(id));
 fs.mkdirSync('docs',{recursive:true});
 const encoder=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',width+'x'+side,'-r','16','-i','-','-filter_complex','split[x][y];[x]palettegen=stats_mode=diff[p];[y][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0','docs/second-look.gif'],{stdio:['pipe','ignore','inherit']});
 const finished=once(encoder,'close');
 for(let j=0;j<6;j++){
   for(let i=0;i<43;i++){
     const frame=Buffer.alloc(width*side*3,Buffer.from([250,247,234]));
     sources.forEach((source,k)=>{
       const image=source(k===j?Math.round(i*62.5):0);
       for(let row=0;row<side;row++){
         const start=row*side*3;
         const offset=3*(row*width+k*(side+gutter));
         for(let c=0;c<side*3;c++)frame[offset+c]=Math.round(frame[offset+c]*image[start+c]/255);
       }
     });
     if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain');
   }
 }
 encoder.stdin.end();
 const [status]=await finished;
 if(status)throw Error('Could not encode the banner');
})().catch(e=>{console.error(e);process.exitCode=1});
