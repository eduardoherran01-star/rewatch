const {test}=require('node:test');
const assert=require('node:assert/strict');
const {normalizeSource,validateSummary}=require('../scripts/ai-summary-contract.cjs');

test('does not accept URLs without user-provided, sufficiently detailed text',()=>{
  assert.throws(()=>normalizeSource({sourceType:'user_transcript',sourceText:'',url:'https://youtu.be/test',consent:true}),/insuficiente/);
});
test('rejects missing explicit consent or unknown source',()=>{
  assert.throws(()=>normalizeSource({sourceType:'user_transcript',sourceText:'a'.repeat(100),consent:false}),/consentimiento/);
  assert.throws(()=>normalizeSource({sourceType:'auto_scraped_video',sourceText:'a'.repeat(100),consent:true}),/no autorizado/);
});
test('description-only content cannot masquerade as a video transcript',()=>{
  const source=normalizeSource({sourceType:'description',sourceText:'A'.repeat(120),url:'https://www.instagram.com/reel/test',consent:true});
  assert.equal(source.videoGrounded,false);
  const result={sourceType:'description',videoGrounded:false,mainIdea:'Descripción del enlace',bullets:['Descripción del video suministrada']};
  assert.equal(validateSummary(result,source).label,'Resumen de la descripción');
  assert.throws(()=>validateSummary({...result,videoGrounded:true},source),/más evidencia/);
});
test('authorized transcription may support grounded video summaries',()=>{
  const source=normalizeSource({sourceType:'user_transcript',sourceText:'Ejemplo '.repeat(40),consent:true});
  const result={sourceType:'user_transcript',videoGrounded:true,mainIdea:'Ideas de la fuente',bullets:['Punto respaldado por la fuente'],actions:['Volver a revisar el video']};
  assert.equal(validateSummary(result,source).label,'Resumen basado en transcripción');
});
test('cannot fabricate timestamps when source is only description',()=>{
  const source=normalizeSource({sourceType:'description',sourceText:'Ejemplo '.repeat(40),consent:true});
  assert.throws(()=>validateSummary({sourceType:'description',videoGrounded:false,mainIdea:'Ideas',bullets:['Información del texto'],timestamps:[{seconds:20,label:'Paso 1'}]},source),/marcas de tiempo/);
});
test('rejects credential-bearing URLs and oversized unbounded text',()=>{
  assert.throws(()=>normalizeSource({sourceType:'user_notes',sourceText:'A'.repeat(100),url:'https://user:pass@example.com/a',consent:true}),/Enlace inválido/);
  assert.throws(()=>normalizeSource({sourceType:'user_notes',sourceText:'A'.repeat(80001),consent:true}),/supera/);
});
