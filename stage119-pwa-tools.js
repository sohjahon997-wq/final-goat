/* Stage119: extracted PWA health and offline-audio tools. */
(function (g, d) {
  'use strict';
  const VERSION = '119.0.0-pwa-tools';
  let scope = null;
  let installed = false;
  const safeText = value => String(value ?? '');

  async function checkAppHealth() {
    const el = scope?.$?.('#s52HealthStatus');
    if (!el) return;
    el.textContent = 'PWA diagnostikasi tekshirilmoqda…';
    const lines = [];
    const yes = value => value ? 'PASS' : 'TEKSHIR';
    const standalone = g.matchMedia('(display-mode: standalone)').matches || g.navigator.standalone === true;
    lines.push(`HTTPS / secure context: ${yes(g.isSecureContext)} (${g.location.protocol})`);
    lines.push(`Manifest link: ${d.querySelector('link[rel="manifest"]')?.href || 'TOPILMADI'}`);
    try {
      const href = d.querySelector('link[rel="manifest"]')?.href;
      if (!href) throw new Error('manifest link missing');
      const response = await g.fetch(href, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const manifest = await response.json();
      const iconOK = Array.isArray(manifest.icons) && manifest.icons.some(x => x.sizes === '192x192') && manifest.icons.some(x => x.sizes === '512x512');
      lines.push(`Manifest fetch + JSON: PASS (${response.status})`);
      lines.push(`Manifest display / start_url / icons: ${manifest.display || '—'} / ${manifest.start_url || '—'} / ${yes(iconOK)}`);
    } catch (error) { lines.push(`Manifest: FAIL (${error.message || error})`); }
    try {
      if (!('serviceWorker' in g.navigator)) throw new Error('Service Worker API mavjud emas');
      const registration = await g.navigator.serviceWorker.getRegistration();
      lines.push(`Service Worker registration: ${yes(!!registration)}${registration ? ` · scope ${registration.scope}` : ''}`);
      lines.push(`Service Worker controller: ${yes(!!g.navigator.serviceWorker.controller)}`);
    } catch (error) { lines.push(`Service Worker: FAIL (${error.message || error})`); }
    try {
      const keys = await g.caches.keys();
      lines.push(`CacheStorage: ${yes('caches' in g)} · ${keys.length} cache`);
      lines.push(`Audio cache: ${yes(keys.includes('ielts-boost-final-stage-audio'))}`);
    } catch (error) { lines.push(`CacheStorage: FAIL (${error.message || error})`); }
    try {
      const estimate = await g.navigator.storage?.estimate?.();
      const used = estimate?.usage, quota = estimate?.quota;
      lines.push(`Storage estimate: ${used != null && quota != null ? `${(used / 1048576).toFixed(1)} / ${(quota / 1048576).toFixed(0)} MB` : 'API mavjud emas'}`);
    } catch (error) { lines.push(`Storage estimate: ${error.message || error}`); }
    const webInstall = typeof g.Navigator !== 'undefined' && typeof g.Navigator.prototype.install === 'function';
    lines.push(`Chrome install API / prompt: ${webInstall ? 'API mavjud' : scope.p36InstallPrompt ? 'Prompt tayyor' : 'Browser hali install prompt bermagan'}`);
    lines.push(`Display mode: ${standalone ? 'standalone app' : 'browser tab'}`);
    lines.push(`Network: ${g.navigator.onLine ? 'online' : 'offline'}`);
    lines.push('Eslatma: install bandini Chrome hal qiladi; bu tekshiruv eligibility kafolati emas.');
    el.textContent = lines.join('\n');
  }

  async function cacheAllAudio() {
    const status = scope?.$?.('#s51AudioCacheStatus');
    const button = d.querySelector('[data-action="s51-cache-audio"]');
    if (!('serviceWorker' in g.navigator) || !('caches' in g)) {
      if (status) status.textContent = 'Bu brauzerda Service Worker / CacheStorage mavjud emas.';
      return;
    }
    try {
      await g.navigator.serviceWorker.ready;
      if (!g.navigator.serviceWorker.controller) {
        if (status) status.textContent = 'Offline cache ishga tushishi uchun sahifani bir marta qayta yukla, keyin yana bos.';
        scope.toast('Avval sahifani qayta yukla.');
        return;
      }
      if (button) button.disabled = true;
      const audioCache = await g.caches.open('ielts-boost-final-stage-audio');
      let cached = 0;
      const failed = [];
      for (let i = 1; i <= 84; i++) {
        const path = `./audio/listening-day-${String(i).padStart(2, '0')}.mp3`;
        try {
          const response = await g.fetch(path, { method: 'GET', cache: 'no-store' });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          await response.arrayBuffer();
          const key = new URL(path, d.baseURI).href;
          const stored = await audioCache.match(key);
          if (!stored) throw new Error('CacheStorage’da tasdiqlanmadi (joy/quota cheklovi bo‘lishi mumkin)');
          cached++;
        } catch (error) { failed.push(`Day ${i}: ${error.message || error}`); }
        if (status) status.textContent = `Offline audio cache: ${i}/84 tekshirildi · ${cached} saqlandi · ${failed.length} xato.`;
      }
      if (status) status.textContent = failed.length ? `${cached}/84 MP3 CacheStorage’da tasdiqlandi. ${failed.length} ta saqlanmadi:\n${failed.slice(0, 8).join('\n')}` : '84/84 audio CacheStorage’da borligi tasdiqlandi. Offline tinglash uchun tayyor.';
      scope.toast(failed.length ? `${cached}/84 audio offline saqlandi.` : '84 ta MP3 offline saqlandi.');
    } catch (error) {
      if (status) status.textContent = `Audio cache xatosi: ${error.message || error}`;
      scope.toast('Audio saqlashda xato. Internet va bo‘sh xotirani tekshir.');
    } finally { if (button) button.disabled = false; }
  }

  function install(sharedScope) {
    if (installed) return Object.freeze({ version: VERSION, ready: true, alreadyInstalled: true });
    if (!sharedScope || typeof sharedScope.$ !== 'function' || typeof sharedScope.toast !== 'function') throw new TypeError('Stage119 PWA tools require the narrow compatibility scope.');
    scope = sharedScope;
    d.addEventListener('click', event => {
      const health = event.target.closest?.('[data-action="s52-check-app"]');
      if (health) { checkAppHealth().catch(error => { const el = scope.$('#s52HealthStatus'); if (el) el.textContent = safeText(error.message || error); }); return; }
      const audio = event.target.closest?.('[data-action="s51-cache-audio"]');
      if (audio) cacheAllAudio().catch(error => scope.toast(safeText(error.message || error)));
    });
    installed = true;
    return Object.freeze({ version: VERSION, ready: true, alreadyInstalled: false });
  }
  g.IELTSBoostStage119PwaTools = Object.freeze({ version: VERSION, install });
})(window, document);
