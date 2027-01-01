// The central eye is a live engraving set into the solar and sidereal dials.
;(() => {
  const ink = '#160d09';
  const fixed = n => n.toFixed(2);
  const around = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');

  // The original engraving contains a complete eye. Cover its entire almond
  // (including both fringes) with an opaque ground. Only the dial beyond this
  // contour is stationary. Work in the common 1050 × 700 coordinates.
  const middle=524, corner=353, radius=264;
  const shape=t=>(1-t*t)*(1-.24*t*t);
  const high=t=>corner-155*(1-t*t)*(1-.105*t*t);
  const low=t=>corner+145*shape(t);
  const point=(x,y)=>fixed(x)+','+fixed(y);
  const contour=(fn,radius,back=false,count=48)=>around(count+1,i=>{
    const t=(i*2/count-1)*(back?-1:1);
    return ' '+point(middle+radius*t,fn(t));
  });
  const shell=(inset=0)=>'M'+contour(t=>high(t)+inset*shape(t),311-inset)
    +contour(t=>low(t)-inset*shape(t),311-inset,true)+'Z';
  const ground=shell();

  // Broken lines follow the curvature of the socket. The long curved cuts
  // darken towards the corners while leaving the crown of the lid in light.
  const burin=around(2,side=>around(23,i=>{
    const edge=side?low:high;
    const s=side?-1:1, gap=11+i*5.6, span=298-i*2.3;
    return 'M'+contour(t=>edge(t)+s*gap*shape(t)+.72*Math.sin(23*t+6.8*i),span,false,36);
  }));
  const grain=around(1300,i=>{
    const t=.935*Math.sin(1.137*i),x=middle+288*t;
    const space=shape(t),y=corner+(139*Math.sin(i*9.72)-5)*space;
    return 'M'+point(x,y)+'l'+point(1.1+1.5*Math.cos(i*4),.9*t);
  });
  // Set the little fans once. No random noise between frames. A shorter
  // companion at some roots breaks the rhythmic spacing of a comb.
  function filaments(count,lower){
    const hairs=[];
    for(let i=0;i<count;i++){
      const t=(2*i+1-count)/count+.0065*Math.sin(i*21);
      const fan=t+.088*Math.sin(i*17.1);
      const length=(lower?25:35)*(1+.18*Math.cos(2.76*i)+.13*Math.sin(5.12*i))
          *Math.pow(1-t*t,.55);
      const width=(lower?2.8:4.75)*(1-.6*t*t);
      hairs.push({t,fan,length,width});
      if(Math.cos(i*9.7)>(lower ? .07 : -.5)){
        hairs.push({t:t+.013,fan:fan+.16,length:length*.74,width:width*.54});
      }
    }
    return hairs;
  }
  const fringe=filaments(54,false),fine=filaments(39,true);
  // A lash turns through the depth of the picture as the lid rolls shut.
  // Root position *and tangent* come from the same contour as the clipping
  // path, so the toe of every taper stays planted, even at the canthi.
  function lashes(hairs,edge,roll,lower=false){
    return hairs.map(({t,fan,length,width})=>{
      const x=middle+radius*t, y=edge(t);
      const slope=(edge(t+.004)-edge(t-.004))/(radius*.008);
      const turn=roll-.56*t*t*roll*(1-roll);
      // As the eye widens, long lashes roll back towards the brow. Check
      // clearance at the projected tip, especially near the outer corners.
      const vertical=lower?1-.54*turn:-1+2.12*turn;
      const lateral=fan*(lower?1.27:1.44)+.085;
      const u=(x+length*lateral-middle)/311;
      const space=vertical<0?y-high(u):low(u)-y;
      const reserve=14+3*Math.sin(t*114);
      const reach=Math.min(length,Math.max(0,space-reserve)/Math.max(.01,Math.abs(vertical)));
      const dx=reach*lateral,dy=reach*vertical;
      const curl=reach*(lower ? -.08 : .16+.1*Math.abs(fan));
      const bendX=x+.29*dx-length*.11, bendY=y+.52*dy+curl;
      return 'M'+point(x-width,y-width*slope)
        +'Q'+point(bendX-width*.55,bendY)+' '+point(x+dx,y+dy)
        +'Q'+point(bendX+width*.72,bendY)+' '+point(x+width,y+width*slope)+'Z';
    }).join('');
  }
  // Draw each cut from one moving rim to the other. Each corner has a
  // different opening on a sideways glance, so sample both independently.
  function cornerHatching(top,base){
    return around(2,side=>around(20,i=>{
      const sign=side?1:-1, inset=14+6.45*i;
      const t=sign*(1-inset/radius), x=middle+radius*t;
      const start=top(t),end=base(t),mid=(start+end)/2;
      const bow=sign*.43*(end-start);
      const weight=sign*(.18+5.45*(1-i/20)**1.55);
      return 'M'+point(x,start)+'Q'+point(x+bow+weight,mid)+' '+point(x,end)
        +'Q'+point(x+bow-weight,mid)+' '+point(x,start)+'Z';
    }));
  }
  function lids(closed,pitch=0,yaw=0) {
    const open=1-closed,up=Math.min(0,pitch),down=Math.max(0,pitch);
    // The globe lifts the upper lid on an upward glance. On a downward
    // glance the top descends further than the lower lid, narrowing the eye.
    const height=-84+.46*up+.69*down;
    const bottom=79+.26*up+.36*down;
    const seam=38+.13*pitch;
    const top=t=>corner+shape(t)*(height*open+seam*closed-.17*yaw*t*open+7*t*closed*open);
    const base=t=>corner+shape(t)*(bottom*open+seam*closed+.128*yaw*t*open-6*t*closed*open);
    const upper='M'+contour(top,radius);
    const opening=upper+contour(base,radius,true)+'Z';
    const fold=around(2,i=>'M'+contour(t=>top(t)-shape(t)*(32+closed*54+down*.2+i*5),radius,false,32));
    const lowerFold='M'+contour(t=>base(t)+shape(t)*(26+closed*9),radius,false,32);
    const shade=upper+contour(t=>top(t)+shape(t)*19,radius,true,32)+'Z';
    const tearLine='M'+contour(t=>base(t)-shape(t)*6,radius,false,32);
    return {opening,upper,fold,lowerFold,shade,tearLine,hatching:cornerHatching(top,base),
      lash:lashes(fringe,top,closed),lowerLash:lashes(fine,base,closed,true)};
  }

  const rest=lids(0);
  // Cut two interleaved rings rather than repeating one flat spoke.
  const cuts=(count,r,depth,width)=>around(count,i=>{
    const a=(i+.17*Math.cos(i*8.7))*2*Math.PI/count;
    const x=Math.cos(a), y=Math.sin(a);
    const tip=r+depth*(.72+.26*Math.sin(4.3*i)+.18*Math.cos(8*i));
    return 'M'+fixed(tip*x)+' '+fixed(tip*y)+'L'+fixed(r*x-width*y)+' '+fixed(r*y+width*x)
      +' '+fixed(r*x+width*y)+' '+fixed(r*y-width*x)+'Z';
  });
  const grooves=cuts(125,90,-36,2.3), threads=cuts(83,44,31,1.8);

  window.frontispiece = () => `<div class="sun-eye" aria-hidden="true">
    <img ${sceneSource('atelier/solar-eye')} class="dial-plate" fetchpriority="high" width="1050" height="700" alt="">
    <svg class="lens" viewBox="0 0 1050 700" fill="${ink}">
      <defs>
        <clipPath id="map-aperture"><path d="${rest.opening}"/></clipPath>
        <radialGradient id="ivory">
          <stop stop-color="#fffcf2"/><stop offset=".69" stop-color="#ffefd5"/><stop offset="1" stop-color="#ddbe89"/>
        </radialGradient>
        <radialGradient id="cinnabar" cy=".58">
          <stop offset=".39" stop-color="#a3200c"/><stop offset=".58" stop-color="#fb441b"/>
          <stop offset=".78" stop-color="#ed3210"/><stop offset="1" stop-color="#8f1908"/>
        </radialGradient>
        <radialGradient id="lid-stock" cx=".49" cy=".42" r=".55">
          <stop stop-color="#fff3d7"/><stop offset=".62" stop-color="#ffe8b8"/>
          <stop offset=".87" stop-color="#deb87c"/><stop offset="1" stop-color="#976334"/>
        </radialGradient>
        <radialGradient id="lid-edge">
          <stop offset=".5" stop-color="#502807" stop-opacity="0"/>
          <stop offset=".91" stop-color="#49250a" stop-opacity=".6"/>
          <stop offset="1" stop-color="#1d1108"/>
        </radialGradient>
        <clipPath id="eye-socket"><path d="${ground}"/></clipPath>
      </defs>
      <path d="${ground}" fill="url(#lid-stock)" stroke="#fce6b1" stroke-width="9"/>
      <g clip-path="url(#eye-socket)">
        <path d="${burin}" fill="none" stroke="url(#lid-edge)" stroke-width="2"/>
        <path d="${burin}" fill="none" stroke="#5e3214" stroke-width="1.4" stroke-dasharray="4 3 1 4" opacity=".36"/>
        <path d="${grain}" fill="none" stroke="#723e16" stroke-width="1.5" opacity=".55"/>
        <path d="${shell(5)}" stroke="#ffeaba" stroke-width="7" fill="none"/>
        <path d="${shell(9)}" stroke="${ink}" stroke-width="2.2" fill="none"/>
        <path d="${shell(14)}" stroke="#653712" stroke-width="1.6" stroke-dasharray="10 3 1.5 2" fill="none"/>
        <path class="fold" fill="none" stroke="#5b3010" stroke-width="2" d="${rest.fold}" opacity=".66"/>
        <path class="lowerFold" fill="none" stroke="#663918" stroke-width="1.8" d="${rest.lowerFold}" opacity=".7"/>
      </g>
      <path d="${ground}" stroke="${ink}" stroke-width="5" fill="none" stroke-linejoin="round"/>
      <g clip-path="url(#map-aperture)">
        <rect class="sclera" x="260" y="240" width="528" height="220" fill="url(#ivory)"/>
        <path class="hatching" d="${rest.hatching}" stroke="${ink}" stroke-width=".44" stroke-linejoin="round"/>
        <g transform="translate(524 350)">
          <g class="pupil" style="transition:none" transform="translate(0 0)">
            <circle class="iris" r="89" fill="#df3715" stroke="${ink}" stroke-width="6"/>
            <ellipse rx="86" ry="86" fill="url(#cinnabar)" opacity=".64"/>
            <path d="${grooves}"/>
            <path fill="#ffae47" opacity=".7" d="${threads}"/>
            <path fill="none" stroke="#5d1004" opacity=".53" stroke-width="2.1" stroke-dasharray="2 6 4 2 1 4"
              d="M-57 0a57 57 0 1 0 114 0a57 57 0 1 0-114 0"/>
            <circle class="core" r="45" fill="#0e0805"/>
            <g class="glint" transform="translate(31 -30)" fill="#fff">
              <circle r="13.5"/><circle cx="5" cy="22" r="3.6"/>
            </g>
          </g>
        </g>
        <path class="shade" d="${rest.shade}" fill="#451b05" opacity=".14"/>
        <path class="tearLine" d="${rest.tearLine}" fill="none" stroke="#fff8dd" stroke-width="2.1" opacity=".75"/>
      </g>
      <path class="lowerLash" d="${rest.lowerLash}"/>
      <path class="rim" fill="none" d="${rest.opening}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path class="lash" d="${rest.lash}"/>
      <path class="upper" fill="none" d="${rest.upper}" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>
    </svg></div>`;

  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const print = matchMedia('print');
  const dialog = document.querySelector('dialog');
  let eye, pupil, glint, aperture, outlines;
  let frame, blink, delay, returnTimer, last, pointer, pitch, yaw;
  let x=0,y=0,targetX=0,targetY=0,lift=0;

  function eyelids(pose) {
    aperture.setAttribute('d',pose.opening);
    for(const [key,path] of outlines)path.setAttribute('d',pose[key]);
  }
  function look() {
    // Project the iris as a disc turning with the globe. Its short axis
    // follows the direction of gaze, even for diagonal looks. The corneal
    // highlight slides less than the pigment below it.
    const a=x/302,b=y/152,k=1/(1+Math.sqrt(1-a*a-b*b));
    const projection=[1-k*a*a,-k*a*b,-k*a*b,1-k*b*b].map(v=>v.toFixed(4)).join(' ');
    pupil.setAttribute('transform',`translate(${fixed(x)} ${fixed(y)}) matrix(${projection} 0 0)`);
    glint.setAttribute('transform','translate('+fixed(31-.095*x)+' '+fixed(-30-.21*y)+')');
  }
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function tick(now) {
    frame=null;
    const dt=Math.max(0,Math.min(40,now-last));
    const mix=1-Math.exp(-dt/38);
    last=now;
    x+=(targetX-x)*mix;
    y+=(targetY-y)*mix;
    // The upper lid follows the globe with a slight delay. The lashes and
    // crease always travel with the lid, never on a separate easing curve.
    lift+=(y-lift)*(1-Math.exp(-dt/26));
    const moving=Math.hypot(targetX-x,targetY-y,y-lift)>.07;
    if(!moving){x=targetX;lift=y=targetY}
    look();
    // Stop redrawing the ink for subpixel shifts.
    const tilt=Math.round(lift*2)/2,turn=Math.round(x/3)*3;
    if(blink!=null||pitch!==tilt||yaw!==turn){
      yaw=turn;
      pitch=tilt;
      const elapsed=blink==null?0:Math.max(0,now-blink);
      const closed=ease(elapsed/102)-ease((elapsed-146)/154);
      eyelids(closed||pitch||yaw?lids(closed,pitch,yaw):rest);
      if(elapsed>=300)blink=null;
    }
    if(moving||blink!=null)frame=requestAnimationFrame(tick);
  }
  function wake(){
    if(frame==null){
      last=performance.now()-8;
      frame=requestAnimationFrame(tick);
    }
  }
  function aim(){
    if(!eye)return;
    let dx=0,dy=0;
    if(pointer){
      const box=eye.getBoundingClientRect();
      if(!box.width||!box.height)return;
      dx=(pointer.x-box.left)*1050/box.width-524;
      dy=(pointer.y-box.top)*700/box.height-350;
    }
    // Aim directly at close targets. As the pointer travels further away,
    // the globe turns towards the corners without pushing the pupil under a lid.
    // The central eye is directly above the destinations on a phone.
    // Preserve a visible sideways glance even toward the bottom two links.
    const reach=window.phoneMap.matches?146:110;
    targetX=dx/Math.hypot(1,dx/158,dy/reach);
    targetY=dy/Math.hypot(1,dx/252,dy/46)*(1-.65*(targetX/158)**2);
    wake();
  }
  function release(){
    clearTimeout(returnTimer);
    pointer=null;
    aim();
  }
  function track(event){
    clearTimeout(returnTimer);
    pointer={x:event.clientX,y:event.clientY};
    aim();
    if(event.pointerType==='touch')returnTimer=setTimeout(release,870);
  }
  function schedule(wait){
    delay=setTimeout(()=>{
      blink=performance.now();
      wake();
      schedule(3100+Math.random()*2400);
    },wait);
  }
  function sync(){
    const enabled=root.dataset.motion==='on'&&!document.hidden&&!dialog.open&&!reduce.matches&&!print.matches;
    const next=enabled?document.querySelector('.sun-eye .lens'):null;
    if(eye===next)return;
    clearTimeout(delay);
    cancelAnimationFrame(frame);
    frame=blink=null;
    targetX=targetY=x=y=lift=pitch=yaw=0;
    if(eye){eyelids(rest);look()}
    eye=next;
    if(!eye){pupil=glint=aperture=outlines=null;return}
    [pupil,glint,aperture]=['.pupil','.glint','#map-aperture path'].map(s=>eye.querySelector(s));
    outlines=Object.keys(rest).map(key=>[key,eye.querySelector(key==='opening'?'.rim':'.'+key)]);
    aim();
    schedule(1550);
  }
  const observer=new MutationObserver(sync);
  observer.observe(document.querySelector('main'),{childList:true});
  observer.observe(root,{attributes:true,attributeFilter:['data-motion']});
  observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  for(const media of [reduce,print])media.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('pointermove',track,{passive:true});
  document.addEventListener('pointerdown',track,{passive:true});
  document.addEventListener('focusin',event=>{
    if(!eye||!event.target.matches('.door:focus-visible'))return;
    const box=event.target.querySelector('.cameo').getBoundingClientRect();
    track({clientX:box.left+box.width/2,clientY:box.top+box.height/2});
  });
  document.addEventListener('focusout',event=>{
    if(eye&&event.target.matches('.door'))release();
  });
  document.addEventListener('pointerout',e=>{
    if(!e.relatedTarget && e.pointerType==='mouse')release();
  });
  window.addEventListener('resize',aim,{passive:true});
  window.addEventListener('scroll',aim,{passive:true});
  sync();
})();
