// Keep the expected shape independent of the generated edition. A missing
// story must fail review, even if the gallery and index both omit it.
const familyNames=['Evidence','Influence','Attention','Value','Time','Chance'];
const perFamily=16;
const ideaCount=familyNames.length*perFamily;
const nonLeads=ideaCount-familyNames.length;
module.exports={familyNames,perFamily,ideaCount,nonLeads};
