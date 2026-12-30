// Assemble the deployable tree separately. The portable reader does not need
// to carry the social images or route the reader out to a public host.
const fs=require('node:fs'), path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const destination='reports/publish';
fs.rmSync(destination,{force:true,recursive:true});
fs.cpSync('edition',destination,{recursive:true});
require('./share-pages.cjs');
