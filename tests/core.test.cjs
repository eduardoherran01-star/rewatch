// node --test (Node.js >=18); no extra dependencies
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1,'Expected one inline application script');
const code=scripts[0][1].replace(/\binit\(\);\s*$/, '');
const sandbox={URL,Date,Math,JSON,console,setTimeout(){},clearTimeout(){},navigator:{},window:{location:{search:''}},history:{},localStorage:{getItem(){return null},setItem(){}}};
vm.createContext(sandbox);
vm.runInContext(code,sandbox);
test('only HTTP(S) URLs are accepted',()=>{
  assert.equal(sandbox.safeUrl('javascript:alert(1)'),null);
  assert.equal(sandbox.safeUrl('data:text/html,hi'),null);
  assert.equal(sandbox.safeUrl('https://user:pass@youtube.com/a'),null);
  assert.equal(sandbox.safeUrl('https://youtu.be/abc'),'https://youtu.be/abc');
});
test('platform recognition rejects lookalike domains',()=>{
  assert.equal(sandbox.dp('https://instagram.com.evil.test/reel/a'),'other');
  assert.equal(sandbox.dp('https://notinstagram.com/reel/a'),'other');
  assert.equal(sandbox.dp('https://www.instagram.com/reel/a'),'instagram');
  assert.equal(sandbox.dp('https://m.youtube.com/watch?v=1'),'youtube');
  assert.equal(sandbox.dp('https://vm.tiktok.com/123'),'tiktok');
});
test('user-supplied HTML is encoded',()=>{
  assert.equal(sandbox.esc('<img src=x onerror="alert(1)">'),'&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(sandbox.esc("Tom & Jerry's"),'Tom &amp; Jerry&#39;s');
});
test('video construction retains priority expiration and rejects dangerous URLs',()=>{
  const item=sandbox.mkItem('https://youtu.be/abc','high','Prueba');
  assert.equal(item.priority,'high');
  assert.equal(item.platform,'youtube');
  assert.equal(item.title,'Prueba');
  assert.equal(item.watched,false);
  assert.throws(()=>sandbox.mkItem('javascript:alert(1)','high'));
  assert.throws(()=>sandbox.mkItem('https://youtu.be/abc','unknown'));
});
test('duplicate check ignores fragments and sees existing saved links',()=>{
  vm.runInContext("items=[mkItem('https://youtu.be/abc#t=12','low','Guardado')]",sandbox);
  assert.equal(sandbox.alreadySaved('https://youtu.be/abc#t=22'),true);
  assert.equal(sandbox.alreadySaved('https://youtu.be/other'),false);
});

test('legacy saved item passes schema checks unchanged',()=>{
  const old=sandbox.mkItem('https://www.instagram.com/reel/a','medium','Mi video');
  assert.equal(sandbox.validItem(old),true);
  assert.equal(sandbox.validItem({...old, url:'javascript:alert(1)'}),false);
  assert.equal(sandbox.validItem({...old, title:{toString(){return 'unsafe'}}}),false);
});
test('first-time users start with no invented videos',()=>{
  vm.runInContext("items=[];storageReadFailed=false;load()",sandbox);
  assert.equal(vm.runInContext("items.length",sandbox),0);
  assert.equal(vm.runInContext("storageReadFailed",sandbox),false);
});

test('categories normalize whitespace and prevent HTML injection in suggestions',()=>{
  assert.equal(sandbox.normalizeCategory('  Ideas   de negocio  '),'Ideas de negocio');
  vm.runInContext("items=[{...mkItem('https://youtu.be/one','high','Uno'),category:'<script>alert(1)</script>'}]",sandbox);
  assert.ok(sandbox.categoryOptions().includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});
test('reminders are stored as ISO timestamps and respect watched state',()=>{
  const stamp=sandbox.reminderFromInput('2026-12-11T09:30');
  assert.equal(new Date(stamp).getTime(),new Date('2026-12-11T09:30').getTime());
  assert.equal(sandbox.reminderFromInput(''),null);
  assert.throws(()=>sandbox.reminderFromInput('not-a-date'));
  const item={...sandbox.mkItem('https://youtu.be/notice','low','Recordar'),reminderAt:'2020-01-01T00:00:00.000Z'};
  assert.equal(sandbox.reminderDue(item,Date.parse('2020-01-02T00:00:00.000Z')),true);
  item.watched=true;
  assert.equal(sandbox.reminderDue(item,Date.parse('2020-01-02T00:00:00.000Z')),false);
});
test('legacy items without category, notes, or reminder remain valid',()=>{
  const legacy=sandbox.mkItem('https://www.instagram.com/reel/legacy','medium','Antiguo');
  delete legacy.category;delete legacy.notes;delete legacy.reminderAt;
  assert.equal(sandbox.validItem(legacy),true);
  assert.equal(sandbox.validItem({...legacy,reminderAt:'tomorrow'}),false);
  assert.equal(sandbox.validItem({...legacy,category:42}),false);
});

test('incoming share URLs may contain a caption and trailing punctuation',()=>{
  assert.equal(sandbox.sharedUrl('Mira este video: https://www.instagram.com/reel/abc123/?utm_source=copy_link'),
    'https://www.instagram.com/reel/abc123/?utm_source=copy_link');
  assert.equal(sandbox.sharedUrl('https://youtu.be/123'), 'https://youtu.be/123');
  assert.equal(sandbox.sharedUrl('Un enlace (https://vm.tiktok.com/abc123).'),'https://vm.tiktok.com/abc123');
  assert.equal(sandbox.sharedUrl('texto sin enlace'),null);
  assert.equal(sandbox.sharedUrl('javascript:alert(1)'),null);
});
test('PWA declares share target accepting text and URLs',()=>{
  const manifest=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'..','manifest.webmanifest'),'utf8'));
  assert.equal(manifest.share_target.method,'GET');
  assert.equal(manifest.share_target.params.url,'url');
  assert.equal(manifest.share_target.params.text,'text');
  assert.equal(manifest.share_target.params.title,'title');
  assert.equal(manifest.display,'standalone');
});
test('Capacitor points at generated web output',()=>{
  const config=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'..','capacitor.config.json'),'utf8'));
  assert.equal(config.webDir,'www');
  assert.equal(config.appName,'ReWatch');
});

