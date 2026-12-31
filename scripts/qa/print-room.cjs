// Check the easel and an actual PNG save against the served edition.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {ideaCount,perFamily}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const {chromium,webkit}=require(require.resolve('playwright',{paths:[
  process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')
]}));
const safari=process.argv.includes('--webkit');
const home='http://127.0.0.1:'+(process.env.EDITION_PORT||4179)+'/'+(process.argv.includes('--offline')?'proof.html':'');

async function run(){
  const browser=await(safari?webkit.launch():chromium.launch({channel:'chrome'}));
  try{
    const errors=[],p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
    p.setDefaultTimeout(15000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(home+'#posters');
    // The web print and guide use the same artwork and reading copy. The
    // PDF adds navigation. Measure both at their natural size, before zoom.
    const issues=await p.evaluate(async()=>{
      await posterPage.ready();
      const ctx=document.createElement('canvas').getContext('2d'), bad=[];
      const overlap=(a,b)=>Math.min(a.r,b.r)>Math.max(a.x,b.x)+1&&
        Math.min(a.b,b.b)>Math.max(a.y,b.y)+1;
      for(const e of atlas){
        const book=posterPage.plan(e,{guide:true}),print=posterPage.plan(e);
        const content=print.lines.map(l=>l.s).join(' ');
        const expected=[e.name,...e.aliases,e.idea,e.thought,e.history,e.note,e.question,e.action,
          ...e.cases.flatMap(c=>c.slice(0,2))];
        if(expected.some(s=>!content.includes(s)))bad.push(e.id+' copy');
        const path=e.id==='inattentional-blindness'?'ornaments/whale':'folio/'+e.plate;
        if(!print.images.some(m=>m.path===path&&m.h>550&&m.alt)||
           !e.cases.every(c=>print.images.some(m=>m.alt===c[2]&&m.mask)))bad.push(e.id+' cuts');
        const related=book.lines.filter(l=>l.href.startsWith('#item-'));
        if(!book.lines.some(l=>l.href==='#posters/'+e.slug)||related.length!==3||
           related.some(l=>lookup[l.href.slice(6)]?.name!==l.s))bad.push(e.id+' links');
        for(const page of [book,print]){
          const boxes=page.images.map(m=>({x:m.x+3,y:m.y+4,r:m.x+m.w-3,b:m.y+m.h-4}));
          for(const {s,t,x,y} of page.lines){
            ctx.font=(t.italic?'italic ':'')+t.weight+' '+t.size+'px '+t.family+', Georgia, serif';
            ctx.letterSpacing=t.tracking+'px';
            const m=ctx.measureText(s);
            const box={x:x-m.actualBoundingBoxLeft,r:x+m.actualBoundingBoxRight,
              y:y-m.actualBoundingBoxAscent,b:y+m.actualBoundingBoxDescent};
            if(box.x<8||box.r>952||box.y<8||box.b>1432||boxes.some(b=>overlap(box,b)))
              bad.push([e.id,s]);
            boxes.push(box);
          }
        }
      }
      return bad;
    });
    assert.deepEqual(issues,[],'Poster contents or spacing: '+JSON.stringify(issues.slice(0,5)));
    const buttons=p.locator('.print-card .view-print');
    const viewer=p.getByRole('dialog',{name:'Poster preview'});
    const ready=()=>viewer.locator('[aria-busy=false] canvas:visible').waitFor();
    const save=async(dialog,name,width,height)=>{
      const [download]=await Promise.all([
        p.waitForEvent('download'),dialog.getByRole('button',{name:'Download PNG'}).click()
      ]);
      assert.equal(download.suggestedFilename(),name);
      const file=fs.readFileSync(await download.path());
      assert.equal(file.toString('hex',0,8),'89504e470d0a1a0a');
      assert.deepEqual([file.readUInt32BE(16),file.readUInt32BE(20)],[width,height]);
    };
    // Exercise tab order before the browser takes focus for a file save.
    // macOS WebKit uses Option-Tab to include links and buttons.
    const tab=safari && process.platform==='darwin'?'Alt+Tab':'Tab';
    const links=p.locator('.broadside');
    await links.first().press(tab);
    assert.equal(await p.locator('.deck :focus').getAttribute('data-print'),'confirmation');
    await p.keyboard.press(tab);
    assert.equal(await p.locator('.deck :focus').getAttribute('href'),await links.nth(1).getAttribute('href'));
    await links.first().press(tab);
    await p.keyboard.press('Enter');
    await ready();
    assert.equal(await buttons.count(),ideaCount);
    const description=await viewer.getByRole('img').getAttribute('aria-label');
    for(const part of await p.evaluate(()=>[wall[0].name,wall[0].thought,wall[0].idea]))assert.ok(description.includes(part));
    await save(viewer,'second-look-confirmation-bias.png',2400,3600);
    await p.keyboard.press('ArrowLeft');
    await ready();
    assert.equal(await viewer.locator('.print-count').textContent(),ideaCount+' of '+ideaCount);
    assert.equal(p.url(),home+'#posters');
    await p.keyboard.press('Escape');
    await viewer.waitFor({state:'detached'});
    assert.ok(await buttons.first().evaluate(b=>document.activeElement===b));
    for(const width of [320,346,390,536,555,820,941,1080,1101,1132,1151,1366,1440]){
      await p.setViewportSize({width,height:width===1366?768:960});
      const clear=await p.locator('.print-card').evaluateAll(cards=>cards.every(card=>{
        const label=document.createRange();
        label.selectNodeContents(card.querySelector('.print-mark'));
        const button=card.querySelector('.view-print').getBoundingClientRect();
        const caption=label.getBoundingClientRect();
        return caption.right<=button.left && button.right<=card.getBoundingClientRect().right+1 &&
          caption.top>=button.top-1 && caption.bottom<=button.bottom+1;
      }));
      assert.ok(clear,'Poster labels and preview actions should have their own space at '+width);
    }

    // Record the actual prints on the full-resolution sheet. Its accessible
    // label can list all titles even when a drawing is missing or repeated.
    await p.evaluate(()=>{
      const ids=new Map(atlas.map(e=>{
        const path='sheet/'+e.plate;
        return [new URL(asset('art/'+path+'.webp'),document.baseURI).href,e.id];
      }));
      const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage,write=ctx.fillText,box=ctx.strokeRect;
      const painted=[],captions=[],frames=[];
      ctx.strokeRect=function(...args){
        if(this.canvas.matches('.collection-room .print-original'))frames.push(args);
        return box.apply(this,args);
      };
      ctx.drawImage=function(image,...args){
        if(this.canvas.matches('.collection-room .print-original')&&ids.has(image.src)){
          const [x,y,w,h]=args;
          painted.push({id:ids.get(image.src),x,y,w,h,center:x+w/2,
            aspect:image.naturalWidth/image.naturalHeight,blend:this.globalCompositeOperation});
        }
        return draw.call(this,image,...args);
      };
      ctx.fillText=function(text,x,y,...args){
        if(this.canvas.matches('.collection-room .print-original')&&painted.length){
          const i=painted.length-1,print=painted[i];
          if(Math.abs(x-print.x-print.w/2)<1 && y>print.y+print.h){
            const rows=captions[i]??=[];
            rows.push({text,y,width:this.measureText(text).width});
          }
        }
        return write.call(this,text,x,y,...args);
      };
      window.readPrint=()=>{
        ctx.drawImage=draw;
        ctx.fillText=write;
        ctx.strokeRect=box;
        const areas=document.querySelector('.collection-room .print-original').plates;
        return {painted,captions,areas,frames,copy:atlas.map(e=>[e.name,e.line]),expected:atlas.map(e=>e.id)};
      };
    });
    await p.locator('.wall-topics [data-group="evidence"]').click();
    await p.waitForFunction(()=>activeList===byGroup.evidence.articles);
    // A chapter still opens the entire poster, independent of the filter.
    const all=p.getByRole('dialog',{name:'Collection poster preview'});
    const online=!process.argv.includes('--offline');
    let attempts=0;
    if(online){
      await p.route(url=>url.pathname.endsWith('/frontispieces/chance-day.webp'),route=>{
        attempts++;
        return attempts===1?route.abort('failed'):route.continue();
      });
    }
    await p.locator('#collection-print').click();
    await all.locator('[aria-busy=false] canvas:visible').waitFor();
    if(online)assert.equal(attempts,2,'The print should recover from a failed chapter image');
    const {painted,expected,captions,copy,areas,frames}=await p.evaluate(()=>window.readPrint());
    assert.equal(painted.length,ideaCount);
    assert.deepEqual(frames,[],'No boxes around the hatched portraits');
    assert.deepEqual(painted.map(a=>a.id),expected,'All family illustrations should print once in reading order');
    // Check geometry independently of the renderer. All six chapters must
    // repeat the same square grid, with no overlaps or shortened last rows.
    const side=Math.sqrt(perFamily),first=painted[0];
    assert.ok(Number.isInteger(side));
    const dx=painted[1].center-first.center,dy=painted[side].y-first.y;
    const across=painted[perFamily].center-first.center,down=painted[3*perFamily].y-first.y;
    assert.ok(first.w>0&&first.w<first.h&&dx>first.w&&dy>first.h);
    assert.ok(first.h>=420&&first.h/dy>=.75,'Reserve three quarters of each row for the artwork');
    assert.ok(across>dx*(side-1)+first.w&&down>dy*(side-1)+first.h);
    for(const [i,print] of painted.entries()){
      const chapter=Math.floor(i/perFamily),slot=i%perFamily;
      const x=first.center+chapter%3*across+slot%side*dx;
      const y=first.y+Math.floor(chapter/3)*down+Math.floor(slot/side)*dy;
      assert.ok(Math.abs(print.center-x)<.01&&print.y===y&&print.h===first.h,print.id+' is off the grid');
      assert.equal(print.blend,'multiply',print.id+' should blend with the paper');
      assert.ok(print.w<dx&&Math.abs(print.w/print.h-print.aspect)<.001,print.id+' is cropped or distorted');
      const rows=captions[i],text=rows.map(r=>r.text);
      const link=areas[i];
      assert.ok(link.id===print.id&&link.x<=print.x&&link.y<=y&&link.width<=dx&&link.height<=dy&&
        link.x+link.width>=print.x+print.w&&link.y+link.height>=rows.at(-1).y,print.id+' cover link');
      assert.equal(text.slice(0,-2).join(' '),copy[i][0],print.id+' title');
      assert.equal(text.slice(-2).join(' '),copy[i][1],print.id+' two-line explanation');
      assert.ok(rows.every(r=>r.width<dx && r.y<print.y+dy-8),print.id+' text outside cell');
    }
    assert.equal(await all.locator('.collection-title').textContent(),'All '+ideaCount+' ideas');
    assert.ok(await all.getByRole('img').evaluate(el=>atlas.every(e=>el.getAttribute('aria-label').includes(e.name+'. '+e.line))));
    const width=await all.getByRole('img').evaluate(el=>el.clientWidth);
    assert.ok(width>=1400,'Use the available window width for the full collection');
    assert.equal(await all.locator('.print-easel').evaluate(el=>el.scrollTop),0);
    await all.getByRole('button',{name:'Zoom in'}).click();
    assert.ok(await all.getByRole('img').evaluate(el=>el.clientWidth)>width);
    await p.keyboard.press('0');
    assert.ok(await all.getByRole('img').evaluate(el=>el.clientWidth)<width);
    await all.getByRole('button',{name:'Fit poster to width'}).click();
    assert.equal(await all.getByRole('img').evaluate(el=>el.clientWidth),width);
    await all.getByRole('img').click();
    assert.ok(await all.locator('.print-easel').evaluate(el=>el.scrollWidth>el.clientWidth));
    // Neither the viewport crop nor the low-resolution screen proof may
    // affect the full PNG or the physical sheet.
    await save(all,'Second-Look.png',4800,6000);
    if(!safari&&!process.argv.includes('--offline')){
      const pdf=await p.pdf({format:'A4',printBackground:true});
      assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length,1);
      assert.ok(pdf.includes('/Width 4800')&&pdf.includes('/Height 6000'));
    }
    // An illustration can be reached from the whole wall or a chapter.
    await p.setViewportSize({width:390,height:844});
    const chapters=all.locator('.print-chapters button');
    await chapters.first().waitFor();
    for(let i=0;i<6;i++){
      await chapters.nth(i).click();
      const framed=await all.getByRole('img').evaluate(img=>{
        const view=img.parentElement.getBoundingClientRect(),r=img.getBoundingClientRect();
        const cuts=img.parentElement.querySelector('.print-original').plates;
        const inside=cuts.filter(cut=>r.left+cut.x*r.width/4800>=view.left-2&&
          r.left+(cut.x+cut.width)*r.width/4800<=view.right+2&&
          r.top+cut.y*r.height/6000>=view.top-2&&
          r.top+(cut.y+cut.height)*r.height/6000<=view.bottom+2);
        return inside.map(a=>a.id);
      });
      assert.deepEqual(framed,expected.slice(i*perFamily,(i+1)*perFamily));
    }
    await p.mouse.click(140,350);
    assert.ok(await all.getByRole('img').evaluate(el=>el.clientWidth)>4000);
    await all.getByRole('button',{name:'Fit poster to screen'}).click();
    assert.ok(await all.getByRole('img').evaluate(el=>el.clientWidth)<=390);
    await p.keyboard.press('Escape');
    await all.waitFor({state:'detached'});
    assert.ok(await p.locator('#collection-print').evaluate(b=>document.activeElement===b));
    await p.setViewportSize({width:320,height:568});
    const [total,href]=await p.evaluate(()=>[activeList.length,document.querySelectorAll('.broadside')[1].hash]);
    assert.equal(total,perFamily);
    await buttons.first().click();
    await viewer.getByRole('button',{name:'Next poster'}).click();
    await ready();
    assert.equal(await viewer.locator('.print-count').textContent(),'2 of '+total);
    assert.ok(await viewer.locator('button,a,canvas').evaluateAll(els=>els.every(el=>{
      const r=el.getBoundingClientRect();
      return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;
    })));
    await viewer.getByRole('link',{name:'Read the idea'}).click();
    await p.locator('dialog.detail[open]').waitFor();
    assert.equal(p.url(),home+href);
    assert.deepEqual(errors,[]);
    console.log(safari?'WebKit':'Chrome','passed single and collection previews, zoom, PNG export and filtered mobile reading.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
