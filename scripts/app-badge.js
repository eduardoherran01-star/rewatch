/* ReWatch Home Screen badge: counts locally saved videos not marked as watched.
 * iOS 16.4+ supports badges for Home Screen web apps after notification permission.
 * A regular Safari tab or Capacitor WKWebView cannot use this Web Badging API.
 */
(function(root){
  'use strict';
  const nav=root.navigator||{};
  const document=root.document;
  let pending=0;
  let serial=Promise.resolve();
  function supported(){
    return typeof nav.setAppBadge==='function' && typeof nav.clearAppBadge==='function';
  }
  function installed(){
    try {
      return nav.standalone===true ||
        (typeof root.matchMedia==='function' && root.matchMedia('(display-mode: standalone)').matches);
    }catch{return nav.standalone===true;}
  }
  function granted(){
    return !!root.Notification && root.Notification.permission==='granted';
  }
  function refreshPermissionButton(){
    const button=document?.getElementById?.('enable-app-badge');
    if(button){
      button.hidden = !(supported() && installed() && root.Notification &&
        typeof root.Notification.requestPermission==='function' &&
        root.Notification.permission==='default');
    }
  }
  function sync(count){
    pending=Number.isSafeInteger(count)&&count>0?count:0;
    const preview=document?.getElementById?.('pending-icon-badge');
    if(preview){
      preview.hidden=pending===0;
      preview.textContent=pending>99?'99+':String(pending);
      preview.setAttribute('aria-label',pending+' videos pendientes');
    }
    refreshPermissionButton();
    if(!supported() || !installed() || !granted())return Promise.resolve(false);
    // Chain updates so an older asynchronous badge cannot overwrite the newest count.
    serial=serial.catch(()=>{}).then(()=>pending>0?nav.setAppBadge(pending):nav.clearAppBadge());
    return serial.then(()=>true,()=>false);
  }
  async function request(){
    if(!supported()||!installed()||!root.Notification||
       typeof root.Notification.requestPermission!=='function')return false;
    if(root.Notification.permission==='default'){
      try {await root.Notification.requestPermission()}catch{}
    }
    refreshPermissionButton();
    if(granted())return sync(pending);
    return false;
  }
  function setup(){
    refreshPermissionButton();
    const button=document?.getElementById?.('enable-app-badge');
    if(button)button.addEventListener('click',async()=>{
      const ok=await request();
      if(!ok && typeof root.showToast==='function')
        root.showToast('Permite las notificaciones de ReWatch en Ajustes para ver el contador.');
    });
    if(document?.addEventListener){
      document.addEventListener('visibilitychange',()=>{
        if(!document.hidden)sync(pending);
      });
    }
  }
  root.ReWatchBadge={sync,setup,supported,installed};
})(window);
