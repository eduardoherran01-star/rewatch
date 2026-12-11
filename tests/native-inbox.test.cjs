const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const os=require('node:os');
const cp=require('node:child_process');

const root=path.join(__dirname,'..');

test('native inbox shows a shared link, then acknowledges only after saved', async()=>{
  const raw=fs.readFileSync(path.join(root,'scripts/native-inbox.js'),'utf8');
  const share={id:'share-1',text:'Mira https://youtu.be/abc',title:'Un video'};
  let opened=null,acked=null,checked=0;
  const plugin={
    async getPending(){checked++;return {share:acked?null:share};},
    async ack({id}){acked=id;}
  };
  const window={
    Capacitor:{registerPlugin(name){assert.equal(name,'ReWatchInbox');return plugin;}},
    sharedUrl(text){return text.includes('https://youtu.be/abc')?'https://youtu.be/abc':null;},
    alreadySaved(){return false;},
    openShare(url,title){opened={url,title};},
    showToast(){},
    addEventListener(){}
  };
  const document={hidden:false,querySelector(){return null;},addEventListener(){}};
  vm.runInNewContext(raw,{window,document,setInterval(){},console});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(opened,{url:'https://youtu.be/abc',title:'Un video'});
  assert.equal(acked,null);
  await window.ReWatchNativeInbox.saved();
  assert.equal(acked,'share-1');
  assert.ok(checked>=1);
});

test('native inbox does not acknowledge a dismissed share', async()=>{
  const raw=fs.readFileSync(path.join(root,'scripts/native-inbox.js'),'utf8');
  let acks=0,opens=0;
  const window={
    Capacitor:{registerPlugin(){return {async getPending(){return {share:{id:'cancel',text:'https://youtu.be/abc',title:''}};},async ack(){acks++;}};}},
    sharedUrl(t){return t;},alreadySaved(){return false;},openShare(){opens++;},showToast(){},addEventListener(){}
  };
  const document={hidden:false,querySelector(){return null;},addEventListener(){}};
  vm.runInNewContext(raw,{window,document,setInterval(){},console});
  await new Promise(resolve=>setImmediate(resolve));
  window.ReWatchNativeInbox.dismissed();
  await window.ReWatchNativeInbox.poll();
  assert.equal(opens,1);
  assert.equal(acks,0);
});

test('Android installer adds ACTION_SEND once without replacing customized code',()=>{
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rewatch-android-test-'));
  try{
    fs.mkdirSync(path.join(temp,'scripts'),{recursive:true});
    fs.cpSync(path.join(root,'native','android'),path.join(temp,'native','android'),{recursive:true});
    fs.copyFileSync(path.join(root,'scripts','setup-android.cjs'),path.join(temp,'scripts','setup-android.cjs'));
    const src=path.join(temp,'android','app','src','main');
    const java=path.join(src,'java','com','rewatch','app');
    fs.mkdirSync(java,{recursive:true});
    fs.writeFileSync(path.join(java,'MainActivity.java'),'package com.rewatch.app;\nimport com.getcapacitor.BridgeActivity;\npublic class MainActivity extends BridgeActivity {}\n');
    fs.writeFileSync(path.join(src,'AndroidManifest.xml'),`<manifest xmlns:android="http://schemas.android.com/apk/res/android">
      <application><activity android:name=".MainActivity" android:exported="true">
      <intent-filter><action android:name="android.intent.action.MAIN"/></intent-filter>
      </activity></application></manifest>`);
    for(let i=0;i<2;i++)cp.execFileSync(process.execPath,[path.join(temp,'scripts','setup-android.cjs')],{cwd:temp});
    const manifest=fs.readFileSync(path.join(src,'AndroidManifest.xml'),'utf8');
    assert.equal((manifest.match(/android.intent.action.SEND/g)||[]).length,1);
    assert.match(manifest,/android:mimeType="text\/plain"/);
    const main=fs.readFileSync(path.join(java,'MainActivity.java'),'utf8');
    assert.match(main,/registerPlugin\(ReWatchInboxPlugin.class\)/);
    assert.ok(fs.existsSync(path.join(java,'ShareQueue.java')));
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
