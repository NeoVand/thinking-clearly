// Sunk cost. Register the sea to the page and lower the vessel *behind* it.
// The two prints have independently drawn folds, shore breaks and spouts.
// Each set of coordinates is in the native units of that print.
// Re-encode both sizes with node scripts/motion/render.cjs --legacy 1 wide3.
const {createCanvas,loadImage,sharp,contour}=require('./stage.cjs');
const {ease,tau,part}=require('./ink.cjs');

const square={
  // Boundary of the nearest crest, from the left to the right gunwale.
  water:'M0 335 Q22 306 36 306 Q55 309 63 326 Q75 352 91 358 Q101 355 106 344 Q115 339 119 341 Q135 327 147 335 Q168 334 171 350 L162 352 Q180 357 177 377 Q190 400 216 402 Q227 382 251 378 Q271 359 306 377 Q330 377 343 407 L366 428 Q383 444 393 440 Q412 382 449 388 L505 358',
  basin:'M0 156 L38 158 44 14 273 14 362 241 396 255 402 280 472 257 482 267 427 371 391 444 77 377 44 287Z',
  // The visible stream starts beneath the lip and disappears amongst
  // the first rank of coins. Two lanes keep their own gravity and spin.
  stream:'M199 144 Q243 176 245 150 Q273 150 253 115 L340 116 389 203 378 244 Q361 254 352 249 Q338 243 326 247 Q331 226 301 226 Q281 226 275 234 L261 230 Q238 219 204 231Z',
  falls:[
    [[207,109],[230,184],[276,214],[301,272],25,1.01],
    [[213,107],[278,167],[328,215],[337,281],27,.53]
  ],
  pivot:[259,362], depth:138, roll:.125,
  spray:[[94,359,-1],[377,436,1],[313,389,1]]
};
const wide={
  water:'M0 404 L176 350 Q224 336 246 364 Q269 383 281 404 Q317 392 330 413 Q336 421 330 428 Q317 414 302 428 Q311 446 340 445 Q355 424 379 422 Q408 401 444 421 Q464 431 465 451 Q496 451 493 499 Q517 502 575 518 Q579 477 606 480 L639 481 Q644 454 683 449 Q731 437 757 471 Q803 476 808 514 Q828 516 858 550 Q900 531 929 549 Q958 478 1007 482 L1254 460',
  basin:'M165 178 L283 212 316 48 426 0 636 0 855 251 899 271 917 302 1064 240 1074 266 1008 380 924 566 262 474 241 344Z',
  stream:'M537 185 Q558 203 596 204 Q609 204 610 187 Q651 183 627 150 L780 152 821 229 853 265 842 284 Q840 245 773 263 L757 283 713 277 Q718 291 662 303 Q659 271 613 269 Q586 261 562 278Z',
  falls:[
    [[564,140],[599,233],[680,267],[707,351],36,.88],
    [[565,131],[657,207],[739,239],[784,336],39,.52]
  ],
  pivot:[608,445],depth:164,roll:.089,
  spray:[[315,419,-1],[882,552,1],[740,471,1]]
};

// Ink a spinning cylinder edge-on or face-on. The ridges are carried
// around the curved rim. The foreshortened face has its own dashed ring.
function coin(c,x,y,r,angle,spin){
  const face=.19+.57*Math.abs(Math.cos(spin));
  const rim=.28*Math.abs(Math.sin(spin))+.056;
  const ink='#1a1411';
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  c.lineWidth=.095;c.strokeStyle=ink;
  c.beginPath();
  c.ellipse(0,rim*.5,1,face,0,0,Math.PI);
  c.ellipse(0,-rim*.5,1,face,0,Math.PI,tau);
  c.closePath();c.fillStyle=ink;c.fill();c.stroke();
  c.lineWidth=.056;c.strokeStyle='#efaa12';c.beginPath();
  for(let i=0;i<18;i++){
    const u=(i+(spin%Math.PI)/Math.PI)*Math.PI/18;
    const X=Math.cos(u),Y=face*Math.sin(u);
    c.moveTo(X,Y-rim*.29);c.lineTo(X,Y+rim*.31);
  }
  c.stroke();
  c.translate(0,-rim*.5);
  c.beginPath();c.ellipse(0,0,1,face,0,0,tau);
  c.strokeStyle=ink;c.lineWidth=.085;
  c.fillStyle='#ffce20';c.fill();c.stroke();
  c.beginPath();c.ellipse(0,0,.79,face*.73,0,0,tau);
  c.strokeStyle='#785300';c.lineWidth=.036;c.setLineDash([.55,.16,.15,.08,.38,.10]);c.stroke();
  c.restore();
}

function pour(c,falls,t){
  for(const [lane,[begin,a,b,end,r,tilt]] of falls.entries()){
    // Pass the two engraved positions in the opening pose. At the seam,
    // each disk has advanced to the original position of its neighbour.
    const phase=ease(t)*(lane?6:5);
    for(let i=-1;i<2;i++){
      const v=i+phase%1;
      const along=d=>{
        if(v<0)return a[d]+(a[d]-begin[d])*v;
        if(v<1)return a[d]+(b[d]-a[d])*v;
        return b[d]+(end[d]-b[d])*(v-1);
      };
      const x=along(0),y=along(1)-r*.16*Math.sin(Math.PI*v);
      const spin=.78+(lane?1:-1)*Math.PI*v;
      coin(c,x,y,r,tilt+.2*Math.sin(v*Math.PI),spin);
    }
  }
}

