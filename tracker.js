(() => {
  'use strict';
  const API = '/analytics-api/collect';
  const KEY = 'wg_consent', VID = 'wg_vid';
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: k => { try { localStorage.removeItem(k); } catch {} }
  };
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;

  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /Firefox\/|FxiOS\//.test(ua) ? 'Firefox'
    : /Chrome\/|CriOS\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const device = (/iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) ? 'Tablet'
    : /Mobi|iPhone|Android/.test(ua) ? 'Mobile' : 'Desktop';

  function vid() {
    let id = store.get(VID);
    if (!/^[a-f0-9-]{36}$/i.test(id || '')) {
      if (!crypto.randomUUID) return null;
      id = crypto.randomUUID();
      store.set(VID, id);
    }
    return id;
  }

  function send(eventType, target) {
    if (store.get(KEY) !== 'granted') return;
    const id = vid();
    if (!id) return;
    const body = {
      consent: true, visitorId: id, eventType,
      pagePath: location.pathname.slice(0, 200), browser, device
    };
    if (target) body.target = target.slice(0, 100);
    try {
      if (document.referrer && new URL(document.referrer).hostname !== location.hostname) {
        body.referrer = document.referrer;
      }
    } catch {}
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true
    }).catch(() => {});
  }

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.project-links a');
    if (!a) return;
    const h = a.closest('.project-card') && a.closest('.project-card').querySelector('h3');
    const name = h ? h.textContent.trim() : 'Unknown';
    send('project_click', name + (/github/i.test(a.textContent) ? ' (code)' : ' (live)'));
  });

  const css = document.createElement('style');
  css.textContent =
    '#wgc{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;max-width:460px;padding:16px;border-radius:14px;background:#14161a;color:#f3efe6;border:1px solid rgba(255,255,255,.18);font:14px/1.5 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
    '#wgc p{margin:0 0 12px}' +
    '#wgc button{font:inherit;padding:8px 16px;border-radius:999px;border:1px solid #f3efe6;cursor:pointer;margin-right:8px;background:transparent;color:#f3efe6}' +
    '#wgc button.y{background:#f3efe6;color:#14161a}' +
    '#wgp{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9998;padding:6px 12px;border-radius:999px;border:1px solid rgba(128,128,128,.5);background:rgba(20,22,26,.8);color:#f3efe6;font:12px system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(css);

  function chip() { if (document.getElementById("wgs")) return; const f = document.querySelector(".site-footer"); if (!f) return; const a = document.createElement("a"); a.id = "wgs"; a.href = "#"; a.textContent = "COOKIE SETTINGS"; a.onclick = e => { e.preventDefault(); show(); }; f.appendChild(a); }

  function show() {
    const old = document.getElementById('wgc');
    if (old) old.remove();
    const b = document.createElement('div');
    b.id = 'wgc';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Analytics consent');
    b.innerHTML = '<p>This site uses cookies to see which pages people visit and improve the site.to see which pages people visit and improve the site.</p><details style="margin:0 0 12px;opacity:.8;font-size:13px"><summary style="cursor:pointer">More info</summary><span>A random ID is stored in your browser along with the page, browser type, device type and referring site. No ads, no third parties, deleted after 90 days.</span></details><button class="y" type="button">Accept</button><button class="n" type="button">Decline</button>';
    b.querySelector('.y').onclick = () => {
      const was = store.get(KEY);
      store.set(KEY, 'granted');
      b.remove();
      if (was !== 'granted') send('page_view');
      chip();
    };
    b.querySelector('.n').onclick = () => {
      store.set(KEY, 'denied');
      store.del(VID);
      b.remove();
      chip();
    };
    document.body.appendChild(b);
  }

  function init() {
    const c = store.get(KEY);
    if (c === 'granted') { send('page_view'); chip(); }
    else if (c === 'denied') chip();
    else show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
