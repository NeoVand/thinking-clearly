// The public build never serves this loopback-only tool or its records.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const base=path.resolve(__dirname,'../../output/Design/Sunburst/press');
const port=Number(process.env.REVIEW_PORT||4296);
const home='http://127.0.0.1:'+port;
const page=fs.readFileSync(path.join(base,'index.html'),'utf8');
const token=fs.readFileSync(path.join(base,'.review-key'),'utf8');
const works=JSON.parse(page.match(/const data=(.*);/)[1]);
const index=new Map(works.map(d=>[d.kind+'/'+d.id,d]));
const gallery='/Design/Sunburst/press/';
const files=new Map();
for(const d of works)for(const f of [d.now,d.master,d.before])files.set(gallery+f,path.join(base,f));
for(const match of page.matchAll(/(?:url\(|href=")((?:\.\.\/|Second-Look)[^"\)]+)(?:\)|")/g)){
 const file=match[1];
 if(!/\.(woff2|pdf|zip|png|webp)$/.test(file))continue;
 const full=path.resolve(base,file);
 if(!full.startsWith(path.resolve(base,'../../..')+path.sep))throw Error('Outside artwork directory');
 files.set(new URL(file,home+gallery).pathname,full);
}
const dir=process.env.REVIEW_DIR||path.join(os.homedir(),'Library/Application Support/Second Look/Reviews');
fs.mkdirSync(dir,{recursive:true,mode:0o700});
const file=path.join(dir,'sunburst.json'),journal=path.join(dir,'sunburst.ndjson');
const records=Object.create(null);
let revision=0;
if(fs.existsSync(journal)){
 for(const line of fs.readFileSync(journal,'utf8').split('\n').filter(Boolean)){
  const row=JSON.parse(line);records[row.key]=row;revision=row.revision;
 }
}
function snapshot(){
 fs.writeFileSync(file+'.tmp',JSON.stringify({edition:'Sunburst',revision,records},null,2)+'\n',{mode:0o600,flush:true});
 fs.renameSync(file+'.tmp',file);
}
const mime={'.png':'image/png','.gif':'image/gif','.webp':'image/webp','.pdf':'application/pdf','.zip':'application/zip','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
 const end=(code,body='')=>{res.writeHead(code);res.end(body)};
 if(req.headers.host!==home.slice(7))return end(403);
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Cache-Control','no-store');
 const route=req.url.split('?')[0];
 try{
 if(route==='/review'){
   const origin=req.headers.origin;
   if(origin&&origin!==home&&origin!=='null')return end(403);
   if(origin==='null'){
     res.setHeader('Access-Control-Allow-Origin','null');
     res.setHeader('Access-Control-Allow-Methods','GET, POST');
     res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Print-Room');
     res.setHeader('Access-Control-Allow-Private-Network','true');
   }
   if(req.method==='OPTIONS')return end(204);
   if(req.headers['x-print-room']!==token)return end(403);
   res.setHeader('Content-Type','application/json; charset=utf-8');
   if(req.method==='GET')return end(200,JSON.stringify({revision,records}));
   if(req.method!=='POST'||req.headers['content-type']!=='application/json')return end(405);
   let body='';
   req.setEncoding('utf8');
   for await(const chunk of req){body+=chunk;if(body.length>70000)return end(413)}
   let change;
   try{change=JSON.parse(body)}catch{return end(400)}
   if(!change||!index.has(change.key))return end(400);
   const {key,decision,note,updated}=change,item=index.get(key);
   if(!['','accept','reject','regenerate','rethink'].includes(decision)||typeof note!=='string'||note.length>6000||!Number.isSafeInteger(updated)||updated<1||updated>Date.now()+60000)return end(400);
   const prior=records[key];
   if(prior&&prior.updated>=updated)return end(200,JSON.stringify(prior));
   const row={key,title:item.name,art:item.now,master:item.master,decision,note,updated,at:new Date(updated).toISOString(),revision:revision+1};
   fs.appendFileSync(journal,JSON.stringify(row)+'\n',{mode:0o600,flush:true});
   records[key]=row;revision=row.revision;snapshot();
   return end(200,JSON.stringify(row));
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return end(405);
 if(route==='/'){res.setHeader('Location',gallery);return end(302)}
 if(route===gallery||route===gallery+'index.html'){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'");
   return end(200,page);
 }
 const target=files.get(route);
 if(!target||!fs.existsSync(target))return end(404);
 const size=fs.statSync(target).size;
 res.setHeader('Content-Type',mime[path.extname(target)]);
 res.setHeader('Cache-Control','private, max-age=300');
 res.setHeader('Content-Length',size);
 if(req.method==='HEAD')return end(200);
 const stream=fs.createReadStream(target);
 stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
 }catch{if(!res.headersSent)end(500);else res.destroy()}
});
server.listen(port,'127.0.0.1',()=>{snapshot();console.log('Reviewing',works.length,'works at',home)});
