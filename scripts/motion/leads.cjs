// Individual choreography for the six doors of the map, their 2:1
// counterparts and twelve illustrations from the original six stories.
const {ink,milk,red,gold,tau,part,ease,wave}=require('./ink.cjs');
const spots={
  6:[['wind',24,50,32,1],['dust',79,53,20]],
  7:[['tap',74,19,14,11],['trace',48,28,75,28]],
  8:[['tap',33,73,13,57],['shine',86,17,11]],
  9:[['shine',21,19,10],['shine',83,17,10]],
  10:[['fall',61,26,17],['shine',69,9,8]],
  11:[['tap',17,34,9,-36],['tap',52,35,9,2],['tap',83,34,9,30]],
  12:[['shine',37,60,13],['tap',18,16,13,-28]],
  13:[['shine',52,7,7],['dust',30,51,28]],
  14:[['fall',50,48,41,red],['fall',60,52,39,red]],
  15:[['rays',41,46,15,-94],['rays',60,46,15,87]],
  16:[['tap',52,18,15,68],['trace',31,90,68,90]],
  17:[['bubble',52,55,36],['shine',59,58,8]]
};
// The climber's route is measured from the centreline of each print.
const road=[[25,99],[23,97],[26,95],[56,92],[68,90],[74,88],[74,87],[70,86],[41,83],[31,81],[29,79],[28,78],[31,76],[42,74],[66,71],[74,68],[75,66],[69,64],[43,61],[36,60],[34,58],[37,56],[48,54],[63,52],[73,49],[75,47],[73,45],[47,41],[42,40],[44,38],[62,35],[68,33],[67,31],[58,29],[48,28],[45,26],[49,24],[60,23],[64,22],[62,20],[52,19],[50,17],[54,15],[57,14]];
const wideRoad=[[276,300],[215,289],[194,283],[192,278],[210,270],[243,264],[290,256],[380,247],[410,243],[425,238],[430,232],[419,226],[401,222],[356,217],[272,211],[246,206],[236,201],[242,195],[276,188],[326,182],[403,174],[435,168],[445,163],[445,158],[431,153],[400,148],[314,137],[291,133],[279,129],[277,125],[291,120],[319,116],[383,110],[407,106],[410,101],[396,97],[357,92],[308,86],[297,81],[296,78],[312,74],[334,71],[368,67],[382,64],[381,61],[373,58],[336,55],[322,51],[323,48],[353,40]].map(([x,y])=>[x/3,y/3]);
function lead(c,g,id,t){
 const wide=id.startsWith('wide'),k=+id.replace('wide','');
 // Coordinates stay isotropic. Wides measure 200 by 100.
 const {cue,cut,path,coin,oval,stroke,bird}=g;
 const z=wave(t);
 c.save();c.globalAlpha=Math.min(1,z*6);
 const which=wide?[0,2,3,1,4,5][k]:k;
 switch(which){
  case 0:{
   const x=wide?102:62,y=wide?39.5:39.5,r=wide?29:25;
   // A pair of narrow, reflected arcs cross the spectacle lens.
   c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();
   c.translate(x+(ease(t)*2-1)*r*1.55,y);c.rotate(.44);
   c.globalAlpha*=.37;
   cut([[-3,-42],[4,-42],[.8,42],[-4,42]],milk);
   cut([[6,-42],[8,-42],[4,42],[3,42]],milk);
   c.restore();
   cue(['shine',x+17,y-20,8],part(t,.43,.96));
   break;
  }
  case 1:{
   // An extra pair of spinning coins drops, bounces, then settles.
   for(let i=0;i<2;i++){
    const u=part(t,.02+i*.27,.64+i*.27);
    if(u<=0||u>=1)continue;
    const x=(wide?97:45)+u*(i?6:22),y=(wide?30:26)+(wide?17:22)*Math.min(1,(u/.68)**2)-4*wave(part(u,.68,1));
    c.save();c.globalAlpha*=Math.min(1,wave(u)*4);
    coin(x,y,3.3+1.2*wave(u),u);c.restore();
   }
   cue(['shine',wide?123:67,wide?49:46,7.5],part(t,.38,.86));
   cue(['ring',wide?155:81,89,15],part(t,.12,.93));break;
  }
  case 2:{
   const x=wide?99.4:46.5,y=wide?28:39.5;
   // The bird facing the viewer is the only one to blink.
   const shut=Math.max(wave(part(t,.21,.38)),wave(part(t,.77,.92)));
   if(shut>.15)for(const side of [-1,1]){
     const xx=x+side*(wide?7:5.95);
     oval(xx,y,2.4,2.7*shut,red);
     stroke([[xx-1.85,y],[xx,y+shut*.53],[xx+1.85,y]],ink,.95);
   }
   cue(['sound',x+4,y+14,11,-9],part(t,.24,.77));
   cue(['sound',x-4,y+14,11,189],part(t,.38,.91));break;
  }
  case 3:{
   cue(['wind',wide?89:6,wide?31:39,wide?41:34],t);
   cue(['wind',wide?53:57,wide?41:62,wide?32:34],part(t,.17,.93));
   const tip=wide?[140,52]:[50,48];
   cue(['tap',...tip,11,-103],part(t,.37,.88));
   break;
  }
  case 4:{
   const route=wide?wideRoad:road;
   path(route,ease(part(t,0,.94)),red);
   cue(['shine',wide?118:57,wide?5.5:6,5],part(t,.73,1));break;
  }
 }
 c.restore();
}
module.exports={lead,spots};
