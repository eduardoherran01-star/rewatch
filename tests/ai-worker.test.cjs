const {test}=require('node:test');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.join(__dirname,'..','api','worker.mjs')).href;
const ORIGIN='https://eduardoherran01-star.github.io';
const token='abcdefghijklmnopqrstuvwxyz_123456';
const source={sourceType:'user_transcript',sourceText:'La clase explica cómo organizar notas en cinco secciones, priorizar tareas y revisar cada semana. '.repeat(4),consent:true};
const apiPath='https://pilot.example.workers.dev/v1/ai/summaries';

function dbMock(accountLimit=2,globalLimit=200){
  const state={used:0,globalUsed:0,dailyGlobal:0,dailyUser:0,updates:0,accountLimit,globalLimit};
  return {
    state,
    prepare(sql){return {
      async first(){return null},
      bind(...args){return {
        async first(){return sql.includes('SELECT monthly_limit') ? {monthly_limit:accountLimit}:null},
        async run(){
          if(sql.startsWith('UPDATE pilot_global_attempts SET attempts=attempts+1')){
            if(state.dailyGlobal>=args[1])return {meta:{changes:0}};
            state.dailyGlobal++;return {meta:{changes:1}};
          }
          if(sql.startsWith('UPDATE pilot_attempts SET attempts=attempts+1')){
            if(state.dailyUser>=args[2])return {meta:{changes:0}};
            state.dailyUser++;return {meta:{changes:1}};
          }
          if(sql.startsWith('UPDATE pilot_global_usage SET used=used+1')){
            if(state.globalUsed>=state.globalLimit)return {meta:{changes:0}};
            state.globalUsed++;return {meta:{changes:1}};
          }
          if(sql.startsWith('UPDATE pilot_global_usage SET used=used-1'))state.globalUsed=Math.max(state.globalUsed-1,0);
          if(sql.startsWith('UPDATE pilot_usage SET used=used+1')){
            if(state.used>=state.accountLimit)return {meta:{changes:0}};
            state.used++; state.updates++;return {meta:{changes:1}};
          }
          if(sql.startsWith('UPDATE pilot_usage SET used=used-1'))state.used=Math.max(state.used-1,0);
          return {meta:{changes:1}};
        }
      }}
    }}
  };
}
function req(body=source,auth=token,method='POST',origin=ORIGIN){
  return new Request(apiPath,{
    method,
    headers:{Origin:origin,'Content-Type':'application/json',Authorization:'Bearer '+auth},
    body:method==='POST'?JSON.stringify(body):undefined
  });
}
test('worker enforces user consent, text length and provenance',async()=>{
  const {sourceFromBody}=await import(url);
  const parsed=sourceFromBody(source);
  assert.equal(parsed.videoGrounded,true);
  assert.throws(()=>sourceFromBody({...source,sourceText:'https://youtu.be/one'}),/entre 80/);
  assert.throws(()=>sourceFromBody({...source,consent:false}),/permiso/);
  assert.equal(sourceFromBody({...source,sourceType:'description'}).videoGrounded,false);
});
test('rejects an unapproved origin, no database, invalid invite token, and malformed source',async()=>{
  const {default:handler}=await import(url);
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'test',DB:dbMock()};
  assert.equal((await handler.fetch(req(source,token,'POST','https://evil.example'),env)).status,403);
  assert.equal((await handler.fetch(req(source),{ALLOWED_ORIGIN:ORIGIN})).status,503);
  assert.equal((await handler.fetch(req(source,'bad'),env)).status,401);
  assert.equal((await handler.fetch(req({...source,consent:false}),env)).status,422);
});
test('valid pilot text produces structured output and consumes only one credit',async()=>{
  const {default:handler}=await import(url);
  const previous=global.fetch;
  const db=dbMock();
  global.fetch=async(endpoint,options)=>{
    assert.equal(endpoint,'https://api.openai.com/v1/responses');
    const payload=JSON.parse(options.body);
    assert.equal(payload.store,false);
    assert.equal(payload.text.format.type,'json_schema');
    assert.doesNotMatch(JSON.stringify(payload),/api[_-]?key/i);
    return new Response(JSON.stringify({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({
      mainIdea:'Organizar notas ayuda a recordar',
      bullets:['Dividir las ideas en cinco partes','Revisar las tareas cada semana'],
      actions:['Crear una primera lista de notas'],
      limitations:'El resumen depende de la transcripción facilitada.'
    })}]}]}),{status:200,headers:{'Content-Type':'application/json'}});
  };
  try{
    const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:db};
    const result=await handler.fetch(req(),env);
    assert.equal(result.status,200);
    const data=await result.json();
    assert.equal(data.summary.videoGrounded,true);
    assert.equal(data.summary.label,'Resumen basado en transcripción');
    assert.equal(db.state.used,1);
    assert.equal(db.state.globalUsed,1);
  }finally{global.fetch=previous;}
});
test('quota blocks further requests, and model failure refunds the reserved credit',async()=>{
  const {default:handler}=await import(url);
  const previous=global.fetch;
  const db=dbMock(1);
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:db};
  global.fetch=async()=>new Response('{}',{status:503});
  try{
    const failed=await handler.fetch(req(),env);
    assert.equal(failed.status,502);
    assert.equal(db.state.used,0);
    assert.equal(db.state.globalUsed,0);
    global.fetch=async()=>new Response(JSON.stringify({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({
      mainIdea:'Resultado resumido',
      bullets:['Punto válido a partir de la fuente'],
      actions:[],limitations:'Solo la fuente.'
    })}]}]}),{status:200});
    assert.equal((await handler.fetch(req(),env)).status,200);
    assert.equal((await handler.fetch(req(),env)).status,429);
  }finally{global.fetch=previous;}
});

