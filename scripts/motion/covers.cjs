// 81 little paper theatres. All contours and pivots are in hundredths of
// the print. Parts come from the unmodified woodcut even when re-used.
const {ink,milk,red,gold,part,ease,wave,tau}=require('./ink.cjs');
const {sin,cos,abs,pow}=Math, U=(t,a=0,b=1)=>ease(part(t,a,b));
const hold=(t,a,b,c,d)=>U(t,a,b)*(1-U(t,c,d));
const beat=(t,n=1)=>sin(t*tau*n),arc=(t,n=1)=>1-cos(t*tau*n);
const swing=(t,n=1)=>beat(t,n)*wave(t);
const pivot=(at,r,x=0,y=0)=>({at,r,x,y});
const bg='auto';
function curl(g,x,y,r,time){
  for(let i=0;i<3;i++){
    const u=part(time,.125*i,.74+.125*i);
    if(u>0&&u<1)g.oval(x,y,r*u,r*.24*u,null,milk,.95*wave(u));
  }
}
function turn(c,p,r,fn){
  c.save();c.translate(...p);c.rotate(r*Math.PI/180);c.translate(-p[0],-p[1]);fn();c.restore();
}
function getFlame(g,x,y,w,h,t){
  const a=w*sin(t*tau*4),b=h*(.9+.19*cos(t*tau*6));
  g.cut([[x,y],[x-w*1.7,y-b*.25,x+a,y-b*.7,x+a*.5,y-b],[x+w*1.5,y-b*.48,x+w*.72,y,x,y]],red);
  g.cut([[x,y],[x-w*.6,y-b*.25,x+a*.55,y-b*.65],[x+w*.56,y-b*.07,x,y]],gold);
  g.oval(x,y-.14*b,w*.21,b*.13,milk);
}
const scenes={
 p0(c,g,t){
   const v=hold(t,.02,.34,.56,.96),a=swing(t);
   // Let the projection climb all the way to the top of the wall and
   // extend the back of the cat beyond the cropped end of the original.
   g.erase('M25 85V0H100V82L76 81L27 90Z',[42,21]);
   g.clip("M27 88V0H100V82L77 81L30 90Z",()=>g.pose({at:[29,88],sx:1-.37*v,sy:1-.63*v,r:3*a},()=>{
     g.cut([[30,88],[43,81],[64,45],[90,25],[127,42],[152,101],[71,83]],ink);
     g.draw('M26 86L43 80L63 47L48 44L48 30L50 24L48 9L64 15L71 11L76 0L82 3L87 13L100 32V80L71 81L31 89Z',{key:[41,22],tolerance:114});
     for(let j=0;j<3;j++){
       c.beginPath();c.moveTo(51,37);c.quadraticCurveTo(40,37+j*4,29+j*2,43+j*6);
       c.strokeStyle=ink;c.lineWidth=.6;c.stroke();
     }
   }));
   g.draw('M0 73L14 69L33 67L39 79L29 90L27 94H0Z');
   g.draw(null,{alpha:1-hold(t,0,.15,.86,1)});
 },
 p1(c,g,t){ // The mat slides shut over the storm. Only the island is left.
   const a=hold(t,0,.38,.68,1);
   g.clip([15,19,70,62],()=>{
     for(const [x,y,w,h,dx,dy] of [[15,18,70,3,0,22],[15,54,70,24,0,-22],[15,19,2,62,14,0],[83,19,2,62,-14,0]]){
       const horiz=!!dx;
       const rim=horiz?[x,y,2,h]:[x,dy>0?y:76,w,2];
       const pos={x:dx*a,y:dy*a};
       if(horiz)g.erase([dx>0?x:x+2+dx*a,y,abs(dx)*a,h],ink);
       else g.erase([x,dy>0?y:y+24+dy*a,w,abs(dy)*a],ink);
       g.draw(rim,pos);
     }
     g.draw([16,55,68,21],{x:6*beat(t),alpha:1-a});
   });
 },
 p2(c,g,t){ // The middle flare burns through and disappears.
   for(let i=0;i<7;i++){
     const u=hold(t,.04+i*.06,.13+i*.06,.52+i*.043,.67+i*.043);
     if(u>.01)getFlame(g,19.4+i*9.85,40,5.8*Math.sqrt(u),30*u,t+.18*i);
   }
 },
 p3(c,g,t){
   const v=1-hold(t,0,.41,.57,1)*.64, a=swing(t);
   g.lift('M0 0H100V60L95 65L72 71L57 68L50 91H43L45 61L37 68L22 66L0 50Z',[3,11],
    {at:[46,90],s:v,r:13*a,key:[3,11]});
 },
 p4(c,g,t){
   // Restore the baleen behind the beam as the whale dives.
   const sky=[12,10],whale='M13 51Q20 23 61 5L72 0H100V40L85 40L75 60L99 78L77 88L23 90L13 67Z';
   const a=hold(t,.04,.5,.58,.94),z=swing(t,1);
   g.clip('M12 0H100V80Q91 80 86 84L69 81L58 87L47 86L37 77L20 78L17 71H12Z',()=>{
     g.erase(whale,sky);
     g.pose({x:10*a,y:77*a-7*z,r:18*a,at:[48,81]},()=>{
       g.draw(whale,{key:sky});
       const stripe='M12 49L89 40L77 62L12 56Z';
       g.clip(stripe,()=>{
         g.draw([12,56,38,18],{y:-9,x:1});
         g.draw([38,21,60,20],{y:18,x:-9});g.cut([[12,49],[72,41],[86,41],[75,62],[12,56]],ink);
         for(let i=0;i<12;i++)g.stroke([[33+3.8*i,62],[45+3.8*i,40]],milk,i%2?1:1.7);g.draw([36,61,29,17],{x:6,y:-17});g.draw([47,28,37,12],{x:-6,y:12});
       });
     });
     g.cut([[12,51],[100,40],[100,62],[12,54]],milk);
   });

 },
 p5(c,g,t){
   for(const [i,x] of [0,13.5,29,45,57,72.5,87].entries()){
     if(i===3)continue;
     const a=hold(t,i*.1,i*.1+.065,i*.1+.14,i*.1+.32);
     if(!a)continue;
     const key=[[x+.4,51],[x+13,51],[x+13,90],[x+.4,90]];
     g.lift(key,[1,97],{y:-10*a});
   }

 },
 p6(c,g,t){
   const a=hold(t,.01,.35,.46,.8),y=70*a-10*wave(part(t,.64,.94));
   const yellow=[4,5],shark='M0 0H100V72H81L76 78H25L24 72H0Z';
   g.erase(shark,yellow);
   g.clip('M0 0H100V71L77 70L69 76H29L24 72H0Z',()=>{
      g.draw(shark,{at:[49,76],r:19*a,y,s:1-.44*a,key:yellow});
   });
   g.draw('M26 72Q43 78 80 73L73 97H32Z',{});
 },
 p7(c,g,t){
   // A drift swallows the lost mitten. Restore the tracks in sequence.
   const depth=hold(t,.06,.42,.57,.93);
   const glove='M29 81L37 71Q40 49 54 53Q76 31 88 58Q88 69 67 82L59 95L48 95L31 91L29 85Z';
   g.erase('M28 86Q39 50 68 43Q110 41 73 89L57 98L32 93Z',[67,91]);
   for(let j=0;j<21;j++){
     const x=37+j*2.3,y=68+3*Math.cos(x*.31);
     g.stroke([[x,y],[x+3,y-1]],'#897f69',.21);
   }
   g.clip('M29 86V36H91V69Q69 77 60 88Q47 93 29 86Z',()=>{
     g.draw(glove,{at:[56,69],r:-18*depth,y:24*depth,x:3*depth});
   });
   for(let i=0;i<70;i++){
     const u=part(t,(i%17)*.029,.39+(i%17)*.036),s=(.47+(i%5)*.38)*wave(u);
     g.oval((61*i)%120-28*u,104*u,s,s,milk);
   }
   g.draw(null,{alpha:1-hold(t,0,.15,.8,1)});
 },
 p8(c,g,t){
   const sun=[4,26];
   const erupt='M0 0H100V41L82 45L69 53L51 61L28 50L0 46Z';
   const z=hold(t,0,.35,.46,.98);
   g.erase(erupt,sun);
   g.clip('M0 0H100V42L88 47L56 62L48 66L0 44Z',()=>{
     g.draw(erupt,{at:[50,63],s:1-.79*z,r:6*beat(t),key:sun});
     for(let i=0;i<12;i++){
       const u=part(t,.38+.013*i,.72+.023*i);
       if(u>0&&u<1)g.oval(50+9*(i-6)*u,40-4*u*(1-u)*(25+i%4*6)+9*u,1.4,2.2,red,ink,.5,i);
     }
   });
 },
 p9(c,g,t){
   const top='M0 0H100V23L9 61L0 57Z',pink=[2,5];
   const a=wave(part(t,.03,.87)),b=wave(part(t,.18,.94));
   const box='M40 53L46 52Q47 41 56 47Q66 41 66 51L72 51L71 67L51 71L41 69Z';
   g.erase(top,pink);
   g.erase([30,27,61,31],pink);
   g.cut([[11,62],[55,52],[92,62],[52,74]],ink);
   for(let i=0;i<15;i++){
     const v=(i-7)/7;
     g.cut([[52+24*v,57],[52+38*v,31+22*v*v],[55+24*v,57]],milk);
   }
   g.draw(top,{...pivot([10,60],-23*a,-6*a,-9*a),key:pink});
   g.draw(box,pivot([56,56],17*b,-5*b,-22*b));
   g.draw('M11 62L52 73L94 62V100H11Z');

 },
 p10(c,g,t){
   // Pull down the smiling fleece to cover the predator's eyes.
   const a=hold(t,.02,.35,.6,.89),sky=[4,6];
   const bonnet='M0 0H100V29L80 29Q86 45 67 40L37 41Q23 47 26 31L13 35L0 29Z';
   g.lift(bonnet,sky,{...pivot([56,36],-7*a,-4*a,22*a),key:sky});

 },
 p11(c,g,t){
   const blue=[96,7],hammer='M0 0H79V30L89 46L88 61L60 69L52 66L55 50L45 47L0 89Z';
   const a=hold(t,.06,.33,.38,.62)+hold(t,.63,.82,.87,.99);
   const lift=wave(part(t,0,.33))+wave(part(t,.42,.82));
   g.erase(hammer,blue);
   g.draw('M0 92L12 75L54 70L87 63L99 55V100H0Z');
   g.draw(hammer,{...pivot([5,67],13*a-20*lift),key:blue});

 },
 p12(c,g,t){ // A full turn of the glass. Even that cannot wake the hare.
   const u=U(t,.02,.96);
   g.lift([0,0,100,100],[6,12],{at:[50,50],s:1-.26*wave(u),r:360*u,key:[6,12]});
 },
 p13(c,g,t){
   const blue=[46,12];
   const candles=[[8,16,7],[20,26,6],[31,32,5],[37,37,3],[64,39,3],[70,33,4],[79,26,6],[94,16,7]];
   for(const [i,[x,y,r]] of candles.entries()){
     const z=hold(t,.052*i,.052*i+.087,.48+.051*i,.62+.051*i);
     g.lift([x-r,y-r*2.8,2*r,2.8*r],blue,{at:[x,y],r:-39*z,s:1-z,alpha:1-z,key:blue});
   }
   const k=hold(t,.38,.5,.83,.99);
   if(k)getFlame(g,52,31,11*k,30*k,t);
 },
 p14(c,g,t){
   const ship='M24 0H88V30L76 36L73 43L51 41L38 45L23 42Z';
   const sky=[11,23],x=U(t,.02,.96);
   g.erase(ship,sky);
   g.clip([0,0,100,45],()=>{
     for(const q of [x,x-1]){
       g.draw(ship,{...pivot([54,41],7*beat(t,2),q*111,-1.4*arc(t,2)),key:sky});
     }
   });
 },
 p15(c,g,t){
   const sky=[5,6],u=hold(t,.02,.41,.52,.94);
   // Did school grow this tree, or pick the tallest sapling?
   g.lift([0,0,100,84],sky,{at:[48,83],s:1-.57*u,r:8*beat(t),key:sky});
   g.draw([32,82,37,18]);

 },
 p16(c,g,t){
   const fish='M71 19L81 19Q89 11 98 16Q92 22 81 22L74 26Z',sun=[8,4];
   // A second school of juveniles passes directly through the mesh.
   const z=hold(t,.07,.36,.54,.91);
   for(let i=0;i<7;i++){
     const u=part(t,.062*i,.58+.062*i),y=47+16*sin(i*11.4)+4*beat(u,2);
     if(!u||u===1)continue;
     const x=-16+130*u;
     g.draw(fish,{at:[84,18],r:9*beat(u,3),x:x-84,y:y-18,s:.7+.44*(i%3===0),key:sun});
     if(i%2===0)g.draw('M12 40L24 30L25 34L18 41L25 58L24 63L21 58Z',{});
   }

 },
 p17(c,g,t){
   const fish='M23 0H90V45H23Z',sky=[15,9];
   g.erase(fish,sky);
   g.clip([0,0,100,66],()=>{
    const u=U(t,0,1),v=2*u-(u<.5?0:2),d=abs(v);
    g.draw(fish,{at:[51,18],x:27*v-4*d,y:65*d*d,s:1-.54*d,r:82*v,key:sky});
   });
   curl(g,77,65,22,part(t,.32,.71));
   curl(g,22,65,22,part(t,.46,.87));
 },
 p18(c,g,t){
   const a=hold(t,.02,.37,.55,.98),b=hold(t,.28,.68,.72,.95);
   const ring=[63.5,52,24.5],handle='M75 71L83 66L100 92V100H91Z';
   const x=63.5-36*a+14*b,y=52+12*a-35*b;
   g.erase(ring,[51,52]);g.erase(handle,[51,52]);
   g.cut([[41,49],[61,31,80,38],[61,35,41,51]],ink);
   g.cut([[64,57],[65,44,72,36],[67,43,62.7,57]],ink);
   g.draw([63.5,60.3,10.2],{at:[63.5,60.3],s:.71});
   g.draw('M47 49Q56 36 69 37Q60 47 47 49Z');
   g.draw('M45 75Q69 77 75 95Q61 79 45 75Z',{x:27,y:3});
   g.cut([[67,37],[80,34,85,53],[71,46,67,37]],ink);
   g.stroke([[69,38],[80,47]],milk,.5);
   g.draw([40,92,8],{x:38,y:1});
   g.stroke([[76,90],[75,82],[66,75],[54,75]],ink,.94);
   // An extended handle allows the glass to leave the corner of the page.
   g.pose({x:x-63.5,y:y-52},()=>{
     g.stroke([[84,78],[133,145]],ink,10);
     g.stroke([[84,78],[133,145]],red,8);
     for(let i=-3;i<4;i++)g.stroke([[84+i*.8,78-i*.58],[133+i*.8,145-i*.58]],i===2?milk:ink,.25);
     g.draw(handle);
   });
   // The original engraved cherries are magnified in the lens.
   g.clip([x,y,19.7],()=>{
     g.draw([63.5,52,20],{x:x-63.5,y:y-52});
     const p=hold(t,.09,.15,.79,.9);
     g.draw([25,68,15],{at:[25,68],x:x-25,y:y-64,s:2.05,alpha:p});
     g.draw([43,25,15],{at:[43,25],x:x-43,y:y-25,s:1.9,alpha:U(b,.27,.47)});
   });
   g.pose({x:x-63.5,y:y-52},()=>{
     g.draw('M39 52A24.5 24.5 0 1 0 88 52A24.5 24.5 0 1 0 39 52 M44.5 52A19 19 0 1 1 82.5 52A19 19 0 1 1 44.5 52');
   });

 },
 p19(c,g,t){
   const vane='M0 33L34 23L49 17L65 22L63 65L89 71V85H0Z',blue=[64,60];
   g.lift(vane,blue,{at:[45,76],sx:cos(tau*U(t,.03,.94)),key:blue});
 },
 p20(c,g,t){
   const sun='M37 78Q40 50 64 48Q99 42 100 79L64 86L40 87Z';
   g.clip('M40 45H100V81L90 78L80 80L64 75L52 79L40 80Z',()=>{
     g.lift(sun,[98,7],{y:35*hold(t,.01,.35,.46,.88)});
   });
   const a=hold(t,.4,.62,.77,1),sky=[3,7];
   g.lift('M6 2L44 0L58 12L55 54L39 54L26 50L12 45L18 35L0 38V8Z',sky,
     {...pivot([27,40],-15*a+5*beat(t,3)*a),key:sky});
   g.draw('M11 56L24 43L34 45L38 59L34 78L9 84Z');
 },
 p21(c,g,t){
   // The loops of the bow take up the trailing film.
   const knot=[49,31],blue=[3,9];
   const u=hold(t,.02,.40,.55,.97),a=swing(t,2);
   const left='M0 46L38 39L46 35L49 36V95H0Z';
   const right='M50 35L77 42L100 53V95H50Z';
   g.erase([0,0,100,100],blue);
   for(const [i,shape] of [left,right].entries()){
     g.draw(shape,{at:knot,s:1-.39*u,r:(i?1:-1)*(-11*u+7*a),key:blue});
   }
   g.draw('M0 0H100V47L69 44L50 35L30 44L0 48Z',{at:knot,r:12*a,y:11*u,s:1-.1*u,key:blue});
   g.draw('M45 25Q48 20 57 23Q54 31 58 39Q49 42 46 39Q40 32 45 25Z',{at:knot,s:1+.25*u,y:11*u});
   g.draw(null,{alpha:1-hold(t,0,.1,.88,1)});
 },
 p22(c,g,t){
   const sun=[76,91],a=hold(t,0,.46,.68,1);
   const shadow='M20 98L57 77L57 15L72 17L77 0H100V82L22 100Z';
   g.lift(shadow,sun,{at:[25,97],sx:1-a*.79,sy:1-.41*a,key:sun});
   g.draw('M0 0H58V77L30 86L21 96H0Z',{key:sun});

 },
 p23(c,g,t){ // A chorus of identical masks repeat the same stage bow.
   const blue=[20,10];
   const masks=[
    'M0 22Q20 18 48 26Q56 80 32 96Q5 99 0 70Z',
    'M30 19Q55 11 72 17Q80 70 57 81L38 82L27 59Z',
    'M54 12Q69 4 90 12Q98 70 64 63L55 60Z',
    'M75 9Q82 0 100 5V39L94 48L80 42Z'
   ];
   g.erase([0,0,100,97],blue);
   for(let i=3;i>=0;i--){
     const u=wave(part(t,.113*i,.6+.113*i))**2;
     g.draw(masks[i],{...pivot([27+i*20,36-i*4],-8*u,0,(-11+i*7)*u),key:blue});
   }
 },
 p24(c,g,t){
   // The eye searches the mirror. Lids close over the iris, then part.
   const lid=hold(t,.34,.47,.54,.71);
   const iris=[55,44,10.1];
   g.clip('M24 52Q41 35 55 39L73 42Q66 56 49 52L24 52Z',()=>{
     g.erase(iris,[46,49]);
     g.draw(iris,{x:-10*hold(t,.02,.15,.5,.65)+5*wave(part(t,.69,1))});
   });
   if(lid>0){
     const y=36+27*lid;
     g.cut([[24,52],[46,32,76,41],[61,y,24,52]],milk,ink,.5);
     g.clip([[24,52],[46,32,76,41],[61,y,24,52]],()=>{
       for(let j=0;j<24;j++){
         const x=25+j*2.6;
         g.cut([[x,38],[x+5,40,x+8,56],[x+5,43,x-1,38]],ink);
       }
     });
     g.cut([[24,52],[61,y+5,76,41],[61,y-1,24,52]],ink);
     for(let i=0;i<12;i++){
       const u=i/12;
       const x=24*(1-u)**2+2*61*u*(1-u)+76*u*u, yy=52*(1-u)**2+2*y*u*(1-u)+41*u*u;
       g.stroke([[x,yy],[x+2,yy+3]],ink,.7);
     }
   }
 },
 p25(c,g,t){
   const sky=[88,79],ribbon='M51 16L71 8L79 0H100V77H54L49 60L60 43L56 30Z';
   const u=hold(t,0,.33,.47,1);
   g.erase(ribbon,sky);
   g.draw(ribbon,{at:[52,22],s:1-.65*u,r:-15*beat(t,2),key:sky});
   g.draw('M14 31L48 19L53 14L58 17L52 26L58 53L47 60H34Z');

 },
 p26(c,g,t){
   const top='M18 0H100V57L82 56L35 47L29 49Z',sky=[7,12];
   const a=U(t,.05,.44)-U(t,.6,.95),q=cos(Math.PI*a*.47);
   g.erase(top,sky);
   c.save();
   c.translate(57,50);c.rotate(.15);c.scale(1,q);c.rotate(-.15);c.translate(-57,-50);
   g.draw(top,{key:sky});
   c.restore();

 },
 p27(c,g,t){
   const sky=[18,13],piece='M32 0H85V34L71 62H30Z';
   const u=hold(t,.0,.37,.47,.95),d=hold(t,.27,.48,.58,.88);
   const a=wave(part(t,.28,.86));
   g.lift(piece,sky,{at:[48,56],r:-18*u+27*a,s:1-.64*d,x:32*d-22*wave(part(t,0,.45)),y:9*u-28*a,key:sky});
 },
 p28(c,g,t){
   const sky=[97,7],books='M0 0H100V74L84 69L53 68L50 65L25 69L0 72Z';
   const u=wave(t);
   g.lift(books,sky,{at:[51,64],r:8*beat(t),y:-13*u,key:sky});
   g.draw('M0 75L31 75L40 71L50 68L62 75L100 76V100H0Z');

 },
 p29(c,g,t){
   // Four rows of running horses, all overtaken by a single zebra.
   const sky=[28,3];
   const stripe='M13 57L24 54Q31 41 50 44Q55 34 68 29L71 28L70 24L74 30L77 27L79 33L90 43L89 49L84 51L75 46L70 58L73 60L84 76L79 78L70 68L63 75L49 77L56 71L64 66L47 64L38 62L22 73L19 68L25 61L25 56L17 60Z';
   const horse='M0 98L0 94L4 87L10 83L22 85Q29 82 32 78L44 74L49 71L49 73L53 72L56 84L53 87L45 84L42 82L38 92L48 98L30 99L27 96L23 96L19 98L14 98L13 94L9 92L5 95Z';
   const u=hold(t,.01,.16,.85,.99);
   g.pose({alpha:u},()=>{
      g.erase([0,0,100,100],sky);
      for(const [j,[y,s]] of [[6,.85],[21,.91],[41,.95],[59,1.02],[78,1.09],[98,1.16]].entries()){
       const step=54*s;
       for(let i=-2;i<6;i++){
         const x=i*step+(j%2)*step*.5-step*2*t;
         if(x<-40||x>145)continue;
         g.draw(horse,{at:[27,85],x:x-27,y:y-85+2*beat(t,5),r:6*beat(t,4+i%2),s,key:sky});
       }
      }
   });
   g.draw(stripe,{...pivot([54,53],6*beat(t,3),6*beat(t),-6*arc(t,3)),key:sky});

 },
 p30(c,g,t){
   const sky=[8,10];
   // Even this tiny isolated cloud gets its own enormous umbrella.
   const a=beat(t),u=arc(t,2);
   g.lift([29,0,45,36],sky,{x:25*a,y:2*u,key:sky});
   g.draw('M0 78Q8 41 50 35Q90 39 100 77V100H0Z',{});
   g.stroke([[50,37],[50,30]],ink,.96);
 },
 p31(c,g,t){
   const sky=[9,3],top='M10 0H83V42L68 53L60 59L26 61L12 56Z';
   const small='M31 69L36 52Q37 42 48 41Q64 40 66 55L71 70Q51 75 31 69Z';
   const a=hold(t,.06,.39,.67,.94),z=hold(t,.01,.31,.69,.99);
   g.erase(top,sky);
   g.erase([31,43,39,25],sky);
   g.oval(51,66,28,5.6,ink);
   g.pose({x:-3*a,y:13*a,r:9*a,at:[50,55]},()=>{
     g.draw(top,{key:sky});
     g.oval(48,49,30,10.8,ink,null,.1,-.21);
   });
   g.clip([28,38,45,35],()=>g.draw(small,{y:29*z}));
   g.draw('M20 66Q50 76 81 66L81 100H20Z');

 },
 p32(c,g,t){
   // The lens leaves a full oak where only a nut could be measured.
   const lens='M0 0H100V100H92L73 82L47 87H0Z',sun=[98,14],a=hold(t,.04,.39,.59,.97);
   g.erase(lens,sun);

   g.draw('M0 0H90V68L100 75V100H92L71 78L40 87L20 82L0 76Z',{at:[95,92],x:42*a,r:16*a,key:sun});
   g.draw('M0 87L33 83L48 91L74 100H0Z',{});
 },
 p33(c,g,t){ balance(g,t,[51,11],[23,14],[80,16],
   'M0 69L20 12L28 11L47 25L47 87H0Z',
   'M55 72L79 14L88 23L100 61V81H58Z',[6,9]); },
 p34(c,g,t){
   const sky=[54,31],bird='M30 9L56 37L73 35L56 56L29 67L25 48L36 46Z';
   const a=U(t)-.5,x=138*(a<0?a+1:a);
   g.erase(bird,sky);
   for(const d of [x-69,x-207])g.draw(bird,{at:[50,43],x:d,y:24*beat(t)+4*beat(t,5),r:17*beat(t,2),key:sky});
 },
 p35(c,g,t){
   const points=[[5,50],[10,42],[22,34],[35,28],[41,24],[48,21],[57,18],[54,25],[53,31],[47,31],[38,29],[56,34],[63,37],[72,42],[78,39],[95,28],[91,36],[89,44],[88,51],[91,57],[95,65],[80,58],[71,52],[63,59],[51,63],[55,77],[44,70],[35,64],[22,60],[9,54],[17,44],[30,49],[43,51],[62,45],[40,63],[52,69]];
   const a=hold(t,0,.39,.63,.97);
   const fish='M0 49L26 28L55 13L60 15L59 30L73 37L100 23L92 50L100 69L74 58L58 66L59 83L18 63Z';
   g.erase(fish,[13,5]);
   for(const [i,[x,y]] of points.entries()){
     const p=1.2+(i%10===0?.98:.25);
     g.oval(x+a*(6+(47*i)%90-x),y+a*(3+(37*i*i)%91-y),p,p,red);
   }
   g.draw(fish,{alpha:1-a});
 },
 p36(c,g,t){
   const bob='M48 5L54 5L70 46Q91 52 92 74Q92 97 64 93Q39 85 60 52Z';
   const u=arc(t,2)*24;
   g.lift(bob,[88,8],{...pivot([51,4],u),key:[88,8]});
   g.draw([51,2,4]);
 },
 p37(c,g,t){
   const right='M77.7 78.2L85.6 61.9Q84.5 51 91.5 48L98 50L96 59L88 64L80 79Z';
   const left='M18 89Q25 80 29 85L35 91L55 99L54 100L36 99L20 98Z';
   const bottom='M59 97L78 88Q83 76 92 82L97 90L91 93L61 100Z';
   const blue=[96,15];
   g.erase([76,46,24,36],blue);
   g.erase('M13 87L29 83L46 91L58 96L78 86L83 78H100V100H10Z',blue);
   for(const [i,sh] of [right,left,bottom].entries()){
     const p=hold(t,.03+.06*i,.37+.1*i,.54+.05*i,.96);
     const bounce=wave(part(t,.68,.96));
     const pose={at:[[78,78],[51,99],[62,98]][i],x:i===0?2*p:i===1?-4*p:7*p,y:i===0?-31*p:-29*p-3*bounce,r:i===1?-19*p:15*p,key:blue};
     g.draw(sh,pose);
   }

 },
 p38(c,g,t){
   const sky=[86,8],wheel=[62.5,43.5,31],boat='M17 40L46 54L58 47L72 55L99 42V100H11Z';
   g.erase([32,9,63,52],sky);
   g.draw('M0 0H52V20Q28 15 24 26Q23 39 40 42L39 45L0 45Z');
   g.draw('M13 41L42 45L45 56L33 77Z');
   for(const r of [0,180]){
     g.draw('M36 43.65L36 24L52 23L54 10L94 12L91 43.7Z',
       {...pivot([62.5,43.5],r+112*beat(t)),key:sky});
   }
   g.draw('M17 40L54 60L98 42V100H14Z');
   g.draw([62.5,43.5,4]);

 },
 p39(c,g,t){
   const sky=[97,4],shapes=[[2,0,43,30],[51,0,42,53],[0,31,35,36],[78,53,22,27]];
   for(const sh of shapes)g.erase(sh,sky);
   g.clip([0,0,100,78],()=>{
    shapes.forEach((sh,i)=>{
      const a=U(t,.04*i,.83+.05*i);
      for(const u of [a,a-1])g.draw(sh,{at:[sh[0]+18,sh[1]+12],y:124*u,r:(i%2?-1:1)*180*u,key:sky});
    });
   });
   g.draw('M29 76Q32 57 51 58Q70 58 70 78L66 91H29Z');
 },
 p40(c,g,t){ // Hide the matching contents under the competing lid.
   const yellow=[1,5],wrap='M52 0H100V96H51Z';
   const a=hold(t,.01,.37,.56,.96);
   g.erase(wrap,yellow);
   g.draw([0,0,49,93],{x:50});
   g.draw(wrap,{at:[75,15],y:-103*a,r:14*a,key:yellow});
 },
 p41(c,g,t){
   const sky=[3,14],bird='M0 57H29L36 77L23 91L0 99Z',cards='M36 49L39 40L48 22L61 0H80L98 51L99 74H35Z';
   const a=wave(part(t,.03,.32))+wave(part(t,.33,.6))+wave(part(t,.6,.9));
   g.lift(bird,sky,{...pivot([15,91],-24*a),key:sky});
   g.lift(cards,sky,{...pivot([68,70],6*beat(t,3)*wave(t)),key:sky});
 },
 p42(c,g,t){
   const sky=[2,2],umb='M0 0H100V45L87 39L75 39L64 34L53 42L47 42L36 34L24 38L0 46Z';
   g.lift(umb,sky,{...pivot([50,37],19*beat(t,1),0,-5*arc(t,2)),key:sky});
   g.stroke([[50,58],[50-9*beat(t),26-4*arc(t,2)]],ink,1.9);g.draw('M0 50Q16 51 17 39L31 34L46 38L53 42L67 34L85 40L100 51V100H0Z');
 },
 p43(c,g,t){
   // The reflected parrot nods an instant after the first.
   [[19,37,18],[45,44,9],[63,46,11],[86,44,14]].forEach(([x,y,r],i)=>{
     const u=part(t,.08*i,.72+.08*i),s=beat(u,2)*wave(u);
     g.clip(i===0?[0,12,36,59]:[x-r+3,23,r*1.6,48],()=>{
       g.draw([x,y,r],pivot([x,y+r],(i?13:-15)*s));
     });
   });
 },
 p44(c,g,t){
   const owl=[64,0,36,35],teal=[84,58],u=wave(part(t,.03,.97)),a=beat(t,4);
   g.erase(owl,teal);
   g.pose({at:[79,32],x:-36*u,y:15*u-5*a*u,r:-16*beat(t),s:1+.44*u},()=>{
     for(const side of [-1,1])g.pose({at:[79,24],sx:side},()=>{
       const y=22+(13*a-1)*u,end=81+23*u;
       g.cut([[81,18],[end-6,y-3,end,y],[end-5,y+9,81,27]],milk,ink,1);
       for(let j=0;j<5;j++)g.stroke([[83,21],[end-j-2,y+j]],ink,.45);
     });
     g.draw(owl,{key:teal});
   });
 },
 p45(c,g,t){
   const teal=[8,3],halo='M0 0H100V37L60 36L53 30L32 28L0 36Z',u=wave(part(t,.02,.95));
   g.lift(halo,teal,{at:[50,16],r:13*beat(t,2),x:14*beat(t)*u,y:40*u,sy:cos(tau*t),key:teal});
 },
 p46(c,g,t){
   const sun=[3,7],fox='M0 0H100V58L73 64L65 66L44 66L13 73H0Z';
   g.lift(fox,sun,{...pivot([44,60],10*beat(t,1),0,1),key:sun});
   g.draw('M20 69L36 60L70 53L73 61L86 59L90 85L25 84Z');
 },
 p47(c,g,t){
   // Throw the wrapped anvil. It lands on the opposite heel and settles.
   const a=part(t,.08,.65),b=part(t,.65,.98),y=4*a*(1-a),z=beat(b,2)*(1-b);
   const sky=[10,12];
   g.lift([0,0,100,100],sky,{...pivot([52,93],-11*beat(a)+8*z,0,-32*y-4*abs(z)),key:sky});
 },
 p48(c,g,t){
   // Stand taller, then disappear back into the crowd.
   const penguin='M35 54L40 32Q43 16 63 18L57 25L65 50L53 59Z';
   const u=hold(t,.01,.39,.51,.97);
   g.draw(penguin,{at:[46,53],r:8*swing(t),s:1+.48*u});
   g.draw('M0 64L15 51L30 45L29 57L48 55L72 49L99 49V100H0Z');

 },
 p49(c,g,t){
   // The small ladder gets the crown first.
   const sky=[15,9],crown=[37,0,52,20],u=hold(t,.03,.43,.64,.99);
   g.lift(crown,sky,{at:[62,17],x:-34*u,y:46*u,r:17*beat(t,2)*wave(t),s:1-.25*u,key:sky});
 },
 p50(c,g,t){
   const ice='M8 19L23 16L40 14L51 1L69 15L93 18L90 50L57 100L41 100L8 52Z',sky=[9,4];
   const u=hold(t,.04,.39,.61,.96);
   g.erase(ice,sky);
   g.draw(ice,{at:[52,45],r:14*beat(t),y:-9*u,key:sky});
   g.draw([0,17,100,8]);
 },
 p51(c,g,t){
   const cream=[10,6],bird=[1,0,85,64],u=wave(part(t,.04,.94));
   g.lift(bird,cream,{...pivot([53,60],15*beat(t,2),14*beat(t)*u,-11*abs(beat(t,2))),key:cream});
   g.draw('M11 67Q54 52 82 65L94 100H14Z');
 },
 p52(c,g,t){
   // Only the last oar is doing any work. The boat pitches into the tide.
   const sea=[14,8],boat='M0 0H100V53L83 65L93 81L76 79L69 62L20 70L0 68Z';
   g.lift(boat,sea,{...pivot([56,55],5*beat(t,2),-3*beat(t),-2*arc(t,2)),key:sea});
   g.draw('M0 67L26 71L54 65L67 65L72 87L97 81V100H0Z');
   curl(g,83,78,19,part(t,0,.51));curl(g,72,77,19,part(t,.48,.98));

 },
 p53(c,g,t){
   const sky=[9,9],carrot=[76,8,24,40],a=swing(t,2);
   g.lift('M76 8H100V49H80V29L76 25Z',sky,{...pivot([88,4],18*a),key:sky});
   const head='M12 18L51 25L79 27L79 53L40 62L27 56Z';
   g.lift(head,sky,{...pivot([32,51],7*beat(t,2),-4*wave(t),0),key:sky});
 },
 p54(c,g,t){
   const sun=[3,9],flower='M8 0H92V62L61 68L39 69L12 62Z';
   const u=hold(t,.02,.39,.49,.94);
   g.lift(flower,sun,{at:[48,68],s:1-.76*u,r:23*beat(t),key:sun});
   for(let i=0;i<5;i++){
     const a=part(t,i*.064,.48+i*.085);
     if(a>0&&a<1)g.coin(50+(i-2)*18*a,37+31*a*a-18*wave(a),6*wave(a)**.3,a);
   }
 },
 p55(c,g,t){
   const sky=[3,2],cloud='M0 0H100V71H73L51 63L29 69H0Z';
   const z=hold(t,.03,.42,.53,.92);
   g.lift(cloud,sky,{y:26*z,x:0,key:sky});
   g.draw('M0 96L31 75L48 67L65 75L100 96V100H0Z');
 },
 p56(c,g,t){
   const sun=[33,11],horn='M0 0H65V67H47L30 52L5 60L0 58Z';
   const u=beat(t,3);
   g.lift(horn,sun,{...pivot([8,54],14*u),key:sun});
   const bands=[65,0,35,65];
   g.lift(bands,sun,{alpha:.76+.24*u,x:5*u,y:11*u,key:sun});
 },
 p57(c,g,t){
   const sky=[13,8],fruit=[61,0,24,20],u=part(t,.01,.78)*8;
   const a=part(t,.78,.98),q=u*(1-a),jump=abs(sin(u*Math.PI));
   g.lift(fruit,sky,{...pivot([71,14],-37*q,-5.4*q,6.4*q-9*jump-34*wave(a)),key:sky});
 },
 p58(c,g,t){
   const sky=[88,9],neck='M66 43L78 40Q83 55 85 89L75 89L73 62Z';
   const u=hold(t,.06,.36,.61,.97),a=beat(t,2)*wave(t);
   g.erase(neck,sky);
   g.draw([86,70,12,19],{x:-12});
   const x=81+4*a,y=88-75*u;
   const elbow=89+4*sin(u*Math.PI),bend=66-26*u;
   const pts=Array.from({length:17},(_,i)=>{
     const v=i/16,z=1-v;
     return [70*z*z+2*elbow*v*z+x*v*v,42*z*z+2*bend*v*z+y*v*v];
   });
   g.stroke(pts,ink,7.6);g.stroke(pts,milk,5.95);
   for(let k=-2;k<2;k++)g.stroke(pts.map(([x,y])=>[x+k*.7,y+1]),ink,.23);
   g.draw('M55 16L73 21L78 37L73 43L68 47L57 43Z');
   if(u>.03)g.pose({at:[x,y],s:Math.min(1,u*2)},()=>{
     g.oval(x+1,y,7.4,6.9,milk,ink,.75);
     for(let j=0;j<8;j++){
       const dx=-5+j*.98;
       g.cut([[x+dx,y-4.8],[x+dx-4,y-6.5-.75*cos(j*4)],[x+dx+1.75,y-5.52]],ink);
       g.cut([[x+dx,y+3.7],[x+dx+3,y+5.7],[x+dx-1,y+2.14]],ink);
     }
     g.cut([[x+5,y-2],[x+14,y+1],[x+4,y+2]],gold,ink,.85);
     g.stroke([[x+5,y+.7],[x+11,y+.9]],ink,.38);
     g.oval(x+2,y-2,1.96,1.96,ink);
     g.oval(x+2.57,y-2.36,.58,.62,milk);
   });
   g.draw([66,88,30,10]);
 },
 p59(c,g,t){
   // The golden egg nearly rolls away, then the hen catches it.
   const egg='M40 56Q52 29 79 30L91 39L92 53L73 78L72 89L57 95L37 92L29 79Q45 85 64 67Z';
   const hand='M0 49L7 39Q26 56 60 60L66 65L61 69L59 73L51 75L47 80L40 81L38 86L19 89L3 83Z';
   const grip=hold(t,.12,.43,.52,.87),roll=15*grip-8*swing(t,2);
   g.erase(hand,ink);
   g.draw(egg,{at:[61,73],r:roll,y:-6*grip});
   g.draw(hand,{at:[6,45],r:-14*grip,y:-4*grip});
   g.draw('M4 88Q48 105 100 84V100H0Z');
   g.draw(null,{alpha:1-hold(t,0,.19,.80,1)});
 },
 p60(c,g,t){
   const tan=[8,5],d=hold(t,.01,.37,.56,.99),a=50*d-6*swing(t,2);
   const beam='M15 38Q15 34 20 33L44 20L77 5Q87 2 85 10L77 11L45 25L19 42Z';
   const L='M0 76L18 38L21 38L41 74L38 86H0Z',R='M63 44L81 9L83 9L100 41V54H63Z';
   g.erase([0,0,100,83],tan);
   g.erase([0,82,39,4],tan);
   g.draw('M30 88L42 83L46 79L47 9L47 3L55 3L54 78L68 87L68 96L33 96Z');
   g.draw(beam,{...pivot([51,22],a),key:tan});
   // Both chains hang from the rotating endpoints, even mid-swing.
   const angle=a*Math.PI/180;
   for(const [shape,x,y] of [[L,19,37],[R,82,8]]){
     const dx=x-51,dy=y-22;
     const X=51+dx*cos(angle)-dy*sin(angle),Y=22+dx*sin(angle)+dy*cos(angle);
     g.draw(shape,{...pivot([x,y],4*swing(t,2),X-x,Y-y),key:tan});
     g.oval(X,Y,1.7,1.7,ink);g.oval(X-.3,Y-.3,.65,.65,milk);
   }
   g.draw([47,3,7.5,32]);
   g.draw(null,{alpha:1-hold(t,0,.1,.87,1)});
 },
 p61(c,g,t){
   const berry=[31,28,39,30],mat=[35,39],z=wave(part(t,.03,.94));
   g.erase(berry,mat);
   g.draw(berry,{...pivot([50,52],-25*beat(t,2),9*beat(t)*z,-48*z),key:mat,tolerance:108});
 },
 p62(c,g,t){ // Coins cascade through the crack.
   const blue=[91,52],spill='M46 49L55 49L74 79L63 82L45 77L48 67L43 57Z';

   g.erase(spill,blue);
   for(let i=0;i<8;i++){
     const v=(t+i/8)%1;
     const x=50+(i%2?21:-12)*v,y=48+38*v*v;
     g.coin(x,y,(4+i%3)*Math.min(1,v*7,8*(1-v)),v);
   }
   g.draw('M38 74L65 78L100 80V100H0V88Z');
 },
 p63(c,g,t){
   const blue=[7,8],pig='M9 0H89V41L78 40L62 36L36 34L18 43L9 38Z';
   const u=beat(t),z=arc(t,2)*.5;
   g.lift(pig,blue,{...pivot([51,39],-10*u,10*u,-2*z),key:blue});
   g.draw('M0 55L30 40L51 34L90 42L100 56V100H0Z');
   for(let i=0;i<4;i++){
     const a=part(t,.17*i,.48+.17*i);
     if(a>0&&a<1)g.coin(54+28*a,38+49*a*a,5*wave(a)**.3,a);
   }
 },
 p64(c,g,t){
   // A train commits to one branch of the fork.
   const u=U(t,.01,.97),s=1.18-.99*u;
   const x=48-46*u**2,y=114-75*u**.78;
   g.pose({at:[50,50],x:x-50,y:y-50,r:-43*u,s},()=>{
     g.cut([[35,31],[64,31],[64,61],[35,61]],red,ink,1.4);
     g.cut([[35,31],[36,23,63,23,64,31]],ink,ink,1);
     g.cut([[34,55],[65,55],[65,62],[34,62]],ink);
     for(const dx of [40,51]){
       g.cut([[dx,34],[dx+8,34],[dx+8,45],[dx,45]],milk,ink,1);
       g.oval(dx+4,52,2,2,gold,ink,.9);
       g.oval(dx+4,62,3,3,ink);
     }
     for(let i=0;i<5;i++)g.stroke([[36+5*i,46],[34+5*i,53]],ink,.27);
   });
 },
 p65(c,g,t){
   const redDoor='M11 0L36 13V89L10 100Z';
   const u=hold(t,.01,.37,.59,.99);
   g.erase(redDoor,ink);
   g.draw(redDoor,{at:[12,50],sx:1+2.06*u});
 },
 p66(c,g,t){
   // Each ear listens to a different keyhole.
   const pink=[9,10],left='M8 12L17 13L35 34L31 42L12 33Z',right='M22 5L32 8L45 31L37 40L26 27Z';
   g.erase(left,pink);g.erase(right,pink);
   g.draw(right,{...pivot([39,36],21*wave(part(t,.09,.69))),key:pink});
   g.draw(left,{...pivot([33,38],-39*wave(part(t,.29,.97))),key:pink});
   g.draw('M23 46L31 37L37 32L47 35L53 43L47 54H31Z');
 },
 p67(c,g,t){
   const arm='M4 26H24L39 61L30 67L4 45Z',paper=[26,9],u=hold(t,.09,.33,.64,.91);
   g.lift(arm,paper,{...pivot([33,64],63*u+4*swing(t,3)),key:paper});
   g.draw('M12 79Q21 52 44 60L46 77L23 85Z');
 },
 p68(c,g,t){
   const blue=[8,24],brolly='M0 66Q16 31 51 31Q87 32 100 67V100H0Z';
   g.lift(brolly,blue,{...pivot([50,48],18*beat(t),0,-25*hold(t,.02,.42,.57,.99)),key:blue});
 },
 p69(c,g,t){
   const domino='M66 27L70 24L95 20L99 26V91L71 96L65 93Z',rust=[53,6];
   // The last domino repeatedly goes to fall, then rights itself.
   const u=hold(t,.03,.25,.28,.59)*.48+hold(t,.58,.86,.88,.99);
   g.lift(domino,rust,{...pivot([95,91],63*u),key:rust});
 },
 p70(c,g,t){
   // Recede in rings from the outer foliage to the middle of the spiral.
   const water=[19,75],time=hold(t,0,.42,.54,1);
   const pad='M16 78Q15 64 56 63L60 57H91L91 69Q111 83 75 90L66 95L36 94Z';
   g.erase(pad,water);
   for(let i=0;i<3;i++){
     const u=(time+.31*i)%1;
     g.oval(57,78,26+23*u,6+9*u,null,'#ded0a1',.65*(1-u));
   }
   g.draw(pad,{at:[62,82],y:-11*time,x:-18*time,s:1-.29*time,r:-18*time,key:water});
   g.draw(null,{alpha:1-hold(t,0,.14,.82,1)});
 },
 p71(c,g,t){
   const cherry='M27 31L42 29L45 8L61 5L58 16L49 28L63 33L59 55L32 55Z',sky=[17,33];
   const z=wave(part(t,.02,.96));
   g.lift(cherry,sky,{...pivot([57,10],35*beat(t,2),0,z*4),key:sky});
   g.draw('M50 6L66 0L73 4L57 13L54 10Z');
 },
 p72(c,g,t){
   // Another letter arrives. The cat still won't stir.
   const letter='M16 56L50 50L58 68L24 77Z';
   for(let i=0;i<4;i++){
     const u=part(t,.12*i,.35+.12*i),v=part(t,.75,.99);
     if(u>0&&v<1)g.draw(letter,{...pivot([38,65],(i%2?-1:1)*15*u+40*(1-u),10*i-6-82*(1-u),22-4*i-55*(1-u)+v*48),s:1.1});
   }
 },
 p73(c,g,t){
   const yarn=[27,24,22],pin='M63 34L96 31L100 49L59 48L49 45L51 41Z';
   g.draw(yarn,pivot([27,24],360*U(t)));
   g.draw(pin,pivot([70,45],9*beat(t,3)));
   g.draw('M54 52L67 43L89 52L85 67Z');
 },
 p74(c,g,t){
   const sky=[5,66],sail='M2 0H100V77L79 67L58 63L51 61L5 75L15 44Z';
   const a=beat(t);
   g.lift(sail,sky,{...pivot([55,62],11*a,4*a,-4*arc(t)),key:sky});g.stroke([[55,79],[55+5*a,44]],ink,1);g.draw('M88 82L100 76V86H83Z');
 },
 p75(c,g,t){
   const dial=[43,51],needle='M45 69L52 39L60 28L59 44L51 72Z';
   g.erase(needle,[46,48]);
   g.draw(needle,{...pivot([48,70],62*beat(t,2)),key:dial});
   g.draw([48,70,5.2]);
 },
 p76(c,g,t){
   const water=[3,10],front='M0 24H36L44 49L63 50L87 68L77 84H3Z';
   g.erase(front,water);
   for(const x of [-119*U(t),119-119*U(t)])g.draw(front,{x,y:2*beat(t,3),key:water});
   g.draw([0,82,100,18]);
 },
 p77(c,g,t){
   const sky=[5,2],horse='M0 26L24 22L38 30L56 29L67 2H100V68L82 71L68 53L42 58L9 81L0 78Z';
   g.erase(horse,sky);
   g.draw([47,0,6,26],{y:24});g.draw([47,71,6,21],{y:-21});
   g.draw(horse,{...pivot([50,43],-12*beat(t,2),0,14*beat(t,2)),key:sky});
 },
 p78(c,g,t){
   const shadow='M27 93L39 51L30 27L47 0H100V66L70 90Z';
   const z=hold(t,.04,.42,.64,.99);
   g.lift(shadow,[36,45],{at:[32,91],s:1-.6*z,key:[36,45]});
   g.draw('M0 59L28 54L38 80L35 99H0Z');
 },
 p79(c,g,t){
   // Draw the bull's-eye around the existing arrow after it lands.
   const face=[45,52,36],u=hold(t,.04,.24,.33,.86);
   if(u>0)g.pose({alpha:u},()=>{
    g.clip(face,()=>{
      for(let j=0;j<6;j++)g.draw([82,54,11,36],{at:[82,54],x:-71+j*11,y:-37,sy:2});
      g.draw('M46 51L76 39L98 29V45L80 43L47 56Z');
      turn(c,[45,52],-90,()=>{
        c.beginPath();c.moveTo(0,0);c.arc(0,0,39,0,tau*(1-u));c.closePath();c.clip();
        c.rotate(Math.PI/2);c.translate(-45,-52);g.draw(face);
      });
    });
   });

 },
 p80(c,g,t){
   const piece='M43 16H52Q47 10 55 10Q62 11 58 16H67V23Q61 19 61 26Q61 31 67 28V36H58Q60 30 54 30Q50 30 51 36H43V29Q37 32 37 25Q37 20 43 23Z';
   const a=hold(t,.01,.43,.58,.96);
   g.lift(piece,ink,{at:[52,25],r:87*a,x:30*a,y:-9*a,s:1+.38*a});
 },
};
function balance(g,t,at,left,right,L,R,sky){
 const d=hold(t,.02,.44,.53,.96)*-20+6*swing(t,2);
 const beam=[left[0]-3,5,right[0]-left[0]+6,15];
 g.erase(L,sky);g.erase(R,sky);g.erase(beam,sky);
 g.draw([at[0]-4,0,8,26]);
 g.draw(beam,{...pivot(at,d),key:sky});
 for(const [sh,p] of [[L,left],[R,right]]){
   const a=d*Math.PI/180,dx=p[0]-at[0],dy=p[1]-at[1];
   g.draw(sh,{...pivot(p,5*swing(t,2),dx*(cos(a)-1)-dy*sin(a),dy*(cos(a)-1)+dx*sin(a)),key:sky});
 }
}
module.exports=scenes;
