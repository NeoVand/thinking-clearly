// The Chance map plate. Adapted from art/atlas/die/relief.cpp, including
// the rounded-box ray intersection and the rigid die's original face pairs.
// No compiled renderer or sprite sheet is required to reproduce this print.
const {PI,sin,cos,sqrt,abs,floor,min,max,round,hypot}=Math;
const W=360, AA=2, STEP=1/(.239*W), R=.193, CORE=1-R;
const sat=x=>min(1,max(0,x)),sq=x=>x*x,fract=x=>x-floor(x);
const mix=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const scale=(a,t)=>a.map(v=>v*t);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=a=>scale(a,1/hypot(...a));
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const local=(axes,v)=>axes.map(a=>dot(a,v));
const distance=12, target=[0,1.156,0], look=unit([.88,.719,1]);
const eye=add(target,scale(look,distance));
const right=unit(cross([0,1,0],look)),up=cross(look,right);
const light=unit([-.32,1,.16]);
const black=0x181411,white=0xffffff,red=0xd9260c;
function hash(i,j){
 let k=(Math.imul(i,0x9e3779b9)+Math.imul(j,0x811c9dc5)+0x638c439e)>>>0;
 k^=k>>>16;k=Math.imul(k,0x7feb352d);k^=k>>>15;
 k=Math.imul(k,0x846ca68b);k^=k>>>16;
 return (k>>>8)/16777216;
}
function noise(x,y){
 const i=floor(x),j=floor(y);
 return mix(mix(hash(i,j),hash(i+1,j),x-i),mix(hash(i,j+1),hash(i+1,j+1),x-i),y-j);
}
// Brief carved impact strokes radiate from the contact plane, then taper
// away. They are drawn behind the solid and never replace a visible pip.
function impact(frame,center){
 const landing=[21,35,46].find(f=>frame>=f&&frame<f+4);
 if(landing===undefined)return null;
 const force=landing===21?1:landing===35?.84:.66;
 const phase=frame-landing;
 const marks=[];
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const dir=.09+i*.32,dx=side*cos(dir),dy=sin(dir);
  const x=dot(center,right)+side*(1.22-i*.026)+dx*.092*phase;
  const y=-1.45+.09*i+dy*.092*phase;
  const length=[.58,1,.83,.42][phase]*[.37,.52,.33][i]*force;
  marks.push({x,y,dx,dy,length,radius:.024*force*(1-.12*phase)});
 }
 return marks;
}
function state(frame){
 // Three tosses with decreasing energy and two rocking contacts. Height
 // scales with flight time squared. At the edges, roll on the fillet
 // instead of letting the corner pass through the ground.
 const land=[2,21,35,46,52,56];
 const roll=[0,-PI,-1.5*PI,-2*PI,-2*PI,-2*PI];
 const yaw=[-.094,-.72,.28,-.16,-.076,-.094];
 const path=[0,.16,-.18,.054,-.026,0];
 const hop=frame<=21?0:frame<=35?1:frame<=46?2:frame<=52?3:4;
 const span=land[hop+1]-land[hop],u=sat((frame-land[hop])/span);
 const between=a=>mix(a[hop],a[hop+1],u);
 const rocking=hop>=3?sin(PI*u)*(hop===3?-.14:.045):0;
 const angle=between(roll)+rocking;
 const yawAngle=between(yaw)+sin(PI*u)*[.14,-.15,.056,0,0][hop];
 const pitch=sin(PI*u)*[.24,-.12,.04,0,0][hop];
 const A=cos(angle),B=sin(angle),C=cos(yawAngle),D=sin(yawAngle);
 const X=[A*C,B,-A*D],Y=[-B*C,A,B*D],Z=[D,0,C];
 const axes=[X,add(scale(Y,cos(pitch)),scale(Z,sin(pitch))),
             add(scale(Z,cos(pitch)),scale(Y,-sin(pitch)))];
 const support=R+CORE*axes.reduce((total,a)=>total+abs(a[1]),0);
 const lift=hop>=3?0:.0087*span*span*u*(1-u);
 const center=add([0,max(1+lift,support),0],scale(right,between(path)-.72*rocking));
 return {axes,center,marks:impact(frame,center),origin:local(axes,add(eye,scale(center,-1))),
   x:local(axes,right),y:local(axes,up),z:local(axes,scale(look,-distance)),
   light:local(axes,light)};
}
// Intersect the outer cube, then refine the near hit on the cylindrical
// or spherical part of the surface by Newton iteration on squared distance.
function hit(ox,oy,oz,dx,dy,dz,result){
 const ix=1/(dx||1e-10),iy=1/(dy||1e-10),iz=1/(dz||1e-10);
 let t=max(0,-ox*ix-abs(ix),-oy*iy-abs(iy),-oz*iz-abs(iz));
 const end=min(-ox*ix+abs(ix),-oy*iy+abs(iy),-oz*iz+abs(iz));
 if(end<t)return false;
 for(let i=0;i<8;i++){
  const x=ox+t*dx,y=oy+t*dy,z=oz+t*dz;
  const u=x-min(CORE,max(-CORE,x)),v=y-min(CORE,max(-CORE,y)),w=z-min(CORE,max(-CORE,z));
  const r2=u*u+v*v+w*w,error=r2-R*R;
  if(error<.000008){
   if(result){
    const inv=1/sqrt(r2);
    result.x=x;result.y=y;result.z=z;result.nx=u*inv;result.ny=v*inv;result.nz=w*inv;
   }
   return true;
  }
  const slope=u*dx+v*dy+w*dz;
  if(slope>=0)return false;
  t-=error/(2*slope);
  if(t>end)return false;
 }
 return false;
}
function nearestPip(face,u,v){
 let d=(face&1)?u*u+v*v:4;
 if(face===1)return d;
 if(face===2||face===3){
  // The left face descends diagonally from the upper left.
  return min(d,sq(u-.5)+sq(v+.5),sq(u+.5)+sq(v-.5));
 }
 const across=sq(abs(u)-.5);
 if(face===6)d=min(d,across+v*v);
 return min(d,across+sq(abs(v)-.5));
}
const radii=[0,.221,.166,.151,.147,.141,.138];
function carve(s,p,dx,dy,dz,grain){
 const {x,y,z,nx,ny,nz}=p,ax=abs(nx),ay=abs(ny),az=abs(nz);
 const edge=max(ax,ay,az);
 let face,u,v;
 if(edge===ax){face=nx>0?1:6;u=-z;v=y}
 else if(edge===ay){face=ny>0?5:2;u=x;v=-z}
 else {face=nz>0?3:4;u=x;v=y}
 const facing=-(dx*nx+dy*ny+dz*nz)/sqrt(dx*dx+dy*dy+dz*dz);
 const [X,Y,Z]=s.axes;
 const worldX=X[0]*nx+Y[0]*ny+Z[0]*nz;
 const worldY=X[1]*nx+Y[1]*ny+Z[1]*nz;
 const rough=(noise(u*49,v*49)-.5)*.014+grain*.012;
 const dark=sat(.34+.51*worldX-.55*worldY);
 if((edge<.9998&&facing<.47+rough*6) || facing<.046 || edge<.786+.056*dark+rough*2 ||
    (edge<.986&&worldY<-.41+rough*5))return black;
 const d=nearestPip(face,u,v),r=radii[face]+rough;
 if(d<r*r)return face===1?red:black;
 const ivory=dark>.69?0xffecd0:dark>.23?0xfff0d0:0xfff5dd;
 if(d<sq(r+.038))return ivory;
 // Both sets of hatching live on the local block, so the marks turn
 // with the faces. The tapered ends break up into short woodcut nicks.
 const L=(u+.37*v+.037*v*v+.02*sin(5*u+v)+rough*.56)*21;
 const J=floor(L),k=hash(J,face*13);
 const jag=noise(J,v*23)-.5;
 const pressure=sat(.86*dark+.18*(v-u)+.14*(k-.5)+.22*jag);
 const bite=abs(fract(L)-.5);
 const shade=sat(.028+dark*.95-(.63+.25*k)*(1-v)*.5-.23*(1+u)+grain*.17);
 if(bite<.33*shade+.03*pressure && (jag>-.42||shade>.5))return black;
 const across=(v-.44*u+.08*u*u+rough)*18;
 if(abs(fract(across)-.5)<.17*shade && noise(floor(across),u*16)<pressure)return black;
 const border=max(abs(u),abs(v));
 if(border>.71&&border<.84&&hash(floor(u*28),floor(v*34))<.19*dark&&bite<.14)return black;
 if(grain<-.473+.19*dark)return black;
 return ivory;
}
function trace(s,result,x,y,grain){
 const dx=s.z[0]+x*s.x[0]+y*s.y[0],dy=s.z[1]+x*s.x[1]+y*s.y[1],dz=s.z[2]+x*s.x[2]+y*s.y[2];
 if(hit(s.origin[0],s.origin[1],s.origin[2],dx,dy,dz,result))return carve(s,result,dx,dy,dz,grain);
 if(y>-.1)return white;
 if(s.marks&&y<-.61&&abs(x)>.8){
  for(const m of s.marks){
   const vx=x-m.x,vy=y-m.y,t=(vx*m.dx+vy*m.dy)/m.length;
   if(t>0&&t<1&&abs(vx*m.dy-vy*m.dx)<m.radius*(.75+.4*grain)*(1-t*t))return red;
  }
 }
 const t=-eye[1]/(up[1]*y-distance*look[1]);
 const fx=eye[0]+t*(right[0]*x+up[0]*y-distance*look[0]);
 const fz=eye[2]+t*(right[2]*x+up[2]*y-distance*look[2]);
 const [X,Y,Z]=s.axes;
 const a=fx-s.center[0],b=-s.center[1],c=fz-s.center[2];
 const sx=right[0]*a+right[2]*c,sz=right[0]*c-right[2]*a;
 const altitude=sat((s.center[1]-1)*1.24);
 const line=(sz+.14*sx+.026*sin(3*sx)+.025*grain)*20;
 const nick=hash(floor(line),173)-.5;
 const radius=sq((sx-.27)/(1.54-.58*altitude))+sq((sz-.18-.48*altitude)/(1.19-.67*altitude));
 if(radius>1.0+nick*.24+grain*.29)return white;
 const side=.40*nick+.11*grain;
 const u=a-side,v=c+side*.65;
 if(!hit(X[0]*u+X[1]*b+X[2]*v,Y[0]*u+Y[1]*b+Y[2]*v,Z[0]*u+Z[1]*b+Z[2]*v,...s.light,null))return white;
 const fade=sat(.04+.89*radius+.13*altitude+.09*nick);
 return fract(line)+.27*grain>1-.49*fade ? white:black;
}
function draw(frame){
 const s=state(frame),pixels=Buffer.alloc(W*W*4,255),point={};
 for(let row=0;row<W;row++)for(let col=0;col<W;col++){
  const x=(col-W*.47)*STEP,y=(W*.5-row)*STEP;
  const grain=.64*(hash(col,row)-.5)+.52*(noise(col*.58,row*.58)-.5)+.29*(noise(col*.18,row*.18)-.5);
  let r=0,g=0,b=0,count=0;
  for(let i=0;i<AA;i++)for(let j=0;j<AA;j++){
   const sx=x+STEP*((i+.5)/AA+.28*grain),sy=y-STEP*((j+.5)/AA+.28*grain);
   const color=trace(s,point,sx,sy,grain);
   if(color!==white)count++;
   r+=color>>>16;g+=(color>>>8)&255;b+=color&255;
  }
  if(!count)continue;
  const idx=(row*W+col)*4,fiber=grain*27*count,n=AA*AA;
  pixels[idx]=min(255,max(0,round((r+fiber)/n)));
  pixels[idx+1]=min(255,max(0,round((g+fiber)/n)));
  pixels[idx+2]=min(255,max(0,round((b+fiber)/n)));
 }
 return pixels;
}
module.exports=async function mapDie(){
 const frames=[];
 for(let i=0;i<58;i++)frames.push(i===1||i===2||i>=56?frames[0]:draw(i));
 return {frames,w:W,h:W,rate:24,delay:24};
};
