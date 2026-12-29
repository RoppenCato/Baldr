// A door with a password before a whole game on Cloudflare Pages. tools/publish.mjs --to cloudflare --password lays it in as
// functions/_middleware.js, which Pages runs before every file it gives out. The password itself is in no file: Robin types it once with
//   npx wrangler@4 pages secret put PASSWORD --project-name <project>
// Whoever knows it is let in for a year on that device. Without a password set, nobody is. Free up to 100,000 requests a day (2026-12-29).
// Several words, not one: nothing here counts the guesses but a second's wait.
const COOKIE = 'door';
const FREE = /^\/(manifest\.webmanifest|favicon\.ico|pwa-[\w-]+\.png|\.well-known\/.*)$/; // a phone fetches these without the cookie when it installs the game

export async function onRequest({ request, env, next }) {
  if (!env.PASSWORD) return page('This game has no password yet, so nobody is let in.', 503);
  const url = new URL(request.url);
  if (FREE.test(url.pathname)) return next();
  const key = await sign(env.PASSWORD);
  if (cookie(request, COOKIE) === key) return next();
  if (request.method === 'POST') {
    const word = (await request.formData().catch(() => null))?.get('word');
    if (word === env.PASSWORD) {
      return new Response(null, { status: 303, headers: { Location: url.pathname + url.search, 'Set-Cookie': `${COOKIE}=${key}; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=Lax` } });
    }
    await new Promise((r) => setTimeout(r, 1000));
    return page('Not that one.', 401);
  }
  if ((request.headers.get('Accept') ?? '').includes('text/html')) return page('', 401);
  return new Response('', { status: 401, headers: { 'Cache-Control': 'no-store' } });
}

async function sign(word) {
  const bytes = (s) => new TextEncoder().encode(s);
  const key = await crypto.subtle.importKey('raw', bytes(word), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const out = await crypto.subtle.sign('HMAC', key, bytes('the door is open'));
  return [...new Uint8Array(out)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function cookie(request, name) {
  for (const part of (request.headers.get('Cookie') ?? '').split(';')) {
    const [k, v] = part.trim().split('=');
    if (k === name) return v;
  }
  return null;
}

function page(says, status) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Password</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1b1f2a;color:#e8e2d4;font:18px system-ui,sans-serif}form{display:grid;gap:14px;width:min(320px,80vw)}input,button{font:inherit;padding:14px;border-radius:8px;border:0}button{background:#e0a94f;color:#1b1f2a;font-weight:600}p{margin:0;min-height:1.4em}</style>
<form method="post"><p>${says}</p><input name="word" type="password" autocomplete="current-password" placeholder="Password" autofocus><button>Play</button></form></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
