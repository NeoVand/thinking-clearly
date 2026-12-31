// Use measured forms for examples where quantity is part of the argument.
// Nothing is cut from a still image. Each pass draws the whole print afresh.
const {ink,milk,red,tau,ease,part}=require('./ink.cjs');
const arc=(c,x,y,w,h,a,b,col,thick)=>{
  c.beginPath();c.ellipse(x,y,w,h,0,a,b);c.strokeStyle=col;c.lineWidth=thick;c.stroke();
};
function basket(c,{oval,cut,stroke},x){
  c.save();c.translate(x,66);
  oval(0,19,21,2,ink);
  for(let i=0;i<3;i++)stroke([[-18+i,20+i*1.4],[22-i*4,20+i*1.4]],ink,.45);
  cut([[-20,-1],[20,-1],[15,17],[14,21,-14,21,-15,17]],'#dba35a',ink,1.4);
  for(let i=0;i<5;i++){
    const y=1+i*3.25,w=19-i*.91;
    for(let j=0;j<10;j++){
      const f=(k)=>-1+.2*k;
      const a=f(j),b=f(j+1),u=a*w,v=b*w;
      const top=s=>y+2.85*(1-s*s);
      cut([[u,top(a)],[v,top(b)],[v-.55*b,top(b)+3],[u-.55*a,top(a)+3]],(j+i)%2?'#ffdf9f':'#bc732b',ink,.65);
      stroke([[u+.5,top(a)+.74],[v-.5,top(b)+.73]],milk,.4);
      stroke([[u+.5,top(a)+2.45],[v-.5,top(b)+2.45]],ink,.33);
    }
  }
  oval(0,0,21,4.1,'#fdce76',ink,1.1);
  oval(0,-1,20.4,3.4,'#4b2a15',ink,1);
  c.restore();
}
function pumpkin(c,{oval,cut,stroke},x,y,r,angle,marked=false){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r/10,r/10);
  cut([[-1.5,-5.5],[-2,-8,-.8,-12,3.6,-12.2],[4.4,-10.8],[1,-10.5,1,-7,1.8,-5]],marked?red:'#748036',ink,.82);
  stroke([[0,-8.1],[.45,-9.9],[2.4,-11.2]],milk,.34);
  if(marked)cut([[1,-9],[3,-12,8,-11,9,-8],[6,-7,4,-5,1,-9]],red,ink,.75);
  for(let k=-2;k<=2;k++){
    const i=[-2,2,-1,1,0][k+2];
    const h=8.5-Math.abs(i)*.8,j=i*3.62;
    oval(j,0,4.2,h,marked?'#f94719':i>0?'#ef7810':'#ffab1c',ink,.82,.13*i);
    for(let n=0;n<3;n++)arc(c,j-.15,n*.05,3.65-n*.48,h-.6,0.14+n*.22,1.38,ink,.3);
    arc(c,j,0,3.22,h-1,3.37,4.29,milk,.6);
    for(let n=0;n<4;n++){
      const a=.14*n;
      arc(c,j,0,3.7-.42*n,h-.38,1.53+a,2.14-a*.5,ink,.21);
      arc(c,j,.3,3.56-.44*n,h-.5,5.25+a,6.09,ink,.25);
    }
    oval(j-2.45,-2,.36,.65,milk);
    oval(j-2.85,-.7,.25,.38,milk);
  }
  c.restore();
}
function s69(c,g,t){
  c.fillStyle='#fae4bb';c.fillRect(0,0,100,100);
  const k=ease(part(t,.09,.39))-ease(part(t,.63,.93));
  const x=74-48*k,air=4*k*(1-k);
  for(const mid of [26,74])basket(c,g,mid);
  // 4 lb and 6 lb on the left, 10 lb and 12 lb on the right.
  pumpkin(c,g,17,59,6.8,-.15);
  pumpkin(c,g,34,58,8.1,.14);
  pumpkin(c,g,64,56,10.2,-.25);
  pumpkin(c,g,84,55,11.3,.24);
  // Same eight-pound pumpkin, same radius. Pass behind the basket rims.
  pumpkin(c,g,x,40+6*k-25*air,9.2,.32*Math.sin(tau*k),true);
  for(const mid of [26,74])arc(c,mid,65,20.5,3.65,.05,3.09,ink,1);
}

// Mirror the stated odds exactly. An optical lens enlarges the contents
// around the focus point, never moving a bean between the two bowls.
const large=new Set([0,3,10,26,46,68,94]);
function s176(c,g,t){
 const {oval,stroke}=g;
 function bowl(x,y,r,rings,size,winners){
   oval(x+1,y+2,r,r,ink);
   oval(x,y,r,r,'#e2a439',ink,.85);
   for(let i=0;i<68;i++) {
    let a=i*tau/68;
    const tick=k=>[x+(r-k)*Math.cos(a),y+(r-k)*Math.sin(a)];
    stroke([tick(.5),tick(2)],i%2?milk:ink,.38);
   }
   oval(x,y,r-2.2,r-2.2,'#171215',ink,.62);
   let ix=0;
   for(const [distance,n] of rings){
    for(let i=0;i<n;i++,ix++){
     const a=(i+.18)*tau/n;
     c.save();c.translate(x+distance*Math.sin(a),y+distance*Math.cos(a));c.rotate(-a+.13*Math.cos(ix*9));
     oval(0,0,size,size*.83,winners.has(ix)?'#f82b10':'#fff2c8',ink,.26);
     arc(c,0,0,.87*size,.63*size,.28,2.3,winners.has(ix)?'#8e1f14':'#bc894a',.31);
     oval(-.26*size,-.33*size,.31*size,.11*size,'white',null,0,-.4);
     c.restore();
    }
   }
 }
 function tableau(){
   c.fillStyle='#178786';c.fillRect(-50,-50,200,200);
   bowl(64,40,32,[[0,1],[5,6],[10.3,13],[15.8,20],[20.9,27],[26.4,33]],2.44,large);
   bowl(24,69,18,[[3.7,2],[10.8,8]],3.82,new Set([0]));
 }
 tableau();
 const u=ease(part(t,.36,.67));
 const away=ease(part(t,.75,.97));
 const x=64-40*u-37*away, y=40+29*u+84*(1-ease(part(t,.02,.26)))+65*away;
 c.save();c.translate(x,y);c.rotate(.05+.5*u);
 stroke([[6,10],[29,40]],ink,7);stroke([[6,10],[29,40]],'#9c3818',5);stroke([[9,12],[29,38]],'#f3993e',1.1);
 oval(0,0,15.8,15.8,'#efae36',ink,1.1);
 arc(c,0,0,15,15,3,5.2,milk,.7);
 oval(0,0,13.5,13.5,null,ink,.75);
 c.clip();c.rotate(-.05-.5*u);c.scale(1.55,1.55);c.translate(-x,-y);tableau();
 c.restore();
 arc(c,x,y,11.8,11.8,3.25,4.14,'#fffce9',.9);
}
module.exports={s69,s176};
