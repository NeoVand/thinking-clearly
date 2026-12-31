// The numbered citations belong to a chapter, not a global reading list.
// Sorting a bibliography must never silently change which paper a sentence cites.
const fs=require('node:fs');
const slugs=Object.keys(require('../editorial/objects.json'));
const illustrations=require('../editorial/research/illustrations.json');
const notes={};
for(const part of ['inquiry','social','value','time']){
  for(const [id,study] of Object.entries(require('../editorial/research/'+part+'.json'))){
    if(Object.hasOwn(notes,id)||!slugs.includes(id))throw new Error('Unknown or duplicate study '+id);
    notes[id]={...study,alt:illustrations[id]};
  }
}
const ordered=Object.fromEntries(slugs.map(id=>[id,notes[id]]));
fs.writeFileSync('edition/studies.js','// Generated from editorial/research by scripts/studies.cjs\nwindow.studies = '+JSON.stringify(ordered,null,2)+';\n');
console.log('Compiled',Object.keys(notes).length,'research notes.');
