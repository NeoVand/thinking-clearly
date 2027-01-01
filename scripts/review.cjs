// The edition is assembled and checked from the same inputs as the browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const {familyNames,perFamily,ideaCount,nonLeads}=require('./qa/catalogue.cjs');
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
const {connections,essays}=vm.runInNewContext(fs.readFileSync('edition/connections.js','utf8')+'\nwindow',{window:{}});
const {studies}=vm.runInNewContext(fs.readFileSync('edition/studies.js','utf8')+'\nwindow',{window:{}});
const researchLinks=new Set();
let researchCitations=0,researchWords=0;
function checkResearch(id){
 const study=studies[id];
 if(!study){errors.push('Missing research note '+id);return}
 const {title,alt,paragraphs,sources}=study;
 check(title?.trim().length>7,id+' · research title');
 check(alt?.trim().length>20,id+' · research illustration description');
 unique('research title',title,id);
 unique('research illustration description',alt,id);
 if(!Array.isArray(paragraphs)||!Array.isArray(sources)){errors.push('Malformed research note '+id);return}
 check(paragraphs.length===3&&paragraphs.every(p=>typeof p==='string'&&p.trim().length>0),id+' · three research paragraphs');
 const text=paragraphs.join(' ');
 researchWords+=text.replace(/\[\d+\]/g,'').trim().split(/\s+/).length;
 // Number sources in the order first cited. A repeated reference reuses its number.
 const cited=new Set([...text.matchAll(/\[(\d+)\]/g)].map(match=>match[1]));
 check(!/[\[\]]/.test(text.replace(/\[\d+\]/g,''))&&[...cited].join()===sources.map((_,i)=>i+1).join(),id+' · research citation numbering');
 const urls=new Set();
 for(const source of sources){
  if(!Array.isArray(source)||source.length!==3){errors.push('Malformed source '+id);continue}
  const [credit,label,url]=source;
  check(credit?.trim().length>2&&label?.trim().length>4&&/^https:\/\//.test(url)&&URL.canParse(url),id+' · research source '+url);
  urls.add(url);
  researchLinks.add(url);
  researchCitations++;
 }
 check(sources.length>=3&&urls.size===sources.length,id+' · at least three distinct research sources');
}
const families=new Map();
const summary={};
check(sequence.map(lead=>lead.family).join()===familyNames.join(),'All six family leads in map order');
check(Object.keys(outline).length===familyNames.length,'One outline per family');
for(const [group,topics] of Object.entries(outline)){
 const lead=sequence.find(x=>x.family===group);
 check(topics.length===perFamily,group+' · expected '+perFamily+' ideas, got '+topics.length);
 check(lead&&topics.some(([title])=>lead.name===title),group+' lead');
 summary[group]=topics.length;
 for(const [name,question] of topics){
  titles.add(name);
  const e=name===lead?.name?lead:stories[name];
  if(!e){errors.push('Missing story '+name);continue}
  const id=e.id||name.toLowerCase().replaceAll('’','').replace(/[^a-z0-9]+/g,'-');
  unique('id',id,name);
  families.set(id,group);
  check(question?.length>7,name+' · question');
  const fields={line:17,idea:48,thought:14,action:40,limit:48,note:75,history:62};
  for(const [key,max] of Object.entries(fields)){
    const text=e[key];
    check(text&&typeof text==='string'&&text.trim()===text&&!/\b(?:undefined|draft|TBD|Lorem|Dobelli)\b|[<>]/i.test(text),name+' · '+key);
    unique(key,text,name);
    if(text.split(/\s+/g).length>max)warn.push(name+' · '+key+' · longer than '+max+' words');
  }
  validateArt(e.plate,e.art,name);
  checkPlate(e);
  check(e.cases.length===2&&e.spots.length===2,name+' · two scenes');
  e.cases.forEach(([k,v,a],i)=>{
   check(k?.length>2&&v?.length>35,name+' · case '+i);
   unique('scene',v,name);
   validateArt(e.spots[i],a,name);
  });
  check(e.sources.length>0,name+' · research');
  check(e.historySources?.length>0,name+' · historical reference');
  check(e.line.length<=83,name+' · two-line poster caption');
  for(const [title,href] of [...e.sources,...e.historySources]){
    references++;
    check(title.length>4&&/^https:\/\//.test(href)&&URL.canParse(href),name+' · bad reference '+href);
    links.add(href);
  }
 }
}
check(titles.size===ideaCount&&families.size===ideaCount&&Object.keys(stories).length===nonLeads,'Full coverage');
const images=ideaCount*3; // The cover and both scene illustrations.
check(marks.size===images&&read.size===images,'All '+images+' unique illustrations');
// Every print includes a portrait, even the interactive die. The whale lives with the ornaments.
const features=ideaCount,folios=features-1;
check(plates.size===features&&Object.keys(folioArt).length===folios&&
 fs.readdirSync('edition/art/folio').filter(f=>f.endsWith('.webp')).length===folios,
 features+' distinct feature prints');
// A reader should be able to explore the whole book by following “See also”.
check(Object.keys(connections).length===families.size,'One set of suggestions per story');
check(Object.keys(studies).length===families.size,'One research note per story');
const quotations=vm.runInNewContext(fs.readFileSync('edition/quotations.js','utf8')+'\nquotations');
check(Object.keys(quotations).length===families.size,'One quotation per story');
let suggestions=0;
for(const [id,family] of families){
 checkResearch(id);
 const [author,quote,work,url]=quotations[id]||[];
 check([author,quote,work].every(s=>s?.trim().length>2)&&/^https:\/\//.test(url)&&URL.canParse(url),id+' · quotation and source');
 unique('quotation',quote,id);
 const edges=connections[id]||[];
 const essay=essays[id];
 for(const [key,len] of [['title',2],['object',3],['pair',3],['links',3]]){
  check(essay[key]?.length===len&&essay[key].every(s=>Array.isArray(s)||s.trim().length),id+' · '+key);
 }
 check(essay.alt?.length>20,id+' · panorama description');
 unique('panorama',essay.alt,id);
 unique('comparison',essay.pair[0],id);
 for(const folder of ['endings','objects','contrasts','studies','authors']){
  const file='edition/art/'+folder+'/'+id+'.webp';
  if(!fs.existsSync(file)){errors.push('Missing '+file);continue}
  const bytes=fs.readFileSync(file);
  check(bytes.subarray(8,12).toString()==='WEBP'&&bytes.length>1024,id+' · '+folder);
  unique('engraving',createHash('sha256').update(bytes).digest('hex'),id);
 }
 const targets=new Set(edges.map(([other])=>other));
 check(edges.length===3&&targets.size===3&&!targets.has(id),id+' · three different recommendations');
 check(edges.some(([other])=>families.get(other)!==family),id+' · no links outside the family');
 for(const [other,why] of edges){
  suggestions++;
  check(families.has(other),id+' · missing recommendation '+other);
  check(why?.trim()===why&&why.length>=20&&why.split(/\s+/).length<=22,id+' · caption length');
  unique('connection caption',why,id);
 }
 const visited=new Set([id]);
 for(const key of visited)for(const [other] of connections[key]||[])visited.add(other);
 check(visited.size===families.size,'Unreachable stories from '+id);
}
for(const key of Object.keys(summary)){
 for(const prefix of ['','horizon-']){
  const path='edition/art/atelier/'+prefix+key.toLowerCase()+'.webp';
  check(fs.existsSync(path),'Missing chapter print '+path);
 }
}
const reviewed=Object.assign({},...['cover-alts','scenes-a-alts','scenes-b-alts'].map(f=>fs.existsSync('editorial/'+f+'.json')?require('../editorial/'+f+'.json'):{}));
check(Object.keys(reviewed).length===nonLeads*3,'Manual art pass');
for(const key of read){
 if(typeof key==='string')check(reviewed[key]?.trim().length>6,'Missing reviewed illustration description '+key);
}
for(let i=1;i<=6;i++){
  check(fs.existsSync('edition/art/faces/'+i+'.webp'),'Face '+i);
  for(let j=1;j<=6;j++)check(fs.existsSync('edition/art/rolls/'+i+'-'+j+'.webp'),'Roll '+i+'-'+j);
}
const report={topics:titles.size,families:summary,scenes:titles.size*2,suggestions,essays:Object.keys(essays).length,engravings:seen.get("engraving").size,illustrations:marks.size,featurePrints:plates.size,descriptionsReviewed:Object.keys(reviewed).length,references,uniqueLinks:links.size,
 researchNotes:Object.keys(studies).length,researchWords,researchCitations,uniqueResearchLinks:researchLinks.size,checksPassed:checks.length,warn,errors};
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/edition.json',JSON.stringify(report,null,2)+'\n');
console.log({...report,errors:errors.length});
if(errors.length){console.error(errors.slice(0,8));process.exitCode=1}
