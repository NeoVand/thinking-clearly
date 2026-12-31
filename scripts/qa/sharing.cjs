// Run after scripts/share-pages.cjs. The public origin is fulfilled locally.
// Tests never write the system clipboard, open a share sheet or post a link.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url');
const {ideaCount}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const pkg=name=>require(require.resolve(name,{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const {chromium,webkit}=pkg('playwright'),sharp=pkg('sharp');
const args=process.argv.slice(2),safari=args.includes('--webkit'),previewsOnly=args.includes('--previews-only');
const output=path.resolve(args.find(a=>!a.startsWith('--'))||'reports/publish');
const site=fs.existsSync(path.join(output,'index.html'))?output:path.resolve('edition');
const home='https://neovand.github.io/thinking-clearly/';
const errors=[],images=new Set();
if(!previewsOnly&&!safari)fs.mkdirSync('reports/share',{recursive:true});

async function checkImage(relative){
  const buffer=fs.readFileSync(path.join(output,relative));
  const meta=await sharp(buffer).metadata();
  assert.deepEqual([meta.format,meta.width,meta.height],['jpeg',1200,630],relative);
  assert.ok(buffer.length<1000000,relative+' file size');
  images.add(createHash('sha256').update(buffer).digest('hex'));
}
async function checkPages(page){
  const {slugs,articles,citationSlugs}=await page.evaluate(()=>({
    slugs:atlas.map(e=>e.slug),
    citationSlugs:atlas.flatMap(e=>window.studies[e.id].sources.map(()=>e.slug)),
    articles:atlas.flatMap(({slug,name,line,idea,aliases,notes})=>[
      {slug,name,line,idea,aliases},
      ...notes.map(n=>({slug:slug+'/'+n.slug,parent:slug,name:n.title,line:n.line,idea:n.body,aliases:[]}))
    ])
  }));
  assert.equal(slugs.length,ideaCount);
  assert.equal(new Set(slugs).size,ideaCount,'unique article URLs');
  const notes=articles.filter(a=>a.parent);
  assert.equal(notes.length,17,'topical notes');
  assert.equal(new Set(notes.map(n=>n.parent)).size,16,'ideas with topical notes');
  assert.equal(new Set(articles.map(a=>a.slug)).size,articles.length,'unique public paths');
  const sitemap=fs.readFileSync(path.join(output,'sitemap.xml'),'utf8');
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),
    [home,...articles.map(a=>home+'ideas/'+a.slug+'/')],'public article and note index');
  const citations=fs.readFileSync(path.join(output,'Second-Look-sources.csv'),'utf8');
  const research=[...citations.matchAll(/,"([^"]+)"\r?$/gm)].slice(1).map(m=>m[1]);
  assert.deepEqual(research,citationSlugs.map(slug=>home+'#posters/'+slug+'/research'),
    'every citation links to the current title');
  const pagesOnDisk=fs.readdirSync(path.join(output,'ideas'),{recursive:true})
    .filter(f=>f.endsWith('index.html')).map(f=>path.dirname(f).split(path.sep).join('/'));
  assert.deepEqual(pagesOnDisk.sort(),articles.map(a=>a.slug).sort(),'one page for each public path');
  await checkImage('whale.jpg');
  const cover=fs.readFileSync(path.join(output,'whale.jpg'));
  assert.ok(cover.equals(fs.readFileSync('art/edition/share/whale.jpg')),'published cover');
  const pages=[];
  for(const {slug,parent} of articles){
    const prefix='ideas/'+slug+'/';
    await checkImage(prefix+'card.jpg');
    if(parent){
      // The title and caption change. The artwork on the right and the
      // engraved horizon below the text should match the original print.
      for(const region of [{left:704,top:0,width:496,height:630},{left:0,top:544,width:704,height:86}]){
        const ink=key=>sharp(path.join(output,'ideas',key,'card.jpg')).extract(region).resize(128).raw().toBuffer();
        const [picture,original]=await Promise.all([ink(slug),ink(parent)]);
        // Leave room for subpixel rounding and JPEG compression.
        const difference=picture.reduce((sum,value,i)=>sum+Math.abs(value-original[i]),0);
        assert.ok(difference/picture.length<1,slug+' parent artwork');
      }
    }
    pages.push(fs.readFileSync(path.join(output,prefix+'index.html'),'utf8'));
  }
  assert.equal(images.size,articles.length+1,'duplicate sharing image');
  const failures=await page.evaluate(({pages,articles,home})=>{
    const failures=[];
    const meta=(doc,key)=>doc.querySelector('meta[property="'+key+'"],meta[name="'+key+'"]')?.content;
    const front={
      'og:image':home+'whale.jpg','og:image:secure_url':home+'whale.jpg',
      'og:image:width':'1200','og:image:height':'630','og:image:type':'image/jpeg',
      'twitter:image':home+'whale.jpg','twitter:card':'summary_large_image',
      'og:title':'Second Look — How We Fool Ourselves',
      'twitter:title':meta(document,'og:title'),'twitter:description':meta(document,'og:description'),
      'twitter:image:alt':meta(document,'og:image:alt')
    };
    for(const [key,value] of Object.entries(front))if(!value||meta(document,key)!==value)failures.push('homepage '+key);
    if(!/How We Fool Ourselves.*ship.*whale/.test(meta(document,'og:image:alt')))failures.push('homepage cover description');
    for(const [i,source] of pages.entries()){
      const doc=new DOMParser().parseFromString(source,'text/html');
      const e=articles[i],title=e.name+' — Second Look',url=home+'ideas/'+e.slug+'/';
      const target=(e.parent?'../../../':'../../')+'#posters/'+e.slug;
      const term=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
      if(term['@type']!=='DefinedTerm'||term.description!==e.idea||term.image!==url+'card.jpg')failures.push(e.slug+' definition');
      if(term.name!==e.name||term.url!==url||JSON.stringify(term.alternateName||[])!==JSON.stringify(e.aliases)||
        e.aliases.some(name=>!doc.querySelector('main').textContent.includes(name)))failures.push(e.slug+' alternate names');
      const values={
        'description':e.line,'og:type':'article','og:title':title,'og:description':e.line,'og:url':url,
        'og:image':url+'card.jpg','og:image:width':'1200','og:image:height':'630',
        'twitter:card':'summary_large_image','twitter:title':title,
        'twitter:description':e.line,'twitter:image':url+'card.jpg'
      };
      for(const [key,value] of Object.entries(values))if(meta(doc,key)!==value)failures.push(e.slug+' '+key);
      if(doc.title!==title||!meta(doc,'og:image:alt')?.includes(e.name)||doc.querySelector('link[rel=canonical]')?.href!==url)failures.push(e.slug+' metadata');
      if(doc.querySelector('a')?.getAttribute('href')!==target||doc.querySelector('h1')?.textContent!==e.name||
        !doc.querySelector('main').textContent.includes(e.idea))failures.push(e.slug+' fallback');
      if(doc.querySelector('script:not([type])')?.textContent!=="location.replace('"+target+"')"||
        new URL(target,url).href!==home+'#posters/'+e.slug)failures.push(e.slug+' redirect');
      if(new URL(doc.querySelector('link[rel=icon]')?.getAttribute('href'),url).href!==home+'favicon.svg')failures.push(e.slug+' icon');
    }
    return failures;
  },{pages,articles,home});
  assert.deepEqual(failures,[]);
  // Open two notes under the same idea. Neither the route nor a copied
  // link should lose the last segment and end up at the parent or sibling.
  const siblings=notes.filter(n=>notes.some(other=>other.parent===n.parent&&other.slug!==n.slug));
  assert.equal(siblings.length,2,'two distinct note links on one idea');
  for(const n of siblings){
    const url=home+'ideas/'+n.slug+'/';
    await page.goto(url);
    await page.waitForURL(home+'#posters/'+n.slug);
    const note=page.locator('dialog[open] .field-note');
    assert.equal(await note.locator('#dialog-title').textContent(),n.name);
    assert.ok((await note.textContent()).includes(n.idea),n.slug+' note body');
    await page.locator('dialog[open] #share').click();
    await page.locator('.share-options [data-share=copy]').click();
    await page.waitForFunction(url=>window.copied.at(-1)===url,url);
  }
  console.log('Verified',notes.length,'topical previews with parent artwork and individual URLs.');
}

(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    page.setDefaultTimeout(8500);
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(!url.href.startsWith(home)){
        errors.push('Unexpected network request '+url.href);
        return route.abort();
      }
      let file=url.pathname.slice(new URL(home).pathname.length);
      if(!file||file.endsWith('/'))file+='index.html';
      const base=file.startsWith('ideas/')||file==='whale.jpg'?output:site;
      return route.fulfill({path:path.join(base,file)});
    });
    await page.addInitScript(()=>{
      window.copied=[];window.sent=[];
      Object.defineProperties(navigator,{
        clipboard:{value:{writeText:async link=>{if(window.blockCopy)throw Error('Unavailable');window.copied.push(link)}}},
        share:{value:async data=>{window.sent.push(data)},configurable:true}
      });
    });
    const slug='sunk-cost-fallacy',url=home+'ideas/'+slug+'/';
    await page.goto(url);
    await page.waitForURL(home+'#posters/'+slug);
    await page.locator('dialog[open] #dialog-title').waitFor();
    await checkPages(page);
    if(previewsOnly){
      assert.deepEqual(errors,[]);
      console.log(safari?'WebKit':'Chrome','verified',images.size,'cards including the cover.');
      return;
    }
    await page.goto(url);
    await page.waitForURL(home+'#posters/'+slug);
    await page.locator('dialog[open] #dialog-title').waitFor();
    assert.equal(await page.locator('dialog[open] header #share').count(),1);
    assert.equal(await page.locator('dialog[open] .bar,dialog[open] .paging').count(),0);
    const share=page.getByRole('button',{name:'Share this idea',exact:true});
    const panel=page.locator('.share-options');
    const copy=panel.getByRole('button',{name:'Copy link'});
    const more=page.locator('#more');
    const nextButton=page.locator('.folio .turn-page');
    for(const [width,height] of [[1440,900],[820,1180],[390,844],[320,568],[844,390]]){
      await page.setViewportSize({width,height});
      await share.click();
      await panel.waitFor();
      assert.ok(await panel.locator('button[data-share=share] path').first()
        .evaluate(path=>path.getTotalLength()>0),'Missing device share mark');
      if(height>=680){
        await panel.locator('img').waitFor();
        await panel.locator('img').evaluate(i=>i.decode());
      }
      const rect=await panel.boundingBox();
      assert.ok(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,'panel placement '+width);
      assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'panel overflow '+width);
      assert.equal(await nextButton.isVisible(),width<=680,'compact reader control '+width);
      if(width<=680){
        assert.ok(Math.abs(rect.y+rect.height-height)<=1,'share sheet rests at bottom '+width);
        assert.ok(await panel.locator('a,button').evaluateAll(targets=>targets.every(el=>{
          const {width,height}=el.getBoundingClientRect();
          return width>=44&&height>=44;
        })),'phone share tap targets '+width);
      }
      const links=await panel.locator('a').evaluateAll(as=>as.map(a=>decodeURIComponent(a.href)));
      assert.equal(links.length,5);
      assert.ok(links.every(href=>href.includes(url)),'incorrect link');
      if(!safari)await page.screenshot({path:'reports/share/'+width+'-share.jpg',quality:90});
      await copy.click();
      assert.equal(await panel.locator('.share-status').textContent(),'Link copied');
      assert.equal(await page.evaluate(()=>window.copied.at(-1)),url);
      await page.keyboard.press('Escape');
      await panel.waitFor({state:'detached'});
      assert.ok(await share.evaluate(el=>el===document.activeElement));
      assert.equal(page.url(),home+'#posters/'+slug);
    }
    assert.equal(await page.evaluate(()=>window.sent.length),0);
    await page.setViewportSize({width:390,height:844});
    await share.focus();
    await page.keyboard.press('Enter');
    assert.ok(await copy.evaluate(el=>el===document.activeElement));
    await page.keyboard.press('ArrowRight');
    assert.equal(page.url(),home+'#posters/'+slug);
    await panel.locator('[data-share=share]').click();
    assert.equal(await page.evaluate(()=>window.sent[0].url),url);
    await panel.waitFor({state:'detached'});
    await page.evaluate(()=>{window.blockCopy=true;Object.defineProperty(navigator,'share',{value:undefined})});
    await share.click();
    assert.equal(await panel.locator('[data-share=share]').count(),0);
    await copy.click();
    assert.equal(await panel.locator('input').inputValue(),url);
    await page.mouse.click(4,260);
    await panel.waitFor({state:'detached'});
    const next=await page.locator('.read-on a:last-child').evaluate(a=>a.hash);
    await nextButton.click();
    await page.waitForURL(home+next);
    await page.keyboard.press('ArrowLeft');
    await page.waitForURL(home+'#posters/'+slug);
    await page.keyboard.press('ArrowRight');
    await page.waitForURL(home+next);
    await share.click();
    await copy.click();
    assert.equal(await panel.locator('input').inputValue(),home+'ideas/'+next.split('/')[1]+'/');
    await page.keyboard.press('Escape');
    await page.locator('.folio button[data-dismiss]').click();
    const sharePage=async()=>{
      if(await more.getAttribute('aria-expanded')!=='true')await more.click();
      const tools=page.locator('#phone-tools');
      await tools.getByRole('button',{name:'Share this page',exact:true}).click();
    };
    await sharePage();
    assert.equal(await panel.locator('input').inputValue(),home+'#posters');
    await page.keyboard.press('Escape');
    await panel.waitFor({state:'detached'});
    await page.keyboard.press('Escape');
    assert.equal(await more.getAttribute('aria-expanded'),'false');
    await page.evaluate(()=>window.blockCopy=false);
    for(const destination of ['map','examples/evidence','evidence','examples','posters']){
      await page.goto(home+'#'+destination);
      await page.waitForFunction(route=>document.body.dataset.mode===route,destination.startsWith('examples')?'life':destination);
      await sharePage();
      assert.equal(await page.locator('.share-notice').textContent(),'Link copied');
      assert.ok(await page.locator('.share-notice').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.left>=0&&r.right<=innerWidth&&r.top>=el.closest('header').getBoundingClientRect().bottom;
      }),'copy notice should leave the mobile navigation visible');
      assert.equal(await page.evaluate(()=>window.copied.at(-1)),home+'#'+destination);
    }
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async data=>window.sent.push(data)}));
    await page.goto(home+'#examples/swimmers-body-illusion/case-2');
    await page.getByRole('button',{name:'Share this example',exact:true}).click();
    await copy.click();
    assert.equal(await page.evaluate(()=>window.copied.at(-1)),home+'#examples/swimmers-body-illusion/case-2');
    await page.keyboard.press('Escape');
    await page.goto(home+'#posters/swimmers-body-illusion/research');
    await page.locator('dialog[open] .copy-study').click();
    await page.waitForFunction(url=>window.copied.at(-1)===url,home+'#posters/swimmers-body-illusion/research');
    await page.goto(home+'#chance');
    await page.waitForFunction(()=>document.body.dataset.mode==='chance');
    await sharePage();
    assert.deepEqual(await page.evaluate(()=>window.sent.at(-1)),{title:await page.title(),url:home+'#chance'});
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async()=>{throw new DOMException('Cancelled','AbortError')}}));
    await sharePage();
    assert.equal(await page.locator('.share-notice').textContent(),'');
    assert.equal(await page.evaluate(()=>window.copied.at(-1)),home+'#posters/swimmers-body-illusion/research');

    // The illustrated guide is part of the published edition only. Opening
    // a print preview must not download the book or obscure the PNG action.
    if(site===output){
      await page.goto(home+'#posters');
      await page.locator('#collection-print').click();
      const link=page.locator('.guide-download');
      assert.equal(await link.getAttribute('href'),home+'Second-Look.pdf');
      assert.ok(await link.evaluate(a=>a.hasAttribute('download')));
      assert.ok(fs.statSync(path.join(output,'Second-Look.pdf')).size>1000000);
      for(const width of [320,390,768,1280]){
        await page.setViewportSize({width,height:720});
        const fits=await page.locator('.collection-room .print-actions').evaluate(el=>{
          const boxes=Array.from(el.children,c=>c.getBoundingClientRect());
          return boxes.length===3&&boxes.every((r,i)=>r.left>=0&&r.right<=innerWidth&&r.height>=42&&
            (!i||r.left>=boxes[i-1].right));
        });
        assert.ok(fits,'Guide download and print actions at '+width);
      }
      await page.keyboard.press('Escape');
    }

    // A standalone or file-based edition always shares the public address.
    const local=await browser.newPage({reducedMotion:'reduce'});
    await local.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
    await local.goto(pathToFileURL('edition/index.html').href+'#chance/gamblers-fallacy');
    await local.locator('.share-toggle').click();
    await local.locator('[data-share=copy]').click();
    assert.equal(await local.locator('.share-options input').inputValue(),home+'ideas/gamblers-fallacy/');
    assert.equal(await local.locator('.share-preview').count(),0);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','verified',images.size,'cards,',ideaCount,'idea pages, gallery sharing, device sharing, cancellation, clipboard and local fallback.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
