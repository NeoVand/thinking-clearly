// Test the reader under a local HTTP origin. Browser CSS image masks follow
// different cross-origin rules from ordinary <img> elements on file: pages.
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'../..'));
const {ideaCount,familyNames}=require('./catalogue.cjs');
const pkg=name=>require(require.resolve(name,{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const {chromium,webkit}=pkg('playwright'),sharp=pkg('sharp');
const safari=process.argv.includes('--webkit');
const home='https://reader.test/';
const url=home+'?theme=dark#posters/';

(async()=>{
  // A straight cut through the last scanline leaves a visible rule between
  // the landscape and the exercise. Check the actual desktop and phone art.
  for(const i of familyNames.keys()){
    for(const folder of ['','phone/']){
      for(const plate of folder?['shore','night']:['shore','night','ornament']){
        const file='edition/art/'+folder+'print-house/'+plate+'-'+i+'.webp';
        const image=sharp(file),{height,width}=await image.metadata();
        const edge=image.extract({top:height-1,left:0,width,height:1});
        const row=await (folder?edge.extractChannel('alpha'):edge.removeAlpha()).raw().toBuffer();
        const ground=folder||plate==='night'?0:255;
        assert.ok(row.every(n=>Math.abs(n-ground)<16),file+' has a clipped bottom edge');
      }
    }
  }
  const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({reducedMotion:'reduce'});
    const errors=[];
    p.setDefaultTimeout(8500);
    p.on('pageerror',e=>errors.push(e.message));
    await p.route(home+'**',r=>r.fulfill({path:path.join('edition',new URL(r.request().url()).pathname.slice(1)||'index.html')}));
    const css=(selector,key,pseudo)=>p.locator(selector).first().evaluate((el,[key,pseudo])=>getComputedStyle(el,pseudo)[key],[key,pseudo]);
    const contrast=async (selector,background=selector)=>{
      const luminance=rgb=>{
        const channels=rgb.match(/\d+/g).slice(0,3).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
        return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
      };
      const a=luminance(await css(selector,'color')),b=luminance(await css(background,'backgroundColor'));
      assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,'low contrast '+selector);
    };
    const open=async slug=>{
      await p.goto(url+slug);
      await p.waitForFunction(slug=>selected?.slug===slug&&document.querySelector('dialog[open] h1')?.textContent===selected.name,slug);
      await p.evaluate(()=>document.fonts.ready);
    };
    const noOverflow=async()=>{
      const overflow=await p.locator('dialog[open]').evaluateAll(ds=>ds.map(d=>d.scrollWidth-d.clientWidth));
      assert.ok(overflow.length&&overflow.every(n=>n<=1),p.url()+' overflows '+overflow);
    };
    const visibleInk=async selector=>{
      // Wait for the portrait itself. Fonts and the article can be ready
      // before the browser has decoded the artwork on a direct visit.
      if(selector==='.full-plate'){
        const portrait=p.locator('.full-plate');
        await portrait.locator('.portrait-player:not([aria-busy])').waitFor();
        await portrait.evaluate(async el=>{
          const mask=new Image();
          mask.src=getComputedStyle(el).maskImage.slice(5,-2);
          await Promise.all([mask.decode(),el.querySelector('.portrait-still').decode()]);
        });
        assert.equal(await p.locator('.full-plate .portrait-still[data-master]').count(),1,'expected the original full portrait');
        assert.equal(await p.locator('.full-plate [data-playing],.full-plate [data-portrait-failed]').count(),0);
        assert.equal(await css('.full-plate .portrait-still','objectPosition'),await css('.full-plate','maskPosition'),'mask aligns with the drawing');
      }
      // A blocked or broken mask renders the entire plate transparent.
      const shot=await p.locator(selector).screenshot();
      const {data}=await sharp(shot).resize(56,64).removeAlpha().raw().toBuffer({resolveWithObject:true});
      assert.ok(data.filter(n=>n>100).length>1200,'blank plate '+p.url());
    };
    await p.setViewportSize({width:1440,height:1100});
    await open('confirmation-bias');
    assert.equal(await css('.hero-plate','mixBlendMode'),'normal');
    assert.equal(await css('.full-plate','mixBlendMode'),'normal');
    assert.match(await css('.full-plate','maskImage'),/reader-impression/);
    assert.match(await css('.spread','backgroundImage','::after'),/print-house\/night-0\.webp/);
    assert.equal(await css('.spread','backgroundSize','::after'),'contain');
    assert.match(await css('.casebook','backgroundImage','::before'),/print-house\/ornament-0\.webp/);
    assert.equal(await css('.story-third','mixBlendMode'),'normal');
    assert.equal(await p.locator('.story-third img').count(),3);
    const panorama=p.locator('.story-third img').first();
    await panorama.evaluate(img=>{img.loading='eager';return img.decode()});
    assert.match(await panorama.getAttribute('src'),/endings\/confirmation.webp/);
    assert.match(await p.locator('.history-object img').getAttribute('src'),/objects\/confirmation.webp/);
    for(const name of ['book','scope','quotes','quill','rose']){
      assert.ok((await css('.spot.'+name,'content')).includes('reader-'+name+'.webp'),name);
      assert.equal(await css('.spot.'+name,'filter'),'none');
    }
    assert.match(await css('.folio','backgroundImage'),/paper.webp/);
    assert.equal(await css('.spread','backgroundImage'),'none','The grain should continue through the divider');
    assert.equal(await css('.full-plate .portrait-still','objectPosition'),'50% 0%');
    assert.match(await p.locator('.full-plate .portrait-still').getAttribute('src'),/folio\/0\.webp/);
    await visibleInk('.full-plate');
    await p.locator('#theme').click();
    assert.match(await css('.spread','backgroundImage','::after'),/print-house\/shore-0\.webp/);
    assert.equal(await css('.full-plate','maskImage'),'none');
    assert.match(await css('.full-plate .portrait-player','maskImage'),/reader-impression/,
      'the light still and every moving frame must share one cut edge');
    assert.equal(await css('.full-plate','mixBlendMode'),'multiply');
    // Make even a one-pixel leak obvious. Measure the fitted drawing, not
    // the enclosing column, which can have space below or beside the ink.
    const still=p.locator('.full-plate .portrait-still');
    const box=await still.boundingBox();
    const width=Math.min(box.width,box.height*.75),height=width*4/3;
    const x=Math.ceil(box.x+(box.width-width)/2),y=Math.ceil(box.y);
    const probe=await p.addStyleTag({content:'.full-plate .portrait-still{filter:brightness(0)}'});
    const clip={x,y,width:Math.floor(width)-1,height:Math.floor(height)-1};
    const pixels=await sharp(await p.screenshot({clip})).greyscale().raw().toBuffer();
    await probe.evaluate(el=>el.remove());
    assert.ok(pixels.includes(0),'the ink in the middle should remain visible');
    for(let i=0;i<pixels.length;i++){
      const col=i%clip.width,row=Math.floor(i/clip.width);
      if(!col||!row||col===clip.width-1||row===clip.height-1)
        assert.ok(pixels[i]>170,'exposed film edge at '+col+','+row);
    }
    await p.locator('#theme').click();
    await p.locator('.share-toggle').click();
    assert.equal(await css('.share-options','backgroundColor'),await css('dialog.detail','backgroundColor'));
    await contrast('.share-toggle','dialog.detail');
    await p.keyboard.press('Escape');
    await p.locator('#about').click();
    assert.match(await css('.about .reader','content'),/reader-cat/);
    await noOverflow();
    await p.keyboard.press('Escape');
    const customExercises=[
      [1440,1100,'confirmation'],[820,1100,'social-proof'],[390,844,'anchoring'],
      [320,568,'sunk-cost'],[390,844,'planning']
    ];
    for(const [width,height,id] of customExercises){
      await p.setViewportSize({width,height});
      await open(await p.evaluate(id=>lookup[id].slug,id));
      const landscape=await css('.spread','backgroundImage','::after');
      assert.equal(landscape.includes('/phone/print-house/'),width<=680,id);
      assert.equal(await css('.spread','mixBlendMode','::after'),width<=680?'normal':'screen',id);
      assert.ok((await css('.exercise-print','content')).includes('reader-'+id+'.webp'),id);
      assert.equal(await css('.exercise-print','filter'),'none');
      const answer=p.locator('.exp-answer');
      const before=await answer.textContent();
      if(id==='sunk-cost')await p.locator('.exp-bill input').press('End');
      else await p.locator('.exp-controls button').first().click();
      assert.notEqual(await answer.textContent(),before,id);
      if(['confirmation','planning'].includes(id))await contrast('.experiment button[aria-pressed=true]');
      await p.locator('.folio-notes summary').click();
      assert.equal(await css('.citations a','color'),await css('.exp-answer','color'));
      assert.equal(await p.locator('.related .link-idea').count(),3);
      await noOverflow();
    }
    await open('inattentional-blindness');
    await visibleInk('.full-plate');
    assert.match(await p.locator('.full-plate .portrait-still').getAttribute('src'),/ornaments\/whale\.webp/);
    await p.locator('.jump').click();
    await p.keyboard.press('Enter');
    await p.locator('.exp-answer strong').waitFor();
    // The print, prompt and choices share a center line on desktop. Try both
    // choices and check that the explanation never shifts the buttons.
    for(const width of [320,1001,1440]){
      await p.setViewportSize({width,height:900});
      const count=await p.evaluate(custom=>{
        const sheet=document.querySelector('dialog.detail');
        let tests=0;
        for(const {id} of atlas){
          const html=window.experiments.markup(id);
          if(!html)throw Error('No exercise for '+id);
          sheet.querySelector('.experiment').outerHTML=html;
          window.experiments.mount(sheet,id);
          const exp=sheet.querySelector('.experiment');
          if(custom.includes(id))continue;
          if(!exp.querySelector('.exp-choices'))throw Error('Missing field test for '+id);
          const replies=new Set(),results=new Set();
          const buttons=[...exp.querySelectorAll('button')];
          if(buttons.length!==2||!exp.querySelector('.exp-medallion img'))throw Error('Choices or artwork missing for '+id);
          const center=el=>{
            const rect=el.getBoundingClientRect();
            return rect.top+rect.height/2;
          };
          if(innerWidth>1000){
            const y=center(exp.querySelector('.exp-intro'));
            for(const sel of ['.exp-medallion','.exp-choices']){
              if(Math.abs(center(exp.querySelector(sel))-y)>1)throw Error('Misaligned '+sel+' for '+id);
            }
          }
          for(const button of buttons){
            const [seal,label]=button.children;
            if(Math.abs(center(seal)-center(label))>1)throw Error('Misaligned option label for '+id);
            const y=button.offsetTop;
            button.click();
            const practice=exp.querySelector('.exp-practice');
            if(!practice?.offsetHeight||practice.textContent!==lookup[id].action)throw Error('Missing practical step for '+id);
            if(!button.matches('[aria-pressed=true]')||Math.abs(button.offsetTop-y)>1)throw Error('Moved choice for '+id);
            if([exp,button,exp.querySelector('.exp-answer')].some(el=>el.scrollWidth>el.clientWidth+2))throw Error('Exercise overflow for '+id);
            replies.add(exp.querySelector('.exp-answer').textContent.trim());
            results.add(exp.dataset.result);
          }
          if(replies.size!==2||replies.has('')||!results.has('yes')||!results.has('no'))throw Error('Missing feedback for '+id);
          tests++;
        }
        return tests;
      },customExercises.map(([,,id])=>id));
      assert.equal(count,ideaCount-customExercises.length);
    }
    await p.setViewportSize({width:390,height:844});
    await open('gamblers-fallacy');
    await p.locator('#roll').click();
    await p.locator('#roll:enabled').waitFor();
    assert.match(await p.locator('.die-game .main-art').getAttribute('src'),/faces\/[1-6]\.webp/);
    await visibleInk('.die-game .main-art');
    await noOverflow();
    // Local previews need an embedded fallback for the browser's file: policy.
    const local=pathToFileURL('edition/index.html').href+'?theme=dark#posters/';
    await p.goto(local+'planning-fallacy');
    await visibleInk('.full-plate');
    await p.goto(local+'gamblers-fallacy');
    await visibleInk('.die-game .main-art');
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','verified night artwork, theme switching, all',ideaCount,'exercises, rolling die, notes, sharing and About.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