test('overall monthly pilot cap blocks further AI requests across accounts',async()=>{
  const {default:handler}=await import(url);
  const previous=global.fetch;
  const db=dbMock(20,1);
  global.fetch=async()=>new Response(JSON.stringify({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({
    mainIdea:'Resumen verificado de la fuente',bullets:['Primera observación importante'],actions:[],limitations:'Solo el texto suministrado'
  })}]}]}),{status:200});
  try{
    const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:db,PILOT_GLOBAL_MONTHLY_LIMIT:'1'};
    assert.equal((await handler.fetch(req(),env)).status,200);
    const blocked=await handler.fetch(req(),env);
    assert.equal(blocked.status,429);
    assert.match((await blocked.json()).error,/global/);
    assert.equal(db.state.used,1,'no additional per-user credit consumed');
    assert.equal(db.state.globalUsed,1,'no additional global credit consumed');
  }finally{global.fetch=previous;}
});

test('repeated upstream failures eventually stop at daily attempt limit even when credits refund',async()=>{
  const {default:handler}=await import(url);
  const previous=global.fetch;
  const db=dbMock(20,200);
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:db,PILOT_DAILY_USER_ATTEMPTS:'2',PILOT_DAILY_GLOBAL_ATTEMPTS:'10'};
  let requests=0;
  global.fetch=async()=>{requests++;return new Response('{}',{status:503})};
  try{
    assert.equal((await handler.fetch(req(),env)).status,502);
    assert.equal((await handler.fetch(req(),env)).status,502);
    const blocked=await handler.fetch(req(),env);
    assert.equal(blocked.status,429);
    assert.match((await blocked.json()).error,/diario/);
    assert.equal(requests,2,'the third request never reaches the paid provider');
    assert.equal(db.state.used,0,'successful-summary credits are refunded');
    assert.equal(db.state.dailyUser,2,'attempts are not refunded after failure');
    assert.equal(db.state.dailyGlobal,3,'global attempt counter is also conservative');
  }finally{global.fetch=previous;}
});
test('global daily cap prevents any provider call beyond the configured attempt budget',async()=>{
  const {default:handler}=await import(url);
  const previous=global.fetch;
  const db=dbMock(20,200);
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:db,PILOT_DAILY_USER_ATTEMPTS:'10',PILOT_DAILY_GLOBAL_ATTEMPTS:'1'};
  let requests=0;
  global.fetch=async()=>{requests++;return new Response('{}',{status:503})};
  try{
    assert.equal((await handler.fetch(req(),env)).status,502);
    const blocked=await handler.fetch(req(),env);
    assert.equal(blocked.status,429);
    assert.match((await blocked.json()).error,/diario/);
    assert.equal(requests,1);
    assert.equal(db.state.dailyGlobal,1);
  }finally{global.fetch=previous;}
});

test('streamed request bodies above 65 KB stop with 413 before calling database or provider',async()=>{
  const {default:handler}=await import(url);
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:dbMock()};
  const huge='x'.repeat(66000);
  const request=new Request(apiPath,{method:'POST',headers:{
    Origin:ORIGIN,'Content-Type':'application/json',Authorization:'Bearer '+token
  },body:JSON.stringify({...source,sourceText:huge})});
  const result=await handler.fetch(request,env);
  assert.equal(result.status,413);
  assert.match((await result.json()).error,/demasiado grande/);
  assert.equal(env.DB.state.dailyGlobal,0);
});
test('payload with malformed JSON gets 400 without charging a pilot attempt',async()=>{
  const {default:handler}=await import(url);
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:dbMock()};
  const request=new Request(apiPath,{method:'POST',headers:{
    Origin:ORIGIN,'Content-Type':'application/json',Authorization:'Bearer '+token
  },body:'{"sourceType":'});
  const result=await handler.fetch(request,env);
  assert.equal(result.status,400);
  assert.equal(env.DB.state.dailyGlobal,0);
});

test('readiness probes configured D1 schema without consuming AI credits',async()=>{
  const {default:handler}=await import(url);
  const db=dbMock();
  let prepared=[];
  const original=db.prepare;
  db.prepare=(sql)=>{prepared.push(sql);return original(sql)};
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'test',DB:db};
  const response=await handler.fetch(new Request('https://pilot.example.workers.dev/healthz',{method:'GET'}),env);
  assert.equal(response.status,200);
  assert.equal((await response.json()).status,'ready');
  assert.equal(prepared.length,3);
  assert.equal(db.state.dailyGlobal,0);
  assert.equal(db.state.used,0);
});
test('readiness returns 503 if the D1 database is not provisioned',async()=>{
  const {default:handler}=await import(url);
  const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'test',DB:{prepare(){throw new Error('no schema')}}};
  const response=await handler.fetch(new Request('https://pilot.example.workers.dev/healthz',{method:'GET'}),env);
  assert.equal(response.status,503);
  assert.equal((await response.json()).status,'not_configured');
});

