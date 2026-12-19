const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const index=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const appSource=[...index.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1].replace(/\binit\(\);\s*$/, '');
const ctx={URL,URLSearchParams,Date,Math,JSON,console,setTimeout(){},clearTimeout(){},navigator:{},
  window:{location:{search:''}},history:{},localStorage:{getItem(){return null},setItem(){}}};
vm.createContext(ctx);
vm.runInContext(appSource,ctx);

const summary={
  mainIdea:'Organizar los pendientes por prioridades y categorías.',
  bullets:['Revisar los recordatorios cada semana'],
  actions:['Programar la siguiente revisión'],
  limitations:'Basado únicamente en las notas proporcionadas.',
  label:'Resumen de notas proporcionadas',sourceType:'user_notes'
};

test('library links retain original video URL and safe item identifier',()=>{
  const link=ctx.aiPilotLink('https://youtu.be/test?id=1',123.5);
  const parsed=new URL(link,'https://example.com/rewatch/');
  assert.equal(parsed.pathname,'/rewatch/ai.html');
  assert.equal(parsed.searchParams.get('url'),'https://youtu.be/test?id=1');
  assert.equal(parsed.searchParams.get('item'),'123.5');
  assert.equal(ctx.aiPilotLink('javascript:alert(1)',null),'./ai.html');
});
test('saved summary is safely rendered in item detail without HTML execution',()=>{
  assert.equal(ctx.validAiSummary(summary),true);
  const rendered=ctx.renderSavedAiSummary({aiSummary:{...summary,mainIdea:'<img onerror=alert(1)>'}});
  assert.match(rendered,/&lt;img onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(rendered,/<img onerror/);
  assert.equal(ctx.renderSavedAiSummary({}), '');
  assert.equal(ctx.validAiSummary({...summary,bullets:['x'.repeat(900)]}),false);
});

function makePilot(query,contents){
  const source=fs.readFileSync(path.join(__dirname,'..','pilot','ai.html'),'utf8');
  const code=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]
    .replace('__REWATCH_AI_ENDPOINT_JSON__',JSON.stringify('https://worker.example/v1/ai/summaries'));
  const values=new Map();
  function el(id){
    if(!values.has(id))values.set(id,{
      value:'',textContent:'',className:'',style:{},
      classList:{add(){},remove(){}},addEventListener(){},replaceChildren(){},appendChild(){}
    });
    return values.get(id);
  }
  let data=JSON.stringify(contents);
  const state={
    URL,URLSearchParams,JSON,Date,console,window:{location:{search:query,pathname:'/rewatch/ai.html'},history:{replaceState(){}}},
    document:{getElementById:el,createElement(){return {textContent:''}}},
    localStorage:{getItem(key){assert.equal(key,'rw3');return data;},setItem(key,value){assert.equal(key,'rw3');data=value;}}
  };
  vm.createContext(state);
  vm.runInContext(code,state);
  return {state,el,read:()=>JSON.parse(data)};
}

test('AI result is saved only to a matching record; existing records stay intact',()=>{
  const items=[
    {id:456.25,url:'https://youtu.be/abc#t=3',title:'Video uno',notes:'mis notas'},
    {id:888,url:'https://youtu.be/other',title:'Video dos'}
  ];
  const pilot=makePilot('?item=456.25&url='+encodeURIComponent('https://youtu.be/abc'),items);
  assert.equal(pilot.state.saveSummaryToLibrary(summary),'saved');
  const result=pilot.read();
  assert.equal(result.length,2);
  assert.equal(result[0].aiSummary.mainIdea,summary.mainIdea);
  assert.match(result[0].aiSummary.savedAt,/^\d{4}-/);
  assert.equal(result[0].notes,'mis notas');
  assert.deepEqual(result[1],items[1]);
  assert.equal(result[0].aiSummary.sourceText,undefined);
});
test('manual pilot and mismatched URL cannot rewrite the library',()=>{
  const items=[{id:42,url:'https://youtu.be/abc',title:'Video'}];
  const direct=makePilot('',items);
  assert.equal(direct.state.saveSummaryToLibrary(summary),'not_requested');
  const changed=makePilot('?item=42&url='+encodeURIComponent(items[0].url),items);
  changed.el('url').value='https://youtube.com/another';
  assert.equal(changed.state.saveSummaryToLibrary(summary),'not_found');
  assert.deepEqual(changed.read(),items);
});
