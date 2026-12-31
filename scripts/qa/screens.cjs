// Save one screenshot for every view, including full articles with research
// notes expanded. Pass an optional output folder and a local index.html path.
const fs=require("fs"),path=require('path'),{pathToFileURL}=require('url');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules']}));
const {sharp}=require('../../scripts/motion/stage.cjs');
const {perFamily}=require('./catalogue.cjs');
process.chdir(path.resolve(__dirname,'../..'));
const folder=path.resolve(process.argv[2]||'reports/screens/complete')+'/';
fs.mkdirSync(folder,{recursive:true});
const url=pathToFileURL(path.resolve(process.argv[3]||'edition/index.html')).href;
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const page=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const board=async(name,files,w=460,h=288,n=3)=>{
  const ps=[];for(const [i,f]of files.entries())ps.push({input:await sharp(folder+f+'.jpg').resize(w,h,{position:'top'}).png().toBuffer(),left:(i%n)*(w+8),top:Math.floor(i/n)*(h+8)});
  await sharp({create:{width:n*(w+8)-8,height:Math.ceil(files.length/n)*(h+8)-8,channels:3,background:'#534b43'}}).composite(ps).jpeg({quality:90}).toFile(folder+name+'.jpg');
};
async function snap(route,tag=route.replace('/','-'),full=false){
 if(route==='map'&&tag!=='about')await page.goto('about:blank');
 await page.goto(url+'#'+route);
 await page.waitForFunction(([view,slug])=>{
   if(document.body.dataset.mode!==(view==='examples'?'life':view))return false;
   const reader=document.querySelector('dialog[open]');
   return slug?reader&&selected?.slug===slug:!reader;
 },route.split('/'));
 if(route==='posters'){
   const toggle=page.getByRole('button',{name:tag==='directory'?'Index':'Gallery',exact:true});
   if(await toggle.count())await toggle.click();
 }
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
const views=['map','posters','examples','attention','posters/inattentional-blindness'];
for(const r of views)await snap(r);
await snap('evidence');await snap('posters','directory');await snap('posters/confirmation-bias');await snap('map','about');await page.keyboard.press('Escape');
await board('survey',['map','evidence','directory','posters','examples','attention','posters-inattentional-blindness','posters-confirmation-bias','about']);
console.log('Screens ready');
for(const [width,height]of [[390,844],[820,1180]]){await page.setViewportSize({width,height});for(const r of views)await snap(r,width+'-'+r.replace('/','-'))}
await page.setViewportSize({width:1440,height:900});
const groups=await page.evaluate(()=>sections.map(g=>g.id)),articles=await page.evaluate(()=>atlas.map(e=>e.slug));
for(const r of [...groups,'posters','examples'])await snap(r,'full-'+r,true);
for(const id of articles){
 await snap('posters/'+id,'read-'+id);
 await page.evaluate(()=>{const d=document.querySelector('dialog');d.querySelector('details').open=true;d.style.cssText='position:relative;inset:auto;max-height:none;height:auto;overflow:visible;margin:20px auto';});
 await page.locator('dialog').screenshot({path:folder+'article-'+id+'.jpg',quality:85});await page.evaluate(()=>document.querySelector('dialog').removeAttribute('style'));
}
// Two rows per family keep the six sets together on the contact sheet.
await board('stories',articles.map(id=>'read-'+id),162,101,perFamily/2);
await board('families',groups.map(r=>'full-'+r),360,270,3);
// The collections have different row counts. Preserve both full scrolls and
// line up their footers on the proof without cropping or stretching either.
const [prints,scenes]=await Promise.all(['posters','examples'].map(r=>
  sharp(folder+'full-'+r+'.jpg').resize({height:3000}).png().toBuffer({resolveWithObject:true})));
await sharp({create:{width:prints.info.width+8+scenes.info.width,height:3000,channels:3,background:'#534b43'}})
  .composite([{input:prints.data,left:0,top:0},{input:scenes.data,left:prints.info.width+8,top:0}])
  .jpeg({quality:90}).toFile(folder+'walls.jpg');
console.log('Finished',fs.readdirSync(folder).length);
}finally{await b.close()}})();
