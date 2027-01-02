// Build only from the checked edition content, images and licensed fonts.
const fs=require('node:fs'), path=require('node:path');
fs.mkdirSync(path.join(__dirname,'output'),{recursive:true});
const source=path.join(__dirname,'edition');
const read=(name,encoding='utf8')=>fs.readFileSync(path.join(source,name),encoding);
const files=fs.readdirSync(path.join(source,'art'),{recursive:true}).filter(name=>/\.(gif|webp)$/.test(name)&&name!=='tumble.webp');
const loader=`{
 const urls=Object.create(null);
 window.resolvePlate=path=>{
   if(!urls[path]){
     const node=document.getElementById('embedded-'+path);
     const bytes=Uint8Array.from(atob(node.textContent),s=>s.charCodeAt(0));
     urls[path]=URL.createObjectURL(new Blob([bytes],{type:path.endsWith('.gif')?'image/gif':'image/webp'}));
     node.remove();
   }
   return urls[path];
 };
}`;
const scripts=[loader,...['marks.js','names.js','outline.js','stories.js','ideas.js','experiments.js','gaze.js','walls.js','artbook.js','connections.js','studies.js','quotations.js','paper.js','surfaces.js','portraits.js','spread.js','finder.js','sharing.js','weather.js','theme.js','turn.js','entrance.js','spot-it.js','poster.js','print-room.js','phone.js','board.js','motion.js','light.js','night-sky.js'].map(name=>read(name))].join('\n');
const css=['board.css','atlas.css','collection.css','experiments.css','marks.css','ink.css','folio.css','walls.css','spread.css','atelier.css','map.css','light.css','sharing.css','finder.css','night.css','night-sky.css','night-reader.css','entrance.css','turn.css','collections.css','spot-it.css','print-room.css','phone.css','phone-gallery.css','phone-reader.css','scenes.css','essays.css','studies.css','tablet-shell.css','tablet-map.css','tablet-walls.css','tablet-reader.css','quotations.css','paper.css','surfaces.css','reader-motion.css','portrait-wall.css','portraits.css'].map(name=>read(name)).join('\n').replace(/url\((fonts\/[^)]+)\)/g,(_,name)=>'url(data:font/woff2;base64,'+read(name,'base64')+')');
const licenses=['dm-sans','fraunces','newsreader','alegreya-sc'].map(name=>read('fonts/'+name+'-LICENSE.txt')).join('\n');
const result=read('index.html')
 .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]+>/g,'')
 .replace(/href="favicon\.svg(?:\?v=\d+)?"/,'href="data:image/svg+xml;base64,'+read('favicon.svg','base64')+'"')
 .replace(/<link rel="stylesheet"[^>]+>/g,'').replace(/<script defer src="[^"]+"><\/script>/g,'')
 .replace('</head>',()=>'<style>'+css+'</style>\n<!--\n'+licenses.replaceAll('--','—')+'\n-->\n</head>')
 .split('</body>')[0];
// Write each illustration separately. A single base64 payload for the whole
// guide would exceed the maximum JS string size before reaching the reader.
const out=fs.openSync(path.join(__dirname,'output','Second-Look-Complete.html'),'w');
try{
 fs.writeFileSync(out,result);
 for(const name of files){
   const file='art/'+name.split(path.sep).join('/');
   fs.writeFileSync(out,'<script type="application/octet-stream" id="embedded-'+file+'">'+read(file,'base64')+'</script>\n');
 }
 fs.writeFileSync(out,'<script>'+scripts+'</script>\n</body></html>');
}finally{fs.closeSync(out)}
console.log('Self-contained edition with '+files.length+' image assets');
