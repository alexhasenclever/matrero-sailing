/**
 * Buzón del Matrero (Cloudflare Worker).
 *
 * Recibe votos anónimos y testimonios desde matrero-historico y los guarda en un
 * repositorio PRIVADO de GitHub. Acá no queda nada guardado.
 *
 *   GET  /votos       totales por dato (sin identificar a nadie)
 *   POST /voto        { d: dato, v: 1 | -1 | 0, q: qué está mal, i: id al azar del navegador }
 *   POST /testimonio  { nombre, mail, texto, dato } → { c: carpeta, s: firma }
 *   POST /archivo?c=&s=&n=&f=   cuerpo: el archivo en base64
 *
 * Variables: REPO, ALLOWED_ORIGIN y el secreto GITHUB_TOKEN
 * (token de GitHub limitado a ese repositorio, permiso Contents: read and write).
 */
const QUE = ['puesto', 'fecha', 'barco', 'tripulacion', 'otro'];
const EXT = /\.(jpe?g|png|webp|gif|heic|heif|tiff?|pdf|docx?|xlsx?|odt|ods|txt|csv|rtf|mp3|m4a|aac|ogg|opus|wav|mp4|mov|3gp|webm)$/i;
const MAX = 20 * 1024 * 1024;            // tamaño máximo de cada archivo
const cola = { p: Promise.resolve() };   // un voto por vez en este proceso
let memo = null;                         // copia corta de los totales
const golpes = new Map();                // freno simple por conexión, sólo en memoria

export default {
  async fetch(req, env) {
    const origen = env.ALLOWED_ORIGIN, url = new URL(req.url);
    const cab = { 'Access-Control-Allow-Origin': origen, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const di = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cab, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cab });
    if (!env.GITHUB_TOKEN) return di({ error: 'falta GITHUB_TOKEN' }, 503);
    try {
      if (req.method === 'GET' && url.pathname === '/votos') return di({ ok: 1, d: await totales(env) });
      if (req.method !== 'POST') return di({ error: 'no existe' }, 404);
      if (req.headers.get('Origin') !== origen) return di({ error: 'origen no permitido' }, 403);
      const ip = req.headers.get('CF-Connecting-IP') || '';
      if (url.pathname === '/voto') {
        if (frena('v' + ip, 40, 600)) return di({ error: 'demasiados votos seguidos' }, 429);
        return di({ ok: 1, t: await votar(env, await cuerpo(req, 2000)) });
      }
      if (url.pathname === '/testimonio') {
        if (frena('t' + ip, 6, 3600)) return di({ error: 'demasiados envíos seguidos' }, 429);
        return di(await testimonio(env, await cuerpo(req, 60000)));
      }
      if (url.pathname === '/archivo') return di(await archivo(env, req, url.searchParams));
      return di({ error: 'no existe' }, 404);
    } catch (e) {
      if (e instanceof Mal) return di({ error: e.message }, 400);
      console.error(e);
      return di({ error: 'no se pudo guardar' }, 502);
    }
  }
};

class Mal extends Error {}
function frena(k, max, seg) {
  const t = Date.now();
  if (golpes.size > 5000) golpes.clear();
  const l = (golpes.get(k) || []).filter(x => t - x < seg * 1000);
  l.push(t); golpes.set(k, l);
  return l.length > max;
}
async function cuerpo(req, max) {
  if (+(req.headers.get('Content-Length') || 0) > max) throw new Mal('texto demasiado largo');
  const t = await req.text();
  if (t.length > max) throw new Mal('texto demasiado largo');
  let o; try { o = JSON.parse(t); } catch { throw new Mal('formato inválido'); }
  if (!o || typeof o !== 'object') throw new Mal('formato inválido');
  return o;
}

// ---------- GitHub ----------
const b64 = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 8192) r += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(r); };
const api = env => env.API || 'https://api.github.com';
const ruta = (env, p) => `${api(env)}/repos/${env.REPO}/contents/${p.split('/').map(encodeURIComponent).join('/')}`;
const gh = (env, x = {}) => ({ ...x, headers: { Authorization: 'Bearer ' + env.GITHUB_TOKEN, 'User-Agent': 'matrero-buzon', 'X-GitHub-Api-Version': '2022-11-28', Accept: 'application/vnd.github+json', ...x.headers } });

async function leer(env) {
  const r = await fetch(ruta(env, 'votos/votos.json'), gh(env, { cache: 'no-store' }));
  if (r.status === 404) {
    await r.body?.cancel();
    // un 404 también puede ser un token sin acceso: se comprueba para no perder votos
    const q = await fetch(`${api(env)}/repos/${env.REPO}`, gh(env));
    await q.body?.cancel();
    if (!q.ok) throw new Error('sin acceso al repositorio: ' + q.status);
    return { sha: undefined, v: {} };
  }
  if (!r.ok) throw new Error('GitHub leer ' + r.status);
  const j = await r.json();
  if (!j.content) throw new Error('votos.json pasó el tamaño que devuelve GitHub');
  const v = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, '')), c => c.charCodeAt(0))));
  return { sha: j.sha, v };
}
const suma = v => Object.fromEntries(Object.entries(v).map(([d, l]) => {
  const a = Object.values(l), q = {};
  a.forEach(x => { if (x.v < 0 && x.q) q[x.q] = (q[x.q] || 0) + 1; });
  return [d, [a.filter(x => x.v > 0).length, a.filter(x => x.v < 0).length, q]];
}));
async function totales(env) {
  if (memo && Date.now() - memo.t < 20000) return memo.d;
  const { v } = await leer(env);
  memo = { t: Date.now(), d: suma(v) };
  return memo.d;
}

