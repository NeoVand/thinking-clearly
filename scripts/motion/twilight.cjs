// The six midnight impressions. Source drawings live on a 454-point square.
// Only finished frames and their first impressions are sent to the reader.
const {sharp,createCanvas,loadImage}=require('./stage.cjs');
const {PI,sin,cos,abs,min,max,sqrt}=Math;
const tau=2*PI,S=454,W=380;
const names=['evidence','influence','attention','value','time','chance'];
const reels=names.map((_,i)=>'night'+i);
const clamp=t=>max(0,min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const load=name=>loadImage('art/edition/twilight/'+name+'.webp');
function oval(c,x,y,a,b,fill){
 c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
 if(fill){c.fillStyle=fill;c.fill()}
}
// Two independently beating wings, a forked tail and a point beak.
function flight(c,x,y,s,phase,color){
 c.save();
 c.translate(x,y);c.scale(s,abs(s));
 const wing=(span,beat,side)=>{
   const h=side*span;
   c.fillStyle=color;c.beginPath();c.moveTo(-5,0);
   c.quadraticCurveTo(-3,h*.67,-11,h);
   c.bezierCurveTo(-2,h*.76,3,h*.47,5,1+beat);c.closePath();c.fill();
 };
 wing(12-8*cos(phase),2,-1);
 oval(c,0,0,10,3.5,color);oval(c,9,-2,3.5,3.2,color);
 c.beginPath();c.moveTo(-6,0);c.lineTo(-14,-4);c.lineTo(-13,1);c.lineTo(-15,4);c.closePath();
 c.moveTo(11,-3);c.lineTo(17,-1.5);c.lineTo(11,0);c.fill();
 wing(5+7*cos(phase),0,1);
 c.restore();
}
function evidence(c,t,plate){
 c.drawImage(plate,0,0,S,S);
 c.save();oval(c,325.6,164.6,55.6,55.2);c.clip();
 // The flock crosses the lens in one direction. The exception goes the
 // other way. Wrap each row outside the glass so the first pose repeats.
 const beats=tau*t,drift=t-.65*sin(beats)/tau;
 const flock=[[-31,-22,1],[8,-36,.91],[38,-16,.74],[-42,8,.87],[-18,32,.83],[19,34,.83],[0,4,1.38],[82,-21,.94],[76,21,.98]];
 for(const [i,[xx,yy,s]] of flock.entries()){
   const dir=i===6?1:-1,offset=xx+dir*drift*164;
   const px=offset-164*Math.floor((offset+82)/164);
   flight(c,326+px,164+yy+3*sin(2*beats+i),dir*s,6*beats+1.63*i,i===6?'#ce230c':'#141112');
 }
 c.restore();
}
// A ripple of red crosses the other five birds, following the actual feather
// hatching. The artwork and water remain in perfect registration.
function feathers(plate){
 const surface=createCanvas(S,S),c=surface.getContext('2d');
 c.drawImage(plate,0,0,S,S);
 const raw=c.getImageData(0,0,S,S),data=raw.data;
 const result=[];
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   const k=4*(y*S+x),a=data[k],b=data[k+1],d=data[k+2];
   // Taper the borrowed plumage into the water and the dark at the base
   // of each neck. Never put a geometric mask across the feather strokes.
   const low=smooth((283-y)/71);
   const ruby=smooth((a-b-26)/70);
   const cool=smooth((b-a+6)/27);
   const light=max(a,b,d);
   let weight=low*(1-ruby)*(1-cool)*clamp((237-light)/85)*clamp(light/18);
   if(!weight)continue;
   for(const [u,v] of [[126,71],[173,117],[294,48],[344,118],[369,193]]){
     const dx=x-u,dy=y-v;
     weight*=smooth((Math.hypot(dx,dy)-5)/11);
     if(dx>4&&dx<75)weight*=1-smooth((dx-6)/13)*smooth((75-dx)/12)*smooth((23-abs(dy-.24*dx))/10);
   }
   const r=(min(255,135+1.14*a)-a)*weight;
   const g=(-.71*b)*weight,blue=(-.86*d)*weight;
   result.push([k,r,g,blue,Math.hypot((x-222)*.86,(y-264))]);
 }
 return (c,t)=>{
   const pulse=sin(t*PI)**2;
   const copy=c.createImageData(S,S);copy.data.set(data);
   for(const [k,r,g,b,dist] of result){
     const l=smooth((325*pulse-dist)/69);
     if(l){copy.data[k]+=l*r;copy.data[k+1]+=l*g;copy.data[k+2]+=l*b}
   }
   c.putImageData(copy,0,0);
 };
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
function coin(c,x,y,angle,spin,r){
 c.save();c.translate(x,y);c.rotate(angle);
 const h=max(1.6,abs(cos(spin))*r),gold=c.createLinearGradient(-r,0,r,0);
 gold.addColorStop(0,'#8d3608');gold.addColorStop(.23,'#ffbf2f');gold.addColorStop(.46,'#fffbbd');
 gold.addColorStop(.7,'#e38b19');gold.addColorStop(1,'#ffe7a3');
 c.lineWidth=1.6;c.strokeStyle='#411d0b';
 oval(c,0,4,r,h,'#b55b10');c.stroke();
 for(let i=-r+3;i<r;i+=3){
   c.fillStyle='#ffe093';c.fillRect(i,h*sqrt(1-(i/r)**2),1.4,3.5);
 }
 oval(c,0,0,r,h,gold);c.stroke();
 if(h>3){
   oval(c,0,0,r*.79,h*.79);c.strokeStyle='#ad550e';c.lineWidth=1.3;c.stroke();
   c.scale(1,h/r);c.fillStyle='#b45212';c.beginPath();
   for(let j=0;j<8;j++){
     const s=j%2?.23:.62;c.lineTo(s*r*cos(j*PI/4),s*r*sin(j*PI/4));
   }
   c.fill();
 }
 c.restore();
}
function value(c,t,plate){
 c.drawImage(plate,0,0,S,S);
 // Each coin spins on its own axis and falls under constant acceleration.
 for(let i=0;i<5;i++){
   const f=(t*5+i+.42)%5;
   if(f>2.22)continue;
   const u=f/2.22;
   c.save();c.globalAlpha=smooth(u*7)*smooth((1-u)*10);
   coin(c,168+96*sin(f*1.24)+10*u,22+118*u*u,-.42+.89*sin(4.6*u),u*6.2,17+u*4);
   c.restore();
 }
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
 const index=reels.indexOf(id),plate=await load(names[index]);
 const draw=index===1?feathers(plate):index===5?chance(plate,await load('reverse')):[evidence,null,attention,value,time][index];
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
