// The drawings measure 100 units square. Contours follow the ink, with joints
// at hinges, heels and stems. Time runs from 0 to 1 for each little scene.
const {ink,milk,gold,red,tau,ease,part,wave}=require('./ink.cjs');
const {sin,cos,abs,PI}=Math;
const pulse=(t,a,b)=>wave(part(t,a,b));
const step=(t,a,b)=>ease(part(t,a,b));
const hold=(t,a,b,c,d)=>step(t,a,b)-step(t,c,d);
const arc=(t,a,b)=>{const u=part(t,a,b);return 4*u*(1-u)};
const hinge=(a,b,r,x=0,y=0,s=1)=>({at:[a,b],r,x,y,s});
const paper=[2,3], ocean=[3,5], dark='#13100f';
const toss=(t,a,b)=>arc(t,a,b)+.19*arc(t,b,b+.11)+.034*arc(t,b+.11,b+.17);
function curtain(c,g,t,shade){
  const u=hold(t,0,.37,.53,1);
  for(let i=0;i<2;i++){
    c.save();if(i){c.translate(100,0);c.scale(-1,1)}
    g.clip([0,0,50.4,100],()=>{
      for(let j=0;j<6;j++){
        const x=(51-j*7)*u-8;
        g.cut([[x-16,0],[x+7,0],[x+4,29,x+2,56,x+8,87],[x+5,91,x-5,91,x-9,86]],shade,ink,1.1);
        g.cut([[x+5,0],[x-2,40,x+3,82],[x-2,62,x-4,31,x+5,0]],ink);
        g.cut([[x,70],[x+3,89],[x-1,80]],ink);
        g.stroke([[x-2,4],[x-3,29],[x-4,39]],'#ec7558',.38);
      }
    });
    c.restore()
  }
}
module.exports={
 // Jamming the sofa through a door. The top cushion catches the jamb twice.
 s0(c,g,t){
   const u=arc(t,0,.52)+.68*arc(t,.52,.91);
   const couch='M71 18Q57 18 45 25Q38 25 10 37Q-1 43 4 61Q6 71 11 72L12 95L43 98L48 90L71 78Z';
   g.erase(couch,dark);
   g.erase('M0 28H11V90H0Z',[5,10]);
   g.draw(couch,hinge(45,83,9*u,7*u,-5*u));
   g.draw([70,0,30,100],{});
 },
 // The slice lifts from the plate. The fruit remains behind.
 s1(c,g,t){
   const z=hold(t,.02,.41,.5,.96),slice='M10 76L10 59L30 37Q32 12 53 7L68 7L69 18Q100 29 95 39L88 59L73 64Q68 52 58 62L53 66L11 77Z';
   g.erase([0,0,100,79],paper);
   g.oval(50,60,49,26,milk,ink,1);g.oval(50,61,42,21,null,ink,.47);
   g.oval(43,65,23*z,3*z,'#35271c55');
   g.pose(hinge(54,59,-9*z,-3*z,-7*z),()=>{
     g.cut([[42,64],[87,52],[86,60],[47,70]],gold,ink,.9);
     g.draw(slice,{key:paper});
   });
   g.draw('M46 79Q46 68 57 65Q66 51 76 65Q87 69 81 78L57 83Z',{});
 },
 // The package speaks through the lid.
 s2(c,g,t){
   const lid='M4 27L25 20Q33 8 44 14L73 5L84 16Q90 16 92 23L100 43L100 52L54 85L29 68L13 79L3 64Z';
   const z=arc(t,0,.51)+.6*toss(t,.51,.81);
   g.erase('M0 0H100V46L5 34Z',paper);g.cut([[6,29],[96,42],[86,60],[56,84],[27,67],[13,78],[5,61]],dark);
   g.draw(lid,hinge(5,47,-11*z,0,-2*z));
 },
 s3(c,g,t){
   // Peaches from the back of the basket soar over its arched handle.
   const fruit='M32 41Q37 19 55 29L61 37Q53 37 46 53L44 55L34 47Z';
   for(const [i,x] of [29,51,69].entries()){
     const z=toss(t,i*.17,.47+.17*i);
     if(z>0)g.pose(hinge(45,42,80*z*(i-1),x-45,14-40*z,.8),()=>{
       g.oval(45,40,15,16,'#ffb545',ink,.85);
       g.draw(fruit);
       for(let j=0;j<5;j++)g.stroke([[43+j,54],[50+j,51],[54+j,44]],'#bb3015',1.4);
     });
   }
   g.draw('M0 57Q47 71 100 56V100H0Z');
 },
 s4(c,g,t){
   // Pull drawers open on their runners, from the bottom drawer upward.
   for(let i=2;i>=0;i--){
     const u=pulse(t,.22*(2-i),.22*(2-i)+.53),y=41+14*i;
     g.erase([70,y,21,14],dark);
     g.cut([[70,y],[91,y],[91+5*u,y+9*u],[91+5*u,y+14+9*u],[70,y+14]],'#be8554',ink,.8);
     g.cut([[72,y+1],[89,y+1],[90+4*u,y+8*u],[71+4*u,y+8*u]],'#4e3627',ink,.4);
     g.draw([70,y,21,14],{x:4*u,y:8*u,s:1+.08*u,at:[70,y]});
   }
   const u=hold(t,0,.38,.7,1);
   g.erase([50,0,30,24],paper);g.stroke([[77,6],[80,6]],ink,2.7);
   g.draw([50,0,30,23],{...hinge(76,5,15*u),key:paper});
 },
 s5(c,g,t){
   // The central stopper pulls free and turns over in the air.
   const p='M42 15L50 7H61L69 15L64 26L63 34L49 34L49 27Z';
   const z=toss(t,.06,.77);
   g.erase(p,ocean);g.oval(56,33,5.5,1.3,ink);
   g.draw(p,{...hinge(56,20,360*step(t,.13,.7),-10*z,-12*z),key:ocean});
 },
 s6(c,g,t){
   const p='M8 19L81 6L100 47L21 63Z',z=hold(t,.01,.43,.55,.93);
   g.erase('M0 0H100V56L21 64L0 33Z',paper);
   g.cut([[5,30],[80,18],[99,51],[22,72]],milk,ink,.85);
   g.stroke([[9,30],[54,47],[85,23]],ink,1);
   g.stroke([[11,49],[36,42]],ink,.7);
   g.draw(p,hinge(57,36,15*z,-12*z,-7*z));
 },
 s7(c,g,t){
   // Hold the cup by the handle for a sip, then clink the saucer.
   const p='M9 21Q12 12 60 14L66 20Q77 13 81 27C103 10 108 49 79 56L67 67L59 70L64 76Q42 83 24 76L29 70Q13 60 9 21Z';
   const z=hold(t,0,.45,.5,.81)+.12*arc(t,.81,.96);
   g.erase([0,0,100,72],paper);g.draw([0,70,100,30],{});g.oval(49,69,47,11,milk,ink,1);g.oval(49,69,45,9,null,red,1);
   g.oval(42,72,21,6,milk,ink,.72);
   g.draw(p,{...hinge(80,42,7*z,2*z,-10*z),key:paper});
 },
 s8(c,g,t){
   // Curtain call. The dog trots away and re-enters from stage left.
   const dog='M12 89L27 54Q17 32 39 33L32 50L57 49L65 32L85 39L84 52L71 54L81 88Z';
   const h=step(t,0,1);
   g.erase([17,29,64,53],dark);
   g.erase([10,81,72,8],[9,94]);
   g.clip([10,26,74,70],()=>{
     g.draw(dog,{x:112*(h-(t<.5?0:1)),y:-4*abs(sin(t*PI*6))});
   });
   g.draw('M0 0H46Q40 25 14 41L19 80L0 83ZM100 0H57Q62 27 86 42L81 80H100Z',{});
   curtain(c,g,t,'#c52315');
 },
 s9(c,g,t){
   // The wheels freewheel on the stand. Spin the spokes in perspective.
   const z=step(t,0,1);
   for(const [x,y,rx,ry] of [[19.5,77,15.5,17.3],[63.5,77,11.8,15.8]]){
     g.oval(x,y,rx,ry,'#f4b0a1');
     for(let i=0;i<15;i++){
       const a=i*tau/15+1.67*z;
       g.stroke([[x,y],[x+rx*sin(a),y+ry*cos(a)]],ink,.55);
     }
     g.oval(x,y,2,2,milk,ink,1);
   }
   g.draw('M17 77L33 43L36 52L22 79ZM43 75L60 74L52 61L57 60L63 71L69 58L72 58L66 78L41 82Z');
   const basket='M7 36L32 37L29 55L8 55Z';
   g.lift(basket,[20,31],hinge(29,48,33*sin(2*tau*t)*wave(t)));
   // White ribbon caught in a wheel.
   const r=tau*t*1.6;
   g.oval(19.5+12*cos(r),77+14*sin(r),2.5*wave(t),1.9*wave(t),milk,ink,.48,r);
 },
 s10(c,g,t){
   const flag='M59 43L66 0L85 4L81 19L71 16L70 51L61 51Z',z=hold(t,.05,.4,.72,.95);
   g.erase(flag,paper);g.erase('M59 17L76 20V49H59Z',milk);g.stroke([[61,17],[82,20]],ink,1);
   g.draw(flag,hinge(65,44,83*z));
   const x=-30+61*step(t,0,.69);
   if(t<.7)g.clip('M0 90L49 90L51 56L20 63L0 63Z',()=>{
     const y=77-21*step(t,0,.69);
     g.cut([[x-13,y],[x+12,y],[x+24,y-9],[x,y-9]],red,ink,1);
     g.stroke([[x,y-9],[x+4,y-2],[x+24,y-9]],ink,.55);
   });
 },
 s11(c,g,t){
   const x=51.5,y=58.7;
   g.erase([x,y,12.35],milk);
   for(let i=0;i<12;i++){
     const a=i*tau/12;
     g.stroke([[x+11*sin(a),y+11*cos(a)],[x+14*sin(a),y+14*cos(a)]],ink,1)
   }
   for(const [a,l] of [[-.99,12],[1+tau*step(t,0,.83),13]])
     g.cut([[x-1,y],[x+l*sin(a),y-l*cos(a)],[x+1,y+1]],ink,ink,.7);
   g.oval(x,y,2.1,2.1,red,ink,.9);
   const p='M44 28L51 28L59 22L68 25L61 35L53 38L44 33Z';
   g.lift(p,dark,hinge(55,37,13*sin(t*tau*3),0,-5*abs(sin(t*tau*3))));
 },
 s12(c,g,t){
   // Luggage picked up and dropped heavily on the bed.
   const p='M5 54L24 53L25 45L42 44L45 53L62 57L61 93L52 97L5 91Z';
   const z=toss(t,.01,.72);
   g.erase([0,48,65,52],paper);g.erase([4,43,33,31],dark);g.cut([[5,45],[36,45],[36,78],[5,78]],'#573b2a',ink,1);for(let j=0;j<3;j++){g.cut([[8,47+j*10],[32,47+j*10],[32,56+j*10],[8,56+j*10]],'#c8a77d',ink,1);g.oval(20,51+j*10,1.8,1.8,milk,ink,.9);}
   g.cut([[36,42],[64,42],[66,88],[36,82]],milk,ink,1);
   g.cut([[34,52],[68,44],[70,79],[33,76]],'#be2918',ink,.88);
   for(let i=0;i<7;i++)g.stroke([[39+i,52],[37+i,75]],ink,.4);
   g.oval(30,95,21,1.8,'#2418195c');
   g.draw(p,hinge(33,46,-12*z,27*z,-23*z));
 },
 s13(c,g,t){
   // Two links lock under tension, then spring apart.
   const sep=step(t,.08,.32)-1.84*step(t,.48,.56)+.84*step(t,.6,.96);
   g.erase([0,22,100,52],paper);
   g.draw([0,21,50,53],hinge(0,40,6*sep,9*sep,0,1+.09*sep));
   g.draw([50,21,50,53],hinge(100,40,8*sep,-8*sep,0,1+.09*sep));
 },
 s14(c,g,t){
   const l='M27 31L8 58L1 74L18 82L24 64L32 49Z',r='M72 31L92 57L99 73L82 81L76 64L68 48Z';
   for(const [i,p] of [l,r].entries()){
     const z=pulse(t,.12*i,.88+.12*i);
     g.erase(i?'M72 31L100 52V85L81 81L76 64L68 48Z':'M27 31L0 53V85L18 82L24 64L32 49Z',paper);g.draw(p,hinge(i?70:30,38,(i?-1:1)*31*z));
   }
 },
 s15(c,g,t){
   // Listening to one sound, then another.
   const head='M31 27Q39 9 49 8Q63 -5 78 6L92 19L85 39L79 33Q74 44 57 37Q42 48 31 27Z';
   const angle=19*hold(t,0,.23,.35,.6)-21*hold(t,.35,.6,.72,1);
   g.erase(head,paper);g.oval(60,39,12,8,milk);
   g.draw(head,{...hinge(59,37,angle),key:paper});
   const w=sin(t*tau*3)*wave(t);
   g.lift('M14 73L5 76L1 87L9 92L19 91L20 83L11 82Z',paper,hinge(19,87,27*w));
 },
 s16(c,g,t){
   const p='M0 32Q12 5 45 17L86 56L86 68L39 81L0 77Z';
   const z=hold(t,0,.54,.63,.97);
   g.erase(p,paper);
   g.cut([[0,68],[87,67],[32,80],[0,77]],'#554018');
   for(let i=0;i<4;i++)g.stroke([[0,71+2*i],[85,67+i]],ink,.55);
   g.draw(p,{...hinge(85,67,0,0,0,1-.53*z),key:paper});
   g.oval(75.7,21.4,5.6,5.6,'rgba(18,119,74,'+hold(t,.52,.6,.8,.98)+')');
 },
 s17(c,g,t){
   const p='M1 71L58 0L90 1L93 67L96 78L97 92L14 88Z';
   const u=sin(t*tau*2)*wave(t);
   g.erase([0,0,100,84],paper);
   g.draw(p,{...hinge(49,83,15*u,4*u,-6*wave(t)+3*u),key:paper});
   g.draw('M0 82L11 81L17 87Q35 74 47 83L67 89L82 83L100 81V100H0Z',{});
 },
 s18(c,g,t){
   // Flour springs up and down in its pan and drives a calibrated needle.
   const pressure=sin(t*tau*2.3)*wave(t);
   g.lift('M0 0H68L70 20L61 43H11L0 30Z',paper,{y:7*pressure,key:paper});
   g.cut([[35,43],[51,43],[51,49],[35,49]],ink);g.oval(36,70,16.6,16.6,milk);
   const a=.68-1.9*pressure,x=36,y=70;
   g.cut([[x-2*cos(a),y-2*sin(a)],[x+16*sin(a),y-16*cos(a)],[x+2*cos(a),y+2*sin(a)]],red,ink,.65);
   g.oval(x,y,2.8,2.8,red,ink,.8);
 },
 s19(c,g,t){
   // The pot and fern stay behind the rotating can and its arched handle.
   const p='M9 53Q19 47 42 51L42 69L55 54L54 47Q55 42 60 46L70 54Q74 64 62 60L45 85L45 96H9Z';
   const handle='M11 72C-16 30 38 13 38 52L32 52C31 22 0 44 11 65Z';
   const u=hold(t,0,.38,.63,.99);
   g.erase([0,29,51,71],ocean);
   g.erase([45,45,24,26],ocean);
   g.draw('M38 28H97V44H48V58H42V51L34 47L29 38Z');
   for(let j=0;j<5;j++){
     const x=44+5*j;
     g.stroke([[60,75],[x,46]],ink,1.15);
     for(let k=0;k<6;k++){
       const px=x+(60-x)*k/7,py=46+k*4;
       g.cut([[px,py],[px-3,py-6,px-8,py-5],[px-5,py-2,px,py]],milk,ink,.75);
       g.cut([[px,py+1],[px,py-4,px+6,py-5],[px+5,py-2,px,py+1]],milk,ink,.75);
     }
   }
   g.cut([[44,72],[72,72],[66,94],[48,94]],'#aa2416',ink,1);
   for(let i=0;i<6;i++)g.stroke([[45+i,73],[49+i,93]],ink,.36);
   g.draw([55,71,19,25]);
   const pose=hinge(29,57,39*u,-1*u,-26*u);
   g.draw(handle,pose);g.draw(p,pose);
   for(let i=0;i<6;i++){
     const z=part(t,.35+i*.047,.63+i*.047);
     const x=62+i*.8+8*z,y=52+17*z*z;
     g.oval(x,y,1.2*wave(z),3*wave(z),'#a4d4ee',ink,.22,-.3);
   }
 },
 s20(c,g,t){
   const apples=[[59,47],[85,55],[52,35]];
   for(const [i,[x,y]] of apples.entries()){
     const z=toss(t,.04+.12*i,.55+.12*i);
     g.lift([x,y,4.55],dark,hinge(x,y,126*z,-11*z,(90-y)*z));
   }
 },
 s21(c,g,t){
   const z=sin(t*tau)*wave(t),y=wave(t);
   g.lift(null,[2,98],{...hinge(50,31,20*z,14*z,-7*y,1-.24*y),key:[2,98]});
 },
 s22(c,g,t){
   const p='M24 52Q49 43 70 52H72V95H24Z',a=hold(t,.02,.4,.58,.96);
   g.erase(p,'#282217');
   for(let j=0;j<5;j++)g.stroke([[24,57+j*7],[40,54+j*7],[70,61+j*6]],'#696033',.85);
   g.draw(p,{at:[71,53],sx:cos(1.32*a),y:-3*a,sy:1+.14*a});
   g.draw([70,49,5,46],{});
 },
 s23(c,g,t){
   // Lift the bow, set it on the strings and play three long strokes.
   const bow='M53 98L93 8L99 10L60 100Z';
   const z=hold(t,0,.25,.8,1),a=sin(t*tau*3)*z;
   g.erase('M51 100L91 7H100V100Z',paper);g.draw(bow,hinge(76,55,94*z,-36*z+16*a,2*z+8*a));
 },
 s24(c,g,t){
   const lid='M21 39L63 0H87L85 7L27 42Z';
   const u=hold(t,.08,.46,.58,.99);
   g.erase([0,0,100,40],paper);
   g.cut([[20,40],[84,38],[98,40],[61,48]],ink);
   g.cut([[20,40],[63,6+27*u],[98,25+9*u,85,39]],ink);
   g.draw(lid,hinge(23,40,31*u));
   g.stroke([[78,44],[64+7*u,7+27*u]],ink,4.7);
   g.stroke([[78,44],[64+7*u,7+27*u]],milk,2.6);
   for(let i=0;i<7;i++){
     const x=11+5*i,y=57+.16*x;
     const d=pulse(t,.05+i*.09,.25+i*.09);
     g.cut([[x,y],[x+3,y+.5],[x+9,y-3],[x+5,y-4]],'rgba(33,17,11,'+d+')');
   }
 },
 s25(c,g,t){
   const a=toss(t,.02,.52),b=toss(t,.22,.81);
   g.lift([22,8,19,12],ocean,hinge(32,14,-26*a,-12*a,-11*a));
   g.lift([59,0,17,13],ocean,hinge(67,8,18*b,20*b,-7*b));
   const p='M0 25L24 25L20 19H44V35L54 60V98H0Z';
   g.lift(p,ocean,{...hinge(43,93,-5*a,-1*a),key:ocean,tolerance:28});
 },
 s26(c,g,t){
   // A pan slides onto the middle rack, past the open oven door.
   const pan='M0 53L21 45L27 51L85 60L90 68L100 70L92 86L69 99L6 86Z';
   const z=hold(t,.04,.45,.63,1);
   g.erase([0,44,100,56],paper);g.cut([[34,41],[95,41],[95,68],[34,68]],milk,ink,1);g.stroke([[35,62],[95,62]],ink,.7);
   g.cut([[34,29],[88,29],[88,56],[34,56]],dark);
   for(let i=0;i<5;i++)g.stroke([[34,54-i],[88,54-i]],i%2?ink:milk,.38);
   g.cut([[34,56],[88,56],[81,56+13*z],[26,56+13*z]],milk,ink,1.1);
   g.draw(pan,hinge(50,74,0,10*z,-32*z,1-.49*z));
 },
 s27(c,g,t){
   // Both boots use the complete front silhouette. One marches behind the other.
   const boot='M4 24Q4 7 32 10Q47 9 50 24L47 31Q58 42 50 46L53 58L68 66Q76 67 76 85Q54 101 7 88L7 59L9 32Z';
   const a=toss(t,0,.37),b=toss(t,.37,.79);
   g.erase(null,paper);
   g.oval(48,89,43,3,'#101b22');
   g.draw(boot,{...hinge(62,87,9*a,22,-10-12*a,.89),key:paper});
   g.draw(boot,{...hinge(62,87,12*b,3*b,-8*b),key:paper});
 },
 s28(c,g,t){
   // The deep cross in a loaf separates at the score.
   const origin=[51,33];
   const u=hold(t,0,.35,.58,.95);
   g.erase([0,0,100,91],paper);
   const seam=['M51 33Q19 33 6 72L-3 73V0H20Q36 25 51 33Z','M51 33Q36 25 20 0H100V27Q80 11 51 33Z','M51 33Q80 11 100 27V98H80Q65 59 51 33Z','M51 33Q65 59 80 98H0V73L6 72Q19 33 51 33Z'];
   seam.forEach((p,i)=>g.draw(p,{at:origin,x:(i===0?-9:i===2?9:0)*u,y:(i===1?-14:i===3?9:0)*u,r:(i%2?-6:6)*u}));
 },
 s29(c,g,t){
   const p='M10 61Q11 52 34 52Q49 41 57 51L84 37L95 44L89 52L79 49L65 58Q68 68 49 73Q40 90 19 86Q7 80 10 61Z';
   const u=hold(t,0,.43,.58,1);
   g.lift(p,'#681312',hinge(25,71,-25*u,-6*u,-7*u,1+.15*u));
 },
 s30(c,g,t){
   const brushes=['M9 10L34 3L46 53H33L17 41Z','M49 52L42 52L46 0L57 0Z','M52 52L65 23L56 9L81 4L89 17L70 24L61 52Z','M61 52L82 18L92 22L71 52Z'];
   g.erase([0,0,100,52],paper);
   brushes.forEach((p,i)=>{
     const z=arc(t,.13*i,.57+.13*i);
     g.draw(p,{...hinge(41+i*8,52,(i<2?16:-22)*z,0,-4*z),key:paper});
   });
   g.draw('M29 51Q51 56 75 50L76 98H27Z',{});
 },
 s31(c,g,t){
   const left='M44 14L0 23V100H50V14Z',right='M50 14L98 16L100 18V100H50Z';
   const u=sin(t*tau)*wave(t);
   g.erase([0,18,100,82],paper);for(const [i,p] of [left,right].entries()){
     const r=(i?1:-1)*(21*u);
     g.draw(p,{...hinge(50,15,r),key:paper});
   }
   g.draw('M13 0H90L83 18L49 15L22 24Z',{});
 },
 s32(c,g,t){
   // Books tumble upwards one by one and land with a small rebound.
   const books=['M9 12L48 4L90 12L89 27L52 39L9 31Z','M5 30L54 39L96 27L97 47L59 58L2 45Z','M3 46L59 57L93 48L93 65L60 76L3 68Z'];
   g.erase('M0 0H100V63L55 75L0 64Z',paper);g.erase([84,53,16,9],paper);
   for(let i=2;i>=0;i--){
     const z=toss(t,.14*i,.52+.14*i);
     g.draw(books[i],{...hinge(50,32+i*16,(i%2?-1:1)*6*z,7*z*(i-1),-12*z),key:paper});
   }
 },
 s33(c,g,t){
   // A foreground row of trees crosses the sky between the uprights.
   const u=step(t,0,1);
   for(const p of ['M-2 4L14 7L10 30H-2Z','M20 9L69 16V31H18Z','M81 19L100 22V34H81Z']){
     g.clip(p,()=>{
       g.erase([0,0,100,38],[58,18]);
       for(let j=0;j<5;j++)g.draw([23,16,44,16],{x:36*j-25-36*u,y:3});
     });
   }
 },
 s34(c,g,t){
   // Alternate the two complete running shoes. The smaller shoe is farther
   // from the viewer and passes behind the foreground sole at every stride.
   const shoe='M3 70L7 62Q10 43 20 47Q26 52 34 46Q44 40 50 48L52 54L57 57L63 66L78 70Q86 70 84 82Q81 97 49 93L29 86L16 86Q2 85 3 70Z';
   const a=toss(t,0,.42),b=toss(t,.4,.82);
   g.erase([0,43,100,57],[3,53]);
   g.erase('M16 44L22 34L61 28L79 43Z',[3,53]);g.draw('M0 11H100V42L80 41L65 32L37 30L17 39L0 44Z');
   g.oval(49,91,41,3,'#54312475');
   g.draw(shoe,hinge(47,73,11*a,18-5*a,-20-9*a,.85));
   g.draw(shoe,hinge(59,81,9*b,-2*b,-12*b));
 },
 s35(c,g,t){
   // Roll the ball of yarn around its axle, keeping the tail on the table.
   const p='M12 0H91V72L66 82L28 82L4 98L5 59Z';
   const z=sin(t*tau)*wave(t);
   g.erase([0,0,100,98],paper);
   g.draw(p,{...hinge(50,47,43*z,6*z),key:paper});
   g.draw('M76 66Q111 71 100 100H5L24 89L56 84L85 83Q97 75 76 71Z');
 },
 s36(c,g,t){
   // Roll the awning up, pendulum lamps swing under the lintel.
   const u=hold(t,.01,.37,.66,.99);
   const roof='M19 36L26 27H68L81 34L81 44H19Z';
   g.erase(roof,dark);
   for(const [i,x] of [41,65].entries()){
     g.lift([x-6,43,12,13],ink,hinge(x,42,32*sin(t*tau*2+i)*wave(t)));
   }
   g.draw(roof,{at:[50,27],sy:1-.79*u});
 },
 s37(c,g,t){
   // Pull clear, then bury three shafts in rapid succession.
   const arrows=['M47 43L78 19L79 14L90 8L89 12L96 16L84 25L80 23L49 46Z','M47 42L80 30L83 26L96 24L94 28L99 31L87 37L82 35L49 46Z','M48 43L82 42L87 39L99 39L99 53L87 52L82 48L48 47Z'];
   g.erase('M52 42L75 4L100 4V55L56 51Z',paper);
   g.clip([47,0,53,82],()=>g.draw([0,0,50,86],{at:[47,46],sx:-.98}));
   arrows.forEach((p,i)=>{
     const back=.12+i*.055,end=.62+i*.14;
     const u=hold(t,.02,back,.42+i*.14,end);
     g.draw(p,{...hinge(48,45,3*sin(42*t)*pulse(t,end,end+.13),63*u,(i-2)*19*u),key:paper});
   });
 },
 s38(c,g,t){
   // Overstuffed postbox. One letter spills out and flutters away.
   const redLetter='M29 52L58 43L60 64L36 63Z';
   const front='M19 68L50 59L45 79L17 85Z',z=hold(t,0,.48,.62,1);
   g.erase(front,milk);g.erase(redLetter,milk);
   g.stroke([[15,67],[42,72],[56,56]],ink,.7);
   g.draw(redLetter,hinge(48,55,-25*z,-24*z,-19*z));
   g.draw(front,hinge(30,78,49*z,-9*z,15*z));
 },
 s39(c,g,t){
   // Tap the pot. The branches bend and lemons drop one by one.
   const sway=sin(t*tau*2)*wave(t);
   g.erase([0,0,100,69],ocean);g.draw('M0 0H100V62H52L52 65H46L46 62H26L24 71H0Z',{...hinge(50,65,10*sway),key:ocean});
   g.draw('M28 65Q48 60 72 65L72 96L28 96Z');
   for(const [i,[x,y]] of [[28,49],[85,49]].entries()){
     const z=toss(t,.08+.18*i,.59+.18*i);
     g.draw([x,y,7],hinge(x,y,180*z,(i?1:-1)*10*z,38*z));
   }
 },
 s40(c,g,t){
   // A cold drink picked up from the beach table, ice rattling.
   const cup='M18 61H41L38 91H21Z',u=hold(t,0,.43,.59,.95);
   g.erase(cup,paper);g.stroke([[33,59],[30,85]],ink,3);
   g.cut([[14,84],[43,84],[43,92],[12,92]],milk,ink,.7);
   g.draw(cup,hinge(30,78,-19*u,-11*u,-20*u));
   for(const [i,[x,y]] of [[54,67],[70,75]].entries()){
     const a=sin(t*tau+i)*wave(t);
     g.draw([x,y,8],hinge(x,y,164*a,0,-4*a));
   }
 },
 s41(c,g,t){
   // Hen rises off the clutch and checks under her wing.
   const hen='M2 60L8 35L13 12L22 0H43L57 28L67 29L80 12L94 10L99 49L87 62L72 67L47 68L22 65L18 70Z';
   const z=hold(t,.01,.36,.63,.96);
   g.erase(hen,paper);
   g.oval(49,64,37,13,dark);
   for(const [i,x] of [22,42,61,79].entries()){
     g.pose(hinge(x,62,(i%2?1:-1)*24*z),()=>g.oval(x,62,8,12,milk,ink,.8));
   }
   g.draw(hen,{...hinge(38,67,-8*z,-1*z,-12*z),key:paper});
   g.draw('M0 59L23 70Q30 58 45 68L52 71Q70 55 74 71L99 62V100H0Z');
 },
 s42(c,g,t){
   // Feed a new page through the roller in four line advances.
   const z=hold(t,.02,.7,.8,.99);
   const y=22*(.75*z+.25*Math.round(4*z)/4);
   g.erase([11,20,34,23],paper);g.erase([40,20,22,23],'#223342');
   g.stroke([[42,19],[42,42]],milk,2);
   g.clip([7,0,70,43],()=>g.pose({y:-y},()=>{
      g.cut([[13,23],[47,22],[55,32,61,67],[25,67],[19,29]],milk,ink,.8);
      for(let j=0;j<5;j++)g.stroke([[23+j,40+4*j],[51+j,40+4*j]],ink,.55);
   }));
   g.lift([6,42,53,8],dark,{x:9*sin(t*tau*2)*wave(t)});
 },
 s43(c,g,t){
   // Two matching paths share the jagged fracture in the bowl.
   const seam='L47 45L51 41L58 37L56 33L61 29L57 24L61 19L58 14L61 6';
   const u=toss(t,.01,.8);
   g.erase([0,0,100,52],paper);
   for(const [i,x] of [0,100].entries()){
     const p='M43 51'+seam+'L'+x+' 6V52Z';
     g.draw(p,{...hinge(45,51,(i?15:-14)*u,(i?1:-1)*u*4),key:paper});
   }
 },
 s44(c,g,t){
   // Take up the quill and write in the open notebook.
   const pen='M68 29L70 18L84 9L76 22Z';
   const z=hold(t,0,.34,.71,1);
   g.erase(pen,dark);g.oval(69,28,4,1.4,milk,ink,.63);
   const x=29+17*step(t,.35,.72);
   g.cut([[23,35],[46,32],[49,37],[26,39]],milk,ink,.62);
   g.stroke([[29,36],[x,36-(x-29)*.1]],ink,.5);
   g.draw(pen,hinge(69,26,-22*z,z*(x-69),z*(9+sin(t*tau*12))));
 },
 s45(c,g,t){
   // From the batter's view. The ball spins, lands in the pocket and rebounds.
   const z=toss(t,0,.81),s=hold(t,0,.41,.63,.94);
   g.lift(null,paper,{...hinge(50,85,6*z,0,3*z,1-.08*z),key:paper});
   g.pose({at:[48,53],y:-57*(1-s),s:s,r:-232*z},()=>{
     g.oval(48,53,20,20,milk,ink,1.3);
     for(const side of [-1,1]){
       const pts=[];
       for(let i=-7;i<=7;i++){
         const x=48+side*(7+i*i*.16),y=53+i*2;
         pts.push([x,y]);g.stroke([[x-1,y-.7],[x+1,y+.7]],red,.85);
       }
       g.stroke(pts,red,.58);
     }
   });
 },
 s46(c,g,t){
   // Shuffle the two envelopes and trade places.
   g.erase(null,paper);
   for(const i of [0,1]){
     const u=step(t,0,1),s=i?1:-1;
     g.draw([8,5+i*44,88,41],hinge(50,28+i*44,18*s*wave(t),33*s*wave(t),-44*s*u));
   }
 },
 s47(c,g,t){
   // The ball rolls off its stand, rolling the reflection with it.
   const z=sin(t*tau)*wave(t);
   g.erase([0,0,100,69],paper);g.draw([12,67,74,32]);
   g.draw([50,39,36.9],hinge(50,39,63*z,27*z,5*z*z));
   g.draw('M19 68Q52 77 81 68V98H19Z');
 },
 s48(c,g,t){
   // Two chairs move apart to welcome their guests.
   for(const [i,p] of ['M0 52Q25 45 24 79L41 81L39 100H0Z','M62 80L74 78L73 61Q87 43 100 56V100H60Z'].entries()){
     const u=hold(t,.1*i,.35+.13*i,.57+.07*i,.91+.09*i),sign=i?1:-1;
     g.erase(p,dark);g.draw([24,63,52,15]);g.draw(p,hinge(i?91:10,96,8*u*sign,12*sign*u));
   }
   const u=hold(t,.25,.47,.64,.84);
   g.erase([57,59,12,8],dark);g.oval(62,68,6,1.5,milk);g.draw('M57 60H69L67 66L59 67Z',hinge(62,64,11*u,8*u,-13*u));
 },
 s49(c,g,t){
   // The back shoe is hidden at the heel in the print. Complete its sole.
   const back='M0 43L39 4L72 4Q77 20 76 31L65 31L55 36L32 55L0 64Z';
   const front='M10 78Q8 68 20 65L39 53L50 44L57 35Q62 28 73 32Q79 33 84 24Q94 20 96 34L100 52Q101 73 76 76Q55 92 37 92Q10 93 10 78Z';
   const a=toss(t,0,.4),b=toss(t,.4,.82);
   g.erase(null,paper);
   g.oval(50,90,37,2.4,'#67342e8f');
   g.pose(hinge(12,57,-8*a,6*a,-2*a),()=>{
     g.cut([[5,50],[64,24],[75,21],[83,42,72,44],[45,53],[27,66,5,53]],milk,ink,1.5);
     g.cut([[13,49],[62,18],[74,20],[79,41,62,39],[27,55],[10,53]],'#0c3552',ink,.8);
     for(let j=0;j<6;j++)g.stroke([[60+j*2,37],[66+j,28]],milk,.28);
     g.draw(back,{key:paper,tolerance:28});
   });
   g.draw(front,{...hinge(15,85,-11*b,-5*b,-7*b),key:paper,tolerance:26});
 },
 s50(c,g,t){
   // Swell lifts in two layers, driving spray past the beach parasol.
   const wavelet='M0 48L33 48L37 68L28 62L15 65L27 71L40 75L67 50L100 57V100H0Z';
   const u=sin(t*tau)*wave(t);
   g.erase('M0 45H22L37 60L41 72L64 58H100V100H0Z',paper);
   g.pose({x:9*u,y:-8*wave(t)},()=>{
     g.draw(wavelet,{key:paper});
     g.draw([0,78,100,22],{x:100});g.draw([0,78,100,22],{x:-100});
   });
   g.draw([0,80,100,20],{y:5*u});
   g.draw('M27 94L50 30L54 36L32 95Z');
   g.draw('M0 0H100V57L69 53L38 44L12 38L0 27Z');
 },
 s51(c,g,t){
   // Draw one continuous strand from the winding spindle to the loose loop.
   const spool='M11 0H79V28L70 30V64L78 66L74 75L66 80H17L14 76Z',u=sin(t*tau)*wave(t);
   g.erase([0,0,100,81],paper);
   c.beginPath();c.moveTo(55+10*u,48-9*wave(t));c.bezierCurveTo(95,24,96,74,74,76);c.quadraticCurveTo(56,77,52,90);
   c.strokeStyle=ink;c.lineWidth=2.2;c.stroke();c.strokeStyle=red;c.lineWidth=1.36;c.stroke();
   g.draw(spool,{...hinge(48,43,28*u,11*u,-8*wave(t)),key:paper,tolerance:38});
   g.draw('M20 87L56 78L100 81V100H10Z');
 },
 s52(c,g,t){
   // The curtain drops on a performance for an empty house.
   const u=hold(t,0,.43,.57,.99);
   g.erase([0,0,100,55],ocean);
   g.draw([10,0,89,33],{at:[50,0],sy:1+1.36*u});
   g.draw('M0 32L8 33L9 38L15 33L31 33L37 40L40 34L55 33L61 41L65 34L81 35L88 49L100 51V100H0Z');
 },
 s53(c,g,t){
   // Knife lifts, saws across the loaf and returns.
   const knife='M3 96L11 86L95 59L100 73L40 93L3 100Z',u=hold(t,.01,.36,.68,1);
   g.erase('M0 89L100 57V100H0Z',paper);g.draw(knife,hinge(85,69,18*u,9*sin(t*tau*4)*u,-27*u));
 },
 s54(c,g,t){
   const letter='M36 55L92 45L99 82L41 97Z';
   const z=hold(t,.04,.38,.54,1);
   g.erase('M36 55L94 45L100 65V100H40Z',paper);g.erase([37,84,63,16],paper);
   g.cut([[37,55],[92,45],[92,68],[38,82]],'#e7c999',ink,1);
   for(let i=0;i<9;i++)g.stroke([[42+5*i,56],[39+5*i,69]],ink,.4);
   g.draw(letter,hinge(65,68,-23*z,-29*z,-28*z));
 },
 s55(c,g,t){
   // Pull every slice off the pie toward a different diner.
   const rays=[[95,46],[76,88],[26,86],[2,47],[28,7],[76,8]];
   g.erase(null,paper);
   rays.forEach(([x,y],i)=>{
     const [a,b]=rays[(i+1)%6],z=toss(t,.058*i,.53+.05*i);
     g.draw([[51,46],[2*x-51,2*y-46],[2*a-51,2*b-46]],{...hinge(51,46,4*z,(x+a-102)*z*.15,(y+b-92)*z*.15),key:paper});
   });
 },
 s56(c,g,t){
   const u=wave(t);
   const hull='M0 31L17 29L18 14H39L39 34L56 38L67 52L84 55L73 81H0Z';
   g.erase(hull,paper);g.draw('M39 27L50 16H100V35H39Z');
   for(let j=0;j<9;j++)g.stroke([[0,38+3*j],[65,38+3*j+.8]],'#492815',.22);
   g.erase([0,68,78,11],ink);
   for(let i=0;i<4;i++)g.stroke([[0,70+i],[20,72+i],[65,69+i]],milk,.45);
   g.draw(hull,{...hinge(46,78,6*sin(t*tau*2)*u,17*u,-3*u,1-.18*u),key:paper});
   g.draw('M0 74L12 73L21 77L34 73L46 76L59 72L78 79L85 68H100V100H0Z');
 },
 s57(c,g,t){
   // Tulips bow from the lip of the vase.
   const blooms=['M1 48L15 28L23 30L27 56L21 65L9 62Z','M67 16L75 7L87 10L95 28L84 38L72 33Z','M82 53L94 59L99 78L89 86L73 80Z'];
   const ends=[[14,32],[79,10],[86,56]];
   g.erase([0,0,100,86],paper);
   for(let j=0;j<3;j++){
     const z=hold(t,.08*j,.38+.08*j,.55+.08*j,.84+.08*j);
     const [x,y]=ends[j],dx=(j===0?-6:j===1?-13:4)*z,dy=[-12,9,-27][j]*z;
     c.beginPath();c.moveTo(50,46);c.bezierCurveTo(46+6*j,-5,x+dx,y-27+dy,x+dx,y+3+dy);
     c.strokeStyle=ink;c.lineWidth=2.6;c.stroke();c.strokeStyle=milk;c.lineWidth=1;c.stroke();
     g.draw(blooms[j],{...hinge(x,y,(j-1)*19*z,dx,dy),key:paper});
   }
   g.draw('M35 40H62V46H60L59 58Q82 75 61 100H36Q21 72 40 58Z');
 },
 s58(c,g,t){
   const fiddle='M11 65Q12 49 34 48L44 40L52 39L64 33L72 34L88 24L95 36L72 45L70 58L62 60L53 63L49 75L25 81Q14 80 11 65Z';
   const u=hold(t,0,.39,.62,.96);
   g.erase(fiddle,'#540f0e');
   g.draw(fiddle,hinge(33,59,-27*u,4*u,-16*u,1+.11*u));
 },
 s59(c,g,t){
   // Apple falls, bounces and acquires its bruise on impact.
   const u=toss(t,0,.63),a=step(t,.61,.74);
   g.erase(null,paper);
   g.oval(46,94,33-15*u,3-u,'#301d1bab');
   g.pose(hinge(49,55,-26*u,5*u,-18*u),()=>{
     g.draw('M3 3H96L94 43L74 82Q47 101 18 83L0 63Z',{key:paper,tolerance:24});
     g.draw([32,56,12],{x:30,y:1});
     g.draw([62,57,12],{at:[62,57],s:a});
   });
 },
 s60(c,g,t){
   // Something alive inside. The box totters from corner to corner.
   const a=arc(t,0,.37)-arc(t,.37,.65)+.65*arc(t,.65,.84)-.4*arc(t,.84,.98);
   g.erase(null,paper);
   g.oval(50,91,32-12*abs(a),3,ink);
   g.draw(null,{...hinge(a>0?90:12,83,14*a),key:paper});
 },
 s61(c,g,t){
   // Drive into the distance, turn the wheels, accelerate towards us.
   const z=hold(t,.01,.53,.6,.98);
   g.erase(null,paper);
   g.oval(48+16*z,89-25*z,39-17*z,3,'#521211');
   g.pose(hinge(82,60,-4*z,0,-12*z,1-.46*z),()=>{
     g.draw(null,{key:paper,tolerance:25});
     for(const [x,y,rx,ry] of [[72,69,4,9],[94,49,2,6]]){
       g.oval(x,y,rx,ry,dark);
       for(let j=0;j<7;j++){
         const a=tau*j/7+4*z;
         g.stroke([[x,y],[x+rx*cos(a),y+ry*sin(a)]],milk,.56);
       }
     }
   });
 },
 s62(c,g,t){
   // A rising front of foam breaks over the rocks.
   for(let i=0;i<3;i++){
     const u=part(t,.13*i,.69+.13*i);if(u===0||u===1)continue;
     const h=wave(u),x=4+58*u+8*i,y=87-17*h;
     g.pose({at:[x,y],s:h},()=>{
       g.cut([[x-46,y+8],[x-14,y+7,x-18,y-14,x+6,y-10],[x+22,y-7,x+20,y+4],[x+10,y-5,x+4,y+1],[x,y+11,x+23,y+10],[x-7,y+18,x-46,y+8]],'#123d42',ink,.66);
       for(let j=0;j<10;j++)g.oval(x-19+4*j,y-6-4*sin(.31*j)+.4*sin(j*8),3.1,2+sin(j*7),milk);
       for(let j=0;j<4;j++)g.stroke([[x-36,y+7+j],[x-17,y+3+j],[x-9,y-4+j*.6]],milk,.62);
     });
     for(let j=0;j<12;j++){
       const a=part(u,.04*j,.56+.04*j);
       g.oval(23+32*a+2.7*j+8*i,76-(16+9*sin(j*3.6))*arc(a,0,1),1.4*wave(a),2*wave(a),milk);
     }
   }
 },
 s63(c,g,t){
   // A gust lifts the whole umbrella out of the puddle.
   const p='M2 38L19 8L80 0L99 52L95 70L59 55L40 87L31 96L18 92L32 61Z';
   const z=toss(t,0,.76);
   g.erase([0,0,100,85],paper);
   g.erase([18,82,23,18],paper);
   g.oval(40,93,26,4,'#4b7a89',milk,.8);
   for(let i=0;i<28;i++){
     const x=i*37%110,y=(i*53+118*t)%95;
     g.stroke([[x,y],[x-4,y+9]],milk,.72);
   }
   g.draw(p,{...hinge(49,44,26*z,-8*z,-19*z),key:paper});
 },
 s64(c,g,t){
   // The ball springs out of the back of the net and spins.
   const z=arc(t,.01,.73)+.32*arc(t,.73,.98);
   g.oval(52,51,22,23,gold);
   for(let i=0;i<5;i++){
     const x=36+i*8;
     for(const line of [[[x,31],[x-3,73]],[[33,x],[72,x-6]]]){
       g.stroke(line,ink,2.4);g.stroke(line,milk,1.3);
     }
   }
   g.draw([52,51,21.6],hinge(52,51,-216*z,-14*z,-12*z,1+.6*z));
 },
 s65(c,g,t){
   // Each stem emerges from the soil, a beat apart.
   g.erase([0,0,100,42],paper);
   g.oval(51,48,28,5,dark);
   for(let i=0;i<2;i++){
     const z=hold(t,.01,.23,.34+.25*i,.69+.25*i);
     const leaf=i?'M37 0H99V42L65 50L59 44L58 22L36 21Z':'M9 26L55 22L53 43L40 51H33L28 41L9 40Z';
     g.draw(leaf,{...hinge(i?61:38,50,i?-17*z:16*z,0,0,1-z),key:paper});
   }
   g.draw('M13 49Q51 62 86 49V100H13Z');
 },
 s66(c,g,t){
   // A coin flips above the neck and lands with a clink.
   const u=toss(t,.02,.69);
   const r=9.6;
   g.draw([65,79,9],{x:-17,y:-7});
   g.pose(hinge(48,72,238*u,1*u,-62*u),()=>{
     const sy=.13+.87*abs(cos(PI*3*u));
     g.oval(48,72,r,r*sy,gold,ink,1);
     g.draw([48,72,8.3],{at:[48,72],sy});
   });
   g.draw([20,17,57,5]);
 },
 s67(c,g,t){
   // A taxi whizzes round the block and returns from the other side.
   const u=step(t,.08,.92);
   g.erase(null,paper);
   for(let i=0;i<2;i++){
     const x=(i-u)*126;
     g.draw(null,{...hinge(57,74,sin(t*8*PI)*wave(t)*2,x,-2*abs(sin(t*6*PI))),key:paper,tolerance:26});
   }
 },
 s68(c,g,t){
   const shoe='M14 78Q14 70 31 60L48 39Q52 24 67 27L76 31L79 21Q85 12 89 24L100 54Q100 63 79 71L54 89Q17 97 14 78Z';
   const q=sin(t*tau*2)*wave(t);
   g.erase(null,paper);
   g.oval(48,90,35,3,'#0d1419');
   g.draw(shoe,{...hinge(53,56,-9*Math.max(q,0),-20+10*q,-16-7*Math.max(q,0),.9),key:paper});
   g.draw(shoe,{...hinge(26,86,12*Math.min(q,0),-9*q,10*Math.min(q,0)),key:paper});
 },
 s69(c,g,t){
   // The small pumpkin vaults over the taller one.
   const p='M51 66Q53 54 69 53Q72 40 87 43L94 50L100 61Q84 71 51 66Z';
   const z=toss(t,.02,.79);
   g.erase('M48 59L80 42H100V70H50Z',paper);g.cut([[48,48],[75,43],[75,60],[48,66]],'#8b5728',ink,1);for(let j=0;j<3;j++)g.stroke([[52,58-j*4],[76,55-j*4]],milk,1.25);
   g.draw('M47 37L76 32L75 42L72 46L47 51Z');
   g.oval(76,65,25,7,ink,milk,.9);
   g.oval(75,64,22,6,'#471717',ink,1);
   g.pose(hinge(77,57,26*z,-31*z,-34*z),()=>{
     g.oval(76,62,21,13,milk,ink,1);
     for(let i=0;i<8;i++)g.stroke([[57+5*i,62],[60+4*i,70],[65+3*i,74]],ink,.57);
     g.draw(p,{key:paper});
   });
   g.draw('M45 62Q65 74 100 62V100H45Z');
 },
 s70(c,g,t){
   // Blow the candles out, then relight them one at a time.
   for(const [i,x] of [34,50,65].entries()){
     const u=hold(t,.035*i,.29+.036*i,.49+.11*i,.69+.11*i);
     const a=step(t,.05,.24)*u;
     g.erase([x-5,0,10,17],paper);
     g.draw([x-5,0,10,17],{...hinge(x,17,67*a,0,0,1-u),key:paper});
     if(u>.57)for(let j=0;j<13;j++){
       const p=part(t,.18+.013*j,.5+.014*j);
       g.oval(x+12*p+1.4*sin(p*tau),16-17*p,1.2*wave(p),1.2*wave(p),milk);
     }
   }
 },
 s71(c,g,t){
   // Cue a platter and tonearm. Elliptical projection at record level.
   const angle=step(t,0,1)*720;
   g.oval(44,57,35,16,ink,milk,.84);
   for(let i=0;i<6;i++)g.oval(44,56,33-i*1.7,14-i*.75,null,'#806f64',.34);
   g.pose({at:[44,56],sy:.43},()=>g.pose(hinge(44,56,angle),()=>{
     g.oval(44,56,13,13,red,ink,.8);
     for(let j=0;j<3;j++)g.stroke([[36,51+j],[42,51+j]],milk,.53);
     g.oval(50,61,2,2,gold,ink,.62);
     for(let j=0;j<6;j++)g.stroke([[26+j,31-j*.55],[30+j,39-j*.55]],milk,.35);
   }));
   g.oval(44,54,1,2,milk,ink,.45);
   const arm='M53 59L60 55L82 39L89 42L65 61L60 68L53 66Z';
   g.draw(arm,hinge(83,43,-29*hold(t,0,.31,.65,1)));
   g.draw([75,38,16,13]);
 },
 s72(c,g,t){
   // The café door swings inward.
   const u=hold(t,.01,.38,.58,1);
   const door=[37,20,39,73];
   g.erase(door,ink);
   for(let i=0;i<3;i++)g.oval(49+8*i,30,2,3,gold);
   g.cut([[37,93],[76,93],[54,80],[37,80]],'#51332b');
   g.draw(door,{at:[37,55],sx:cos(1.39*u),sy:1-.13*u});
   g.draw([14,0,78,23]);
 },
 s73(c,g,t){
   // Strike. Bowling pins are completed behind the ball before it moves.
   const u=hold(t,0,.32,.4,.67);
   g.erase(null,paper);
   const hit=toss(t,.52,.86);
   for(const [i,x] of [53,72].entries()){
     const pose=hinge(x,82,(i?25:0)+(i?23:-39)*hit,2*hit,-7*hit);
     g.pose(pose,()=>{
       g.cut([[x-11,83],[x-15,60,x-5,48,x-5,27],[x-16,-2,x+15,-2,x+5,27],[x+5,48,x+15,60,x+11,83]],milk,ink,1.1);
       for(const y of [29,36])g.stroke([[x-5,y],[x+5,y]],red,3.5);
       for(let j=0;j<6;j++)g.stroke([[x+j,81],[x+9,62+j]],ink,.42);
     });
   }
   g.oval(49,92,47,2,dark);
   g.pose(hinge(29,64,-142*u,-45*u,0),()=>{g.oval(29,64,26,26,'#cc2318',ink,1);g.draw([29,63,25]);g.cut([[41,69],[52,66],[48,78],[32,87]],'#6e1212')});
   g.draw('M29 78L49 74L72 64L99 65V87L30 98Z',{...hinge(56,79,-14*hit,0,9*hit),key:paper});

 },
 s74(c,g,t){
   const ball=[32,66,29.7],z=toss(t,.06,.64)+.16*arc(t,.76,.97);
   g.erase([0,37,52,63],paper);g.erase(ball,paper);g.oval(29,93,19,2,'#321e2c66');
   g.cut([[51,90],[51,68],[75,68],[82,91]],'#731514',ink,1.3);
   g.draw(ball,hinge(32,66,185*z,7*z,-39*z));
 },
 s75(c,g,t){
   // The lens advances. The kingfisher leans in from the ankles to inspect it.
   const u=hold(t,0,.27,.57,.98),v=hold(t,.18,.45,.63,.88);
   const bird='M55 30L72 25Q80 11 98 20L100 53L96 61L90 58L85 58L80 55Q72 46 73 31Z';
   g.erase([55,8,45,47],paper);
   g.erase([76,52,24,9],paper);g.erase([84,58,16,6],paper);
   g.stroke([[69,56],[85,59],[101,66]],ink,3);
   g.draw('M34 25L55 22V49H32Z',{at:[34,36],sx:1+.13*u});
   g.draw(bird,{...hinge(87,57,-10*v,2*v),key:paper});
   g.draw('M42 83L52 54L65 49L73 55L78 62L79 79Z');g.erase([52,47,5,8],paper);g.draw('M72 57L88 59L100 65V78L78 66Z');
 },
 s76(c,g,t){
   const top='M8 27L77 6L91 39L16 60Z';
   const u=hold(t,0,.4,.57,1);
   g.erase([0,0,100,49],paper);
   g.cut([[9,40],[84,29],[88,54],[18,64]],milk,ink,1);
   g.draw(top,hinge(49,35,34*u,-8*u,-7*u));
 },
 s77(c,g,t){
   // Turn the handle. A red gumball drops into the chute.
   const u=step(t,0,.46),v=toss(t,.29,.84);
   g.oval(50,69,8,8,dark);
   g.draw([50,69,8],hinge(50,69,180*u));

   g.clip('M22 18H80V53H22ZM41 77H57V97H41Z',()=>{
     g.draw([53,35,5],hinge(53,35,123*v,-3*v,57*v));
   });
   for(let i=0;i<4;i++){
     const x=31+10*i,y=42+(i%2)*4;
     g.draw([x,y,4.5],{y:-9*arc(t,.1+.081*i,.52+.081*i)});
   }
 },
 s78(c,g,t){
   const p='M0 46H29L29 48H55L58 94H0Z';
   const z=hold(t,.03,.41,.66,.98);
   g.lift(p,paper,{...hinge(27,73,8*z,17*z,-18*z,1+.22*z),key:paper});
   const u=hold(t,.46,.53,.57,.69);
   g.pose(hinge(27,73,8*z,17*z,-18*z,1+.22*z),()=>{
     g.oval(39,73,10.2*u,10.2*u,ink);
     for(let j=0;j<7;j++)g.pose(hinge(39,73,360*j/7+40*u),()=>g.stroke([[39,73],[39+8*u,73+4*u]],'#504b46',.55*u));
   });
 },
 s79(c,g,t){
   const p='M3 76L11 64H32L42 73L82 83L91 93L83 98L32 89L9 97Z';
   const z=hold(t,.02,.45,.55,.99);
   g.erase([0,63,100,37],paper);
   g.cut([[23,61],[72,61],[68,85],[28,85]],'#a62316',ink,.9);
   g.draw(p,{...hinge(20,79,-69*z,5*z,-8*z),key:paper});
 },
 s80(c,g,t){
   // The little box answers the large box.
   const boxes=['M21 25L31 0H96L100 8V89L58 94L59 56L52 56L49 43L38 43L32 46L22 44Z','M0 58L6 57Q11 36 27 53Q39 39 50 49L50 56L59 58L57 92L38 97L0 94Z'];
   g.erase(null,paper);
   boxes.forEach((p,i)=>{
     const u=toss(t,.33*i,.44+.33*i);
     g.pose(hinge(i?26:59,86,i?16*u:-9*u,0,-(i?24:12)*u),()=>{
       if(!i){
         g.cut([[27,33],[61,44],[60,89],[27,81]],milk,ink,1);
         g.cut([[38,36],[49,39],[49,86],[38,83]],red,ink,.73);
         for(let j=0;j<5;j++)g.stroke([[51+1.6*j,79],[55+j,68]],ink,.33);
       }
       g.draw(p,{key:paper});
     });
   });
 }
};
