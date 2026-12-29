// Motion on a 100-unit square. Each mark is drawn over the fixed paper and
// woodcut. At both ends of the cycle only the original print is visible.
const tau=2*Math.PI, ink='#171412', milk='#fff5d6', gold='#ffce29', red='#dc3012';
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>v*v*(3-2*v);
const wave=t=>Math.sin(Math.PI*clamp(t));
const part=(v,a,b)=>clamp((v-a)/(b-a));
const phase=(v,i,n,overlap=.7)=>part(v,i*(1-overlap)/(n-1||1),i*(1-overlap)/(n-1||1)+overlap);

function atelier(c){
 function pen(fill,stroke,width=.45){
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function oval(x,y,rx,ry,fill,stroke,w=.4,angle=0){
   c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,tau);pen(fill,stroke,w);
 }
 function cut(points,fill,stroke,width){
   c.beginPath();c.moveTo(...points[0]);
   for(const p of points.slice(1)){
     if(p.length===6)c.bezierCurveTo(...p);
     else if(p.length===4)c.quadraticCurveTo(...p);
     else c.lineTo(...p);
   }
   c.closePath();pen(fill,stroke,width);
 }
 function stroke(points,color,width=.65){
   c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
   pen(null,color,width);
 }
 function path(points,t,shade=red){
   // Walk along a polyline by distance to keep a steady pace round a bend.
   const length=[0];
   points.slice(1).forEach(([x,y],i)=>length.push(length[i]+Math.hypot(x-points[i][0],y-points[i][1])));
   const at=t*length.at(-1);
   const i=Math.max(1,length.findIndex(v=>v>=at));
   const f=(at-length[i-1])/(length[i]-length[i-1]);
   const pos=points[i].map((d,j)=>points[i-1][j]+(d-points[i-1][j])*f);
   stroke([...points.slice(0,i),pos],shade,1.2);
   oval(...pos,1.75,1.75,shade,milk,.36);
 }
 function gleam(r,u){
   c.save();
   const lift=wave(u);
   c.rotate(-.38+.69*u);c.scale(lift,lift);
   cut([[0,-r],[.12*r,-.15*r,.75*r,0],[.11*r,.11*r,0,r],[-.12*r,.13*r,-.75*r,0],[-.11*r,-.12*r,0,-r]],milk,ink,.37);
   oval(0,0,r*.12,r*.12,gold);
   c.restore();
 }
 function bird(x,y,r,t,shade){
   // Flap about the shoulders, with the tips trailing the inner stroke.
   const a=t*tau*3.5, tip=-.16-.83*Math.cos(a-.4),knuckle=-.4-.38*Math.cos(a);
   c.save();c.translate(x,y+.6*Math.sin(a));c.scale(r,r);
   cut([[-1,tip],[-.62,knuckle-.16,-.44,knuckle,-.03,-.12],[.35,knuckle-.09,.68,knuckle-.1,1,tip-.11],[.41,knuckle+.08,.21,.25,0,.21],[-.14,.25,-.4,knuckle+.13,-1,tip]],shade);
   c.restore();
 }
 function coin(x,y,r,t){
   c.save();c.translate(x,y);c.rotate(.45+t*1.6);
   const h=r*(.14+.72*Math.abs(Math.cos(2.5*tau*t)));
   oval(0,r*.24,r,h,'#c9800e',ink,.42);
   oval(0,0,r,h,gold,ink,.5);
   oval(0,0,r*.73,h*.72,null,'#a45317',.2);
   stroke([[-.6*r,-.41*h],[-.17*r,-.72*h],[.29*r,-.68*h]],milk,.45);
   c.restore();
 }
 function cue([kind,x,y,r,a=0,b],t){
   if(t<=0||t>=1)return;
   c.save();
   c.translate(x,y);
   c.globalAlpha*=Math.min(1,7*wave(t));
   const z=wave(t),run=ease(t);
   switch(kind){
     case 'shine': {
       gleam(r*.94,part(t,0,.61));
       c.translate(-r*.55,-r*.46);gleam(.43*r,part(t,.42,.98));break;
     }
     case 'tap':case 'rays':{
       c.rotate(a*Math.PI/180);
       const color=kind==='rays'?milk:ink;
       for(let i=0;i<3;i++){
         const u=phase(t,i,3,.72);
         if(!u||u===1)continue;
         c.save();c.rotate(.54*(i-1));
         const end=-r*(.13+.87*Math.sin(u*Math.PI*.76))*(i===1?1:.79);
         const start=end*(.27+u*u*.7);
         const w=.102*r*wave(u);
         cut([[-.22*w,start],[-.82*w,end],[w*.55,end+.15],[.1*w,start]],color,kind==='tap'?milk:ink,.28);c.restore();
       }break;
     }
     case 'sound':case 'whiteSound':case 'ring': {
       c.rotate(a*Math.PI/180);
       for(let i=0;i<3;i++){
         const u=phase(t,i,3,.64),d=r*(.14+.86*u);
         if(!u||u===1)continue;
         const ring=kind==='ring',h=ring?.265:1;
         c.save();c.globalAlpha*=wave(u)**.6;
         c.beginPath();c.ellipse(0,0,d,d*h,0,ring?.06:-.68,ring?tau-.08:.68);
         pen(null,kind==='sound'?milk:ink,ring?1.14:1.65);
         pen(null,kind==='sound'?ink:milk,ring?.7:1.08);c.restore();
       }break;
     }
     case 'steam':{
       for(let i=0;i<2;i++){
         c.save();
         const u=phase(t,i,2,.8);c.globalAlpha*=wave(u)**.5;
         const p=[];const q=[];
         for(let j=0;j<=12;j++){
           const v=j/12,g=(.58*u+.42*v),xx=(i-.5)*.17*r+.095*r*Math.sin(tau*(v*.9+.6*u)+i),yy=-g*r;
           p.push([xx-.052*r*wave(v),yy]);q.unshift([xx+.052*r*wave(v),yy]);
         }
         cut([...p,...q],milk,'#251608',.26);
         c.restore();
       }break;
     }
     case 'glow':{
       const m=wave(t)**.7;
       c.globalAlpha*=m*.86;
       for(let i=0;i<4;i++)oval(0,0,r*(1-i*.21)*m,r*(1-i*.21)*m,i<2?'#ffc82877':'#fff4a2bb');
       for(let i=0;i<12;i++){
         c.rotate(tau/12);const d=r*(.6+.46*m)*(i%2?.97:1.15);
         cut([[0,-.28*d],[-.56,-d],[.61,-.99*d]],milk,ink,.24);
       }
       break;
     }
     case 'fall':{
       const d=run*r,w=Math.min(2.6,.105*r)*Math.min(1,6*z);
       c.translate(0,d);
       cut([[0,-2.6*w],[w,.08*w,1.4*w,.25*w,.09*w,w],[-1.4*w,.79*w,-w,-.23*w,0,-2.6*w]],a||'#5ca9bd',ink,.45);
       oval(-w*.31,-.16*w,.2*w,.42*w,milk);break;
     }
     case 'rain':case 'snow':case 'dust':case 'bubble':{
       const n={rain:13,snow:11,dust:8,bubble:4}[kind];
       for(let i=0;i<n;i++){
         const v=phase(t,i,n,.53+.17*(i%2));
         if(!v||v===1)continue;
         const drift=Math.sin(tau*(v+.34*i));
         const f=((i*.618+.5)%1)-.5;
         const w=wave(v)**.6;
         c.save();c.globalAlpha*=w;
         if(kind==='rain'){
           const xx=f*r*1.8-v*r*.26,yy=(v-.48)*r*1.3;
           cut([[xx,yy],[xx+1.8,yy-6.5],[xx+.93,yy+.1]],ink,milk,.23);
         }else if(kind==='snow'){
           oval(1.65*r*f+drift*1.7,(v-.5)*r*1.69,.55+i%3*.42,.55+i%3*.42,milk,ink,.17);
         }else if(kind==='dust'){
           const d=(.62+i%3*.35)*w;
           oval(r*f*(.4+v)+drift,-r*v,d,d,i%2?milk:gold,ink,.27);
         }else{
           const d=1+1.8*v+(i%2)*.45,h=2*drift+r*f*.31;
           oval(h,-r*v,d,d,'#ffffff77',ink,.58);
           oval(h-d*.28,-r*v-d*.32,d*.35,d*.35,milk);
         }c.restore();
       }break;
     }
     case 'heart':case 'note':{
       c.translate(Math.sin(t*tau)*1.4,-r*t*.88);
       const scale=Math.min(1,r*.065)*Math.sqrt(z);c.scale(scale,scale);c.rotate(-.19+.41*t);
       if(kind==='heart')cut([[0,4],[-9,-2,-2,-6,0,-2.5],[2,-6,9,-2,0,4]],red,ink,.5);
       else{
         cut([[0,2],[0,-5],[3,-3,3,-2],[.86,-3],[.86,2]],ink,milk,.22);
         oval(-1,2,1.96,1.32,ink,milk,.2,-.4);
       }break;
     }
     case 'fly':case 'gull':{
       bird(t*r,-2.8*z,Math.min(5.5,r*.13),t,kind==='gull'?milk:ink);break;
     }
     case 'trace':{
       const u=ease(part(t,0,.75)),v=ease(part(t,.5,1)),dx=r-x,dy=a-y;
       c.rotate(Math.atan2(dy,dx));
       const l=Math.hypot(dx,dy);
       cut([[l*v,.25],[l*u,-1.4],[l*u,.83]],b||red,ink,.29);break;
     }
     case 'coin':{
       coin(a*t,r*t*t,3.4,t);break;
     }
     case 'smoke':{
       const size=r*z*.18;
       for(let i=0;i<6;i++)oval((i-2)*size*.63+3*t,-r*t+(i%3)*size*.6,size,size,ink);
       break;
     }
     case 'wind':{
       for(let j=0;j<3;j++){
         const k=phase(t,j,3,.69),left=r*k*.7,yy=j*2;
         if(k>0&&k<1)cut([[left,yy],[left+r*.36*wave(k),yy-1],[left+r*.29*wave(k),yy+.2]],a?milk:ink);
       }break;
     }
     case 'orbit':{
       const angle=t*tau-1.5;
       oval(r*Math.cos(angle),r*Math.sin(angle)*.55,2.23,2.23,red,ink,.47);break;
     }
     default: throw Error('Unknown cue: '+kind);
   }
   c.restore();
 }
 return {cue,cut,path,gleam,oval,stroke,bird,coin};
}
module.exports={atelier,ink,milk,gold,red,part,ease,tau,wave};
