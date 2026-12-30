// Render a single large reading proof from the same gallery records and fonts.
const fs=require('node:fs'), path=require('node:path');
const {familyNames,perFamily,ideaCount}=require('./catalogue.cjs');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
process.chdir(path.resolve(__dirname,'../..'));
fs.mkdirSync('output',{recursive:true});
const stylesheet=`
 @page{size:594mm 841mm;margin:0}
 *{box-sizing:border-box}
 html,body{width:594mm;height:840.8mm;margin:0}
 body{display:flex;flex-direction:column;gap:34px;padding:54px 52px 39px;background:#fcf8e9;color:#191713;font:465 16px/1.25 DM,sans-serif;letter-spacing:-.018em;print-color-adjust:exact}
 article{display:grid;grid-auto-rows:1fr;min-height:0}
 section{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:24px;flex:1;min-height:0}
 main{display:grid;grid-template-rows:auto 1fr;min-height:0}
 h1,h2,h3,p{margin:0;text-wrap:pretty}
 h1,h2,h3{font-family:Print,Georgia,serif;letter-spacing:-.04em;line-height:1.02;font-weight:690}
 header,footer,figure,.wordmark,aside{display:flex;align-items:center}
 header,footer{justify-content:space-between}
 header{padding-bottom:32px;border-bottom:4px solid}
 .wordmark{font:750 43px/1 Print,serif;letter-spacing:-.048em;gap:12px}
 .wordmark svg{width:72px;margin-top:-10px}
 h1{font-size:108px;text-align:center;letter-spacing:-.035em;word-spacing:.12em;font-variation-settings:"opsz" 45}
 aside{gap:15px;font-size:22px;line-height:1.12;max-width:312px;font-weight:600}
 aside b{font:660 92px/1 Print,serif;color:#c12b12;letter-spacing:-.065em}
 h2{font-size:48px}
 .heading{padding-bottom:22px}
 .heading p{font-size:24px;font-weight:545;line-height:1.1;letter-spacing:-.04em;margin-top:7px}
 figure{margin:0;min-width:0;gap:13px;border-top:1px solid #40372177;break-inside:avoid}
 img{display:block;width:40%;aspect-ratio:1;object-fit:cover}
 figcaption{flex:1;min-width:0}
 h3{font-size:21.5px;line-height:1.03;letter-spacing:-.033em;overflow-wrap:normal;text-wrap:balance}
 figcaption p{font-size:16.2px;line-height:1.2;margin-top:7px}
 footer{border-top:3px solid;padding-top:22px;gap:24px}
 footer p{width:calc((100% - 120px)/6);font:650 22px/1.14 Print,serif;letter-spacing:-.03em}
 footer b{font-family:DM,sans-serif;font-size:16px;font-weight:800;color:#aa3015;display:block;margin-bottom:8px}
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
   const html=`<header><div class="wordmark">${medallion}</div><h1>How we fool ourselves</h1><aside><b>${atlas.length}</b> traps in everyday thinking</aside></header>
   <section>${sections.map(g=>`<main><div class="heading"><h2>${g.family}</h2><p>${g.prompt}</p></div>
   <article>${g.articles.map(e=>`<figure>${img(e.plate,e.art)}<figcaption><h3>${e.name}</h3><p>${e.line}</p></figcaption></figure>`).join('')}</article></main>`).join('')}</section>
   <footer>${prompts.map((text,i)=>`<p><b>${sections[i].family.toUpperCase()}</b>${text}</p>`).join('')}</footer>`;
   document.title='Second Look — How we fool ourselves';
   document.querySelectorAll('link[rel="stylesheet"]').forEach(s=>s.remove());
   const style=document.createElement('style');
   style.textContent=fonts+css;
   document.head.appendChild(style);
   document.body.innerHTML=html;
   document.body.style.setProperty('--paper','#fcf8e9');
   document.body.style.setProperty('--ink','#191713');
   await Promise.all([...document.images].map(i=>i.decode()));
   await document.fonts.ready;
  },stylesheet);
  await p.emulateMedia({media:'print'});
  const counts=await p.evaluate(()=>{
    const bad=[];
    for(const h of document.querySelectorAll('h3')){
      let size=parseFloat(getComputedStyle(h).fontSize);
      const box=h.closest('figure');
      while((h.scrollWidth>h.clientWidth||h.parentNode.offsetHeight>box.clientHeight-6)&&size>15){size-=.3;h.style.fontSize=size+'px'}
      if(h.scrollWidth>h.clientWidth+1||h.parentNode.offsetHeight>box.clientHeight-4)bad.push(h.textContent)
    }
    const columns=Array.from(document.querySelectorAll('main article'),el=>el.querySelectorAll('figure').length);
    return {cuts:document.images.length,columns,overflow:bad,body:document.body.scrollHeight,footer:document.querySelector('footer').getBoundingClientRect().bottom};
  });
  console.log(counts);
  if(counts.cuts!==ideaCount||counts.columns.length!==familyNames.length||counts.columns.some(n=>n!==perFamily)||
     counts.overflow.length||counts.footer>3178)throw Error('Inspect the poster before release');
  await p.pdf({path:'output/Second-Look-Poster.pdf',printBackground:true,preferCSSPageSize:true,tagged:true});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