test('upload endpoint rejects missing authorization and wrong file before paid transcription',async()=>{
 const {default:handler}=await import(url);
 const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'test',DB:dbMock()};
 const data=new FormData();data.append('consent','true');data.append('file',new File(['abc'],'notes.txt',{type:'text/plain'}));
 const upload='https://pilot.example.workers.dev/v1/ai/transcribe-summary';
 const invalid=await handler.fetch(new Request(upload,{method:'POST',headers:{Origin:ORIGIN,Authorization:'Bearer '+token},body:data}),env);
 assert.equal(invalid.status,422);assert.equal(env.DB.state.used,0);
 const unauthorized=await handler.fetch(new Request(upload,{method:'POST',headers:{Origin:ORIGIN,Authorization:'Bearer bad'},body:data}),env);
 assert.equal(unauthorized.status,401);
});

test('valid voice recording uses current transcription model then grounds summary in transcript',async()=>{
 const {default:handler}=await import(url);
 const db=dbMock();const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'test',DB:db};
 const old=global.fetch, seen=[];
 global.fetch=async(endpoint,options)=>{
  seen.push(endpoint);
  if(endpoint.includes('/audio/transcriptions')){
   assert.equal(options.body.get('model'),'gpt-transcribe');
   return new Response(JSON.stringify({text:'Esta grabación explica cómo organizar un proyecto, crear una lista de tareas, asignar responsables, y revisar cada semana los resultados con un equipo de trabajo.'}),{status:200});
  }
  assert.match(JSON.parse(options.body).input,/organizar un proyecto/);
  return new Response(JSON.stringify({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({mainIdea:'Organizar un proyecto en equipo',bullets:['Definir tareas y responsables'],actions:['Revisar resultados'],limitations:'Solo se analiza la voz, no las imágenes.'})}]}]}),{status:200});
 };
 try{
  const data=new FormData();data.append('consent','true');data.append('file',new File([new Uint8Array(500)],'sample.mp3',{type:'audio/mpeg'}));
  const result=await handler.fetch(new Request('https://pilot.example.workers.dev/v1/ai/transcribe-summary',{method:'POST',headers:{Origin:ORIGIN,Authorization:'Bearer '+token},body:data}),env);
  assert.equal(result.status,200);assert.equal((await result.json()).summary.label,'Resumen basado en audio transcrito');assert.equal(db.state.used,1);
  assert.equal(seen.length,2);
 }finally{global.fetch=old}
});

test('direct video link uses trusted transcript provider and then OpenAI summary',async()=>{
 const {default:handler}=await import(url);
 const previous=global.fetch;const db=dbMock();
 const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',SUPADATA_API_KEY:'private-transcript-key',DB:db};
 const used=[];
 global.fetch=async(endpoint,options)=>{
   used.push(String(endpoint));
   if(String(endpoint).startsWith('https://api.supadata.ai/v1/transcript')){
     assert.equal(options.headers['x-api-key'],'private-transcript-key');
     const u=new URL(endpoint);assert.match(u.searchParams.get('url'),/facebook.com\/share\/v/);
     return new Response(JSON.stringify({content:'Este video explica cómo organizar correctamente un proyecto, asignar responsabilidades en cada etapa, establecer objetivos y verificar los resultados con revisiones semanales para corregir problemas.',lang:'es'}),{status:200});
   }
   assert.match(JSON.parse(options.body).input,/organizar correctamente/);
   return new Response(JSON.stringify({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({
     mainIdea:'Cómo organizar proyectos',bullets:['Asignar responsabilidades por etapa'],actions:['Revisar los resultados cada semana'],limitations:'La transcripción no representa necesariamente la información visual'
   })}]}]}),{status:200});
 };
 try{
   const r=await handler.fetch(req({sourceType:'video_link',url:'https://www.facebook.com/share/v/abc/',consent:true}),env);
   assert.equal(r.status,200);assert.equal((await r.json()).summary.label,'Resumen del audio del video');
   assert.equal(db.state.used,1);assert.equal(used.length,2);
 }finally{global.fetch=previous}
});
test('missing transcript provider key does not create misleading summary',async()=>{
 const {default:handler}=await import(url);
 const db=dbMock();const env={ALLOWED_ORIGIN:ORIGIN,OPENAI_API_KEY:'private',DB:db};
 const result=await handler.fetch(req({sourceType:'video_link',url:'https://www.facebook.com/share/v/abc/',consent:true}),env);
 assert.equal(result.status,503);
 assert.match((await result.json()).error,/SUPADATA_API_KEY/);
 assert.equal(db.state.used,0);
});
