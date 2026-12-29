// New impressions drawn at each instant. All distances in hundredths of the frame.
// Cutting tools: a tapered graver, a parallel comb and a curved rocker.
const {ink:I,milk:P,gold:G,red:R,tau,part,ease}=require('./ink.cjs')
const {sin,cos,sqrt,abs,PI,max,min}=Math
const B='#006776',D='#054754',Y='#ffca16',F='#ffbcb1',A='#99cee9',V='#ac2016'
const ramp=(x,a,b)=>ease(part(x,a,b)), windowAt=(x,a,b,c,d)=>ramp(x,a,b)-ramp(x,c,d)
const frac=x=>x-Math.floor(x)
function block(c,g,ground){
 const {cut:q,oval:o,stroke:l}=g
 const line=(x,y,X,Y,k=I,w=.65)=>l([[x,y],[X,Y]],k,w)
 function rect(x,y,w,h,f,k,v){
   q([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],f,k,v)
 }
 rect(-1,-1,102,102,ground)
 function at(x,y,a,s,u,fn){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,u);fn();c.restore()
 }
 function inside(fn){c.save();c.clip();fn();c.restore()}
 // A lens with asymmetrical tips leaves little burred ends and no round caps.
 function etch(x,y,X,Y,w=.45,k=I,bend=0){
   const d=Math.hypot(X-x,Y-y)||1,n=(y-Y)/d,m=(X-x)/d
   const a=(X+x)/2+n*bend,b=(Y+y)/2+m*bend
   q([[x,y],[a+w*n,b+w*m,X,Y],[a-w*n,b-w*m,x,y]],k)
 }
 // Tapered hatch shading in the current clipping path. Deterministic spacing
 // keeps little imperfections registered to the same material through the shot.
 function comb(x,y,w,h,k=I,step=1.22,skew=-.52,str=.53){
   for(let i=0;i<w+abs(skew*h);i+=step){
     const X=x+i-max(0,skew*h)+.14*sin(i*32)
     const f=frac(i*2.317),a=f*.24,b=1-.23*frac(i*3.937)
     etch(X+a*h*skew,y+a*h,X+b*h*skew,y+b*h,str*(.56+f*.85),k,.36*sin(i*4))
   }
 }
 function shade(points,f,area,k=I,w=1){
   q(points,f,k,w)
   inside(()=>comb(...area))
 }
 function streak(x,y,w,h,k=I){
   o(x,y,w*.82,h*.75,k)
   for(let i=0;i<=h*3+3;i++){
     const a=(i/(h*3+3)-.5)*2,b=w*sqrt(1-a*a)
     etch(x-b*(1+.2*cos(i*43)),y+a*h+1,x+b*(1+.16*sin(i*27)),y+a*h-1,.56+frac(i*.73),k)
   }
 }
 function orb(x,y,r,f,col=I){
   o(x,y,r,r,f,col,r*.08)
   // Curved parallel strokes follow a ball rather than a flat disk.
   for(let i=0;i<21;i++){
     const u=i/21,a=-.5+u*1.17+.09*sin(i*5.76),b=3.78-1.84*u+.12*sin(i*.98)
     const outline=[]
     for(let side of [1,-1]){
       for(let j=0;j<=21;j++){
         const f=side===1?j/21:1-j/21,w=a+f*(b-a)
         const rad=r*(1-u*(.24+.26*sin(w))+.005*sin(j*2+i)-.003*i+side*.021*(1.8-u)*sin(f*PI))
         outline.push([x+rad*cos(w),y+rad*sin(w)])
       }
     }
     q(outline,col)
   }
   o(x-.37*r,y-.48*r,r*.24,r*.11,P,null,0,-.55)
   o(x-.62*r,y-.2*r,r*.06,r*.06,P)
   etch(x-.77*r,y-.47*r,x+.16*r,y-.89*r,r*.038,P,-.36*r)
   for(let i=0;i<8;i++){
     const a=i*.35+.26
     etch(x+r*.9*cos(a),y+r*.9*sin(a),x+r*.9*cos(a+.31),y+r*.9*sin(a+.31),r*.023,f,-r*.027)
   }
 }
 function cloud(x,y,s){
   at(x,y,0,s,s,()=>{
     const v=[[-17,4],[-18,-1,-13,-4,-11,-3],[-11,-8,-7,-10,-3,-9],[1,-14,7,-11,8,-7],[12,-8,14,-4,13,-2],[20,-2,20,4,14,5],[7,8,-4,7,-6,6],[-11,8,-17,7,-17,4]]
     q(v,P,I,1.02)
     inside(()=>{
       for(let [u,v,r] of [[-9,1,4],[-4,-4,3],[3,-2,7],[9,1,4],[14,4,3],[-1,7,10],[-8,5,7]]){
         for(let j=0;j<8;j++)etch(u-r,2.17*v*.5+j*.66,u+r,v+j*.36,.63+j*.07,I,-r*1.32)
       }
       comb(-17,1,34,9,I,.79,-.68,.95)
     })
   })
 }
 function screw(x,y,r){
   o(x,y,r,r,P,I,r*.18);line(x-.55*r,y+.55*r,x+.54*r,y-.54*r,I,r*.21)
   o(x-.36*r,y-.22*r,.22*r,.18*r,I)
 }
 function flare(x,y,rad,n,k){
   for(let i=0;i<n;i++){
     let a=i*tau/n,r=rad*(.72+frac(.618*i)*.28)
     at(x,y,a,1,1,()=>q([[0,-rad*.076],[r,0],[0,rad*.076]],k))
   }
 }
 return {q,o,l,line,rect,at,inside,etch,comb,shade,streak,orb,screw,flare,cloud}
}

