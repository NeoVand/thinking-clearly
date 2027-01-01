const fs=require('node:fs'), path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const plates=require('../editorial/plates.json');
const optional=f=>fs.existsSync('editorial/'+f+'.json')?require('../editorial/'+f+'.json'):{};
const alts={...optional('cover-alts'),...optional('scenes-a-alts'),...optional('scenes-b-alts'),...optional('repairs')};
const contents=Object.fromEntries(plates.map(({title,part,cover},i)=>{
  const story=require('../editorial/'+part+'/content.json')[title];
  const plate='p'+i,spots=['s'+i*2,'s'+(i*2+1)];
  const cases=story.cases.map(([k,v,a],j)=>[k,v,alts[spots[j]]||a]);
  return [title,{...story,plate,art:alts[plate]||cover[0].toUpperCase()+cover.slice(1)+'.',spots,cases,example:cases[0][1]}];
}));
fs.writeFileSync('edition/stories.js','// Generated from editorial/ by scripts/assemble.cjs\nconst stories = '+JSON.stringify(contents,null,2)+';\n');
console.log('Compiled',plates.length,'stories with',Object.keys(alts).length,'reviewed illustration descriptions.');

require('./essays.cjs');
require('./studies.cjs');
require('./names.cjs');

// Each set follows the eight sitters on one sheet of engraved portraits.
const quotations=fs.readdirSync('editorial/quotations').filter(file=>file.endsWith('.json'))
  .sort((a,b)=>parseInt(a)-parseInt(b))
  .flatMap(file=>require('../editorial/quotations/'+file));
const byIdea=Object.fromEntries(quotations.map(([id,...credit])=>[id,credit]));
if(Object.keys(byIdea).length!==quotations.length)throw Error('Duplicate quotation id');
fs.writeFileSync('edition/quotations.js','// Generated from editorial/quotations by scripts/assemble.cjs\nconst quotations = '+JSON.stringify(byIdea,null,2)+';\n');
