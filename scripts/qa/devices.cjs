// Run with a dedicated loopback server serving edition/ on 4179.
const fs=require('node:fs'),path=require('node:path');
const {familyNames,ideaCount}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const safari=process.argv.includes("--webkit");
const quick=process.argv.includes('--quick'),offline=process.argv.includes('--offline');
const base='http://127.0.0.1:'+(process.env.EDITION_PORT||'4179')+'/'+(offline?'proof.html':'');
const sizes=offline?[[390,844],[1366,768]]:quick?[[1440,900],[390,844],[540,740],[680,680],[681,681],[768,1024],[1024,1024],[1024,768]]:[[1440,900],[1366,768],[1280,720],[1024,768],[834,1194],[768,1024],[1024,1366],[820,1180],[430,932],[390,844],[375,667],[360,800],[320,568],[844,390],[1920,1080],[926,836],[700,920]];
const errors=new Set(),files=new Set();
let count=0,stories=0;
function expect(ok,...args){count++;if(!ok)errors.add(args.join(' '))}
const dir='reports/screens';
fs.mkdirSync(dir,{recursive:true});
async function run(){
 const browser=safari?await webkit.launch({headless:true}):await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage({deviceScaleFactor:1,hasTouch:true,reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.add(e.message));
 p.on('response',r=>{if(r.status()>=400)files.add(r.url())});
 p.setDefaultTimeout(5000);
 const goto=async(href)=>{
   await p.goto(base+'#'+href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(([route,slug])=>{
     if(document.body.dataset.mode!==(route==='examples'?'life':route))return false;
     const reader=document.querySelector('dialog[open]');
     return slug?reader&&selected?.slug===slug:!reader;
   },href.split('/'));
   await p.evaluate(()=>document.fonts.ready);
 };
 const snap=async(tag)=>{if(offline)return;
  await p.evaluate(()=>Promise.all(Array.from(document.images).filter(img=>{
    const box=img.getBoundingClientRect();
    return box.height&&box.bottom>0&&box.top<innerHeight;
  }).map(img=>img.decode().catch(()=>{}))));
  await p.screenshot({path:dir+'/'+(safari?'webkit-':'')+tag+'.jpg',quality:88})};
 const check=async(label)=>{
  const result=await p.evaluate(()=>{
    const root=document.querySelector('dialog[open]')||document.body;
    const bad=[];
    if(document.documentElement.scrollWidth>innerWidth+1)bad.push('page wider by '+(document.documentElement.scrollWidth-innerWidth));
    for(let el of root.querySelectorAll('h1,h2,h3,p,.legend,.first,.case,.bar,.cut,.vignette,.broadside,.detail,.exp-controls,.read-on,.siblings,.options,.brand,header,.actions,nav,.wall-tools,.spot-toggle,.layout,.door')){
      if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)bad.push(el.className||el.textContent.slice(0,20));
    }
    if(/undefined|\[object Object\]|short draft/.test(root.innerText))bad.push('invalid copy');
    const noOverlap=els=>{
      const a=[...els].map(el=>el.getBoundingClientRect()).filter(b=>b.width);
      return a.every((r,i)=>a.slice(i+1).every(s=>r.right<=s.left+1||s.right<=r.left+1||r.bottom<=s.top+1||s.bottom<=r.top+1));
    };
    for(let s of ['header>*','header nav a','.legend','.folio-chapter>*','.head .layout,.head h1','.wall-tools>*','.wall-topics a']){
      if(!noOverlap(root.querySelectorAll(s)))bad.push('overlap '+s);
    }
    return bad;
  });
  expect(!result.length,label,result.join(', '));
 };
 await p.goto(base);
 for(const [width,height] of sizes){
  const label=width+'x'+height;
  const keep=[1440,390,768,375,1024,320].includes(width);
  await p.setViewportSize({width,height});
  if(safari)await p.reload();
  await goto('map');
  await check(label+' map');
  expect(await p.locator('.door').count()===familyNames.length,label,'map incomplete');
  if(width>=320&&height>=568)expect(await p.evaluate(()=>[...document.querySelectorAll('.legend')].every(e=>e.getBoundingClientRect().bottom<=innerHeight+5)),label,'last family below fold');
  if(keep)await snap(label+'-map');
  for(let route of ['attention','posters','examples','evidence/confirmation-bias','chance/gamblers-fallacy','posters/inattentional-blindness']){
    await goto(route);
    await check(label+' '+route);
    if(keep)await snap(label+'-'+route.replace('/','-'));
    if(route==='posters'||route==='examples'){
      const ids=await p.locator('.deck a').evaluateAll(a=>a.map(x=>x.hash));
      expect(ids.length===ideaCount&&new Set(ids).size===ideaCount,label,route,'incomplete collection');
    }
    if(route==='posters'){
      expect(await p.locator('.broadside').count()===ideaCount,label,'missing posters');
      expect(!await p.locator('input[type=search]').evaluate(el=>el.matches(':focus')),label,'search focused on arrival');
      await p.getByRole('button',{name:'Index',exact:true}).click();
      await check(label+' compact index');
      expect(await p.locator('.topic').count()===ideaCount,label,'index incomplete');
      await p.getByRole('button',{name:'Gallery',exact:true}).click();
    }
  }
  if(quick)continue;
  if([1440,768,390,320].includes(width)||offline){
    await goto('posters/confirmation-bias');
    const issues=await p.evaluate(async isWebKit=>{
      const result=[],names=new Set();
      const sheet=document.querySelector('dialog');
      for(let i=0;i<atlas.length;i++){
        const title=sheet.querySelector('h1').textContent;
        names.add(title);
        const details=sheet.querySelector('.folio-notes details');
        details.open=true;
        const plate=sheet.querySelector('.full-plate');
        if(plate){
          const image=plate.querySelector('img.portrait-still');
          await image.decode().catch(()=>result.push('feature print '+title));
          if(image.naturalWidth<450||!image.alt||!image.clientHeight||!image.hasAttribute('data-master')||
             sheet.querySelectorAll('.portrait-player').length!==1)result.push('print size or description '+title);
        } else if(!sheet.querySelector('#roll'))result.push('no feature print '+title);
        const pictures=[...sheet.querySelectorAll('img')];
        for(const picture of pictures)picture.loading='eager';
        await Promise.all(pictures.map(img=>img.decode().catch(()=>result.push('decode '+title))));
        const stories=pictures.filter(p=>p.closest('.spread')&&p.matches('.main-art,[data-motion]'));
        const links=[...sheet.querySelectorAll('.folio-notes + .related a')];
        const scene=links[0]?.querySelector('img');
        if(!sheet.querySelector('.suggestions')?.getAttribute('aria-label')||!scene||scene.naturalWidth<1000||!sheet.querySelector('.history-object img')?.naturalWidth||
          !sheet.querySelector('.comparison img')?.naturalWidth||sheet.querySelectorAll('.comparison p').length!==2||
          links.length!==3||links.some(link=>link.querySelector('img')?.src!==scene.src||
          !link.querySelector('p')?.textContent||link.querySelector('h3')?.textContent.trim()!==atlas.find(e=>e.slug===link.hash.split('/')[1])?.name)
          ||!sheet.querySelector('.lessons .quill')||!sheet.querySelector('.lessons .rose'))result.push('reading links or icons '+title);
        if(stories.length!==3||stories.some(p=>!p.alt||p.naturalWidth<100)||sheet.querySelectorAll('.case').length!==2||!details.querySelector('a[href^="https://"]'))result.push('assets '+title);
        if(sheet.scrollWidth>sheet.clientWidth+2||[...sheet.querySelectorAll('h1,h2,h3,p,.bar,.experiment,.read-on')].some(e=>e.scrollWidth>e.clientWidth+2))result.push('overflow '+title);
        if(sheet.scrollTop>1)result.push('scroll reset '+title);
        const [first,second]=sheet.querySelectorAll('.case');
        const flip=sheet.querySelector('.turn-scene');
        if(!first.clientHeight)result.push('missing first case '+title);
        const current=atlas.find(e=>e.name===title);
        const note=window.studies[current.id];
        const print=details.querySelector('.study-print');
        const sources=[...details.querySelectorAll('.source-list li a')];
        const refs=[...details.querySelectorAll('.study-text .note-ref')];
        if(!print?.naturalWidth||!print.clientHeight||!print.alt||print.alt!==note.alt||
           details.querySelector('#study-title')?.textContent!==note.title||
           details.querySelectorAll('.study-text p').length!==3)result.push('research article or illustration '+title);
        if(sources.length!==note.sources.length||sources.some((a,i)=>a.getAttribute('href')!==note.sources[i][2])||
           refs.some(a=>a.href!==sources[Number(a.textContent)-1]?.href||!a.getAttribute('aria-label'))||
           new Set(refs.map(a=>a.href)).size!==sources.length)result.push('research citations '+title);
        if(sheet.querySelector('.lesson p')?.textContent!==current.history ||
           sheet.querySelectorAll('.history-links a').length!==current.historySources.length)
          result.push('missing history or citations '+title);
        if(innerWidth>1040){
          if(second.clientHeight||!flip.clientHeight)result.push('first scene '+title);
          flip.click();
          if(first.clientHeight||flip.textContent.trim()!=='2 / 2')result.push('turn second case '+title);
        }
        if(!second.clientHeight||second.scrollWidth>second.clientWidth+2)result.push('second case '+title);
        const next=sheet.querySelector('.read-on a:last-child');
        // WebKit rate limits repeated navigation. Use the rendered article template
        // to inspect every layout there and exercise real paging separately.
        if(isWebKit){
          const nextEntry=atlas.find(e=>e.slug===next.hash.split('/')[1]);
          openSheet(study(nextEntry));
          window.experiments.mount(sheet,nextEntry.id);
        }else{
          const expected=next.hash;
          next.click();
          if(location.hash!==expected)result.push('did not turn '+title);
        }
      }
      return {result,visited:names.size};
    },safari);
    stories+=issues.visited;
    expect(issues.visited===ideaCount,label,'visited',issues.visited,'of',ideaCount);
    expect(!issues.result.length,label,issues.result.join(', '));
  }
  if([390,1440].includes(width)){
    for(const path of ['posters','examples']){
      await goto(path);
      // Try real scroll jumps first. Only then fetch every remaining print to
      // verify its file in both the served and the self-contained edition.
      for(const i of [Math.floor(ideaCount/2),ideaCount-1]){
        const card=p.locator('.deck a').nth(i);
        await card.scrollIntoViewIfNeeded();
        // WebKit can reject decode() while switching a newly visible image
        // from its deferred placeholder to the real request.
        await p.waitForFunction(i=>{
          const img=document.querySelectorAll('.deck a')[i]?.querySelector('img');
          return img?.complete && img.naturalWidth>0;
        },i);
        await card.locator('img').evaluate(img=>img.decode());
        await snap(label+'-'+path+'-'+i);
      }
      const broken=await p.locator('.deck img').evaluateAll(async images=>{
        const bad=[];
        for(const i of images)i.loading='eager';
        await Promise.all(images.map(i=>i.decode().catch(()=>bad.push(i.alt))));
        return bad;
      });
      expect(!broken.length,label,path,'missing illustrations',broken.join(', '));
      await check(label+' '+path+' after scroll');
    }
  }
 }
 // At the first three-column width the definition has the least room.
 // A split inside a word still fits the box, so an overflow check misses it.
 await p.setViewportSize({width:1041,height:860});
 await goto('posters/reconstructive-memory');
 const split=await p.locator('#dialog-title').evaluate(title=>{
   const range=document.createRange();
   for(const m of title.textContent.matchAll(/[A-Za-z]+/g)){
     range.setStart(title.firstChild,m.index);
     range.setEnd(title.firstChild,m.index+m[0].length);
     if(range.getClientRects().length>1)return m[0];
   }
 });
 expect(!split,'1041px split title word',split);
 await p.setViewportSize({width:390,height:844});
 await goto('posters');
 const q=p.getByRole('combobox',{name:'Search ideas or situations'});
 await q.fill('zzzz');
 expect(await p.locator('.results').innerText().then(x=>x.startsWith('0 ')),'zero results');
 await q.fill('camera');
 await p.locator('.finder-all').click();
 await p.locator('.broadside').first().click();
 await p.waitForSelector('dialog[open]');
 await p.keyboard.press('Escape');
 await p.waitForSelector('dialog:not([open])',{state:'attached'});
 expect(await q.inputValue()==='camera','lost search');
 await p.locator('.clear').click();
 expect(await p.locator('.broadside').count()===ideaCount,'search reset');
 for(const slug of ['confirmation-bias','social-proof','sunk-cost-fallacy','anchoring','planning-fallacy']){
   await goto('posters/'+slug);
   const activity=p.locator('.experiment');
   await p.locator('.jump').click();
   expect(await activity.evaluate(el=>el.contains(document.activeElement)),slug,'jump focus');
   const feedback=activity.locator('.exp-answer');
   const before=await feedback.innerText();
   if(slug==='sunk-cost-fallacy')await activity.locator('input').press('ArrowRight');
   else await activity.locator('button').first().click();
   expect(await feedback.innerText()!==before,slug,'no feedback');
   await check(slug+' active');
   await snap(slug+'-active');
 }
 await goto('posters/confirmation-bias');
 await p.evaluate(()=>{
   const surface=document.querySelector('.spread');
   surface.dispatchEvent(Object.assign(new Event('touchstart',{bubbles:true}),{touches:[{clientX:286,clientY:420}]}));
   surface.dispatchEvent(Object.assign(new Event('touchend',{bubbles:true}),{changedTouches:[{clientX:61,clientY:410}]}));
 });
 expect(await p.locator('#dialog-title').innerText()==='Social proof','swipe forward');
 await p.keyboard.press('ArrowLeft');
 expect(await p.locator('#dialog-title').innerText()==='Confirmation bias','arrow return');
 await goto('chance/gamblers-fallacy');
 await p.locator('#roll').click();
 expect(await p.locator('#roll').innerText()==='Roll again','reduced motion');
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.locator('#roll').click();
 await p.waitForSelector('#roll:enabled');
 expect(await p.locator('.odds b').innerText()==='1 in 6','rolling odds');
 await p.keyboard.press('ArrowRight');
 await p.waitForFunction(()=>!document.getElementById('roll'));
 await p.locator('button[data-dismiss]').click();
 await p.waitForSelector('.family-title');
 await p.locator('#more').click();
 await p.locator('#about').click();
 await p.waitForSelector('dialog.about[open]');
 await p.keyboard.press('Escape');
 await p.locator('#more').click();
 await p.locator('#surprise').click();
 await p.waitForSelector('dialog.detail[open]');
 await check('surprise');
 }finally{await browser.close()}
}
run().catch(e=>{errors.add(e.stack);console.error(e)}).finally(()=>{
 const report={viewports:sizes,checks:count,fullStoriesChecked:stories,errors:[...errors],unavailable:[...files]};
 fs.writeFileSync('reports/'+(safari?'webkit':offline?'offline':quick?'quick':'devices')+'.json',JSON.stringify(report,null,2)+'\n');
 console.log(count,'checks,',stories,'stories,',errors.size,'errors,',files.size,'missing assets.');
 console.log([...errors].slice(0,12));
 if(errors.size||files.size)process.exitCode=1;
})
