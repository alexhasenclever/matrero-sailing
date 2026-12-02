/**
 * Matrero admin – GitHub login helper (Cloudflare Worker).
 *
 * GitHub Pages can't keep a secret, so this tiny Worker does the OAuth
 * exchange for the admin panel (/admin). It never stores anything.
 *
 * Environment variables (set in Cloudflare → Worker → Settings → Variables):
 *   GITHUB_CLIENT_ID      from the GitHub OAuth App
 *   GITHUB_CLIENT_SECRET  from the GitHub OAuth App  (type: Secret)
 *   ALLOWED_ORIGIN        https://alexhasenclever.github.io
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = env.ALLOWED_ORIGIN || 'https://alexhasenclever.github.io';

    // Step 1: the admin panel opens /auth in a popup → send the user to GitHub
    if (url.pathname === '/auth') {
      const state = crypto.randomUUID();
      const gh = new URL('https://github.com/login/oauth/authorize');
      gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
      gh.searchParams.set('redirect_uri', url.origin + '/callback');
      gh.searchParams.set('scope', 'public_repo,read:user');
      gh.searchParams.set('state', state);
      return new Response(null, {
        status: 302,
        headers: {
          Location: gh.toString(),
          'Set-Cookie': `oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
        }
      });
    }

    // Step 2: GitHub sends the user back here with a one-time code
    if (url.pathname === '/callback') {
      const code = url.searchParams.get('code');
      const state = url.searchParams.get('state');
      const cookie = (request.headers.get('Cookie') || '').match(/oauth_state=([^;]+)/);
      if (!code || !state || !cookie || cookie[1] !== state) return page('error', { message: 'Invalid login state. Close this window and try again.' }, origin);

      const res = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: url.origin + '/callback' })
      });
      const data = await res.json();
      if (!data.access_token) return page('error', { message: data.error_description || 'GitHub login failed.' }, origin);
      return page('success', { token: data.access_token, provider: 'github' }, origin);
    }

    return new Response('Matrero admin login helper', { status: 200 });
  }
};

// Hands the result back to the admin panel window (only to our own site) and closes the popup
function page(status, content, origin) {
  const msg = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`);
  const html = `<!doctype html><meta charset="utf-8"><title>Login</title><p>${status === 'success' ? 'Logged in. You can close this window.' : 'Login failed. You can close this window.'}</p>
<script>
  (function () {
    var origin = ${JSON.stringify(origin)};
    function receive(e) {
      if (e.origin !== origin) return;
      window.opener.postMessage(${msg}, origin);
      window.removeEventListener('message', receive);
      setTimeout(function () { window.close(); }, 300);
    }
    window.addEventListener('message', receive);
    if (window.opener) window.opener.postMessage('authorizing:github', origin);
  })();
</script>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Set-Cookie': 'oauth_state=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax' } });
}