// ---------- votos: uno por navegador y por dato; votar de nuevo lo reemplaza ----------
async function votar(env, o) {
  const { d, v, q, i } = o;
  if (typeof d !== 'string' || !/^[\w-]{2,60}$/.test(d) || d === '__proto__') throw new Mal('dato inválido');
  if (![1, -1, 0].includes(v)) throw new Mal('voto inválido');
  if (typeof i !== 'string' || !/^[\w-]{20,60}$/.test(i)) throw new Mal('identificador inválido');
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('matrero:' + i)))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
  const tarea = async () => {
    for (let k = 0; k < 5; k++) {
      const { sha, v: T } = await leer(env);
      if (!Object.hasOwn(T, d) && Object.keys(T).length >= 600) throw new Mal('dato inválido');
      const l = T[d] || (T[d] = {});
      if (v === 0) delete l[h]; else l[h] = { v, ...(v < 0 && QUE.includes(q) ? { q } : {}), f: new Date().toISOString().slice(0, 10) };
      if (!Object.keys(l).length) delete T[d];
      const r = await fetch(ruta(env, 'votos/votos.json'), gh(env, { method: 'PUT', body: JSON.stringify({ message: `Voto: ${d}`, content: b64(JSON.stringify(T, null, 1)), sha }) }));
      await r.body?.cancel();
      if (r.ok) { memo = { t: Date.now(), d: suma(T) }; return memo.d[d] || [0, 0, {}]; }
      if (![409, 422].includes(r.status)) throw new Error('GitHub guardar ' + r.status);
      await new Promise(z => setTimeout(z, 150 + Math.random() * 500 * (k + 1)));
    }
    throw new Error('demasiados votos a la vez');
  };
  const p = cola.p.then(tarea, tarea);
  cola.p = p.catch(() => {});
  return p;
}

// ---------- testimonios ----------
const limpia = (s, n) => String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const lazo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
async function firma(env, c) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('buzon:' + env.GITHUB_TOKEN), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(c)))].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function testimonio(env, o) {
  if (o.web) return { ok: 1, c: 'x', s: 'x' };           // casilla trampa: sólo la completan los robots
  const nombre = limpia(o.nombre, 100).replace(/\n/g, ' '), mail = limpia(o.mail, 150), texto = limpia(o.texto, 20000), dato = limpia(o.dato, 200).replace(/\n/g, ' ');
  if (!nombre) throw new Mal('falta el nombre');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) throw new Mal('el mail no parece válido');
  if (texto.length < 5) throw new Mal('falta el dato');
  const t = new Date(), c = `${t.toISOString().slice(0, 10)}_${lazo(nombre).slice(0, 40) || 'anonimo'}_${crypto.randomUUID().slice(0, 6)}`;
  const md = `# Testimonio de ${nombre}\n\n- Recibido: ${t.toISOString()}\n- Mail: ${mail}\n- Sobre: ${dato || 'general'}\n- Estado: sin revisar\n\n${texto}\n`;
  const r = await fetch(ruta(env, `testimonios/${c}/testimonio.md`), gh(env, { method: 'PUT', body: JSON.stringify({ message: `Testimonio: ${c}`, content: b64(md) }) }));
  await r.body?.cancel();
  if (!r.ok) throw new Error('GitHub testimonio ' + r.status);
  return { ok: 1, c, s: await firma(env, c + Math.floor(Date.now() / 36e5)) };
}
async function archivo(env, req, p) {
  const c = p.get('c') || '', s = p.get('s') || '', n = +p.get('n'), f = p.get('f') || '', h = Math.floor(Date.now() / 36e5);
  if (s !== await firma(env, c + h) && s !== await firma(env, c + (h - 1))) throw new Mal('el envío venció');
  if (!(Number.isInteger(n) && n >= 1 && n <= 10)) throw new Mal('hasta 10 archivos');
  const e = (f.match(EXT) || [''])[0].toLowerCase();
  if (!e) throw new Mal('tipo de archivo no aceptado');
  const largo = +(req.headers.get('Content-Length') || 0);
  if (!largo || largo > Math.ceil(MAX / 3) * 4 + 8) throw new Mal('archivo demasiado grande');
  const nom = `${String(n).padStart(2, '0')}-${lazo(f.slice(0, -e.length)).slice(0, 60) || 'archivo'}${e}`;
  // el base64 pasa de largo hacia GitHub; una comilla o barra invertida cortaría el JSON, así que se rechaza
  const E = new TextEncoder(), a = E.encode(`{"message":"Archivo: ${c}/${nom}","content":"`), z = E.encode('"}');
  const { readable, writable } = new FixedLengthStream(a.length + largo + z.length), w = writable.getWriter();
  const pasa = (async () => {
    try {
      await w.write(a);
      for await (const x of req.body) { if (x.indexOf(34) >= 0 || x.indexOf(92) >= 0) throw new Mal('formato inválido'); await w.write(x); }
      await w.write(z); await w.close();
    } catch (err) { await w.abort(err).catch(() => {}); throw err; }
  })();
  const [r] = await Promise.all([fetch(ruta(env, `testimonios/${c}/archivos/${nom}`), gh(env, { method: 'PUT', body: readable })), pasa]);
  await r.body?.cancel();
  if (!r.ok) throw new Error('GitHub archivo ' + r.status);
  return { ok: 1, f: nom };
}
