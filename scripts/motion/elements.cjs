// The natural world. All measurements are in plate coordinates, including
// the taper of individual cuts. No part of a previous frame is sampled.
const {ink:K,milk:W,gold:Y,red:R,part,ease,tau,wave}=require('./ink.cjs');
const {cos,sin,abs,sqrt,PI,pow,max,min,hypot}=Math;
const blue='#a8d8ed', deep='#004850', sea='#007776', flame='#ff4a19';
const mod=x=>x-Math.floor(x);
const seed=i=>mod(sin(i*812.18+45.1)*22372.8);
const range=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/n)};
const smooth=(t,a,b)=>ease(part(t,a,b));
const unit=t=>.5-.5*cos(t*tau);
function studio(c,g,color){
 c.fillStyle=color;c.fillRect(-2,-2,104,104);
 const {cut,stroke,oval}=g;
 function place(x,y,a,s,run,h=s){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,h);run();c.restore();
 }
 // A gouge enters point first, widening through the middle of the cut.
 function gouge(x,y,u,v,b=.4,col=K,bend=0){
  const d=hypot(u-x,v-y)||1,n=(y-v)/d,m=(u-x)/d;
  const x0=(x+u)*.5+n*bend,y0=(y+v)*.5+m*bend;
  cut([[x,y],[x0+n*b,y0+m*b,u,v],[x0-n*b,y0-m*b,x,y]],col);
 }
 function hatch(x,y,w,h,n,col,slant=0,weight=.45){
  range(n,(i,u)=>{
   const X=x+w*(u+.23*seed(i+3)/n),Y0=y+h*seed(i)*.19;
   gouge(X,Y0,X+slant,y+h*(.66+.34*seed(i+8)),weight*(.6+seed(i+24)),col,.16);
  });
 }
 function clip(run){c.save();c.clip();run();c.restore()}
 return {place,gouge,hatch,clip,cut,stroke,oval};
}
function p2(c,g,t){
 const {cut,oval,gouge,hatch,place}=studio(c,g,W),a=t*tau;
 range(9,(i,u)=>{
  const x=9.4+10.15*i,y=94,first=i===0||i===8;
  const light=first?1:wave((t-.05-i*.076)/.32)**.72;
  const d=first?32:41+sin(i*2)-3*light;
  place(x,y,.018*cos(6*i+1),1,()=>{
   range(6,j=>gouge(-5,seed(j+i*3)*2,9,-1+seed(6+j)*1.6,.68));
   cut([[-2,0],[-2.55,d-93],[2.7,d-93],[2,0]],K,K,.48);
   cut([[-1.9,-.3],[-2,d-89],[.4,d-90],[.82,-.55]],W);
   hatch(-1.85,-5,2.5,d-86,5,K,.24,.28);
   hatch(1.2,-1,.73,d-92,2,W,.2,.2);
   gouge(-1.65,-1,-.65,d-91,.52);
  });
  oval(x,d,4.2,6.5,K,K,.45);
  place(x,d,0,1,()=>{
   if(light>.001) {
    const w=a+i*1.11,s=i>4?-1:1;
    place(0,0,0,s*light*(first?1:.78),()=>{
     // The outer and inner flame have separate travelling waves.
     for(const [sc,col] of [[1,R],[.65,flame],[.46,W]]){
      const q=w+sc,h=24+3*cos(3*w+sc),sway=5*sin(q),lobe=2*sin(2*q);
      place(0,-1,0,sc,()=>{
       cut([[-3,1],[-15,-8,-5+sway,-15,1+sway,-h*.7],[5+sway,-h*.88,sway,-h],[10+sway,-h*.78,3+lobe,-11,5+lobe,-12],[6+lobe,-13,6+lobe,-16],[10+lobe,-12,11,0,3,2]],col);
       gouge(-7,-4,-3+sway,-15,.48,W,-1.4);
      });
     }
     range(4,j=>{
      const f=mod(2*t+.25*j+.02*i),X=sin(w+j)*8;
      gouge(X,-11-f*21,X+1,-11-f*21-4*wave(f),1.4*wave(f),R,.6);
     });
    },light);
    oval(0,.8,4.3,5.8,K);
   }
   range(24,j=>{
    const X=seed(73*j+i)*6.3-3.15,D=sqrt(1-(X/4.2)**2),y=-5.5*D+seed(24*j+i)*6;
    gouge(X,y,X-.65,y+1.35,.55,light>.36?(j%4?R:Y):W,.2);
   });
   gouge(-3.8,-1,-.7,-5.65,.95,first?R:W,-1.4);
  });
 });
}
function leaf(p,x,y,a,s,mirror=1){
 const {place,cut,gouge}=p;
 place(x,y,a,s,()=>{
  cut([[0,0],[3,-15,12,-17,25,-15],[15,-13,18,-2,0,0]],K,K,.75);
  p.clip(()=>{
  gouge(0,0,24,-15,1.15,W,-7);
  range(13,(i,u)=>{
   const X=1+u*17,y=-13.6*(1-(1-u)**2);
   gouge(X,y,X+1.8,y-(1-u)*5-.8,.62,W,-.9);
   gouge(X+1,y+1,X+4.8,y+1.6+1.6*sin(4*u),.85,W,1.1);
  });
  });
 },s*mirror);
}
// A poppy has an outer whorl behind the seed head, shorter petals in
// front, and an independently flexing fan of stamens.
function poppy(p,x,y,a,s,open){
 const {place,cut,oval,gouge}=p;
 place(x,y,a,s,()=>{
  function petal(theta,w,h,side){
   place(0,0,theta,1,()=>{
    const pts=[[0,.4],[-.75*w,-.14*h,-1.24*w,-.7*h,-w,-.84*h]];
    range(19,(j,u)=>pts.push([(u*2-1)*w,-h*(.84+.17*sin(PI*u)+.022*seed(j+side))]));
    pts.push([w,-.84*h],[w*1.15,-h*.52,w*.69,-.16*h,0,0]);
    cut(pts,R,K,.94);
    p.clip(()=>{
     range(40,(i,z)=>{
      const v=z*2-1,X=v*w,Y=-h*(1.04-v*v*.17),b=side*3+v*w*.23;
      const l=.2+.53*seed(i+side*11);
      gouge(v,-1,X*1.15,Y*l,1.04+seed(i)*.85,K,b);
      gouge(X,Y,X*.55,Y*(.51+.38*seed(i+5)),.48+seed(i)*.34,K,b*.3);
      gouge(X,Y*.96,X*.72,Y*(.72+.23*seed(i+12)),.61,flame,.4);
      oval(X*.85,Y*(.56+.32*seed(i+35)),.19,.37,K);
     });
    });
   });
  }
  for(let i=-1;i<=1;i++)petal(i*(.35+open*.61)+.08,17+open*4,40-abs(i)*4+3*open,i+2);
  oval(0,-7,12,6,K);
  range(18,(i,u)=>{
   const theta=(u-.5)*2.7+.08*cos(a*13+i),len=13+seed(i)*6;
   const X=sin(theta)*len,Y=-cos(theta)*len-3;
   gouge(0,-2,X,Y,.71,W,.55);
   oval(X,Y,.94,1.45,W,K,.25,theta);
  });
  oval(0,-7,6,6,W,K,.7);
  range(7,(i,u)=>gouge(0,-13,12*u-5,-5,1.5,K,(.5-u)*6));
  for(const i of [-1,1])petal(i*(.53+open*.69),12,22+12*open,i+6);
  // lip folds towards the viewer
  place(0,-1,0,.75+.25*open,()=>{
   cut([[-35,-16],[-27,-25,-22,-11,-1,-12],[18,-11,25,-26,34,-19],[27,-17,18,4,0,3],[-21,4,-24,-13,-35,-16]],R,K,.95);
   p.clip(()=>range(55,(i,u)=>{
    const X=(u-.5)*62,V=X*X/98;
    gouge(X*.41,5,X,-10-V+seed(i)*10,1.15,K,-X*.18);
    gouge(X,-12-V,X*.77,-5-V+seed(i)*3,.38,K,-.5);
   }));
  },1.5-open*.56);
 });
}
function p3(c,g,t){
 const p=studio(c,g,sea),{place,cut,oval,gouge,stroke,hatch}=p,a=t*tau;
 range(41,(i,u)=>{
  const h=5+30*seed(i*2)**2,x=u*106-2,v=sin(a+x*.05);
  stroke([[x,103],[x+.4*v,103-h*.5],[x+v*h*.13,103-h]],K,.35+h/60);
  place(x+v*h*.13,103-h,.24*v,.09+h*.025,()=>{
   range(3,j=>oval((j-1)*4,-2.2,3.6,5,K,null,0,(j-1)*.91));
   gouge(0,0,-3,-6,.42,sea);gouge(0,0,4,-6,.4,sea);
  });
 });

 const open=.15+.83*unit(t+.42),X=50+6*sin(a),y=54+6*(1-open);
 const base=106;
 cut([[50,base],[40,y+12,X,y+2,X-2,y],[X+2,y],[X-.4,y+11,44,y+14,55,base]],W,K,1);
 range(24,(i,u)=>{
  const v=(1-u)**2,xx=v*X+2*u*(1-u)*39+51*u*u,yy=y+u*(base-y);
  gouge(xx-1,yy,xx+1.34,yy-1,.64);
 });
 poppy(p,X,y,.18*sin(a+.32),1.12,open);
}
// A different flower for the rewards plate. Corrugated petals
// fan out of a folded bud as new coins dislodge the ones at the top.
function p54(c,g,t){
 const p=studio(c,g,Y),{oval,cut,place,gouge,hatch,clip}=p;
 const a=t*tau,k=unit(t+.49),bloom=.08+.92*k,height=19+29*k;
 const X=50+7*sin(a),H=80-height,tip=.2*sin(a+.6);
 mound(p,67,4);
 cut([[48,79],[43,55+16*(1-k),X-3,H],[X+1,H],[46,57+15*(1-k),52,78]],W,K,1);
 range(13,(i,u)=>gouge(47+u*(X-49),73-u*(height-10),49+u*(X-49),72-u*(height-10),.51));
 place(48,69,-.07+.49*(1-k),1,()=>leaf(p,0,0,.04,.6+.76*k));
 place(48,65,-.34+.36*k,-1,()=>leaf(p,0,0,0,.5+.67*k),1);
 place(X,H,tip,1+.37*k,()=>{
  const petal=(i,n,layer)=>{
   const phi=(i/(n-1)-.5)*(.64+bloom*(layer?3.74:3.26)),len=24+4.5*cos(phi*2)+2*layer;
   place(0,0,phi,1,()=>{
    cut([[0,1],[-10,-5,-14,-17,-4,-len+4],[-1,-len,0,-len+2],[3,-len-2,5,-len+1,6,-len+4],[15,-16,8,-5,0,1]],R,K,.86);
    clip(()=>{
     range(23,(j,u)=>{
      const Z=23*u-11,dir=Z*.6;
      gouge(0,.5,Z,-len*(.19+seed(i*3+j)*.7),.43+seed(j)*.56,K,-dir);
      gouge(Z*.69,-len*(.87+.24*seed(j)),Z*.74,-len*(.5+.42*seed(j+3)),.5,K,dir*.41);
      gouge(Z*.41,-len*.93,Z*.69,-len*(.74+.14*seed(j)),.54,flame,dir*.37);
      oval(.82*Z,-len*(.55+.29*seed(j)),.19,.39,K);
     });
    });
   });
  };
  range(6,i=>petal(i,6,0));
  oval(0,-4,10,7,K);
  range(18,(i,u)=>{
   const phi=(u-.5)*1.84,h=9+seed(i)*8,x=sin(phi)*h,y=-cos(phi)*h;
   gouge(0,-2,x,y,.84,Y,-.5);
   oval(x,y,1.03,1.5,W,K,.48,phi);
  });
  place(0,0,0,.83,()=>range(5,i=>petal(i,5,1)),1.02-.7*bloom);
  cut([[-7,-3],[0,0,6,-3],[2,3,0,4],[-5,2,-7,-3]],K);
  gouge(-5,-1,1,3,.5,W,1.5);
 },1);
 for(const sign of [1,-1]){
  const f=mod(t+.23+(sign>0?.47:0));
  coin(p,50+sign*(4+28*f),73-13*wave(f)+10*f*f,7,sign*3*f,.14+.39*abs(cos(f*7)));
 }
 mound(p,79,4);
}

