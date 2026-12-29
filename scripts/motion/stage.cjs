// Paper theatre. Coordinates are fractions of the height, including on the wide covers.
// Stage scenery is rebuilt only once. Each joint draws from the unmodified impression.
const path=require('node:path');
const pkg=name=>require(require.resolve(name,{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const sharp=pkg('sharp');
const {Path2D,createCanvas,loadImage}=pkg('@napi-rs/canvas');
const {atelier}=require('./ink.cjs');

function contour(a){
 if(a instanceof Path2D)return a;
 if(typeof a==='string')return new Path2D(a);
 const p=new Path2D();
 if(!a)p.rect(0,0,200,100);
 else if(Array.isArray(a[0])){
   p.moveTo(...a[0]);
   for(const b of a.slice(1)){
     if(b.length===6)p.bezierCurveTo(...b);
     else if(b.length===4)p.quadraticCurveTo(...b);
     else p.lineTo(...b);
   }
   p.closePath();
 }else if(a.length===3)p.arc(...a,0,2*Math.PI);
 else p.rect(...a);
 return p;
}
function theatre(c,image,w,h){
 const unit=h/100, span=w/unit;
 const surface=createCanvas(w,h),ctx=surface.getContext('2d');
 ctx.drawImage(image,0,0,w,h);
 const raw=ctx.getImageData(0,0,w,h).data,cache=new Map();
 function sample([x,y]){
   const bands=[[],[],[]];
   const px=Math.round(x*unit),py=Math.round(y*unit);
   for(let j=Math.max(0,py-2);j<=Math.min(h-1,py+2);j++)
     for(let i=Math.max(0,px-2);i<=Math.min(w-1,px+2);i++)
       bands.forEach((ch,k)=>ch.push(raw[4*(j*w+i)+k]));
   return bands.map(ch=>ch.sort((a,b)=>a-b)[ch.length>>1]||0);
 }
 function buffer(id,run){
   if(cache.has(id))return cache.get(id);
   const plate=createCanvas(w,h),p=plate.getContext('2d');
   run(p);
   if(cache.size<48)cache.set(id,plate);
   return plate;
 }
 // Expand the surrounding print inward along the nearest contour normal. Vary
 // the sampled distance to keep hatching and grain from becoming stripes.
 function scenery(shape){
   return buffer('bg'+JSON.stringify(shape),p=>{
     p.scale(unit,unit);p.fill(contour(shape));
     const pixels=p.getImageData(0,0,w,h),d=pixels.data;
     const count=w*h,front=new Int32Array(count),nearest=new Int32Array(count);
     let n=0;
     for(let i=0;i<count;i++){
       nearest[i]=d[4*i+3]>0?-1:i;
       if(nearest[i]===i)front[n++]=i;
     }
     for(let i=0;i<n;i++){
       const at=front[i];
       for(const k of [at-w,at+w,at%w?at-1:-1,(at+1)%w?at+1:-1]){
         if(nearest[k]!==-1)continue;
         nearest[k]=nearest[at];front[n++]=k;
       }
     }
     for(let i=0;i<count;i++){
       let q=nearest[i];
       if(q===i||q<0)continue;
       const grain=(i*16807%23)/23;
       const dx=(q%w)-(i%w),dy=Math.floor(q/w)-Math.floor(i/w);
       const dist=(.6+grain*2.7)*unit/Math.hypot(dx,dy);
       const other=q+Math.round(dx*dist)+w*Math.round(dy*dist);
       if(nearest[other]===other&&Math.abs(other%w-q%w)<4*unit)q=other;
       for(let k=0;k<3;k++)d[4*i+k]=raw[q*4+k];
       d[4*i+3]=255;
     }
     p.putImageData(pixels,0,0);
   });
 }
 function texture(color){
   return buffer('t'+color,p=>{
     const pixels=p.createImageData(w,h),d=pixels.data;
     let seed=9017;
     for(let i=0;i<d.length;i+=4){
       seed=(Math.imul(seed,1664525)+1013904223)>>>0;
       const noise=(seed>>>24)/12-10;
       for(let k=0;k<3;k++)d[i+k]=color[k]+noise;
       d[i+3]=255;
     }
     p.putImageData(pixels,0,0);
   });
 }
 function keyed(key,tolerance=66){
   const col=sample(key);
   return buffer('k'+col+':'+tolerance,p=>{
     const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
     for(let i=0;i<d.length;i+=4){
       const error=Math.max(Math.abs(d[i]-col[0]),Math.abs(d[i+1]-col[1]),Math.abs(d[i+2]-col[2]));
       d[i+3]=255*(error-tolerance*.54)/(tolerance*.62);
     }
     p.putImageData(pixels,0,0);
   });
 }
 function clip(shape,cb){
   c.save();c.clip(contour(shape));cb();c.restore();
 }
 function erase(shape,fill){
   if(fill==null)return;
   if(fill==='auto'||Array.isArray(fill)){
     const plate=fill==='auto'?scenery(shape):texture(sample(fill));
     clip(shape,()=>c.drawImage(plate,0,0,span,100));
   }else{
     c.save();c.fillStyle=fill;c.fill(contour(shape));c.restore();
   }
 }
 function pose({x=0,y=0,r=0,at:[a,b]=[50,50],s=1,sx=1,sy=1,alpha=1},cb){
   if(alpha<=0||s*sx*sy===0)return;
   c.save();c.globalAlpha*=Math.min(1,alpha);
   c.translate(a+x,b+y);c.rotate(r*Math.PI/180);c.scale(s*sx,s*sy);c.translate(-a,-b);
   cb();c.restore();
 }
 function draw(shape,opt={}){
   pose(opt,()=>clip(shape,()=>c.drawImage(opt.key?keyed(opt.key,opt.tolerance):image,0,0,span,100)));
 }
 function lift(shape,fill,opt){erase(shape,fill);draw(shape,opt)}
 return {...atelier(c),sample,pose,erase,draw,lift,clip,contour,span};
}
async function stage(id,height){
 const wide=id.startsWith('wide'),h=height||(wide?212:/^s/.test(id)||Number(id)>=6?192:/^p/.test(id)?300:340),w=wide?2*h:h;
 const src='edition/art/'+(/^[sp]/.test(id)?'prints/'+id:'press-'+id)+'.webp';
 const image=await loadImage(await sharp(src).resize(w,h,{fit:'cover'}).png().toBuffer());
 const surface=createCanvas(w,h),c=surface.getContext('2d'),g=theatre(c,image,w,h);
 const score=/^s/.test(id)?(Number(id.slice(1))<81?require('./scenes-a.cjs'):require('./scenes-b.cjs'))[id]:
   /^p/.test(id)?require('./covers.cjs')[id]:require('./leads.cjs').spots[id];
 if(!/^[ps]/.test(id)&&require('./leads.cjs').setup)await require('./leads.cjs').setup(g,id);
 function frame(t){
   c.drawImage(image,0,0,w,h);
   if(t>0&&t<1){
     c.save();c.scale(h/100,h/100);c.lineJoin='round';c.lineCap='round';
     if(typeof score==='function')score(c,g,t);
     else if(wide||Number(id)<5)require('./leads.cjs').lead(c,g,id,t);
     else throw Error('No choreography for '+id);
     c.restore();
   }
   return Buffer.from(c.getImageData(0,0,w,h).data.buffer);
 }
 return {w,h,frame};
}
module.exports={stage,theatre,contour,sharp,loadImage,createCanvas};
