// Shared pigments, geometry and easing for the carved scenes.
const tau=2*Math.PI, ink='#171412', milk='#fff5d6', gold='#ffce29', red='#dc3012';
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>v*v*(3-2*v);
const wave=t=>Math.sin(Math.PI*clamp(t));
const part=(v,a,b)=>clamp((v-a)/(b-a));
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
 function coin(x,y,r,t){
   c.save();c.translate(x,y);c.rotate(.45+t*1.6);
   const h=r*(.14+.72*Math.abs(Math.cos(2.5*tau*t)));
   oval(0,r*.24,r,h,'#c9800e',ink,.42);
   oval(0,0,r,h,gold,ink,.5);
   oval(0,0,r*.73,h*.72,null,'#a45317',.2);
   stroke([[-.6*r,-.41*h],[-.17*r,-.72*h],[.29*r,-.68*h]],milk,.45);
   c.restore();
 }
 return {cut,oval,stroke,coin};
}
module.exports={atelier,ink,milk,gold,red,part,ease,tau,wave};