function p7(c,g,t){
 const p=studio(c,g,blue),{place,oval,gouge,cut,clip,hatch}=p;
 range(9,i=>{
  const y=11*i+9;
  cut([[-3,y],[18,y-13,24,y+2,48,y-1],[69,y-4,76,y-10,104,y-6],[104,110],[-4,110]],W);
  range(64,(j,u)=>{
   const X=u*110-2,H=y+1.6+3*sin(u*9+i*.7)+2*seed(j);
   gouge(X,H,X+8,H-3,.22+.78*seed(i+j),j%4?blue:K,.44);
  });
 });
 // Two interleaved trails converge in the distance. Fresh prints fill
 // with powder in the wind before the next walker comes through.
 range(23,(i,u)=>{
  const f=(i+1)/23,X=80-92*f*f+6*sin(f*11)+(i%2?6:-6)*f,Y=f*f*90;
  const age=mod(t+.03*i+.09);
  const depth=smooth(age,0,.04)*smooth(age,1,.66);
  place(X,Y,.45+sin(f*10)*.33+(i%2?.34:0),(.12+.95*f)*depth,()=>{
   cut([[-2.9,0],[-5,-12,5,-11,3,0]],K);
   cut([[-2.8,.86],[2.8,.86],[2.9,6,-2.9,6,-2.8,.86]],K);
   hatch(-2,-6,4,5,7,W,1,.24);
  });
 });
 const u=mod(t+.04),lift=wave((u-.21)/.7)**2;
 const x=56+8*lift+8*sin(u*tau*2)*lift,y=74-20*lift;
 oval(51+5*lift,84,14+5*lift,2.8,K);
 range(18,(i,v)=>gouge(28+37*v,89,35+37*v,83,.66));
 place(x,y,.51-.92*lift+sin(16*u)*.37*lift,1.08,()=>{
  cut([[-11,8],[-11,-5],[-22,-14,-19,-27,-13,-26],[-10,-26,-9,-23,-8,-18],[-9,-38,17,-40,15,-17],[14,7]],R,K,1.06);
  clip(()=>{
   range(21,(i,v)=>{
    const X=v*35-19;gouge(X,-36,X-2,8,.72,K,-2);
    range(11,j=>gouge(X-1,-35+4*j,X,-34+4*j,.52,K));
   });
   cut([[-9,-24],[-6,-35,13,-40,16,-23],[12,-27,10,-24,8,-26],[5,-23,2,-26,-1,-26],[-5,-24,-5,-28,-9,-24]],W,K,.6);
   cut([[-20,-26],[-10,-29],[-9,-24],[-17,-20]],W,K,.5);
   hatch(7,10,9,-30,14,K,3,1.2);
  });
  cut([[-14,2],[-9,-3,13,-2,15,3],[14,14],[3,10,-8,10,-16,14]],R,K,1);
  range(11,(i,v)=>gouge(-13+27*v,1,-14+26*v,12-3*sin(PI*v),1.15,K,1));
  gouge(-14,12,13,11,1.1,K,-5);
 });
 range(69,i=>{
  const q=mod(t*(1+i%2)+seed(i*4)),X=mod(seed(i)+.22*q+.03*sin(t*tau+i))*110-6;
  oval(X,112*q-6,.47+seed(i)*.64,.88,'#fffff4',blue,.18);
 });
}
function cloud(p,x,y,s,t,dark=false){
 const {place,cut,oval,gouge,clip}=p;
 place(x,y,0,s,()=>{
  const lumps=[[0,-7,12],[-13,-3,10],[14,-2,10],[-22,3,7],[22,4,7],[-9,3,10],[7,4,10]];
  oval(0,1,23,8,dark?K:W);
  for(const [X,Y,r] of lumps){
   const a=X+t*tau,h=r*(1+.12*sin(a));
   // Split the contour into irregular lobes and open up the joins.
   const points=[];
   range(40,(i,u)=>{
    const theta=tau*u,L=h*(1+.046*sin(6*theta+a)+.031*cos(5*theta+X)+seed(i)*.027);
    points.push([X+L*cos(theta),Y+L*.86*sin(theta)]);
   });
   cut(points,dark?K:W,K,.43);
   clip(()=>{
    const col=dark?W:K;
    range(20,(i,u)=>{
     const theta=u*tau,rr=h*(.94+.12*seed(i));
     const L=X+cos(theta)*rr,V=Y+sin(theta)*rr*.84;
     const D=.13+.85*seed(i+X);
     if(theta<3.4||r===7||r===12||dark)
      gouge(L,V,X+rr*cos(theta+D),Y+.89*rr*sin(theta+D),h*.097,col,-rr*D*D*.35);
     if(theta>2.3||seed(i+X)>.47){
      const angle=theta+.11*sin(a);
      gouge(X+h*.71*cos(angle),Y+h*.61*sin(angle),X+h*.63*cos(angle+D),Y+.57*h*sin(angle+D),h*.056,col,-h*D*D*.23);
     }
    });
    if(!dark)range(28,(i,u)=>{
     const y0=Y+h*(-.17+seed(i)*1.07),x0=X+h*(2*u-1);
     gouge(x0,y0,x0-h*.68,y0+h*.37,.68+seed(i*2)*.65,K,-h*.09);
    });
   });
  }
 });
}
function p8(c,g,t){
 const p=studio(c,g,Y),{place,cut,gouge,stroke,oval}=p,a=t*tau;
 const burst=unit(t+.53)**2;
 cut([[11,66],[43,42],[46,38],[55,38],[66,49],[89,62],[72,85],[22,76]],K);
 range(13,(i,u)=>{
  const X=50+73*(u-.5),Y=60+seed(i)*12;
  cut([[45+u*11,38],[(X+51)*.5,53,X+2,Y],[X-2,Y-3],[49+u*4,43]],i%3?R:W);
 });
 range(22,(i,u)=>{
  const v=mod(t*2+seed(i)),X=50+v*(u-.5)*106,H=(21+seed(i*5)*25)*wave(v);
  gouge(X,43-H,X+(u-.5)*8,43-H-5*cos(v*PI),1.1,R);
  oval(X,43-H,1.23*wave(v),1.7*wave(v),K,null,0,5*v);
 });
 range(13,(i,u)=>{
  const X=50+(u-.5)*(12+burst*17),h=(.52+seed(4*i)*.51)*(1+burst);
  cut([[50,41],[X-.8*h,37-11*h,X-5*h,34-19*h],[X+5*h,35-12*h,X+1*h,36-9*h]],i%2?R:K);
  gouge(50,42,X,37-12*h,2.12,W,sin(i)*3);
 });
 range(6,i=>{
  const f=(5-i+mod(t*3))/6,s=.01+f*2.56;
  cloud(p,50-7*f*sin(a+f*3),37-f*76,s,t+f*.4);
 });
 // The paper buckles with each shock. Every column follows the page curl.
 for(const sign of [-1,1]){
  place(50,0,0,sign,()=>{
   const k=4*sin(a*2+sign)+sign*2;
   cut([[0,98],[13,87,29,91,49,95],[39,79+k,42,64+k,49,46+k],[28,49,12,56,0,67]],W,K,1.08);
   function column(start,end,j,w){
    const pos=x=>[x-6*wave(j/19)*x/47,68+(j*1.45)-x*.62+.0058*x*x+k*x/47+12*(j/19)**2*x/47];
    const [X,A]=pos(start),[L,B]=pos(end);
    cut([[X,A],[...pos((start+end)*.5),L,B],[L,B+w],[X,A+w]],K);
   }
   column(2,44,0,2.7);column(2,44,2,.43);
   for(let col=0;col<3;col++)range(14,j=>column(2+col*14,15+col*14-seed(j+col*3)*2,j+3,.64+seed(j)*.44));
   column(2+14*(sign+1),14+14*(sign+1),4,9);
  },1);
 }
}
function p15(c,g,t){
 const p=studio(c,g,blue),{place,gouge,oval,cut,stroke,clip,hatch}=p;
 const f=mod(t+.76),air=wave((f-.11)/.63),sway=sin(t*tau);
 oval(50,98,16,1.6,K);
 cut([[39,85],[61,85],[58,98],[42,98]],R,K,1);
 hatch(49,87,11,12,14,K,-2,1);
 oval(50,86,12,3.8,R,K,.83);oval(50,85,10.8,2.43,K);
 cut([[44,86],[50,60,38,58,26,55],[43,56,44,59,45,45],[51,60,52,55,54,40],[51,62,60,59,75,52],[57,64,52,61,56,86]],W,K,1.24);
 range(12,(i,u)=>gouge(44+12*u,87,47+5*u,56,.86,K,6*sin(PI*u)));
 range(14,(i,u)=>{
  const X=50+36*cos(u*tau),Y=53+13*sin(tau*u)+2*sin(u*tau*3)+1.6*air;
  const d=sin(t*tau+X)*2;
  cut([[48,72],[53,Y+4,X+d,Y],[X+1+d,Y+1],[53,Y+11,52,70]],K);
  cloud(p,X+d,Y,.43+.11*sin(i),t+u);
 });
 for(const j of [-1,0,1])cloud(p,50+18*j,41+5*abs(j)+air,.6,t+.1*j);
 // Mortarboard toss, perspective of the top plane and pendulous tassel.
 const H=35-17*air+1.4*sway;
 place(50+3*air,H+2*air,.07*sway+.28*sin(PI*air),1-.2*air,()=>{
  const pitch=sin(t*tau)*3+9*air;
  cut([[-46,-11],[0,-27+pitch],[46,-11],[0,5-pitch]],K,K,.8);
  gouge(-43,-11,0,-26+pitch,1,W);gouge(0,-26+pitch,45,-11,.64,W);
  cut([[-25,-7],[-17,-19,18,-19,25,-7],[26,7],[9,-3,-8,-3,-26,7]],K,K,.8);
  range(18,(i,u)=>gouge(-23,-7+14*u,22-14*seed(i),-11+14*u,.77,W,-15));
  const X=31+10*air;
  cut([[0,-11],[33,-17,X,-16,X,3],[X-2,3],[X-2,-14,27,-13,0,-11]],R,K,.5);
  place(X,3,-.21*sway-air*.43,1,()=>{
   oval(0,0,2.5,3,R,K,.7);
   cut([[-1,2],[-6,21, -4,22], [6,22],[1,2]],R,K,.78);
   range(5,j=>gouge(0,2,(j-2)*2.1,22,.76));oval(-.6,-.67,.63,.9,W);
  });
 });
}

