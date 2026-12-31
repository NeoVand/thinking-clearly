// Export the mobile map as a transparent layer on the reader's paper.
// Run from the project root after changing a sheet in art/edition/mobile.
const path = require('node:path');
const { sharp } = require('./motion/stage.cjs');
const source = file => path.join('art/edition/mobile',file);
const clear = {r:0,g:0,b:0,alpha:0};
const sheet = (width,height) => sharp({create:{width,height,channels:4,background:clear}});

// Separate the ink from the two paper colours. Coverage depends only on
// the printed colour, never on the distance from the edge of the sheet.
async function ink(name, night) {
  const {data,info:{width,height}} = await sharp(source('charts/'+name+'.webp')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const stock = night ? [3,16,27] : [254,237,209];
  for(let i=0; i<data.length; i+=4){
    const d = night ? Math.max(data[i]-4,data[i+1]-17,data[i+2]-29)
                    : Math.max(249-data[i],231-data[i+1],204-data[i+2]);
    const a = d<8 ? 0 : Math.min(1,Math.round(d/5)/12);
    // Unpremultiply the pale engraved strokes against their original paper.
    for(let c=0;c<3;c++){
      const v = a ? stock[c]+(data[i+c]-stock[c])/a : 0;
      data[i+c] = Math.min(255,Math.max(0,Math.round(v)));
    }
    data[i+3] = Math.round(a*255);
    // The open wedge between the swallow's wing and the moon belongs to
    // the new upper bank. Let its scalloped silhouette define that edge.
    if(name==='sunchart' && (i/4)%width>=927 && (i/4)%width<976 && i/4<width*23)data[i+3]=0;
  }
  return {input:await sharp(data,{raw:{width,height,channels:4}}).png().toBuffer(),width,height};
}
async function paint(night){
  const key=night?'star':'sun';
  const clouds=sharp(source(night?'cloud-crests-night.png':'cloud-crests.png'));
  const {width,height}=await clouds.metadata(),half=Math.floor(width/2);
  const halves=await Promise.all([0,half].map(async left=>{
    const image=await clouds.clone().extract({left,top:0,width:half,height}).png().toBuffer();
    return sharp(image).trim({threshold:18}).png().toBuffer();
  }));
  const puff=async(right,left,top,width,height)=>{
    const image=halves[Number(right)];
    return {left,top,input:await sharp(image).resize(width,height,{fit:'fill'}).png().toBuffer()};
  };
  async function print(name,width,height,layers){
    const file=path.join('edition/art/phone',key+name+'.webp');
    await sheet(width,height).composite(layers).webp({quality:90,effort:5,smartSubsample:true}).toFile(file);
  }
  const chart=await ink(key+'chart',night);
  const scape=await ink(key+'scape',night);
  const caps=night?[]:[
    await puff(false,-54,7,193,85),await puff(true,934,12,182,62)
  ];
  await print('chart',chart.width,chart.height+32,[{input:chart.input,top:32,left:0},...caps]);
  await print('scape',scape.width,scape.height+22,[
    {input:scape.input,top:22,left:0},
    await puff(false,-44,6,197,63),await puff(true,1640,4,201,66)
  ]);
  // On near-square phones the image is wider than the portrait print.
  // Keep the lettering at its original proportions and extend the coast.
  const wide=2880, high=1664;
  const header=await sharp(source(night?'square-night.png':'square-day.png')).resize(1248).png().toBuffer();
  const rose=await sharp(chart.input).extract({left:40,top:night?507:556,width:1000,height:1000})
    .resize(822)
    .composite([{input:Buffer.from('<svg width="822" height="822"><circle cx="411" cy="411" r="410"/></svg>'),blend:'dest-in'}])
    .png().toBuffer();
  const coast=night?154:125;
  const shore=await sharp(scape.input).extract({top:scape.height-coast,left:0,width:scape.width,height:coast})
    .resize(wide).png().toBuffer();
  await print('chart-wide',wide,high,[
    {input:header,left:(wide-1248)/2,top:74},
    {input:rose,left:(wide-822)/2,top:543},
    {input:shore,gravity:'south'}
  ]);
}
(async()=>{await paint(false);await paint(true)})().catch(e=>{console.error(e);process.exitCode=1});
