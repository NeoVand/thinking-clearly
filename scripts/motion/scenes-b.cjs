// Small stage plays for the second half of the example prints.
// Distances are in hundredths of the plate. Angles are clockwise degrees.
const {ink,milk,red,gold,tau,part,ease,wave}=require('./ink.cjs');
const {sin,cos,abs,pow,PI}=Math;
const ramp=(t,a,b)=>ease(part(t,a,b));
const arch=(t,a=0,b=1)=>wave(part(t,a,b));
const hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
const toss=(t,a,b)=>{const h=part(t,a,b);return 4*h*(1-h)};
const bounce=(t,a,b)=>toss(t,a,b)+.26*toss(t,b,b+(b-a)*.47)+.065*toss(t,b+(b-a)*.47,b+(b-a)*.7);
const arc=(c,x,y,angle,paint)=>{
  c.save();c.translate(x,y);c.rotate(angle*PI/180);c.translate(-x,-y);paint();c.restore();
};
const cutout=(g,shape,key,at,r=0,x=0,y=0,s=1)=>g.lift(shape,key,{at,r,x,y,s,key});
const ridge=(g,start,end,x,y,colour,w,n=7)=>{
  for(let i=0;i<n;i++){
    const u=i/n;
    g.stroke([[start[0]+(end[0]-start[0])*u,start[1]+(end[1]-start[1])*u],
      [start[0]+(end[0]-start[0])*u+x,start[1]+(end[1]-start[1])*u+y]],colour,w);
  }
};
function leaf(g,p,colour=milk){g.cut(p,colour,ink,1.1)}
function rain(c,g,t,x0,y0,x1,y1,n,k=0){
  g.clip([x0,y0,x1-x0,y1-y0],()=>{
    for(let i=0;i<n;i++){
      const v=(i*.618+3*t)%1,x=x0+(x1-x0)*((i*.3398)%1)+k*(1-v),y=y0+v*(y1-y0+14);
      g.cut([[x,y],[x+1+k/6,y-12],[x+k/6,y-10]],milk);
    }
  });
}
function beads(g,t,shape,parts){
  // Lift and settle the loose contents, one row after the other.
  const u=bounce(t,.04,.54),v=bounce(t,.14,.61);
  g.clip(shape,()=>{
    g.erase(shape,ink);
    for(const [i,[x,y,w,h,a=0]] of parts.entries()){
      const j=(i%4-1.5),a1=(.8+.2*sin(i))*v;
      const r=(6+11*j)*a1;
      g.draw(`M${x-w} ${y}a${w} ${h} ${a} 1 0 ${w*2} 0a${w} ${h} ${a} 1 0 ${-w*2} 0`,{at:[x,y],r,x:2*j*a1,y:-Math.min(y-26,10+2*cos(i))*u+1.5*sin(i)*a1});
    }
  });
}
function splash(g,x,y,t,w){
  for(let i=0;i<7;i++){
    const u=part(t,0,.8+.1*(i%3)),k=(i-3)/3;
    const r=(1.3+.4*sin(i))*wave(u);
    g.oval(x+k*w*u,y-(7+7*abs(k)+4*cos(i*3))*4*u*(1-u),r,r*1.45,milk,ink,.18);
  }
}
module.exports={
  // 10 · Glass marbles jump inside the jar.
  s81(c,g,t){
    const shape='M20 53 Q20 30 35 28 L65 28 Q80 28 80 47 L80 81 Q80 92 63 92 L32 92 Q20 92 20 82Z';
    const marbles=[[30,50,9],[68,48,11],[27,67,8],[74,84,7],[48,41,11],[62,54,8],[32,80,10],[52,83,10],[69,69,12],[45,62,12]];
    g.clip(shape,()=>{
      g.erase(shape,ink);
      for(const [i,[x,y,r]] of marbles.entries()){
        const b=bounce(t,.03+.02*(i%4),.51+.035*(i%4));
        g.draw([x,y,r],{at:[x,y],r:sin(i*5)*155*b,x:4*cos(i)*b,y:-Math.min(16,y-r-28)*b});
      }
    });
  },
  // 11 · A swung guitar narrowly misses each drip.
  s82(c,g,t){
    const b=sin(tau*t)*arch(t);
    cutout(g,'M30 87 L30 57 L45 28 L65 28 L77 0 H100 V92 L92 97 L72 99 L49 96Z',[34,38],[57,94],9*b,0,-2*abs(b));
    g.erase([15,25,13,60],[8,32]);
    for(let i=0;i<4;i++){
      const v=(t*2+i/4)%1,x=22+1.8*cos(i*PI),y=28+63*v*v;
      leaf(g,[[x,y-7],[x-4,y+2,x,y+2],[x+4,y+2,x,y-7]],'#8dbbd2');
      g.oval(x+.6,y-1,.6,1.2,milk);
      if(v<.24)splash(g,x,90,v/.24,11);
    }
  },
  s83(c,g,t){
    const a=sin(tau*t*1.8)*arch(t),b=bounce(t,.12,.59);
    const plates='M7 0 H93 V25 Q83 46 13 34 L7 26Z';
    g.erase(plates,[7,36]);
    g.draw([9,33,82,15],{y:-10});
    g.draw(plates,{at:[50,21],x:12*a,y:-10*b,r:14*a});
  },
  s84(c,g,t){
    const k=hold(t,.02,.34,.56,.95);
    g.erase([8,11,84,78],ink);
    rain(c,g,t,12,19,87,89,41,15);
    g.draw('M0 8 H20 V14 H37 Q33 43 17 59 L25 100 H0Z',{x:38*k});
    g.draw('M100 0 H82 V14 H62 Q67 46 85 59 L74 100 H100Z',{x:-38*k});
    // Pleated returns cover the wings as the stage closes.
    for(let side=0;side<2;side++){
      const end=side?97-49*k:3+49*k;
      for(let j=0;j<9;j++){
        const x=side?97-j*6:3+j*6;if(side?x<end:x>end)continue;
        leaf(g,[[x-4,5],[x+4,5],[x+2,48,x+4,95],[x,98,x-4,95],[x-3,44,x-4,5]],'#b62216');
        g.stroke([[x-1,15],[x,41],[x-1,88]],'#e73e24',.95);
      }
    }
    g.draw('M0 0 H100 V10 Q86 33 72 19 Q53 39 32 19 Q17 33 0 10Z');
  },
  s85(c,g,t){
    const a=arch(t),wind=sin(tau*t)*a;
    cutout(g,'M14 0 H83 V62 L63 61 L62 78 H37 L37 62 H14Z',[6,31],[49,26],10*wind,10*wind,28*a*a,1-.25*a);
    g.draw('M0 76 L20 65 L50 84 L80 69 L100 84 V100 H0Z');
  },
  s86(c,g,t){
    const a=ramp(t,.16,.49),b=ramp(t,.32,.98);
    const bus='M2 56 Q2 49 8 48 L54 35 Q82 32 91 42 L98 69 L96 81 L74 84 L35 86 L3 79Z';
    g.erase('M0 40 L15 44 L63 33 L100 36 V100 H0Z',ink);
    ridge(g,[0,55],[112,31],-15,12,'#aa9872',.42,41);
    g.cut([[0,68],[59,65,67,76,100,83],[100,100],[73,100],[51,88,34,84,0,82]],'#423831');
    g.cut([[0,73],[60,73,77,92,93,100],[85,100],[58,84,44,77,0,75]],milk);
    g.draw('M0 79 Q50 88 65 100 H0Z');
    const draw=(s,x,y)=>g.draw(bus,{at:[4,76],s,x,y});
    if(a<1)draw(1+.21*a,104*a,13*a);
    if(b>0)draw(.42+.58*b,-46*(1-b),-13*(1-b));
  },
  s87(c,g,t){
    // A hand-tossed pizza arcs away from the board.
    const u=part(t,.03,.88),k=4*u*(1-u);
    g.lift([50,50,49.8],[2,7],{at:[50,50],s:1-.28*k,y:-12*k,r:360*ease(u),key:[2,7]});
  },
  s88(c,g,t){
    const angle=17*sin(tau*1.5*t)*arch(t);
    g.erase([0,0,100,100],[8,23]);
    g.pose({r:angle,at:[48,-14]},()=>{
      g.draw([0,0,100,100],{key:[8,23]});
      for(const h of [-1,1])g.pose({at:[49,0],sx:h},()=>{
        g.cut([[57,1],[69,-18],[98,-18],[87,1]],red,ink,1.3);
        g.cut([[67,1],[79,-18],[87,-18],[77,1]],milk);
        ridge(g,[59,0],[67,0],12,-18,ink,.5,5);
      });
    });
  },
  s89(c,g,t){
    const x=64.8,y=68,z=hold(t,.01,.34,.68,.99);
    // Set the timer. The watch springs forward and runs fast.
    const strap='M45 68 Q46 55 57 50 Q60 24 84 35 Q99 40 97 67 Q97 98 75 98 H45Z';
    g.erase(strap,[92,18]);g.erase([79,31,21,69],[92,18]);g.erase([44,87,55,13],[92,18]);
    g.draw([18,56,27,31],{x:25});
    g.pose({at:[x,y],s:1+.35*z,x:-12*z,y:-14*z,r:-9*z},()=>{
      g.draw(strap,{key:[92,18]});
      g.oval(x,y,12,12,milk);
      for(const [i,l,s] of [[0,9,-43],[1,13,57]])arc(c,x,y,s+360*ramp(t,0,1)*(i?6:1),()=>{
        g.cut([[x-1.1,y+1],[x,y-l],[x+1,y+1]],ink);
      });
      g.oval(x,y,1.6,1.6,ink);
    });
  },
  s90(c,g,t){
    const k=hold(t,.02,.41,.58,.93),cover='M7 0 H92 V56 Q47 61 7 56Z';
    g.erase(cover,[10,3]);
    g.oval(49,59,43,6,ink);g.oval(49,58,39,4,milk);
    for(let i=0;i<3;i++){
      const p=(t*2+i*.3)%1;
      if(k>0){const x=32+i*14+4*sin(p*tau);
       g.cut([[x,54-p*19],[x+8,49-p*19,x-8,48-p*19,x,40-p*19],[x-5,48-p*19,x+10,51-p*19,x,54-p*19]],milk)}
    }
    g.pose({at:[76,56],x:1*k,y:-14*k,r:8*k},()=>{
      g.draw('M8 57 Q12 24 43 18 L42 3 H58 L61 19 Q89 29 91 56 Q49 62 8 57Z');
      g.stroke([[9,56],[35,58],[70,58],[91,56]],ink,1.3);
    });
    g.draw('M32 94 Q49 47 73 59 L97 83 L90 91 L55 99Z');
  },
  s91(c,g,t){
    const k=bounce(t,.04,.54),s=sin(tau*t)*arch(t);
    g.erase([0,0,100,100],[9,51]);
    g.oval(49,91,35-11*k,5-2*k,ink);
    ridge(g,[16,95],[73,94],10,-1,ink,.61,15);
    g.draw('M16 0 H81 V81 L82 88 Q82 97 50 96 Q19 97 18 87 L16 80Z',{key:[9,51],at:[49,92],r:-19*s,x:-9*s,y:-21*k,s:1-.27*k});
  },
  s92(c,g,t){
    // Collar pivot, with the trailing ear loose in the slipstream.
    const a=sin(t*2*tau)*arch(t),head='M32 24 L51 18 L75 18 L88 24 L97 32 L97 40 L72 46 L76 52 L53 57 L34 52Z';
    g.lift(head,ink,{at:[62,53],r:10*a,y:-1*arch(t)});
    g.draw('M48 55 L78 48 L82 54 L71 59 L50 62Z');
  },
  s93(c,g,t){
    const a=hold(t,.02,.36,.49,.85);
    g.erase([1,7,99,93],[3,8]);
    g.oval(46,91,29-10*a,3-1.5*a,ink);
    g.draw('M4 9 H100 V57 L70 74 L63 88 Q31 92 17 88 L8 65Z',{at:[11,76],r:-18*a,x:13*a,y:-10*a,s:.99-.1*a,key:[3,8]});
    if(a>.3){
      const h=part(t,.25,.7);
      g.cut([[27,13],[21,35,17,55,15,83],[17,56,25,39,30,13]],'#6c2c15',ink,.65);
      g.oval(15,84,12*wave(h),2*wave(h),'#6c2c15',ink,.65);
    }
  },
  s94(c,g,t){
    const p=[49,28,18.5],a=bounce(t,.03,.55);
    g.erase(p,ink);
    g.draw(p,{at:[49,28],x:14*sin(PI*t*2)*a,y:-18*a,r:-87*a});
    g.draw('M12 47 Q21 25 49 41 L59 45 Q65 29 86 38 V70 H12Z');
  },
  s95(c,g,t){
    const a=sin(tau*t)*arch(t),u=arch(t);
    const hull='M9 1 H96 V63 L80 81 L21 81 L12 74Z';
    cutout(g,hull,[5,6],[53,75],13*a,11*a,7*u,1-.13*u);
    g.draw('M0 76 Q7 74 20 78 Q32 81 42 74 Q53 71 60 78 Q70 81 80 75 Q90 72 100 78 V100 H0Z');
  },
  s96(c,g,t){
    // A half-turn empties the deadline, another restarts it.
    const a=hold(t,.03,.33,.62,.95);
    const shape='M54 23 H94 V95 H54Z';
    g.erase([54,21,46,79],[91,18]);
    g.draw([17,22,37,61],{x:26,y:-3});
    g.draw([17,78,37,22],{x:26,y:-3});g.erase([79,85,21,15],[91,18]);
    g.draw(shape,{at:[74,58],r:180*(ramp(t,.01,.36)+ramp(t,.64,.99)),x:-16*a,y:-11*a,key:[91,18]});
  },
  s97(c,g,t){
    const k=sin(tau*1.5*t)*arch(t);
    cutout(g,[0,0,100,100],[6,19],[51,15],14*k,-2*k,4*arch(t),1-.1*arch(t));
  },
  s98(c,g,t){
    const a=sin(tau*1.5*t)*arch(t),mic='M29 3 H76 L65 44 Q65 52 50 53 L36 50 L31 36Z';
    g.erase(mic,[7,10]);
    g.cut([[34,0],[68,0],[83,54],[17,54]],milk);
    g.stroke([[31,37],[33,52],[39,58],[52,59],[61,55],[66,45],[66,36]],ink,2.4);
    g.draw(mic,{at:[50,39],r:-26*a,key:[56,66],tolerance:32});
    g.draw('M28 38 L32 37 Q33 58 58 57 L58 62 L43 62 L30 55Z');
  },
  // 12 · The telescope tracks a comet.
  s99(c,g,t){
    const a=arch(t),scope='M2 51 L12 46 L13 35 L36 22 L88 0 L95 8 L98 26 L93 32 L32 54 L7 62Z';
    g.erase(scope,[3,4]);
    g.oval(48,42,42,41,ink);
    g.draw('M17 65 L58 46 L57 55 L75 85 L30 85 L15 76Z');
    g.draw('M21 13 L54 1 L69 10 L19 38Z');
    g.draw('M3 52 L11 49 L11 43 L20 41 L12 41 L15 38 L31 29 L34 36 L28 39 L62 18 L83 5 Q95 5 96 29 L72 39 L66 37 L30 52 L25 50 L5 62Z',{at:[45,45],r:27*a,y:2*a});
    g.draw('M34 56 H55 V77 H34Z');
    const p=ramp(t,.02,.78),x=104-94*p,y=47-37*p;
    if(p>0&&p<1){
      c.save();c.globalAlpha=wave(p)**.5;
      g.cut([[x-1,y+1],[x+23,y+8],[x+16,y+8],[x+11,y+7],[x+18,y+11],[x,y+2]],red,ink,.55);
      g.oval(x,y,2.7,2.7,gold,ink,.6);c.restore();
    }
  },
  s100(c,g,t){
    const u=hold(t,.02,.36,.62,1),s=sin(tau*1.5*t)*arch(t);
    const book='M16 0 H90 V29 L82 27 L69 20 L20 16Z';
    g.erase(book,[7,6]);
    g.draw('M19 14 L69 20 L84 29 L78 38 L16 30Z');
    g.draw(book,{at:[47,14],x:29*s,y:-11*u,r:12*s,key:[7,6]});
  },
  s101(c,g,t){
    // The line inches forward, stalls and backs up.
    const u=.37*hold(t,0,.25,.48,.94)+.2*hold(t,.29,.42,.63,.97);
    const bus='M0 35 H35 L69 48 V79 L34 100 H0Z';
    g.erase(bus,ink);
    ridge(g,[5,61],[65,55],-14,27,'#42311f',.7,24);
    g.draw(bus,{x:-18*u,y:3*u,at:[50,56],s:1+.12*u});
    for(const x of [74,78]){
      const b=sin(PI*4*t)**2;
      g.oval(x,59,1.6,1.7,b>.5?gold:red,ink,.4);
    }
  },
  s102(c,g,t){
    // The market shuts.
    const u=hold(t,.01,.38,.54,1),y=59*u;
    g.clip([14,23,72,61],()=>{
      for(let i=0;i<6;i++){
        const x=14+12*i;
        g.cut([[x,20],[x+12,20],[x+12,y+21],[x+6,y+28,x,y+21]],i%2?red:milk,ink,.75);
        if(y>12)ridge(g,[x+1,23],[x+10,23],1,y-6,'#341a1277',.32,4);
      }
    });
    g.draw([0,0,100,29]);
  },
  s103(c,g,t){
    const darts=[
      ['M62 30 L70 19 L70 12 L82 0 L93 1 L93 11 L77 18 L65 31Z',65,28],
      ['M64 39 L73 28 L87 15 L96 14 L100 21 L95 30 L84 30 L68 41Z',67,38],
      ['M65 48 L75 42 L91 32 L100 36 L100 47 L89 48 L81 45 L66 50Z',67,48]
    ];
    for(const [d] of darts)g.erase(d,[92,12]);
    g.clip([55,0,45,50],()=>g.draw([0,0,42,53],{at:[42.6,49],sx:-1}));
    g.erase([85.2,0,14.8,50],[92,12]);
    darts.forEach(([d,x,y],i)=>{
      const s=hold(t,.01,.14,.25+.22*i,.42+.22*i);
      g.draw(d,{x:49*s,y:(-46+17*i)*s,at:[x,y],r:5*sin(tau*t*7)*arch(t,.33+.22*i,.62+.19*i)});
    });
  },
  s104(c,g,t){
    const pan='M8 0 H95 V26 L58 35 L55 39 L21 42 L12 35Z';
    const b=bounce(t,.05,.53),w=sin(tau*t)*b;
    g.erase(pan,[8,10]);
    g.oval(34,37,25,6,ink);
    g.draw(pan,{at:[40,32],r:20*w,x:6*w,y:-13*b,key:[8,10]});
    g.draw('M9 37 Q24 44 54 38 L62 43 L46 57 H9Z');
  },
  s105(c,g,t){
    const oars=[
      ['M5 89 Q8 76 21 66 L50 23 Q49 20 53 21 Q57 23 53 25 L25 68 Q26 73 17 92 Q14 96 5 89Z',52.4,22],
      ['M27 95 Q30 80 40 68 L59 24 Q57 21 61 21 Q65 23 62 25 L44 69 Q47 76 40 97 Q36 100 27 95Z',60.8,23],
      ['M44 92 Q48 75 54 69 L65.7 25 Q64 22 68 22 Q72 24 68.5 26 L58 69 Q62 76 57 94 Q53 97 44 92Z',67,24],
      ['M59 89 Q58 74 65 66 L73 26 Q71 23 75 23 Q80 25 76 27 L69 66 Q73 75 71 89 Q69 93 59 89Z',75,25]
    ];
    // Lay the gunwale, benches and hull back down under the four oars.
    for(const [d] of oars)g.clip(d,()=>{
      g.erase([0,0,100,100],ink);
      for(const [x,y,w] of [[19,46,49],[31,37,52],[42,30,49]]){
        g.cut([[x,y],[x+2,y-3],[x+w,y+4],[x+w-1,y+7]],milk);
        ridge(g,[x+2,y],[x+w-6,y+6],3,-1,'#876448',.31,10);
      }
      g.cut([[0,55],[43,63,72,52,90,39],[84,51],[62,63,27,65,0,59]],milk);
      g.cut([[0,60],[66,67,86,45],[74,66],[38,87,0,81]],'#c52615');
      for(let i=0;i<5;i++)g.stroke([[1,64+4*i],[37,65+3*i],[60,61+3*i],[75,54+3*i]],ink,.95);
      g.cut([[0,88],[65,98],[84,80],[75,100],[0,100]],'#ffcc24');
      ridge(g,[2,85],[64,95],13,-3,ink,.52,30);
    });
    // Continuous bench boards, hatch marks and gunwale pass behind every blade.
    for(const [x,y,w] of [[19,47,39],[31,38,48],[43,31,46]]){
      leaf(g,[[x,y],[x+3,y-3],[x+w,y+3],[x+w-4,y+6]],milk);
      ridge(g,[x+4,y],[x+w-7,y+5],2,-1,'#876448',.35,14);
    }
    g.stroke([[2,57],[23,59],[42,59],[61,56],[73,52]],ink,4);
    g.stroke([[2,57],[23,59],[42,59],[61,56],[73,52]],milk,2.6);
    g.cut([[8,77],[46,74],[63,73],[78,68],[70,88],[32,96],[10,89]],ink);
    g.cut([[0,89],[29,96],[44,98],[74,91],[77,99],[0,99]],'#ffcb24');
    ridge(g,[1,87],[34,98],12,-2,ink,.65,26);
    ridge(g,[35,99],[76,89],-10,1,ink,.57,19);
    for(let i=0;i<4;i++)g.stroke([[13,65+4*i],[27,66+4*i],[50,64+3*i],[67,59+3*i]],ink,.88);
    oars.forEach(([p,x,y],i)=>{
      const h=arch(t,.056*i,.8+.056*i);
      g.draw(p,{at:[x,y],r:-(16+2*i)*h*h,y:-4*h});
    });
  },
  s106(c,g,t){
    // Rollers feed a sheet through, pause and spit it out.
    const page='M36 60 L75 56 L90 76 L45 83Z';
    const a=hold(t,.04,.34,.51,.97);
    g.erase(page,'auto');
    g.erase('M19 1 H59 L64 29 L24 31Z',[13,4]);
    g.clip([0,0,90,30],()=>g.draw('M19 1 H59 L65 29 L24 31Z',{y:34*a,key:[13,4]}));
    g.draw([19,29,51,9]);
    g.draw(page,{x:6*a,y:21*a,r:7*a,at:[60,71]});
    g.draw(page,{x:-4*(1-a),y:-14*(1-a),alpha:a});
    g.draw([29,40,50,16]);
  },
  s107(c,g,t){
    const trees=[
      ['M0 0 H29 L27 37 L33 54 L25 59 L24 84 L18 84 L18 57 H0Z',21],
      ['M30 12 L46 10 L47 58 L40 63 L41 80 H34 L34 53 L28 39Z',37],
      ['M46 5 H64 L64 39 L58 56 L59 85 H52 L51 62 L44 51Z',55],
      ['M59 22 H75 V60 H73 V81 H68 L68 56 L60 45Z',70],
      ['M70 0 H100 V62 H85 V86 H78 L78 45 L72 36Z',81]
    ];
    const u=hold(t,.03,.28,.34,.95);
    g.erase('M0 0 H100 V81 Q55 70 0 84Z',[4,5]);
    trees.forEach(([p,x],i)=>{
      const k=hold(t,.03,.28+.03*i,.41+.066*i,.71+.068*i);
      g.draw(p,{at:[x,80],r:5*sin(t*tau*i)*u,s:1-.68*k,key:[4,5]});
    });
    g.draw('M0 85 Q36 74 75 75 L100 80 V100 H0Z');
  },
  // 13 · One page after another.
  s108(c,g,t){
    for(let i=0;i<3;i++){
      const u=ramp(t,.04+i*.23,.47+i*.23);
      if(!u||u===1)continue;
      const x=47+36*cos(PI*u),y=24-23*wave(u),z=58+36*cos(PI*u);
      leaf(g,[[46,25],[x,y],[z,y+42],[59,60]]);
      for(let j=0;j<6;j++){
        const a=30+j*4;g.stroke([[50+j,a],[x+2+j,y+6+j*4]],'#614125',.38);
      }
    }
  },
  s109(c,g,t){
    const mask='M14 0 H52 L49 53 H39 L28 34Z',b=bounce(t,.02,.55);
    g.lift(mask,[10,6],{at:[44,54],x:9*b,y:-13*b,r:25*b,key:[10,6]});
    g.draw('M24 49 Q42 57 65 51 V68 H24Z');
  },
  s110(c,g,t){
    // A slatted blind unrolls behind the flowers.
    const u=hold(t,.02,.41,.57,.96);
    g.clip([30,12,48,67],()=>{
      for(let i=0;i<13;i++){
        const y=10+63*u-i*5;
        leaf(g,[[30,y],[78,y-2],[78,y+3],[30,y+5]]);
        g.stroke([[31,y+3],[77,y+1]],'#a66938',.75);
      }
      g.stroke([[35,11],[35,12+63*u]],ink,.7);
      g.stroke([[73,11],[73,11+63*u]],ink,.7);
    });
    g.draw('M44 71 L45 55 L58 49 L63 43 L79 41 L82 63 L76 79 L48 74Z',{key:[40,52]});
  },
  s111(c,g,t){
    const boat='M8 65 L20 55 L34 0 L38 0 L58 58 L64 63 L56 80 H8Z';
    const a=arch(t)*sin(2*tau*t),b=sin(tau*t)*arch(t);
    g.erase(boat,[22,7]);
    g.clip(boat,()=>g.draw([64,32,35,53],{x:-41}));
    g.draw(boat,{at:[39,78],r:8*b,x:5*b,y:3*a,key:[22,7]});
    g.draw([0,61,9,39]);g.draw([15,72,8,28]);
  },
  s112(c,g,t){
    // Toss, tumble and land back on the bed.
    const u=part(t,.04,.77),a=4*u*(1-u);
    g.erase([0,0,100,100],[4,10]);
    g.oval(47,87,32-17*a,4-2*a,'#254657');
    g.draw('M0 1 H100 V97 L62 86 L48 84 L27 84 L0 94Z',{at:[50,49],r:360*ease(u),x:6*sin(u*tau)*a,y:-7*a,s:1-.32*a,key:[4,10]});
  },
  s113(c,g,t){
    // A gust bends the flame almost horizontal before it catches again.
    const u=hold(t,.05,.38,.65,.98),v=sin(tau*t*4);
    g.erase([44,1,15,28],[5,30]);
    g.clip([44,1,15,28],()=>g.draw([28,1,15,28],{x:16}));
    const x=52+24*u+3*v,a=4+9*u+2*v;
    leaf(g,[[50,31],[38,20+5*u,x-4,a+7,x,a],[x-3,a+6,62+9*u,19+4*u,50,31]],red);
    g.cut([[50,29],[44,22,x-3,a+10,x-1,a+5],[x-3,a+10,58+6*u,23,50,29]],gold);
    g.cut([[50,29],[46,27,53,19,55,18],[52,25,56,26,50,29]],milk);
    g.stroke([[50,35],[50,28]],ink,1.6);
  },
  s114(c,g,t){
    const p='M25 81 L25 67 Q43 22 85 39 Q99 43 93 60 L70 74 L40 84Z';
    const u=hold(t,0,.42,.64,.95);
    g.erase(p,milk);g.oval(51,69,21,4,'#8c614340');
    g.draw(p,{at:[55,57],x:13*u,y:-35*u,r:-35*u});
  },
  s115(c,g,t){
    const p='M1 57 L4 31 L19 22 L35 18 L40 27 L59 33 L61 39 L54 46 L64 59 L74 62 L92 69 L96 88 L82 98 L45 96 L1 94Z';
    const a=bounce(t,.03,.63);
    g.erase([0,15,100,85],[5,22]);
    g.draw('M0 0 H100 V77 L76 72 L63 53 L60 32 L42 27 L36 16 L16 16 L7 16 H0Z');
    g.cut([[0,74],[17,56],[44,33],[63,51],[76,49],[100,67],[100,80],[0,80]],ink);
    g.oval(53,94,41-12*a,3,ink);

    g.draw(p,{at:[73,83],r:12*sin(t*tau)*a,x:4*sin(t*tau)*a,y:-12*a,s:1-.06*a});
  },
  s116(c,g,t){
    const x=50,y=21,R=17.6;
    // Mirror facets revolve about a vertical axis with latitude-dependent width.
    g.oval(x,y,R,R,ink,ink,.8);
    const pt=(a,b)=>[x+R*cos(b)*sin(a),y+R*sin(b)];
    for(let j=0;j<10;j++)for(let i=0;i<22;i++){
      const a=(i/22+t)*tau,b=-PI/2+j*PI/10;
      if(cos(a+.13)<0)continue;
      const colour=sin(i*3-j*11)<-.69?ink:cos(a*3+j*.25)>.38?milk:'#d8bfa0';
      g.cut([pt(a,b),pt(a+tau/22,b),pt(a+tau/22,b+PI/10),pt(a,b+PI/10)],colour,ink,.65);
    }
  },
  // 14 · Coffee for three.
  s117(c,g,t){
    const cup='M17 37 Q50 47 79 35 L66 98 H26Z';
    const u=hold(t,.01,.37,.57,.98);
    const k=1-.46*u;
    g.erase([0,0,100,100],[6,8]);
    for(let i=2;i>=0;i--){
      const x=i===1?31*u:i===2?-31*u:0;
      const y=i===1?-12*u:i===2?-12*u:0;
      g.pose({at:[50,73],s:k,x,y,r:i===1?10*u:i===2?-8*u:0},()=>{
        g.oval(50,93,19,3,ink);
        g.draw('M15 0 H85 L80 46 L68 96 H27Z',{key:[6,8]});
      });
    }
  },
  s118(c,g,t){
    // Peel the perforation open from the top.
    const stub='M64 15 L90 8 L100 52 L81 60 L79 52 L79 48 L75 43 L75 39 L71 34 L71 29 L67 24Z';
    const u=hold(t,.02,.52,.67,.99);
    g.lift(stub,[87,84],{at:[81,59],x:9*u,y:13*u,r:31*hold(t,.01,.32,.7,.99),key:[87,84]});
  },
  s119(c,g,t){
    const k=hold(t,.08,.38,.51,.94),b=sin(tau*t)*arch(t);
    // A cactus retracts below the rim, then springs back up in bloom.
    const stem='M17 0 H82 V51 L79 57 L64 60 L42 60 L24 56 L17 51Z';
    g.erase(stem,[11,28]);
    g.oval(50,55,27,4,ink);
    g.clip(stem,()=>g.draw(stem,{at:[50,56],r:12*b,y:37*k,key:[11,28]}));
    g.draw('M18 52 Q46 66 82 53 V80 H18Z');
  },
  s120(c,g,t){

    const u=hold(t,.03,.38,.58,1);
    // Rebuild the hidden half of the banknote behind the leather.
    g.erase('M12 29 L88 2 L91 34 L48 42 L18 39Z',[12,7]);
    g.oval(50,35,44,7,ink,milk,.7);
    g.pose({at:[53,38],y:-17*u,r:10*u},()=>{
      leaf(g,[[18,30],[85,9],[91,48],[29,71]]);
      ridge(g,[27,34],[83,16],1,23,'#857259',.3,45);
      g.draw('M20 34 L32 24 L86 6 L89 32 L55 39 L45 35Z',{key:[12,7]});
      g.oval(59,35,11,13,ink);
      g.oval(59,35,9,11,'#cfbe97');
      ridge(g,[52,33],[64,30],2,10,ink,.45,12);
    });
    g.draw('M0 29 Q7 41 42 34 L51 39 L84 32 L100 29 V100 H0Z');
  },
  s121(c,g,t){
    const u=bounce(t,.02,.49),x=-11*u,y=-42*u;
    const ball=[69,80,16];
    g.erase(ball,[15,14]);
    g.oval(69,94,14-7*u,2,ink);
    g.draw(ball,{at:[69,80],x,y,r:270*ramp(t,0,.9)+90*ramp(t,.59,.95),key:[15,14]});
  },
  s122(c,g,t){
    const k=hold(t,.02,.4,.57,.98),h=44+39*k;
    // Slider parts the teeth. The dark inner lining shows through.
    g.cut([[48,38],[52,38],[53+8*k,38],[50,h+4],[47-8*k,38]],ink);
    g.stroke([[47-8*k,38],[50,h+2],[53+8*k,38]],milk,.9);
    g.draw([47,38,7,12],{y:h-44});
  },
  s123(c,g,t){
    const u=hold(t,.02,.4,.66,.98);
    // Four corners rotate in perspective about the crease at the back.
    const back='M0 0 H100 V49 L67 37 L3 41 L0 49Z';
    g.erase(back,[4,8]);
    const a=PI*u,x=17+11*u,y=30-26*cos(a)-10*sin(a);
    if(u<.54){
      leaf(g,[[2,40],[65,34],[65+x,y],[x,y+3]],ink);
      ridge(g,[5,39],[62,35],x-2,y-35,milk,.47,38);
    }else{
      leaf(g,[[2,40],[65,34],[65+x,y+15*u],[x,y+27*u]]);
      ridge(g,[12,41],[64,36],x-3,y-21,'#c1ab80',.32,21);
    }
  },
  s124(c,g,t){
    // The copper end uncoils in a heavy loop and swings back.
    const u=arch(t),v=u*sin(t*tau);
    const x=36+34*v,y=80-18*u;
    if(!u)return;
    const px=36+u*(x-36),py=80+u*(y-80);
    c.beginPath();c.moveTo(36,80);c.bezierCurveTo(36-10*u,80+10*u,36+32*u,80+15*u,36+33*u,80-6*u);c.bezierCurveTo(36+33*u,80-37*u,36+u*(-20+28*v),80+u*(-34+32*v),px,py);
    for(const [colour,width] of [[ink,4.6],['#bc4425',3.1],['#ffc188',.68]]){
      c.lineWidth=width;c.strokeStyle=colour;c.stroke();
    }
    g.oval(px,py,1.2,1.3,ink);
  },
  s125(c,g,t){
    // The pail rises to catch the leak and tips with the weight.
    const u=arch(t),v=sin(tau*t)*u;
    g.erase([51,39,9,39],ink);
    g.erase([43,73,25,26],[28,52]);
    ridge(g,[45,73],[66,73],-3,11,ink,.68,13);
    g.draw([2,84,28,16],{x:41});
    for(let i=0;i<3;i++){
      const q=(t*3+i/3)%1,h=43+q*q*(35-22*u);
      g.cut([[55,h-4],[51,h+2,55,h+2],[58,h+2,55,h-4]],milk,ink,.45);
      if(q<.28)splash(g,55,78-22*u,q/.28,12);
    }
    g.draw('M42 79 Q53 72 67 78 L63 96 H46Z',{at:[54,79],r:27*v,y:-22*u});
  },
  // 15 · A trophy and the payment inside.
  s126(c,g,t){
    const u=hold(t,.03,.35,.47,.99);
    g.erase('M18 0 H80 V25 Q52 33 20 25Z',[15,10]);
    g.oval(50,24,29,6,ink);
    const coins=[[50,8],[37,14],[63,15],[49,19],[37,23],[66,23],[52,27]];
    coins.forEach(([x,y],i)=>{
      const a=bounce(t,.015*i,.45+.055*i);
      const off=(i-3)*7.5*a;
      g.draw(`M${x-10} ${y}a10 7 0 1 0 20 0a10 7 0 1 0 -20 0`,{at:[x,y],x:off,y:-26*a,r:(i%2?1:-1)*86*u});
    });
    g.draw('M19 24 Q50 34 80 24 V39 H19Z');
  },
  s127(c,g,t){
    const u=part(t,.02,.83),a=4*u*(1-u);
    const chip='M50 87 Q55 73 74 76 L81 86 Q79 99 50 98Z';
    g.erase(chip,[4,9]);
    g.erase([50,82,30,18],[4,9]);
    g.draw([62,59,28,18],{y:11});
    g.draw([39,67,26,15],{y:5});
    g.erase([43,88,51,12],[4,9]);
    g.oval(68,87,26,3,ink);ridge(g,[42,91],[78,91],11,-2,ink,.4,27);
    g.draw(chip,{at:[63,86],x:-16*u,y:-78*a-68*u*u,r:390*u,alpha:1-ramp(u,.68,.76)});
    g.draw(chip,{at:[63,86],x:42*(1-u),y:-4*sin(u*PI),r:-68*(1-u),alpha:ramp(u,.6,.99)});
  },
  s128(c,g,t){
    const colours=[red,milk,'#cda554','#ece1c2','#237384'];
    // One shelf at a time, a library of clothbound spines.
    for(let row=0;row<3;row++)for(let i=0;i<8;i++){
      const a=hold(t,.014*i+.057*row,.22+.016*i+.07*row,.51+.017*i+.064*row,.71+.021*i+.062*row);
      if(a<=0)continue;
      const x=23+i*6.95,y=31+24*row,h=13+(i*3+row)%6;
      g.clip([22,y-19,57,20],()=>{
        g.pose({at:[x,y],y:(1-a)*23,r:(1-a)*13},()=>{
          leaf(g,[[x,y],[x,y-h],[x+6.95,y-h],[x+6.95,y]],colours[(row+i)%5]);
          g.stroke([[x+1,y-h+2],[x+6,y-h+2]],ink,.72);
          g.stroke([[x+1,y-3],[x+6,y-3]],ink,.56);
          g.stroke([[x+1,y-1],[x+1,y-h+1]],'#fff5d6a8',.48);
        });
      });
    }
  },
  s129(c,g,t){
    const horn='M6 55 L35 50 L34 43 L53 40 L56 51 L78 49 L91 37 L97 55 L92 65 L76 60 L68 71 L19 77Z';
    const u=hold(t,.04,.38,.6,.95);
    g.erase(horn,'#841912');
    g.clip(horn,()=>g.draw([16,12,59,32],{x:18,y:32}));
    g.clip(horn,()=>ridge(g,[2,67],[92,58],6,-9,ink,.69,76));
    g.draw(horn,{at:[30,53],r:-22*u,x:-4*u,y:-10*u});
  },
  s130(c,g,t){
    // A pair of wedding bells swings in counterpoint from the arch.
    const k=hold(t,.02,.29,.73,1);
    for(const h of [-1,1])g.pose({at:[50,16],r:h*(16+11*sin(tau*2*t))*k,s:k},()=>{
      g.stroke([[50,16],[50,25]],ink,1.4);
      const z=4*sin(4*PI*t);
      g.oval(50+z,48,3.6,3.6,ink);
      leaf(g,[[38,46],[43,41,39,27,50,25],[61,27,57,41,62,46]],gold);
      g.oval(50,46,12,2,gold,ink,1.1);
      g.stroke([[44,38],[47,30]],milk,1.2);
      ridge(g,[54,30],[57,40],-3,4,ink,.42,8);
    });
    g.draw([34,0,30,18]);
  },
  s131(c,g,t){
    const p='M20 48 Q23 17 63 11 Q97 10 70 41 Q41 67 20 50Z';
    const a=bounce(t,.05,.54);
    g.erase('M10 0 H92 V49 L12 65Z',[6,27]);
    leaf(g,[[5,60],[8,53,85,40,91,44],[92,51],[25,66]],ink);
    g.draw('M5 59 L88 46 L100 41 V100 H0Z');
    g.stroke([[22,57],[77,46]],ink,5.5);
    ridge(g,[14,59],[79,46],4,-1,milk,.4,17);
    g.draw(p,{at:[51,35],r:-360*ramp(t,.03,.75),y:-26*a,x:-10*sin(tau*t)*a,key:[6,27]});
  },
  s132(c,g,t){
    const a=hold(t,.04,.4,.53,1);
    // Each swatch rotates independently about the brass rivet.
    const leaf='M22 84 L79 24 Q82 20 86 23 L98 34 Q101 38 98 42 L45 96 Q42 99 38 97 L25 91 Q22 89 22 84Z';
    const at=[32,85];
    const colours=['#74665f','#9d8681','#f8ae8b','#ed7358',null];
    g.erase([0,0,100,100],[7,8]);
    g.oval(34,90,17,3,'#654930');
    for(let i=0;i<5;i++){
      g.pose({at,x:12*a,r:(i-4)*15*(1-a)-48*a},()=>{
        g.draw(leaf);
        if(i<4)g.clip(leaf,()=>{
          c.save();c.globalAlpha=.87;
          g.cut([[33,75],[78,30],[94,43],[49,89]],colours[i]);
          c.restore();
          for(let j=0;j<3;j++)g.stroke([[34+15*j,75-15*j],[48+15*j,88-15*j]],milk,1.1);
        });
      });
    }
  },
  s133(c,g,t){
    const p='M6 20 A43 18 0 1 0 92 20 A43 18 0 1 0 6 20Z',u=bounce(t,.02,.59);
    g.draw(p,{at:[49,20],y:21*u});
    g.draw(p,{at:[49,20],y:8*u,x:-7*u,r:4*u});
    g.draw(p,{at:[49,20],y:-12*u,x:7*u,r:-10*u});
  },
  s134(c,g,t){
    const p='M16 50 L21 44 L90 38 L96 44 V76 L91 85 L24 90 L16 84Z';
    g.erase([0,0,100,100],[7,7]);
    const k=hold(t,.02,.42,.66,.97);
    for(let i=2;i>=0;i--){
      g.draw(p,{at:[53,64],x:-4*i+2*k,y:-10*i+5*k,r:i*(-9-16*k)+15*k});
    }
  },
  // 16 · The lid pops up, the pass swings, and the seeds spill.
  s135(c,g,t){
    const a=bounce(t,.06,.6),s=sin(tau*t)*a;
    const p='M0 0 H100 V49 L42 79 L4 49Z';
    g.erase('M0 0 H100 V50 L42 79 L0 49Z',[5,11]);
    leaf(g,[[6,50],[57,28],[94,50],[42,78]],ink);
    g.draw(p,{at:[51,56],x:4*s,y:-29*a,r:13*s,key:[5,11]});
  },
  s136(c,g,t){
    const p='M39 31 H91 V100 H21 L21 88Z',a=sin(tau*1.5*t)*arch(t);
    g.erase(p,[12,73]);
    g.draw('M18 29 L41 29 L29 54 L18 54Z',{key:[12,73]});
    g.draw(p,{at:[64,38],r:22*a,key:[12,73]});
    g.draw('M44 11 L78 4 L76 39 L56 40 L65 19 L44 11Z',{key:[12,73]});
  },
  s137(c,g,t){
    const seeds=[[29,47],[39,52],[32,26],[42,31],[49,19],[58,20],[67,18],[74,24],[65,33],[61,40],[52,44],[44,45],[22,40],[24,30]];
    seeds.forEach(([x,y],i)=>{
      const b=bounce(t,.016*i,.46+.018*i);
      g.oval(x,y,4,4,'#ed3c22');
      g.oval(x+(x-46)*.39*b,y-(14+5*cos(i))*b,1.26,3.17,ink,null,0,x*.04+3*b);
    });
  },
  s138(c,g,t){
    // The rain cloud blows in.
    const a=sin(t*tau)*arch(t);
    g.erase([0,0,100,60],[3,10]);
    rain(c,g,t,0,16,100,81,51,18);
    g.draw('M0 0 H100 V22 L70 31 L6 32Z',{x:23*a,key:[3,10]});
    g.draw('M0 62 L8 58 L20 57 L27 56 Q29 32 51 35 Q69 37 72 56 L97 63 L97 97 H0Z',{key:[3,10]});
  },
  s139(c,g,t){
    // The two halves finally part along the crack.
    const u=hold(t,.04,.46,.58,.96);
    const right='M41 0 H100 V100 H53 L48 91 L55 79 L48 74 L49 66 L54 60 L50 51 L47 35 L39 31Z';
    g.erase(right,[16,12]);
    g.draw(right,{at:[63,92],r:17*u,x:8*u,key:[16,12]});
  },
  s140(c,g,t){
    const frame='M34 1 L94 14 L74 86 L13 71Z';
    g.erase([0,0,100,100],[7,8]);
    const a=hold(t,.02,.36,.67,.98);
    for(let j=2;j>=0;j--){
      const x=-3*j+8*(1-j)*a;
      g.draw(frame,{at:[52,45],x,y:3*j+5*a,r:-12*j+24*(1-j)*a});
    }
  },
  s141(c,g,t){
    // The lily rises with the rings of water.
    const u=arch(t),a=sin(tau*t)*u;
    const pad='M0 52 Q0 31 41 28 L42 27 L41 21 L50 23 L51 15 L58 18 L63 12 L69 18 L75 15 L77 22 L84 19 L81 30 L92 29 L85 41 Q112 56 94 69 L78 73 L65 62 Q75 87 38 80 Q2 76 0 52Z';
    // Moonlit ripples carry the whole pad; inner petals nod above it.
    g.erase([0,0,100,100],[6,6]);
    g.draw([0,82,100,18]);
    g.draw([0,0,100,13]);
    for(let i=0;i<3;i++){
      const k=(i/3+t)%1;
      g.oval(47,55,25+44*k,12+25*k,null,'#fff5d697',.65);
    }
    g.pose({at:[46,53],r:11*a,x:7*a,y:10*u,s:1-.18*u},()=>{
      g.draw(pad,{key:[6,6]});
      const flower='M37 34 Q38 31 45 33 Q41 27 43 21 Q47 21 51 25 Q50 19 52 16 Q57 17 59 22 Q60 16 64 14 Q68 15 69 21 Q73 16 75 16 Q77 20 76 25 Q81 21 83 22 Q83 26 80 31 Q88 28 90 31 Q87 37 81 40 Q87 42 85 48 L68 52 L56 53 Q46 52 50 44 Q42 43 37 34Z';
      g.draw(flower,{at:[62,44],r:-5*a,s:1+.28*u,key:[6,6]});
    });
  },
  s142(c,g,t){
    const hammock='M14 45 L34 57 Q57 69 85 46 L78 70 Q65 98 38 85 L23 73Z';
    const a=sin(tau*1.5*t)*arch(t);
    g.erase(hammock,[46,21]);
    g.pose({at:[49,46],r:7*a,y:-11*a},()=>{
      g.draw(hammock,{key:[46,21]});
    });
    for(let i=0;i<4;i++){
      g.stroke([[14,48],[25+i-3*a,66-13*a]],ink,1);
      g.stroke([[85,48],[74-i-3*a,62-9*a]],ink,1);
    }
  },
  s143(c,g,t){
    const truffle='M13 2 H86 V59 Q53 72 13 57Z';
    const a=bounce(t,.02,.6);
    g.erase(truffle,[18,12]);
    g.oval(49,53,36,12,ink);
    g.draw(truffle,{at:[49,53],x:8*sin(t*tau)*a,y:-21*a,r:23*a,key:[18,12]});
    g.draw('M8 51 Q49 77 93 51 L80 94 H20Z',{key:[18,12]});
  },
  // 17 · The letter comes out, the shoes stomp and the seat rocks.
  s144(c,g,t){
    const paper='M17 45 L24 31 L37 29 L39 24 L47 28 L52 18 L71 24 L73 35 L78 39 L62 64 L32 65Z';
    const a=hold(t,.03,.4,.61,.97);
    g.erase(paper,'#501a17');
    ridge(g,[19,43],[59,63],18,-25,ink,.52,28);
    g.draw(paper,{at:[50,42],r:12*a,x:-6*a,y:-21*a});
    g.draw('M9 39 L43 60 L54 59 L89 36 L91 93 H8Z');
  },
  s145(c,g,t){
    const a=bounce(t,.05,.55),b=part(t,.54,.95);
    g.erase([0,0,100,83],[8,11]);
    g.oval(55,80,29-9*a,3,ink);
    g.draw('M0 1 H100 V67 L84 75 L61 88 L35 87 L18 80 L18 68 L0 68Z',{at:[38,67],r:-12*a,x:-4*a,y:-8*a,s:1-.09*a,key:[8,11]});
    if(b>0&&b<1)for(let i=0;i<6;i++){
      const u=i%2?1:-1,x=56+u*(16+25*b),y=83-4*b*(1-b)*(12+3*i);
      g.oval(x,y,3*wave(b),2*wave(b),'#61281a',ink,.65);
    }
  },
  s146(c,g,t){
    const a=arch(t)*sin(tau*1.5*t);
    g.erase([0,0,100,100],[12,25]);
    g.oval(51,90,31,4,'#192733');
    g.draw('M9 0 H91 L83 43 L72 51 L84 90 L77 90 L71 75 L54 78 L56 100 H46 L47 79 L21 73 L16 94 H9Z',{at:a>0?[79,84]:[13,94],r:10*a,y:1*abs(a),key:[12,25]});
  },
  s147(c,g,t){
    // The suitcase tries to close on the protruding sweater.
    const lid='M0 60 L6 0 H87 L75 55 L16 63Z';
    const a=hold(t,.03,.3,.32,.56)+.79*hold(t,.56,.69,.73,.97);
    g.erase(lid,[5,3]);
    g.draw(lid,{at:[30,57],r:3*a,sy:1-.82*a,key:[5,3]});
    g.draw('M8 59 L13 49 L24 43 L40 44 L53 35 L83 39 L90 52 L95 57 L100 100 H0Z');
  },
  s148(c,g,t){
    const box='M20 10 L45 1 L82 9 L81 43 L60 53 L20 41Z',a=bounce(t,.04,.49);
    g.erase(box,[6,14]);
    leaf(g,[[4,42],[34,35],[51,45],[68,37],[97,48],[64,61],[4,48]],'#ead2ac');
    g.draw(box,{at:[51,52],x:14*a,y:-24*a,r:14*a,key:[6,14]});
  },
  s149(c,g,t){
    const jar='M20 45 Q22 31 37 30 H69 Q80 30 80 44 V84 Q78 91 65 91 H32 Q20 91 20 82Z';
    beads(g,t,jar,[[46,43,9,6,-20],[55,36,7,5,30],[66,40,7,6,-40],[32,49,9,5,-15],[51,49,9,5,-30],[73,49,8,6,-35],[23,58,5,5,-70],[41,59,8,6,35],[61,56,9,6,36],[76,63,6,6,-50],[31,67,9,6,-50],[54,66,9,6,-24],[39,72,9,6,32],[65,70,9,6,-17],[30,80,9,6,-32],[76,79,8,6,-60],[44,86,9,5,-6],[61,82,9,6,29]]);
  },
  s150(c,g,t){
    // Six buns rise out of the pan in time.
    const buns=[[29,30],[56,30],[80,30],[22,57],[50,57],[77,57]];
    buns.forEach(([x,y],i)=>{
      const q=`M${x-15} ${y+3} q2 -16 16 -15 q15 -1 13 15 l-4 15 h-25Z`;
      g.erase(q,ink);
    });
    buns.forEach(([x,y],i)=>{
      const q=`M${x-15} ${y+3} q2 -16 16 -15 q15 -1 13 15 l-4 15 h-25Z`;
      const a=bounce(t,.065*i,.42+.065*i);
      g.draw(q,{at:[x,y],y:-17*a,r:(i%2?-13:13)*a});
    });
  },
  s151(c,g,t){
    const p='M0 81 L36 30 L45 0 H100 V26 L81 26 L81 44 L25 94 L3 100Z';
    const a=arch(t)*sin(t*tau);
    g.erase([0,0,100,100],[15,16]);
    g.draw('M22 89 L54 63 L81 56 H100 V100 H18Z');
    g.draw(p,{at:[8,91],r:-14*a+2*arch(t),key:[15,16]});
  },
  s152(c,g,t){
    const p='M0 0 H100 V67 L87 74 L44 66 L14 73 L0 64Z',a=arch(t)*sin(tau*t);
    cutout(g,p,[11,21],[51,65],9*a,13*a,4*sin(t*tau*2)*arch(t),1-.08*arch(t));
    g.draw('M0 71 Q23 76 44 68 Q54 63 72 74 L100 69 V100 H0Z');
  },
  // 18 · A rotating sprinkler, sunset, and a bicycle ride.
  s153(c,g,t){
    const a=tau*t*2;
    g.erase([0,0,100,65],[10,9]);
    for(const side of [-1,1]){
      const dx=cos(a)*25*side,y=54+sin(a)*7*side;
      g.stroke([[51,56],[51+dx,y]],ink,5);
      g.stroke([[51,56],[51+dx,y]],milk,2.6);
      g.oval(51+dx,y,2.6,3,ink);
      for(let j=0;j<4;j++){
        const r=side*(cos(a-j*.26)*23+18),v=1-.11*j;
        for(let i=0;i<17;i++){
          const u=(i/17+t*3)%1;
          const x=51+dx+(r-dx)*u+12*u*side;
          const h=y-4*u*(1-u)*51*v+10*u;
          g.oval(x,h,.8,1.45,milk,ink,.29);
        }
      }
    }
    g.draw([42,53,18,14]);
  },
  s154(c,g,t){
    const u=hold(t,.05,.51,.58,.97);
    g.erase([62,31,32,16],[96,34]);
    g.clip([60,30,40,17],()=>g.draw([78,46,13.6],{y:15*u}));
    c.fillStyle=`rgba(15,15,44,${.52*u})`;c.fillRect(0,0,100,100);
    g.draw('M0 0 H45 L42 62 H100 V100 H0Z');
  },
  s155(c,g,t){
    bicycle(g,t,[16,12],'M0 10 H100 V95 H0Z',[37,63]);
  },
  s156(c,g,t){
    g.erase([3,0,97,20],[3,5]);
    g.oval(49,36,41,18,milk,ink,1);
    ridge(g,[14,36],[64,43],11,-11,'#6f5e4a',.33,27);
    for(let i=0;i<2;i++){
      const a=sin(4*t*PI+(i?PI/2:0))**2*arch(t);
      const x=85+i*8,y=8+i*9;
      arc(c,x,y,18*a,()=>{
        g.stroke([[23+i*4,42],[x,y]],ink,4.1);
        g.stroke([[23+i*4,42],[x,y]],milk,2.8);
        g.oval(23+i*4,42,2.1,2,milk,ink,.7);
      });
    }
  },
  s157(c,g,t){
    const a=bounce(t,.05,.49),v=sin(tau*t)*arch(t);
    const head='M32 0 H78 V23 L65 34 L42 32 L32 25Z';
        g.erase([80.5,78.5,12.7],[90,30]);
    g.oval(81,89,9-5*a,2,ink);
    g.draw([81,78.5,11.9],{key:[90,30],at:[81,79],r:145*a,x:4*v,y:-48*a});
    g.lift(head,[90,30],{at:[55,29],r:-18*v,key:[90,30]});
    g.draw('M40 32 L64 35 L64 39 L40 36Z',{key:[90,30]});
  },
  s158(c,g,t){
    const a=bounce(t,.06,.54);
    const p='M2 86 Q0 51 36 40 Q68 34 59 64 Q43 95 2 86Z';
    g.erase('M1 83 Q0 50 36 39 Q68 33 59 65 L47 92 H2Z',[5,8]);
    g.draw('M50 48 H68 V91 H50 L56 76 L61 54Z');
    g.oval(27,88,21,3,ink);
    g.draw(p,{at:[31,63],y:-36*a,x:14*a,r:154*a,key:[5,8]});
  },
  s159(c,g,t){
    const a=hold(t,.03,.41,.56,.94);
    cutout(g,'M39 48 L59 43 L57 0 H100 V100 H61 L50 62 L38 61 L46 56Z',[28,5],[45,54],26*a,13*a,18*a);
    for(const [x,y] of [[37,35],[49,31],[51,72],[44,81]]){
      g.lift([x,y,5],[28,5],{at:[x,y],r:120*a,x:-12*a,y:(y-54)*a,key:[28,5]});
    }
  },
  s160(c,g,t){
    const paddle='M14.2 87 Q24 65 35.5 57 L60.5 14 Q59 10 64 11 Q70 12 67 16 L64 16 L39 58 Q44 66 32 91 Q28 94 17 91 Q14 90 14.2 87Z';
    const a=sin(tau*t)*arch(t),v=arch(t);
    // Re-engrave the two benches, the gunwale and its cast shadow in the gap.
    g.clip('M12 89 Q19 66 34 55 L59 13 Q58 9 65 10 Q71 11 68 17 L65 17 L41 58 Q45 67 32 92 Q28 95 17 93 Q13 91 12 89Z',()=>{
      g.erase([0,0,100,100],[9,6]);
      g.erase([0,30,80,48],ink);
      g.erase([0,17,80,13],[9,6]);
      g.cut([[11,46],[29,49,51,50,79,45],[61,66],[4,76]],'#f6c523',ink,.65);
      ridge(g,[12,72],[52,62],5,-10,'#45300e',.52,20);
      g.cut([[2,76],[52,67],[40,94],[0,97]],ink);
    });
    g.stroke([[29,37],[67,27]],ink,1.4);
    g.stroke([[39,36],[67,30]],ink,4.5);
    g.stroke([[39,33],[70,26]],ink,2.9);
    g.stroke([[39,33],[70,26]],milk,1.5);
    g.stroke([[43,35],[64,30]],ink,2.5);
    ridge(g,[41,39],[57,34],0,-3,'#ab9067',.4,15);
    g.stroke([[38,38],[66,41]],ink,4.2);
    g.stroke([[38,38],[66,41]],milk,2.1);
    g.stroke([[26,47],[48,48],[62,46]],ink,4);
    g.stroke([[26,47],[48,48],[62,46]],milk,2.4);
    for(let j=0;j<10;j++){
      const y=78+j*1.7;
      g.stroke([[8+j%4,y],[28+j,y-1],[37+j,y-1.3]],j%3?'#104754':ink,.77);
    }
    g.draw(paddle,{at:[38,57],r:32*a,y:-6*v});
    if(t>.46&&t<.88){
      const k=part(t,.46,.88);
      g.oval(20,89,18*k,3.4*k,null,milk,.89*wave(k));
      g.oval(20,89,14*k,2.1*k,null,ink,.8*wave(k));
    }
  },
  s161(c,g,t){
    bicycle(g,t,[7,14],'M0 0 H100 V98 H0Z',[40,70]);
  }
};
function bicycle(g,t,key,p,[x,y]){
  // The bicycle passes from left to right, accelerating with each downstroke.
  const a=part(t,.06,.91),k=ease(a)-.02*sin(a*tau*3)*wave(a);
  g.erase([0,0,100,100],key);
  for(const dx of [109*k,109*(k-1)]){
    g.draw([0,0,100,100],{x:dx,y:-2*wave(a)*abs(sin(tau*t*3)),key});
    g.pose({x:dx,y:-2*wave(a)*abs(sin(tau*t*3)),at:[x,y],r:720*k},()=>{
      g.stroke([[x,y],[x+6,y+9]],ink,3);
      g.stroke([[x,y],[x+6,y+9]],milk,1.3);
      g.oval(x+6,y+9,3,1.1,ink);
    });
  }
}

// Ink in the reconstructed scenery settles into the original print at rest.
for(const [id,play] of Object.entries(module.exports))module.exports[id]=(c,g,t)=>{
  play(c,g,t);
  const edge=Math.min(t,1-t);
  if(edge<.09)g.draw(null,{alpha:1-ramp(edge,0,.09)});
};
