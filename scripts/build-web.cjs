// Builds the existing no-framework web app for Capacitor without changing its source.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const dest=path.join(root,'www');
const files=['index.html','sw.js','manifest.webmanifest','icons/rewatch.svg','scripts/native-inbox.js','styles/aurora.css','styles/studio.css'];
fs.rmSync(dest,{recursive:true,force:true});
for(const entry of files){
  const target=path.join(dest,entry);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(path.join(root,entry),target);
}
console.log('ReWatch: web assets built to www/');