// A handful of drops are thrown up and out when the hull slaps the
// surface. Each starts and lands at the waterline, leaving it in place.
function splash(c,[x,y,sign],t,scale){
  const pigment='#171210';
  for(let j=0;j<6;j++){
    const u=t*(1.52-.118*j)-.038*j;
    if(u<=0||u>=1)continue;
    const dx=sign*scale*(23+j*13),h=scale*(51+35*Math.sin(4*j));
    const angle=Math.atan2(h*(8*u-4),dx);
    const r=scale*Math.sin(u*Math.PI)*(4.4+.62*j);
    c.save();c.translate(x+dx*u,y-4*h*u*(1-u));c.rotate(angle);c.scale(r,r);
    c.beginPath();c.moveTo(-2,0);c.bezierCurveTo(1,-1.9,1.8,.6,-.1,.69);
    c.quadraticCurveTo(-1,.52,-2,0);c.fillStyle=pigment;c.fill();
    c.beginPath();c.ellipse(.1,-.1,.36,.21,-.1,0,tau);c.fillStyle='#f9ebcb';c.fill();
    c.restore();
  }
}

async function sinking(id){
  const widePrint=id==='wide3';
  const {water,basin,stream,falls,pivot:[cx,cy],depth,roll,spray}=widePrint?wide:square;
  const image=await loadImage(await sharp('edition/art/press-'+id+'.webp').png().toBuffer());
  const {width:w,height:h}=image;
  const sea=createCanvas(w,h),ship=createCanvas(w,h);
  const ground=sea.getContext('2d'),hull=ship.getContext('2d');
  const shore=contour(water+'V0H0Z'),pouring=contour(stream);
  ground.drawImage(image,0,0);hull.drawImage(image,0,0);
  const sheet=ground.getImageData(0,0,w,h),onboard=hull.getImageData(0,0,w,h);
  const canvas=createCanvas(w,h),c=canvas.getContext('2d');
  c.fill(contour(basin));
  const area=c.getImageData(0,0,w,h).data;
  c.clearRect(0,0,w,h);c.fill(pouring);
  const gap=c.getImageData(0,0,w,h).data;
  // Reconstruct the sky behind the sinking print from its unprinted
  // corner. Leave the rest of the plate, including all waves, untouched.
  const base=sheet.data,boat=onboard.data;
  const edge=Math.floor(w*.215),top=Math.floor(h*.32);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=4*(y*w+x);
    if(area[p+3]===0){boat[p+3]=0;continue}
    const sky=boat[p+2]-boat[p]>18&&boat[p+1]-boat[p]>8;
    const row=(y+43*Math.floor(x/edge))%top;
    const col=(x+59*Math.floor(y/top))%edge;
    const q=4*(row*w+w-1-col);
    for(let k=0;k<3;k++)base[p+k]=boat[q+k];
    if(sky||gap[p+3])boat[p+3]=0;
  }
  ground.putImageData(sheet,0,0);hull.putImageData(onboard,0,0);
  // Continue the shadow of the distant swells into the space behind the prow.
  const ink='#191412',cream='#fbe9c7';
  const foam=widePrint?[
    [ink,'M891 471 Q962 371 1017 383 Q1004 393 995 414 L947 548 H862Z'],
    [cream,'M938 433 Q989 376 1017 383 Q991 384 985 406 Q980 397 969 409 Q982 404 983 414 Q974 404 938 433'],
    [cream,'M979 408 Q967 411 959 419 Q965 415 979 408 M919 459 Q942 443 966 429 Q961 437 919 459']
  ]:[
    [ink,'M378 417 Q408 377 429 373 L422 410 382 440Z'],
    [cream,'M391 408 Q410 385 426 386 Q418 385 391 408']
  ];
  for(const [color,path] of foam){
    ground.fillStyle=color;
    ground.fill(contour(path));
  }
  const scale=widePrint?1.48:1;
  return (ctx,t)=>{
    const v=ease(part(t,.04,.625))-ease(part(t,.625,.975));
    const draft=depth*v*(1+.074*Math.sin(t*tau*3));
    const pitch=roll*v*(.55-.55*Math.sin(t*tau*1.65));
    c.save();
    c.drawImage(sea,0,0);
    c.translate(cx,cy+draft);c.rotate(pitch);c.translate(-cx,-cy);
    c.drawImage(ship,0,0);
    c.clip(pouring);pour(c,falls,t);c.restore();
    for(const [i,origin] of spray.entries())splash(c,origin,(t-.37-i*.076)*3,scale);
    // Preserve every source pixel below the crest, including the handoff
    // to and from the still. Match the stage’s centered cover crop.
    ctx.save();
    ctx.scale(100/h,100/h);
    ctx.translate((h*(widePrint?2:1)-w)/2,0);
    ctx.clip(shore);
    ctx.imageSmoothingQuality='high';
    ctx.globalAlpha=ease(part(t,0,.055))-ease(part(t,.945,1));
    ctx.drawImage(canvas,0,0);ctx.restore();
  };
}
module.exports=sinking;
