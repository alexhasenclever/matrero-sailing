/* Regatta calendar data + countdown banner shown on every page.
   To add a Notice of Race or results, fill in `nor` / `results` with the URL. */
window.REGATTAS = [
  { name: 'Grandi Regate Internazionali di Sanremo', start: '2027-05-20', end: '2027-05-22',
    place: 'Yacht Club Sanremo', city: 'Sanremo, Italia', maps: 'Yacht Club Sanremo, Sanremo, Italy',
    site: 'https://www.yachtclubsanremo.it/en/category/2027-regattas/', nor: '', results: '' },
  { name: "Les Voiles d'Antibes", start: '2027-06-02', end: '2027-06-06',
    place: 'Port Vauban', city: 'Antibes, France', maps: 'Port Vauban, Antibes, France',
    site: 'https://www.antibes-juanlespins.com/information/agenda/voiles-dantibes', nor: '', results: '' },
  { name: "Porquerolle's Classic", start: '2027-06-10', end: '2027-06-13',
    place: 'Yacht Club de Porquerolles', city: 'Porquerolles, France', maps: 'Yacht Club de Porquerolles, Porquerolles, France',
    site: 'https://yachtclubporquerolles.fr/regates/', nor: '', results: '' },
  { name: 'Régates Royales de Cannes', start: '2027-09-21', end: '2027-09-26', tbc: true,
    place: 'Yacht Club de Cannes', city: 'Cannes, France', maps: 'Yacht Club de Cannes, Cannes, France',
    site: 'https://www.regatesroyales.net/', nor: '', results: '' },
  { name: 'Les Voiles de Saint-Tropez', start: '2027-09-25', end: '2027-10-03',
    place: 'Société Nautique de Saint-Tropez', city: 'Saint-Tropez, France', maps: 'Société Nautique de Saint-Tropez, Saint-Tropez, France',
    site: 'https://www.lesvoilesdesaint-tropez.fr/en', nor: '', results: '' }
];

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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
