/* Rebuild, test both engines, verify the one-file edition and print the wall.
   Runs only on this machine. Use --quick for an early design pass. */
const fs=require('node:fs'), path=require('node:path'),http=require('node:http');
const {spawn}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
const quick=process.argv.includes('--quick'), stamp=new Date().toISOString().replace(/[:.]/g,'-');
fs.mkdirSync('reports/reviews',{recursive:true});
const folder=path.resolve('edition');
const failed=[],log=[];
const serve=http.createServer((req,res)=>{
  try{
    const key=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1)||'index.html');
    const file=key==='proof.html'?path.resolve('output/Second-Look-Complete.html'):path.resolve(folder,key);
    if(key!=='proof.html'&&!file.startsWith(folder+path.sep))throw Error();
    const type={'.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.gif':'image/gif','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json','.webp':'image/webp','.html':'text/html'}[path.extname(file)];
    if(!type||!fs.statSync(file).isFile())throw Error();
    res.writeHead(200,{'Content-Type':type,'Content-Length':fs.statSync(file).size});
    fs.createReadStream(file).pipe(res);
  }catch{res.writeHead(404);res.end()}
});
function run(...args){
 return new Promise(resolve=>{
   const p=spawn(process.execPath,args,{env:{...process.env,EDITION_PORT:String(serve.address().port)},stdio:['ignore','pipe','pipe']});
   const start=Date.now();
   const lines=[];
   const collect=chunk=>{process.stdout.write(chunk);lines.push(String(chunk))};
   p.stdout.on('data',collect);p.stderr.on('data',collect);
   const timeout=setTimeout(()=>p.kill('SIGTERM'),180000);
   p.on('close',code=>{
     clearTimeout(timeout);
     log.push({args,code,seconds:(Date.now()-start)/1000,output:lines.join('')});
     if(code!==0)failed.push(args.join(' '));
     resolve(code===0);
   });
 });
}
serve.listen(0,'127.0.0.1',async()=>{
 try{
  await run('scripts/prints.cjs');
  await run('scripts/review.cjs');
  if(!quick)await run('scripts/motion/verify.cjs');
  if(!failed.length){
   if(quick)await run('scripts/qa/devices.cjs','--quick');
   else{
     await run('scripts/qa/devices.cjs');
     await run('scripts/qa/devices.cjs','--webkit');
     await run('scripts/qa/families.cjs');
     await run('scripts/qa/families.cjs','--webkit');
     for(const test of ['gaze','walls','connections','finder','light','masthead','phone','scenes','clouds','nocturne','night-sky','night-reader','turn','print-room','spot-it']){
       await run('scripts/qa/'+test+'.cjs');
       await run('scripts/qa/'+test+'.cjs','--webkit');
     }
     await run('scripts/qa/marks-motion.cjs');
     await run('scripts/qa/marks-motion.cjs','--webkit');
     await run('scripts/qa/motion.cjs');
     await run('scripts/qa/motion.cjs','--webkit');
     if(await run('scripts/build-pages.cjs')){
       await run('scripts/qa/sharing.cjs');
       await run('scripts/qa/sharing.cjs','--webkit');
     }
     if(!failed.length&&await run('build-edition.cjs')){
       await run('scripts/qa/devices.cjs','--offline');
       await run('scripts/qa/motion.cjs','--offline');
       await run('scripts/qa/night-sky.cjs','--offline');
       await run('scripts/qa/print-room.cjs','--offline');
       await run('scripts/qa/poster.cjs');
     }
   }
  }
 }finally{
   serve.close();
   fs.mkdirSync('reports/reviews',{recursive:true});
   const result={stamp,quick,failed,log};
   fs.writeFileSync('reports/reviews/'+stamp+'.json',JSON.stringify(result,null,2)+'\n');
   console.log(failed.length?'Fix and retest: '+failed.join(', '):'Automated checks passed. Inspect reports/screens and reports/previews for visual quality.');
   process.exitCode=failed.length?1:0;
 }
});
