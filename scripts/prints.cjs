/* Export panels from relief print sheets. The gutter follows the actual colour
   boundary, read separately per row and column in case the registration slips. */
const fs=require('node:fs'), path=require('node:path');
const sharp=require(require.resolve('sharp',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
process.chdir(path.resolve(__dirname,'..'));
const plates=require('../editorial/plates.json');
const names=fs.readdirSync('art/edition').filter(name=>/^(covers|scenes)\d\d\.png$/.test(name)).sort();
const out='edition/art/prints';
const audit='reports/previews';
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(audit,{recursive:true});
function cut(pixels,w,h,cutAxis,split,cross){
  const d=cutAxis?w:h,other=cutAxis?h:w;
  if(!split)return 0;
  if(split===3)return d;
  const at=Math.round(split*d/3), range=Math.round(d*.025);
  const edge=[];
  for(let j=at-range;j<=at+range;j++){
    let sum=0,hot=0,n=0;
    for(let k=Math.ceil((cross+.09)*other/3);k<(cross+.91)*other/3;k++){
      const index=3*(cutAxis?k*w+j:j*w+k),step=cutAxis?3:w*3;
      const diff=Math.abs(pixels[index]-pixels[index-step])+Math.abs(pixels[index+1]-pixels[index-step+1])+Math.abs(pixels[index+2]-pixels[index-step+2]);
      if(diff>80)hot++;
      sum+=Math.min(220,diff);
      n++;
    }
    edge.push([j,(sum+140*hot)/n]);
  }
  const [j,score]=edge.sort((a,b)=>b[1]-a[1])[0];
  return score<115||Math.abs(j-at)>12?at:j;
}
async function exportSheet(file){
 const stem=path.basename(file,'.png'),src='art/edition/'+file;
 const main=stem.startsWith('covers'),start=(Number(stem.slice(-2))-1)*9;
 const {data,info}=await sharp(src).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const w=info.width,h=info.height;
 const boxes=[],contact=[];
 for(let i=0;i<9;i++){
   const x=i%3,y=Math.floor(i/3),n=start+i;
   const name=main?'p'+n:'s'+n;
   let l=cut(data,w,h,true,x,y),r=cut(data,w,h,true,x+1,y),t=cut(data,w,h,false,y,x),b=cut(data,w,h,false,y+1,x);
   // Measured by eye on the proof where the ink edge is stronger than the seam.
   if((stem==="scenes08"||stem==="scenes17")&&y===1)b=818;
   if((stem==="scenes08"||stem==="scenes17")&&y===2)t=818;
   if(stem==="scenes15"&&y===1)b=808;
   if(stem==="scenes15"&&y===2)t=808;
   if(name==="s123")r=418;
   if(name==="s124")l=418;
   const area={left:l+4,top:t+4,width:r-l-8,height:b-t-8};
   const target=out+'/'+name+'.webp';
   const img=sharp(src).extract(area);
   if(main) await img.clone().webp({quality:88,effort:5}).toFile(target);
   else await img.clone().resize({width:310,height:310,fit:'fill',withoutEnlargement:true}).webp({quality:86,effort:5}).toFile(target);
   const p=plates[main?n:Math.floor(n/2)];
   boxes.push([name,l,t,r,b,p.title,main?p.cover:p.spots[n%2]]);
   const thumb=await sharp(target).resize(192,192,{fit:'cover'}).png().toBuffer();
   contact.push({input:thumb,left:4+x*196,top:4+y*196});
 }
 await sharp({create:{width:592,height:592,channels:3,background:'#eee'}}).composite(contact).png().toFile(audit+'/'+stem+'.png');
 fs.writeFileSync(audit+'/'+stem+'.json',JSON.stringify(boxes,null,1)+'\n');
 const errors=boxes.filter(([name,l,t,r,b])=>Math.abs((r-l)/(b-t)-1)>.055);
 console.log(stem,info.width,info.height,'outliers:',errors.map(x=>x.slice(0,5)));
}
async function run(){
 for(const file of names){
   const sheet='art/edition/'+file,proof=audit+'/'+file;
   if(!process.argv.includes('--all')&&fs.existsSync(proof)&&fs.statSync(proof).mtimeMs>fs.statSync(sheet).mtimeMs)continue;
   await exportSheet(file);
 }
 // The second proof replaces weak metaphors and two inconsistencies in the original run.
 const revisions=['s13','s49','p60','p75','p10','p65'];
 const source='art/edition/revisions01.png';
 const xs=[0,418,836,1254],ys=[0,396,820];
 for(const [index,key] of revisions.entries()){
   const target=out+'/'+key+'.webp';
   if(!process.argv.includes('--all')&&fs.existsSync(target)&&fs.statSync(target).mtimeMs>fs.statSync(source).mtimeMs&&fs.statSync(target).mtimeMs>fs.statSync(audit+'/'+(key[0]==='p'?'covers':'scenes')+String(1+Math.floor(Number(key.slice(1))/9)).padStart(2,'0')+'.png').mtimeMs)continue;
   const x=index%3,y=Math.floor(index/3),d=key[0]==='p'?410:310;
   await sharp(source).extract({left:xs[x]+4,top:ys[y]+4,width:xs[x+1]-xs[x]-8,height:ys[y+1]-ys[y]-8}).resize(d,d,{fit:'fill'}).webp({quality:90,effort:5}).toFile(target);
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
