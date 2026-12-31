// Each illustration is ~440 px tall on the 6000 px sheet. Use its own
// 576 px impression so opening the collection never downloads 96 full plates.
const {sharp}=require('./stage.cjs');
const fs=require('node:fs'),path=require('node:path');
const art=path.resolve(process.argv[2]||'edition/art');
const dir=path.join(art,'sheet');
fs.mkdirSync(dir,{recursive:true});
const entries=fs.readdirSync(path.join(art,'folio')).filter(f=>f.endsWith('.webp'));
entries.push('p4.webp');
async function render(){
 for(const file of entries){
   const src=path.join(art,file==='p4.webp'?'ornaments/whale.webp':'folio/'+file);
   const dst=path.join(dir,file);
   if(fs.existsSync(dst)&&fs.statSync(dst).mtimeMs>fs.statSync(src).mtimeMs)continue;
   await sharp(src).resize({height:576,withoutEnlargement:true})
    .webp({quality:90,effort:4,smartSubsample:true}).toFile(dst);
 }
 console.log('Checked '+entries.length+' collection thumbnails.');
}
render().catch(e=>{console.error(e);process.exitCode=1});
