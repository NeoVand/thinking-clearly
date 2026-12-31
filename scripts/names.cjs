// Titles are editorial choices. Stable IDs identify the artwork, the sources
// and every public URL, even if an earlier title is no longer on the page.
const fs=require('node:fs');
const {familyNames,perFamily}=require('./qa/catalogue.cjs');
const {strict:assert}=require('node:assert');
const catalogue={}, owners=new Map();
const notes=require('../editorial/names/notes.json');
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
  for(const {slug,title,line,body,terms} of entries){
    assert(/^[a-z][a-z-]+$/.test(slug)&&!keys.has(slug)&&slug!=='research',id);
    assert(title&&line&&body&&Array.isArray(terms),id);
    keys.add(slug);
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
  'const vocabulary = '+JSON.stringify(catalogue,null,2)+';\n'+
  'const readingPaths = '+JSON.stringify(readings)+';\n');
console.log('Indexed names for',Object.keys(catalogue).length,'ideas.');
