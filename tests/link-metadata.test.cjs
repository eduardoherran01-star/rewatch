const {test}=require('node:test');
const assert=require('node:assert/strict');
const {platformUrl,metadataFields,publicDescription}=require('../api/link-metadata.mjs');
const html='<html><head><meta property="og:title" content="Video público"><meta name="description" content="Este video presenta los pasos para organizar un proyecto, definir responsables, establecer objetivos de cada equipo y comprobar los avances semanales con indicadores que ayuden a mejorar el trabajo en conjunto."></head></html>';
test('link mode accepts only trusted HTTPS public video hosts',()=>{
  assert.equal(platformUrl('https://youtu.be/abc').hostname,'youtu.be');
  for(const url of ['http://youtube.com/watch?v=x','https://youtube.com.evil.net/a','https://127.0.0.1/a','https://user:pass@youtube.com/a','https://example.org/a'])assert.throws(()=>platformUrl(url));
});
test('metadata supports different attribute ordering and HTML entities',()=>{
  const m=metadataFields('<meta content="Hola &amp; adiós" property="og:title"><meta content="Texto &quot;explicativo&quot;" name="description">');
  assert.equal(m.title,'Hola & adiós');assert.equal(m.description,'Texto "explicativo"');
});
test('public link with substantial description is marked ungrounded in video',async()=>{
  const result=await publicDescription('https://youtu.be/example',async()=>new Response(html,{status:200,headers:{'content-type':'text/html'}}));
  assert.equal(result.origin,'link_metadata');assert.equal(result.videoGrounded,false);assert.match(result.text,/responsables/);
});
test('missing metadata cannot create fabricated video summaries',async()=>{
  await assert.rejects(()=>publicDescription('https://youtu.be/example',async()=>new Response('<meta name="description" content="Watch this video">',{status:200,headers:{'content-type':'text/html'}})),/suficientemente detallada/);
});

test('Facebook shared links follow bounded same-platform redirects',async()=>{
 const calls=[]; const result=await publicDescription('https://fb.watch/example',async(url)=>{calls.push(url);return calls.length===1?new Response(null,{status:302,headers:{location:'https://www.facebook.com/reel/123'}}):new Response(html,{status:200,headers:{'content-type':'text/html'}})});assert.equal(calls.length,2);assert.equal(result.videoGrounded,false);
});
test('redirects to untrusted hosts or login are rejected',async()=>{
 for(const location of ['https://example.org/video','https://www.facebook.com/login.php'])await assert.rejects(()=>publicDescription('https://fb.watch/example',async()=>new Response(null,{status:302,headers:{location}})));
});
