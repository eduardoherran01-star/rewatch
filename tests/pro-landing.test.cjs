const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const landing=fs.readFileSync(path.join(root,'pro.html'),'utf8');
const build=fs.readFileSync(path.join(root,'scripts/build-web.cjs'),'utf8');

test('premium preview is transparently labeled as not available for purchase',()=>{
  assert.match(landing,/PRO · EN DESARROLLO/);
  assert.match(landing,/Ningún plan Pro\/Creator está disponible para compra/);
  assert.match(landing,/precios y beneficios pueden cambiar/);
});
test('commercial page only advertises legitimate source-grounded AI summaries',()=>{
  assert.match(landing,/transcripción que tengas permiso de procesar/);
  assert.match(landing,/Vista conceptual · no resultado de IA real/);
  assert.match(landing,/No procede de un video de terceros/);
  assert.match(landing,/no garantiza acceso automático a sus transcripciones/);
});
test('the build publishes the premium landing as static marketing content without payments',()=>{
  assert.match(build,/'pro.html'/);
  assert.match(landing,/href="\.\/index.html"/);
  assert.doesNotMatch(landing,/buy\.stripe\.com|checkout\.stripe\.com|stripe\.redirectToCheckout|/);
});
