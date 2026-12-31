// The gilt rays and outside contours are part of the original print.
// Redraw the moving parts of both lids inside them, in the print's coordinates.
;(() => {
  const ink = '#1c170f';
  const fixed = n => n.toFixed(2);
  const around = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');

  function lids(closed,pitch=0) {
    // Keep the tear ducts fixed. The top lid travels farther than the lower one.
    const X = t => 524 + 315*t;
    const seam = t => 355 + 41*(1-t*t);
    const arch = (t,h) => 355 + h*(1-t*t)*(1-.44*t*t);
    const edge = (t,h) => (1-closed)*arch(t,h) + closed*seam(t);
    const height = -100+.34*pitch;
    const upper = t => edge(t,height);
    const lower = t => edge(t,91+.16*pitch);
    const pts = (curve,reverse=false) => around(49,i=>{
      const t=(i/24-1)*(reverse?-1:1);
      return ' '+fixed(X(t))+','+fixed(curve(t));
    });
    const top=pts(upper);
    // A tapered cut, curling out from the edge of the upper lid. Shorter at
    // the corners. The cuts turn down as the top lid rolls over the iris.
    const lashes=around(65,i=>{
      const t=(i-32)/33, x=X(t), y=upper(t);
      const size=.72+.21*Math.cos(i*2.91)+.05*Math.sin(i*23);
      const dx=(88*t*size+4*Math.sin(i*19))*(1-t*t);
      const tipX=x+dx, u=(tipX-524)/315;
      const reach=arch(t,height)-(355-162*(1-u*u));
      const tipY=y+size*(closed*31*(1-t*t)-(1-closed)*reach);
      const bend=x+dx*.12, mid=y+(tipY-y)*.28;
      return 'M'+fixed(x-6)+' '+fixed(y)+'Q'+fixed(bend-2)+' '+fixed(mid)
        +' '+fixed(tipX)+' '+fixed(tipY)+'Q'+fixed(bend+4)+' '+fixed(mid)
        +' '+fixed(x+6)+' '+fixed(y)+'Z';
    });
    const fold=around(6,i=>'M'+pts(t=>{
      const depth=(1-t*t);
      return upper(t)-depth*(7+i*7+closed*(14+i*12));
    }));
    return {opening:'M'+top+pts(lower,true)+'Z', rim:'M'+top, lashes, fold};
  }

  const rest=lids(0);
  const shadows=around(18,i=>{
    const x=224+i*4.6, h=8+i*2.7, tip=44-i*.8;
    return 'M'+fixed(x+tip)+' '+fixed(355-h)+'q-'+fixed(tip*1.8)+' '+fixed(h)+' 0 '+fixed(2*h)
      +'q-'+fixed(tip*1.6+i*.35)+' -'+fixed(h-2)+' 0 -'+fixed(2*h)+'Z';
  });
  const grooves=around(169,i=>{
    const a=i*2.39996, x=Math.cos(a), y=Math.sin(a);
    const inner=66+12*Math.sin(4.3*i)+8*Math.cos(8*i);
    return 'M'+fixed(inner*x)+' '+fixed(inner*y)+'L'+fixed(103*x-2*y)+' '+fixed(103*y+2*x)
      +' '+fixed(103*x+2*y)+' '+fixed(103*y-2*x)+'Z';
  });

  window.frontispiece = () => `<div class="sun-eye" aria-hidden="true"><img ${sceneSource('atelier/astrolabe')} class="meridian" alt="">${ornament('radiant-eye')}
    <svg class="lens" viewBox="0 0 1050 700" fill="${ink}">
      <defs>
        <clipPath id="map-aperture"><path d="${rest.opening}"/></clipPath>
      </defs>
      <path fill="#fff" d="M209 355Q524 28 839 355Q524 556 209 355Z"/>
      <g stroke="${ink}" fill="none">
        <path d="M209 355Q524 28 839 355" stroke-width="2.4"/>
        <path d="M209 355Q524 40 839 355" stroke-width="1.7" stroke-dasharray="4 5"/>
        <path class="fold" d="${rest.fold}" stroke-width="1.65" stroke-dasharray="3 8 2 4 3 6" opacity=".53"/>
      </g>
      <g clip-path="url(#map-aperture)">
        <path d="${shadows}"/><path transform="translate(1048 0) scale(-1 1)" d="${shadows}"/>
        <g transform="translate(524 350)">
          <g class="pupil" style="transition:none" transform="translate(0 0)">
            <circle r="102" fill="#df3715" stroke="${ink}" stroke-width="6"/>
            <path opacity=".7" d="${grooves}"/>
            <circle r="53"/>
            <circle class="glint" cx="34" cy="-34" r="16" fill="#fff"/>
          </g>
        </g>
      </g>
      <path class="rim" fill="none" d="${rest.opening}" stroke="${ink}" stroke-width="5"/>
      <path class="lash" d="${rest.lashes}"/>
      <path class="upper" fill="none" d="${rest.rim}" stroke="${ink}" stroke-width="8"/>
    </svg></div>`;

  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const print = matchMedia('print');
  const dialog = document.querySelector('dialog');
  let eye, pupil, glint, aperture, rim, lash, upper, fold;
  let frame, blink, delay, returnTimer, last, pointer, pitch;
  let x=0,y=0,targetX=0,targetY=0;

  function eyelids(pose) {
    aperture.setAttribute('d',pose.opening);
    rim.setAttribute('d',pose.opening);
    upper.setAttribute('d',pose.rim);
    lash.setAttribute('d',pose.lashes);
    fold.setAttribute('d',pose.fold);
  }
  function look() {
    pupil.setAttribute('transform',`translate(${fixed(x)} ${fixed(y)}) scale(${(1-.13*(x/162)**2).toFixed(3)} 1)`);
    glint.setAttribute('cx',fixed(34-.105*x));
    glint.setAttribute('cy',fixed(-34-.27*y));
  }
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function tick(now) {
    frame=null;
    const mix=1-Math.exp(-Math.max(0,Math.min(40,now-last))/38);
    last=now;
    x+=(targetX-x)*mix;
    y+=(targetY-y)*mix;
    const moving=Math.hypot(targetX-x,targetY-y)>.07;
    if(!moving){x=targetX;y=targetY}
    look();
    // Lids follow vertical gaze a little. Keep the engraving still once the
    // shift is less than a fraction of a display pixel.
    const tilt=Math.round(y);
    if(blink!=null||pitch!==tilt){
      pitch=tilt;
      const dt=blink==null?0:Math.max(0,now-blink);
      const closed=ease(dt/102)-ease((dt-146)/154);
      eyelids(closed||pitch?lids(closed,pitch):rest);
      if(dt>=300)blink=null;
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
    targetY=dy/Math.hypot(1,dx/252,dy/49)*(1-.65*(targetX/158)**2);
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
    targetX=targetY=x=y=pitch=0;
    if(eye){eyelids(rest);look()}
    eye=next;
    if(!eye){pupil=glint=aperture=rim=lash=upper=fold=null;return}
    [pupil,glint,aperture,rim,lash,upper,fold]=['.pupil','.glint','clipPath path','.rim','.lash','.upper','.fold'].map(s=>eye.querySelector(s));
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
  document.addEventListener('pointerout',e=>{
    if(!e.relatedTarget && e.pointerType==='mouse')release();
  });
  window.addEventListener('resize',aim,{passive:true});
  window.addEventListener('scroll',aim,{passive:true});
  sync();
})();
