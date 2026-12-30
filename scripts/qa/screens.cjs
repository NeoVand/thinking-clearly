// Save one screenshot for every view, including full articles with research
// notes expanded. Pass an optional output folder and a local index.html path.
const fs=require("fs"),path=require('path'),{pathToFileURL}=require('url');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules']}));
const {sharp}=require('../../scripts/motion/stage.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const folder=path.resolve(process.argv[2]||'reports/screens/complete')+'/';
fs.mkdirSync(folder,{recursive:true});
const url=pathToFileURL(path.resolve(process.argv[3]||'edition/index.html')).href;
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const page=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const board=async(name,files,w=460,h=288,n=3)=>{
  const ps=[];for(const [i,f]of files.entries())ps.push({input:await sharp(folder+f+'.jpg').resize(w,h,{fit:name==='walls'?'contain':'cover',position:'top',background:'#534b43'}).png().toBuffer(),left:(i%n)*(w+8),top:Math.floor(i/n)*(h+8)});
  await sharp({create:{width:n*(w+8)-8,height:Math.ceil(files.length/n)*(h+8)-8,channels:3,background:'#534b43'}}).composite(ps).jpeg({quality:90}).toFile(folder+name+'.jpg');
};
async function snap(route,tag=route.replace('/','-'),full=false){
 if(route==='map'&&tag!=='about')await page.goto('about:blank');
 await page.goto(url+'#'+route);await page.waitForFunction(r=>document.body.dataset.mode===r.split('/')[0]&&Boolean(document.querySelector('dialog[open]'))===(r.includes('/')&&!r.includes('/page-')),route);
 if(route==='all')await page.getByRole('button',{name:tag==='directory'?'Index':'Gallery',exact:true}).click();
 if(tag==='about')await page.click('#about');
 await page.evaluate(async()=>{await document.fonts.ready;
   const plate=document.querySelector('dialog[open] .full-plate');
   if(plate){
     const image=new Image();
     image.src=plate.style.backgroundImage.slice(5,-2);
     await image.decode();
   }
   await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().height).map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));});
 await page.mouse.move(0,0);
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 await page.screenshot({path:folder+tag+'.jpg',quality:89,fullPage:full,animations:'disabled'});
}
const views=['map','all','posters','life','attention','all/inattentional-blindness'];
for(const r of views)await snap(r);
await snap('all','directory');await snap('all/confirmation');await snap('map','about');await page.keyboard.press('Escape');
await board('survey',['map','all','directory','posters','life','attention','all-inattentional-blindness','all-confirmation','about']);
console.log('Screens ready');
for(const [width,height]of [[390,844],[820,1180]]){await page.setViewportSize({width,height});for(const r of views)await snap(r,width+'-'+r.replace('/','-'))}
await page.setViewportSize({width:1440,height:900});
const groups=await page.evaluate(()=>sections.map(g=>g.id)),articles=await page.evaluate(()=>atlas.map(e=>e.id));
for(const r of ['all',...groups])await snap(r,'full-'+r,true);
const pages=await page.evaluate(()=>Object.fromEntries(['posters','life'].map(s=>[s,Math.ceil(atlas.length/(window.wallSize?.(s==='life')||6))])));
for(const r of ['posters','life'])for(let i=1;i<=pages[r];i++)await snap(r+'/page-'+i,'full-'+r+'-'+i,true);
for(const id of articles){
 await snap('all/'+id,'read-'+id);
 await page.evaluate(()=>{const d=document.querySelector('dialog');d.querySelector('details').open=true;d.style.cssText='position:relative;inset:auto;max-height:none;height:auto;overflow:visible;margin:20px auto';});
 await page.locator('dialog').screenshot({path:folder+'article-'+id+'.jpg',quality:85});await page.evaluate(()=>document.querySelector('dialog').removeAttribute('style'));
}
await board('stories',articles.map(id=>'read-'+id),162,101,9);
await board('families',groups.map(r=>'full-'+r),360,270,3);
await board('walls',['posters','life'].flatMap(r=>Array.from({length:pages[r]},(_,i)=>'full-'+r+'-'+(i+1))),212,220,5);
console.log('Finished',fs.readdirSync(folder).length);
}finally{await b.close()}})();
