const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../output/Design/Sunburst/press');
const read=p=>fs.readFileSync(path.resolve(root,p),'utf8');
const rows=g=>JSON.parse(read(g+'.json'));
const exists=f=>fs.existsSync(path.join(root,f));
const brand=read('../index.html').match(/<a class="brand"[\s\S]*?<\/a>/)[0];
const data=[],pending=[],missing=[];
const add=(kind,id,name,before,now,master=now)=>{
 if(!exists(master)){pending.push(master);return}
 if(!exists(before))missing.push(before);
 if(!exists(now))now=master;
 data.push({kind,id,name,before,now,master});
};
for(const kind of ['portraits','panoramas']){
 for(const {id,name,source} of rows(kind))add(kind,id,name,'initial/'+source,source.replace('edition/','stage/'),'raw/'+kind+'/'+id+'.png')
}
for(const cat of ['posters','life','evidence','influence','attention','value','time','chance']){
 for(const fmt of ['','-small'])for(const theme of ['day','night']){
  const id=cat+fmt+'-'+theme,f='art/frontispieces/'+id+'.webp';
  const label=cat==='life'?'Examples':cat[0].toUpperCase()+cat.slice(1);
  add('banners',id,label+' / '+(fmt?'Phone':'Desktop')+' · '+(theme==='day'?'Day':'Night'),'initial/edition/'+f,'stage/'+f);
 }
}
const order=rows('portraits').map(r=>r.name);
const films=[...rows('lead-films'),...rows('story-films')].map(r=>({...r,kind:!r.name.includes(' / ')?'ideas':/^(wide|map|night)/.test(r.id)?'maps':'examples'}));
films.sort((a,b)=>order.indexOf(a.name.split(' / ')[0])-order.indexOf(b.name.split(' / ')[0]));
for(const {id,name,kind} of films)add(kind,id,name,'initial/edition/art/motion/'+id+'.gif','stage/art/motion/'+id+'.webp','raw/films/'+id+'.gif');
const src=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const tokenPath=path.join(root,'.review-key');
if(!fs.existsSync(tokenPath))fs.writeFileSync(tokenPath,require('node:crypto').randomBytes(32).toString('hex'),{mode:0o600,flag:'wx'});
const html=src('room.html').replace('<!--brand-->',brand)
 .replace('/*styles*/',()=>src('review.css'))
 .replace('/*review*/',()=>src('review.js'))
 .replace('REVIEW_KEY',read('.review-key')).replace('/*catalog*/',JSON.stringify(data).replaceAll('<','\\u003c'));
fs.writeFileSync(path.join(root,'index.html'),html,{mode:0o600});
fs.chmodSync(path.join(root,'index.html'),0o600);
console.log(data.length,'ready.',pending.length,'pending.',missing.length,'missing originals.',Object.fromEntries([...new Set(data.map(d=>d.kind))].map(k=>[k,data.filter(d=>d.kind===k).length])));
if(missing.length)console.log(missing);
