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
    en: { next: 'Next race', d: 'Days', h: 'Hrs', m: 'Min', s: 'Sec', close: 'Close' },
    es: { next: 'Próxima regata', d: 'Días', h: 'Hs', m: 'Min', s: 'Seg', close: 'Cerrar' }
  };
  var AR = '<svg class="cd-ar" viewBox="0 0 30 20" aria-label="Argentina" role="img"><rect width="30" height="20" fill="#74ACDF"/><rect y="6.67" width="30" height="6.66" fill="#fff"/><circle cx="15" cy="10" r="2.3" fill="#F6B40E" stroke="#85340A" stroke-width=".35"/></svg>';
  function lang() { try { return localStorage.getItem('me-lang') === 'es' ? 'es' : 'en'; } catch (e) { return 'en'; } }
  function next() {
    var now = Date.now();
    return window.REGATTAS.filter(function (r) { return window.regattaStart(r).getTime() > now; })[0];
  }

  var css = '' +
    ':root{--bar:0px}body{padding-top:var(--bar)}' +
    '.cd-bar{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;gap:20px;padding:8px 56px 8px 20px;' +
    'background:#060F18;color:#fff;border-bottom:1px solid #B8935A;font:500 12px/1.2 "IBM Plex Mono",ui-monospace,Menlo,monospace;letter-spacing:.04em}' +
    '.cd-id{display:flex;align-items:center;gap:8px;flex:none}' +
    '.cd-ar{width:27px;height:18px;border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.25)}' +
    '.cd-burgee{width:28px;height:17px}' +
    '.cd-team{font-weight:600;letter-spacing:.12em;text-transform:uppercase;font-size:11px;color:rgba(255,255,255,.85);padding-left:10px;margin-left:4px;border-left:1px solid rgba(255,255,255,.2)}' +
    '.cd-race{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;text-align:right;padding-right:6px}' +
    '.cd-lbl{font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#B8935A}' +
    '.cd-name{font-size:12.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cd-name i{font-style:normal;color:rgba(255,255,255,.55);font-weight:500}' +
    '.cd-time{display:flex;align-items:flex-start;gap:4px;flex:none;font-variant-numeric:tabular-nums}' +
    '.cd-u{display:flex;flex-direction:column;align-items:center;gap:3px}' +
    '.cd-u b{display:block;min-width:42px;padding:4px 6px;border-radius:3px;background:#122436;border:1px solid rgba(255,255,255,.1);text-align:center;font-size:20px;font-weight:500;line-height:1;letter-spacing:0;color:#fff}' +
    '.cd-u small{font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.55)}' +
    '.cd-sep{font-size:18px;line-height:30px;color:#B8935A;opacity:.8}' +
    '.cd-x{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:rgba(255,255,255,.7);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.cd-x:hover{background:rgba(255,255,255,.1);color:#fff}' +
    '@media (max-width:760px){.cd-bar{flex-wrap:wrap;gap:6px 12px;padding:8px 48px 8px 14px}.cd-team{display:none}.cd-race{flex:1;text-align:left;padding:0}.cd-lbl{display:none}.cd-name{font-size:10.5px;white-space:normal;line-height:1.35}.cd-time{width:100%;justify-content:center}.cd-u b{min-width:38px;font-size:18px}}' +
    '.top{top:var(--bar)!important}section[id]{scroll-margin-top:calc(64px + var(--bar))}';

  function mount() {
    var r = next(); if (!r) return;
    if (!document.querySelector('link[href*="IBM+Plex+Mono"]')) { var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap'; document.head.appendChild(fl); }
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bar = document.createElement('div'); bar.className = 'cd-bar'; bar.setAttribute('role', 'region');
    bar.innerHTML = '<div class="cd-id">' + AR + '<img class="cd-burgee" src="images/cnsi.svg" alt="Club Náutico San Isidro"><span class="cd-team">Matrero Sailing Team</span></div>' +
      '<div class="cd-race"><span class="cd-lbl"></span><span class="cd-name"></span></div>' +
      '<div class="cd-time" aria-live="off"></div>' +
      '<button type="button" class="cd-x"><svg width="13" height="13" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button>';
    document.body.insertBefore(bar, document.body.firstChild);
    var root = document.documentElement;
    var fit = function () { root.style.setProperty('--bar', bar.offsetHeight + 'px'); };
    var t = 0;
    function text() {
      var L = I18N[lang()];
      bar.setAttribute('aria-label', L.next);
      bar.querySelector('.cd-lbl').textContent = L.next;
      bar.querySelector('.cd-x').setAttribute('aria-label', L.close);
      var dd = r.start.split('-');
      bar.querySelector('.cd-name').innerHTML = r.name.replace(/&/g,'&amp;').replace(/</g,'&lt;') + ' <i>· ' + dd[2] + '.' + dd[1] + '.' + dd[0] + '</i>';
    }
    function tick() {
      var L = I18N[lang()];
      var ms = window.regattaStart(r).getTime() - Date.now();
      if (ms <= 0) { r = next(); if (!r) { close(); return; } text(); ms = window.regattaStart(r).getTime() - Date.now(); }
      var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      var p = function (n) { return n < 10 ? '0' + n : '' + n; };
      var u = function (v, l) { return '<span class="cd-u"><b>' + v + '</b><small>' + l + '</small></span>'; }, sep = '<span class="cd-sep">:</span>';
      bar.querySelector('.cd-time').innerHTML = u(d, L.d) + sep + u(p(h), L.h) + sep + u(p(m), L.m) + sep + u(p(sec), L.s);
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