function umbrella(c,g,t,sun){
 const p=studio(c,g,sun?sea:Y),{cut,place,stroke,gouge,clip,oval}=p,a=t*tau;
 const k=unit(t+.5),open=sun?1-.79*(1-k)**2:.88+.09*k;
 const x=(sun?37:50)+(sun?29:24)*sin(a),y=sun?14+9*(1-k):10;
 if(sun){
  range(40,(i,u)=>{
   const theta=tau*u+a*.2,h=i%2?39:23;
   cut([[x+10*cos(theta-.08),y+10*sin(theta-.08)],[x+h*cos(theta),y+h*sin(theta)],[x+10*cos(theta+.08),y+10*sin(theta+.08)]],W);
  });
  oval(x,y,11,11,W,Y,.68);
  range(9,(i,u)=>gouge(x-10*u,y+8-4*u,x+6,y+7-u*2,.41,Y,3));
 } else {
  cloud(p,x,y,.65,t,true);
 }
 const X=(sun?59:50)+(sun?5:9)*sin(a-.5),Y0=(sun?28:31),r=(sun?46:45)*open;
 const tilt=sun?.25+.08*sin(a):.21*sin(a-.21);
 const e=Y0+sqrt(57*57-r*r);
 // Intersect the falling drop with the rotated cubic of the outer rib.
 function impact(d){
  const sign=d<X?-1:1;
  let low=0,high=1,h=0;
  for(let i=0;i<9;i++){
   const u=(low+high)/2,v=1-u;
   const x=sign*r*(1.83*v*v*u+3*v*u*u+u*u*u);
   const y=(e-Y0)*(.21*v*v*u+2.01*v*u*u+u*u*u);
   h=x*sin(tilt)+y*cos(tilt);
   if(sign*(x*cos(tilt)-y*sin(tilt)+X-d)>0)high=u;else low=u;
  }
  return Y0+h+1.4;
 }
 if(!sun)range(14,(i,u)=>{
  const q=mod(t*3+u*5+seed(i)*.094),d=x+30*(u-.47);
  const h=impact(d),y1=16+(h-16)*q*q;
  cut([[d-1,y1],[d+.48,y1-4.3],[d+1.5,y1+2,d-1,y1+1]],K);
  const b=wave(q*3);
  if(q<1/3)for(const sign of [-1,1]){
   gouge(d,h,d+sign*q*17,h-5*b,.63*b,K,-sign*3*b);
   oval(d+sign*q*19,h-6*b,.54*b,.67*b,K);
  }
 });
 // A canopy with sprung meridional ribs. Each gore is drawn around
 // two ribs, with a scalloped hem that flattens when the canopy folds.
 place(X,Y0,tilt,1,()=>{
  const h=e-Y0;
  stroke([[0,-5],[0,59]],K,2.8);gouge(-.44,-4,-.63,60,1.22,W);
  cut([[-2,54],[-2,58],[-2,66,-9,66,-9,59],[-9,56],[-12,56],[-12,60],[-12,70,2,70,2,59],[2,54]],W,K,1.12);
  gouge(-11,58,-4,66,1,K,6);
  for(const sign of [1,-1]){
   if(sign<0){
    stroke([[0,5],[0,56]],K,2.6);gouge(-.44,5,-.52,60,1.2,W);
   }
   range(7,(i,u)=>{
    const A=-cos(u*PI),B=-cos((u+1/7)*PI),X=A*r,Z=B*r,H=h+sign*open*7*sin(u*PI),V=h+sign*open*7*sin((u+1/7)*PI);
    cut([[0,0],[X*.61,H*.07,X,H*.67,X,H],[(X+Z)/2,(H+V)/2-9*open,Z,V],[Z,V*.67,Z*.61,V*.07,0,0]],sign>0?K:R,K,.8);
    clip(()=>{
     range(18,(j,v)=>{
      const M=X+v*(Z-X),L=H+v*(V-H);
      if(sign>0)gouge(M*.82,L*.56,M,L,.85*open,sun?W:R,-M*.071);
      else {
       const D=seed(j+4*i)*.45;
       gouge(M*.22,L*.08,M,L*(.55+D),.55*open,K,-M*.33);
       gouge(M,L+1,M*.88,L*(.71+D/2),open,K,M*.13);
       gouge(M*.43,L*.23,M*.78,L*.49,.51,flame,-M*.055);
      }
     });
    });
   });
  }
  gouge(0,0,-r*.35,h*.16,.6,W,r*.036);
 });
}
function p30(c,g,t){umbrella(c,g,t,false)}
function p68(c,g,t){umbrella(c,g,t,true)}
function p35(c,g,t){
 const {cut,oval,stroke,gouge,place}=studio(c,g,W),a=t*tau;
 range(35,(i,u)=>{
  const X=seed(3*i)*99,Y=seed(5*i+4)*100,r=.96+seed(i)*2+sin(a*2+u*tau)*.5;
  place(X,Y,0,r,()=>{
   range(4,j=>gouge(cos(j*.79)*1.34,sin(j*.79)*1.34,-cos(j*.79)*1.34,-sin(j*.79)*1.34,.45,K));
  });
 });
 const vanish=unit(t)**3;
 function star(i,j,h){
  let [x,y]=j;
  const flip=sin(a*2-x*.074),tail=sin(a*2+.44);
  const X=x-.002*flip*flip*(x-43)**2+tail*2,Y=y+5*flip+(x-45)*.088*tail;
  return [X+(seed(x+y*2)*94+3-X)*h,Y+(seed(x*5+y*23)*91+4-Y)*h];
 }
 const points=[
  [5,50],[11,44],[21,38],[33,33],[40,28],[47,25],[57,22],[53,30],[55,36],
  [61,39],[67,43],[73,46],[84,36],[94,31],[90,42],[87,52],[90,60],[96,68],
  [83,63],[73,56],[62,63],[54,67],[54,73],[57,80],[46,76],[38,70],[31,66],
  [22,61],[12,56],[28,44],[30,50],[41,51],[39,65],[65,48],[46,35],[17,47]
 ];
 const nodes=points.map((p,i)=>star(i,p,smooth(vanish,seed(i)*.45,1)));
 const paths=[[...Array(29).keys(),0],[2,29,30,31,33,11,19],[3,34,8],[27,30],[25,32,31],[32,21],[33,10]];
 paths.forEach((path,j)=>{
  for(let k=1;k<path.length;k++){
   const f=1-smooth(vanish,.046*seed(k+j),.3);
   const [x,y]=nodes[path[k-1]],[u,v]=nodes[path[k]];
   if(f>0)stroke([[x,y],[x+(u-x)*f,y+(v-y)*f]],R,.68*f);
  }
 });
 nodes.forEach(([x,y],i)=>{
  const r=i===35?2.82:1.04+seed(i*2)*1.42;
  oval(x,y,r,r,R,W,.31);
  gouge(x-r*.74,y,x,y-r*.71,.35,W,-r*.34);
 });
}
function p39(c,g,t){
 const {place,cut,oval,gouge,hatch,clip}=studio(c,g,blue);
 range(3,(j,u)=>{
  const y=78+j*9;
  range(5,i=>{
   const x=-26+(j%2)*16+i*32;
   cut([[x,y],[x+32,y],[x+36,y+9],[x-4,y+9]],W,K,.72);
   hatch(x+1,y+4,25,4,22,K,4,.36);
  });
 });
 oval(50,86,25,3,K);
 range(6,i=>{
  const f=mod(t+i/6+.045),sign=i%2?-1:1;
  const fall=part(f,0,.75),bounce=part(f,.75,1);
  const X=50+sign*(35+seed(i)*4+39*bounce);
  const yaw=.32+f*.63+.23*cos(i),pitch=.17+.81*f+.24*sin(i*5),roll=sign*(2.46*f+.71*i);
  const scale=.8+.29*seed(i);
  // Project all six faces of a spinning brick. Sizing the final part of
  // the arc by the lowest corner keeps the block on the pavement at impact.
  function project(x,y,z){
   const x0=x*cos(yaw)-z*sin(yaw),z0=x*sin(yaw)+z*cos(yaw);
   const y0=cos(pitch)*y-sin(pitch)*z0,z1=sin(pitch)*y+cos(pitch)*z0;
   const k=scale*130/(130-z1);
   return [(x0*cos(roll)-y0*sin(roll))*k,(y0*cos(roll)+x0*sin(roll))*k,z1];
  }
  const vertices=Array.from({length:8},(_,j)=>project(j&1?12:-12,j&2?6:-6,j&4?5:-5));
  const bottom=max(...vertices.map(v=>v[1])),y=-22+(104-bottom)*fall*fall-15*wave(bounce);
  const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
  const depth=ids=>ids.reduce((v,j)=>v+vertices[j][2],0);
  const front=faces.sort((a,b)=>depth(a)-depth(b)).slice(3);
  for(const face of front){
   const [A,B,C,D]=face.map(j=>[X+vertices[j][0],y+vertices[j][1]]);
   function point(u,v){
    return [0,1].map(k=>(1-v)*(A[k]+u*(B[k]-A[k]))+v*(D[k]+u*(C[k]-D[k])));
   }
   const bright=(A[1]+B[1]+C[1]+D[1])/4-y;
   const col=bright>2?K:bright<-1.4?flame:R;
   cut([A,B,C,D],col,K,.63);
   clip(()=>{
    const tone=col===K?R:K;
    range(19,(j,u)=>{
     gouge(...point(u,.12),...point(u+.12,.4+.63*seed(i+j)),col===flame?.29:.62,tone,.13);
     const [x0,y0]=point(seed(j+3),seed(j));
     oval(x0,y0,.24,.39,tone,null,0,roll);
    });
    gouge(...point(.04,.88),...point(1,.88),.56,col===K?R:W);
   });
  }
  if(f<.75)for(const j of [-1,1])gouge(X+7*j,y-16,X+9*j,y-29,.58);
  if(bounce)range(8,j=>{
   const dx=(seed(j)-.5)*27*bounce;
   place(X+dx-sign*36*bounce,79-(8+seed(3*j)*13)*wave(bounce),j+bounce*6,wave(bounce),()=>cut([[-2,0],[-.6,-2],[2,-.4],[1,1]],R,K,.45));
  });
 });
 const a=.32+.12*sin(t*tau*4);
 place(50,71,a,1,()=>{
  oval(0,0,19,14,W,K,1.1);
  clip(()=>{
   range(34,(i,u)=>{
    let x=39*u-19;
    gouge(x,16,x+3+4*u,2+seed(i)*7-7*u,.8,K,2.4);
    gouge(x,14,x+7,11-4*u,1.4,K,1);
    gouge(x,2,x-1,-.3-seed(i),.26,K);
   });
  });
 });
}

