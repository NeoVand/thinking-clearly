// Make proof sheets from the published stills. Their source of truth is
// the selected frame of the film, not the original concept sheets.
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const {sharp}=require('./motion/stage.cjs');
const plates=require('../editorial/plates.json');
const captions=Object.assign({},...['cover-alts','scenes-a-alts','scenes-b-alts','repairs'].map(name=>require('../editorial/'+name+'.json')));
const audit='reports/previews';
fs.mkdirSync(audit,{recursive:true});
async function sheet(main,index){
 const stem=audit+'/'+(main?'covers':'scenes')+String(index+1).padStart(2,'0');
 const contact=[],labels=[];
 for(let k=0;k<9;k++){
   const n=index*9+k, id=(main?'p':'s')+n;
   const file='edition/art/prints/'+id+'.webp';
   const thumb=await sharp(file).resize(192,192,{fit:'cover'}).png().toBuffer();
   contact.push({input:thumb,left:4+(k%3)*196,top:4+Math.floor(k/3)*196});
   labels.push({id,title:plates[main?n:Math.floor(n/2)].title,description:captions[id]});
 }
 await sharp({create:{width:592,height:592,channels:3,background:'#eee'}}).composite(contact).png().toFile(stem+'.png');
 fs.writeFileSync(stem+'.json',JSON.stringify(labels,null,1)+'\n');
}
(async()=>{
 for(let i=0;i<18;i++){
   if(i<9)await sheet(true,i);
   await sheet(false,i);
 }
 console.log('27 proof sheets generated from current gallery and example prints.');
})().catch(e=>{console.error(e);process.exitCode=1});
