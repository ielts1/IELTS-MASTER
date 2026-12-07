// IELTS Master - Gemini proxy (Cloudflare Worker).
// Keeps the Gemini API key secret on the server. Only logged-in users (Firebase ID token) can use it.
// Secrets/vars to set in Cloudflare: GEMINI_API_KEY (secret). Optional: ALLOW_ORIGIN (e.g. https://ielts1.github.io)
const PROJECT = 'ielts-master-858b2';
const JWK_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let jwkCache = null, jwkAt = 0;

function b64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
async function getKeys() {
  if (jwkCache && Date.now() - jwkAt < 3600e3) return jwkCache;
  const r = await fetch(JWK_URL); jwkCache = (await r.json()).keys; jwkAt = Date.now(); return jwkCache;
}
async function verify(token) {
  const [h, p, s] = token.split('.');
  const head = JSON.parse(new TextDecoder().decode(b64u(h)));
  const pay = JSON.parse(new TextDecoder().decode(b64u(p)));
  if (head.alg !== 'RS256') throw new Error('alg');
  const now = Date.now() / 1000;
  if (pay.aud !== PROJECT || pay.iss !== 'https://securetoken.google.com/' + PROJECT || pay.exp < now || !pay.sub) throw new Error('claims');
  const jwk = (await getKeys()).find(k => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(s), new TextEncoder().encode(h + '.' + p));
  if (!ok) throw new Error('sig');
  return pay;
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allow = env.ALLOW_ORIGIN ? (origin === env.ALLOW_ORIGIN || origin === 'https://localhost' || origin === 'capacitor://localhost' || origin === 'http://localhost' ? origin : env.ALLOW_ORIGIN) : '*';
    const cors = { 'Access-Control-Allow-Origin': allow, 'Access-Control-Allow-Headers': 'content-type,authorization', 'Access-Control-Allow-Methods': 'POST,GET,OPTIONS', 'Vary': 'Origin' };
    const out = (o, st) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    // only allow: models list and generateContent
    const okPath = /^\/v1beta\/models(\/[A-Za-z0-9.\-]+:generateContent)?$/.test(url.pathname);
    if (!okPath) return out({ error: { message: 'not allowed' } }, 404);
    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    let user;
    try { user = await verify(tok); } catch (e) { return out({ error: { message: 'লগ ইন করুন (unauthorized)' } }, 401); }
    if (!env.GEMINI_API_KEY) return out({ error: { message: 'Server key not set' } }, 500);
    const body = req.method === 'POST' ? await req.text() : undefined;
    if (body && body.length > 8e6) return out({ error: { message: 'too large' } }, 413);
    const r = await fetch('https://generativelanguage.googleapis.com' + url.pathname + url.search, {
      method: req.method, headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body });
    return new Response(await r.text(), { status: r.status, headers: { ...cors, 'content-type': 'application/json' } });
  }
};