test('Aurora theme is linked and dashboard landmarks remain available',()=>{
  assert.match(html, /<link rel="stylesheet" href="\.\/styles\/aurora\.css"/);
  for(const id of ['header','subtitle','search-input','stat-pending','stat-due','stat-done','overview','platform-strip','tabs','category-filter','content','grid','bottom-nav','toast']){
    assert.ok(html.includes('id="'+id+'"'), 'missing '+id);
  }
  const css=fs.readFileSync(require('node:path').join(__dirname,'..','styles','aurora.css'),'utf8');
  for(const selector of ['.brand-mark','.overview-stat','.card-thumb','.play-orb','#bottom-nav','@media(max-width:700px)','prefers-reduced-motion']){
    assert.ok(css.includes(selector),'missing theme rule: '+selector);
  }
});
test('new ReWatch icon is wired to the header, install icon and PWA manifest',()=>{
  const manifest=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'..','manifest.webmanifest'),'utf8'));
  const image=require('node:path').join(__dirname,'..','icons','rewatch-social.png');
  assert.ok(fs.existsSync(image),'The selected ReWatch artwork must exist');
  const png=fs.readFileSync(image);
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.ok(manifest.icons.some(icon=>icon.src==='./icons/rewatch-social.png' && icon.type==='image/png'));
  assert.match(html,/class="brand-icon" src="\.\/icons\/rewatch-social\.png\?v=2"/);
  assert.match(html,/rel="apple-touch-icon" href="\.\/icons\/rewatch-social\.png\?v=2"/);
  const build=fs.readFileSync(require('node:path').join(__dirname,'..','scripts','build-web.cjs'),'utf8');
  assert.match(build,/'icons\/rewatch-social\.png'/);
});

test('dashboard updates visible counts without writing to storage',()=>{
  const byId=new Map();
  for(const id of ['subtitle','stat-pending','stat-due','stat-done']){
    byId.set(id,{textContent:''});
  }
  const oldDoc=sandbox.document;
  sandbox.document={getElementById(id){return byId.get(id)||null;}};
  try{
    vm.runInContext("items=[];renderSubtitle()",sandbox);
    assert.equal(byId.get('stat-pending').textContent,0);
    assert.equal(byId.get('stat-done').textContent,0);
    vm.runInContext("items=[mkItem('https://youtu.be/a','high','A'),{...mkItem('https://youtu.be/b','low','B'),watched:true}];renderSubtitle()",sandbox);
    assert.equal(byId.get('stat-pending').textContent,1);
    assert.equal(byId.get('stat-done').textContent,1);
  }finally{sandbox.document=oldDoc;}
});

