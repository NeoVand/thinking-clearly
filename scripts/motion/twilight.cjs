// Night map. Three films use illustrated cels, three use a 454-point stage.
// Only finished frames and their first impressions are sent to the reader.
const {sharp,createCanvas,loadImage}=require('./stage.cjs');
const {impression}=require('./impressions.cjs');
const {PI,sin,cos,abs,min,max}=Math;
const tau=2*PI,S=454,W=380;
const names=['evidence','influence','attention','value','time','chance'];
const reels=names.map((_,i)=>'night'+i);
const clamp=t=>max(0,min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const source='art/edition/twilight/';
const load=name=>loadImage(source+name+'.webp');
function oval(c,x,y,a,b,fill){
 c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
 if(fill){c.fillStyle=fill;c.fill()}
}
// Slight variations in the engraved background make the five still geese
// shimmer. Hold their ink in register while the red goose turns and calls.
// Distances on the 300-point sheet leave room for the fully open bill.
function steadyFlock({frames,w,h}){
 const first=frames[0],drawings=[...new Set(frames)].slice(1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x*300/w,v=y*300/h;
   const edge=min(u-64,220-u,v-90,251-v);
   const change=smooth(edge/6)*smooth((250-v)/39);
   if(change===1)continue;
   const i=4*(y*w+x);
   for(const cel of drawings)for(let k=i;k<i+3;k++){
     cel[k]=Math.round(first[k]+change*(cel[k]-first[k]));
   }
 }
}
function attention(c,t,plate){
 // A small oscillation at the basket drives a much longer arc at the flukes.
 // Both silhouettes are isolated against pure black, joined by the chain pin.
 const a=tau*t,phase=a-.48*sin(a);
 c.save();
 c.translate(226+13*sin(phase),264+7*cos(phase));c.rotate(.052*sin(phase));
 c.drawImage(plate,0,0,908,530,-226,-264,454,265);
 c.rotate(-.45*sin(phase)+.035*sin(phase*2));
 c.drawImage(plate,0,530,908,378,-226,1,454,189);
 oval(c,0,.6,2.5,2.9,'#b77628');
 c.restore();
}
// Road centreline, in perspective. Project the tiny car onto the tangent
// rather than flipping its silhouette at a hairpin.
const road=[
 [60,404],[87,373,135,357,239,339],[372,314,354,284,244,270],
 [126,255,166,230,254,218],[358,201,308,186,232,177],
 [175,170,220,157,264,147],[307,137,290,129,258,123],
 [218,112,307,104,271,99],[251,96,273,93,268,90]
];
function point(distance){
 const i=min(road.length-2,Math.floor(distance)),u=distance-i,v=1-u;
 const start=road[i].slice(-2),end=road[i+1];
 return start.map((s,k)=>s*v**3+end[k]*3*u*v*v+end[k+2]*3*u*u*v+end[k+4]*u**3);
}
function car(c,u){
 const [x,y]=point(u),[x2,y2]=point(u+.002);
 const facing=Math.atan2(y2-y,x2-x),size=.24+1.15*(y-92)/312;
 const dir=cos(facing);
 c.save();c.translate(x,y);c.scale(size,size);
 c.rotate(.48*dir*sin(facing));
 oval(c,0,4,24,4,'#6f260b');
 c.scale(.56+.44*abs(dir),1);
 c.strokeStyle='#281b14';c.fillStyle='#bf160a';c.lineWidth=2.5;c.lineJoin='round';
 c.beginPath();c.moveTo(-24,0);c.lineTo(-24,-12);c.lineTo(-14,-16);
 c.lineTo(-8,-27);c.quadraticCurveTo(6,-29,13,-23);c.lineTo(17,-15);
 c.lineTo(25,-11);c.lineTo(25,0);c.closePath();c.fill();c.stroke();
 c.fillStyle='#023444';c.beginPath();c.moveTo(-12,-15);c.lineTo(-6,-25);
 c.lineTo(9,-23);c.lineTo(13,-15);c.fill();c.stroke();
 c.strokeStyle='#ff8560';c.lineWidth=2;c.beginPath();c.moveTo(-18,-12);c.lineTo(20,-12);c.stroke();
 for(const dx of [-15,15]){
   oval(c,dx,-1,6.6,6.6,'#130f13');oval(c,dx,-1,3.2,3.2,'#e4a640');
 }
 oval(c,21*dir,-8,3.3,3,'#fffbe2');c.restore();
}
function time(c,t,plate){
 c.drawImage(plate,0,0,S,S);
 const u=t-.36*sin(t*tau)/tau;
 for(const v of [u+.073,u-.927]){
   if(v<0||v>1)continue;
   c.save();c.globalAlpha=smooth(v*14)*smooth((1-v)*16);
   car(c,6.6*(.61*v+.39*v*v));c.restore();
 }
}
// A rotating solid, textured with its two engraved views. The opposite faces
// are paired 3/4 and 1/6. The 5 stays on top throughout the toss.
function chance(plate,reverse){
 function texture(image){
   const c=createCanvas(S,S).getContext('2d');
   c.drawImage(image,0,0,S,S);
   return c.getImageData(0,0,S,S).data;
 }
 const front=texture(plate),back=texture(reverse);
 const top=[[225,51],[375,129],[214,205],[66,129]];
 const left=[top[3],top[2],[214,404],[67,313]];
 const right=[top[2],top[1],[375,314],[214,404]];
 const faces=[
   [front,top,0,1,2,3],[front,left,3,2,6,7],[front,right,2,1,5,6],
   [back,left,1,0,4,5],[back,right,0,3,7,4]
 ];
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
 return (c,t)=>{
   const a=tau*t,spin=a-sin(a)*.89,yaw=.758+spin;
   const pitch=.405+.17*sin(spin*2),bank=-.14*sin(spin);
   const scale=107-10*sin(t*PI)**2;
   const points=[];
   for(const y of [-1,1])for(const [x,z] of corners){
     const xx=x*cos(yaw)-z*sin(yaw),depth=z*cos(yaw)+x*sin(yaw);
     const yy=depth*sin(pitch)+y*cos(pitch),w=1/(1-(depth*cos(pitch)-y*sin(pitch))*.028);
     points.push([222+scale*w*(xx*cos(bank)-yy*sin(bank)),
                  229-32*sin(t*PI)**2+scale*w*(yy*cos(bank)+xx*sin(bank)),w]);
   }
   const frame=c.createImageData(S,S),rgba=frame.data;
   for(let p=3;p<rgba.length;p+=4)rgba[p]=255;
   for(const [src,uv,...indices] of faces){
     const q=indices.map(i=>points[i]);
     for(const [ia,ib,ic] of [[0,1,2],[0,2,3]]){
       const A=q[ia],B=q[ib],C=q[ic],dx=B[0]-A[0],dy=B[1]-A[1],ex=C[0]-A[0],ey=C[1]-A[1];
       const det=dx*ey-dy*ex;
       if(det<=.01)continue;
       const minX=max(0,Math.floor(min(A[0],B[0],C[0]))),maxX=min(S-1,Math.ceil(max(A[0],B[0],C[0])));
       const minY=max(0,Math.floor(min(A[1],B[1],C[1]))),maxY=min(S-1,Math.ceil(max(A[1],B[1],C[1])));
       for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
         let b=((x-A[0])*ey-(y-A[1])*ex)/det;
         let d=((y-A[1])*dx-(x-A[0])*dy)/det;
         let a=1-b-d;
         if(min(a,b,d)<-.002)continue;
         a*=A[2];b*=B[2];d*=C[2];
         const u=(uv[ia][0]*a+uv[ib][0]*b+uv[ic][0]*d)/(a+b+d);
         const v=(uv[ia][1]*a+uv[ib][1]*b+uv[ic][1]*d)/(a+b+d);
         const x0=u|0,y0=v|0,f=u-x0,g=v-y0;
         const j=(y*S+x)*4,k=(y0*S+x0)*4;
         for(let ch=0;ch<3;ch++){
           const l=k+ch,r=l+S*4;
           rgba[j+ch]=(1-g)*((1-f)*src[l]+f*src[l+4])+g*((1-f)*src[r]+f*src[r+4]);
         }
       }
     }
   }
   c.putImageData(frame,0,0);
 };
}
async function animate(id){
 const index=reels.indexOf(id),name=names[index];
 // Frame-for-frame night engravings use the same opening pose, timing,
 // turnarounds and final hold as the corresponding daylight drawings.
 if(index===0||index===1||index===3){
   const film=await impression('map'+index,source+name+'-frames.webp');
   if(index===1)steadyFlock(film);
   return film;
 }
 const plate=await load(name);
 const draw=index===5?chance(plate,await load('reverse')):index===2?attention:time;
 const canvas=createCanvas(S,S),c=canvas.getContext('2d');
 const frames=[],length=57;
 for(let n=0;n<length;n++){
   if(n===length-1){frames.push(frames[0]);break}
   c.fillStyle='#000';c.fillRect(0,0,S,S);
   draw(c,n/(length-1),plate);
   const data=Buffer.from(c.getImageData(0,0,S,S).data.buffer);
   frames.push(await sharp(data,{raw:{width:S,height:S,channels:4}}).resize(W).raw().toBuffer());
 }
 return {frames,w:W,h:W,rate:24,delay:19};
}
module.exports={reels,animate};
