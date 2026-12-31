// Print social cards using the same content, typefaces and engravings as the
// browser edition. The output is generated at release time, never on a visit.
// node scripts/share-pages.cjs [publish-directory] [--previews-only]
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {familyNames,perFamily,ideaCount}=require('./qa/catalogue.cjs');
process.chdir(path.resolve(__dirname,'..'));
const {chromium}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const args=process.argv.slice(2);
const root=path.resolve(args.find(a=>!a.startsWith('--'))||'reports/publish');
const home='https://neovand.github.io/thinking-clearly/';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const previewPath=e=>e.slug?e.id+'/'+e.slug:e.id;
const previewURL=e=>home+'ideas/'+previewPath(e)+'/';

function landing(e){
  const url=previewURL(e),card=url+'card.jpg';
  const title=escape(e.name+' — Second Look'),line=escape(e.line);
  const alt=escape(e.name+'. '+e.alt);
  const base=e.slug?'../../../':'../../';
  const route=base+'#posters/'+previewPath(e);
  const definition=JSON.stringify({
    '@context':'https://schema.org','@type':'DefinedTerm',
    name:e.name,alternateName:e.aliases.length?e.aliases:undefined,
    description:e.idea,url,image:card
  }).replaceAll('<','\\u003c');
  // The canonical address is different for every story. A JS redirect lets
  // preview crawlers read this page without following an HTTP redirect.
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${line}">
  <link rel="canonical" href="${url}">
  <link rel="icon" type="image/svg+xml" href="${base}favicon.svg">
  <meta property="og:site_name" content="Second Look">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${line}">
  <meta property="og:image" content="${card}">
  <meta property="og:image:secure_url" content="${card}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${line}">
  <meta name="twitter:image" content="${card}">
  <meta name="twitter:image:alt" content="${alt}">
  <script type="application/ld+json">${definition}</script>
  <script>location.replace('${route}')</script>
  <style>
    body{margin:6vh auto;padding:0 6vw;max-width:44rem;background:#fffcef;color:#19130e;font:1.2rem/1.35 Georgia,serif}
    h1{font-size:clamp(1.7rem,6vw,3rem);overflow-wrap:anywhere;line-height:1.05}
    img{display:block;width:100%;height:auto}
    a{color:#a32612;text-underline-offset:.15em}
  </style>
</head>
<body>
  <main>
    <img src="card.jpg" alt="${escape(e.alt)}" width="1200" height="630">
    <h1>${escape(e.name)}</h1>
    ${e.aliases.length?'<p>Also called '+e.aliases.map(escape).join(' · ')+'</p>':''}
    <p>${line}</p>
    <p>${escape(e.idea)}</p>
    <a href="${route}">Read ${escape(e.name)} in Second Look</a>
  </main>
</body>
</html>
`;
}

const template=logo=>`<!doctype html>
<html lang="en"><meta charset="utf-8">
<style>
@font-face{font-family:Print;src:url(fonts/fraunces.woff2);font-weight:100 900}
@font-face{font-family:News;src:url(fonts/newsreader-italic.woff2);font-style:italic;font-weight:200 800}
@font-face{font-family:Caps;src:url(fonts/alegreya-sc.woff2);font-weight:800}
*{box-sizing:border-box;margin:0}
html{background:#fffcef}
body{
  position:relative;width:1200px;height:630px;
  color:#15110c;background:#fffcef url(art/ornaments/paper.webp) center/620px auto;
  background-blend-mode:multiply;
}
header{
  position:absolute;left:55px;top:46px;width:605px;
  display:flex;align-items:center;gap:12px;
  font:745 39px/1 Print;letter-spacing:-.052em
}
header svg{width:63px;margin-top:-6px}
header i{
  flex:1;height:5px;margin:6px 9px 0;background:currentColor;opacity:.76;
  clip-path:polygon(0 12%,49% 27%,100% 0,99% 28%,8% 45%,74% 65%,100% 61%,100% 86%,13% 89%,0 100%)
}
header b{font:800 28px/1 Caps;letter-spacing:.06em;color:#b42910}
main{
  position:absolute;left:56px;top:116px;width:620px;height:396px;
  display:flex;flex-direction:column;justify-content:center;gap:28px
}
h1{font:731 110px/.96 Print;font-variation-settings:"opsz" 68,"SOFT" 32;letter-spacing:-.045em;word-spacing:.045em;text-wrap:balance;hyphens:none}
p{font:italic 475 39px/1.11 News;letter-spacing:-.015em;text-wrap:balance;max-width:600px}
img{position:absolute;object-fit:contain;mix-blend-mode:multiply}
#print{width:502px;height:596px;right:24px;top:10px}
#horizon{width:1200px;height:108px;left:0;bottom:0;object-fit:fill;mask-image:linear-gradient(90deg,#000 45%,transparent 62%,transparent 91%,#000)}
.vignette #print{height:495px;width:495px;top:59px;right:25px}
.vignette #horizon{mask-image:none}
</style>
<header>${logo}Second Look<i></i><b>Field guide</b></header>
<main><h1></h1><p></p></main>
<img id="horizon"><img id="print">
</html>`;

async function paint(page,entry){
  return page.evaluate(async e=>{
    const $=s=>document.querySelector(s);
    const title=$('h1'),caption=$('p');
    $('header b').textContent=e.family;
    // Keep a hyphenated note label together, e.g. “Not-invented-here”.
    title.textContent=e.slug?e.name.replaceAll('-','-\u2060'):e.name.replace('Will Rogers','Will\u00a0Rogers');
    caption.textContent=e.line;
    document.body.classList.toggle('vignette',e.id==='gambler');
    $('#print').src='art/'+e.image+'.webp';
    $('#horizon').src='art/atelier/horizon-'+e.horizon+'.webp';
    const images=Array.from(document.images).map(img=>img.decode());
    await Promise.all([document.fonts.ready,...images]);
    // Find the largest cut that keeps the words whole and the copy clear
    // of the picture and the horizon. Never shrink the body copy.
    for(let size=116;size>=55;size--){
      title.style.fontSize=size+'px';
      if(title.scrollWidth<=title.clientWidth && title.offsetHeight<=2*size&&title.offsetHeight+caption.offsetHeight+28<=396)return size;
    }
    throw Error('Unfitted title '+e.name);
  },entry);
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});
    await page.goto(pathToFileURL('edition/index.html').href);
    const {entries,logo}=await page.evaluate(()=>({
      logo:document.querySelector('#second-look-seal').outerHTML,
      entries:atlas.map(({id,name,family,plate,line,idea,aliases,notes})=>{
        const whale=id==='inattentional-blindness',die=id==='gambler';
        const image=whale?'ornaments/whale':die?'press-map5':'folio/'+plate;
        const alt=whale?'A whale breaches beside a small lighthouse.':die?'A single ivory die.':window.folioArt[plate];
        return {id,name,family,horizon:family.toLowerCase(),line,idea,alt,image,aliases,notes};
      })
    }));
    if(entries.length!==ideaCount||new Set(entries.map(e=>e.id)).size!==ideaCount||
       familyNames.some(name=>entries.filter(e=>e.family===name).length!==perFamily))throw Error('Incomplete atlas');
    // A note uses its parent’s engraving and horizon, but gets independent
    // lettering and metadata. Its search terms are not alternate names.
    const segment=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const previews=entries.flatMap(({notes,...e})=>{
      if(!segment.test(e.id)||!e.alt||!Array.isArray(notes))throw Error('Invalid article '+e.name);
      const slugs=new Set();
      return [e,...notes.map(({slug,title,line,body})=>{
        if(!slug||!segment.test(slug)||slugs.has(slug)||!title||!line||!body)
          throw Error('Invalid note '+e.id+'/'+slug);
        slugs.add(slug);
        return {...e,slug,name:title,line,idea:body,aliases:[]};
      })];
    });
    // The cover is a single lettered woodcut. Keep the original URL available
    // to crawlers with older metadata while new shares use a fresh image URL.
    fs.mkdirSync(root,{recursive:true});
    const locations=[home,...previews.map(previewURL)];
    fs.writeFileSync(path.join(root,'sitemap.xml'),[
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...locations.map(url=>'  <url><loc>'+escape(url)+'</loc></url>'),
      '</urlset>',''
    ].join('\n'));
    // One row per citation. Preserve the numbers readers see in each note.
    const rows=await page.evaluate(home=>atlas.flatMap(({family,name,id})=>{
      const {title,sources}=window.studies[id];
      return sources.map(([credit,label,url],i)=>
        [family,name,title,i+1,credit,label,url,home+'#posters/'+id+'/research']);
    }),home);
    rows.unshift(['Family','Idea','Research question','Reference','Credit','Study topic','Source URL','Research notes URL']);
    const csv=rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n');
    fs.writeFileSync(path.join(root,'Second-Look-sources.csv'),'\ufeff'+csv+'\r\n');
    for(const file of ['whale.jpg','card.jpg']){
      fs.copyFileSync('art/edition/share/whale.jpg',path.join(root,file));
    }
    await page.setContent(template(logo));
    for(const e of previews){
      const dir=path.join(root,'ideas',previewPath(e));
      fs.mkdirSync(dir,{recursive:true});
      await paint(page,e);
      await page.screenshot({path:path.join(dir,'card.jpg'),type:'jpeg',quality:90});
      fs.writeFileSync(path.join(dir,'index.html'),landing(e));
    }
    await page.close();
    if(!args.includes('--previews-only'))await require('./guide.cjs')(browser,root,home);
    console.log('Printed one frontispiece, '+entries.length+' article previews and '+(previews.length-entries.length)+' note previews to '+path.relative(process.cwd(),root));
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