test('Studio homepage uses a different editorial structure with a featured section and library',()=>{
  for(const id of ['overview','spotlight','library-section','grid','search-input','stat-pending','stat-due','stat-done']){
    assert.ok(html.includes('id="'+id+'"'),'Missing '+id);
  }
  assert.match(html,/studio\.css\?v=6/);
  assert.match(html,/REWATCH · STUDIO 2\.0/);
  const css=fs.readFileSync(require('node:path').join(__dirname,'..','styles','studio.css'),'utf8');
  for(const rule of ['.welcome','.spotlight-card','.card-thumb','.dashboard-strip','@media(max-width:720px)']){
    assert.ok(css.includes(rule),'Missing '+rule);
  }
});
test('featured item is selected from saved links; empty library receives an action',()=>{
  const card={children:[],appendChild(child){this.children.push(child);},replaceChildren(){this.children=[];}};
  const originalDoc=sandbox.document;
  function fakeElement(){return {className:'',innerHTML:'',textContent:'',children:[],onclick:null,appendChild(child){this.children.push(child)},querySelector(selector){
    const el={textContent:'',onclick:null};
    if(selector==='button')return this.button||(this.button=el);
    return el;
  }}}
  sandbox.document={getElementById(id){return id==='spotlight'?card:null;},createElement:fakeElement};
  try{
    vm.runInContext('items=[];renderSpotlight()',sandbox);
    assert.equal(card.children.length,1);
    assert.match(card.children[0].innerHTML,/primer enlace/);
    vm.runInContext("items=[mkItem('https://youtu.be/studio','high','Estudiar')];renderSpotlight()",sandbox);
    assert.equal(card.children.length,1);
    assert.match(card.children[0].innerHTML,/spotlight-text/);
  }finally{sandbox.document=originalDoc;}
});

test('failed device storage does not retain a falsely saved shared link in memory',()=>{
  const originalSet=sandbox.localStorage.setItem;
  const originalDoc=sandbox.document;
  try{
    const toast={textContent:'',classList:{add(){},remove(){}}};
    sandbox.document={getElementById(id){return id==='toast'?toast:null;}};
    sandbox.localStorage.setItem=()=>{throw new Error('simulated storage full');};
    vm.runInContext('items=[];storageReadFailed=false',sandbox);
    const item=sandbox.mkItem('https://youtu.be/storage-error','high','Reintentar');
    assert.equal(sandbox.addItem(item),false);
    assert.equal(vm.runInContext('items.length',sandbox),0);
    assert.equal(sandbox.alreadySaved(item.url),false);
  }finally{
    sandbox.localStorage.setItem=originalSet;
    sandbox.document=originalDoc;
  }
});

test('backup import merges valid links without deleting existing items',()=>{
  const original=sandbox.mkItem('https://youtu.be/existing','medium','Existente');
  const incoming=sandbox.mkItem('https://vm.tiktok.com/new','low','Nuevo');
  const duplicate={...original,id:123456};
  vm.runInContext("items=[]",sandbox);
  const result=sandbox.prepareBackupImport([incoming,duplicate],[original]);
  assert.equal(result.added,1);
  assert.equal(result.skipped,1);
  assert.equal(result.merged.length,2);
  assert.equal(result.merged[0].title,'Existente');
  assert.equal(result.merged[1].title,'Nuevo');
});
test('backup importer rejects malformed and unsafe entries without modifying originals',()=>{
  const original=sandbox.mkItem('https://youtu.be/original','high','Original');
  assert.throws(()=>sandbox.prepareBackupImport({items:[original]},[original]),/biblioteca válida/);
  assert.throws(()=>sandbox.prepareBackupImport([{...original,url:'javascript:alert(1)'}],[original]),/no válidos/);
  assert.throws(()=>sandbox.prepareBackupImport([{
    ...original,title:'x'.repeat(301)
  }],[original]),/tamaño permitido/);
  assert.equal(original.title,'Original');
});

test('Home Screen badge counts links not opened yet, independently from watched status',()=>{
  vm.runInContext("items=[mkItem('https://youtu.be/unopened','low','Primero'),{...mkItem('https://youtu.be/opened','medium','Segundo'),openedAt:'2026-12-11T10:00:00.000Z'},{...mkItem('https://youtu.be/watched','high','Tercero'),watched:true}]",sandbox);
  assert.equal(sandbox.pendingOpenCount(),1);
  assert.equal(vm.runInContext("counts().all",sandbox),2,'The existing watched filter is unchanged');
});

test('opening a link updates the pending icon count but does not incorrectly mark it watched',()=>{
  const doc=sandbox.document;
  const bag=new Map();
  for(const id of ['subtitle','stat-pending','stat-due','stat-done'])bag.set(id,{textContent:''});
  const oldBadge=sandbox.window.ReWatchBadge;
  const calls=[];
  sandbox.document={getElementById(id){return bag.get(id)||null}};
  sandbox.window.ReWatchBadge={sync(n){calls.push(n)}};
  try{
    vm.runInContext("items=[mkItem('https://youtu.be/touch','medium','Abrir')];storageReadFailed=false",sandbox);
    const id=vm.runInContext('items[0].id',sandbox);
    assert.equal(sandbox.pendingOpenCount(),1);
    assert.equal(sandbox.markOpened(id),true);
    assert.equal(sandbox.pendingOpenCount(),0);
    assert.equal(vm.runInContext('items[0].watched',sandbox),false);
    assert.ok(vm.runInContext('Date.parse(items[0].openedAt)>0',sandbox));
    assert.equal(bag.get('stat-pending').textContent,1);
    assert.deepEqual(calls,[0]);
    assert.equal(sandbox.markOpened(id),true);
    assert.deepEqual(calls,[0],'reopening the same link does not change the badge again');
  }finally{sandbox.document=doc;sandbox.window.ReWatchBadge=oldBadge;}
});

