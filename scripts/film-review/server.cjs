// Private review station. Only serve the gallery, its art and the versioned review API.
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '../..');
const dir = process.env.REVIEW_ART || path.join(root, 'output/Design/Moving-Prints');
const saved = process.env.REVIEW_DIR || path.join(os.homedir(), 'Library/Application Support/Second Look/Reviews');
const port = Number(process.env.REVIEW_PORT || 4307);
const host = '127.0.0.1:' + port;
const journal = path.join(saved, 'moving-prints.ndjson');
const snapshot = path.join(saved, 'moving-prints.json');
fs.mkdirSync(saved, { recursive:true, mode:0o700 });
const votes = Object.create(null);
if (fs.existsSync(journal)) {
  for (const line of fs.readFileSync(journal,'utf8').split('\n').filter(Boolean)) {
    const row = JSON.parse(line);
    votes[row.key] = row;
  }
}
function state() {
  const { works, total } = JSON.parse(fs.readFileSync(path.join(dir, 'queue.json'), 'utf8'));
  const notes = path.join(dir,'audit.json');
  const audit = fs.existsSync(notes) ? JSON.parse(fs.readFileSync(notes,'utf8')) : {};
  return { total, works:works.map(({key,slug,id,name,family,stock,line,thought,number}) => ({
    key,slug,id,name,family,stock,line,thought,number, audit:audit[key], vote:votes[key],
    original:fs.existsSync(path.join(root,'output/Design/Native-Portraits/originals',slug+'.gif'))
  })) };
}
const staticFiles = {
  '/':'index.html', '/review.js':'review.js', '/review.css':'review.css',
  '/favicon.svg':'../../edition/favicon.svg', '/paper.webp':'../../edition/art/ornaments/paper.webp',
  '/edge.webp':'../../edition/art/nocturne/reader-impression.webp'
};
for(const font of ['fraunces','fraunces-italic','dm-sans','newsreader','newsreader-italic']) {
  staticFiles['/'+font+'.woff2']='../../edition/fonts/'+font+'.woff2';
}
const types = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',gif:'image/gif',
  jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2'};
http.createServer(async (req,res)=>{
  const send=(status,data,type='application/json')=>{
    res.writeHead(status,{'Content-Type':type});
    res.end(type==='application/json'?JSON.stringify(data):data);
  };
  const no=()=>send(404,{error:'Not found'});
  const file=(f,cache=false)=>{
    if(!fs.existsSync(f))return no();
    if(cache)res.setHeader('Cache-Control','private,max-age=31536000,immutable');
    res.writeHead(200,{'Content-Type':types[path.extname(f).slice(1)],'Content-Length':fs.statSync(f).size});
    fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res);
  };
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  if(req.headers.host!==host)return no();
  const url=req.url.split('?')[0];
  try {
    if(req.method==='POST' && url==='/api/vote'){
      if(req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json') return send(403,{error:'Wrong origin'});
      let text='';
      req.setEncoding('utf8');
      for await(const chunk of req){
        text+=chunk;
        if(text.length>32000)return send(413,{error:'Note too long'});
      }
      let data;
      try {data=JSON.parse(text)} catch {return send(400,{error:'Invalid vote'})}
      const {key,decision,note}=data||{};
      const item=state().works.find(x=>x.key===key);
      if(!item||!['good','redo','idea',''].includes(decision)||typeof note!=='string'||note.length>5000)
        return send(400,{error:'Invalid vote'});
      const row={key,slug:item.slug,name:item.name,decision,note,at:new Date().toISOString()};
      fs.appendFileSync(journal,JSON.stringify(row)+'\n',{mode:0o600,flush:true});
      votes[key]=row;
      fs.writeFileSync(snapshot+'.tmp',JSON.stringify(votes,null,2),{mode:0o600});
      fs.renameSync(snapshot+'.tmp',snapshot);
      return send(200,row);
    }
    if(req.method!=='GET')return no();
    if(Object.hasOwn(staticFiles,url))return file(path.resolve(__dirname,staticFiles[url]));
    if(url==='/api')return send(200,state());
    if(url==='/api/export'){
      res.setHeader('Content-Disposition','attachment; filename="second-look-reviews.json"');
      return send(200,state());
    }
    const match=url.match(/^\/(stills|proofs|films|frame|current)\/([a-z0-9-]+)(?:\/(\d{1,2}))?\.(webp|jpg|gif|png)$/);
    if(!match)return no();
    const [,section,key,index,ext]=match;
    const item=state().works.find(x=>x.key===key);
    if(!item)return no();
    if(section==='frame' && ext==='png' && Number(index)<16){
      const png=await sharp(path.join(dir,'films',key+'.gif'),{page:Number(index)}).png().toBuffer();
      res.setHeader('Cache-Control','private,max-age=604800,immutable');
      return send(200,png,'image/png');
    }
    if(section==='current'&&ext==='gif'&&item.original)
      return file(path.join(root,'output/Design/Native-Portraits/originals',item.slug+'.gif'));
    if({stills:'webp',proofs:'jpg',films:'gif'}[section]===ext)return file(path.join(dir,section,key+'.'+ext),true);
    return no();
  } catch(error) {
    console.error(error.message);
    if(!res.headersSent)send(500,{error:'Local storage unavailable'});
  }
}).listen(port,'127.0.0.1',()=>console.log('Second Look review at http://'+host+'/'));
