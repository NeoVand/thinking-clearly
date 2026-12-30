// Check the easel and an actual PNG save against the served edition.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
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
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(home+'#posters');
    const buttons=p.locator('.print-card .view-print');
    const viewer=p.getByRole('dialog',{name:'Poster preview'});
    const ready=()=>viewer.locator('[aria-busy=false] canvas:visible').waitFor();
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
    assert.equal(await buttons.count(),87);
    assert.match(await viewer.getByRole('img').getAttribute('aria-label'),/Confirmation bias/);
    const [download]=await Promise.all([
      p.waitForEvent('download'),viewer.getByRole('button',{name:'Download PNG'}).click()
    ]);
    assert.equal(download.suggestedFilename(),'second-look-confirmation.png');
    const file=fs.readFileSync(await download.path());
    assert.equal(file.toString('hex',0,8),'89504e470d0a1a0a');
    assert.deepEqual([file.readUInt32BE(16),file.readUInt32BE(20)],[1800,2700]);
    await p.keyboard.press('ArrowLeft');
    await ready();
    assert.equal(await viewer.locator('.print-count').textContent(),'87 of 87');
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

    await p.setViewportSize({width:320,height:568});
    await p.selectOption('.wall-filter select','evidence');
    await p.waitForFunction(()=>activeList===byGroup.evidence.articles);
    const [total,href]=await p.evaluate(()=>[activeList.length,document.querySelectorAll('.broadside')[1].hash]);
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
    console.log(safari?'WebKit':'Chrome','passed poster preview, keyboard navigation, PNG export and filtered mobile reading.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
