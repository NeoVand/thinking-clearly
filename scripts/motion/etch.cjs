// Each plate is constructed afresh at twice output resolution. The grain is
// registered to the press bed, so a static patch of paper never flickers.
const {createCanvas,sharp}=require('./stage.cjs');
const {atelier}=require('./ink.cjs');
const {engraved}=require('./plates.cjs');
function texture(size){
 const grain=new Int16Array(size*size);
 let seed=629521;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<grain.length;i++){
   const pulp=(random()+random()+random()-1.5)*23;
   grain[i]=Math.round(pulp+(i>size ? .18*grain[i-size] : 0)+(random()<.011?random()*112-40:0));
 }
 return grain;
}
async function etch(id,w=368){
 const size=w*2, canvas=createCanvas(size,size);
 const c=canvas.getContext('2d'),g=atelier(c);
 c.lineJoin='round';c.lineCap='round';c.scale(size/100,size/100);
 const grain=texture(w);
 async function draw(t){
  c.save();c.fillStyle='#fff4da';c.fillRect(0,0,100,100);
  engraved[id](c,g,t);
  c.restore();
  const hi=c.getImageData(0,0,size,size);
  const pixels=await sharp(Buffer.from(hi.data.buffer),{raw:{width:size,height:size,channels:4}}).resize(w,w).raw().toBuffer();
  const paint=new Uint8ClampedArray(pixels.buffer,pixels.byteOffset,pixels.length);
  for(let i=0;i<grain.length;i++){
    const k=i*4, density=paint[k+1]/255, delta=grain[i]*(.62+.55*density);
    paint[k]+=delta;
    paint[k+1]+=delta;
    paint[k+2]+=delta*.95;
  }
  return pixels;
 }
 const frames=[];
 for(let i=0;i<48;i++)frames.push(await draw(i/48));
 frames.push(frames[0]);
 return {w,h:w,rate:20,frames};
}
module.exports=etch;
