// Independently illustrated frames. Daylight map prints multiply white into
// the paper. Night prints screen black into the sky.
const {sharp}=require('./stage.cjs');
const ids=[15,19,18,21,24,26,25,28,27,47,52,54,55,1,16,8,7,62,67,64,68,69,70,75,77,80,31,30,29,34,38,36,40,81,82,83,84,85,86,87,88,89].map(i=>'p'+i);
const maps=Array.from({length:6},(_,i)=>'map'+i);
const revised=new Set([...ids,...maps,'s134','s141','s160','s161','s162']);
const source='art/edition/impressions/';
// The opening pose, extremes and holds are selected on the contact sheet.
// A return follows adjacent drawings unless the artist finished a full cycle.
const direction={
  p1:{start:11},p7:{to:14,start:2},p8:{start:11},
  p15:{to:12},p16:{start:7},p18:{to:8,start:1},p19:{start:2,to:11},
  p21:{start:14},p24:{to:12},p25:{from:1,to:14,start:4},p26:{to:14},
  p27:{start:6},p28:{start:5},p29:{start:5},p30:{start:1},
  p31:{to:10},p34:{start:3,to:11},p36:{skip:[5,6,7],start:3,loop:true},p38:{to:13,start:6},p40:{to:6,start:5},
  p47:{start:12},p52:{start:3},p54:{start:1},p55:{start:12},p62:{start:5},
  p64:{},p67:{skip:[4,5]},p68:{start:3},p69:{start:6},
  p70:{start:13},p75:{start:6},p77:{start:4},p80:{start:8},
  p81:{start:3},p82:{start:2},p83:{start:0,to:12},
  p84:{start:5,to:13},p85:{start:12},p86:{start:2},
  p87:{start:3},p88:{start:0,to:14},p89:{start:2},
  // The printer feeds forwards only. Hold the filled pond and the
  // corrected photograph long enough to absorb the final distinction.
  s134:{loop:true,start:6},
  s141:{loop:true,path:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,15,15,15,15]},
  s160:{loop:true,path:[0,1,2,3,4,5,6,7,8,9,10,11,11,11,12,13,14,15,15,15,15]},
  s161:{loop:true,path:[0,1,2,3,4,5,6,7,8,9,10,11,11,12,13,14,15,15,15]},
  s162:{loop:true,path:[0,1,2,3,4,4,5,6,7,7,8,9,10,11,11,12,13,14,15,15]},
  map1:{to:11},map3:{start:3}
};
function order({from=0,to=15,loop=false,start=from,skip=[],path}={}){
  const steps=path||Array.from({length:to-from+1},(_,i)=>i+from).filter(n=>!skip.includes(n));
  const sequence=loop?steps:steps.concat(steps.slice(1,-1).reverse());
  const i=sequence.indexOf(start);
  if(i<0)throw Error('The selected cover is missing');
  return [...sequence.slice(i),...sequence.slice(0,i),start];
}
async function impression(id,sheet=source+id+'.webp'){
 const map=maps.includes(id),image=sharp(sheet);
 const {width,height}=await image.metadata();
 if(Math.abs(width/height-1)>.02)throw Error('Check frame grid on '+id);
 const strip=order(direction[id]);
 const drawings=[],w=300,h=w;
 for(const n of new Set(strip)){
   const x=n%4,y=Math.floor(n/4),pad=map?3:5;
   const left=Math.round(x*width/4)+pad,top=Math.round(y*height/4)+pad;
   const area={left,top,width:Math.round((x+1)*width/4)-pad-left,height:Math.round((y+1)*height/4)-pad-top};
   drawings[n]=await image.clone().extract(area).resize(w,h,{fit:'fill'}).ensureAlpha().raw().toBuffer();
 }
 // The resting WebP is rendered from the very same drawing as the GIF.
 // Hold that first pose during the player's fade in, then ease off the mark.
 const frames=strip.map(n=>drawings[n]);
 frames.unshift(frames[0]);
 // The published Evidence and Value films run at 13 fps with a 300 ms
 // closing hold. Keep both editions on that same 2.68 s clock.
 if(id==='map0'||id==='map3')return {frames,w,h,rate:13,delay:30};
 return {frames,w,h,rate:(frames.length-1)/2.30,delay:38};
}
module.exports={revised,ids,maps,impression};
