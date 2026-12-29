// Offline encoder. The website ships these GIFs and has no runtime dependencies.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
process.chdir(path.resolve(__dirname,'../..'));
const pkg=name=>require(require.resolve(name,{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const sharp=pkg('sharp');
const {createCanvas,loadImage}=pkg('@napi-rs/canvas');
const {atelier,part}=require('./ink.cjs');
const {lead,spots}=require('./leads.cjs');
const scores={...spots,...require('./scenes-a.cjs'),...require('./scenes-b.cjs'),...require('./covers.cjs')};
const output='edition/art/motion';
const names=Array.from({length:18},(_,i)=>String(i)).concat(Array.from({length:6},(_,i)=>'wide'+i),Array.from({length:81},(_,i)=>'p'+i),Array.from({length:162},(_,i)=>'s'+i));
const args=process.argv.slice(2);
const ids=args.filter(s=>!s.startsWith('--'));
fs.mkdirSync(output,{recursive:true});
const { once }=require('node:events');
async function encode(id,frames,w,h,rate,delay){
 const file=output+'/'+id+'.gif';
 // A single palette and a fixed background keep the ink texture stable.
 const palette='split[x][y];[x]palettegen=max_colors=192:stats_mode=diff[p];[y][p]paletteuse=dither=none:diff_mode=rectangle';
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
 if(id==='5'||id==='wide5')return die(id);
 const wide=id.startsWith('wide'),scene=id.startsWith('s')||Number(id)>=6;
 const h=wide?216:scene?224:384,w=wide?h*2:h;
 const source=/^[sp]/.test(id)?'prints/'+id:'press-'+id;
 const image=await loadImage(await sharp('edition/art/'+source+'.webp').resize(w,h,{fit:'cover'}).png().toBuffer());
 const surface=createCanvas(w,h),c=surface.getContext('2d'),g=atelier(c);
 const n=scene?27:34;
 function* frames(){
  for(let k=0;k<n;k++){
   c.drawImage(image,0,0,w,h);
   const t=k/(n-1);
   c.save();c.scale(h/100,h/100);c.lineJoin='round';c.lineCap='round';
   if(scores[id]){
     const list=scores[id];
     if(typeof list==='function')list(c,g,t);
     else list.forEach((cue,i)=>{
       const splash=list[0][0]==='fall'&&list[1]?.[0]==='ring';
       const start=splash?(i===0?0:.58):i*.16;
       const end=splash?(i===0?.64:1):Math.min(1,start+(list.length>1?.79:1));
       g.cue(cue,part(t,start,end));
     });
   }else if(wide||Number(id)<5)lead(c,g,id,t);
   else throw Error('Missing composition for '+id);
   c.restore();
   yield Buffer.from(c.getImageData(0,0,w,h).data.buffer);
  }
 }
 await encode(id,frames(),w,h,scene?15:16,scene?65:45);
}
async function main(){
 const queue=ids.length?ids:names.filter(id=>!args.includes('--missing')||!fs.existsSync(output+'/'+id+'.gif'));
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
