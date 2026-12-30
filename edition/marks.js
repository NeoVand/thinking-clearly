// Carved at 24 units. The light cuts show the surface under the mark.
;(() => {
  const arrow = 'M1.5 10.6 16 11 10.9 5.2 12.7 3.8 23 12 12.6 20.2 10.9 18.7 16 13 1.5 13.5Z';
  // The four navigation symbols each have one moving detail.
  const nav = {
    map: `<path d="M12 1A11 11 0 1 1 12 23 11 11 0 1 1 12 1ZM12 3.4A8.6 8.6 0 1 0 12 20.6 8.6 8.6 0 1 0 12 3.4Z"/>
      <path class="needle" d="M18.3 5.7 14.9 14.9 5.7 18.3 9.1 9.1ZM10.5 12A1.5 1.5 0 1 0 13.5 12 1.5 1.5 0 1 0 10.5 12Z"/>`,
    all: `<path d="M2.8 2.9Q7.6 2.9 11 5.7L11.2 18.6Q7.6 16.5 2.8 16.4ZM.6 6.2H1.6V17.8Q7.9 17.7 12 20.4 16 17.7 22.5 17.8V6.2H23.5V20Q16.8 19.7 12 22.5 7.3 19.8.6 20Z"/>
      <path class="page-turn" d="M21.3 2.9Q16.6 2.8 13 5.7L12.8 18.6Q16.2 16.4 21.3 16.4ZM14.4 7.5Q16.8 6 20 6L20 7.25Q17 7.1 14.4 8.7ZM14.4 10.8Q16.8 9.3 20 9.3L20 10.45Q17 10.4 14.4 12Z"/>`,
    posters: `<circle class="print-sun" cx="10.3" cy="10.1" r="5.15"/>
      <path d="M1.6 1.1H22L22.25 22.9H1.8ZM4 3.45V15.7L8.3 11.4 11.4 14.2 16.35 8.4 19.9 12.7V3.45ZM4 18.5H19.9V20.4H4Z"/>`,
    life: `<path d="M.6 10.7C.6 5 5.3 1 12 1S23.5 5 23.5 10.7C23.5 16.3 18.5 20.6 11.5 20.6L4 23.6 5.1 18.8C2.2 17 .6 14 .6 10.7ZM3.1 10.7C3.1 15 6.9 18.15 12 18.15S21 15 21 10.7C21 6.5 17.2 3.4 12 3.4S3.1 6.5 3.1 10.7Z"/>
      <path class="quote" d="M10.6 5.8Q5.4 7.1 5.4 12.1A2.9 2.9 0 1 0 8.8 9.35Q9.3 8 11.1 7.1Z"/>
      <path class="quote" d="M17.9 5.8Q12.7 7.1 12.7 12.1A2.9 2.9 0 1 0 16.1 9.35Q16.6 8 18.4 7.1Z"/>`
  };
  const marks = {
    surprise: 'M1 4.7H4.5C10 4.7 13.7 17.1 17.4 17L17.1 13.5 23.5 18.2 17 22.6 17.3 19.5C11.4 19.5 8.5 7.2 4.1 7.2H1ZM1 17H4Q6.4 17 8.9 13.5L10.5 15.5Q7.5 19.5 4.4 19.5H1ZM12.3 8Q14.9 4.7 17.3 4.7L17 1.4 23.5 5.9 17.1 10.5 17.4 7.2Q16.2 7.2 14 10Z',
    about: 'M12 1.8A10.2 10.2 0 1 0 12 22.2 10.2 10.2 0 1 0 12 1.8ZM10.4 7.1A1.7 1.7 0 1 0 13.8 7.1 1.7 1.7 0 1 0 10.4 7.1ZM8.9 10.6 13.7 10 13.5 16.7 15.4 17V18.2H8.8V17L10.6 16.7V11.9L8.9 11.6Z',
    next: arrow,
    back: arrow,
    up: arrow,
    close: 'M3.1 5.2 5.4 3.1 12 10.2 19.1 3 21 5.3 14 12 21.1 19 18.7 21 12 13.9 5 21 3 18.9 10 12Z',
    search: 'M10.1 1.5A8.5 8.5 0 1 0 14.8 17L20.6 23 23 20.5 17 14.9A8.5 8.5 0 0 0 10.1 1.5ZM10 4A6.1 6.1 0 1 0 10.1 16.2 6.1 6.1 0 1 0 10 4ZM5.6 10.8Q5.2 6.7 9.8 5.6L10 7.2Q7.4 7.7 6.6 10.8Z',
    motion: 'M5 3.6 10 3.1 9.8 20.5H5ZM14 3.4H19L18.8 20.4 14 20.8Z',
    still: 'M5.8 2.6 21.8 12 6 21.5Z',
    gallery: 'M2 2H10.8V10.7H2ZM13.3 2H22V10.7H13.3ZM2 13.2H10.8V22H2ZM13.3 13.2H22V22H13.3Z',
    index: 'M1 3H4.4V6.5H1ZM7 3.3H23V6H7ZM1 10.3H4.4V13.7H1ZM7 10.6H21V13.4H7ZM1 17.7H4.4V21H1ZM7 18H23V20.7H7Z'
  };
  window.inkIcon = name => {
    if (typeof name !== 'string') return '';
    if (Object.hasOwn(nav,name)) return `<svg class="ink-mark" viewBox="0 0 24 24" fill-rule="evenodd" aria-hidden="true" focusable="false">${nav[name].replace(/>\s+</g,'><')}</svg>`;
    if (!Object.hasOwn(marks,name)) return '';
    const angle = name === 'back' ? 180 : name === 'up' ? -45 : 0;
    const turn = angle ? ` transform="rotate(${angle} 12 12)"` : '';
    return `<svg class="ink-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill-rule="evenodd"${turn} d="${marks[name]}"/></svg>`;
  };

  // Each 32-unit engraving has a resting impression and a short action.
  // The poses change only the moving paths, with no external files or SVG IDs.
  const {sin, cos, PI} = Math;
  const ease = x => .5 - .5*cos(PI*Math.max(0,Math.min(1,x)));
  const rotate = (el,a,x,y) => el.setAttribute('transform',`rotate(${a} ${x} ${y})`);
  const red = 'var(--red)', paper = 'var(--paper)';
  const profile = `<path d="M1 28Q5 21 2 15C-2 6 5 .6 12 3Q16 4.6 16 10L19 14.6 16.2 15.5 16.2 17 14 17.4 16 18 15.3 20Q15 21 11 20L13 27.5ZM11.6 10.8 14.2 12 14.1 9.6ZM3.6 13.4Q1.3 7.2 8.7 4.2 3.6 8.3 3.6 13.4Z"/>`;

  // Match both map engravings at rest. Five up, three left and one right.
  // Side faces carry opposite values (1/6, 3/4).
  const pips = {
    1:[[0,0]], 3:[[-5,-5],[0,0],[5,5]], 4:[[-5,-5],[5,-5],[-5,5],[5,5]],
    5:[[-5,-5],[5,-5],[0,0],[-5,5],[5,5]],
    6:[[-5,-5],[5,-5],[-5,0],[5,0],[-5,5],[5,5]]
  };
  const face = n => {
    const dark = n===3 || n===4;
    const spots = pips[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${n===1?5:n===3?2.45:2.15}"/>`);
    return `<g data-part data-side="${n}"><path fill="${dark?'var(--ink)':paper}" stroke="var(--ink)" stroke-linejoin="round" stroke-width="2.1"/>
      <g fill="${n===1?red:dark?paper:'var(--ink)'}">${spots.join('')}</g></g>`;
  };
  const families = {
    Evidence: {
      art: `<path d="M12 1C19 .7 24 6 24 12.3Q24 16 22 18.7L31.6 27 27 31.6 18.7 22Q16 24.2 12 24C5 24 1 18.8 1 12 1 6 6 1.3 12 1ZM12 4.2C7.2 4.4 4.5 8 4.5 12.5S8.2 21 13 20.7C17.2 20.5 21 16.9 20.6 11.9S16 4 12 4.2ZM21.1 21.8 27.3 29 28.3 28Z"/>
        <g class="chasing">
          <circle cx="12.5" cy="12.4" r="8.5" fill="#0c4653"/>
          <path d="M5.3 12Q6 6.6 11.3 5.3Q7.4 7 5.3 12ZM3.1 8A10.4 10.4 0 0 1 16.7 3Q8.1 1.5 3.1 8ZM19.6 20.9 21 19.3 29.2 26.9 28.6 27.5Z"/>
          <path fill="#bd5a2b" d="M23.3 24 24.4 22.8 29.2 27.3 28 28.5Z"/>
        </g>
        <g class="robin" fill="${red}"><path d="M5.4 13.8 10.4 12Q12 10.6 14.4 10.5 16 8 19.6 10.6L17.6 11.3Q15 15.4 11.7 14.6L7.4 17.8 8.8 14.5Z"/>
        <path data-part/></g>`,
      pose([bird],t){
        // Two wingbeats inside the lens.
        const flap = sin(t*2*PI)**2;
        bird.setAttribute('d',`M11 12Q9 ${10+6*flap} ${7+3*flap} ${6.5+12*flap}Q14 ${7+11*flap} 15 12Z`);
      }
    },
    Influence: {
      art: [0,1,2].map(i=>`<g transform="translate(${i*6.3} ${i*1.3})">
        <g class="cameo-${i}" data-part fill="${i===1?red:'var(--ink)'}" stroke="${paper}" stroke-width="1.6" stroke-linejoin="round" paint-order="stroke">${profile}
          <path class="chasing" fill="#153a47" stroke="none" d="M5 25Q8 24 9.7 20L8.5 25ZM4.5 17Q2.8 10 11 6Q5.1 11.2 4.5 17ZM9.6 10.9 14 9.2 13.8 11.9Z"/>
        </g></g>`).join(''),
      pose(heads,t){
        // A nod travels from the speaker to each listener.
        heads.forEach((head,i)=>{
          const nod = sin(PI*ease((t-.18*(2-i))/.64));
          rotate(head,13*nod,7,22);
        });
      }
    },
    Attention: {
      art: `<path d="M.3 17.4Q15.7-2 31.6 16.8C22.4 31 9 30 .3 17.4ZM4.6 17.6Q16 30.3 27.6 17.1 16.8 4.2 4.6 17.6ZM1.7 7.1 4.6 5.3 7.4 10 5.9 11ZM9.8 3.1 13.1 2.5 13.3 7.3 11.3 7.7ZM19 2.4 22.2 3.3 20.7 7.5 18.4 6.8ZM27.7 4.6 30.4 6.6 26.3 10.5 24.8 9.4ZM7 25.4Q16 30.7 25 25.4 16.1 33.7 7 25.4Z"/>
        <path class="chasing" d="M3.7 17.5Q16 3 28.5 17.1 16 31.7 3.7 17.5Z"/>
        <g data-part><circle class="iris" r="6.2" fill="${red}"/><circle class="ink-pupil" r="3.35"/><circle cx="1.4" cy="-1.4" r="1.35" fill="#fff"/></g>`,
      pose([iris],t){
        const x = 18.1 - 5.9*ease(t/.19) + 7.2*ease((t-.41)/.19) - 1.3*ease((t-.78)/.22);
        iris.setAttribute('transform',`translate(${x} 17.2)`);
      }
    },
    Value: {
      art: `<path d="M14 28 14.7 7Q16 1 17.3 7L18 28 23 27.8 24 30.6 8 30.5 9 28Z"/>
        <g data-part>
          <path d="M2 6 30 5.7 30 9 2 8.7Z"/>
          <g data-part><path d="M7 6 .4 19Q7 29 13.6 19ZM7 11 10.5 18.5 3.6 18.5Z"/>
            <path class="chasing" fill="#74cdc8" d="M.4 18.5H13.6Q7 30 .4 18.5Z"/></g>
          <g data-part><path d="M25 6 18.4 19H21L25 11 29 19H31.6Z"/><path class="pan" fill="${red}" d="M18.3 18.8 31.7 18.8Q26 29.5 18.3 18.8Z"/></g>
        </g><circle cx="16" cy="7.3" r="2.8"/><circle cx="16" cy="7.3" r="1" fill="${paper}"/>
        <g class="chasing"><circle cx="16" cy="7.3" r="2.15" fill="#cf452a" stroke="#ffedcf" stroke-width=".9"/>
          <path fill="#ffedcf" d="M16 12 16.2 26.6H15ZM7 30H25V31H7Z"/></g>`,
      pose([beam,left,right],t){
        const tilt = 14 - 34*ease(t/.34) + 38*ease((t-.34)/.39) - 4*ease((t-.73)/.27);
        rotate(beam,tilt,16,7.3);
        rotate(left,-tilt,7,7.3);
        rotate(right,-tilt,25,7.3);
      }
    },
    Time: {
      art: `<g data-part>
        <path d="M4 1H28V4.6H26Q25 13 19 16 25 19 26 27.4H28V31H4V27.4H6Q7 19 13 16 7 13 6 4.6H4ZM9.2 4.6C9.6 11 15.2 13 15.2 16S9.6 21 9.2 27.4H22.8C22.4 21 16.8 19 16.8 16S22.4 11 22.8 4.6Z"/>
        <g class="chasing">
          <path fill="#114555" d="M8.4 4.5H23.6Q23 12 16 16Q23 20 23.6 27.4H8.4Q8.7 20 16 16Q9 11 8.4 4.5Z"/>
          <path fill="#ffedcf" d="M4 1H28V2H4ZM4 27.6H28V28.6H4ZM10 25Q10 21 14 19L11.5 24.7Z"/>
          <path fill="#ac6233" d="M5 3.6H27V4.7H5ZM5 30H27V31H5Z"/>
        </g>
        <g class="sand" fill="${red}"><path data-part d="M10 6.6 22 6.6Q20 11 16 14 12 11 10 6.6Z"/>
        <path data-part d="M10 27.4H22Q20 23 16 20 12 23 10 27.4Z"/><path data-part d="M15.3 12H16.7V23H15.3Z"/></g>
        </g>`,
      pose([glass,top,base,stream],t){
        const empty = ease(t/.58), turn = ease((t-.56)/.44);
        glass.setAttribute('transform',`translate(16 16) rotate(${180*turn}) scale(${1-.26*sin(PI*turn)}) translate(-16 -16)`);
        top.setAttribute('transform',`translate(16 14) scale(${1-empty}) translate(-16 -14)`);
        base.setAttribute('transform',`translate(16 ${27.4-2*turn}) scale(${empty}) translate(-16 -27.4)`);
        stream.setAttribute('opacity',String(ease(t/.09)-ease((t-.42)/.16)));
      }
    },
    Chance: {
      art: [1,3,6,4,5].map(face).join(''),
      pose(sides,t){
        const yaw = .63 + 2*PI*ease(t);
        const lift = sin(PI*t)**2, pitch = .54 - .1*lift;
        const s = sin(pitch), c = cos(pitch), size = .91 - .08*lift;
        function project(face,a,b,d,e,x,y){
          const originX = 16+x*size, originY = 16-1.6*lift+y*size;
          const corner = (u,v)=>`${originX+size*(a*u+d*v)} ${originY+size*(b*u+e*v)}`;
          // Draw the contour in screen space so adjoining edges share one weight.
          face.firstElementChild.setAttribute('d',`M${corner(-10,-10)}L${corner(10,-10)} ${corner(10,10)} ${corner(-10,10)}Z`);
          face.lastElementChild.setAttribute('transform',`matrix(${a*size} ${b*size} ${d*size} ${e*size} ${originX} ${originY})`);
        }
        for(let i=0;i<4;i++){
          const angle = yaw + i*PI/2, x = cos(angle), z = sin(angle);
          sides[i].setAttribute('display',z>0?'inline':'none');
          project(sides[i],z,-x*s,0,c,10*x,10*z*s);
        }
        project(sides[4],cos(yaw),sin(yaw)*s,-sin(yaw),cos(yaw)*s,0,-10*c);
      }
    }
  };
  const parts = mark=>mark.querySelectorAll('[data-part]');
  for(const [family,print] of Object.entries(families)){
    const mark = document.createElementNS('http://www.w3.org/2000/svg','svg');
    mark.innerHTML = print.art.replace(/>\s+</g,'><');
    print.pose(parts(mark),0);
    print.svg = `<svg class="family-mark" data-family="${family}" viewBox="0 0 32 32" fill-rule="evenodd" aria-hidden="true" focusable="false">${mark.innerHTML}</svg>`;
  }
  window.familyIcon = family=>Object.hasOwn(families,family)?families[family].svg:'';

  // Draw just the active symbols. Nothing runs between gestures and blinks.
  const active = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const print = matchMedia('print');
  const root = document.documentElement;
  let enabled = false;
  function play(mark){
    if(!enabled || !mark || active.has(mark)) return;
    const {pose} = families[mark.dataset.family], nodes = parts(mark);
    const start = performance.now();
    const stop = ()=>{
      cancelAnimationFrame(frame);
      pose(nodes,0);
      active.delete(mark);
    };
    function draw(now){
      const progress = Math.max(0,(now-start)/940);
      if(progress>=1 || !mark.isConnected) return stop();
      pose(nodes,progress);
      frame = requestAnimationFrame(draw);
    }
    let frame = requestAnimationFrame(draw);
    active.set(mark, stop);
  }
  function gesture(e){
    if(e.pointerType==='touch' || !enabled) return;
    const link = e.target.closest('a, .family-title');
    if(!link || (e.relatedTarget instanceof Node && link.contains(e.relatedTarget))) return;
    play(link.querySelector('.family-mark'));
  }
  document.addEventListener('pointerover',gesture);
  document.addEventListener('focusin',gesture);

  // A single, spaced-out pass over the six primary labels on arrival.
  let cue;
  function introduce(){
    clearTimeout(cue);
    if(!enabled) return;
    const queue = [...document.querySelectorAll('main .family-title .family-mark, main .siblings .family-mark')];
    if(!queue.length)queue.push(...[...document.querySelectorAll('main .family-mark')].slice(0,6));
    function next(){
      if(document.querySelector('dialog[open]')) return;
      const mark = queue.shift();
      if(!mark?.isConnected) return;
      const {top,bottom} = mark.getBoundingClientRect();
      if(!active.size && bottom>0 && top<innerHeight) play(mark);
      if(queue.length) cue = setTimeout(next,1350);
    }
    if(queue.length) cue = setTimeout(next,880);
  }
  new MutationObserver(introduce).observe(document.querySelector('main'),{childList:true});

  // The lid is also the pupil's clip. Blink by drawing the two lids together
  // along a shallow curve, preserving the round pupil and its catchlight.
  function watch(seal){
    const lashes = seal.querySelector('.lashes'), lid = seal.querySelector('.lid');
    const glint = seal.querySelector('.glint');
    const gaze = seal.querySelector('.gaze'), aperture = seal.querySelector('clipPath path');
    let x=0, y=0, targetX=0, targetY=0;
    let blinkTimer, returnTimer, blinkStart, frame, last=0;
    function eyelids(closed){
      const path = `M5 48Q51 ${-2+62*closed} 97 48Q51 ${98-38*closed} 5 48Z`;
      lid.setAttribute('d',path);
      aperture.setAttribute('d',path);
      // The middle lash travels farther than the ones at the corners.
      const middle = 1+closed*31, inner = 5+closed*27, outer = 15+closed*18;
      lashes.setAttribute('d',`M51 ${middle}v13 M31 ${inner}l5 12 M13 ${outer}l9 9 M71 ${inner}l-5 12 M89 ${outer}l-9 9`);
    }
    function look(){
      // The highlight stays nearer the light source as the iris turns away.
      gaze.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(1-.14*(x/17)**2).toFixed(3)} 1)`);
      glint.setAttribute('cx',(6.6-x*.09).toFixed(2));
      glint.setAttribute('cy',(-6.6-y*.12).toFixed(2));
    }
    function tick(now){
      frame = null;
      const mix = 1-Math.exp(-Math.max(0,Math.min(now-last,40))/42);
      last = now;
      x += mix*(targetX-x);
      y += mix*(targetY-y);
      const moving = Math.hypot(targetX-x,targetY-y)>.05;
      look();
      if(blinkStart!==null){
        const elapsed = now-blinkStart;
        eyelids(ease(elapsed/90)-ease((elapsed-106)/138));
        if(elapsed>=244) blinkStart = null;
      }
      if(moving || blinkStart!==null) frame = requestAnimationFrame(tick);
    }
    function aim(dx,dy){
      targetX=dx;
      targetY=dy;
      if(!frame) frame = requestAnimationFrame(tick);
    }
    function point(e){
      if(!enabled) return;
      clearTimeout(returnTimer);
      // The same seal moves between the gallery and the reader.
      const box = seal.getBoundingClientRect();
      if(!box.width) return;
      const dx = e.clientX-box.left-box.width/2, dy = e.clientY-box.top-box.height*.6;
      const distance = Math.hypot(dx,dy,box.width*.42);
      aim(17*dx/distance,11.75*dy/distance);
      if(e.pointerType==='touch') returnTimer = setTimeout(()=>aim(0,0),900);
    }
    function blink(delay=3600+Math.random()*3700){
      blinkTimer = setTimeout(()=>{
        blinkStart = performance.now();
        if(!frame) frame = requestAnimationFrame(tick);
        blink();
      },delay);
    }
    document.addEventListener('pointermove',point,{passive:true});
    document.addEventListener('pointerdown',point,{passive:true});
    document.addEventListener('pointerout',e=>{
      if(enabled && !e.relatedTarget && e.pointerType==='mouse') aim(0,0);
    });
    return ()=>{
      clearTimeout(blinkTimer);
      clearTimeout(returnTimer);
      cancelAnimationFrame(frame);
      frame=blinkStart=null;
      x=y=targetX=targetY=0;
      look();
      eyelids(0);
      if(!enabled) return;
      blink(2300);
      if(matchMedia('(pointer: coarse)').matches){
        returnTimer = setTimeout(()=>{
          aim(13,10);
          returnTimer = setTimeout(()=>aim(0,0),850);
        },620);
      }
    };
  }
  const refreshEye = watch(document.querySelector('header .seal'));
  function sync(){
    const on = root.dataset.motion==='on' && !reduced.matches && !print.matches && !document.hidden;
    if(enabled===on) return;
    enabled = on;
    for(const stop of active.values()) stop();
    refreshEye();
    introduce();
  }
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-motion']});
  for(const media of [print,reduced]) media.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  refreshEye();
  sync();
})();
