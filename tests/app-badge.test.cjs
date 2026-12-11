const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const badgeCode=fs.readFileSync(path.join(__dirname,'..','scripts','app-badge.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const build=fs.readFileSync(path.join(__dirname,'..','scripts','build-web.cjs'),'utf8');

function env({installed=true, permission='granted', supported=true}={}){
  const calls=[];
  const elements={
    'pending-icon-badge':{hidden:true,textContent:'',setAttribute(name,value){this[name]=value}},
    'enable-app-badge':{hidden:true,addEventListener(type,cb){this[type]=cb}}
  };
  const navigator={standalone:installed};
  if(supported){
    navigator.setAppBadge=async n=>calls.push(['set',n]);
    navigator.clearAppBadge=async()=>calls.push(['clear']);
  }
  const Notification={permission,requestPermission:async()=>{Notification.permission='granted';return 'granted'}};
  const window={navigator,Notification,document:{
    getElementById:id=>elements[id]||null,addEventListener(){}
  },matchMedia:()=>({matches:false})};
  const context={window,Number,Promise};
  vm.createContext(context);
  vm.runInContext(badgeCode,context);
  return {badge:window.ReWatchBadge,Notification,window,elements,calls};
}

test('badging updates the Home Screen icon with the unwatched count',async()=>{
  const e=env();
  e.badge.setup();
  assert.equal(await e.badge.sync(7),true);
  assert.deepEqual(e.calls,[['set',7]]);
  assert.equal(e.elements['pending-icon-badge'].textContent,'7');
  assert.equal(e.elements['pending-icon-badge'].hidden,false);
  assert.equal(await e.badge.sync(0),true);
  assert.deepEqual(e.calls,[['set',7],['clear']]);
  assert.equal(e.elements['pending-icon-badge'].hidden,true);
});
test('does not request notification permission automatically or call OS API in a browser tab',async()=>{
  const e=env({installed:false,permission:'default'});
  e.badge.setup();
  await e.badge.sync(3);
  assert.deepEqual(e.calls,[]);
  assert.equal(e.elements['enable-app-badge'].hidden,true);
  assert.equal(e.Notification.permission,'default');
  assert.equal(e.elements['pending-icon-badge'].textContent,'3');
});
test('shows an explicit activation button and obtains permission on user click only',async()=>{
  const e=env({permission:'default'});
  e.badge.setup();
  assert.equal(e.elements['enable-app-badge'].hidden,false);
  await e.badge.sync(5);
  assert.equal(e.Notification.permission,'default');
  assert.deepEqual(e.calls,[]);
  await e.elements['enable-app-badge'].click();
  assert.equal(e.Notification.permission,'granted');
  assert.equal(e.elements['enable-app-badge'].hidden,true);
  assert.deepEqual(e.calls,[['set',5]]);
});
test('unsupported browsers and denied permission do not produce misleading system badge claims',async()=>{
  const noApi=env({supported:false});
  noApi.badge.setup();
  assert.equal(await noApi.badge.sync(42),false);
  assert.equal(noApi.elements['pending-icon-badge'].textContent,'42');
  const denied=env({permission:'denied'});
  await denied.badge.sync(3);
  assert.deepEqual(denied.calls,[]);
});
test('high counts show 99+ locally while system receives the exact count',async()=>{
  const e=env();
  await e.badge.sync(129);
  assert.deepEqual(e.calls,[['set',129]]);
  assert.equal(e.elements['pending-icon-badge'].textContent,'99+');
});
test('app integrates the status into existing pending video count and published output',()=>{
  assert.match(html, /id="pending-icon-badge"/);
  assert.match(html, /id="enable-app-badge"/);
  assert.match(html, /window.ReWatchBadge.sync\(pendingOpenCount\(\)\)/);
  assert.match(html, /window.ReWatchBadge.setup\(\)/);
  assert.match(html, /scripts\/app-badge\.js/);
  assert.match(build, /'scripts\/app-badge\.js'/);
});
