// The edition is assembled and checked from the same inputs as the browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
process.chdir(path.resolve(__dirname,'..'));
require('./assemble.cjs');
const src=['outline.js','ideas.js','stories.js'].map(f=>fs.readFileSync('edition/'+f,'utf8')).join('\n');
const {outline,sequence,stories}=vm.runInNewContext(src+'\n;({outline,sequence,stories})');
const checks=[],warn=[],errors=[],read=new Set(),marks=new Set(),links=new Set(),seen=new Map(),titles=new Set();
let references=0;
function check(ok,label){if(!ok)errors.push(label);else checks.push(label)}
function unique(key,text,title){
 if(!seen.has(key))seen.set(key,new Set());
 const set=seen.get(key);
 check(!set.has(text),title+' · repeated '+key+' · '+text);set.add(text);
}
function validateArt(name,alt,title){
 const p=typeof name==='number'?'edition/art/press-'+name+'.webp':'edition/art/prints/'+name+'.webp';
 if(!fs.existsSync(p)){errors.push('Missing '+p+' · '+title);return}
 const data=fs.readFileSync(p),hash=createHash('sha256').update(data).digest('hex');
 check(data.subarray(8,12).toString()==='WEBP'&&data.length>1024,'WebP · '+p);
 check(!marks.has(hash),'Distinct illustration · '+p);
 marks.add(hash);
 check(alt?.length>6,'Missing description · '+title+' '+name);
 read.add(name);
}
const {folioArt}=vm.runInNewContext(fs.readFileSync('edition/artbook.js','utf8')+'\nwindow',{window:{}});
const plates=new Set();
function checkPlate(e){
 const whale=e.plate==='p4';
 const file='edition/art/'+(whale?'ornaments/whale':'folio/'+e.plate)+'.webp';
 if(!whale){
  const alt=folioArt[e.plate];
  check(alt?.length>14,'Missing reading description '+file);
  unique('portrait description',alt,file);
 }
 if(!fs.existsSync(file)){errors.push('Missing '+file);return}
 const bytes=fs.readFileSync(file);
 check(bytes.subarray(8,12).toString()==='WEBP'&&bytes.length>1024,'Reading WebP '+file);
 plates.add(createHash('sha256').update(bytes).digest('hex'));
}
const summary={};
for(const [group,topics] of Object.entries(outline)){
 const lead=sequence.find(x=>x.family===group);
 check(lead&&topics.some(([title])=>lead.name===title),group+' lead');
 summary[group]=topics.length;
 for(const [name,question] of topics){
  titles.add(name);
  const e=name===lead.name?lead:stories[name];
  if(!e){errors.push('Missing story '+name);continue}
  const id=e.id||name.toLowerCase().replaceAll('’','').replace(/[^a-z0-9]+/g,'-');
  unique('id',id,name);
  check(question?.length>7,name+' · question');
  const fields={line:17,idea:48,thought:14,action:40,limit:48,note:75};
  for(const [key,max] of Object.entries(fields)){
    const text=e[key];
    check(text&&typeof text==='string'&&text.trim()===text&&!/\b(?:undefined|draft|TBD|Lorem|Dobelli)\b|[<>]/i.test(text),name+' · '+key);
    unique(key,text,name);
    if(text.split(/\s+/g).length>max)warn.push(name+' · '+key+' · longer than '+max+' words');
  }
  validateArt(e.plate,e.art,name);
  if(id!=='gambler')checkPlate(e);
  check(e.cases.length===2&&e.spots.length===2,name+' · two scenes');
  e.cases.forEach(([k,v,a],i)=>{
   check(k?.length>2&&v?.length>35,name+' · case '+i);
   unique('scene',v,name);
   validateArt(e.spots[i],a,name);
  });
  check(e.sources.length>0,name+' · research');
  for(const [title,href] of e.sources){
    references++;
    check(title.length>4&&/^https:\/\//.test(href)&&URL.canParse(href),name+' · bad reference '+href);
    links.add(href);
  }
 }
}
check(titles.size===87&&Object.keys(stories).length===81&&sequence.length===6,'Full coverage');
check(marks.size===261&&read.size===261,'All 261 images');
check(plates.size===86&&Object.keys(folioArt).length===85&&fs.readdirSync('edition/art/folio').filter(f=>f.endsWith('.webp')).length===85,'86 distinct feature prints');
const reviewed=Object.assign({},...['cover-alts','scenes-a-alts','scenes-b-alts'].map(f=>fs.existsSync('editorial/'+f+'.json')?require('../editorial/'+f+'.json'):{}));
check(Object.keys(reviewed).length===243,'Manual art pass');
for(let i=1;i<=6;i++){
  check(fs.existsSync('edition/art/faces/'+i+'.webp'),'Face '+i);
  for(let j=1;j<=6;j++)check(fs.existsSync('edition/art/rolls/'+i+'-'+j+'.webp'),'Roll '+i+'-'+j);
}
const report={topics:titles.size,families:summary,scenes:titles.size*2,illustrations:marks.size,featurePrints:plates.size,descriptionsReviewed:Object.keys(reviewed).length,references,uniqueLinks:links.size,checksPassed:checks.length,warn,errors};
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/edition.json',JSON.stringify(report,null,2)+'\n');
console.log({...report,errors:errors.length});
if(errors.length){console.error(errors.slice(0,8));process.exitCode=1}
