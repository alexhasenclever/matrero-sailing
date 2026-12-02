/* Countdown banner shown on every page + regatta data loader.
   Regattas live in data/regattas.json (edited from the admin panel). */
window.REGATTAS = [];
window.regattasReady = fetch('data/regattas.json', { cache: 'no-cache' })
  .then(function (r) { return r.json(); })
  .then(function (d) {
    window.REGATTAS = (d.regattas || []).slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    return window.REGATTAS;
  })
  .catch(function (e) { console.error('Could not load regattas', e); return []; });

(function () {
  // Start of the first day, local time on the Côte d'Azur / Liguria (CEST, UTC+2)
  window.regattaStart = function (r) { return new Date(r.start + 'T00:00:00+02:00'); };
  var I18N = {
    en: { next: 'Next regatta', d: 'd', h: 'h', m: 'm', s: 's', cal: 'Calendar', close: 'Close' },
    es: { next: 'Próxima regata', d: 'd', h: 'h', m: 'm', s: 's', cal: 'Calendario', close: 'Cerrar' }
  };
  function lang() { try { return localStorage.getItem('me-lang') === 'es' ? 'es' : 'en'; } catch (e) { return 'en'; } }
  function next() {
    var now = Date.now();
    return window.REGATTAS.filter(function (r) { return window.regattaStart(r).getTime() > now; })[0];
  }

  var css = '' +
    ':root{--bar:0px}body{padding-top:var(--bar)}' +
    '.cd-bar{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:center;gap:10px 18px;flex-wrap:wrap;' +
    'padding:9px 52px 9px 16px;background:#B8935A;color:#0B1B2B;font:500 14px/1.3 "Libre Franklin",system-ui,sans-serif}' +
    '.cd-bar .cd-lbl{font-weight:600;letter-spacing:.08em;text-transform:uppercase;font-size:11.5px;opacity:.8}' +
    '.cd-bar .cd-name{font-weight:600}' +
    '.cd-bar .cd-time{display:inline-flex;gap:8px;font-variant-numeric:tabular-nums;font-weight:600}' +
    '.cd-bar .cd-time b{display:inline-block;min-width:2ch;text-align:right;font-family:"Besley",Georgia,serif;font-size:17px;font-weight:600}' +
    '.cd-bar .cd-time small{font-size:11px;font-weight:600;margin-left:1px;opacity:.75}' +
    '.cd-bar .cd-link{color:#0B1B2B;font-weight:600;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;text-decoration:underline;text-underline-offset:3px}' +
    '.cd-bar .cd-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:#0B1B2B;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.cd-bar .cd-x:hover{background:rgba(11,27,43,.12)}' +
    '@media (max-width:600px){.cd-bar{gap:2px 12px;font-size:13px;padding:7px 46px 7px 14px}.cd-bar .cd-lbl,.cd-bar .cd-link{display:none}.cd-bar .cd-name{width:100%;text-align:center;font-size:12.5px}.cd-bar .cd-time b{font-size:16px}}' +
    '.top{top:var(--bar)!important}section[id]{scroll-margin-top:calc(64px + var(--bar))}';

  function mount() {
    var r = next(); if (!r) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bar = document.createElement('div'); bar.className = 'cd-bar'; bar.setAttribute('role', 'region');
    bar.innerHTML = '<span class="cd-lbl"></span><span class="cd-name"></span><span class="cd-time" aria-live="off"></span>' +
      '<a class="cd-link" href="calendar.html"></a>' +
      '<button type="button" class="cd-x"><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button>';
    document.body.insertBefore(bar, document.body.firstChild);
    var root = document.documentElement;
    var fit = function () { root.style.setProperty('--bar', bar.offsetHeight + 'px'); };
    var t = 0;
    function text() {
      var L = I18N[lang()];
      bar.setAttribute('aria-label', L.next);
      bar.querySelector('.cd-lbl').textContent = L.next;
      bar.querySelector('.cd-link').textContent = L.cal;
      bar.querySelector('.cd-x').setAttribute('aria-label', L.close);
      bar.querySelector('.cd-name').textContent = r.name;
    }
    function tick() {
      var L = I18N[lang()];
      var ms = window.regattaStart(r).getTime() - Date.now();
      if (ms <= 0) { r = next(); if (!r) { close(); return; } text(); ms = window.regattaStart(r).getTime() - Date.now(); }
      var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      var p = function (n) { return n < 10 ? '0' + n : '' + n; };
      bar.querySelector('.cd-time').innerHTML = '<span><b>' + d + '</b><small>' + L.d + '</small></span><span><b>' + p(h) + '</b><small>' + L.h + '</small></span><span><b>' + p(m) + '</b><small>' + L.m + '</small></span><span><b>' + p(sec) + '</b><small>' + L.s + '</small></span>';
    }
    function close() { clearInterval(t); bar.remove(); root.style.setProperty('--bar', '0px'); }
    bar.querySelector('.cd-x').addEventListener('click', close);
    document.addEventListener('langchange', function () { text(); tick(); fit(); });
    text(); tick(); fit();
    t = setInterval(tick, 1000);
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }
  var domReady = new Promise(function (res) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', res); else res(); });
  Promise.all([window.regattasReady, domReady]).then(mount);
})();
