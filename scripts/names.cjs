// Private editorial keys tie together text and artwork. Published paths follow
// the names readers see, for both full entries and shorter notes.
const fs=require('node:fs');
const {familyNames,perFamily}=require('./qa/catalogue.cjs');
const {strict:assert}=require('node:assert');
const catalogue={}, owners=new Map();
const notes=require('../editorial/names/notes.json');
const slug=s=>s.normalize('NFKD').toLowerCase().replace(/[’'\p{M}]/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
for(const family of familyNames){
  const file=family.toLowerCase()+'.json';
  const expected=Object.keys(require('../editorial/essays/'+file));
  const rows=require('../editorial/names/'+file);
  assert.equal(expected.length,perFamily);
  assert.deepEqual(Object.keys(rows).sort(),expected.sort(),family+' name coverage');
  for(const [id,{title,aliases=[],related=[],terms=[],sources=[]}] of Object.entries(rows)){
    assert(!Object.hasOwn(catalogue,id),id);
    const labels=[...aliases,...related,...terms];
    if(title)labels.push(title);
    assert(labels.length&&labels.every(v=>typeof v==='string'&&v.trim()===v&&v&&!/[<>]/.test(v)),id);
    assert(sources.every(u=>/^https?:/.test(u)),id+' sources');
    for(const name of [...aliases,...(title?[title]:[])]){
      const key=name.toLowerCase().replace(/[’']/g,'');
      assert(!owners.has(key),name+' credited twice on '+id+' / '+owners.get(key));
      owners.set(key,id);
    }
    // Keep sources in the editorial record alongside the terms they support.
    catalogue[id]={title,aliases,related,terms,notes:notes[id]||[]};
  }
}
for(const [id,entries] of Object.entries(notes)){
  assert(Object.hasOwn(catalogue,id),id);
  const keys=new Set();
  for(const note of entries){
    const {title,line,body,terms}=note;
    const path=slug(title);
    assert(/^[a-z][a-z-]+$/.test(path)&&!keys.has(path)&&path!=='research',id);
    assert(title&&line&&body&&Array.isArray(terms),id);
    keys.add(path);
    note.slug=path;
  }
}
// A route from a familiar expression to a relevant essay is not an alias.
// Credit a shared reference once, and keep it out of the printed names.
const readings=require('../editorial/names/reading-paths.json').map(({lookups,matches,ideas=Object.keys(matches)})=>{
  for(const [id,names] of Object.entries(matches)){
    assert(Object.hasOwn(catalogue,id),id);
    const row=catalogue[id];
    row.nearby=Array.from(new Set([...(row.nearby||[]),...names]));
  }
  for(const id of ideas)assert(Object.hasOwn(catalogue,id),id);
  return {lookups,ideas};
}).filter(({lookups})=>lookups.length);
fs.writeFileSync('edition/names.js','// Generated from editorial/names by scripts/names.cjs\n'+
  'const slug = '+slug.toString()+';\n'+
  'const vocabulary = '+JSON.stringify(catalogue,null,2)+';\n'+
  'const readingPaths = '+JSON.stringify(readings)+';\n');
console.log('Indexed names for',Object.keys(catalogue).length,'ideas.');
