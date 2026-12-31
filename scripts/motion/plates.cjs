// The approved plates remain on their original impressions. Everything else
// is drawn as complete frames, either in the studio or on a model sheet.
const kept=new Set(['0','1','3','4','5','wide0','wide2','wide3','wide4','wide5',
  'p0','p13','p22','p49']);
const engraved={...require('./clockwork.cjs'),...require('./elements.cjs'),...require('./comparisons.cjs')};
const {revised}=require('./impressions.cjs');
for(const id of revised)delete engraved[id];
module.exports={kept,engraved};
