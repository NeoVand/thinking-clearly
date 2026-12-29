// The approved plates remain on their original impressions. Everything else
// is drawn as complete frames, either in the studio or on a model sheet.
const kept=new Set(['0','1','3','4','5','wide0','wide2','wide3','wide4','wide5',
  'p0','p1','p13','p16','p18','p22','p24','p47','p49']);
const engraved={...require('./clockwork.cjs'),...require('./elements.cjs')};
module.exports={kept,engraved};
