// Builds the existing no-framework web app for Capacitor without changing its source.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const dest=path.join(root,'www');
const files=['index.html','pro.html','sw.js','manifest.webmanifest','icons/rewatch.svg','icons/rewatch-social.png','scripts/native-inbox.js','scripts/app-badge.js','styles/aurora.css','styles/studio.css'];
fs.rmSync(dest,{recursive:true,force:true});
for(const entry of files){
  const target=path.join(dest,entry);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(path.join(root,entry),target);
}
console.log('ReWatch: web assets built to www/');

/* Invite-only AI lab is not part of ordinary published builds.
 * The public API URL is safe to embed; never embed an OpenAI key or invite token. */
const aiEndpoint=process.env.REWATCH_AI_ENDPOINT||'';
const configPath=path.join(dest,'scripts','ai-config.js');
// A public URL is safe to publish. Authentication tokens and OpenAI secrets are NOT.
function emitConfig(endpoint){
  fs.writeFileSync(configPath,'window.REWATCH_AI_ENDPOINT = '+JSON.stringify(endpoint).replace(/</g,'\\u003c')+';\n');
}
emitConfig('');
if(aiEndpoint){
  const parsed=new URL(aiEndpoint);
  if(parsed.protocol!=='https:'||!parsed.hostname||parsed.username||parsed.password||
      parsed.search||parsed.hash||parsed.pathname!=='/v1/ai/summaries'){
    throw new Error('REWATCH_AI_ENDPOINT must be an HTTPS summary endpoint without credentials or query params');
  }
  emitConfig(parsed.href);
  let html=fs.readFileSync(path.join(root,'pilot','ai.html'),'utf8');
  html=html.replace('__REWATCH_AI_ENDPOINT_JSON__',JSON.stringify(parsed.href).replace(/</g,'\\u003c'));
  fs.writeFileSync(path.join(dest,'ai.html'),html);
  console.log('ReWatch: invitation-only AI pilot page included.');
}
