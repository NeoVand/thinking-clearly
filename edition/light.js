// The print stays still. Two trains of crests catch the sun at different angles.
// Only the patch of water below the sun needs a drawing surface.
;(() => {
  const vertex = `
    attribute vec2 corner;
    varying vec2 water;
    void main(){
      water = vec2(corner.x, 0.5-0.5*corner.y);
      gl_Position = vec4(corner,0.,1.);
    }`;
  const fragment = `
    precision highp float;
    varying vec2 water;
    uniform float time;
    uniform float rows;
    uniform float night;

    float light(vec2 p, float t) {
      // A ridge travels towards shore. Cross-ripples break it into short,
      // tapered strokes reminiscent of the cuts across the wood block.
      float swell = sin(p.y*1.87 + p.x*.67 - t*.76);
      float crest = p.y + .17*swell + .11*sin(p.x*2.4 + p.y*.8 + t*.62) - t*.31;
      float band = abs(sin(3.141593*crest));
      float crosswave = .54*sin(p.x*3.2 + p.y*2.3 + t*1.4)
                      + .32*sin(p.x*5.7 - p.y*1.6 - t*.94)
                      + .14*sin(p.x*12.3 + p.y*4.3 - t*2.1);
      float peak = smoothstep(-.17,.68,crosswave);
      return peak * (1. - smoothstep(.09, .33 + .57*peak, band));
    }
    void main(){
      float depth = water.y;
      float x = water.x + .04*sin(15.*depth-time*.62);
      // Horizontal spacing and the width of the reflection grow with depth.
      vec2 p = vec2(x * (10.-3.6*depth), rows*log(1.+1.6*depth));
      float ridge = light(p,time) + .53*light(p*vec2(-1.37,1.57)+2.34,time*1.19);
      // The moon's reflection is narrower. Its horizon is also a little
      // lower in the plate (71.7%, compared with 70% in daylight).
      float reflection = 1. - smoothstep(.17, .73+.22*depth, abs(x)*(1.+.38*night));
      float mask = reflection * smoothstep(0.,.08,depth-.059*night);
      float flash = min(1.,1.19*ridge*mask);
      float shine = smoothstep(.12,.86,flash);
      vec3 sun = mix(vec3(1.,.56,.06),vec3(1.,.98,.77),shine);
      // A narrow glimmer of brass at the center, silver-blue at the edges.
      vec3 moon = mix(vec3(1.,.79,.41),vec3(.28,.66,.93),smoothstep(.03,.33,abs(x)));
      moon = mix(moon,vec3(.88,.98,1.),shine);
      float alpha = (.94-.26*night)*flash;
      gl_FragColor = vec4(mix(sun,moon,night)*alpha,alpha);
    }`;

  function renderer(canvas){
    const gl = canvas.getContext('webgl',{
      alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'
    });
    if(!gl) return null; // The engraving already includes the full reflection.
    const program = gl.createProgram();
    for (const [stage,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader = gl.createShader(stage);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    const position = gl.getAttribLocation(program,'corner');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const time = gl.getUniformLocation(program,'time');
    const rows = gl.getUniformLocation(program,'rows');
    const night = gl.getUniformLocation(program,'night');
    const palette = ()=>gl.uniform1f(night,document.documentElement.dataset.theme==='dark'?1:0);
    palette();
    return {
      palette,
      size(width,height){
        canvas.width = Math.ceil(Math.min(width*devicePixelRatio,1024));
        canvas.height = Math.ceil(Math.min(height*devicePixelRatio,220));
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform1f(rows,Math.min(17,Math.max(4,height*.18)));
      },
      draw(seconds){
        gl.uniform1f(time,seconds);
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
    };
  }

  const main = document.querySelector('main');
  const dialog = document.querySelector('dialog');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const print = matchMedia('print');
  const canvas = document.createElement('canvas');
  canvas.className = 'sun-path';
  canvas.setAttribute('aria-hidden','true');
  let ink, picture, visible = false, lost = false;
  let frame, timer, last = 0, elapsed = 0;
  const resize = new ResizeObserver(([entry])=>{
    const {width,height} = entry.contentRect;
    if(!canvas.isConnected || !width || !height) return;
    // Resizing a canvas clears the buffer. Paint in the same frame so that
    // rotating a tablet never reveals an unlit strip between passes.
    ink.size(width,height);
    ink.draw(elapsed*.0015);
    if(frame==null) frame = requestAnimationFrame(paint);
  });
  const inView = new IntersectionObserver(entries=>{
    visible = entries[entries.length-1].isIntersecting;
    sync();
  });

  // Twenty small frames a second, without waking for every display refresh.
  function paint(now){
    elapsed += Math.min(90,now-last);
    last = now;
    ink.draw(elapsed*.0015);
    timer = setTimeout(()=>{frame = requestAnimationFrame(paint)},40);
  }
  function sync(){
    const current = main.querySelector('.sea-stack .seascape');
    if(picture !== current){
      visible = false;
      inView.disconnect();
      picture?.removeEventListener('load',sync);
      picture = current;
      if(picture){
        picture.addEventListener('load',sync);
        inView.observe(picture);
      }
    }
    const active = picture?.naturalWidth && visible && !lost && !document.hidden &&
      !dialog.open && !reduce.matches && !print.matches && document.documentElement.dataset.motion==='on';
    if(!active){
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = null;
      resize.disconnect();
      canvas.remove();
      return;
    }
    if(canvas.isConnected) return;
    if(ink===undefined) ink = renderer(canvas);
    if(!ink) return;
    picture.parentElement.append(canvas);
    resize.observe(canvas);
    last = performance.now();
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    lost = true;
    sync();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    lost = false;
    ink = undefined;
    sync();
  });
  new MutationObserver(sync).observe(main,{childList:true});
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  new MutationObserver(()=>ink?.palette()).observe(document.documentElement,{attributeFilter:['data-theme']});
  for(const media of [reduce,print]) media.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
