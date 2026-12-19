#!/usr/bin/env node
'use strict';
// No paid AI call, no API key and no invite code required.
// Usage: node scripts/smoke-ai-pilot.cjs https://example.workers.dev https://your-web.example
const raw=process.argv[2]||'';
const allowedWebOrigin=process.argv[3]||'https://eduardoherran01-star.github.io';
try{
  const v=new URL(allowedWebOrigin);
  if(v.origin!==allowedWebOrigin||v.protocol!=='https:')throw Error('bad origin');
}catch{console.error('El segundo argumento debe ser el origen HTTPS exacto de la web.');process.exit(2);}
let origin;
try{
  const url=new URL(raw);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||
    !['','/','/v1/ai/summaries'].includes(url.pathname))
    throw new Error('Invalid Worker origin');
  origin=url.origin;
}catch{
  console.error('Uso: node scripts/smoke-ai-pilot.cjs https://TU-WORKER.workers.dev https://TU-WEB.example');
  process.exit(2);
}
async function smoke(){
  const ctrl=AbortSignal.timeout(12000);
  const health=await fetch(origin+'/healthz',{signal:ctrl,redirect:'error'});
  let data;try{data=await health.json()}catch{throw Error('La respuesta de /healthz no es JSON')}
  if(health.status!==200||data.status!=='ready')throw Error('Backend no preparado: HTTP '+health.status+' / '+data.status);
  // Unauthorized request must be rejected *before* calling OpenAI or reserving credits.
  const noToken=await fetch(origin+'/v1/ai/summaries',{
    method:'POST',headers:{Origin:allowedWebOrigin,'Content-Type':'application/json'},
    body:JSON.stringify({sourceType:'user_notes',sourceText:'Prueba pública sin token. '.repeat(5),consent:true}),
    signal:AbortSignal.timeout(12000),redirect:'error'
  });
  if(noToken.status!==401)throw Error('La solicitud sin invitación debería devolver 401, no '+noToken.status);
  const forbidden=await fetch(origin+'/v1/ai/summaries',{
    method:'POST',headers:{Origin:'https://not-rewatch.example','Content-Type':'application/json'},
    body:'{}',signal:AbortSignal.timeout(12000),redirect:'error'
  });
  if(forbidden.status!==403)throw Error('El origen ajeno debería devolver 403, no '+forbidden.status);
  console.log('ReWatch AI: Worker listo; acceso no autorizado y orígenes externos rechazados.');
  console.log('No se enviaron llamadas al modelo ni se consumieron créditos de IA.');
}
smoke().catch(e=>{console.error('ReWatch AI: verificación fallida:',e.message);process.exitCode=1});
