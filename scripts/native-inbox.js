/* ReWatch's native inbox: no automatic saving without user confirmation.
 * The Capacitor plugin is available only inside a built native app.
 */
(function () {
  let active = null;
  let busy = false;
  let dismissed = new Set();

  function plugin() {
    const cap = window.Capacitor;
    if (!cap || typeof cap.registerPlugin !== 'function') return null;
    return cap.registerPlugin('ReWatchInbox');
  }
  async function acknowledge(id) {
    const native = plugin();
    if (!native || !id) return false;
    try {
      await native.ack({ id });
      dismissed.delete(id);
      return true;
    } catch (error) {
      console.warn('No se pudo confirmar enlace compartido', error);
      return false;
    }
  }

  async function poll() {
    if (busy || document.hidden || active) return;
    const native = plugin();
    if (!native || typeof window.sharedUrl !== 'function') return;
    busy = true;
    try {
      const result = await native.getPending();
      const share = result && result.share;
      if (!share || !share.id || dismissed.has(share.id)) return;
      const url = window.sharedUrl(share.text);
      if (!url) {
        dismissed.add(share.id);
        console.warn('El contenido compartido no incluye un enlace web');
        return;
      }
      if (window.alreadySaved(url)) {
        if (await acknowledge(share.id)) window.showToast('Este video ya está guardado');
        return;
      }
      if (document.querySelector('.overlay')) return;
      active = share;
      window.openShare(url, share.title || '');
    } catch (error) {
      console.warn('Error al leer contenido compartido', error);
    } finally {
      busy = false;
    }
  }

  window.ReWatchNativeInbox = {
    async saved() {
      if (!active) return;
      const id = active.id;
      if (await acknowledge(id)) active = null;
      // Retry in-app if acknowledgement fails; the native queue remains intact.
    },
    dismissed() {
      if (active) {
        dismissed.add(active.id);
        active = null;
      }
    },
    poll
  };

  window.addEventListener('focus', poll);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  setInterval(poll, 2500);
  poll();
})();