module.exports={
 // The scale plays up and down, stalling for one beat over the missing key.
 p5(c,g,t){
   const {q,line,rect,inside,comb,etch,shade}=block(c,g,B)
   rect(0,5,100,9,I)
   for(let j=0;j<2;j++)line(0,6+j*1.3,100,6+j*1.3,j?V:R,.8)
   const x=(n,f)=>50+n*(11.3+4.35*f),phase=1-abs(2*t-1)
   for(let i=-5;i<=5;i++){
     const p=i+5,d=10.8*windowAt(frac(phase-p*.098+.035),0,.066,.149,.278)
     const a=i-.5,b=i+.5
     if(!i){
       q([[x(a,0),10],[x(b,0),10],[x(b,.5),50],[x(a,.5),50]],I)
       shade([[x(a,0),10],[x(b,0),10],[x(b,.48),42],[52,43],[51,41],[49,44],[x(a,.48),42]],P,[42,5,19,45,I,1.35,-.08,.35])
       for(let j=0;j<5;j++)etch(43,47+j*.85,56,46+j*.85,.39,P)
       continue
     }
     const y=78+d,L=x(a,1),H=x(b,1),u=x(a,0),v=x(b,0)
     q([[u,10],[v,10],[H,y],[H,y+8],[L,y+8],[L,y]],I,I,1.1)
     shade([[L+.8,y],[H-.8,y],[H-.8,y+6],[L+.8,y+6]],P,[L,y-2,18,10,I,.98,-.58,.86])
     q([[u,10],[v,10],[H,y],[L,y]],P,I,.86)
     inside(()=>{
       comb(L-10,8,36,40+d,I,1.56,-.32,.35)
       for(let j=0;j<12;j++){
         const b=55+d*.8+1.58*j+1.37*sin(i*j*41)
         etch(H-10+4*sin(j*13+i*6),b+.5,H-.3,b-8,.33,I,.42)
       }
       if(d>0)comb(L-1,49,4,31,I,.62,0,.068*d)
     })
     line(L+1,y+7,H-1,y+7,I,1.5)
   }
   for(let i=-5;i<=4;i++){
     if(i===-2||i===1)continue
     const h=5*windowAt(frac(phase-(i+5.5)*.098+.035),0,.06,.12,.232)
     const a=i+.5,v=x(a,0),u=x(a,.48),y=43+h
     q([[v-3.9,10],[v+3.9,10],[u+4.6,y+9],[u-4.6,y+9]],I,I,1)
     line(v-2.9,11,u-3.6,y,P,.94)
     line(u-3.5,y,u+3.3,y,P,.94)
     for(let j=0;j<6;j++){
       etch(v-2+j*.88,11+3*j,u-2+j*.88,y-1,.28,P,-.25)
       etch(u-4+j*.93,y+1,u-4+j*.93,y+6,.36,P)
     }
   }
 },
 // A sprung lid and a second, paradoxically unopened present.
 p9(c,g,t){
   const {q,o,at,shade,streak,flare,etch,inside}=block(c,g,F)
   const u=windowAt(t,.21,.45,.63,.96),a=1-u,z=windowAt(t,.095,.33,.63,.98)
   function bow(){
     for(const s of [-1,1])at(0,0,0,s,1,()=>{
       q([[0,0],[7,-11,22,-23,27,-12],[32,-2,14,1,0,0]],R,I,1)
       q([[2,-1],[14,-6,23,-13,27,-9],[28,-5,21,0,2,-1]],I)
       for(let i=0;i<9;i++){
         etch(5+i*2,-6-i*1.05,7+i*2,-3-i*.75,.38,I,-.4)
         etch(4,-1,10+i*1.3,-2-i*.74,.24,R,-.46)
       }
       q([[1,-1],[12,-4,20,2,34,-3],[30,1],[33,3],[17,6,11,1,1,1]],R,I,.55)
     })
     o(0,-2,4.6,3.2,R,I,.8);etch(-3,-1,-1,-4,.55,P)
   }
   function sides(h,top){
     for(const side of [-1,1])at(0,0,0,side,1,()=>{
       const facet=(a,b,f,k,st,weight)=>{
         const A=-a*.28,B=-b*.28
         shade([[a,A],[b,B],[b,B+h],[a,A+h]],f,[a,-14,b-a,h+23,k,st,-.38,weight])
       }
       facet(0,39,P,I,side<0?1.1:1.64,side<0?.73:.29)
       facet(15,26,R,I,1.18,side<0?.72:.39)
     })
     q([[-39,-11],[0,-22],[39,-11],[0,0]],top,P,.86)
   }
   function lid(){
     sides(10,P)
     for(const s of [-1,1])at(0,0,0,s,1,()=>{
       q([[15,-4.2],[26,-7.3],[-15,-17.8],[-26,-14.7]],R,I,.57)
     })
     at(0,-10,0,1,.866,bow)
   }
   streak(50,92,43,3.2)
   at(50,65,0,1,1,()=>sides(30,I))
   q([[-1,0],[101,0],[101,57],[89,54],[50,65],[11,54],[-1,57]],null)
   inside(()=>{
     if(a>.05)at(50,57,0,.9*a,.58*a,()=>flare(0,0,51,26,P))
     at(50,55+29*z-2*sin(t*tau),-.09*sin(t*tau),.45,.45,()=>{
       sides(31,I);at(0,-9,0,1,1,lid)
     })
   })
   at(48-2.2*a+2*u,55-24.7*a,-.215*a,1.04,1,()=>{
     q([[-39,-1],[0,-11],[39,-1],[0,10]],I,I,.7)
     lid()
   })
 },
 // The head follows the handle's arc. Successive nails travel under the face.
 p11(c,g,t){
   const {q,o,line,at,shade,etch,comb,inside}=block(c,g,B)
   const shift=ramp(t,.47,.94),blow=windowAt(t,.083,.26,.277,.585)
   const t0=shift*34
   q([[-5,84],[42,57,85,63,105,58],[105,101],[-5,101]],P,I,1.25)
   inside(()=>{
     for(let j=0;j<20;j++)etch(-1,87+j*.78,109,71+j*1.5,.35+1.75*j/20,I,-12)
     comb(-4,80,115,30,I,1,-.75,.87)
   })
   function nail(x,y,h,s){
     at(x,y,0,s,s,()=>{
       o(1,0,5,.8,I)
       q([[-1.5,-h],[-1.1,0],[1.1,0],[1.5,-h]],I,I,.44)
       line(-.53,-h+1,-.53,-.7,P,.57)
       o(0,-h+.8,5.5,2,I);o(0,-h,5.5,1.6,P,I,.83)
       etch(-3,-h+.52,4,-h-.3,.54)
     })
   }
   for(let i=0;i<10;i++){
     const x=102-i*17+t0
     nail(x,83-x*.183,11+(i%2)*3,.54)
   }
   for(let i=-4;i<=2;i++){
     const x=77+i*34+t0
     const driven=i===0?(t>=.26?1:part(blow,.204,1)):Number(i>0)
     nail(x,80-(x-72)*.13,20-13*driven,1.03)
   }
   for(let j=-2;j<4;j++){
     const x=18+j*36+36*shift
     nail(x,100-4*sin(x/24),15+4*cos(x/19),1.06)
   }
   // Carved hickory handle and polished forged claw
   at(-7,87,.203*blow,1,1,()=>{
     at(0,0,-.768,1,1,()=>{
       shade([[-10,-9],[50,-7,83,-5,94,-8],[94,8],[66,6,50,8,-10,10]],P,[-1,-10,100,22,I,1.6,-.58,.38])
       for(let j=0;j<19;j++){
         const z=j*.87-8
         etch(4,z,87,z*.74,.3+max(0,z)*.104,I,-2+sin(j*23))
       }
     })
     at(68,-62,-.28,1,1,()=>{
       const body=[[-12,-5],[-17,-17,-32,-22,-46,-17],[-29,-31,7,-27,13,-7],[15,-2],[11,1],[9,12,16,18],[17,26],[-12,26],[-12,18],[-6,10,-8,2,-16,1]]
       shade(body,P,[-40,-27,60,60,I,1.1,-.57,.51],I,1.45)
       q([[-46,-17],[-16,-26,0,-13,1,0],[2,8,7,14,15,17],[5,13,0,14,-12,18],[-4,9,-10,1,-16,1],[-16,-2],[-7,-11,-26,-22,-46,-17]],I)
       for(let i=0;i<18;i++){
         etch(-25+i*.7,-20+i*.35,-9+i*.85,-2,.46,i<8?P:I,-7)
         etch(-9,4+i*.64,10,1+i*.79,.43,i<10?P:I,-4.5)
       }
       o(2.5,26,14.6,4.6,I)
       etch(-10,24,15,23,.73,P,-4)
       for(let i=0;i<8;i++)etch(-11+1.2*i,18,-10+1.2*i,24,.6)
     })
   })
 },
 // The wind shifts between two conflicting forecasts. Rain is wrapped over
 // an integer number of strides and clipped by the cloud bank.
 p19(c,g,t){
   const {q,o,l,at,line,inside,comb,etch,orb,cloud}=block(c,g,D)
   at(17,19,.23*sin(t*tau),1,1,()=>{
     for(let i=0;i<18;i++)at(0,0,i*tau/18,1,1,()=>q([[11,-1],[23,0],[11,1]],G))
     o(0,0,9.8,9.8,Y,I,.8)
     for(let i=0;i<8;i++)etch(-9+i*.75,2+i*.73,1+i*.83,8-i*.49,.34,I,3)
   })
   for(let j=0;j<5;j++)for(let i=0;i<3;i++){
     const f=frac((i+j*.38)/3+t),x=81+j*6-f*18,y=11+55*f
     at(x,y,.31,sin(PI*f),sin(PI*f),()=>q([[0,-5],[-3,1,-1,4,0,3],[2,3,2,1,0,-5]],P,I,.36))
   }
   cloud(87+2*sin(t*tau),10,1.24)
   q([[41,103],[44,96],[48,95],[49,77],[54,77],[55,96],[59,96],[62,103]],I)
   line(50,82,50,101,P,1)
   orb(51,88,6.2,P);orb(51,78,3,P)
   const a=PI*windowAt(t,.052,.36,.592,.927),m=cos(a)
   // A forged arrow seen obliquely in the two turns.
   at(51,76,0,m<0?-1:1,1,()=>{
     const u=abs(m),Z=sin(a)
     line(-37*u,0,37*u,0,I,4);line(-37*u,-.4,37*u,-.4,P,1.6)
     at(-36*u,0,0,u+.03,1,()=>{
       q([[-3,-7],[11,-7],[18,0],[11,7],[-3,7],[3,0]],P,I,1.3)
       for(let j=0;j<5;j++)l([[j*2.7,-6],[j*2.7+5,0],[j*2.7,6]],I,.74)
       line(1,0,18,0,I,1)
     })
     at(34*u,0,0,u+.12,1+.1*Z,()=>{
       q([[-8,-7],[11,0],[-8,7],[-5,0]],P,I,.88);q([[-8,7],[11,0],[-5,0]],I)
       for(let i=0;i<5;i++)etch(-6+i,-6+i*.5,-4+i*.75,0,.46)
     })
     for(let k of [-1,1])at(k*(4*u+1),-1,0,1,1,()=>{
       l([[-1,-18],[0,-3],[-3,0]],I,2.7);l([[-1,-18],[0,-3],[-3,0]],P,1.2)
       l([[0,-3],[2,-2],[3,0]],P,1.21)
     })
     // Sweeping sickle feathers behind the body
     at(-9*u,-22,-.085*sin(tau*3*t),.13+.87*u,1,()=>{
       for(let j=0;j<5;j++)at(j,-j,0,1-.118*j,1,()=>{
         const b=4*j
         q([[0,0],[-4,-29+b,-41,-30+b,-36,-1+b],[-32,-18+b,-13,-22+b,0,4]],P,I,1.35)
         q([[-36,-1+b],[-31,-25+b,-10,-21+b,0,3],[-17,-18+b,-30,-11+b,-36,-1+b]],I)
         etch(-33,-11+b,-7,-12+b,.54,I,-13)
         for(let k=0;k<17;k++){
           const x=-34+k*1.51,y=b-4.5-15.3*sin(PI*(k+1)/23)**.73
           etch(x,y,x+1.45,y-.56,.47,I,-.24)
         }
       })
     })
     const X=9*u
     q([[-14*u-2,-30],[-2,-27,X-6,-48,X-5,-49],[X+2,-56,X+7,-52,X+6,-43],
       [X+14,-29,19*u,-18,3,-12],[-12,-9,-9-10*u,-18,-14*u-2,-30]],P,I,1.44)
     inside(()=>{
       for(let i=0;i<31;i++){
         const y=-12-i*1.06
         etch(-18+10*(1-u),y,15+u*4,y-9,.38+1.4*max(0,1-i/15),I,11)
       }
       comb(0,-50,28,23,I,1.1,.25,.31)
     })
     at(-1,-24,-.53,max(.48,u),1,()=>{
       q([[-15,3],[-4,-8,7,-7,10,-2],[7,7,-6,8,-15,3]],I)
       for(let j=0;j<8;j++)etch(-14+j*.5,3,10-j*.6,-4+j*1.1,.66,P,j-5)
     })
     at(X,-51,.04*cos(3*tau*t),.46+.54*u,1,()=>{
       q([[-4,3],[-12,-1,-13,-5,-8,-4],[-12,-12,-4,-6,-3,-6],[-1,-14,3,-8,4,-5],[8,-10,10,-4,5,-2],[-1,-1,-2,1,-4,3]],R,I,.9)
       o(1-3*(1-u),3,1.34,1.34,I);o(.7-3*(1-u),2.5,.38,.38,P)
       q([[5,4],[10,12,7,16,4,13],[2,10,4,7,5,4]],R,I,.75)
       q([[4*u-2*(1-u),5],[11*u,2+6*(1-u)],[3+3*u,5+2*u]],G,I,.88)
     })
   })
 },
 // A hinged velvet case. Projection changes continuously from the satin
 // lining to the outside of the lid as the hinge passes the vertical.
 p26(c,g,t){
   const {q,o,line,at,inside,comb,etch,streak}=block(c,g,F)
   const u=windowAt(t,.105,.43,.58,.92),a=2.53*(1-u)+.033*sin(4*tau*t)*(1-u)
   streak(48,91,40,4)
   function round(x,y,w,h,r,f,k=I,v=1){
     r=min(r,h/2,w/2)
     q([[x+r,y],[x+w-r,y],[x+w,y,x+w,y+r],[x+w,y+h-r],[x+w,y+h,x+w-r,y+h],
       [x+r,y+h],[x,y+h,x,y+h-r],[x,y+r],[x,y,x+r,y]],f,k,v)
   }
   // Front bezel and cushion.
   at(54,50,.103,.954,.954,()=>{
     c.save();c.transform(1,0,-.36,1,0,0)
     round(-36,0,74,44,11,V,I,1.5)
     inside(()=>{
       comb(-38,0,79,50,I,1,.26,.74)
       comb(23,0,16,51,I,1,.35,1)
     })
     round(-36,-1,74,30,10,P,I,1.4)
     round(-33,1,68,25,8,I)
     for(let j=0;j<2;j++){
       const h=5+j*11
       round(-31,h,63,10,5,R,I,1)
       inside(()=>{
         comb(-34,h,68,12,I,1.18,-.14,.49)
         for(let b=0;b<6;b++)etch(-33,h+11-b,34,h+10-b,.52+b*.06,I,3)
       })
     }
     c.restore()
     function trim(y){
       at(-10,y,0,1,1,()=>{
         for(let s of [-1,1])at(0,0,0,s,1,()=>{
           q([[0,0],[2,-5,6,-3,9,0],[3,-2,7,3,2,3],[3,9,0,9,0,9]],P,I,.73)
           etch(0,0,6,-1,.45,I,-2)
         })
         o(0,1,1.3,1.3,I)
       })
     }
     trim(29)
     // The far edge follows an ellipse in projection.
     const H=30*cos(a)-34*sin(a),X=-10.8*cos(a)
     const d=-11*(cos(a)+sin(a)),e=-4*sin(a)
     // Project the rounded lid in 3D. Drawing the complete edge connects
     // the two faces, including the instant it turns edge-on to the lens.
     const rim=[]
     for(const [x,y,z] of [[28,10,-PI/2],[28,20,0],[-26,20,PI/2],[-26,10,PI]]){
       for(let j=0;j<=16;j++){
         const w=z+PI*j/32,b=(y+10*sin(w))/30
         rim.push([x+10*cos(w)+b*X,b*H])
       }
     }
     // The convex envelope of both rims gives a continuous side wall
     // through the singular view along the lid's plane.
     const points=rim.concat(rim.map(([x,y])=>[x+e,y+d])).sort(([a,b],[c,d])=>a-c||b-d)
     function hull(list){
       const r=[]
       for(let point of list){
         while(r.length>=2){
           const [x,y]=r[r.length-2],[u,v]=r[r.length-1]
           if((u-x)*(point[1]-y)-(v-y)*(point[0]-x)>0)break
           r.pop()
         }
         r.push(point)
       }
       r.pop();return r
     }
     q([...hull(points),...hull(points.reverse())],V,I,1.32)
     inside(()=>{
       for(let j=0;j<rim.length;j++){
         const [x,y]=rim[j],[u,v]=rim[(j+1)%rim.length]
         if((u-x)*d-(v-y)*e<=0)continue
         for(let u0=0;u0<1;u0+=1/Math.ceil(Math.hypot(u-x,v-y))){
           const A=x+(u-x)*u0,B=y+(v-y)*u0
           etch(A,B,A+e,B+d,.69,I,.44)
         }
         line(x,y,u,v,I,.93)
         line(x+e,y+d,u+e,v+d,I,.93)
       }
     })
     const outside=H>0
     if(abs(H)>.05){
       c.save();c.translate(outside?e:0,outside?d:0)
       c.transform(1,0,X/30,H/30,0,0)
       round(-36,0,74,30,10,outside?R:P,I,1.28)
       if(!outside){
         round(-33,1,68,28,8,R,I,.98)
         round(-30,3,62,24,6,P,I,.99)
         inside(()=>{
           comb(-33,5,68,27,I,.92,-.04,.72)
           for(let j=0;j<12;j++)etch(-34,28-j*.67,32,27-j*.54,1.15,I,3)
         })
       }else{
         inside(()=>{
           comb(-40,-7,84,43,I,1.34,-.36,.38)
           for(let i=0;i<12;i++)etch(-38,i*.5,40,i*.53,1,I,1)
         })
         round(-33,1.5,68,27,8,null,V,.49)
       }
       c.restore()
     }
     at(X+10+(outside?e*.67:0),H+(outside?d*.67:0),0,1,abs(H)/38,()=>trim(0))
   })
 },
 // The large doll closes over a second doll. The interior ellipse belongs to
 // the lower cup, so the little face disappears under the rim, never through it.
 p31(c,g,t){
   const {q,o,at,inside,comb,etch,streak}=block(c,g,A)
   const open=1-windowAt(t,.135,.44,.58,.92)
   const pop=1-windowAt(t,.047,.326,.72,.975)
   function tulip(x,y,s,a){
     at(x,y,a,s,s,()=>{
       for(let j of [-2,-1,0,1,2]){
         at(0,0,j*.59,1,1,()=>{
           let b=16-abs(j)*2
           q([[0,0],[-1,-4,-5,3-b,0,-b],[5,3-b,1,-4,0,0]],P)
           etch(0,-1,0,3-b,.37,R,-.43)
         })
       }
     })
   }
   function top(opening){
     o(0,0,32,5.8*open,I,P,.93)
     for(let i=0;i<5;i++)etch(-27+i*4,.1,27-i*4,0,.31*open,P,(9-i)*open)
     q([[-32,6*(1-open)],[-32,-15,-23,-20,-22,-29],[-21,-58,21,-58,22,-29],[23,-20,32,-15,32,6*(1-open)],[20,10-19*open,-20,10-19*open,-32,6*(1-open)]],R,I,1.23)
     inside(()=>{
       for(let i=0;i<12;i++){
         let d=i*.82
         etch(-33+d,3,-20+d,-43,.88-.046*i,I,-5)
         etch(34-d,3,20-d,-43,1.06-.06*i,I,6)
       }
       comb(-27,-40,6,39,I,1.06,.27,.55)
     })
     etch(-31,4-5*open,31,4-5*open,1.54,P,7-19*open)
     for(let j of [-1,1])tulip(23*j,-7,.77,j*.21)
     tulip(0,-7,.68,0)
     o(0,-30,15,13.4,P,I,1.02)
     q([[-15,-29],[-15,-48,15,-48,15,-29],[6,-34,4,-36,3,-40],[-2,-33,-11,-33,-15,-29]],I)
     for(let j of [-1,1]){
       at(0,-29,0,j,1,()=>{
         etch(2,-4,10,-3,1.07,I,-3)
         etch(2,0,11,-1,1.62,I,-2.96)
         o(6,-.74,1.28,1.41,I)
         o(6.24,-1.22,.4,.4,P)
         o(10,3,1.57,.9,V)
         for(let i=0;i<4;i++)etch(2,-13,12-i*1.25,-6,.41,P,-3)
       })
     }
     q([[-3,-23],[-1.3,-25,0,-23.8],[1.27,-25,3,-23],[0,-20,-3,-23]],V)
     if(opening)etch(-20,-30,-5,-47,.68*open,P,-7)
   }
   streak(50,96,28,2.1)
   at(50,66,0,.93,.92,()=>{
     o(0,29,24,4,R,I,1.4)
     o(0,0,32,7,I,P,2.05)
     o(0,0,33,8,null,I,1)
     q([[-32,0],[32,0],[28,19],[-28,19]],I)
     if(pop>.001)at(0,27-15*pop,.043*sin(t*tau*2)*pop,.6,.67,()=>top(false))
     q([[-33,0],[-31,22,-25,29,-18,30],[0,33,18,30],[26,29,32,18,33,0],[23,10,-21,10,-33,0]],R,I,1.25)
     inside(()=>{
       for(let i=0;i<17;i++){
         etch(-32+i*.88,2,-15+i*.5,34,1-i*.046,I,11)
         etch(33-i*.8,1,14-i*.44,35,1-i*.044,I,-12)
       }
       for(let i=0;i<3;i++)etch(-27,26+i,27,26+i,.7,I,6)
     })
     tulip(0,29,1.17,0)
     for(let s of [-1,1])tulip(15*s,23,.79,s*.52)
     at(-3*open,-21*open+1,-.186*open,1,.98-.12*open,()=>top(true))
   })
 },
 // Arc lengths rather than frame offsets keep each engraved wake concentric.
 p36(c,g,t){
   const {o,q,at,line,etch,orb,screw}=block(c,g,'#ed4416')
   const angle=-.445*cos(t*tau-.75)
   at(50,-1,0,1,1,()=>{
     for(let i=0;i<7;i++){
       const r=64+4*i,b=.11*sin(2.31*i)
       const a=-.445*cos(t*tau-.75-1.51-b-.106*i)
       const pts=[]
       const point=(z,d)=>[-sin(z)*d,cos(z)*d]
       for(let j=0;j<=24;j++)pts.push(point(a+(angle-a)*j/24,r))
       for(let j=24;j>=0;j--)pts.push(point(a+(angle-a)*j/24,r+1.23*sin(PI*j/24)))
       q(pts,P)
     }
     o(0,2,10.5,10.5,I);o(0,2,9.4,9.4,P,I,.74)
     at(0,0,angle,1,1,()=>{
       q([[-1.68,0],[1.68,0],[2.13,59],[-2.13,59]],P,I,.98)
       for(let i=0;i<29;i++)etch(-1.85,2*i+3,-.13,2*i+.04,.6)
       line(1.36,.5,1.36,58,I,.48)
       o(0,55,4.38,2.6,P,I,.97)
       o(0,56,4.84,2.27,I);etch(-4,56,4,56,.79,P,-3)
       o(0,76,17.39,17.39,R,I,1.16)
       at(0,76,-angle,1,1,()=>{
         orb(0,0,17,R)
         for(let i=0;i<24;i++){
           const a=i*.056
           etch(-13*cos(a),13*sin(a),-13*cos(a+.42),13*sin(a+.42),.68,R,-1.2)
           const x=1+i*.52,y=-14+i*.48+2.7*sin(i*12.3)
           etch(x,y,x+1.34,y+2.74,.29,I)
         }
         etch(-14,-6,-4,-14,.6,P,-3)
       })
     })
     orb(0,2,6.4,P);screw(0,2,3)
   })
 },
 // An incoming dart flexes on impact. A short sideways tracking shot passes
 // the finished board and reveals an untouched board one lane along.
 p37(c,g,t){
   const {q,o,line,at,etch,streak}=block(c,g,B)
   function dart(x,y,s,angle,colour,bend=0){
     at(x,y,angle,s,s,()=>{
       line(0,0,10,0,I,1.25)
       etch(0,0,10,0,.46,P)
       q([[7,0],[10,-2,14,-2,19,-1.39],[19,1.39],[11,2.3,7,0]],P,I,.84)
       for(let i=0;i<6;i++)etch(11+i*1.2,-1.56,9+i*1.23,1.14,.7)
       at(19,0,bend,1,1,()=>{
         q([[-1,-1.27],[34,-1.08],[34,1.08],[-1,1.27]],colour,I,.85)
         line(0,-.45,25,-.55,P,.34)
         for(let s of [-1,1])at(0,0,0,1,s,()=>{
           q([[19,1],[24,4,25,9,30,9],[42,9,39,4,38,1]],colour,I,.92)
           etch(19,1,39,1,.55,P)
           for(let j=0;j<10;j++)etch(22+j*1.44,1.42,29+j*.87,7.89,.39,I)
         })
       })
     })
   }
   const pan=ramp(t,.12,.485)
   function board(X){
     if(X>105||X< -95)return
     at(X,0,0,1,1,()=>{
       streak(37,87,36,2.5)
       for(let s of [-1,1])at(36,55,0,s,1,()=>{
         q([[15,0],[23,0],[35,33],[28,33]],P,I,1.15)
         for(let i=0;i<5;i++)etch(16+i,0,28+i,33,.71)
       })
       at(38,43,-.195,.79,1,()=>{
         o(-4,0,42,42,I,I,1.2)
         for(let j=0;j<62;j++){
           let a=j*.051-1.57
           etch(-46*cos(a),42*sin(a),6-41*cos(a),42*sin(a+.06),.47,P)
         }
         for(let [i,r] of [42,35,27,19,11,6].entries()){
           const k=i===5?R:i%2?I:P
           o(0,0,r,r,k,I,i?1.0:1.41)
           if(i===5)continue
           for(let j=0;j<r*3;j++){
             const a=tau*j/(r*3),x=r-.89-(frac(j*.721)*4.1)
             etch(x*cos(a),x*sin(a),x*cos(a+.086),x*sin(a+.086),.26+frac(j*.27)*.25,k===I?P:I)
           }
         }
         o(0,0,2,2,I)
       })
       for(let [x,y,r] of [[55,97,-2.82],[67,96,-.36],[79,78,-1.15]]){
         streak(x+(x===55?-11:8),y,16,.78)
         dart(x,y,.59,r,I)
       }
     })
   }
   board(-105*pan);board(105-105*pan)
   if(pan<.97)dart(38-105*pan,43,1.11,-.54,R)
   if(t>.56){
     const u=part(t,.56,.824),v=part(t,.824,1),w=sin(v*tau*1.37)*(1-v)**2
     dart(38+83*(1-u),43-31*(1-u)-6*sin(PI*u),1.11,-.54+.32*(1-u)+.085*w,R,.114*w)
   }
 },
 // The covered jar is opaque. The glass jar reveals every marble getting
 // jolted off its seat, then landing one row at a time.
 p40(c,g,t){
   const {q,o,line,at,etch,inside,comb,streak,orb}=block(c,g,Y)
   for(let s of [-1,1]){
     const u=part(t,s<0?.028:.32,s<0?.64:.99)
     const h=sin(PI*u)**2,tilt=-s*.082*sin(2*PI*u)*h
     streak(50+24*s,92,23*(1-.26*h),2.7)
     at(50+24*s,91-11*h,tilt,1,1,()=>{
       const jar=[[-21,-8],[-21,-50],[-21,-59,-14,-58,-14,-63],[-14,-68],[14,-68],[14,-63],[14,-58,21,-59,21,-50],[21,-8],[21,-1,16,0,0,0],[-16,0,-21,-1,-21,-8]]
       q(jar,s<0?P:I,I,1.42)
       if(s<0){
         c.save();c.scale(.87,.963);c.translate(0,-2)
         q(jar,G,I,1.54)
         c.clip()
         for(let row=0;row<5;row++){
           for(let j=0;j<3;j++){
             const w=row*3+j,m=part(u,.19+.02*j,.83+.023*row)
             const b=sin(PI*m),a=w*8.46+b*(2.4+j*.36)
             const x=13*(j-1)+(row%2?1:-1)+1.1*b*sin(w*21)
             const y=-7-row*11.25-b*(9-row*1.24)
             at(x,y,a,1,1,()=>{
               o(0,0,7,7,P,I,1.04)
               q([[-6,2],[-2,-9,2,0,6,-2],[4,7,-2,-1,-6,2]],R,I,.65)
               for(let i=0;i<7;i++){const u=i*.73;etch(-6+u,2,-2+u,5.82,.84,I,2.39)}
             })
             o(x-2.55,y-3.57,1.44,.86,P,null,0,-.62)
           }
         }
         c.restore()
         line(-19.6,-49,-19.6,-8,I,.57)
         etch(-16,-50,-16,-21,1.26,P)
         etch(-13,-62,-8,-67,.89)
         for(let i=0;i<3;i++)o(0,-68-i*2,15.83,3,P,I,.87)
         o(0,-72,13.4,1.71,I)
         etch(-11,-72,12,-72,.52,P,-1.58)
       }else{
         inside(()=>{
           for(let i=0;i<13;i++){
             etch(-21+i*.81,-4,-6+i*.56,-54,.4+.14*sin(i*42),P,-2)
             etch(12+i*.72,-53+sin(i*7)*5,15+i*.54,-17+i*.68,.35,P,-2)
           }
         })
         q([[-22,-53],[-21,-59,-15,-63,-16,-67],[-24,-80,21,-80,16,-67],[16,-62,22,-56,22,-52],
           [15,-46,17,-56,10,-52],[5,-46,2,-56,-4,-52],[-9,-48,-12,-57,-16,-51],[-19,-49,-22,-53]],P,I,1.2)
         inside(()=>{
           comb(-25,-69,50,25,I,1.2,-.41,.53)
           for(let j=0;j<42;j++)etch(j-21,-63,1.26*(j-21),-74,.62)
         })
         for(let j=0;j<2;j++)line(-17,-64+j*1.3,17,-64+j*1.3,j?I:R,1.74)
         line(1,-64,4,-49,R,1.95)
         orb(4,-48,6.2,R);o(4,-48,3.97,3.97,null,V,.72)
         q([[2,-48],[4,-50],[6,-48],[4,-46]],V)
       }
     })
   }
 },
 // Equal denominations, an unequal response. Independent hanging pans keep
 // their plumb while the pointer and beam rock around the central trunnion.
 p60(c,g,t){
   const {q,o,line,at,etch,streak,orb,screw}=block(c,g,P)
   const a=-.144-.342*cos(t*tau)-.055*sin(t*tau*2)
   streak(50,92,39,4.55)
   o(50,93,21,5.4,I)
   o(50,91,20.1,4.15,P,I,1.12)
   o(50,90,17.23,3.66,I)
   at(50,27,0,1,1,()=>{
     q([[-17,62],[-3,60,-3,53,-3,47],[-2,-8],[2,-8],[3,47],[3,53,3,60,17,62],[17,67,-17,67,-17,62]],I)
     for(let j=0;j<11;j++){
       etch(-15+j*2.61,62,-2+j*.327,53,.55,P,1.25)
       if(j%2)etch(-2+j*.4,-4,-1.6+j*.42,48,.56,P)
     }
     for(let [y,r] of [[55,3.8],[48,3.63],[-10,3.6],[-6,2.8],[7,2.4]])orb(0,y,r,P)
     at(0,0,a,1,1,()=>{
       q([[-32,0],[-25,-2,-11,-4,-7,-2],[0,-6,7,-2],[11,-4,25,-2,32,0],[26,2,17,0,8,1],
         [0,5,-8,1],[-16,0,-28,2,-32,0]],I,I,1.13)
       for(let s of [-1,1])at(0,0,0,s,1,()=>{
         etch(4,-1,31,-.43,.69,P,-2)
         o(32,0,2.11,2.11,P,I,.98)
       })
       q([[-1,-1],[0,-19],[1,-1]],V,I,.56)
     })
     screw(0,0,3.2)
     for(let s of [-1,1]){
       const b=-.065*sin(t*tau*2+.41)
       at(32*s*cos(a),32*s*sin(a),b,1,1,()=>{
         for(let m of [-1,1])at(0,0,m*.379,1,1,()=>{
           for(let j=0;j<13;j++){
             o(0,1.4+j*2.71,j%2?.74:.42,1.83,null,I,.69)
           }
         })
         at(0,32,-b*.52,1,1,()=>{
           q([[-15,0],[-11,13,11,13,15,0]],I,I,.89)
           o(0,0,15,3.26,I,P,.81)
           o(0,0,15.5,3.81,null,I,.81)
           for(let i=0;i<14;i++)etch(-13+i*1.97,3,-10+i*1.54,6+2*sin(i*PI/13),.43,P,.42)
           o(0,.3,9.9,2.5,G,I,.94)
           for(let j=0;j<14;j++)line(1.36*j-8.7,-2,1.36*j-8.7,.93+sin(j*PI/14),I,.42)
           o(0,-2.9,10.05,4.83,G,I,.86)
           o(0,-2.9,8.55,3.88,null,I,.3)
           line(-3.67,-3.1,3.67,-3.1,I,1.11)
           if(s>0)line(0,-5.32,0,-.91,I,1.23)
         })
       })
     }
   })
 },
 // Closing in on a fork in the line. Ties accelerate towards the camera
 // according to reciprocal depth. Sea and sky travel at a slower rate.
 p64(c,g,t){
   const {q,o,line,rect,at,etch,inside,comb}=block(c,g,Y)
   const sway=sin(tau*t)
   rect(0,27,100,22,D)
   for(let j=0;j<10;j++){
     for(let i=0;i<8;i++){
       const x=15*i+6*sin(j*5+t*tau),y=28+j*1.69
       etch(x-12,y,x+7,y,.51+.06*j,P,.57*sin(j*11))
     }
   }
   // A distant lateen sail pitches against the coastal skyline.
   at(115-77*t,31+sin(tau*3*t),.074*sin(tau*3*t),1,1,()=>{
     q([[-8,-1],[7,-1],[5,1],[-6,1]],I)
     q([[-6,-2],[1,-13],[1,-2]],P,I,.46)
     q([[2,-11],[6,-2],[2,-2]],R,I,.46)
     line(1,-14,1,-1,I,.43)
     for(let j=0;j<3;j++)etch(3-j*4,2+j,13-3*j,2+j,.42,P)
   })
   function cypress(x,y,h){
     q([[x-1,y],[x-2,y-h*.46,x+.34*sway,y-h],[x+3,y-h*.4,x+1,y]],I)
     etch(x-1.16,y-2,x,y-h*.85,.26,P)
   }
   function house(x,y,s,steeple){
     at(x,y,0,s,s,()=>{
       rect(-5,-6,10,6,P,I,.55)
       rect(1,-6,4,6,I)
       q([[-6,-6],[-3,-9],[3,-9],[6,-6]],R,I,.67)
       for(let i=0;i<3;i++)line(-4+2*i,-4,-4+2*i,-3,I,.94)
       if(steeple){
         rect(-3,-15,4,10,P,I,.72)
         q([[-3,-15],[-1,-21],[1,-15]],I)
         o(-1,-13,.71,.85,I)
         line(-2,-10,-2,-6,I,.35)
         line(-1,-20,-1,-23,I,.5);line(-2,-22,0,-22,I,.45)
       }
     })
   }
   for(let [x,y,h] of [[3,23,10],[7,22,13],[39,23,11],[41,26,14],[46,26,9],[49,29,9]])cypress(x,y,h)
   for(let [x,y,s,b] of [[16,20,.87],[26,20,.79,1],[32,23,.91],[10,24,.87],[19,26,1.2],[37,27,1]])house(x,y,s,b)
   q([[-1,24],[9,21,22,23,26,24],[37,20,53,26,56,34],[68,36],[71,41],[-2,45]],I,I,1.3)
   for(let i=0;i<80;i++){
     const x=i*.74,y=23+x*x*.00286+1.45*sin(i*.193)
     etch(x-4,y+3+frac(i*.47)*5,x,y,.32+frac(i*.611)*.81,P,1.55)
   }
   q([[-2,33],[27,23,51,44,71,41],[83,36,90,40,102,36],[102,102],[-2,102]],G,I,1.35)
   inside(()=>{
     for(let i=0;i<330;i++){
       let x=frac(sin(i*84.13)*1321.31)*103,y=32+frac(sin(i*73.7)*8293)*71
       const w=1.5+12*frac(i*.152)
       etch(x,y,x+w,y-3.2,.32+1.04*frac(i*.716),I,.98)
     }
     comb(0,62,102,54,I,1.34,-.65,.79)
     for(let k=1;k<8;k++){
       const u=frac(k/7+t)
       for(let m of [-1,1]){
         const x=50+m*(29+22*u),y=53+46*u
         for(let j=0;j<15;j++){
           const z=frac(j*.45)
           etch(x+m*j*.78,y,x+m*(5*z+j*.87),y-12*z-1,1.34,I,3*m)
         }
       }
     }
   })
   // A single bed and set of sleepers in the foreground. Each switch rail
   // curves into the same track and the outer faces meet tangentially.
   const p=(sign,u,d)=>{
     const split=64*max(0,1-u/.79)**2
     return [50+sign*split+d*(3.3+u*18.65)+sway*(6.8*u*(1-u)),36+u*66]
   }
   function band(sign,a,b,f,w){
     const poly=[]
     for(let j=0;j<=40;j++)poly.push(p(sign,j/40,a))
     for(let j=40;j>=0;j--)poly.push(p(sign,j/40,b))
     q(poly,f,I,w)
   }
   for(let sign of [-1,1])band(sign,-1.49,1.49,I,.64)
   for(let j=37;j>=0;j--){
     const u=1.3/(1+(j-4*t)*.15)-.21
     if(u<.032 ||u>1.09)continue
     const v=u+.055*(u+.33)**2
     for(let sign of [-1,1]){
       const tie=(z,d)=>p(sign,z,d)
       const a=tie(u,-1.34),b=tie(u,1.34),c0=tie(v,1.34),d=tie(v,-1.34)
       q([a,b,c0,d],P)
       for(let i=0;i<24;i++)etch(...tie(u,i*.11-1.22),...tie(v,i*.11-1.31),.44+.31*sin(i*41))
       if(u>.8)break
     }
   }
   for(let sign of [-1,1])for(let m of [-1,1]){
     band(sign,.91*m,1.16*m,P,.74)
     for(let i=0;i<12;i++){
       const z=i/13
       etch(...p(sign,z,m*1.09),...p(sign,z+.065,m*1.02),.36)
     }
   }
 },
 // The open door is projected from its hinge. As one closes others further
 // down the corridor swing towards us, each revealing another choice.
 p65(c,g,t){
   const {q,o,rect,at,etch,orb}=block(c,g,D)
   const van=[81,52],leaves=[]
   q([[0,100],[78,52],[100,96],[100,100]],P)
   for(let j=0;j<18;j++)etch(5+j*4,99,78,52,.38)
   for(let j=0;j<7;j++){
     const s=.665**j,X=van[0]*(1-s)+s*26,Y=van[1]*(1-s)+s*8
     const a=1.647-.984*windowAt(frac(t-j*.089),.003,.207,.223,.442)
     const depth=sin(a),x=67*cos(a)-16*depth
     const y=-5.9*depth
     at(X,Y,0,s,s,()=>{
       rect(-3,-3,75,87,P,I,1.18)
       rect(1,1,67,83,I,I,.79)
       rect(2,1,64,79,D)
       for(let z=0;z<4;z++){
         etch(66.5+z*1.26,-2,66.5+z*1.26,84,.6)
         etch(-3,-2+z*.92,72,-2+z*.92,.51)
       }
       q([[1,84],[67,78],[67,84]],I)
       q([[1,80],[65,77],[65,82],[1,84]],P)
       for(let z=0;z<6;z++)etch(5,78+z*.77,50+sin(z*13)*14,78+z*.77,.38)
     })
     leaves.unshift(()=>at(X,Y,0,s,s,()=>{
       // Project the raised panels by bilinear interpolation in door space.
       const p=(u,v)=>[u*x,82*v+y*u*(1-2*v)]
       const panel=(u,v,r,b,f,w)=>q([p(u,v),p(r,v),p(r,b),p(u,b)],f,I,w)
       const colour=[R,G,A,R,G,P][j%6]
       q([[x,y],[x+3*depth,y+1],[x+3*depth,81-y],[x,82-y]],I)
       etch(x+depth,y+1,x+depth,81-y,.84,colour)
       panel(0,0,1,1,colour,1.3)
       if(abs(x)>2){
         for(let k=0;k<2;k++){
           const h=.074+.473*k
           panel(.13,h,.88,h+.36,colour,.89)
           panel(.18,h+.024,.81,h+.34,colour,.48)
           for(let z=0;z<9;z++){
             const f=z/9
             etch(...p(.18+f*.64,h+.031),...p(.18+f*.64,h+.17*frac(z*.827)),.33)
           }
         }
         for(let z=0;z<103;z++){
           let u=frac(sin(z*137.81)*316),v=frac(sin(z*71.13)*935)
           etch(...p(u,v),...p(u+.013,min(1,v+.063)),.33)
         }
         q([p(0,1),p(1,1),[x+23,88],[47,83]],I)
         const [kx,ky]=p(.81,.5)
         o(kx,ky,2.4,3.57,I)
         orb(kx+1.36*depth,ky,2.39,P)
       }
     }))
   }
   for(const draw of leaves)draw()
 },
 // A lever throws the points. Both rails and sleepers are evaluated on the
 // same spline; its tangent changes with the moving switch rod.
 p67(c,g,t){
   const {q,o,line,rect,at,etch,streak,orb,screw}=block(c,g,P)
   const u=windowAt(t,.124,.346,.563,.811),v=windowAt(t,.17,.398,.625,.859)
   // Fixed stock rails, with a moving pair of points and a small
   // semaphore coupled to the lever. The far track never bends.
   const p=(s,d,dir)=>{
     const spread=37*max(0,1-s/.62)**1.62
     const center=75-10*s-6*s*s-9*sin(tau*s+.26)*(1-s)
     return [center+dir*spread+d*(3+24*s),-3+107*s]
   }
   function band(a,b,f,w,dir,end=1){
     const poly=[]
     for(let j=0;j<=46;j++)poly.push(p(end*j/46,a,dir))
     for(let j=46;j>=0;j--)poly.push(p(end*j/46,b,dir))
     q(poly,f,I,w)
   }
   for(let dir of [-1,1])band(-1.12,1.12,I,1.33,dir)
   for(let dir of [-1,1])for(let j=0;j<27;j++){
     const z=j/26,h=.005+.071*z**1.18,b=1.25+.106*sin(j*4)
     if(dir===1&&z*z>.62)break
     const tie=(s,d)=>p(s,d,dir)
     q([tie(z*z,-b),tie(z*z,b),tie(z*z+h,b),tie(z*z+h,-b)],P,I,.64)
     for(let i=0;i<33;i++){
       const d=-1.25+i*.0773
       etch(...tie(z*z,d),...tie(z*z+h,d-.092),.27+.17*frac(j*.68+i*.38))
     }
     etch(...tie(z*z+h*.35,-1.18),...tie(z*z+h*.36,1.18),.32)
   }
   for(let dir of [-1,1])for(let s of [-1,1]){
     band(s*.64,s*.91,P,1.25,dir,s===dir?1:.464)
     for(let i=0;i<(s===dir?44:20);i++){
       const z=i/44
       etch(...p(z,s*.764,dir),...p(z+.019,s*.71,dir),.41)
     }
   }
   // Each inner blade rotates around its heel. One bears against the
   // outer rail, the opposite point stands clear.
   const [x,y]=p(.644,-.78,-1)
   const dx=7*(v-.5)
   line(28+dx,75,x+28+dx,y,I,3.6);line(28+dx,74,x+28+dx,y-.7,P,.85)
   for(let dir of [-1,1]){
     const [X,Y]=p(.46,-dir*.76,dir)
     const [A,B]=p(.651,-dir*.54,dir)
     q([[X-2,Y],[X+2,Y],[A+dx,B+2]],P,I,.82)
     screw(A+dx,B,1.28)
   }
   // Enamel signal arm. Both bands are painted in the rotated local frame.
   at(24,17.45,0,1,1,()=>{
     streak(1,11,9,1.78)
     q([[-1.74,11],[-1.36,-13],[1.36,-13],[1.74,11]],P,I,.91)
     for(let j=0;j<16;j++)etch(-1,10-1.44*j,.03,8.54-1.44*j,.44)
     etch(-1,10,-1,-13,.67)
     rect(-3,7,6,3,I)
     line(-2.31,7.94,2.31,7.94,P,.58)
     o(0,-13,2.41,2.42,I)
     o(-.57,-13.5,.83,.86,P)
     at(0,-8,-1.03*v,1,1,()=>{
       rect(-20,-2.21,21,4.42,R,I,.93)
       rect(-17,-1.83,3.6,3.7,P)
       screw(0,0,1.3)
     })
   })
   at(25,73,-.181,1,1,()=>{
     streak(0,9,24,4)
     rect(-20,3,39,7,I,I,1)
     q([[-20,3],[-15,-2],[22,-2],[19,3]],P,I,.95)
     q([[-20,3],[-14,-2],[-14,5],[-20,10]],P,I,.85)
     for(let i=0;i<21;i++)etch(-14+i*1.59,4,-15+i*1.59,9,.39,P)
     q([[-14,0],[-14,-18,15,-18,15,0]],I,I,.96)
     for(let i=0;i<9;i++)etch(-13+i*.41,-1,12-i*.37,-1,.47,P,-22+.55*i)
     at(0,0,-.211+.928*u,1,1,()=>{
       q([[-3.5,-3],[-2.3,-37],[2.3,-37],[3.5,-3]],P,I,1.15)
       for(let j=0;j<7;j++)etch(-3+j*.64,-4,-2+j*.47,-36,.86-.105*j)
       orb(0,-37,7.97,R)
       etch(-6,-40,1,-43,.52,P,-2.42)
     })
     q([[-10,2],[-8,-10,8,-10,10,2]],P,I,1)
     q([[-8,2],[-6,-8,7,-8,9,2]],I)
     screw(.5,-.91,1.96);screw(15,1,1.19);screw(-14,1,1.19)
   })
 },
 // A receding row pivots into each neighbour. The final, vermilion tile
 // breaks the chain. The rebound travels the other way down the line.
 p69(c,g,t){
   const {q,o,line,at,etch,inside,comb,streak}=block(c,g,'#ee4518')
   const phase=frac(t+.4)
   function pips(k,y,f){
     const points=[]
     if(k&1)points.push([0,0])
     if(k>=2)points.push([-5,6],[5,-6])
     if(k>=4)points.push([-5,-6],[5,6])
     if(k===6)points.push([-5,0],[5,0])
     for(let [x,h] of points)o(x,y+h,2.57,2.57,f)
   }
   for(let j=7;j>=0;j--){
     const d=1/(1+.28*j),x=83-31*j*d,y=90-19*j*d
     const angle=j ? .464*windowAt(phase,.048*(7-j),.048*(7-j)+.104,.55+.042*j,.69+.042*j):0
     streak(x-6*d,y+2,23*d,2.8*d)
     at(x,y,0,d,d,()=>{
       // Two sloping axes define the depth vector of a tile's narrow side.
       c.transform(1,-.25,-sin(angle),1.119*cos(angle),0,0)
       const f=j?I:R
       q([[-12,0],[-19,-3],[-19,-66],[-12,-63]],P,I,1.25)
       inside(()=>comb(-20,-68,11,70,I,1.36,-.25,.46))
       q([[-19,-66],[6,-66],[12,-63],[-12,-63]],P,I,1.11)
       etch(-17,-64.5,6,-64.4,.56)
       q([[-12,-1],[-12,-61],[-12,-63,-10,-63],[10,-63],[12,-63,12,-61],[12,-2],[12,0,10,0],[-10,0],[-12,0,-12,-1]],f,I,1.35)
       inside(()=>{
         if(!j)comb(-15,-67,32,75,I,1.15,-.33,.47)
         for(let i=0;i<47;i++){
           const a=frac(i*.741)*22-11,b=-frac(i*.602)*63
           etch(a,b,a-.6,b+2,.28,P)
         }
       })
       line(-10,-31,10,-31,P,1.54)
       pips(j?1+j%6:1,-47,P)
       pips(j?1+(j+2)%6:1,-15,P)
       etch(-11,-62,-11,-3,.56,P)
       etch(-10,-61,9,-61,.46,P)
     })
   }
 },
 // A Bourdon dial hunts past both readings. The brass hand and its
 // counterweight are fixed to one axle.
 p75(c,g,t){
   const {q,o,line,at,etch,orb,screw,cloud}=block(c,g,B)
   const a=.992*cos(tau*t+.77)+.179*sin(3*tau*t)
   at(50,54,0,.979,.965,()=>{
     o(0,-50,10.65,3.73,P,I,1.58)
     q([[-6,-42],[-5,-50],[5,-50],[6,-42]],I)
     for(let i=0;i<7;i++)etch(-5+i*1.34,-49,-5+i*1.34,-42,.66,P)
     o(-2,2,45,45,I)
     for(let j=0;j<103;j++)at(-2,2,j*.031,1,1,()=>etch(-44.2,0,-38,-3,.52,P))
     o(0,0,44,44,R,I,1.41)
     o(0,0,42,42,null,I,.5)
     for(let j=0;j<128;j++){
       const z=j*tau/128
       at(0,0,z,1,1,()=>etch(42.64,0,43.12,2.14,.42,cos(z+.69)>.22?I:P))
     }
     o(0,0,39.62,39.62,P,I,1.54)
     o(0,0,37.8,37.8,null,I,.51)
     for(let i=0;i<106;i++){
       if(i>=37&&i<69)continue
       let b=(i/106)*tau
       at(0,0,b,1,1,()=>{
         const major=!(i%5)
         line(0,-37.71,0,major?-30.31:-34.63,I,major?.87:.38)
       })
     }
     for(let i=0;i<20;i++){
       const z=(i-9.5)*.074
       at(0,0,z,1,1,()=>etch(0,36,0,27+4*frac(i*.31),.48))
     }
     at(21,-.4,.22*sin(t*tau),1,1,()=>{
       for(let i=0;i<16;i++)at(0,0,i*tau/16,1,1,()=>q([[8,-.98],[13,0],[8,.98]],I))
       o(0,0,6.92,6.92,G,I,1.13)
       for(let i=0;i<5;i++)etch(-5,2+i*.51,4,4+i*.4,.37,I,2.61)
     })
     cloud(-20,1,.73)
     for(let i=0;i<5;i++){
       const z=frac(t+.38*i)
       etch(-26+i*2.95,8+6*z,-28+i*2.95,12+6*z,1.14*sin(PI*z))
     }
     at(0,5,a,1,1,()=>{
       q([[-1.7,6],[-1,-22],[-2.66,-21],[0,-34],[2.66,-21],[1,-22],[1.7,6]],R,I,.93)
       o(0,7,4.17,4.17,R,I,.95)
     })
     orb(0,5,4.37,R)
     screw(0,5,1.48)
   })
 },
}
