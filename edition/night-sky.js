;(() => {
  const root = document.documentElement;
  const main = document.querySelector('main');
  const arc = (n,fn)=>Array.from({length:n},(_,i)=>fn(i,i*2*Math.PI/n)).join('');
  const xy = (x,y)=>x.toFixed(1)+' '+y.toFixed(1);
  const polar = (a,r,h=r)=>xy(Math.cos(a)*r,Math.sin(a)*h);
  const star = (r)=>arc(8,(i,a)=>{
    const side=i%2?r*.49:r;
    return (i?'L':'M')+polar(a,side)+' '+polar(a+Math.PI/8,r*.19);
  })+'Z';

  // Follow the printed stars around the ring. Each points to its own family.
  function dial(){
    const stars = [[220,240],[828,240],[182,351],[866,351],[220,460],[828,460]];
    return '<g class="night-dial">'+stars.map(([x,y],index)=>
      '<g transform="translate('+x+' '+y+')"><g class="north-star guiding-star-'+index+'">'+
        '<path d="'+star(24)+'" fill="#f7c377"/><path d="'+star(15)+'" fill="#ffecad"/>'+
        '<circle class="stone" r="4.5"/></g></g>'
    ).join('')+'</g>';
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
    main.querySelector('.compass').insertAdjacentHTML('afterbegin',chart);
  }
  const observer=new MutationObserver(sync);
  observer.observe(main,{childList:true});
  observer.observe(root,{attributes:true,attributeFilter:['data-theme']});
  sync();
})();
