// These are complete drawings. A cell always spans the whole camera view.
// No backgrounds are painted over, no masks or tweened stills are used.
const {sharp}=require('./stage.cjs');
const directory='art/edition/film/';
const indexOfScene=id=>id.startsWith('s')?Number(id.slice(1)):Number(id)+156;
// A poster needs to carry the joke even on a motionless page. Print from the
// strongest pose, and time the action around it. Indices are zero based.
const poses={
 social:0,p4:7,p6:7,p10:6,p12:0,p14:7,p17:6,p20:9,p21:12,p23:15,p25:13,p27:6,
 p28:1,p29:2,p32:14,p33:15,p34:7,p38:3,p41:3,p42:9,p43:0,p44:1,p45:0,p46:2,
 p48:3,p51:0,p52:9,p53:5,p56:5,p58:14,p59:15,p61:15,p63:1,p66:0,p72:0,
 p73:7,p74:0,p76:7,p77:0,p78:14,p79:15,p80:15
};
// A sequence with a definite ending plays back and forth, while a cresting
// wave, a flight cycle or a breach follows the drawings in just one direction.
const cycles=new Set(['p4','p6','p10','p12','p80','p29','p34','p38','p43','p44','p51','p52','p53','p58','p74','p76']);
const vignette=[
 3,0,0,5, 4,2,5,1, 3,5,5,5, 1,3,1,4, 5,3,4,2, 1,5,0,2, 4,1,5,1, 3,5,2,1,
 0,0,2,5, 5,5,4,5, 1,0,2,2, 0,3,0,3, 5,2,1,2, 0,4,4,1, 2,4,0,3, 5,1,2,2,
 4,5,5,2, 0,3,0,4, 0,3,1,0, 1,1,3,4, 0,0,3,0, 5,3,3,5, 1,2,1,2, 4,0,0,2,
 1,2,3,3, 1,5,4,5, 1,1,4,1, 2,3,5,3, 0,2,2,3, 3,5,0,5, 3,2,0,1, 3,3,4,0,
 5,5,5,3, 5,3,2,5, 2,4,4,4, 4,5,2,0, 2,3,0,4, 0,3,3,5, 2,4,2,2, 0,0,0,3,
 2,2,4,4, 3,1,5,5, 2,5,3,4, 1,5
];
// The original twelve case studies use slots 162–173 of the older
// sheets. Keep that numbering intact and start a separate set at s162.
const extraPoses=[1,1,3,4, 3,2,4,4, 0,1,1,2, 1,3,2,3, 2,2];
function layout(id){
 if(id.startsWith('s')&&indexOfScene(id)>=162){
   const index=indexOfScene(id)-162;
   if(extraPoses[index]===undefined)throw Error('No selected pose for '+id);
   return {name:'extra'+Math.floor(index/4),start:extraPoses[index],scene:true,wide:false,index};
 }
 const wide=id==='wide1',scene=/^s/.test(id)||Number(id)>=6;
 const index=scene?indexOfScene(id):null;
 const name=scene?'set'+Math.floor(index/4):wide||id==='2'?'social':id;
 const start=scene?vignette[index]:poses[name];
 if(start===undefined)throw Error('No selected pose for '+id);
 return {name,start,scene,wide,index};
}
async function film(id){
 const {name,start,scene,wide,index}=layout(id);
 const image=sharp(directory+name+'.webp');
 const {width,height}=await image.metadata();
 const cols=scene?6:4, count=scene?cols:16;
 const w=wide?448:scene?230:300,h=wide?w/2:w;
 const pad=scene?4:6;
 const drawings=[];
 for(let n=0;n<count;n++){
   const x=n%cols,y=scene?index%4:Math.floor(n/cols);
   const left=Math.round(x*width/cols)+pad,top=Math.round(y*height/4)+pad;
   const sw=Math.round((x+1)*width/cols)-pad-left;
   const sh=Math.round((y+1)*height/4)-pad-top;
   const rect=wide?{left,top:top+Math.round(.15*sh),width:sw,height:Math.round(sh/2)}:{left,top,width:sw,height:sh};
   drawings.push(await image.clone().extract(rect).resize(w,h,{fit:'fill'}).ensureAlpha().raw().toBuffer());
 }
 const frames=[];
 const push=(n,reps=1)=>{for(let i=0;i<reps;i++)frames.push(drawings[n])};
 const indices=drawings.map((_,i)=>i);
 // The last tulip pose drops the rose of the watering can. Stop at full bloom.
 if(name==='p78')indices.pop();
 // Keep the horse turning smoothly through the front view. In the repair
 // scene the wrench enters on the right and the first cel has a stray jaw.
 if(name==='p77')indices.splice(11);
 if(id==='8')indices.shift();
 // Start the yarn inside the picture. Finish the fern, forest and
 // tickets before the last drawing changes the scale or composition.
 if(id==='s35')indices.shift();
 if(['s19','s107','s134'].includes(id))indices.pop();
 // Reuse partial peeks from the reveal as the fleece falls back down.
 // Otherwise the entire wolf vanishes between two consecutive drawings.
 if(name==='p10')indices.splice(13,1,4,13,3,2);
 // Include the journey back to the setup. Rotating this continuous
 // timeline to the poster pose preserves the artwork at both handoffs.
 if(!cycles.has(name))indices.push(...indices.slice(1,-1).reverse());
 const pos=indices.indexOf(start);
 if(pos<0)throw Error('Resting pose missing from timeline for '+id);
 // Hold an extreme drawing briefly so the eye can follow a change of direction.
 const sequence=indices.slice(pos).concat(indices.slice(0,pos));
 for(const n of sequence){
   const end=n===0||n===count-1;
   push(n,scene?(end?3:2):!cycles.has(name)&&end?2:1);
 }
 push(start);
 const rate=Math.round((frames.length-1)/2.35);
 return {frames,w,h,rate,delay:Math.round(268-(frames.length-1)*100/rate)};
}
module.exports=film;
module.exports.layout=layout;
