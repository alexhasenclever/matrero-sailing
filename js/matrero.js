import PhotoSwipeLightbox from '../vendor/photoswipe/photoswipe-lightbox.esm.min.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Site content lives in /data/*.json (edited from the admin panel)
const D = { photos: [], results: [], honours: [], eras: [], articles: [] };
const get = (f) => fetch('data/' + f, { cache: 'no-cache' }).then((r) => r.json());
const ready = Promise.all([get('gallery.json'), get('results.json'), get('history.json'), get('press.json')]).then(([g, r, h, p]) => {
  D.photos = g.photos || []; D.results = r.results || []; D.honours = r.honours || []; D.eras = h.eras || []; D.articles = p.articles || [];
});

const BASE = {"en": {"home": "Home", "contact": "Contact", "gallery": "Gallery", "regatta": "Regatta", "history": "History", "resultsMenu": "Regatta results", "intro": "The first design Germán Frers drew after taking over his father’s studio, commissioned by Estanislao Kocourek in 1970. More than fifty years on, she still races against the best classic yachts in Europe.", "sDesign": "Design", "sLaunch": "Launched", "sLength": "Length", "sBeam": "Beam", "sClass": "Class", "sOwner": "Owner", "prev": "Previous photo", "next": "Next photo", "photoPh": "[Podium photo]", "archivePh": "[Archive photo]"}, "es": {"home": "Inicio", "contact": "Contacto", "gallery": "Galería", "regatta": "Regatas", "history": "Historia", "resultsMenu": "Resultados de regatas", "intro": "El primer diseño que dibujó Germán Frers al frente del estudio de su padre, encargado por Estanislao Kocourek en 1970. Más de cincuenta años después, sigue compitiendo contra los mejores clásicos de Europa.", "sDesign": "Diseño", "sLaunch": "Botadura", "sLength": "Eslora", "sBeam": "Manga", "sClass": "Clase", "sOwner": "Armador", "prev": "Foto anterior", "next": "Foto siguiente", "photoPh": "[Foto del podio]", "archivePh": "[Foto de archivo]"}};
const EXTRA = {
  en: { menu: 'Menu', scroll: 'Scroll down', galleryKicker: 'On the water', resultsKicker: 'Results', historyKicker: 'Since 1970',
    honoursTitle: 'South American honours', honoursSub: 'Wins in South America, 1995 – 2016',
    all: 'All', other: 'More', showAll: 'Show all photos', showLess: 'Show fewer',
    sCrew: 'Crew', stRaces: 'regattas raced', stGold: 'gold · 1st', stSilver: 'silver · 2nd', stBronze: 'bronze · 3rd', stSeasons: 'seasons', stSud: 'South American titles',
    regattas: (n) => n + (n === 1 ? ' regatta' : ' regattas'), winsN: (n) => n + (n === 1 ? ' win' : ' wins'), podN: (n) => n + (n === 1 ? ' podium' : ' podiums'),
    press: 'Press', calendar: 'Regatta calendar', archive: 'More', months: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], chapter: ['Chapter I', 'Chapter II', 'Chapter III'], times: '×', close: 'Close' },
  es: { menu: 'Menú', scroll: 'Bajar', galleryKicker: 'En el agua', resultsKicker: 'Resultados', historyKicker: 'Desde 1970',
    honoursTitle: 'Palmarés sudamericano', honoursSub: 'Victorias en Sudamérica, 1995 – 2016',
    all: 'Todas', other: 'Más', showAll: 'Ver todas las fotos', showLess: 'Ver menos',
    sCrew: 'Tripulación', stRaces: 'regatas corridas', stGold: 'oro · 1°', stSilver: 'plata · 2°', stBronze: 'bronce · 3°', stSeasons: 'temporadas', stSud: 'títulos sudamericanos',
    regattas: (n) => n + (n === 1 ? ' regata' : ' regatas'), winsN: (n) => n + (n === 1 ? ' victoria' : ' victorias'), podN: (n) => n + (n === 1 ? ' podio' : ' podios'),
    press: 'Prensa', calendar: 'Calendario de regatas', archive: 'Más notas', months: ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'], chapter: ['Capítulo I', 'Capítulo II', 'Capítulo III'], times: '×', close: 'Cerrar' }
};

