// Small cuts for a 24-unit type body. The lacquered phone binding and
// the two paper stocks supply their own enamel and line weights in CSS.
;(() => {
  const rim = 'stroke="var(--pen)" stroke-width="var(--keyline)"';
  const gold = 'var(--brass)', red = 'var(--vermilion)', pen = 'var(--pen)', vellum = 'var(--enamel)';
  const star = 'M0-5Q.52-.6 4.2 0Q.52.6 0 5Q-.52.6-4.2 0Q-.52-.6 0-5Z';
  const arrow = '<path d="M.6 12L4 10.41 14.7 10.81 10.2 4.25Q16 9.3 23.8 12 16 14.7 10.2 19.75L14.7 13.19 4 13.59Z"/>';
  const quotes = `<path fill="${red}" d="M11.15 5.15C3.6 7.7 3.45 15.95 8.3 15.65A3.08 3.08 0 1 0 8.2 9.5Q8.5 7.9 11.5 6.2Z"/>
    <path fill="#ffeab3" d="M6.3 12.45Q6.6 10.15 9.06 10.7Q7.25 10.95 6.3 12.45Z"/>`;
  const ring = `<circle cx="12" cy="12" r="10.45" fill="${vellum}" ${rim}/>
    <path d="M2.65 11.6A9.45 9.45 0 0 1 18.4 5Q8.6-1 2.65 11.6M21.35 12.4A9.45 9.45 0 0 1 5.6 19Q15.4 25 21.35 12.4" fill="${gold}"/>`;
  const marks = {
    map: `${ring}
      <g fill="${gold}">
        <circle cx="12" cy="12" r="8.83" stroke-linecap="butt" stroke="${gold}" stroke-width="1.38" stroke-dasharray=".42 .965" fill="none"/>
        <path d="M12 2.35 13.53 10.5 21.7 12 13.53 13.52 12 21.68 10.47 13.52 2.3 12 10.47 10.5Z"/>
      </g>
      <path fill="${pen}" d="M12 2.35V12L10.47 10.5ZM21.7 12H12L13.53 10.5ZM12 21.68V12L13.53 13.52ZM2.3 12H12L10.47 13.52ZM5.1 5.1 12 10 18.9 18.9 12 14Z"/>
      <g class="bearing">
        <path fill="${red}" stroke="#641c10" stroke-width=".39" d="M19.55 4.45 14.8 14.8 4.45 19.55 9.2 9.2Z"/>
        <path fill="#721509" opacity=".57" d="M4.45 19.55 12 12 14.8 14.8ZM19.55 4.45 12 12 9.2 9.2Z"/>
        <path fill="#ffb545" d="m18.65 5.5-5.5 6.1 1 .3Z"/>
        <circle cx="12" cy="12" r="1.8" stroke="#2b1108" stroke-width=".82" fill="#ffd688"/>
        <circle cx="11.58" cy="11.6" r=".69" fill="#fff8d5"/>
      </g>`,
    posters: `<path fill="${vellum}" d="M2 1.5H22V22.5H2Z"/>
      <g class="dawn">
        <circle fill="${red}" cx="9.25" cy="9.52" r="5.31"/>
        <path fill="#ffb752" d="M4.8 9.45Q5.2 4.5 10.7 5.2Q6.5 5.4 4.8 9.45"/>
      </g>
      <path fill="${gold}" d="M14.7 5.5 18 5.1 21.8 5.6ZM15.5 7.1 19.1 6.6 20.7 7ZM2.2 14.2 7.6 10.3 11.8 14 17 10 22 13.1V21H2Z"/>
      <path fill="var(--ridge)" d="M2 17 8.3 11 10.8 12.9 16.52 7.36 22 12.85V21.5H2Z"/>
      <path fill="#fff2ce" d="M4 16.5 8.3 12.15 9.8 13.45 8.2 13 7.05 14.7 7.1 13.9ZM8.8 16.8 16.52 8.54 20.7 13.35 17.95 11.9 18.9 13.75 16 11.3 16.4 10 13 14.4 13.32 12.9ZM4 19Q9 16.92 14 18T21 17.3Q18 20 13 19T4 19"/>
      <path fill="${gold}" d="m10 20 6-.24 3 .67ZM15 17l4-1.9 2 .8Z"/>
      <path fill="none" stroke="${gold}" stroke-width=".66" d="M3.33 2.94H20.7V21.08H3.33Z"/>
      <path fill="none" ${rim} d="M2.14 1.64H21.86V22.36H2.14Z"/>`,
    life: `<path fill="${vellum}" ${rim} d="M1.26 10.94C1.26 5.35 6.3 1.63 12.3 1.63S22.8 5.4 22.8 10.32C22.8 16.16 17.65 19.58 11.02 19.45Q8.31 21.61 3.28 22.5 5.35 20.5 5.67 17.72Q1.26 15.3 1.26 10.94Z"/>
      <path fill="${gold}" d="M2.95 11Q3.2 2.9 13.74 3.11Q5 4.25 2.95 11M19.81 14.12Q17 18.7 10.48 18.05L6.8 19.79 9.96 17.18Q16 17.85 19.81 14.12Z"/>
      <g class="speech">${quotes}</g><g transform="translate(7.04 0)"><g class="speech echo">${quotes}</g></g>`,
    check: '<path d="M1.3 12.2 4.8 9.3 9.2 15.4Q15.8 6.5 22.3 2.8L23 3.6Q16 10.5 9.6 21.6Z"/>',
    about: `${ring}<path d="M9.4 10.2Q12 10.03 14.62 8.99L12.89 16.09Q12.39 18.1 15.65 15.42L16 16.18C12.35 20.04 8.99 19.24 9.9 15.68L11 11.36 9.12 11.1Z"/>
      <circle class="dot-cap" cx="13.66" cy="6.63" r="1.78" fill="${red}"/>`,
    more: `${ring}<circle cx="6.72" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.85" fill="${red}"/><circle cx="17.28" cy="12" r="1.7"/>`,
    next: arrow, back: arrow, up: arrow,
    close: `<path d="M2.9 4.25 4.25 2.9 12 10.34 19.75 2.9 21.1 4.25 13.66 12 21.1 19.75 19.75 21.1 12 13.66 4.25 21.1 2.9 19.75 10.34 12Z"/>`,
    theme: `<g class="icon-moon">
        <path d="M16.4 1.7C6.7 6.6 11.67 20.11 22.36 15.06A10.85 10.85 0 1 1 16.4 1.7Z"/>
        <path d="M2.8 11.42Q3.81 4.25 11.55 2.9Q5.23 5.18 2.8 11.42M4 16.1Q9.8 23.3 19.23 18.01Q10.65 25.5 4 16.1M14 17Q6 14.2 8.8 7.25Q7.7 14 14 17" fill="#efbe68"/>
        <g class="pole-star" fill="${red}"><path transform="translate(18.36 6.41)" d="${star}"/><path transform="translate(14.64 11.65) scale(.46)" d="${star}"/></g>
      </g>
      <g class="icon-sun">
        <g class="rays" fill="${pen}">${Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i} 12 12)" d="M12 .05 13 5.5H11ZM16.04 2.26 15.15 5.95 13.93 5.52Z"/>`).join('')}</g>
        <circle fill="#ffbf51" cx="12" cy="12" r="5.45"/><path fill="#fffac4" d="M7.6 12Q8.1 6.88 13.2 7.6Q9.1 8.2 7.6 12"/>
        <path fill="#e96620" d="M16.66 11.8Q16 17.8 9.45 15.8Q14 16 16.66 11.8"/>
      </g>`,
    surprise: `<path class="shuffle-up" d="M.55 18.55Q5 18.88 8.65 13.29L10.34 15.28Q6 21 .55 20.2ZM12.5 8.74Q15 5 17.54 4.86L16.94 1.17 23.82 5.78 17.09 10.68 17.48 7.19Q15.9 7.73 14.06 10.71Z"/>
      <path class="shuffle-down" d="M.55 3.66C10.02 2.53 12.19 15.79 17.48 16.9L17.06 13.27 23.82 18.22 16.9 22.75 17.56 19.19C10.46 18.26 9.24 5.98 .55 5.52Z"/>`,
    search: `<path d="M13.8 16.24 16.24 13.8 22.8 20.09Q23.82 21.11 22.4 22.4T20.09 22.8Z"/>
      <path fill="${gold}" d="M15.69 17.86 17.86 15.69 18.65 16.47 16.47 18.65ZM18.4 17.7 21.96 20.57 21.45 21.11Z"/>
      <circle cx="9.73" cy="9.73" r="7.57" fill="none" stroke="currentColor" stroke-width="var(--loupe)"/>
      <path class="lens-cut" d="M4.35 10.18Q4.75 4.5 10.52 4.51Q6.35 5.48 4.35 10.18"/>
      <path fill="${gold}" d="M8.67 15.47Q14 15.17 15.45 9.69Q14.93 15.44 8.67 15.47"/>`,
    gallery: `<path d="M1.4 1.4H10.85V10.85H1.4ZM13.15 1.4H22.6V10.85H13.15ZM1.4 13.15H10.85V22.6H1.4ZM13.15 13.15H22.6V22.6H13.15ZM3.2 3.2V8L6.7 4.64 9.1 7.3V3.2ZM14.9 3.2V8.3L18.35 5.1 20.9 7.7V3.2ZM3.2 14.9V19.7L6 17.3 9.1 20.2V14.9ZM14.9 14.9V20.2L18.8 16.8 20.9 18.8V14.9Z"/>`,
    index: `<path fill="${red}" d="M3.46 2.04 6.1 4.67 3.46 7.3 .83 4.67ZM3.46 9.36 6.1 12 3.46 14.64 .83 12ZM3.46 16.7 6.1 19.33 3.46 21.96 .83 19.33Z"/>
      <path d="M8 3.54H23V5.69H8ZM8 10.92H20.49V13.08H8ZM8 18.31H23V20.46H8Z"/>`,
    broadside: `<path fill="none" stroke="currentColor" stroke-width="1.55" d="M2 .96H22V23H2Z"/>
      <path fill="#ffe082" d="M5 4H19V6H5ZM7.5 7H16.5V8H7.5Z"/>
      <path d="M5 10H8.6V14H5ZM10.2 10H13.8V14H10.2ZM15.4 10H19V14H15.4ZM5 16H8.6V20H5ZM10.2 16H13.8V20H10.2ZM15.4 16H19V20H15.4Z"/>`
  };
  window.inkIcon = name => {
    if (typeof name !== 'string' || !Object.hasOwn(marks,name)) return '';
    const art = marks[name].replace(/>\s+</g,'><');
    const angle = name==='back' ? 180 : name==='up' ? -45 : 0;
    const turn = angle ? ` transform="rotate(${angle} 12 12)"` : '';
    return `<svg class="ink-mark" data-mark="${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill-rule="evenodd"${turn}>${art}</g></svg>`;
  };

  // Each little engraving has a resting impression and a single action.
  const {sin,cos,PI} = Math;
  const ease = x => .5 - .5*cos(PI*Math.max(0,Math.min(1,x)));
  const rotate = (el,a,x,y) => el.setAttribute('transform',`rotate(${a} ${x} ${y})`);
  const curve = (el,d) => el.setAttribute('d',d);

  const profile = `<path stroke="var(--paper)" stroke-width="1.36" paint-order="stroke" d="M.55 27.3Q5.38 22.19 2.1 15C-2.08 6.05 4.46 1.02 10.1 1.48 16 1.9 16.94 6.18 16.15 9.52L18.95 13.6Q19.7 14.46 16.98 14.77L17.18 15.95 15.19 16.48 17.13 16.89 16.3 18.23Q16.86 20.76 14.62 20.46L11.47 20.06Q10.5 23.47 14.63 26.48Z"/>
    <g fill="var(--relief)">
      <path d="M15.72 8.52Q13.5 8.24 10.69 10.4L15.34 9.58ZM12.5 11.05 15.38 10.53 14.77 12.1Z
        M3.12 12.1Q1.97 5.3 9.51 3.24Q4.77 5.56 3.12 12.1M4.43 10.77Q5.21 5.85 10.69 4.06Q6.75 6.16 4.43 10.77M7.95 6.95Q11.72 3.77 14.9 6Q11.9 5.38 7.95 6.95M6.07 14.94Q4.7 10.39 8.5 11.99Q6 11.89 6.07 14.94M10.96 19.78 7.25 17.1 10.14 20.94 10.5 23.87Z
        M4.18 25.83Q8.82 24.48 9.46 22.3L8.21 25.05Z"/>
    </g>`;
  // The beam carries the chains. The bowls pivot at the chain heads.
  const pan = (x,color)=>`<g transform="translate(${x} 8.5)">
    <g data-part>
      <path stroke="${pen}" stroke-width="var(--chain)" fill="none" d="M-5.91 11.52 0 0 5.91 11.52Z"/>
      <path fill="${gold}" d="M-.37 1H.37L.19 11H-.19Z"/>
      <circle r="1.38" fill="${gold}" stroke="${pen}" stroke-width=".68"/>
      <path fill="${color}" stroke="${pen}" stroke-width="var(--etch)" d="M-6.1 11.48H6.1C5.1 17.42-5.1 17.42-6.1 11.48Z"/>
      <path fill="#ffefbb" d="M-5 12.22Q-.4 12.72 4.91 12.22Q.28 13.58-5 12.22M-4.57 12.97Q-3.68 14.99-.8 15L-2.4 14.46Z"/>
    </g>
  </g>`;
  const cap = `<path fill="${pen}" d="M6.2 1H25.8Q28 1 27.69 3.33H26L25 5.11H7L6 3.33H4.31Q4 1 6.2 1Z"/>
    <path fill="var(--inlay)" d="M6 2.11H26L22 2.64H7.2ZM7 3.68H24.88L23.89 4.27H8Z"/>`;
  const bulb = `<path stroke="${pen}" stroke-width="var(--keyline)" fill="${vellum}" d="M7.72 4.49H24.28C24.33 12.24 18.03 12.23 17.51 16H14.49C13.97 12.23 7.67 12.24 7.72 4.49Z"/>
    <path fill="${gold}" d="M9.56 5.84Q9.5 10.2 14.83 13Q11.41 10.39 10.8 5.84ZM22.65 5.6Q22.42 9.33 18.82 11.92Q21.35 9.35 21.56 5.6Z"/>`;

  // The map die shows five up, three left and one right at rest.
  const pips = {
    1:[[0,0]], 3:[[-5,-5],[0,0],[5,5]], 4:[[-5,-5],[5,-5],[-5,5],[5,5]],
    5:[[-5,-5],[5,-5],[0,0],[-5,5],[5,5]],
    6:[[-5,-5],[5,-5],[-5,0],[5,0],[-5,5],[5,5]]
  };
  function face(n){
    const shade = n===3 || n===4;
    const color = n===5 ? 'var(--crown)' : shade ? 'var(--shade)' : vellum;
    const dots = pips[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${n===1?5.08:2.28}"/>`);
    return `<g data-part data-side="${n}">
      <path fill="${color}" stroke="${pen}" stroke-linejoin="round" stroke-width="var(--facet)"/>
      <g fill="${n===1?red:pen}">
        <path fill="${gold}" d="M-9-8.89H8.9L-8.4-8.1-9 8.95ZM9 8.91H-8.92L8.22 8.2 9-8.72Z"/>
        ${shade?'<path fill="none" stroke="var(--brass)" stroke-width=".4" d="M-8 3L-3 8M-8 5L-5 8M-8 7L-7 8M3-8L8-3M5-8L8-5M7-8L8-7"/>':''}
        ${dots.join('')}
        ${n===1?'<path fill="#ffcc7f" d="M-3.91.45Q-4.11-3.8 1.43-3.93Q-2.55-2.89-3.91.45Z"/>':''}
      </g></g>`;
  }

  const families = {
    Evidence: {
      art: `<g transform="translate(19.89 19.89) rotate(-45)">
          <path d="M-1.54-1H1.54V2Q3 2.5 2.05 4L2.74 11.6Q3.6 14.2 0 14.58T-2.74 11.6L-2.05 4Q-3 2.5-1.54 2Z" fill="${pen}"/>
          <path fill="var(--inlay)" d="M-2 2.48H2V3.45H-2ZM-2.05 11.6H2.05V12.6H-2.05ZM-1.48 10.91-1.09 4.14-.45 4.14-.6 11ZM1.42 11 .76 4.15 1.18 4.15Z"/>
        </g>
        <circle cx="12.35" cy="12.35" r="10.83" fill="${vellum}" ${rim}/>
        <circle cx="12.35" cy="12.35" r="9.18" stroke="${gold}" fill="none" stroke-width=".8"/>
        <path fill="${pen}" d="M3.18 11.98Q4.4 3.38 13.16 3.15Q5.49 4.72 3.18 11.98M21.5 12.98Q20.1 21.37 11 21.5Q19.16 19.85 21.5 12.98"/>
        <path fill="${gold}" d="M4.9 11Q5.92 6.21 10 5.27Q6.98 6.82 4.9 11"/>
        <g data-part fill="${red}">
          <path d="M11 12.14Q12.51 10.6 14.55 10.62 17.08 7.97 18.99 10L20.51 10.41 18.78 11.14Q16.48 15.3 11.9 14.54L6.65 17.62 8.85 14.41 5.03 13.59Z"/>
          <path data-part/><path data-part fill="#ffbf65"/>
          <circle cx="17.18" cy="10.38" r=".5" fill="#29100a"/>
        </g>`,
      pose([body,wing,feather],t){
        const flap = sin(t*2*PI)**2;
        const tip = 5.78+12.08*flap;
        body.setAttribute('transform',`translate(${-.88*sin(2*PI*t)} ${-.7*flap})`);
        curve(wing,`M10.9 13Q10.58 ${11.28+5*flap} ${8.51+1.65*flap} ${tip}Q13.65 ${tip+1.29-3*flap} 15.08 12.31Z`);
        curve(feather,`M11.9 11.87L${9.81+1.3*flap} ${tip+1.47-2.5*flap} 12.76 11.77Z`);
      }
    },
    Influence: {
      frame:'-2 -.98 35.4 35.4',
      art: [0,1,2].map(i=>`<g transform="translate(${.44+i*6.18} ${.85+i*1.55})">
        <g data-part fill="${['var(--sea)',red,pen][i]}" style="--relief:${i===1?'#ffdf95':vellum}">${profile}</g>
      </g>`).join(''),
      pose(heads,t){
        heads.forEach((head,i)=>{
          const p=(t-.17*(2-i))/.66;
          const nod=10.6*sin(PI*ease(p/.76))-2*sin(PI*ease((p-.62)/.38));
          rotate(head,nod,8.2,16);
        });
      }
    },
    Attention: {
      art: `<defs><clipPath id="attention-lid"><path data-part/></clipPath></defs>
        <g clip-path="url(#attention-lid)">
          <path fill="#fff2cf" d="M0 0H32V32H0Z"/>
          <path fill="#945525" d="M6 12Q2 17 6 23L1 17ZM7 12Q3 17 7 23Q4.6 17 7 12M26 12Q30 17 26 23L31 17ZM25 12Q29 17 25 23Q27.4 17 25 12"/>
          <g data-part>
            <circle r="7.13" stroke="#29140b" stroke-width="1.12" fill="#ee3811"/>
            <circle r="5.77" stroke="#8c1909" stroke-linecap="butt" stroke-dasharray=".6 .91" stroke-width="2.43" fill="none"/>
            <circle r="3.86" fill="#100907"/><circle cx="2.63" cy="-2.56" r="1.44" fill="white"/><circle cx="3.05" cy="-.07" r=".52" fill="white"/>
          </g>
        </g>
        <path data-part fill="${pen}"/><path data-part fill="${gold}"/>
        <path data-part fill="${pen}" fill-rule="nonzero"/>`,
      pose([clip,iris,rim,edge,lashes],t){
        // Sample the lid itself for every lash root, even as it closes.
        const blink=ease((t-.55)/.108)-ease((t-.665)/.187);
        const x=16-4.5*ease(t/.18)+8.6*ease((t-.31)/.18)-4.1*ease((t-.56)/.18);
        iris.setAttribute('transform',`translate(${x} ${17.48-.85*sin(PI*t)})`);
        const up=1.7+20.5*blink, down=33.5-11.3*blink;
        const arc=(a,b)=>`M1.82 17.5Q16 ${a} 30.18 17.5Q16 ${b} 1.82 17.5Z`;
        curve(clip,arc(up,down));
        curve(rim,`M.2 17.5Q16 ${up-5.4} 31.8 17.5Q16 ${down+3.38} .2 17.5Z${arc(up+.4*(1-blink),down-.55*(1-blink))}`);
        curve(edge,arc(up-8.3,up-6.86)+arc(down+6.32,down+5.2));
        let fringe='';
        for(let i=-4;i<=4;i++){
          const u=i*.184, x=16+14.18*u;
          const y=17.5+.5*(1-u*u)*(up-17.5)-.62;
          const long=i%2===0, width=long?1.01:.49;
          const dy=(long?6.62:4.11)*(1-2*blink)*(1-u*u*.46);
          fringe+=`M${x-width} ${y}L${x+u*5.14} ${y-dy} ${x+width} ${y}Z`;
        }
        curve(lashes,fringe);
      }
    },
    Value: {
      frame:'-.85 -.85 33.7 33.7',
      art: `<path fill="${pen}" d="M16 .53 18 3.64 17.18 6.3 17.69 23.89 19 26.63 22.1 27.8 23.65 30.93H8.35L9.9 27.8 13 26.63 14.31 23.89 14.82 6.3 14 3.64Z"/>
        <path fill="var(--inlay)" d="M15.8 11.69 16.21 23.94H15.15ZM10 29.44H22L20.87 28.5H11.13ZM14.8 25H17.2L17.9 26H14.1Z"/>
        <g data-part>
          <path fill="${pen}" d="M1.4 7Q2.68 5.72 4.55 6.24 10 7.7 16 5 22 7.7 27.45 6.24 29.32 5.72 30.6 7 26.32 10.66 16 8 5.68 10.66 1.4 7Z"/>
          <path fill="var(--inlay)" d="M4 7.2Q9 8.19 16 6.5 23 8.19 28 7.2 23 9 16 7.24 9 9 4 7.2"/>
          ${pan(7,'var(--sea)')}${pan(25,red)}
        </g>
        <circle cx="16" cy="7.45" r="2.76" fill="${gold}" stroke="${pen}" stroke-width=".93"/>
        <circle cx="16" cy="7.45" r="1.79" fill="${red}"/>
        <circle cx="15.48" cy="6.78" r=".66" fill="#fff5d6"/>`,
      pose([beam,left,right],t){
        const tilt=12-30*ease(t/.35)+33*ease((t-.35)/.38)-3*ease((t-.73)/.27);
        const sway=2.34*sin(t*4*PI)*sin(t*PI);
        rotate(beam,tilt,16,7.45);
        rotate(left,-tilt+sway,0,0);
        rotate(right,-tilt-sway,0,0);
      }
    },
    Time: {
      art: `<g data-part>
        ${bulb}${cap}<g transform="rotate(180 16 16)">${bulb}${cap}</g>
        <path fill="${vellum}" d="M14.95 14.52H17.05V17.48H14.95Z"/>
        <g fill="${red}"><path data-part/><path data-part/><path data-part/></g>
      </g>`,
      pose([glass,lower,upper,stream],t){
        // Turn the full bulb over, then drain it. The two caps and bulbs
        // are rotational twins, so the final pose is the first impression.
        const turn=ease(t/.418);
        const flow=ease((t-.37)/.53), heap=ease((t-.475)/.525);
        glass.setAttribute('transform',`translate(16 16) rotate(${180*turn}) scale(${1-.185*Math.abs(sin(2*PI*turn))-.075*sin(PI*turn)**2}) translate(-16 -16)`);
        const dune=(level,tip)=>{
          const radius=6.13*Math.sqrt(level)*(1-.3*(1-level)*tip);
          const base=26.5-(1-level)*tip*8.75;
          const top=base-(7.95-1.1*tip)*Math.sqrt(level);
          return `M${16-radius} ${base}Q${16-radius*.94} ${base-level*3.8} 16 ${top}Q${16+radius*.94} ${base-level*3.8} ${16+radius} ${base}Z`;
        };
        curve(lower,dune(1-flow,turn));
        upper.setAttribute('transform','rotate(180 16 16)');
        curve(upper,dune(heap,0));
        // In bulb coordinates the receiving pile grows towards +y.
        const start=26.5-8.75*flow-2.2*(1-flow);
        const end=17.7-12.2*ease((t-.377)/.108)+7.62*Math.sqrt(heap);
        stream.setAttribute('opacity',ease((t-.373)/.047)-ease((t-.897)/.07));
        curve(stream,`M15.38 ${start}H16.62L16.39 ${end}H15.61Z`);
      }
    },
    Chance: {
      art: [1,3,6,4,5].map(face).join(''),
      pose(sides,t){
        const yaw = .63 + 2*PI*ease(t);
        const lift = sin(PI*t)**2, pitch = .54 + .183*sin(2*PI*t)*lift;
        const s = sin(pitch), c = cos(pitch), size = .91 - .09*lift;
        function project(face,a,b,d,e,x,y){
          const originX = 16+x*size, originY = 16-1.08*lift+y*size;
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
    print.svg = `<svg class="family-mark" data-family="${family}" viewBox="${print.frame||'0 0 32 32'}" fill-rule="evenodd" aria-hidden="true" focusable="false">${mark.innerHTML}</svg>`;
  }
  // A filter, an open story and a print can all contain different blinks.
  let impression=0;
  window.familyIcon = family=>{
    if(!Object.hasOwn(families,family)) return '';
    const {svg}=families[family];
    return family==='Attention'?svg.replaceAll('attention-lid','attention-lid-'+(++impression)):svg;
  };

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
    const link = e.target.closest('a, button, .family-title');
    if(!link || (e.relatedTarget instanceof Node && link.contains(e.relatedTarget))) return;
    play(link.querySelector('.family-mark'));
  }
  document.addEventListener('pointerover',gesture);
  document.addEventListener('focusin',gesture);

  // A single, spaced-out pass over the six primary labels on arrival.
  let cue;
  function introduce(scope=document.querySelector('main')){
    clearTimeout(cue);
    if(!enabled) return;
    const visible=selector=>[...scope.querySelectorAll(selector)].filter(el=>el.getClientRects().length);
    const queue=visible('.wall-topics .family-mark');
    if(!queue.length) queue.push(...visible('.family-mark').slice(0,6));
    function next(){
      if(document.querySelector('dialog[open]') && !scope.matches('dialog[open]')) return;
      const mark = queue.shift();
      if(!mark?.isConnected) return;
      const {top,bottom} = mark.getBoundingClientRect();
      if(!active.size && bottom>0 && top<innerHeight) play(mark);
      if(queue.length) cue = setTimeout(next,1350);
    }
    if(queue.length) cue = setTimeout(next,scope.matches('dialog')?270:880);
  }
  document.addEventListener('family-sheet-open',e=>introduce(e.target));
  new MutationObserver(()=>introduce()).observe(document.querySelector('main'),{childList:true});

  // The lid is also the pupil's clip. Blink by drawing the two lids together
  // along a shallow curve, preserving the round pupil and its catchlight.
  function watch(seal){
    const lashes=seal.querySelector('.lashes'), lid=seal.querySelector('.lid');
    const glint=seal.querySelector('.glint'), gaze=seal.querySelector('.gaze');
    const aperture=seal.querySelector('clipPath path'), hatching=seal.querySelector('.hatching');
    const shadow=seal.querySelector('.lid-shadow'), cut=seal.querySelector('.lid-cut');
    let x=0, y=0, targetX=0, targetY=0, lift=0;
    let blinkTimer, returnTimer, blinkStart, frame, last=0;
    const pointAt=(x,y)=>Math.round(x*10)/10+' '+Math.round(y*10)/10;
    // On the small seal each rim is a quadratic. Sample that very same
    // curve for the roots of the crown and both ends of every engraved line.
    function eyelids(closed){
      const open=1-closed, seam=closed*(7+.1*lift);
      const top=seam+open*(-24+(lift<0 ? .34 : .58)*lift);
      const bottom=seam+open*(24+.22*lift);
      const arch=(r,h)=>'M'+(51-r)+' 48Q'+pointAt(51,48+2*h)+' '+(51+r)+' 48';
      const almond=(r,a,b)=>arch(r,a)+'Q'+pointAt(51,48+2*b)+' '+(51-r)+' 48Z';
      aperture.setAttribute('d',almond(44,top,bottom));
      lid.setAttribute('d',almond(49,top-5,bottom+4));
      cut.setAttribute('d',arch(47,bottom+2));
      shadow.setAttribute('d',almond(44,top,top+5*open));

      // Five long lashes, with shorter cuts between. The fan turns over
      // with the lid and foreshortens as it rolls through the horizontal.
      let crown='';
      for(let i=-4;i<=4;i++){
        const t=.174*i, fine=i%2!==0, u=51+49*t;
        const root=h=>48+(top-4)*(1-h*h);
        const v=root(t), w=fine?1.2:3.05-.75*t*t;
        const length=(fine?10:18)*(1-.4*t*t)*(1+.012*Math.min(0,lift));
        const dx=length*(1.3*t+.04), dy=length*(-1+1.96*closed);
        const bow=u+.33*dx, mid=v+.48*dy;
        crown+='M'+pointAt(u-w,root(t-w/49))+'Q'+pointAt(bow-.45*w,mid)+' '+pointAt(u+dx,Math.max(1,v+dy))
          +'Q'+pointAt(bow+.45*w,mid)+' '+pointAt(u+w,root(t+w/49))+'Z';
      }
      lashes.setAttribute('d',crown);
      let lines='';
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const a=35-i*3.8, u=51+side*a, depth=1-(a/44)**2;
        const start=48+top*depth, end=48+bottom*depth, mid=(start+end)/2;
        const bow=u+side*(end-start)*.35, width=side*(2.6-i*.46)*open;
        lines+='M'+pointAt(u,start)+'Q'+pointAt(bow+width,mid)+' '+pointAt(u,end)
          +'Q'+pointAt(bow-width,mid)+' '+pointAt(u,start)+'Z';
      }
      hatching.setAttribute('d',lines);
    }
    function look(){
      // Project the turning disc along its direction of travel. The pinlight
      // on the cornea moves less than the pigment underneath it.
      const a=x/34, b=y/26, k=1/(1+Math.sqrt(1-a*a-b*b));
      const turn=[1-k*a*a,-k*a*b,-k*a*b,1-k*b*b].map(v=>v.toFixed(4)).join(' ');
      gaze.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${turn} 0 0)`);
      glint.setAttribute('transform','translate('+pointAt(6.6-x*.1,-6.6-y*.18)+')');
    }
    function tick(now){
      frame=null;
      const dt=Math.max(0,Math.min(now-last,40)), mix=1-Math.exp(-dt/42);
      last=now;
      x+=mix*(targetX-x);
      y+=mix*(targetY-y);
      const prior=lift;
      lift+=(1-Math.exp(-dt/24))*(y-lift);
      const moving=Math.hypot(targetX-x,targetY-y,y-lift)>.05;
      if(!moving){x=targetX;lift=y=targetY}
      look();
      if(blinkStart!==null){
        const elapsed=now-blinkStart;
        eyelids(ease(elapsed/94)-ease((elapsed-120)/148));
        if(elapsed>=268) blinkStart=null;
      } else if(prior!==lift) eyelids(0);
      if(moving || blinkStart!==null) frame=requestAnimationFrame(tick);
    }
    function wake(){
      if(frame!=null) return;
      last=performance.now()-8;
      frame=requestAnimationFrame(tick);
    }
    function aim(dx,dy){
      targetX=dx;
      targetY=dy;
      wake();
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
        wake();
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
      x=y=targetX=targetY=lift=0;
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
