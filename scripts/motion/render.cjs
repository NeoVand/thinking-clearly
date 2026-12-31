// Legacy renderer for comparisons. Keep its output separate from the live edition.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
process.chdir(path.resolve(__dirname,'../..'));
const {kept,engraved}=require('./plates.cjs');
const {impression,revised,maps}=require('./impressions.cjs');
const etch=require('./etch.cjs');
const {stage,sharp}=require('./stage.cjs');
const legacy='reports/legacy-motion',output=legacy+'/motion';
fs.mkdirSync(legacy+'/prints',{recursive:true});
const plates=require('../../editorial/plates.json').length;
const names=maps.concat(require('./twilight.cjs').reels,Array.from({length:18},(_,i)=>String(i)).concat(Array.from({length:6},(_,i)=>'wide'+i),Array.from({length:plates},(_,i)=>'p'+i),Array.from({length:plates*2},(_,i)=>'s'+i)));
const args=process.argv.slice(2);
const ids=args.filter(s=>!s.startsWith('--'));
fs.mkdirSync(output,{recursive:true});
const { once }=require('node:events');
async function encode(id,frames,w,h,rate,delay){
 const file=output+'/'+id+'.gif';
 // A single palette and a fixed background keep the ink texture stable.
 const colors=id.startsWith('night')?248:kept.has(id) ? (/^(wide)?5$/.test(id)?192:96) : 128;
 const palette=`split[x][y];[x]palettegen=max_colors=${colors}:stats_mode=diff[p];[y][p]paletteuse=dither=none:diff_mode=rectangle`;
 const p=spawn('ffmpeg',['-loglevel','error','-y','-threads','1','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r',String(rate),'-i','-','-filter_complex_threads','1','-filter_complex',palette,'-loop','0','-final_delay',String(delay),'-f','gif',file+'.tmp'],{stdio:['pipe','ignore','inherit']});
 const completion=once(p,'close');
 for(const frame of frames)if(!p.stdin.write(frame))await once(p.stdin,'drain');
 p.stdin.end();
 const [status]=await completion;
 if(status!==0)throw Error('ffmpeg failed on '+id+' ('+status+')');
 fs.renameSync(file+'.tmp',file);
}
async function die(id){
 // Decode the actual rendered orientations with their original frame holds.
 const w=id==='5'?400:472,h=id==='5'?400:236;
 const original=sharp('edition/art/tumble.webp',{animated:true});
 const meta=await original.metadata();
 const data=await original.removeAlpha().ensureAlpha().resize(h,h,{fit:'fill'}).raw().toBuffer();
 const stride=h*h*4;
 if(data.length!==meta.pages*stride)throw Error('Unexpected roll dimensions');
 const surrounds=w===h?null:await sharp('edition/art/press-wide5.webp').resize(w,h).ensureAlpha().raw().toBuffer();
 const frames=[];
 for(let i=0;i<meta.pages;i++){
   const square=data.subarray(i*stride,(i+1)*stride);
   const view=surrounds?Buffer.from(surrounds):square;
   if(surrounds)for(let row=0;row<h;row++){
     square.copy(view,(row*w+(w-h)/2)*4,row*h*4,(row+1)*h*4);
   }
   for(let j=0;j<Math.round(meta.delay[i]/40);j++)frames.push(view);
 }
 await encode(id,frames,w,h,25,4);
}
async function render(id){
 if(kept.has(id)&&!args.includes('--legacy'))return;
 if(!kept.has(id)){
   const {frames,w,h,rate,delay=23}=id.startsWith('night')?await require('./twilight.cjs').animate(id):id==='map5'?await require('./map-die.cjs')():
     revised.has(id)?await impression(id):engraved[id]?await etch(id):await require('./cells.cjs')(id);
   const file=legacy+'/'+(/^[ps]/.test(id)?'prints/'+id:'press-'+id);
   const image=sharp(frames[0],{raw:{width:w,height:h,channels:4}}).removeAlpha();
   await image.clone().webp({quality:94,effort:5}).toFile(file+'.webp');
   if(id==='wide1')await image.clone().resize(414,207).webp({quality:90}).toFile(legacy+'/press-small1.webp');
   return encode(id,frames,w,h,rate,delay);
 }
 if(id==='5'||id==='wide5')return die(id);

 const {w,h,frame}=await stage(id);
 const fps=/^[s]/.test(id)||Number(id)>=6?16:id.startsWith('p')?18:22;
 const count=Math.round(fps*2.42);
 function* frames(){
   for(let i=0;i<=count;i++)yield frame(i/count);
 }
 await encode(id,frames(),w,h,fps,22);
}
async function main(){
 const queue=ids.length?ids:args.includes('--etch')?Object.keys(engraved):names.filter(id=>!args.includes('--missing')||!fs.existsSync(output+'/'+id+'.gif'));
 let cursor=0,done=0;
 async function worker(){
  while(cursor<queue.length){
    const id=queue[cursor++];
    if(!names.includes(id))throw Error('Unknown illustration: '+id);
    await render(id);
    if(++done%30===0||done===queue.length)console.log(done+'/'+queue.length);
  }
 }
 await Promise.all([worker(),worker(),worker()]);
}
main().catch(err=>{console.error(err);process.exitCode=1});
