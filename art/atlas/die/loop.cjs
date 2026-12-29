// Preserve the closing hold in the source animation and reuse the complete
// opening keyframe for it, avoiding a grain shift from lossy delta encoding.
const fs = require("node:fs");
const bytes = fs.readFileSync(process.argv[2]);
const chunks = [];
for(let i=12; i<bytes.length;){
 const size = bytes.readUInt32LE(i+4);
 const next = i+8+size+(size%2);
 chunks.push(bytes.subarray(i,next));
 i=next;
}
const isFrame = b=>b.toString("ascii",0,4)==="ANMF";
const first = chunks.findIndex(isFrame);
const last = chunks.findLastIndex(isFrame);
if(first<0 || last<=first)throw Error("Missing WebP animation.");
const duration=chunks[last].readUIntLE(20,3);
if(duration<100)throw Error("Expected closing hold.");
chunks[last]=Buffer.from(chunks[first]);
chunks[last].writeUIntLE(duration,20,3);
const encoded=Buffer.concat([bytes.subarray(0,12),...chunks]);
encoded.writeUInt32LE(encoded.length-8,4);
fs.writeFileSync(process.argv[3],encoded);
