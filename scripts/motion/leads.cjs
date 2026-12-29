// Poses for the map, section banners and six opening stories.
// The square and landscape blocks were carved with different compositions.
const {ink,milk,gold,red,tau,ease,wave,part}=require('./ink.cjs');
const {sharp,loadImage,createCanvas}=require('./stage.cjs');
const {sin,cos,PI,abs}=Math;
const ramp=(t,a,b)=>ease(part(t,a,b));
const hold=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
const jump=(t,a,b)=>{const u=part(t,a,b);return 4*u*(1-u)};
const div=(s,n)=>s.replace(/[0-9.]+/g,v=>String(+v/n));
let wings,flock;
async function flights(){
 const raw=await sharp('art/edition/poses/flight.png').removeAlpha().raw().toBuffer();
 const out=[];
 for(let i=0;i<9;i++){
   const row=Math.floor(i/3),x=i%3*418,eye=[246,588,978][row],y=[0,410,878][row];
   const h=[395,461,376][row],w=418;
   const sprites=[];
   for(const rgb of [[211,38,12],[22,19,16]]){
     const paper=createCanvas(w,h),p=paper.getContext('2d'),pixels=p.createImageData(w,h);
     for(let k=0;k<w*h;k++){
       const idx=((y+Math.floor(k/w))*1254+x+k%w)*3;
       pixels.data.set(rgb,k*4);
       pixels.data[4*k+3]=(255-raw[idx+1])*1.25;
     }
     p.putImageData(pixels,0,0);
     sprites.push(await loadImage(paper.toBuffer('image/png')));
   }
   out.push({sprites,y:y-eye-43,h});
 }
 return out;
}
async function setup(g,id){
 if(id==='0'||id==='wide0')g.wings=await (wings??=flights());
 if(id==='2'||id==='wide1')g.flock=await (flock??=loadImage('art/edition/poses/flock.png'));
}
function lens(c,g,t,wide){
 const [x,y,r]=wide?[102,39.8,30.3]:[62.35,38.8,24.3];
 const m=hold(t,0,.10,.9,1);
 c.save();c.globalAlpha=m;
 g.clip([x,y,r],()=>{
   g.erase([x,y,r+.2],wide?[94,27]:[53,35]);
   // The black flock streams past in the opposite direction. The red bird
   // gains distance, then disappears briefly behind the rim.
   const bird=(j,bx,by,size,angle,hero=false)=>{
     const {sprites,y:off,h}=g.wings[(j%9+9)%9];
     c.save();c.translate(bx,by);c.rotate(angle);
     c.scale(size/344*(hero?1:-1),size/344);
     c.drawImage(sprites[hero?0:1],-213,off,418,h);
     c.restore();
   };
   const k=Math.round(t*45);
   for(let i=0;i<12;i++){
     const u=(i*.373+t*.93)%1;
     const row=[-.66,.64,-.18,.26][i%4];
     const X=x+r*(1.68-3.36*u),Y=y+r*(row+.10*sin(t*12+i)-.04*cos(k*.7+i));
     if(abs(X-x)<1.5*r)bird(k+i*3,X,Y,r*(.42+.055*(i%5)),.09*cos(9*t+i));
   }
   const u=ease(t),loft=sin(t*PI);
   bird(k+1,x+r*(.03+.85*sin(u*tau-PI)*loft),y+r*(.07-.43*sin(u*tau*1.5)*loft-.06*cos(k*.698)),r*(.97+.44*loft),-.25*cos(3*PI*u),true);
 });
 c.restore();
}
// Side and front views share a joint below the cheek. Draw from back to
// front, each breast concealing the neck joint behind its feathers.
const heads=[[87,21,15,146,35],[276,21,210,213,34],[429,51,382,195,30],
 [128,101,56,229,38],[317,106,282,247,33],[443,148,350,326,35],
 [113,277,57,424,37],[433,255,371,448,41]];
const wideHeads=[[161,21,44,161,49],[420,27,337,205,46],[666,46,578,206,43],[854,41,780,197,40],
 [231,98,105,252,48],[775,125,652,287,44],[365,180,251,329,45],[906,291,857,368,42],
 [195,274,65,466,54],[866,197,727,454,54]];
