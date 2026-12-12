#!/usr/bin/env node
// Rasterize the existing ReWatch SVG as a full-bleed, opaque iOS app icon.
// Run on the generated Capacitor project: npm install --no-save --no-package-lock sharp@0.34.5
// then node scripts/generate-ios-icon.cjs
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
const root=path.resolve(__dirname,'..');
const source=path.join(root,'icons','rewatch.svg');
const catalog=path.join(root,'ios','App','App','Assets.xcassets','AppIcon.appiconset');
const output=path.join(catalog,'AppIcon.png');

(async()=>{
  if(!fs.existsSync(source))throw new Error('Missing ReWatch SVG source');
  if(!fs.existsSync(catalog))throw new Error('Missing generated iOS AppIcon asset catalog');
  await sharp(source,{density:256})
    .resize(1024,1024)
    .flatten({background:'#405DE6'})
    .png({compressionLevel:9})
    .toFile(output);
  const metadata=await sharp(output).metadata();
  if(metadata.width!==1024||metadata.height!==1024||metadata.hasAlpha){
    throw new Error('iOS icon must be an opaque 1024×1024 PNG');
  }
  const manifest={
    images:[{filename:'AppIcon.png',idiom:'universal',platform:'ios',size:'1024x1024'}],
    info:{author:'xcode',version:1}
  };
  fs.writeFileSync(path.join(catalog,'Contents.json'),JSON.stringify(manifest,null,2)+'\n');
  console.log('ReWatch iOS icon created (1024x1024, opaque) from existing SVG.');
})().catch(error=>{console.error(error);process.exitCode=1});
