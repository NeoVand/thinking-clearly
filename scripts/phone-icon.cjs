// Render the same eye as the masthead in the safe area of a Home Screen tile.
const fs=require('node:fs'),path=require('node:path');
const {sharp}=require('./motion/stage.cjs');
const folder=path.join(__dirname,'../edition');
const html=fs.readFileSync(path.join(folder,'index.html'),'utf8');
const seal=html.match(/<svg id="second-look-seal"[^>]*>([\s\S]+?)<\/svg>/)[1];
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 136 136" width="1024" height="1024">
  <rect width="136" height="136" fill="#081624"/>
  <g transform="translate(17 29)" color="#ffd483">
    <style>.iris{fill:#ff4b22}.ink-pupil{fill:#160e10}.sclera{fill:#fff1d3}</style>
    ${seal}
  </g>
</svg>`;
Promise.all([180,192,512].map(size=>sharp(Buffer.from(svg)).resize(size)
  .png({compressionLevel:9}).toFile(path.join(folder,'icon-'+size+'.png'))))
  .catch(e=>{console.error(e);process.exitCode=1});
