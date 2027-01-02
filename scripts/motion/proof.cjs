// Compare poses throughout the action and inspect the quietest prints at peak movement.
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
const sharp=require(require.resolve('sharp',{paths:[process.cwd(),path.join(process.env.HOME,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]}));
const folder='reports/animation';
fs.mkdirSync(folder,{recursive:true});
async function show(name,ids,steps=[.24,.57,.84],cols=1,w=240){
 const wide=ids[0].startsWith('wide');
 const h=wide?w/2:ids.some(id=>/^(?:[0-5]|p\d+)$/.test(id))?Math.round(4*w/3):w,parts=[];
 for(const [i,id] of ids.entries()){
   const f='edition/art/motion/'+id+'.webp';
   const meta=await sharp(f,{animated:true}).metadata();
   for(const [j,t] of steps.entries()){
    const page=typeof t==='function'?t(id):Math.floor(t*meta.pages);
    parts.push({input:await sharp(f,{page}).resize(w,h,{fit:'contain',background:'#faf7eb'}).png().toBuffer(),left:(i%cols*steps.length+j)*(w+3),top:Math.floor(i/cols)*(h+4)});
   }
 }
 await sharp({create:{width:(w+3)*cols*steps.length,height:(h+4)*Math.ceil(ids.length/cols),channels:3,background:'#faf7eb'}}).composite(parts).jpeg({quality:93}).toFile(folder+'/'+name+'.jpg');
}
async function run(){
 await show('map',require('./impressions.cjs').maps,[0,.24,.54,.74],1,216);
 await show('doors',['0','1','2','3','4','5'],[.18,.43,.77],1,216);
 await show('banners',['wide0','wide1','wide2','wide3','wide4','wide5'],[.24,.58,.82],1,320);
 if(process.argv.includes('--doors'))return;
 await show('original-scenes',Array.from({length:12},(_,i)=>String(6+i)),[0,.28,.54,.76],2,162);
 if(fs.existsSync('reports/animation.json')){
   const quiet=JSON.parse(fs.readFileSync('reports/animation.json','utf8')).results
     .filter(row=>!row.id.startsWith('wide')&&Number.isInteger(row.peakFrame)).slice(0,18);
   if(quiet.length)await show('quiet',quiet.map(row=>row.id),[0,id=>quiet.find(row=>row.id===id).peakFrame],3,160);
 }
 const plates=require('../../editorial/plates.json').length;
 for(let j=0;j*9<plates;j++){
   await show('covers-'+j,Array.from({length:Math.min(9,plates-j*9)},(_,i)=>'p'+(9*j+i)),[.38,.65],3,180);
   await show('scenes-'+j,Array.from({length:Math.min(18,2*(plates-j*9))},(_,i)=>'s'+(18*j+i)),[.42,.63],3,148);
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
