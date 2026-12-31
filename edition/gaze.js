// Both engraved dials share the same 1050 × 700 plate. Register the live eye
// to the inner edge of the cut so neither the iris nor the lashes double up.
;(() => {
  const ink = '#160d09';
  const fixed = n => n.toFixed(2);
  const around = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');

  function lids(closed,pitch=0) {
    // Fix the corners of the eye, with the upper lid travelling further.
    const X = t => 524 + 258*t;
    const seam = t => 356 + 32*(1-t*t);
    const arch = (t,h) => 356 + h*(1-t*t)*(1-.28*t*t);
    const edge = (t,h) => (1-closed)*arch(t,h) + closed*seam(t);
    const upper = t => edge(t,-84+.29*pitch);
    const lower = t => edge(t,78+.12*pitch);
    const pts = (curve,reverse=false) => around(49,i=>{
      const t=(i/24-1)*(reverse?-1:1);
      return ' '+fixed(X(t))+','+fixed(curve(t));
    });
    const top=pts(upper);
    const lashes=around(53,i=>{
      const t=(i-26)/27, x=X(t), y=upper(t);
      const size=(.72+.21*Math.cos(i*2.91)+.05*Math.sin(i*23))*(1-t*t);
      const dx=(62*t+4*Math.sin(i*19))*size;
      const tipX=x+dx, tipY=y+size*(closed*56-24);
      const bend=x+dx*.12, mid=y+(tipY-y)*.28;
      return 'M'+fixed(x-6)+' '+fixed(y)+'Q'+fixed(bend-2)+' '+fixed(mid)
        +' '+fixed(tipX)+' '+fixed(tipY)+'Q'+fixed(bend+4)+' '+fixed(mid)
        +' '+fixed(x+6)+' '+fixed(y)+'Z';
    });
    const fold=around(5,i=>'M'+pts(t=>upper(t)-(1-t*t)*(4+i*4+closed*(12+i*14))));
    return {opening:'M'+top+pts(lower,true)+'Z', rim:'M'+top, lashes, fold};
  }

  const rest=lids(0);
  const shadows=around(20,i=>{
    const x=270+i*4.4, h=8+i*2.45, tip=44-i*.78;
    return 'M'+fixed(x+tip)+' '+fixed(355-h)+'q-'+fixed(tip*1.8)+' '+fixed(h)+' 0 '+fixed(2*h)
      +'q-'+fixed(tip*1.6+i*.32)+' -'+fixed(h-2)+' 0 -'+fixed(2*h)+'Z';
  });
  // Cut two interleaved rings rather than repeating one flat spoke.
  const cuts=(count,r,depth,width)=>around(count,i=>{
    const a=(i+.07*Math.cos(i*9.3))*2*Math.PI/count;
    const x=Math.cos(a), y=Math.sin(a);
    const tip=r+depth*(.65+.25*Math.sin(4.3*i)+.18*Math.cos(8*i));
    return 'M'+fixed(tip*x)+' '+fixed(tip*y)+'L'+fixed(r*x-width*y)+' '+fixed(r*y+width*x)
      +' '+fixed(r*x+width*y)+' '+fixed(r*y-width*x)+'Z';
  });
  const grooves=cuts(137,90,-35,2.1), threads=cuts(101,44,28,1.5);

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
      </defs>
      <path fill="#f3d9aa" stroke="${ink}" stroke-width="7" d="${rest.opening}"/>
      <path class="fold" fill="none" stroke="${ink}" d="${rest.fold}" stroke-width="1.6" stroke-dasharray="3 8 2 4 3 6" opacity=".6"/>
      <g clip-path="url(#map-aperture)">
        <rect class="sclera" x="260" y="240" width="528" height="220" fill="url(#ivory)"/>
        <path d="${shadows}"/><path transform="translate(1048 0) scale(-1 1)" d="${shadows}"/>
        <g transform="translate(524 350)">
          <g class="pupil" style="transition:none" transform="translate(0 0)">
            <circle class="iris" r="89" fill="#df3715" stroke="${ink}" stroke-width="6"/>
            <ellipse rx="86" ry="86" fill="url(#cinnabar)" opacity=".64"/>
            <path d="${grooves}"/>
            <path fill="#ffae47" opacity=".57" d="${threads}"/>
            <circle class="core" r="45" fill="#0e0805"/>
            <g class="glint" transform="translate(31 -30)" fill="#fff">
              <circle r="13.5"/><circle cx="5" cy="22" r="3.6"/>
            </g>
          </g>
        </g>
      </g>
      <path class="rim" fill="none" d="${rest.opening}" stroke="${ink}" stroke-width="5"/>
      <path class="lash" d="${rest.lashes}"/>
      <path class="upper" fill="none" d="${rest.rim}" stroke="${ink}" stroke-width="9"/>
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
    glint.setAttribute('transform','translate('+fixed(31-.09*x)+' '+fixed(-30-.21*y)+')');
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
