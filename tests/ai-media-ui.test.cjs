const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
test('primary pilot flow accepts video links without asking for files',()=>{
  const html=fs.readFileSync('pilot/ai.html','utf8');
  assert.match(html,/id="auto-run"/);
  assert.match(html,/sourceType:'video_link'/);
  assert.doesNotMatch(html,/id="media" type="file"/);
  assert.doesNotMatch(html,/id="media-run"/);
});