// Model the rock as a set of ragged facets. Tapered cuts travel in
// the direction of the grain, from light ridges toward darker valleys.
function rock(p,faces){
 const {cut,clip,gouge}=p;
 faces.forEach(([tone,...poly],i)=>{
  cut(poly,tone,K,.66);
  const [x,y]=poly[0],low=poly.slice(1).sort((a,b)=>b[1]-a[1]);
  const [x1,y1]=low[0],[x2,y2]=low[1],col=tone===K?W:K;
  clip(()=>{
   range(30,(j,u)=>{
    const X=x1+(x2-x1)*u,H=y1+(y2-y1)*u;
    const z0=seed(2*j+5*i)*.48,z1=z0+.03+seed(5*i+j)*.42;
    gouge(x+(X-x)*z0,y+(H-y)*z0,x+(X-x)*z1,y+(H-y)*z1,.32+seed(i*10+j)*.51,col,1.1*(seed(i+j)-.5));
    gouge(X,H,X+(x-X)*seed(j+5)*.51,H+(y-H)*seed(j+5)*.51,.59,col,-.33);
   });
  });
 });
}
function p50(c,g,t){
 const p=studio(c,g,'#ffa69e'),{cut,place,gouge,oval}=p,a=t*tau;
 // Bobbing and rolling occur at different frequencies. The waterline
 // crosses the mountain without moving with its changing silhouette.
 const z=21+11*unit(t),x=50+3*sin(a),q=-.18*sin(a);
 function seaLine(i){
  return z+2.16*abs(sin(i*.15-a))+.73*sin(i*.62-2*a);
 }
 const line=Array.from({length:103},(_,j)=>[j-1,seaLine(j-1)]);
 cut([...line,[102,104],[-2,104]],'#f68d8b');
 range(43,(i,u)=>{
  const y=27+u*77,X=mod(seed(6*i)+.07*sin(a+i))*114-9;
  gouge(X,y,X+13,y-1,.68,i%3?W:K,.58);
 });
 place(x,21+1.7*sin(a),q,.98,()=>{
  cut([[-40,6],[-22,1],[-13,-4],[-5,-7],[2,-17],[8,-11],[23,-1],[38,1],[42,13],[36,27],[34,33],[26,50],[20,54],[11,67],[-1,76],[-13,61],[-22,51],[-25,40],[-32,35],[-36,24]],K,K,1.04);
  p.clip(()=>{
   rock(p,[
    [W,[2,-18],[-44,17],[-18,29],[6,12],[8,-9]],
    [K,[2,-17],[7,13],[28,33],[36,7]],
    [W,[5,-14],[16,4],[32,7]],
    [W,[-25,3],[-37,34],[-8,61],[1,24]],
    [K,[-19,3],[-24,32],[-17,54],[4,62]],
    [W,[3,-4],[-19,36],[-10,53],[9,34],[16,1]],
    [K,[16,-1],[-7,47],[3,58],[17,32]],
    [W,[27,-4],[3,36],[-11,79],[22,50],[37,22]],
    [K,[31,12],[39,55],[32,67]],
    [K,[22,19],[-7,69],[9,73]],
    [W,[-9,29],[-6,68],[1,86],[9,45]],
    [W,[-27,10],[-42,37],[-37,13]],
   ]);
   range(44,(i,u)=>{
    const X=u*85-42,H=seed(6*i)*54;
    gouge(X,H,X-7,H+15*seed(i),1.34,i%2?W:K);
   });
  });
 });
 cut([...line,...line.slice().reverse().map(([x,y])=>[x,y+6])],K);
 range(32,(i,u)=>{
  const xx=i%8*14-4+sin(a+i)*3,H=seaLine(xx+5)+1+i%4*1.37;
  gouge(xx,H,xx+14,H,.75,W,sin(a-.15*xx)*3.45);
 });
 range(12,(i,u)=>{
  const h=mod(t+u),X=50+(i%2?1:-1)*(22+23*seed(i)+3*cos(a*2+i)),Y=105-81*h;
  oval(X,Y,.78,.78,null,W,.34);
 });
}
function p55(c,g,t){
 const p=studio(c,g,blue),{cut,gouge}=p,a=t*tau;
 const peak=[49,10],a1=[34,41],a2=[61,33];
 cut([[-12,100],[3,81],[14,74],[25,57],a1,[40,23],peak,[58,23],a2,[69,45],[76,51],[83,68],[98,79],[110,93],[110,104],[-12,104]],K,K,.86);
 p.clip(()=>{
  rock(p,[
   [W,peak,[3,86],[16,95],[33,76],[47,48]],
   [K,a1,[23,69],[-6,96],[20,86]],
   [W,[35,40],[33,57],[7,98],[28,86],[44,48]],
   [K,[42,31],[21,84],[50,74]],
   [W,peak,[45,53],[18,100],[43,72],[57,48],[50,36]],
   [W,peak,[58,38],[79,60],[62,32]],
   [W,[54,41],[78,76],[69,51]],
   [K,[61,41],[78,91],[97,93]],
   [W,[71,46],[87,87],[112,98]],
   [W,[48,64],[8,105],[37,92],[54,75]],
   [W,[47,63],[65,98],[91,108],[61,72]],
   [W,[83,78],[89,96],[106,99]],
   [W,[32,85],[20,105],[30,101]],
   [W,[49,78],[37,107],[53,98]],
  ]);
  range(86,(i,u)=>{
   const X=109*u-5,H=seed(i)*50+50;
   gouge(X,H,X+(X-50)*.31,H+16,.28+1.04*seed(i*3),i%4?W:K,seed(i)*2);
  });
 });
 // An opening in the cloud bank passes over the summit.
 range(2,i=>{
  const X=49+mod(t*.5+.5+i*.5)*360-180;
  cloud(p,X,30+3*sin(a*2),2.26,t);
  cloud(p,X+23,43,1.45,t+.4);
  cloud(p,X-31,45,1.49,t+.13);
 });
}
function coin(p,x,y,r,a,h){
 const {place,gouge,oval,cut}=p;
 place(x,y,a,r,()=>{
  oval(0,.24,1,h,K,K,.086);
  cut([[-1,0],[1,0],[1,.26],[-1,.26]],K);
  range(15,(j,u)=>{
   const X=2*u-.96,H=h*sqrt(max(0,1-X*X));
   gouge(X,H,X+.05,H+.18,.066,Y);
  });
  oval(0,0,1,h,Y,K,.064);
  oval(0,0,.78,h*.74,null,K,.036);
  gouge(-.65,.12*h,.37,-h*.64,.088,W,-h*.4);
  gouge(-.2,h*.72,.69,h*.08,.069,K,h*.26);
  range(12,(i,u)=>gouge(.91*cos(u*tau),.91*h*sin(u*tau),.79*cos(u*tau),.79*h*sin(u*tau),.036,K));
 });
}
function mound(p,h,n,omit=false){
 range(n,(i,u)=>{
  const N=2+2*i+(omit?2:0),w=13;
  range(N,(j,v)=>{
   coin(p,50+w*(j-(N-1)*.5)+seed(i*3+j)*5-3,h+i*7+abs(j-(N-1)*.5)*2+seed(i+j),8+2*seed(i*j),seed(4*j+i)*.82-.42,.42);
  });
 });
}
function p62(c,g,t){
 const p=studio(c,g,deep),{place,oval,gouge,hatch,clip,cut}=p;
 mound(p,86,3,true);
 const a=tau*t,tip=.055*sin(a*2);
 place(48,79,tip,1,()=>{
  cut([[-24,9],[-22,-4],[21,-4],[24,9]],K,K,.8);
  hatch(-19,-3,10,11,11,W,-3,.44);
  oval(0,-4,22,4,W,K,1);
  cut([[-16,-6],[-3,-9,-5,-11,-6,-27],[5,-27],[4,-13,6,-10,16,-6],[8,-4,-8,-4,-16,-6]],Y,K,1);
  clip(()=>range(13,(i,u)=>gouge(-5+u*10,-22,-13+u*27,-7,.64,i>5?K:W,2.1)));
  for(const sign of [1,-1])place(0,-70,0,sign,()=>{
   cut([[24,5],[31,8,33,1,32,0],[30,-7,41,-8,45,-1],[55,20,24,23,27,29],[33,25,33,35,27,33],[16,27,42,20,42,9],[43,1,36,-4,36,0],[40,11,28,13,23,10]],Y,K,.94);
   gouge(37,-4,44,11,.99,W,-9);
   gouge(42,14,27,26,.76,K,-5);
   oval(29,31,1.6,1.4,K);
  },1);
  cut([[-26,-70],[-25,-40,-21,-26,-1,-21],[24,-29,24,-46,26,-70]],Y,K,1);
  clip(()=>{
   range(61,(i,u)=>{
    const X=-27+54*u,light=abs(u-.33)<.13;
    const shade=light?W:K;
    gouge(X,-72,X*.47,-18,.29+seed(i)*.63,shade,-X*.57);
    range(8,j=>{
     const y=-68+j*6,xx=X*(1-.44*(j/8)**2);
     gouge(xx,y,xx-X*.043,y+seed(i+j)*5,.45,shade);
    });
   });
  });
  oval(0,-70,26,5,Y,K,1);oval(0,-70,23,3.1,K);
  range(12,(i,u)=>gouge(-21+u*43,-71,-19+u*41,-68,.68,Y));
  const d=2.6+unit(2*t)*2;
  gouge(-2,-22,5,-53,5,Y,3);
  cut([[-d,-21],[-1,-29],[-4,-34],[1,-39],[-1,-46],[3,-54],[1,-46],[4,-39],[0,-34],[d,-30],[d+7,-24],[4,-18]],deep,K,.85);
 });
 // Staggered strikes and a ballistic spread, with the rims of the
 // coins foreshortening independently as they tumble.
 range(5,i=>{
  const f=mod(t*2+i/5),sign=i%2?-1:1;
  const x=49+1.4*sin(a*2)+sign*(5+i*4)*f,y=53+47*f*f;
  const r=(3.1+4.3*f)*smooth(f,0,.16);
  if(r>.07)coin(p,x,y,r,4*f+i,.15+.5*abs(cos(f*9)));
 });
 mound(p,85,3,true);
}

