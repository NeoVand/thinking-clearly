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
const args=process.argv.slice(2),safari=args.includes('--webkit');
const output=path.resolve(args.find(a=>!a.startsWith('--'))||'reports/publish');
const site=fs.existsSync(path.join(output,'index.html'))?output:path.resolve('edition');
const home='https://neovand.github.io/thinking-clearly/';
const errors=[],images=new Set();
fs.mkdirSync('reports/share',{recursive:true});

async function checkImage(relative){
  const buffer=fs.readFileSync(path.join(output,relative));
  const meta=await sharp(buffer).metadata();
  assert.deepEqual([meta.format,meta.width,meta.height],['jpeg',1200,630],relative);
  assert.ok(buffer.length<1000000,relative+' file size');
  images.add(createHash('sha256').update(buffer).digest('hex'));
}
async function checkPages(page){
  const ids=await page.evaluate(()=>atlas.map(e=>e.id));
  assert.equal(ids.length,ideaCount);
  assert.equal(new Set(ids).size,ideaCount,'unique article URLs');
  await checkImage('whale.jpg');
  const cover=fs.readFileSync(path.join(output,'whale.jpg'));
  assert.ok(cover.equals(fs.readFileSync('art/edition/share/whale.jpg')),'published cover');
  assert.ok(cover.equals(fs.readFileSync(path.join(output,'card.jpg'))),'legacy cover URL');
  const pages=[];
  for(const id of ids){
    const prefix='ideas/'+id+'/';
    await checkImage(prefix+'card.jpg');
    pages.push(fs.readFileSync(path.join(output,prefix+'index.html'),'utf8'));
  }
  assert.equal(images.size,ids.length+1,'duplicate sharing image');
  const failures=await page.evaluate(({pages,home})=>{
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
      const e=atlas[i],title=e.name+' — Second Look',url=home+'ideas/'+e.id+'/';
      const values={
        'og:type':'article','og:title':title,'og:description':e.line,'og:url':url,
        'og:image':url+'card.jpg','og:image:width':'1200','og:image:height':'630',
        'twitter:card':'summary_large_image','twitter:title':title,
        'twitter:description':e.line,'twitter:image':url+'card.jpg'
      };
      for(const [key,value] of Object.entries(values))if(meta(doc,key)!==value)failures.push(e.id+' '+key);
      if(doc.title!==title||!meta(doc,'og:image:alt')?.includes(e.name)||doc.querySelector('link[rel=canonical]')?.href!==url)failures.push(e.id+' metadata');
      if(doc.querySelector('a')?.getAttribute('href')!=='../../#posters/'+e.id||doc.querySelector('h1')?.textContent!==e.name)failures.push(e.id+' fallback');
    }
    return failures;
  },{pages,home});
  assert.deepEqual(failures,[]);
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
      const base=file.startsWith('ideas/')||file==='card.jpg'||file==='whale.jpg'?output:site;
      return route.fulfill({path:path.join(base,file)});
    });
    await page.addInitScript(()=>{
      window.copied=[];window.sent=[];
      Object.defineProperties(navigator,{
        clipboard:{value:{writeText:async link=>{if(window.blockCopy)throw Error('Unavailable');window.copied.push(link)}}},
        share:{value:async data=>{window.sent.push(data)},configurable:true}
      });
    });
    const id='sunk-cost',url=home+'ideas/'+id+'/';
    await page.goto(url);
    await page.waitForURL(home+'#posters/'+id);
    await page.locator('dialog[open] #dialog-title').waitFor();
    await checkPages(page);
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
      assert.equal(page.url(),home+'#posters/'+id);
    }
    assert.equal(await page.evaluate(()=>window.sent.length),0);
    await page.setViewportSize({width:390,height:844});
    await share.focus();
    await page.keyboard.press('Enter');
    assert.ok(await copy.evaluate(el=>el===document.activeElement));
    await page.keyboard.press('ArrowRight');
    assert.equal(page.url(),home+'#posters/'+id);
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
    await page.waitForURL(home+'#posters/'+id);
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
    for(const destination of ['map','life/page-1/evidence','evidence','life','posters']){
      await page.goto(home+'#'+destination);
      await page.waitForFunction(route=>document.body.dataset.mode===route,destination.split('/')[0]);
      await sharePage();
      assert.equal(await page.locator('.share-notice').textContent(),'Link copied');
      assert.ok(await page.locator('.share-notice').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.left>=0&&r.right<=innerWidth&&r.top>=el.closest('header').getBoundingClientRect().bottom;
      }),'copy notice should leave the mobile navigation visible');
      assert.equal(await page.evaluate(()=>window.copied.at(-1)),home+'#'+destination);
    }
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async data=>window.sent.push(data)}));
    await page.goto(home+'#chance');
    await page.waitForFunction(()=>document.body.dataset.mode==='chance');
    await sharePage();
    assert.deepEqual(await page.evaluate(()=>window.sent.at(-1)),{title:await page.title(),url:home+'#chance'});
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async()=>{throw new DOMException('Cancelled','AbortError')}}));
    await sharePage();
    assert.equal(await page.locator('.share-notice').textContent(),'');
    assert.equal(await page.evaluate(()=>window.copied.at(-1)),home+'#posters');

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
    await local.goto(pathToFileURL('edition/index.html').href+'#chance/gambler');
    await local.locator('.share-toggle').click();
    await local.locator('[data-share=copy]').click();
    assert.equal(await local.locator('.share-options input').inputValue(),home+'ideas/gambler/');
    assert.equal(await local.locator('.share-preview').count(),0);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','verified',images.size,'cards,',ideaCount,'idea pages, gallery sharing, device sharing, cancellation, clipboard and local fallback.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
