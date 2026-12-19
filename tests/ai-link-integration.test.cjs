const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
test('automatic link analysis is offered without requiring user notes',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../pilot/ai.html'),'utf8');
 assert.match(html,/id="auto-run"/);assert.match(html,/sourceType:'link_metadata'/);
 assert.match(html,/if\(!automatic &&/);
});
test('worker imports restricted public metadata helper',()=>{
 const worker=fs.readFileSync(path.join(__dirname,'../api/worker.mjs'),'utf8');
 assert.match(worker,/publicDescription\(source.url\)/);
 assert.match(worker,/source.origin==='link_metadata'/);
});
