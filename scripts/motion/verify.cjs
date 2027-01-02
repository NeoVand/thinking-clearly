// Decode each delivered animation and compare its opening to the resting print.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
process.chdir(path.resolve(__dirname,'../..'));
const sharp=require(require.resolve('sharp',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const folder='edition/art/motion';
const plates=require('../../editorial/plates.json').length;
const names=require('./impressions.cjs').maps.concat(require('./twilight.cjs').reels,['','p','s','wide'].flatMap((prefix,i)=>Array.from({length:[18,plates,plates*2,6][i]},(_,j)=>prefix+j)));
const results=[], errors=[],seen=new Set();
async function check(id){
 const file=folder+'/'+id+'.webp';
 const bytes=fs.readFileSync(file);
 const hash=createHash('sha256').update(bytes).digest('hex');
 if(seen.has(hash))errors.push('Duplicate '+id);
 seen.add(hash);
 const image=sharp(bytes,{animated:true});
 const meta=await image.metadata();
 if(/^night[0-5]$/.test(id)){
   const day=await sharp(folder+'/'+id.replace('night','map')+'.webp',{animated:true}).metadata();
   if(day.pages!==meta.pages||day.delay.some((delay,i)=>delay!==meta.delay[i])){
     errors.push('Day and night frame timing differs: '+id);
   }
 }
 const portrait=/^(?:[0-5]|p\d+)$/.test(id);
 const aspect=portrait?3/4:id.startsWith('wide')?2:1;
 if(meta.format!=='webp'||meta.pages!==16||meta.delay.some(d=>d!==160)||meta.width<(portrait?576:512)||meta.loop!==0||meta.width!==meta.pageHeight*aspect){
    errors.push('Invalid animation '+id);return;
 }
 const data=await image.removeAlpha().raw().toBuffer();
 const stride=meta.width*meta.pageHeight*3;
 const src='edition/art/'+(portrait?'portrait-stills/':id.startsWith('s')?'prints/':'press-')+id+'.webp';
 const still=await sharp(src).removeAlpha().raw().toBuffer();
 if(!data.subarray(0,stride).equals(still))errors.push('First frame differs from the still: '+id);
 // The last frame is a pose one beat before the first. Its transition
 // back to the start must be comparable to a step inside the loop.
 const diffs=[];
 let moving=0,peak=0,peakFrame=0,transitions=0;
 for(let off=stride;off<data.length;off+=stride){
   let changed=0,step=0,delta=0;
   for(let i=0;i<stride;i+=3){
     if(Math.abs(data[off+i]-data[i])+Math.abs(data[off+i+1]-data[i+1])+Math.abs(data[off+i+2]-data[i+2])>85)changed++;
     const k=off+i;
     const d=Math.abs(data[k]-data[k-stride])+Math.abs(data[k+1]-data[k+1-stride])+Math.abs(data[k+2]-data[k+2-stride]);
     delta+=d;
     if(d>85)step++;
   }
   if(changed>peak){peak=changed;peakFrame=off/stride}
   if(step>8)transitions++;
   diffs.push(delta/stride);
   if(changed>8)moving++;
 }
 const duration=meta.delay.reduce((sum,t)=>sum+t,0);
 const percent=Math.round(peak*30000/stride)/100;
 if(transitions<4||duration<1700||duration>3100||!peak)errors.push('Check movement: '+id);
 let seam=0;
 for(let i=0;i<stride;i++)seam+=Math.abs(data[i]-data[i+data.length-stride]);
 seam/=stride;
 const peakStep=Math.max(...diffs);
 if(seam>peakStep*1.3+1)errors.push('Loop seam: '+id+' '+seam.toFixed(1)+' vs '+peakStep.toFixed(1));
 results.push({id,frames:meta.pages,moving,transitions,peakFrame,percent,duration,bytes:bytes.length,seam,peakStep});
}
(async()=>{
 for(const id of names)await check(id);
 if(fs.readdirSync(folder).filter(file=>/\.(gif|webp)$/.test(file)).length!==names.length)errors.push('Unexpected film count');
 results.sort((a,b)=>a.percent-b.percent);
 const report={files:seen.size,bytes:results.reduce((s,r)=>s+r.bytes,0),errors,results};
 fs.mkdirSync('reports',{recursive:true});
 fs.writeFileSync('reports/animation.json',JSON.stringify(report,null,2)+'\n');
 console.log(report.files,'animated prints verified,',errors.length,'errors.');
 if(errors.length){console.error(errors);process.exitCode=1}
})().catch(error=>{console.error(error);process.exitCode=1});
