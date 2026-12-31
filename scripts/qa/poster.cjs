// Four by four portraits per chapter, with selectable captions and live
// links to the articles. A1 paper has more height than the web cover.
const fs=require('node:fs'),path=require('node:path');
const {familyNames,perFamily,ideaCount}=require('./catalogue.cjs');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
process.chdir(path.resolve(__dirname,'../..'));
fs.mkdirSync('output',{recursive:true});
const stylesheet=`
 @page{size:594mm 841mm;margin:0}
 *{box-sizing:border-box}
 html,body{width:594mm;height:840.8mm;margin:0}
 body{--ink:#23170e;--red:#ab2d12;--paper:#fff5de;display:flex;flex-direction:column;
   padding:19px 24px 0;background:var(--paper) no-repeat 0 0/100% 100%;color:var(--ink);font:475 12px/1.13 News,Georgia,serif;
   letter-spacing:-.01em;print-color-adjust:exact}
 img{display:block;object-fit:contain}
 a{color:inherit;text-decoration:none}
 h1,h2,h3,p,figure{margin:0}
 header,.brand,.heading p,footer{display:flex;align-items:center}
 header{justify-content:space-evenly;position:relative;text-align:center}
 header>img{height:158px;width:29%}
 .brand{justify-content:center;gap:18px;font:italic 750 95px/1 Print,Georgia;letter-spacing:-.042em;word-spacing:.04em}
 .brand svg{width:132px;margin-top:-14px}
 h1{margin-top:13px;font:italic 750 37px/1.05 News,Georgia;letter-spacing:-.016em;color:var(--red)}
 section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:18px 23px;flex:1;min-height:0;margin:12px 0}
 main{display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0}
 .heading h2 img{width:100%;height:138px}
 .heading p{justify-content:center;font:italic 750 27px/1.1 News,Georgia;color:var(--red);letter-spacing:-.02em;gap:17px;margin:4px 0 6px}
 .heading p img{width:24%;height:26px}
 .heading p img:first-child{transform:scaleX(-1)}
 article{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));gap:10px 4px;min-height:0}
 article a{display:block;min-height:0}
 figure{display:grid;grid-template-rows:minmax(0,1fr) 65px;height:100%;text-align:center}
 figure img{width:100%;height:100%;min-height:0}
 figcaption{display:grid;grid-template-rows:34px 28px;gap:3px;align-items:center}
 h3{font:720 16px/1.03 Print,Georgia;letter-spacing:-.024em;word-spacing:.06em;text-wrap:balance}
 figcaption p{text-wrap:balance;font-optical-sizing:none;letter-spacing:-.024em;word-spacing:.045em;margin-inline:1px}
 footer{gap:22px;justify-content:space-between;align-items:start;padding:9px 0 20px}
 footer p{width:calc((100% - 110px)/6);font:italic 670 21px/1.1 News,Georgia;text-align:center;text-wrap:balance}
 footer b{font:800 19px/1 AlegreyaSC,Georgia;color:var(--red);display:block;margin-bottom:6px}
 footer img{width:82%;height:29px;margin:0 auto 6px}
`;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:2245,height:3179},reducedMotion:'reduce'});
  await p.goto('http://127.0.0.1:'+(process.env.EDITION_PORT||'4179')+'/#posters');
  await p.evaluate(async css=>{
   const medallion=document.querySelector('.brand').innerHTML;
   const fonts=Array.from(document.styleSheets[0].cssRules).filter(r=>r.type===5).map(r=>r.cssText).join('\n');
   const prompts=['Which fact would change my mind?','How many independent opinions are here?','What would I think if I saw this first?','What else could I do with the money?','How long did it take last time?','How many chances did it have to happen?'];
   const home='https://neovand.github.io/thinking-clearly/';
   const cut=(path,alt='')=>'<img src="art/'+path+'.webp" alt="'+escapeText(alt)+'">';
   const story=e=>{
     const art=e.id==='inattentional-blindness'?'A whale breaches beside a small lighthouse.':window.folioArt[e.plate]||e.art;
     return `<a href="${home}#posters/${e.slug}"><figure>${cut(window.posterPortrait(e),art)}
        <figcaption><h3>${escapeText(e.name)}</h3><p>${escapeText(e.line)}</p></figcaption></figure></a>`;
   };
   const chapter=(g,i)=>{
     const flourish=cut('print-house/ornament-'+i);
     return `<main><div class="heading"><h2>${cut('frontispieces/'+g.id+'-day',g.family)}</h2>
       <p>${flourish}${g.prompt}${flourish}</p></div><article>${g.articles.map(story).join('')}</article></main>`;
   };
   const html=`<header>${cut('ornaments/ship')}<div><a class="brand" href="${home}">${medallion}</a>
     <h1>An illustrated guide to ${atlas.length} thinking traps</h1></div>${cut('ornaments/lighthouse')}</header>
    <section>${sections.map(chapter).join('')}</section>
    <footer>${prompts.map((text,i)=>`<p>${cut('print-house/ornament-'+i)}<b>${sections[i].family}</b>${text}</p>`).join('')}</footer>`;
   document.title='Second Look — How we fool ourselves';
   document.querySelectorAll('link[rel="stylesheet"]').forEach(s=>s.remove());
   const style=document.createElement('style');
   style.textContent=fonts+css;
   document.head.appendChild(style);
   document.body.innerHTML=html;
   // Chromium can drop CSS blend modes when printing. Pre-ink each image
   // on the same paper as the page while keeping all caption text live.
   const paper=new Image(),sheet=document.createElement('canvas');
   paper.src='art/ornaments/paper.webp';
   await paper.decode();
   const ctx=sheet.getContext('2d',{alpha:false});
   const grain=ctx.createPattern(paper,'repeat');
   const stock=getComputedStyle(document.body).getPropertyValue('--paper');
   const press=(width,height,source)=>{
     sheet.width=width;sheet.height=height;
     ctx.fillStyle=stock;ctx.fillRect(0,0,width,height);
     ctx.globalCompositeOperation='multiply';
     ctx.globalAlpha=.62;ctx.fillStyle=grain;ctx.fillRect(0,0,width,height);
     ctx.globalAlpha=1;
     if(source)ctx.drawImage(source,0,0,width,height);
     return sheet.toDataURL('image/jpeg',.95);
   };
   document.body.style.backgroundImage='url('+press(document.body.offsetWidth,document.body.offsetHeight)+')';
   for(const pic of document.images){
     await pic.decode();
     pic.src=press(pic.naturalWidth,pic.naturalHeight,pic);
     await pic.decode();
   }
   await document.fonts.ready;
  },stylesheet);
  await p.emulateMedia({media:'print'});
  const counts=await p.evaluate(()=>{
    const bad=[],sizes=[],plates=[];
    for(const figure of document.querySelectorAll('figure')){
      const h=figure.querySelector('h3'),cut=figure.querySelector('img');
      const ratio=cut.naturalWidth/cut.naturalHeight;
      // Measure the visible illustration itself, excluding any space around
      // the contained image. A text change must not crowd out the artwork.
      const height=Math.min(cut.clientHeight,cut.clientWidth/ratio);
      plates.push(height);
      for(const [el,limit] of [[h,13],[figure.querySelector('p'),9]]){
        let size=parseFloat(getComputedStyle(el).fontSize);
        const fits=()=>el.scrollWidth<=el.clientWidth&&el.getBoundingClientRect().height<=parseFloat(getComputedStyle(el).lineHeight)*2+.6;
        while(!fits()&&size>limit){
          size=Math.max(limit,size-.25);
          el.style.fontSize=size+'px';
        }
        if(!fits()||(el!==h&&el.offsetHeight<=parseFloat(getComputedStyle(el).lineHeight)+1))bad.push(h.textContent);
        if(el!==h)sizes.push(size);
      }
    }
    const chapters=Array.from(document.querySelectorAll('main article'),el=>el.querySelectorAll('figure').length);
    const cuts=new Set(Array.from(document.querySelectorAll('figure img'),el=>el.src)).size;
    return {cuts,chapters,minPortrait:Math.min(...plates),minCaption:Math.min(...sizes),overflow:bad,footer:document.querySelector('footer').getBoundingClientRect().bottom};
  });
  console.log(counts);
  if(counts.cuts!==ideaCount||counts.chapters.length!==familyNames.length||counts.chapters.some(n=>n!==perFamily)||
     counts.minPortrait<215||counts.overflow.length||counts.footer>3178)throw Error('Inspect the poster before release');
  const pdf=await p.pdf({path:'output/Second-Look-Poster.pdf',printBackground:true,preferCSSPageSize:true,tagged:true});
  if(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length!==1)throw Error('Expected a single A1 print');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
