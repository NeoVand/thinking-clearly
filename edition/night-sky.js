// The astrolabe is registered to the original 1050 × 700 engraving. The
// existing movable eye, aperture, catchlight and lids stay in place.
;(() => {
  const root = document.documentElement;
  const main = document.querySelector('main');
  const arc = (n,fn)=>Array.from({length:n},(_,i)=>fn(i,i*2*Math.PI/n)).join('');
  const xy = (x,y)=>x.toFixed(1)+' '+y.toFixed(1);
  const polar = (a,r,h=r)=>xy(Math.cos(a)*r,Math.sin(a)*h);
  const ring = (r,width,ink='url(#brass)')=>`<circle r="${r}" fill="none" stroke="${ink}" stroke-width="${width}"/>`;
  const star = (r)=>arc(8,(i,a)=>{
    const side=i%2?r*.49:r;
    return (i?'L':'M')+polar(a,side)+' '+polar(a+Math.PI/8,r*.19);
  })+'Z';

  function dial(){
    // Alternate high points and short burrs, like a wheel cut by hand.
    const rays = arc(160,(i,a)=>{
      const tip=(i%5? .79 : .99) - .065*Math.sin(27*i)**2;
      const point=polar(a,480*tip,310*tip);
      const w=i%5?.007:.013;
      return 'M'+polar(a-w,235,129)+'L'+point+' '+polar(a+w,235,129)+'Z';
    });
    const hatching = arc(240,(i,a)=>{
      const tip=.84-.14*Math.sin(i*3.29)**2;
      return 'M'+polar(a,176,125)+'L'+polar(a,538*tip,354*tip);
    });
    const notches = arc(180,(i,a)=>{
      const inset=i%15 ? (i%5 ? 276:267):261;
      return 'M'+polar(a-.004,284)+'L'+polar(a,inset)+' '+polar(a+.004,284)+'Z';
    });
    const lashes = arc(61,i=>{
      const t=(i-30)/31, x=t*315, y=5+101*(1-t*t);
      const dl=(1-t*t)*(19+24*Math.sin(i*13.17)**2);
      return 'M'+xy(x-6,y)+'Q'+xy(x-3+dl*t*.3,y+dl*.48)+' '+xy(x+dl*t*.89,y+dl)
        +'Q'+xy(x+3+dl*t*.3,y+dl*.48)+' '+xy(x+6,y)+'Z';
    });
    const lines = arc(7,i=>{
      const x=348-i*4;
      return 'M'+xy(-x,5)+'Q'+xy(0,-390+i*9.3)+' '+xy(x,5)+'Q'+xy(0,244-i*5.9)+' '+xy(-x,5);
    });
    // Each stone on the orbital ring points toward its own family on the map.
    const stones = [211,-31,180,0,149,31].map((angle,index)=>{
      const a=angle*Math.PI/180;
      return `<g transform="translate(${polar(a,442,340)})">
        <g class="north-star guiding-star-${index}">
          <path d="${star(39)}" fill="url(#brass)"/>
          <circle r="9" stroke="#ffe7a0" stroke-width="2.5" fill="#0d2c36"/>
          <circle class="stone" r="5.2" fill="#f37c48"/>
        </g>
      </g>`;
    }).join('');
    return `<g class="night-dial" transform="translate(524 350)">
      <defs>
        <linearGradient id="brass" x1="0" y1="0" x2=".21" y2="1">
          <stop stop-color="#ffd477"/><stop offset=".23" stop-color="#c3833b"/>
          <stop offset=".55" stop-color="#fff4b7"/><stop offset=".8" stop-color="#bd7f3b"/>
          <stop offset="1" stop-color="#ffe296"/>
        </linearGradient>
        <radialGradient id="blue-enamel">
          <stop stop-color="#33888b"/><stop offset=".64" stop-color="#105661"/>
          <stop offset=".91" stop-color="#0b303d"/><stop offset="1" stop-color="#0a1c2a"/>
        </radialGradient>
        <radialGradient id="ivory">
          <stop stop-color="#fffbea"/><stop offset=".64" stop-color="#fff2d1"/>
          <stop offset="1" stop-color="#cca866"/>
        </radialGradient>
      </defs>
      <circle r="290" fill="url(#blue-enamel)"/>
      <path class="night-burin" d="${hatching}" fill="none" stroke="#73d5cc" stroke-width="1.25" opacity=".78"/>
      <path d="${rays}" fill="url(#brass)"/>
      <circle r="273" stroke="#0c2934" stroke-width="25" fill="none"/>
      ${ring(258,2)}${ring(263,1.1)}${ring(284,3.4)}${ring(293,1.25)}
      <path class="night-burin" d="${notches}" fill="#ffe3a1"/>
      ${[-21,21].map(a=>`<g transform="rotate(${a})" fill="none" stroke="url(#brass)">
         <ellipse rx="475" ry="117" stroke-width="2.7"/>
         <ellipse rx="484" ry="126" stroke-width="1.7" stroke-dasharray="1 8" stroke-linecap="round"/>
      </g>`).join('')}
      ${[1,-1].map(sign=>`<g transform="scale(${sign})">
        <path d="M-38 -292L0 -304 38 -292 0 -251Z" fill="#081624"/>
        <path d="${star(44)}" transform="translate(0 -290)" fill="url(#brass)"/>
        <g transform="translate(-295 -128)">
          <circle r="32" fill="#081624"/>
          <path fill="url(#brass)" d="M12 -24A27 27 0 1 0 12 24A31 31 0 0 1 12 -24Z"/>
          <path fill="#fff1c9" d="${star(11)}" transform="translate(12 0)"/>
        </g>
      </g>`).join('')}
      ${stones}
      <path d="M-356 5Q0-402 356 5Q0 258-356 5" fill="#081624" stroke="url(#brass)" stroke-width="4"/>
      <path class="night-burin" d="${lines}" fill="none" stroke="url(#brass)" stroke-width="2.6"/>
      <path class="night-burin" d="${lashes}" fill="url(#brass)"/>
    </g>`;
  }

  function atlas(){
    // A sparse plate of pinpricks. Each of the three inks is a single path.
    const points=['','',''];
    let seed=1962;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<540;i++){
      const x=random(), y=random();
      // Reserve generous blank margins around the two columns of type.
      if(Math.abs(x-.5)>.162 && Math.abs(x-.5)<.34 && y>.075 && y<.93)continue;
      const r=random()>.84?1.27:.68;
      points[i%3]+='M'+xy(x*1440,y*840)+'h.1';
      if(r>1)points[i%3]+='l1 1';
    }
    const traces=[
      [[492,78],[536,26],[581,53],[639,18],[662,36]],
      [[782,18],[840,54],[886,23],[942,45],[991,23]],
      [[427,765],[510,723],[542,754],[592,728]],
      [[851,726],[891,758],[924,735],[1018,772]]
    ];
    return `<svg class="star-atlas" aria-hidden="true" viewBox="0 0 1440 840" preserveAspectRatio="none">
      ${points.map((d,i)=>`<path d="${d}" stroke="${['#a3dcd1','#edb765','#ffe7ae'][i]}" opacity="${[.58,.6,.7][i]}" stroke-linecap="round" stroke-width="${[1,1.4,1.8][i]}"/>`).join('')}
      ${traces.map((trace,i)=>`<g class="star-trace">
        <path d="M${trace.map(p=>xy(...p)).join('L')}" fill="none" stroke="#e4bc7e" stroke-width=".83" opacity=".5"/>
        ${trace.map(([x,y],j)=>`<g transform="translate(${x} ${y})">${j===1?
            `<path class="beacon" style="--offset:-${i*2.3}s" fill="#ffe6a0" d="${star(8)}"/>`:
            '<circle fill="#9cded5" r="2"/>'}</g>`).join('')}
      </g>`).join('')}
    </svg>`;
  }

  let plate, chart;
  // The water is laid across the full page, but the moon must hold its
  // proportions. Reuse the image the browser selected, including blob URLs.
  function moonrise(pic){
    if(root.dataset.theme!=='dark' || !pic?.complete || !pic.naturalWidth) return;
    const stack=pic.parentElement;
    stack.style.setProperty('--moon-plate','url("'+pic.currentSrc+'")');
    stack.classList.add('moon-risen');
  }
  main.addEventListener('load',event=>{
    if(event.target.matches('.sea-stack .seascape')) moonrise(event.target);
  },true);
  function sync(){
    if(root.dataset.theme!=='dark')return;
    moonrise(main.querySelector('.sea-stack .seascape'));
    const lens=main.querySelector('.sun-eye .lens');
    if(!lens||lens.querySelector('.night-dial'))return;
    plate ||= dial();
    chart ||= atlas();
    lens.querySelector('defs').insertAdjacentHTML('afterend',plate);
    lens.querySelector('[clip-path]').insertAdjacentHTML('afterbegin',
      '<rect class="night-sclera" x="207" y="170" width="635" height="324" fill="url(#ivory)"/>');
    main.querySelector('.compass').insertAdjacentHTML('afterbegin',chart);
  }
  const observer=new MutationObserver(sync);
  observer.observe(main,{childList:true});
  observer.observe(root,{attributes:true,attributeFilter:['data-theme']});
  sync();
})();