function audience(c,g,t,wide){
 const pink=wide?[189,25]:[77,2],list=wide?wideHeads:heads;
 const amount=hold(t,0,.10,.91,1);
 g.erase(null,pink);
 g.cut([[0,67],[g.span,65],[g.span,110],[0,110]],ink);
 const breast=div(wide?'M398 429 Q498 381 625 444 L654 500 H272 Q339 437 398 429Z':'M132 433Q217 386 325 448L277 500H134Q139 452 132 433Z',5);
 for(const [i,h] of list.entries()){
   const [ex,ey,bx,by,r]=h;
   const offset=(list.length-1-i)*.038;
   const v=hold(t,.03+offset,.17+offset,.57+offset*.78,.69+offset*.78);
   const a=sin(PI*v);
   const cx=ex+(bx-ex)*(.30+.51*v),cy=ey+r*(.32+.59*v+.69*a);
   c.save();c.scale(.2,.2);
   // The slope of each neck eases out at the shoulders.
   const base=by+12,edge=bx-r*1.53,high=cy+r*.36;
   g.cut([[edge,base],[bx-r*.69,by-r*1.1,cx-r*1.46,high+r*.48,cx-r*.79,cy-.14*r],
     [cx+r*.74,cy+.07*r],[cx+r*.64,high+r*.07,bx+.49*r,by-1.1*r,bx+r*1.29,base],
     [bx,base+42]],ink,milk,6);
   for(let j=0;j<8;j++){
     const xx=bx+r*(-.84+j*.22);
     const yy=base-(base-high)*(.22+.061*sin(i+j));
     g.cut([[xx,base-3],[xx+2,base-18],[xx+(cx-bx)*.32,yy-r*.7]],'#eed7ac');
   }
   // An engraved breast spans the whole width of the bird.
   c.save();c.translate(bx,base);
   c.scale(r/43,r/43);
   g.cut([[-149,152],[-87,-80,67,-49,128,88],[153,358],[-182,350]],ink,milk,9);
   for(let j=0;j<11;j++){
     const x=-76+j*16;
     g.cut([[x-68,87],[x-48,17,x,-25+.004*x*x],[x-23,9,x-50,57]],milk);
     g.cut([[x-19,39],[x+13,8,x+8,59],[x+26,113]],milk);
   }
   c.restore();
   c.translate(cx,cy);c.rotate(.25*a+.035*sin(PI*t*6+i));
   if(v>.58){
     c.scale(r/111,r/111);c.translate(-226,-701);
     const mask=g.contour('M118 706 C115 568 330 578 335 700 C340 765 288 808 280 858 Q225 934 162 857 C152 784 114 783 118 706Z');
     c.strokeStyle=milk;c.lineWidth=9;c.save();c.beginPath();c.rect(0,0,500,v>.58?744:149);c.clip();c.stroke(mask);c.restore();c.clip(mask);c.drawImage(g.flock,0,0);
   }else{
     c.scale(r/82,r/82);c.translate(-158,-85);
     const mask=g.contour('M73 68 Q131 -21 242 20 C282 48 444 82 440 108 Q440 119 415 122 C286 125 159 137 124 210 L21 213 Q25 142 73 68Z');
     c.strokeStyle=milk;c.lineWidth=9;c.save();c.beginPath();c.rect(0,0,500,v>.58?744:149);c.clip();c.stroke(mask);c.restore();c.clip(mask);c.drawImage(g.flock,0,0);
   }
   c.restore();
 }
 const centre=div(wide?'M394 429 Q477 286 442 208 C392 60 611 33 553 209 Q499 293 625 445 Q490 378 394 429Z':'M154 423 Q220 318 184 248 C140 129 317 100 278 251 Q241 329 322 444 Q224 397 154 423Z',5);
 const nod=jump(t,.02,.20)+jump(t,.46,.63);
 g.draw(centre,{at:[wide?99:46,83],r:-7*nod,y:6*nod});
 g.draw(breast);
 if(amount<1)g.draw(null,{alpha:1-amount});
}
function lead(c,g,id,t){
 const wide=id.startsWith('wide'),n=+id.replace('wide','');
 [lens,audience,ballast,ship,ascent][wide?n:[0,3,1,2,4][n]](c,g,t,wide);
}
// The hull, the passenger, and the empty bucket are cut as one. Loose
// coins move on independent parabolas, falling behind the folded prow.
// Two rows of waves hide the increasing draught.
function ship(c,g,t,wide){
 const n=wide?4:5;
 const sky=[wide?174:87,9];
 const hull=div(wide?'M112 129L181 146L207 105Q183 53 284 23Q310 -13 337 15L318 33Q404 5 408 77L400 118L356 126L337 121L295 96L270 116L293 163L297 180Q323 149 359 165L401 173L518 166L562 172L581 201L680 157L573 357L231 356Z':
 'M5 166L42 177L63 135Q52 82 93 58Q117 41 143 45Q160 10 192 36L176 67L160 70Q208 16 257 80L261 116L238 153L197 158L160 127L127 111L142 212L157 217Q192 200 205 228L310 219L381 247L397 282L467 258L379 446L95 401Z',n);
 const waves=div(wide?'M0 199 Q10 229 33 197 Q76 167 98 211 Q101 250 128 240Q176 226 214 279Q284 235 316 322Q414 234 463 285Q520 264 558 353Q590 310 624 309Q644 243 706 226Q733 184 800 224V405H0Z':
 'M0 324Q22 282 59 307L73 351Q87 365 112 333Q161 302 196 386Q226 360 273 362Q327 347 364 426Q407 374 465 341L500 355V500H0Z',n);
 const angle=hold(t,.03,.63,.70,.98);
 const lift=wave(t)*sin(tau*t*2.2);
 const x=(wide?5:3)*lift,y=(wide?28:31)*angle-4.5*lift;
 const pose={at:[wide?97:50,75],x,y,r:10*angle+6*lift};
 const [x0,y0]=wide?[93,27]:[45,26];
 g.erase([0,0,g.span,wide?83:89],sky);
 // Receding breakers behind the boat.
 const ocean=wide?'M0 59Q16 45 45 69Q97 92 154 76Q186 51 201 61V102H0Z':'M0 69Q15 60 28 77T81 80T101 77V102H0Z';
 g.erase(ocean,ink);
 g.draw(waves,{y:2*lift});
 g.pose(pose,()=>{
   // The original woodcut hides the keel behind foam. Continue its red
   // planes so a roll never reveals an empty gap at the waterline.
   g.cut(wide?[[29,33],[77,85],[169,41],[142,95],[56,94]]:[[2,35],[45,72],[91,54],[71,91],[24,90]],'#c4311c',ink,1.1);
   g.draw(hull,{key:sky,tolerance:52});
   for(let i=0;i<4;i++){
     const u=(t*2.65+i/4)%1;
     const target=wide?39+i%4*2:46+i%3*2;
     const dx=(wide?6:2)+(i%4)*5;
     const end=Math.min(1,u/.79);
     const Y=y0+(target-y0)*end**2-2.3*jump(u,.79,1);
     const X=x0+dx*u;
     const rad=(wide?5.3:4.7);
     g.coin(X,Y,rad,.13*i+u*.62);
   }
 });
 // Leave the foreground wave crests intact.
 g.draw(waves);
 const foam=angle*wave(t);
 if(foam>.01){
   g.draw(waves,{y:-13*foam,alpha:Math.min(1,3*foam)});
 }
 const start=hold(t,0,.095,.89,1);if(start<1)g.draw(null,{alpha:1-start});
}
// Rope length is fixed. The basket starts the swing, while the weight
// lags, kicks past vertical and tugs the envelope back on its second pass.
function ballast(c,g,t,wide){
 const back=wide?[125,49]:[56,56];
 const balloon=div(wide?'M551 212 L568 159 C496 -41 774 -61 788 64 C816 180 691 190 638 201 L588 236Z':
   'M178 216 L162 170 Q59 74 142 21 Q199 -25 269 17 Q346 74 232 173 L217 215Z',4);
 const anchor=div(wide?'M10 413L21 323L12 300L21 254L122 214L82 282L110 313L188 270L120 248L161 210L228 237L266 231L264 293L228 315L256 339L303 296L288 420Z':
   'M200 400L131 367L140 316L183 362L186 324L166 322L166 299L185 298L179 267H215L219 299L230 301L231 320L210 331L213 355L253 315L269 364Z',4);
 const A=wide?[57,67.5]:[49.5,72.4],B=wide?[140,53]:[49.6,51.9];
 const swing=sin(t*tau*1.6)*wave(t);
 const gust=hold(t,0,.28,.65,1);
 let X,Y,rail;
 if(wide){
   // Here the hook is wedged in the cliff and the canopy flies downwind.
   X=B[0]-17*gust;Y=B[1]+9*gust+11*swing;
   rail='M61 65L140 51.5L141 54.5L61 69Z';
 }else{
   X=B[0]+13*swing;Y=B[1]+3.5*gust;
   rail=[48,49,3,22];
 }
 g.erase(rail,back);g.erase(balloon,back);
 if(!wide)g.erase(anchor,back);
 const theta=sin(2.05*t*tau-.95)*wave(t);
 const ax=wide?A[0]:X+14*theta,ay=wide?A[1]:Y+Math.sqrt(20.5**2-(14*theta)**2)-6*gust;
 const sag=(wide?16:4)*gust;
 const rope=(v)=>[ax+(X-ax)*v+(wide?0:1)*sag*4*v*(1-v),ay+(Y-ay)*v+(wide?1:.38)*sag*4*v*(1-v)];
 const pts=Array.from({length:37},(_,i)=>rope(i/36));
 g.stroke(pts,ink,wide?1.25:.89);
 for(let j=1;j<36;j+=2)g.stroke([pts[j],pts[j+1]],'#725534',.28);
 if(!wide)g.draw(anchor,{x:ax-A[0],y:ay-A[1],r:-38*theta,at:A,key:back});
 g.draw(balloon,{x:X-B[0],y:Y-B[1],r:wide?-19*swing:15*swing-8*gust,at:B,key:back});
}
// A racing car winds through every hairpin while its driver's imagined
// shortcut, the ladder, reaches only the lower ridge.
function ascent(c,g,t,wide){
 const points=wide?[[276,300],[215,289],[194,283],[192,278],[210,270],[243,264],[290,256],[380,247],[410,243],[425,238],[430,232],[419,226],[401,222],[356,217],[272,211],[246,206],[236,201],[242,195],[276,188],[326,182],[403,174],[435,168],[445,163],[445,158],[431,153],[400,148],[314,137],[291,133],[279,129],[277,125],[291,120],[319,116],[383,110],[407,106],[410,101],[396,97],[357,92],[308,86],[297,81],[296,78],[312,74],[334,71],[368,67],[382,64],[381,61],[373,58],[336,55],[322,51],[323,48],[353,40]].map(([x,y])=>[x/3,y/3]):
 [[27,100],[24,96],[29,94],[70,90],[72,88],[65,87],[35,83],[30,81],[29,78],[34,76],[68,72],[74,69],[72,67],[64,65],[41,61],[36,58],[40,55],[68,51],[74,48],[72,45],[63,44],[45,41],[42,38],[48,36],[67,33],[67,31],[47,27],[46,25],[49,24],[62,22],[62,21],[58,20],[51,19],[50,17],[57,14]];
 const ds=[0];for(let j=1;j<points.length;j++)ds.push(ds[j-1]+Math.hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1]));
 const dist=ds.at(-1)*part(t,.02,.94);
 const j=Math.max(1,ds.findIndex(v=>v>=dist)),[ax,ay]=points[j-1],[bx,by]=points[j];
 const v=part(dist,ds[j-1],ds[j]),x=ax+(bx-ax)*v,y=ay+(by-ay)*v;
 const size=(wide?1.8:1.34)*(.36+.74*y/100);
 c.save();c.globalAlpha=hold(t,0,.055,.91,.99);c.translate(x,y-.28);c.scale(Math.sign(bx-ax||1)*size,size);
 const rot=Math.atan2(by-ay,abs(bx-ax));
 g.oval(0,.3,6.4,1.3,'#36231388');c.rotate(rot*.63);
 g.cut([[-6,-1],[-6,-3.5],[-4,-4],[-2,-6.8],[1.4,-6.8],[3,-4],[6,-3.5],[6,-1]],red,ink,.58);
 g.cut([[-3.3,-4],[-1.8,-6.1],[.93,-6.1],[2.23,-4]],milk,ink,.37);
 g.stroke([[-1,-6],[-1.1,-4]],ink,.34);
 g.stroke([[-5.65,-2.4],[5.8,-2.4]],'#fd8052',.35);
 g.oval(5.25,-2.6,.59,.68,gold);
 for(const dx of [-3.72,3.66]){
   g.oval(dx,-1.16,1.36,1.36,ink);
   g.oval(dx,-1.16,.67,.67,milk);
   g.oval(dx+.47*sin(t*143),-1.16+.47*cos(t*143),.25,.23,ink);
 }
 c.restore();
 const flag=wide?[117.7,10,19,89]:[57.3,6.16,11.5,96];
 const [fx,fy]=flag;
 const cloth=wide?[117.9,2.7,20,9.4]:[57.65,5.9,12,5.65];
 g.lift(cloth,wide?[135,2]:[71,8],{at:[fx,fy],r:12*sin(7*tau*t)*wave(t),sx:1-.42*abs(sin(t*6*PI)),key:wide?[135,2]:[71,8]});

}
const spots={
 6(c,g,t){
   // The right casement swings on its hinges as a draught catches the curtain.
   const sash='M78 8L97 1V84L78 80Z',sky=[3,7];
   const wind=hold(t,0,.3,.47,1), gust=sin(2*tau*t)*wave(t);
   g.erase([78,0,22,84],sky);
   g.cut([[78,9],[81,8],[81,79],[78,79]],ink);
   g.draw(sash,{at:[79,45],sx:1-.81*wind});
   const cloth=div('M4 279Q0 235 56 191L119 137Q146 118 167 54L266 47Q271 125 215 177Q179 207 188 309Q165 296 133 309Q102 304 89 268Q61 246 58 272Q25 239 4 279Z',4);
   g.erase(cloth,ink);
   g.cut([[0,53],[8,49],[8,77],[0,74]],'#efc324');
   g.stroke([[3,38],[3,66]],ink,2.7);
   g.draw([9,16,20,17],{y:29});
   g.draw([9,16,20,13],{y:18});
   g.draw([9,16,20,11],{y:42});
   g.draw(cloth,{at:[54,14],r:-15*gust-7*wind,y:-1*wind});
   g.draw(null,{alpha:1-hold(t,0,.12,.88,1)});
 },
 7(c,g,t){
   // The first speaker's words go in. Exactly the same words come out.
   const b='M40 39Q37 21 53 21H81C101 21 98 53 79 53H60L42 64L49 52Q39 50 40 39Z';
   const a='M8 19Q8 3 24 3H51Q68 3 68 22L40 37H32L19 53L24 37Q9 37 8 19Z';
   g.erase([0,0,100,70],[94,7]);g.draw('M1 36L43 36L60 71L10 80Z');
   g.cut([[6,39],[49,37],[60,71],[13,76]],ink);
   for(let j=0;j<2;j++){
     const z=hold(t,.03+.24*j,.22+.23*j,.65+.09*j,.87+.11*j);
     const cx=j?68:37,cy=j?37:21;
     g.pose({at:[cx,cy+21],s:1+.13*jump(t,.02+.24*j,.3+.23*j),y:-2*z},()=>{
       if(j===0)g.cut([[18,6],[60,6],[66,33],[32,35],[20,51],[25,35]],milk);
       g.draw(j?b:a);
       for(let k=0;k<3;k++){
         const q=hold(t,.03+.23*j+.036*k,.14+.23*j+.036*k,.61+.16*j,.85+.12*j);
         g.oval(cx-10+k*10,cy-2.2*sin(3*t*tau-k)*z,3*q,3*q,k===1?red:ink);
       }
     });
   }
   g.draw(null,{alpha:1-hold(t,0,.13,.86,1)});
 },
 8(c,g,t){
   const head=div('M221 70L231 9L252 8L263 54L288 51L274 0H327L336 49L318 93L325 114L271 131L255 104L225 84Z',4);
   const a=jump(t,.01,.54)+.68*jump(t,.54,.99),sky=[6,17];
   // The saddle and carrier conceal the lower end of the spanner.
   g.erase('M55 0H86L88 43H73L67 30L56 25Z',sky);
   g.pose({at:[78,46],r:-27*a},()=>{
     g.cut([[69,26],[79,20],[88,45],[77,49]],milk,ink,1);
     for(let i=0;i<5;i++)g.stroke([[71+1.65*i,26],[78+1.42*i,44]],ink,.44);
     g.draw(head,{key:sky,tolerance:35});
   });
   g.draw('M47 35L55 31L69 30L73 42L70 45L89 45L97 76V94H31Z');
   g.draw(null,{alpha:1-hold(t,0,.13,.87,1)});
 },
 9(c,g,t){
   // Needles slide in alternating stitches along their own axes.
   const bg=[3,8], a=wave(t)*sin(2.5*tau*t);
   const left='M0 0H18L31 26L28 30L0 12Z',right='M83 0H99L95 17L70 34L65 28Z';
   g.erase(left,bg);g.erase(right,bg);
   const yarn='M9 45Q12 20 26 19L28 16L46 10Q68 6 80 28Q97 57 71 77L41 80Q12 80 9 45Z';
   g.draw(yarn,{at:[50,66],y:-abs(a)*2});
   for(const [x,sign] of [[11,1],[89,-1]]){
     const y=9,dy=5+5*sign*a;
     const px=x+sign*dy,py=y+dy;
     const dx=sign*(15+.33*dy);
     g.stroke([[px,py],[px+dx,py+16]],ink,4.8);
     g.stroke([[px,py],[px+dx,py+16]],milk,2.4);
     g.oval(px,py,4.4,4.4,milk,ink,1.3);
     g.oval(px+1,py+1,2.7,2.9,ink);
   }
   g.draw(null,{alpha:1-hold(t,.01,.15,.85,.99)});
 },
 10(c,g,t){
   const back=[3,11],sign='M9 32L47 8Q57 -2 75 2Q96 2 87 19L79 31Z';
   const up=hold(t,.03,.39,.6,.98);
   g.erase([0,0,100,31.9],back);
   g.draw(sign,{at:[48,31],y:-2*up,r:12*wave(t)*sin(2*tau*t),key:back});
   const cover='M2 35L12 32H91L98 46V55L0 54Z';
   for(let i=0;i<3;i++){
     const z=hold(t,.06+i*.1,.29+i*.1,.48+i*.1,.77+i*.1);
     const x=42+10*i;
     g.clip([33,48,36,23],()=>g.draw([x-5,65,10,7],{y:-16*z}));
   }
   g.draw(cover);
 },
 11(c,g,t){
   // All the ballots cluster on the left. They peel off in reverse order.
   const shapes=[[20,30,6.4],[26,39,6],[9.5,34,6],[23,66,7]];
   const from=[[83,36],[49,55],[84,68],[51,37]];
   const stars=shapes.map(([x,y,r])=>Array.from({length:10},(_,j)=>{
     const a=-PI*.5+PI*j/5;
     return [x+r*(j%2?.42:1)*cos(a),y+r*(j%2?.42:1)*sin(a)];
   }));
   // Cover the old votes with fresh paper before the new ones arrive.
   const veil=hold(t,.0,.1,.58,.7);
   c.save();c.globalAlpha=veil;
   g.erase([6,23,23.5,19.2],milk);
   g.oval(22,65.5,7.2,6.5,ink);c.restore();
   stars.forEach((shape,i)=>{
     const [x,y]=shapes[i],v=hold(t,0,.13,.22+.12*i,.40+.12*i);
     if(!v)return;
     g.pose({at:[x,y],x:v*(from[i][0]-x),y:v*(from[i][1]-y)-9*sin(PI*v),r:118*v},()=>g.cut(shape,red,milk,.65));
   });
   g.draw(null,{alpha:1-hold(t,0,.08,.6,.82)});
 },
 12(c,g,t){
   const tag=div('M237 358L286 218L320 194L359 204L384 239L342 389Z',4);
   const swing=wave(t)*sin(1.7*tau*t);
   g.erase('M58 90L70 54L80 48L92 50L97 59L97 100H85Z',[9,11]);
   g.cut([[61,85],[71,53],[79,48],[94,49],[94,79]],ink);
   for(let i=0;i<10;i++)g.stroke([[66+i*2,86-i*.57],[72+i*2,85-i*.57]],ink,.58);
   g.draw(tag,{at:[84,55],r:24*swing});
   g.draw('M82 32L92 32L87 55L83 56Z');
   const iris=hold(t,.04,.27,.39,.64)+hold(t,.66,.77,.82,.95);
   g.clip([43,62,14.5],()=>{
     c.save();c.translate(43,62);c.rotate(iris*.7);
     for(let i=0;i<7;i++){
       c.rotate(tau/7);
       const y=16-15.2*iris;
       g.cut([[-9,y],[15,y],[9,23],[-15,21]],i%2?'#282524':'#1c1918',milk,.32);
     }
     c.restore();
   });
   g.draw(null,{alpha:1-hold(t,0,.12,.83,1)});
 },
 13(c,g,t){
   const back=[87,8],base='M26 37Q29 29 37 30L45 0H62L67 29Q75 30 74 46V52H26Z';

   const cherry='M42 0H67V15H42Z';
   g.erase(base,back);
   g.erase([33,0,34,37],back);
   g.oval(50,53,30,6,milk,ink,.9);
   const tiers=['M25 34Q28 27 46 27H59Q78 28 73 51H25Z','M33 15L37 11H62L67 16V32H33Z',cherry];
   tiers.forEach((s,j)=>{
     const u=hold(t,.04+.052*(2-j),.29+.052*(2-j),.44+.12*j,.68+.12*j);
     const wobble=jump(t,.68+.12*j,.75+.12*j);
     g.draw(s,{at:[50,52-17*j],x:(j%2?1:-1)*4*u,y:-(j+1)*12*u-3*wobble,r:(j%2?1:-1)*9*u,key:back});
   });
   g.draw(null,{alpha:1-hold(t,0,.18,.78,.99)});
 },
 14(c,g,t){
   const roller='M25 34L23 26L25 19L38 10L69 24L90 -1L100 0V9L75 32L70 31L81 42L73 59L48 50Z';
   const paper=[50,8],run=hold(t,0,.38,.49,1);
   const dy=51*run,dx=-28*run;
   g.erase([0,0,100,100],paper);
   g.clip([[0,dy+30],[72+dx,dy+52],[99,118],[0,119]],()=>{
     g.draw('M0 39L28 33L74 57V100H0Z',{key:paper});
     for(let i=0;i<4;i++){
       const h=wave(part(t,.57+i*.045,1))*i*6;
       g.oval(39+i*9,76-i*6+h,1.4,2.6,red);
     }
   });
   g.draw(roller,{x:dx,y:dy,key:paper});
   g.draw(null,{alpha:1-hold(t,0,.15,.84,1)});
 },
 15(c,g,t){
   // The microphone rocks in its trunnion. A steel yoke stays in front.
   const body=div('M112 191L136 70Q157 4 242 33Q300 54 290 115L263 223Q237 255 183 247Q103 236 112 191Z',4);
   const bend=sin(1.55*tau*t)*wave(t);
   g.erase(body,[31,20]);
   g.draw('M4 38Q18 27 28 43L31 61L27 72L5 70Z');
   g.draw(body,{at:[48,53],r:25*bend});
   g.draw('M33 57L36 58V68H58L60 55L66 51L64 78H33Z');
   g.draw(null,{alpha:1-hold(t,0,.1,.83,1)});
 },
 16(c,g,t){
   const hop=jump(t,.04,.46)+.22*jump(t,.46,.62)+.09*jump(t,.62,.73);
   const slide=hold(t,.04,.43,.64,.98);
   g.erase([0,0,100,100],[7,9]);
   const ys=[47.5,50,54.3,59.3,66,73.5,84,100];
   for(let i=0;i<7;i++)for(let j=-10;j<10;j++){
     const a=ys[i],b=ys[i+1],xx=(k,y)=>50+(k+.3)*(.303*y-7.91);
     g.cut([[xx(j,a),a],[xx(j+1,a),a],[xx(j+1,b),b],[xx(j,b),b]],(i+j)%2?ink:milk,null);
   }
   g.oval(55+20*slide,96-19*slide,23-10*slide,3.4,'#17100bb0');
   g.draw('M34 22C34 -2 66 -2 65 22Q65 28 58 33Q59 42 64.5 54Q71 76 74 87Q77 97 51 96Q23 96 25 86L33 59Q41 40 40 32Z',{at:[50,97],s:1-.34*slide,x:19*slide,y:-19*slide-14*hop,r:9*hop,key:[3,18]});
   g.draw(null,{alpha:1-hold(t,0,.12,.84,1)});
 },
 17(c,g,t){
   // Red and blue exchange places twice behind the rim of the bowl.

   const a=part(t,0,1)*4;
   const k=Math.min(3,Math.floor(a)),u=ease(a-k);
   const path=[[58,56],[33,51],[57,42],[74,58],[58,56]];
   const x=path[k][0]+u*(path[k+1][0]-path[k][0]),y=path[k][1]+u*(path[k+1][1]-path[k][1])-8*jump(u,0,1);
   g.clip('M8 30Q50 7 91 30L97 63L80 83H21L4 66Z',()=>{
     g.draw([32,63,10.7],{x:26,y:-7});
     g.draw([58.3,55.4,8.72],{x:x-58.3,y:y-55.4,r:720*t,at:[58.3,55.4]});
   });
   g.draw('M20 77Q23 58 37 68L42 71L56 66L68 71L79 80L69 87L29 91Z');
 }
};
module.exports={spots,setup,lead};
