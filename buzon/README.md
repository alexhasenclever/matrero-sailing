# Buzón del Matrero

Recibe los votos anónimos y los testimonios de
[matrero-historico](https://alexhasenclever.github.io/matrero-sailing/matrero-historico/)
y los guarda en el repositorio privado `matrero-testimonios`:

- `votos/votos.json`: un voto por navegador y por dato, sin nombre ni dirección de conexión.
- `testimonios/<fecha>_<nombre>_<código>/testimonio.md` y `archivos/`.

Mientras el buzón no responde, el sitio no muestra los botones.

Necesita un secreto, `GITHUB_TOKEN`: un token de GitHub con acceso sólo a `matrero-testimonios`
y permiso *Contents: read and write*.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/alexhasenclever/matrero-sailing/tree/main/buzon)
