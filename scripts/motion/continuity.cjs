// Review aid, not a pass/fail rule. Run from any directory:
//   node scripts/motion/continuity.cjs [--proof] [p23 s16 wide1 ...]
// Frame indices are zero based, including identical holds. "First" skips
// the holds. An excursion is a review candidate, not necessarily a defect.
const fs=require('node:fs'),path=require('node:path');
const {sharp,createCanvas}=require('./stage.cjs');
const root=path.resolve(__dirname,'../..');
const art=path.join(root,'edition/art'),motion=path.join(art,'motion');
const out=path.join(root,'reports/continuity');
const argv=process.argv.slice(2),ids=argv.filter(a=>!a.startsWith('--'));
const names=(ids.length?ids:fs.readdirSync(motion).filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5)))
 .sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
const plates=require('../../editorial/plates.json');
const stories=fs.readFileSync(path.join(root,'edition/stories.js'),'utf8');
const details=JSON.parse(stories.slice(stories.indexOf('{'),stories.lastIndexOf('}')+1));
const leads=['Confirmation bias','Sunk cost fallacy','Social proof','Anchoring','Planning fallacy','Gambler’s fallacy'];
const mapOrder=[0,2,3,1,4,5];
// Read the nominal timer values when available. Browser scheduling and
// skipping due to hover are monitored separately by the UI tests.
const player=fs.readFileSync(path.join(root,'edition/motion.js'),'utf8');
const settle=Number(player.match(/setTimeout\(retire,\s*16\s*\*\s*160\s*\+\s*(\d+)/)?.[1]||0);
const fade=Number(player.match(/const fade\s*=\s*(\d+)/)?.[1]||0);
function title(id){
 const n=Number(id.match(/\d+/)[0]);
 if(id.startsWith('night'))return leads[mapOrder[n]]+' (night map)';
 if(id.startsWith('wide')||id.startsWith('map'))return leads[mapOrder[n]]+(id.startsWith('wide')?' (wide)':' (map)');
 if(id.startsWith('p'))return plates[n].title;
 if(id.startsWith('s')){
  const entry=plates[Math.floor(n/2)].title;
  return entry+' / '+details[entry].cases[n%2][0];
 }
 return n<6?leads[n]:leads[Math.floor((n-6)/2)]+' / example '+(1+n%2);
}
const median=arr=>{
 const sorted=arr.slice().sort((a,b)=>a-b),n=arr.length;
 return n?(sorted[n>>1]+sorted[(n-1)>>1])/2:0;
};
const round=x=>Math.round(x*100)/100;
const stillPath=id=>path.join(art,(/^(?:[0-5]|p\d+)$/.test(id)?'portrait-stills/':/^s\d/.test(id)?'prints/':'press-')+id+'.webp');
const filmPath=id=>path.join(motion,id+'.webp');
// Resize decoded pages independently. Resampling the tall libvips strip
// directly can mix colors across the boundaries between adjacent frames.
async function bitmap(image,w,h){
 const {data,info}=await image.removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
 const sw=info.width,sh=info.pageHeight||info.height,pages=info.height/sh;
 const output=Buffer.allocUnsafe(pages*w*h*3);
 let offset=0;
 for(let page=0;page<pages;page++)for(let row=0;row<h;row++){
  const top=page*sh+Math.round(row*sh/h),bottom=page*sh+Math.round((row+1)*sh/h);
  for(let col=0;col<w;col++){
   const left=Math.round(col*sw/w),right=Math.round((col+1)*sw/w);
   let r=0,g=0,b=0;
   for(let y=top;y<bottom;y++){
    let j=(y*sw+left)*3;
    for(let x=left;x<right;x++){r+=data[j++];g+=data[j++];b+=data[j++]}
   }
   const count=(bottom-top)*(right-left);
   output[offset++]=Math.round(r/count);
   output[offset++]=Math.round(g/count);
   output[offset++]=Math.round(b/count);
  }
 }
 return output;
}
// Measure color change after antialiased minification at two scales. The
// 8-row version de-emphasizes hatching that shifts within a moving shape.
// Aggregate the RGB blocks within a single frame to avoid temporal bleed.
function sample(data,w){
 const small=new Float32Array(data.length/16);
 for(let i=0;i<data.length;i+=3){
  const p=i/3,x=p%w,y=(p-x)/w,j=((y>>2)*w/4+(x>>2))*3;
  for(let k=0;k<3;k++)small[j+k]+=data[i+k]/16;
 }
 return {fine:data,coarse:small};
}
function mae(a,b){
 let sum=0;
 for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i]);
 return sum/a.length;
}
function distance(a,b){
 const fine=mae(a.fine,b.fine),coarse=mae(a.coarse,b.coarse);
 return .48*fine+.52*coarse;
}
function rankStep(edges,step){
 if(!step)return null;
 // Exclude both directions of a large step in a ping-pong sequence
 // when estimating the size of a usual move in that film.
 const peers=edges.filter(e=>e!==step && Math.abs(e.delta-step.delta)>.01);
 const base=median((peers.length>=3?peers:edges).map(e=>e.delta));
 const n=edges.indexOf(step);
 const neighbors=edges.slice(Math.max(0,n-2),n+3).filter(e=>e!==step);
 const nearby=median(neighbors.map(e=>e.delta));
 const ratio=step.delta/Math.max(1,base);
 // A sustained fast pan can be far above the film median without an
 // actual cut. Favor changes unusual both globally and locally.
 return {...step,ratio:round(ratio),excess:round(step.delta-Math.max(base,nearby))};
}
const maxBy=(arr,value)=>arr.reduce((best,item)=>!best||value(item)>value(best)?item:best,null);
async function inspect(id){
 if(!/^(wide|map|night|s|p)?\d+$/.test(id))throw Error('Unrecognized film ID '+id);
 const gif=sharp(filmPath(id),{animated:true}),meta=await gif.metadata();
 const h=32,w=4*Math.round(8*meta.width/meta.pageHeight),stride=w*h*3;
 const [film,rest,compact]=await Promise.all([
  bitmap(gif,w,h),bitmap(sharp(stillPath(id)),w,h),
  id.startsWith('wide')?bitmap(sharp(stillPath(id.replace('wide','small'))),w,h):null
 ]);
 if(film.length!==stride*meta.pages)throw Error('Inconsistent frame size for '+id);
 const frames=meta.delay.map((_,i)=>sample(film.subarray(i*stride,(i+1)*stride),w));
 const prints=[sample(rest,w)];
 if(compact)prints.push(sample(compact,w));
 const start=frames[0],last=frames.at(-1);
 const ms=meta.delay.reduce((sum,n)=>sum+n,0);
 const stop=ms+settle;
 let elapsed=0;
 const times=[];
 const edges=[];
 frames.forEach((frame,i)=>{
  times.push(elapsed);
  if(i){
   const delta=distance(frames[i-1],frame);
   if(delta>.02)edges.push({from:i-1,to:i,ms:elapsed,delta:round(delta)});
  }
  elapsed+=meta.delay[i];
 });
 const frameAt=time=>times.findLastIndex(ms0=>ms0<=time%ms);
 const stopFrame=frameAt(stop),fadeFrame=frameAt(stop+fade);
 const restGap=frame=>round(Math.max(...prints.map(print=>distance(print,frame))));
 const first=rankStep(edges,edges[0]),lastMove=rankStep(edges,edges.at(-1));
 const interior=maxBy(edges.slice(1,-1).map(e=>rankStep(edges,e)),e=>e.excess);
 const peak=rankStep(edges,maxBy(edges,e=>e.delta));
 return {
  id,title:title(id),aspect:meta.width/meta.pageHeight,frames:frames.length,ms,stop,stopFrame,fade,fadeFrame,
  firstFromRest:first?restGap(frames[first.to]):restGap(start),
  fadeIn:restGap(frames[frameAt(fade)]),fadeOut:restGap(frames[fadeFrame]),
  entry:restGap(start),exit:restGap(frames[stopFrame]),loop:round(distance(start,last)),end:restGap(last),
  first,lastMove,interior,peak,typical:round(median(edges.map(e=>e.delta))),edges
 };
}
function top(rows,select,n=15){
 return rows.slice().sort((a,b)=>select(b)-select(a)).slice(0,n);
}
async function proof(rows,key,labelName){
 const w=140,h=140,label=96,cols=4;
 const board=createCanvas(label+w*cols,h*rows.length),ctx=board.getContext('2d');
 ctx.fillStyle='#fff9ec';ctx.fillRect(0,0,board.width,board.height);ctx.fillStyle='#141414';ctx.font='bold 14px sans-serif';
 for(let i=0;i<rows.length;i++){
  const row=rows[i],transition=row[key];
  const indices=key==='first'?[null,0,transition.to,row.edges[1]?.to??transition.to]:
    [row.edges.filter(e=>e.to<transition.to).at(-1)?.from??0,transition.from,transition.to,
     row.edges.find(e=>e.to>transition.to)?.to??row.frames-1];
  const y=h*i,hh=Math.min(h,Math.round(w/row.aspect));
  const [still,film]=await Promise.all([bitmap(sharp(stillPath(row.id)),w,hh),bitmap(sharp(filmPath(row.id),{animated:true}),w,hh)]);
  ctx.fillText(row.id,6,y+43);ctx.fillText(transition.from+' → '+transition.to,6,y+65);
  ctx.fillText(transition.delta+' Δ',6,y+87);
  indices.forEach((n,j)=>{
   const data=n===null?still:film.subarray(n*w*hh*3,(n+1)*w*hh*3),tile=ctx.createImageData(w,hh);
   for(let k=0;k<w*hh;k++){
    tile.data[4*k]=data[3*k];tile.data[4*k+1]=data[3*k+1];tile.data[4*k+2]=data[3*k+2];tile.data[4*k+3]=255;
   }
   ctx.putImageData(tile,label+j*w,y+(h-hh)/2);
  });
 }
 const file=(ids.length?'selection-':'')+labelName+'-'+key+'.png';
 fs.writeFileSync(path.join(out,file),board.toBuffer('image/png'));
}
async function main(){
 fs.mkdirSync(out,{recursive:true});
 const rows=[];
 for(const id of names)rows.push(await inspect(id));
 const report={
  note:'Frame numbers are zero based. Distances are mean RGB differences in 0–255 units at 32 and 8 pixels tall. Inspect high values visually. Repeated holds are skipped.',
  rows
 };
 const file=path.join(out,ids.length?'selection.json':'all.json');
 fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
 console.log(rows.length,'films. Largest still → film, film → still and loop differences:');
 for(const k of ['entry','fadeOut','exit','loop'])console.log(k,top(rows,r=>r[k],5).map(r=>r.id+' '+r[k]).join(', '));
 for(const group of ['posters','examples'])for(const key of ['first','interior','lastMove']){
  const flagged=top(rows.filter(r=>{
   const example=r.id.startsWith('s')||Number(r.id)>=6;
   return example===(group==='examples')&&r[key];
  }),r=>r[key].excess,8);
  if(!flagged.length)continue;
  console.log('\n'+group+' '+key+' — largest steps above typical motion');
  for(const row of flagged){
   const edge=row[key];
   console.log(row.id,edge.from+'→'+edge.to,edge.delta,'vs',row.typical,row.title);
  }
  if(argv.includes('--proof'))await proof(flagged,key,group);
 }
 console.log(file);
}
main().catch(error=>{console.error(error);process.exitCode=1});