let lang = (() => { try { return localStorage.getItem('me-lang') === 'es' ? 'es' : 'en'; } catch (e) { return 'en'; } })();
const L = (o, k) => o[k + '_' + lang] || o[k + '_en'] || '';
const T = () => Object.assign({}, BASE[lang], EXTRA[lang]);
window.getT = (l) => { lang = l; return T(); };

/* ---------------- header ---------------- */
const top = $('#top');
const onScroll = () => top.classList.toggle('solid', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#burger').addEventListener('click', () => {
  const open = !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', open);
  $('#burger').setAttribute('aria-expanded', open);
});
$('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) { document.body.classList.remove('menu-open'); $('#burger').setAttribute('aria-expanded', 'false'); } });

/* ---------------- gallery ---------------- */
const G = { filter: 'all', expanded: false, lightbox: null };
function galleryGroups(t) {
  const ps = D.photos;
  const groups = [{ key: 'all', label: t.all, n: ps.length }];
  const albums = {};
  ps.forEach((p) => { if (p.album) albums[p.album] = (albums[p.album] || 0) + 1; });
  Object.keys(albums).forEach((k) => groups.push({ key: k, label: k, n: albums[k] }));
  const rest = ps.filter((p) => !p.album).length;
  if (rest && Object.keys(albums).length) groups.push({ key: 'other', label: t.other, n: rest });
  return { ps, groups };
}
function renderGallery(t) {
  const { ps, groups } = galleryGroups(t);
  $('#g-filters').innerHTML = groups.length > 1 ? groups.map((g) => `<button type="button" class="chip" role="tab" data-f="${esc(g.key)}" aria-selected="${G.filter === g.key}">${esc(g.label)}<small>${g.n}</small></button>`).join('') : '';
  let list = ps.filter((p) => G.filter === 'all' || (G.filter === 'other' ? !p.album : p.album === G.filter));
  const limit = 12, more = G.filter === 'all' && list.length > limit;
  if (more && !G.expanded) list = list.slice(0, limit);
  $('#g-grid').innerHTML = list.map((p) => {
    const w = p.width || 1500, h = p.height || 1000, ar = w / h, cap = L(p, 'caption');
    return `<a href="${esc(p.image)}" data-pswp-width="${w}" data-pswp-height="${h}" data-cap="${esc(cap)}" style="${tile(ar)}"><i style="padding-bottom:${(100 / ar).toFixed(2)}%"></i><img src="${esc(p.image)}" alt="${esc(cap)}" loading="lazy"${p.width && p.height ? '' : ' data-fit'}></a>`;
  }).join('');
  const btn = $('#g-more');
  btn.parentNode.style.display = more ? '' : 'none';
  btn.textContent = G.expanded ? t.showLess : t.showAll + ' (' + ps.length + ')';
}
const tile = (ar) => `flex-grow:${(ar * 100).toFixed(1)};width:calc(var(--rh) * ${ar.toFixed(3)})`;
// Photos added without width/height: size the tile once the image loads
$('#g-grid').addEventListener('load', (e) => {
  const img = e.target; if (!img.hasAttribute || !img.hasAttribute('data-fit') || !img.naturalWidth) return;
  const a = img.parentNode, ar = img.naturalWidth / img.naturalHeight;
  a.setAttribute('style', tile(ar)); a.dataset.pswpWidth = img.naturalWidth; a.dataset.pswpHeight = img.naturalHeight;
  a.querySelector('i').style.paddingBottom = (100 / ar).toFixed(2) + '%'; img.removeAttribute('data-fit');
}, true);
$('#g-filters').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; G.filter = b.dataset.f; G.expanded = false; renderGallery(T()); });
$('#g-more').addEventListener('click', () => { G.expanded = !G.expanded; renderGallery(T()); if (!G.expanded) $('#gallery').scrollIntoView(); });