test('old saved videos without openedAt remain valid, malformed openedAt is rejected',()=>{
  const item=sandbox.mkItem('https://youtu.be/legacy-open','low','Antiguo');
  assert.equal(sandbox.validItem(item),true);
  assert.equal(sandbox.validItem({...item,openedAt:'2026-12-11T10:00:00.000Z'}),true);
  assert.equal(sandbox.validItem({...item,openedAt:'not-a-date'}),false);
});

test('ReWatch Pro is discoverable from the main app with honest upgrade pricing',()=>{
  assert.match(html,/class="header-upgrade"/);
  assert.match(html,/id="upgrade-offer"/);
  assert.match(html,/id="pro-dialog"/);
  assert.match(html,/onclick="openProOffer\(\)"/);
  assert.match(html,/role="list" aria-label="Planes de ReWatch"/);
  assert.match(html,/GRATIS · ACTUAL/);
  assert.match(html,/PRO · PROPUESTO/);
  assert.match(html,/CREATOR · PROPUESTO/);
  assert.match(html,/\$79/);
  assert.match(html,/\$149/);
  assert.match(html,/Los precios son hipótesis, no ofertas de contratación/);
  assert.match(html,/Pro y Creator aún no se pueden comprar/);
  assert.match(html,/href="\.\/pro.html"/);
});
test('ReWatch Pro dialog has accessible labels and functioning close button wiring',()=>{
  assert.match(html,/<dialog id="pro-dialog"[^>]*aria-labelledby="pro-dialog-title"/);
  assert.match(html,/id="pro-dialog-title"/);
  assert.match(html,/onclick="closeProOffer\(\)"/);
  assert.equal(typeof sandbox.openProOffer,'function');
  assert.equal(typeof sandbox.closeProOffer,'function');
  const element={open:false,showModal(){this.open=true},close(){this.open=false}};
  const before=sandbox.document;
  sandbox.document={getElementById(id){return id==='pro-dialog'?element:null}};
  try{
    sandbox.openProOffer();
    assert.equal(element.open,true);
    sandbox.closeProOffer();
    assert.equal(element.open,false);
  }finally{sandbox.document=before;}
});
test('ReWatch Pro preview is not presented as functioning checkout or automatic transcript access',()=>{
  assert.doesNotMatch(html,/checkout\.stripe\.com|buy\.stripe\.com|stripe\.redirectToCheckout/);
  assert.match(html,/un enlace por sí solo no permite analizar todo el video/i);
  assert.match(html,/Sincronización/);
});

test('AI beta is available only after HTTPS backend endpoint has been configured',()=>{
  const initial=sandbox.window.REWATCH_AI_ENDPOINT;
  const oldDoc=sandbox.document;
  const cta={hidden:false};
  sandbox.document={getElementById(id){return id==='pro-ai-try'?cta:null;}};
  try{
    sandbox.window.REWATCH_AI_ENDPOINT='';
    assert.equal(sandbox.aiPilotEnabled(),false);
    sandbox.showAiPilotAccess();
    assert.equal(cta.hidden,true);
    sandbox.window.REWATCH_AI_ENDPOINT='https://rewatch.example.workers.dev/v1/ai/summaries';
    assert.equal(sandbox.aiPilotEnabled(),true);
    sandbox.showAiPilotAccess();
    assert.equal(cta.hidden,false);
    assert.equal(sandbox.aiPilotLink('https://youtu.be/video?a=1'),'./ai.html?url=https%3A%2F%2Fyoutu.be%2Fvideo%3Fa%3D1');
    assert.equal(sandbox.aiPilotLink('javascript:alert(1)'),'./ai.html');
  }finally{
    sandbox.window.REWATCH_AI_ENDPOINT=initial;
    sandbox.document=oldDoc;
  }
});
test('AI pilot links use safe URL only; never contain transcript or invite code',()=>{
  assert.match(html,/src="\.\/scripts\/ai-config\.js"/);
  assert.match(html,/id="pro-ai-try"[^>]*hidden/);
  assert.match(html,/aiPilotEnabled\(\)\?/);
  const pilot=fs.readFileSync(require('node:path').join(__dirname,'..','pilot','ai.html'),'utf8');
  assert.match(pilot,/new URLSearchParams\(window.location.search\).get\('url'\)/);
  assert.match(pilot,/window.history.replaceState/);
  assert.doesNotMatch(html,/OPENAI_API_KEY|sk-proj-/);
});
