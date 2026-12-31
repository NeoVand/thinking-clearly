// Keep the three related readings in the same order as the illustrated strip.
// Only the reader's captions and interpretation ship with the site.
const fs=require('node:fs');
const {familyNames}=require('./qa/catalogue.cjs');
const objects=require('../editorial/objects.json');
const essays={};
for(const name of familyNames){
  const items=require('../editorial/essays/'+name.toLowerCase()+'.json');
  for(const [slug,{title,links,pair,alt}] of Object.entries(items)){
    if(Object.hasOwn(essays,slug))throw new Error('Duplicate chapter '+slug);
    essays[slug]={title,links,pair,alt,object:objects[slug]};
  }
}
const text='// Generated from editorial/essays and editorial/objects.json by scripts/essays.cjs\n'+
  'window.essays = '+JSON.stringify(essays,null,2)+';\n'+
  'window.connections = Object.fromEntries(Object.entries(window.essays).map(([id,essay])=>\n'+
  '  [id,essay.links.map(([to,,caption])=>[to,caption])]));\n';
fs.writeFileSync('edition/connections.js',text);
console.log('Assembled',Object.keys(essays).length,'illustrated essays.');