G.lightbox = new PhotoSwipeLightbox({
  gallery: '#g-grid', children: 'a', pswpModule: () => import('../vendor/photoswipe/photoswipe.esm.min.js'),
  bgOpacity: 0.96, showHideAnimationType: 'zoom', wheelToZoom: true, padding: { top: 48, bottom: 64, left: 0, right: 0 }
});
G.lightbox.on('uiRegister', () => {
  G.lightbox.pswp.ui.registerElement({
    name: 'custom-caption', order: 9, isButton: false, appendTo: 'root',
    onInit: (el, pswp) => { pswp.on('change', () => { el.textContent = pswp.currSlide.data.element?.dataset.cap || ''; }); }
  });
});
G.lightbox.init();

/* ---------------- results ---------------- */
const MEDAL = { 1: 'm1', 2: 'm2', 3: 'm3' };
const SUD_EN = 'South American Offshore Championship';
function renderResults(t) {
  const R = D.results, H = D.honours;
  let races = 0, g = 0, sv = 0, br = 0;
  R.forEach((r) => { if (r.place === 'season') return; races++; if (r.place === '1') g++; if (r.place === '2') sv++; if (r.place === '3') br++; });
  H.forEach(() => { races++; g++; });
  const sud = H.filter((h) => h.race_en === SUD_EN).length;
  const seasons = new Set(R.map((r) => r.year).concat(H.map((h) => h.year))).size;
  const tiles = [[races, t.stRaces, ''], [g, t.stGold, 'm1'], [sv, t.stSilver, 'm2'], [br, t.stBronze, 'm3'], [seasons, t.stSeasons, ''], [sud, t.stSud, '']];
  $('#r-stats').innerHTML = tiles.map(([n, l, m]) => `<div class="rstat"><b>${m ? `<i class="medal ${m}"></i>` : ''}${n}</b><span>${esc(l)}</span></div>`).join('');

  const years = [...new Set(R.map((r) => r.year))].sort((a, b) => b - a);
  $('#r-years').innerHTML = years.map((y) => `<div class="ryear"><h3>${y}</h3>${R.filter((r) => r.year === y).map((r) => `<div class="rrow">
      ${r.image ? `<div class="rimg"><img src="${esc(r.image)}" alt="${esc(L(r, 'title'))}" loading="lazy"></div>` : ''}
      <div class="rtxt"><div class="rmeta"><span class="pill">${MEDAL[r.place] ? `<i class="medal ${MEDAL[r.place]}"></i>` : ''}${esc(L(r, 'place'))}</span><span class="rwhen">${esc(L(r, 'when'))}</span></div>
      <h4>${esc(L(r, 'title'))}</h4><p>${esc(L(r, 'note'))}</p></div>
    </div>`).join('')}</div>`).join('');

  // Honours board: older wins grouped by race
  const by = {};
  H.forEach((h) => {
    const k = h.race_en; (by[k] = by[k] || { h, years: [], cls: new Set() });
    by[k].years.push(h.year); if (h.class) by[k].cls.add(h.class);
  });
  const rows = Object.values(by).sort((a, b) => b.years.length - a.years.length || Math.max(...b.years) - Math.max(...a.years));
  $('#r-honours').innerHTML = rows.map((x) => `<div class="hrow">
      <div class="hcount"><small>${t.times}</small>${x.years.length}</div>
      <div><h4>${esc(L(x.h, 'race'))}</h4><p class="hcls">${esc([...x.cls].join(' · ') || '—')}</p>
      <div class="hyears">${x.years.slice().sort().map((y) => `<span>${y}</span>`).join('')}</div></div>
    </div>`).join('');
}