function fruit(p,x,y,a,s,apple){
 const {cut,gouge,clip,place,oval}=p;
 place(x,y,a,s,()=>{
  if(apple){
   leaf(p,0,-10,.34,.73);
   cut([[-1,-7],[-.15,-12,-3,-15,-5,-17],[-3,-18],[2,-15,2,-9,1,-7]],K);
  }
  const contour=[[0,-9],[-16,-17,-17,3,-7,10],apple?[-4,12,-2,9,0,10]:[-4,12,-1,13,1,12],[13,11,18,-16,0,-9]];
  cut(contour,R,K,.95);
  clip(()=>{
   range(27,(i,u)=>{
    const X=-14+27*u,H=sqrt(max(0,1-((X-.2)/13)**2)),Y=12*H;
    gouge(X,Y+1,X+sin(PI*u)*5,Y*.2-u*10,.57+.33*seed(i),K,4+3*u);
    gouge(X,Y,X+5,Y*(.37+seed(i)*.47),.56,K,1.2);
    gouge(X,-11,X*.74,-8+seed(i)*3,.48,K,-1);
   });
   range(23,j=>gouge(-3+seed(j)*16,seed(j+4)*15-7,-4+seed(j)*16,seed(j+4)*15-6,.36,K));
   range(8,i=>gouge(-10+i*.44,-4+i*.48,-6+i*.48,-8+i*.23,.78,W,-2));
   oval(-8,-1,.41,.57,W);
  });
  gouge(-5,-9,5,-9,1,K,3);
 },s*(apple?.96:1));
}
function p57(c,g,t){
 const p=studio(c,g,blue),{cut,oval,gouge,hatch}=p;
 // Treads shrink along the line of sight. Each successive impact
 // produces a lower arc in world space, but a closer apparent size.
 const step=u=>[70-69*u**1.28,23+77*u**1.31];
 cut([[78,23],[83,24],[101,103],[8,103]],K,K,.82);
 range(14,(i,u)=>{
  gouge(82-u*14,28+u*34,98-24*u,100,.31+seed(i)*.66,W,.81);
 });
 range(10,(i,u)=>{
  const [X,H]=step(u),[U,V]=step(u+.1),W0=15+35*u;
  cut([[X-W0/2,H],[X+W0/2,H],[U+W0/2+2,V],[U-W0/2-2,V]],W,K,.9);
  cut([[X-W0/2,H],[X-W0/2-1.5,H-1.1],[X+W0/2+2,H-1.1],[X+W0/2,H]],K);
  range(34,(j,v)=>{
   const L=X-W0/2+v*W0;
   gouge(L,H+.5,L-2.37,V-(V-H)*.23*seed(i+j),.42+seed(j)*.31,K,.34);
  });
 });
 const f=mod(t+.12),fall=part(f,.19,.97)*11,z=mod(fall);
 if(f<.97){
  const [X,H]=step(fall/10),size=.57+.40*fall/10,arc=wave(z)*(5+fall*.42);
  oval(X,H-.78,(10-4*arc/10)*size,1.54,K);
  fruit(p,X,H-11.6*size-arc-36*(1-smooth(f,0,.1)),-fall*.84+.12*sin(t*tau),size,true);
 }
}
function p71(c,g,t){
 const p=studio(c,g,Y),{cut,gouge,place,oval,hatch,clip}=p;
 const a=t*tau,near=unit(t+.5);
 range(19,(i,u)=>{
  const H=74+30*u*u;
  gouge(0,H,100,H,.96,K,-1);
  hatch(0,H,48-20*u,2+u*2,41,K,2,.38);
  hatch(52+20*u,H,48-20*u,2+u*2,41,K,2,.38);
 });
 for(const sign of [-1,1])range(8,(i,u)=>{
  const m=u**2,X=50+sign*(4+56*m),Y=76+23*m;
  place(X,Y,0,.15+1.1*m,()=>{
   cut([[-2,0],[0,-13,-7,-13,-9,-22],[0,-17,2,-17,8,-22],[4,-16,1,-10,2,0]],K);
   oval(0,.12,10,1,K);
   range(31,(j,v)=>{
    const r=16*sqrt(seed(j+6)),x=r*cos(v*tau*8),y=-23+r*.7*sin(v*tau*8);
    oval(x,y,3.8,4.3,K);
    gouge(x-2,y,x,y-3,.74,W,-.65);
    gouge(x-1,y,x+2,y-2,.77,W,.7);
   });
   range(9,j=>{
    const x=25*seed(j+4)-13,y=seed(j)*11-28;
    oval(x,y,1.8,1.96,R,W,.35);
    gouge(x-1.3,y,x,y-1,.56,W);
   });
  });
 });
 // A branch bends into arm's reach. The cherry swings from the flexible
 // end of its stem and changes scale as it approaches the viewer.
 place(57+9*sin(a),8-7*(1-near),.18*sin(a),.79+.36*near,()=>{
  cut([[-28,-11],[-11,-1,9,-12,81,9],[81,18],[14,-4,-23,5,-28,-11]],K);
  gouge(-14,-7,79,11,.98,W,-5);
  place(-4,-2,.04*sin(a),-1,()=>leaf(p,0,0,1.17,1.29),1);
  place(14,-1,1.64,1,()=>leaf(p,0,0,.02,1.17));
  const angle=.27+.46*sin(a+.16);
  place(1,-1,angle,1,()=>{
   cut([[0,0],[-6,9,-2,17,-1,27],[1,28],[0,16,-4,8,2,0]],W,K,.77);
   oval(.7,.35,1.7,1.9,W,K,.5);
   fruit(p,0,34,-angle*.42,.78+.46*near,false);
  });
 });
}
function pad(p,x,y,r,a){
 const {place,cut,gouge,oval}=p;
 place(x,y,0,r,()=>{
  oval(.06,.11,1,1,K);
  const arc=[[.1,.08]];
  range(41,(i,u)=>{
   const q=a+.26+u*(tau-.39);
   arc.push([(1+.015*sin(i))*cos(q),sin(q)]);
  });
  cut(arc,W,K,.063);
  range(24,(i,u)=>{
   const q=a+.27+u*(tau-.49),L=.69+seed(i)*.22;
   gouge(cos(q)*.12,sin(q)*.13,L*cos(q),L*sin(q),.034,K,.031);
  });
 },r*.49);
}
function p70(c,g,t){
 const p=studio(c,g,deep),{cut,place,oval,gouge}=p,a=t*tau;
 // An exponential spiral. Each new pad displaces the water around it.
 range(88,i=>{
  const H=seed(i+5)*102,X=seed(7*i)*124-18+sin(a+H)*4;
  gouge(X,H,X+18,H,.21+.56*seed(i),i%4?sea:W,sin(i)*2);
 });
 range(38,(i,u)=>{
  const f=mod(u+t*3/38),radius=7.5*pow(7.25,f),theta=f*tau*3.15+2.3;
  const x=50+radius*cos(theta),y=39+radius*.67*sin(theta);
  const r=radius*.264*smooth(f,0,.04)*smooth(f,1,.955)*(.83+.17*cos(a+f*PI*8));
  if(r>.085)pad(p,x,y,r,theta+.55*cos(a+f*tau*4));
 });
 const q=.04+.94*unit(t+.5),x=66+6*sin(a),y=79+3*cos(a);
 range(4,(i,u)=>{
  const f=mod(t+u);
  gouge(x-23-16*f,y+6+f*9,x+28+16*f,y+7+f*8,.75*wave(f),W,5*f);
 });
 pad(p,x,y,23,.24+.36*sin(a));
 place(x,y,.08*sin(a),1,()=>{
  oval(0,0,12,2.6,K);
  for(const layer of [0,1,2]){
   const n=7-2*layer;
   range(n,i=>{
    const theta=(i/(n-1)-.5)*(.38+q*2.68)+layer*.031;
    place(0,0,theta,1-layer*.21,()=>{
     const h=21+cos(theta)*2;
     cut([[0,0],[-7,-4,-8,-15,0,-h],[7,-16,8,-4,0,0]],R,K,.76);
     cut([[0,-1],[-5,-6,-6,-12,0,-h+1],[5,-13,5,-7,0,-1]],null,W,.41);
     range(11,(j,u)=>{
      const X=-5+10*u;
      gouge(0,-1,X,-9-9*seed(j),.53,K,-X*.44);
     });
     gouge(-2,-17,0,-21,.61,W,-.55);
    });
   });
  }
 });
}

module.exports={p2,p3,p7,p8,p15,p30,p35,p39,p50,p54,p55,p57,p62,p68,p70,p71};
