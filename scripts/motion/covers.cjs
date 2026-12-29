// Cues are measured on the final proofs, including replacement illustrations.
// Custom trajectories are in the same 100-unit coordinate space as ink.cjs.
const {ink,milk,red,gold,part,ease,wave,tau}=require('./ink.cjs');
const act=draw=>(c,g,t)=>{
 if(t<=0||t>=1)return;
 c.save();c.globalAlpha=Math.min(1,wave(t)*6);
 draw(g,t,c);c.restore();
};
function ash(g,t,x,y){
 for(let i=0;i<9;i++){
  const u=part(t,(i%4)*.13,.52+(i%4)*.14);
  if(u<=0||u>=1)continue;
  const size=1.2*wave(u);
  g.oval(x+(i-4)*10*u,y-(31+i%3*5)*4*u*(1-u)+12*u,size,size*1.53,i%2?gold:red,ink,.38);
 }
}
function flame(g,t,x,y){
 const f=Math.sin(t*tau*4);
 g.cut([[x,y],[x-3,y-3,x-1+f,y-8,x+f*2,y-13-f*3],[x+1,y-9,x+5,y-2,x,y]],gold);
 g.oval(x+.6,y-3.5,1,2.4,milk);
}
function lightSweep(g,t,c,x,y,r){
 c.save();c.translate(x,y);c.rotate(.48);
 c.beginPath();c.arc(0,0,r,0,tau);c.clip();
 c.translate(r*(ease(t)*2.7-1.35),0);c.globalAlpha*=.46;
 g.cut([[-3,-60],[5,-60],[0,60],[-3,60]],milk);
 g.cut([[7,-60],[9,-60],[3,60],[2,60]],milk);
 c.restore();
}
function sparks(g,t,points){
 points.forEach(([x,y],i)=>g.cue(['shine',x,y,i%2?6:8],part(t,.18*i,.53+.18*i)));
}
module.exports={
 p0:act((g,t)=>{ // A mouse squeaks. Its shadow answers.
   g.cue(['sound',32,74,13,-18],part(t,.02,.43));
   g.cue(['sound',41,42,24,166],part(t,.37,.94));
 }),
 p1:[['gull',22,37,48],['shine',82,13,11]],
 p2:act((g,t)=>{flame(g,t,6,29);flame(g,t+.12,91,30)}),
 p3:act((g,t)=>{ // Pollen and a small visitor.
   const x=12+74*t,y=26+11*Math.sin(t*Math.PI*1.2);
   g.oval(x-1.4,y-1.55,1.9,1.18+.74*Math.cos(tau*7*t),milk,ink,.32,-.56);
   g.oval(x,y,2.6,1.6,gold,ink,.51);
   g.stroke([[x-.4,y-1.46],[x-.55,y+1.37]],ink,.98);g.oval(x+1.9,y,.85,1.08,ink);
 }),
 p4:act((g,t,c)=>{ // Light passes just under the whale's eye.
   c.save();c.translate(12,49);c.rotate(-.27*Math.sin(Math.PI*t));
   c.globalAlpha*=.42;g.cut([[0,0],[96,-11],[96,11]],milk);c.restore();
   g.cue(['glow',11,47,9],t);g.cue(['bubble',83,84,18],t);
 }),
 p5:[['note',39,56,27],['note',62,55,36]],
 p6:[['bubble',68,66,26],['fall',24,54,29]],
 p7:[['snow',37,43,42],['snow',76,32,24]],
 p8:act((g,t)=>ash(g,t,50,52)),
 p9:[['rays',53,53,24],['shine',72,59,9]],
 p10:[['rays',60,63,12,66],['tap',75,24,14,36]],
 p11:act((g,t)=>{g.cue(['tap',23,63,12,12],part(t,0,.5));g.cue(['tap',65,53,13,24],part(t,.4,.97))}),
 p12:act((g,t)=>{ // A few grains fall, the hare sleeps through it.
   for(let i=0;i<6;i++){
     const u=part(t,i*.095,.45+i*.095);
     if(u>0&&u<1)g.oval(50+1.35*Math.sin(i),44+19*u*u,.89,1.17,gold,ink,.29);
   }
 }),
 p13:[['steam',49,43,33]],
 p14:[['bubble',47,87,34],['bubble',78,78,21]],
 p15:[['wind',4,41,35,1],['shine',80,20,8]],
 p16:[['bubble',86,88,35],['tap',78,49,12,90]],
 p17:act((g,t)=>{g.cue(['ring',23,64,16],part(t,0,.48));g.cue(['ring',77,64,16],part(t,.35,1));g.cue(['fall',64,28,33],part(t,.04,.56))}),
 p18:act((g,t,c)=>{lightSweep(g,t,c,68,49,21);g.cue(['shine',65,48,7],part(t,.37,.86))}),
 p19:[['rain',77,20,23],['glow',16,17,14]],
 p20:[['whiteSound',61,24,26,-17],['glow',72,56,20]],
 p21:act((g,t)=>sparks(g,t,[[18,28],[47,47],[78,18]])),
 p22:[['dust',34,34,20],['fall',32,42,37]],
 p23:act((g,t)=>{ // One thought travels along the line.
   [[26,54],[47,45],[65,35],[82,27]].forEach(([x,y],i)=>g.cue(['rays',x,y,15,0],part(t,i*.19,.38+i*.19)));
 }),
 p24:act((g,t,c)=>{lightSweep(g,t,c,49,50,35);g.cue(['shine',53,46,6],part(t,.19,.71))}),
 p25:[['note',13,38,23],['note',35,33,30]],
 p26:[['dust',48,64,32],['shine',46,83,8]],
 p27:[['wind',2,50,42,1],['rays',87,43,11,4]],
 p28:[['ring',53,90,24],['wind',4,64,24,1]],
 p29:[['wind',7,65,34,1],['dust',33,81,14]],
 p30:[['rain',52,27,13],['fall',88,60,28]],
 p31:[['tap',21,52,11,-72],['tap',82,47,12,64]],
 p32:act((g,t,c)=>{lightSweep(g,t,c,45,42,37);g.cue(['tap',16,82,11,14],part(t,.43,.91))}),
 p33:[['tap',16,57,10,-22],['tap',73,50,10,34]],
 p34:act((g,t)=>{ // A straggler changes flocks.
   g.bird(19+64*ease(t),29+49*t-3*wave(t),4.4,t,ink);
 }),
 p35:act((g,t)=>sparks(g,t,[[10,24],[46,10],[79,28],[81,77]])),
 p36:act((g,t,c)=>{
   // Echo the pendulum arc, following the radius of the actual cord.
   c.save();c.translate(49,3);c.rotate(1.06-ease(t)*1.42);
   g.cut([[-.3,61],[-11,60,-15,59,-26,56],[-12,62,-3,63,0,62]],milk);
   c.restore();
 }),
 p37:[['tap',46,48,18,-62],['tap',81,27,11,49]],
 p38:[['wind',10,59,30,1],['ring',52,85,25]],
 p39:[['dust',46,87,23],['tap',72,74,15,60]],
 p40:act((g,t)=>sparks(g,t,[[13,22],[36,55],[77,44]])),
 p41:act((g,t)=>{ // Two taps. A third would be unwise.
   g.cue(['tap',28,70,11,25],part(t,.01,.28));g.cue(['tap',28,70,13,25],part(t,.34,.57));
   g.cue(['rays',53,35,14,-72],part(t,.52,.99));
 }),
 p42:[['rain',12,17,14],['rain',81,21,16]],
 p43:act((g,t)=>{g.cue(['sound',31,38,10,8],part(t,0,.36));sparks(g,part(t,.23,1),[[43,32],[63,28],[85,21]])}),
 p44:[['wind',3,33,54,1],['rays',77,28,14,-78]],
 p45:[['glow',49,18,17],['shine',73,18,10]],
 p46:[['heart',85,23,19],['shine',56,70,7]],
 p47:[['tap',50,26,14,18],['shine',80,46,9]],
 p48:[['rays',40,40,13,29],['rays',36,38,11,-44]],
 p49:act((g,t)=>sparks(g,t,[[36,16],[49,12],[62,16]])),
 p50:[['bubble',63,81,38],['bubble',28,56,32]],
 p51:[['shine',30,69,13],['shine',72,77,8]],
 p52:[['ring',77,76,17],['ring',78,77,20]],
 p53:[['tap',69,47,12,-16],['heart',67,38,22]],
 p54:act((g,t)=>sparks(g,t,[[23,79],[52,68],[81,85]])),
 p55:[['rain',32,53,32],['rain',71,56,26]],
 p56:[['note',70,52,27],['note',86,40,29]],
 p57:act((g,t)=>{g.path([[20,93],[27,75],[36,59],[44,46],[57,33],[64,23]],ease(t),red);g.cue(['shine',63,15,8],part(t,.6,1))}),
 p58:[['dust',77,84,21],['tap',79,80,14,22]],
 p59:[['heart',83,36,23],['shine',78,58,10]],
 p60:[['shine',77,42,10],['shine',27,70,11]],
 p61:[['shine',52,45,7],['tap',51,37,11,14]],
 p62:act((g,t)=>{g.cue(['coin',42,57,33,-17],t);g.cue(['coin',48,64,29,15],part(t,.19,.93))}),
 p63:[['coin',73,47,44,6],['coin',83,57,38,9]],
 p64:act((g,t)=>{ // Choose a branch before curiosity takes you elsewhere.
   g.path([[44,99],[43,80],[42,66],[37,52],[31,45],[24,38],[13,33]],ease(t),red);
   g.cue(['gull',59,19,33],part(t,.1,.98));
 }),
 p65:act((g,t)=>sparks(g,t,[[20,58],[48,56],[65,53],[78,52]])),
 p66:[['tap',28,42,13,-19],['shine',75,38,8]],
 p67:[['tap',18,44,17,-26],['trace',43,88,64,59]],
 p68:[['glow',53,16,15],['shine',72,32,7]],
 p69:act((g,t)=>{for(let i=0;i<5;i++)g.cue(['rays',16+i*16,33+i*1.5,10,22],part(t,.15*i,.38+.15*i))}),
 p70:[['ring',49,49,16],['ring',81,74,17]],
 p71:[['shine',45,42,8],['dust',63,77,29]],
 p72:[['heart',56,26,16],['rays',79,45,10,90]],
 p73:[['shine',66,36,9],['shine',88,46,7]],
 p74:[['wind',6,64,62,1],['ring',53,90,16]],
 p75:[['rain',29,52,14],['glow',71,47,14]],
 p76:[['ring',35,86,23],['ring',65,68,14]],
 p77:[['wind',5,20,34,1],['wind',56,83,35,1]],
 p78:[['sound',23,68,14,-59],['sound',76,25,19,20]],
 p79:[['tap',49,49,20,-64],['dust',49,53,23]],
 p80:[['tap',52,31,18,-16],['shine',58,16,8]]
};
