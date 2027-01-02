// Run against a disposable archive, never the artist's votes or original artwork.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {createServer} = require('node:net');
const os = require('node:os');
const path = require('node:path');

async function check(){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'moving-prints-'));
  const available=createServer().listen(0,'127.0.0.1');
  await once(available,'listening');
  const port=available.address().port;
  await new Promise(done=>available.close(done));
  const origin=`http://127.0.0.1:${port}`;
  let server;
  async function start(){
    server=spawn(process.execPath,[path.join(__dirname,'server.cjs')],{
      env:{...process.env,REVIEW_ART:tmp,REVIEW_DIR:tmp,REVIEW_PORT:String(port)},
      stdio:['ignore','pipe','inherit']
    });
    await once(server.stdout,'data');
  }
  async function stop(){
    if(server && server.exitCode===null && !server.killed){
      server.kill();
      await once(server,'exit');
    }
  }
  const works=[{slug:'example',name:'Example',key:'example-111111111111',prompt:'private'}];
  const publish=()=>fs.writeFileSync(path.join(tmp,'queue.json'),JSON.stringify({total:1,works}));
  const vote=(key,decision,from=origin)=>fetch(origin+'/api/vote',{
    method:'POST',headers:{origin:from,'Content-Type':'application/json'},
    body:JSON.stringify({key,decision,note:'Keep the hands visible.'})
  });
  try{
    publish();
    await start();
    const key=works[0].key;
    assert.equal((await fetch(origin+'/queue.json')).status,404);
    assert.equal((await vote(key,'redo','https://example.org')).status,403);
    assert.equal((await vote('unknown','good')).status,400);
    assert.equal((await vote(key,'publish')).status,400);
    assert.equal((await vote(key,'redo')).status,200);
    works.push({...works[0],key:'example-222222222222'});
    publish();
    const result=await (await fetch(origin+'/api')).json();
    assert.equal(result.works.length,2);
    assert.equal(result.works[0].vote.decision,'redo');
    assert.equal(result.works[1].vote,undefined);
    assert.equal(result.works[0].prompt,undefined);
    assert.equal((await vote(works[1].key,'good')).status,200);
    await stop();
    await start();
    const saved=await (await fetch(origin+'/api/export')).json();
    assert.deepEqual(saved.works.map(x=>x.vote.decision),['redo','good']);
    assert.equal(saved.works[0].vote.note,'Keep the hands visible.');
    console.log('Verified private, persistent decisions for independent takes.');
  }finally{
    await stop();
    fs.rmSync(tmp,{recursive:true,force:true});
  }
}
check().catch(error=>{console.error(error);process.exitCode=1});
