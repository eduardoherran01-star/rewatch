const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const web=fs.readFileSync(path.join(root,'index.html'),'utf8');
const iconScript=fs.readFileSync(path.join(root,'scripts/generate-ios-icon.cjs'),'utf8');
const simulator=fs.readFileSync(path.join(root,'.github/workflows/ios-simulator.yml'),'utf8');
const testflight=fs.readFileSync(path.join(root,'.github/workflows/ios-testflight.yml'),'utf8');
const policy=fs.readFileSync(path.join(root,'docs/POLITICA_PRIVACIDAD_BORRADOR.md'),'utf8');

test('icon source exists and native builder produces opaque 1024px image',()=>{
  const source=fs.readFileSync(path.join(root,'icons/rewatch.svg'),'utf8');
  assert.match(source,/viewBox="0 0 512 512"/);
  assert.match(iconScript,/\.resize\(1024,1024\)/);
  assert.match(iconScript,/\.flatten\(/);
  assert.match(iconScript,/!metadata\.hasAlpha/);
  assert.match(iconScript,/AppIcon\.appiconset/);
  for(const flow of [simulator,testflight]){
    assert.match(flow,/scripts\/generate-ios-icon\.cjs/);
    assert.match(flow,/sharp@0\.34\.5/);
  }
});

test('privacy draft reflects actual local storage and discloses third-party font load',()=>{
  assert.match(web,/localStorage\.setItem\('rw3'/);
  assert.match(web,/fonts\.googleapis\.com/);
  assert.match(policy,/almacenamiento local/);
  assert.match(policy,/Google Fonts/);
  assert.match(policy,/GitHub Pages/);
  assert.match(policy,/PENDIENTE: dirección real de contacto/);
  assert.match(policy,/borrador para revisión/);
});

test('privacy draft is not prematurely presented as a verified App Store policy',()=>{
  assert.match(policy,/No debe publicarse como política definitiva/);
  assert.match(policy,/App Store Connect/);
});