/* ---------------- history timeline ---------------- */
let io;
function renderHistory(t) {
  const eras = D.eras;
  $('#era-nav').innerHTML = eras.map((e, i) => `<li><a href="#era-${i}"><small>${esc(e.span)}</small><b>${esc(e.name)}</b></a></li>`).join('');
  $('#timeline').innerHTML = eras.map((e, i) => `<div class="era" id="era-${i}">
      <aside class="era-side"><div class="era-stick">
        <div class="era-num">${esc(t.chapter[i] || '')}</div>
        <div class="era-span">${esc(e.span)}</div>
        <h3>${esc(e.name)}</h3>
        <p>${esc(L(e, 'text'))}</p>
        ${e.image ? `<img src="${esc(e.image)}" alt="${esc(e.image_alt || e.name)}" loading="lazy">` : ''}
      </div></aside>
      <ol class="tl"><span class="tl-fill"></span>${(e.years || []).map((h) => `<li><div class="tl-in">
        <div class="tl-year">${h.year}</div><h4>${esc(L(h, 'title'))}</h4><p>${esc(L(h, 'text'))}</p>
        ${h.image ? `<div class="tl-img"><img src="${esc(h.image)}" alt="${esc(L(h, 'title'))}" loading="lazy"></div>` : ''}
      </div></li>`).join('')}</ol>
    </div>`).join('');
  if (io) io.disconnect();
  io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.tl li').forEach((li) => io.observe(li));
  fillLines();
}
function fillLines() {
  const mark = window.innerHeight * 0.7;
  document.querySelectorAll('.tl').forEach((tl) => {
    const r = tl.getBoundingClientRect(), max = tl.offsetHeight - 20;
    tl.querySelector('.tl-fill').style.height = Math.max(0, Math.min(max, mark - r.top)) + 'px';
  });
  const navs = document.querySelectorAll('.era-nav a');
  document.querySelectorAll('.era').forEach((e, i) => { const r = e.getBoundingClientRect(); navs[i] && navs[i].classList.toggle('on', r.top < mark && r.bottom > mark); });
}
window.addEventListener('scroll', () => requestAnimationFrame(fillLines), { passive: true });
window.addEventListener('resize', fillLines);

/* ---------------- press ---------------- */
const EXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
function renderPress(t) {
  const groups = [];
  D.articles.forEach((a) => {
    const y = a.year ? String(a.year) : (a.date ? a.date.slice(0, 4) : '');
    let g = groups.find((x) => x.y === y); if (!g) groups.push(g = { y, items: [] });
    g.items.push(a);
  });
  groups.sort((a, b) => (b.y || '0').localeCompare(a.y || '0'));
  groups.forEach((g) => g.items.sort((a, b) => (b.date || '').localeCompare(a.date || '')));
  const fmt = (d) => { if (!d) return ''; const [, m, day] = d.split('-'); return (+day) + ' ' + t.months[+m - 1]; };
  $('#press-list').innerHTML = groups.map((g) => `<div class="pyear"><h3>${g.y ? g.y : esc(t.archive)}</h3><ul class="plist">${g.items.map((i) =>
    `<li><a href="${esc(i.url)}" target="_blank" rel="noopener"><span class="pout">${esc(i.outlet)}</span><span class="pt">${esc(i.title)}</span><span class="pd"><span>${fmt(i.date)}</span>${EXT}</span></a></li>`).join('')}</ul></div>`).join('');
}

/* ---------------- render ---------------- */
let loaded = false;
function renderAll() { if (!loaded) return; const t = T(); renderGallery(t); renderResults(t); renderHistory(t); renderPress(t); }
document.addEventListener('langchange', (e) => { lang = e.detail; renderAll(); });
ready.then(() => { loaded = true; renderAll(); }).catch((err) => console.error('Could not load site data', err));
