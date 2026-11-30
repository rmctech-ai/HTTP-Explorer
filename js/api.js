/* HTTP & API lab engines (simulated, nothing leaves your browser):
   http → runs a .http file (or curl commands) against a simulated "Pet Shelter API" at https://api.shelter.example:
          DNS/TCP/TLS timeline, routing, methods, status codes, content negotiation, ETags and conditional requests,
          cookies, OAuth 2.0 client credentials + JWT, scopes, CORS preflight, pagination, idempotency keys,
          rate limiting, webhooks with HMAC signatures, and ?? assertions (httpyac style).
   spec → lints an OpenAPI 3 document (YAML or JSON), renders it like Swagger UI and contract-tests it against the same API. */
window.APILAB = (function () {
  const HOST = 'api.shelter.example', IP = '203.0.113.10', ORIGIN_OK = 'https://app.shelter.example';
  const ENV = { CLIENT_ID: 'shelter-app', CLIENT_SECRET: 's3cr3t-demo', SHELTER_PASSWORD: 'correct-horse-battery', API_KEY: 'demo-key-123' };
  const SPECIES = ['cat', 'dog', 'rabbit', 'bird'], EVENTS = ['pet.created', 'pet.updated', 'pet.adopted', 'pet.deleted'];
  const SCOPES = ['pets:read', 'pets:write', 'webhooks:write'];
  const REASON = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 406: 'Not Acceptable', 409: 'Conflict', 412: 'Precondition Failed', 415: 'Unsupported Media Type', 422: 'Unprocessable Content', 429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable' };
  /* ---------- SHA-256 / HMAC (for ETags, JWTs and webhook signatures) ---------- */
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const utf8 = s => Array.from(new TextEncoder().encode(s));
  function sha256(bytes) {
    const b = bytes.slice(), l = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(Math.floor(l / Math.pow(2, i * 8)) & 255);
    let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let i = 0; i < b.length; i += 64) {
      const w = []; for (let j = 0; j < 16; j++) w[j] = (b[i + j * 4] << 24) | (b[i + j * 4 + 1] << 16) | (b[i + j * 4 + 2] << 8) | b[i + j * 4 + 3];
      for (let j = 16; j < 64; j++) { const s0 = r(w[j - 15], 7) ^ r(w[j - 15], 18) ^ (w[j - 15] >>> 3), s1 = r(w[j - 2], 17) ^ r(w[j - 2], 19) ^ (w[j - 2] >>> 10); w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0; }
      let [a, bb, c, d, e, f, g, hh] = h;
      for (let j = 0; j < 64; j++) { const S1 = r(e, 6) ^ r(e, 11) ^ r(e, 25), ch = (e & f) ^ (~e & g), t1 = (hh + S1 + ch + K[j] + w[j]) | 0, S0 = r(a, 2) ^ r(a, 13) ^ r(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) | 0; hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0; }
      h = h.map((x, k) => (x + [a, bb, c, d, e, f, g, hh][k]) | 0);
    }
    const out = []; h.forEach(x => { for (let i = 3; i >= 0; i--) out.push((x >>> (i * 8)) & 255); }); return out;
  }
  const hex = bs => bs.map(x => x.toString(16).padStart(2, '0')).join('');
  function hmac(key, msg) { let k = utf8(key); if (k.length > 64) k = sha256(k); while (k.length < 64) k.push(0); const ip = k.map(x => x ^ 0x36), op = k.map(x => x ^ 0x5c); return sha256(op.concat(sha256(ip.concat(utf8(msg))))); }
  const b64u = bytes => btoa(String.fromCharCode.apply(null, bytes)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const b64uStr = s => b64u(utf8(s));
  const unb64u = s => { try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0))); } catch (e) { return null; } };
  const JWT_KEY = 'shelter-signing-key-2026';
  /* ---------- .http / curl parsing ---------- */
  function shellSplit(s) { const out = []; let cur = '', q = null, has = false; for (let i = 0; i < s.length; i++) { const c = s[i];
    if (q) { if (c === q) q = null; else if (c === '\\' && q === '"' && i + 1 < s.length) cur += s[++i]; else cur += c; }
    else if (c === '"' || c === "'") { q = c; has = true; } else if (/\s/.test(c)) { if (cur || has) out.push(cur); cur = ''; has = false; } else if (c === '\\' && i + 1 < s.length) cur += s[++i]; else cur += c; }
    if (q) throw new Error('unterminated quote in curl command'); if (cur || has) out.push(cur); return out; }
  function parseCurl(cmd) {
    const t = shellSplit(cmd.replace(/\\\n/g, ' ')); if (t[0] !== 'curl') throw new Error('expected a curl command');
    const req = { method: null, url: null, headers: [], body: null, version: 'HTTP/1.1', curl: true };
    for (let i = 1; i < t.length; i++) { const a = t[i];
      if (a === '-X' || a === '--request') req.method = t[++i];
      else if (a === '-H' || a === '--header') { const h = t[++i] || ''; const p = h.indexOf(':'); if (p > 0) req.headers.push([h.slice(0, p).trim(), h.slice(p + 1).trim()]); }
      else if (/^(-d|--data|--data-raw|--data-binary|--data-urlencode)$/.test(a)) { const d = t[++i]; req.body = req.body ? req.body + '&' + d : d; if (!req.headers.some(h => /^content-type$/i.test(h[0]))) req.formDefault = true; }
      else if (a === '--json') { req.body = t[++i]; req.headers.push(['Content-Type', 'application/json'], ['Accept', 'application/json']); }
      else if (a === '-u' || a === '--user') req.headers.push(['Authorization', 'Basic ' + btoa(t[++i])]);
      else if (a === '-I' || a === '--head') req.method = 'HEAD';
      else if (a === '--http2') req.version = 'HTTP/2'; else if (a === '--http3') req.version = 'HTTP/3';
      else if (a === '--url') req.url = t[++i];
      else if (a === '-A' || a === '--user-agent') req.headers.push(['User-Agent', t[++i]]);
      else if (/^-/.test(a)) { /* -s -i -v -L --compressed …: no effect here */ if (a === '--compressed') req.headers.push(['Accept-Encoding', 'br, gzip']); }
      else if (!req.url) req.url = a; }
    if (req.formDefault) req.headers.push(['Content-Type', 'application/x-www-form-urlencoded']);
    if (!req.method) req.method = req.body != null ? 'POST' : 'GET';
    if (!req.url) throw new Error('curl: no URL specified');
    if (!req.headers.some(h => /^user-agent$/i.test(h[0]))) req.headers.push(['User-Agent', 'curl/8.11.1']);
    req.headers.unshift(['Accept', '*/*']); if (req.headers.filter(h => /^accept$/i.test(h[0])).length > 1) req.headers.shift();
    return req;
  }
  function parseFile(text) {
    const vars = {}, blocks = []; let cur = [];
    text.replace(/\r/g, '').split('\n').forEach(line => { if (/^###/.test(line)) { blocks.push(cur); cur = []; } else cur.push(line); }); blocks.push(cur);
    const reqs = [];
    blocks.forEach(lines => {
      const asserts = [], keep = []; let name = null;
      lines.forEach(l => { if (/^\s*\?\?\s/.test(l)) asserts.push(l.trim().slice(2).trim()); else keep.push(l); });
      let i = 0; const out = { asserts, vars: [] };
      // leading comments / variables
      for (; i < keep.length; i++) { const l = keep[i];
        if (/^\s*$/.test(l)) continue;
        const nm = l.match(/^\s*(#|\/\/)\s*@name\s+(\w+)/); if (nm) { name = nm[2]; continue; }
        if (/^\s*(#|\/\/)/.test(l)) continue;
        const v = l.match(/^@([\w.-]+)\s*=\s*(.*)$/); if (v) { out.vars.push([v[1], v[2].trim()]); continue; }
        break; }
      if (i >= keep.length) { if (out.vars.length) reqs.push({ onlyVars: true, vars: out.vars }); return; }
      const first = keep[i].trim(); out.line = first; out.name = name;
      if (/^curl\b/.test(first)) { let cmd = ''; for (; i < keep.length; i++) { cmd += keep[i] + '\n'; if (!/\\\s*$/.test(keep[i])) { i++; break; } } out.raw = cmd.trim(); out.curl = true; out.src = cmd; reqs.push(out); return; }
      const m = first.match(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|TRACE|CONNECT|[A-Z]+)\s+(\S+)(?:\s+(HTTP\/[\d.]+))?$/) || (/^https?:\/\//.test(first) ? ['', 'GET', first, null] : null);
      if (!m) { out.parseError = `cannot read the request line "${first}": expected METHOD URL [HTTP/1.1]`; reqs.push(out); return; }
      out.method = m[1]; out.url = m[2]; out.version = m[3] || 'HTTP/1.1'; i++;
      out.headers = [];
      for (; i < keep.length; i++) { const l = keep[i]; if (/^\s*$/.test(l)) { i++; break; } if (/^\s*(#|\/\/)/.test(l)) continue; const p = l.indexOf(':'); if (p <= 0) { out.parseError = `bad header line "${l.trim()}": expected Name: value`; break; } out.headers.push([l.slice(0, p).trim(), l.slice(p + 1).trim()]); }
      const body = keep.slice(i).filter(l => !/^\s*(#|\/\/)/.test(l) || /^\s*\{|^\s*"/.test(l)).join('\n').replace(/\s+$/, '');
      out.body = body.length ? body : null; reqs.push(out);
    });
    return reqs;
  }
  /* ---------- server ---------- */
  function seed() {
    return {
      pets: [{ id: 1, name: 'Milo', species: 'cat', age: 3, adopted: false }, { id: 2, name: 'Bella', species: 'dog', age: 5, adopted: false }, { id: 3, name: 'Luna', species: 'cat', age: 1, adopted: false }, { id: 4, name: 'Max', species: 'dog', age: 8, adopted: true }, { id: 5, name: 'Coco', species: 'rabbit', age: 2, adopted: false }],
      nextId: 6, modified: {}, tokens: {}, sessions: {}, loginFails: 0, idem: {}, webhooks: [], events: [], deliveries: [], users: { 1: { id: 1, username: 'raul', displayName: 'Raul', role: 'member' } },
      adoptions: { 1: { id: 1, petId: 4, owner: 1, status: 'completed' }, 2: { id: 2, petId: 2, owner: 2, status: 'pending' } }, n: 0
    };
  }
  const json = v => JSON.stringify(v, null, 2);
  const etagOf = o => '"' + hex(sha256(utf8(JSON.stringify(o)))).slice(0, 16) + '"';
  const problem = (status, title, detail, extra) => ({ status, ctype: 'application/problem+json', body: Object.assign({ type: 'https://api.shelter.example/problems/' + title.toLowerCase().replace(/[^a-z]+/g, '-'), title, status, detail }, extra || {}) });
  function validatePet(b, full, partial) {
    const errs = [];
    if (!b || typeof b !== 'object' || Array.isArray(b)) return [{ field: '(body)', message: 'must be a JSON object' }];
    for (const k of Object.keys(b)) if (!['name', 'species', 'age', 'adopted'].includes(k)) errs.push({ field: k, message: k === 'id' ? 'id is assigned by the server and is read-only' : 'unknown field' });
    const need = full ? ['name', 'species', 'age', 'adopted'] : partial ? [] : ['name', 'species'];
    for (const k of need) if (b[k] === undefined) errs.push({ field: k, message: 'is required' });
    if (b.name !== undefined && (typeof b.name !== 'string' || !b.name.trim() || b.name.length > 40)) errs.push({ field: 'name', message: 'must be a string of 1-40 characters' });
    if (b.species !== undefined && !SPECIES.includes(b.species)) errs.push({ field: 'species', message: 'must be one of ' + SPECIES.join(', ') });
    if (b.age !== undefined && !(Number.isInteger(b.age) && b.age >= 0 && b.age <= 30)) errs.push({ field: 'age', message: 'must be an integer from 0 to 30' });
    if (b.adopted !== undefined && typeof b.adopted !== 'boolean') errs.push({ field: 'adopted', message: 'must be true or false' });
    return errs;
  }
  function server(S, q) {
    // q: {method, scheme, host, path, query (URLSearchParams), headers (lowercase map), body (string|null)}
    const H = q.headers, method = q.method, path = q.path.replace(/\/+$/, '') || '/';
    const res = (status, body, hdrs, why, ctype) => ({ status, body, headers: hdrs || {}, why, ctype });
    const P = (p, why) => Object.assign(res(p.status, p.body, {}, why, p.ctype), {});
    // CORS
    const origin = H['origin'];
    if (method === 'OPTIONS' && origin && H['access-control-request-method']) {
      if (origin === ORIGIN_OK) return res(204, null, { 'Access-Control-Allow-Origin': ORIGIN_OK, 'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, Idempotency-Key, If-Match, If-None-Match', 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Max-Age': '600', 'Vary': 'Origin' }, `CORS preflight: ${origin} is on the allow-list, so the browser may now send the real ${H['access-control-request-method']} request`);
      return res(204, null, { 'Vary': 'Origin' }, `CORS preflight from ${origin}: not on the allow-list, so no Access-Control-Allow-Origin header is returned and the browser blocks the real request (servers and curl are not affected: CORS is enforced by browsers)`);
    }
    // auth helpers
    const authz = H['authorization'] || '';
    const who = () => {
      if (q.query.has('api_key') || q.query.has('access_token') || q.query.has('token')) return { err: P(problem(401, 'Credentials In URL', 'Send credentials in a header (X-API-Key or Authorization), never in the URL: URLs end up in logs, browser history and Referer headers.'), 'credentials in the query string are refused') };
      if (/^Bearer\s+/i.test(authz)) { const tok = authz.replace(/^Bearer\s+/i, '').trim();
        if (tok === 'demo-token') return { sub: 'sandbox', scopes: SCOPES.slice(), demo: true };
        const parts = tok.split('.'); if (parts.length !== 3) return { err: res(401, null, { 'WWW-Authenticate': 'Bearer error="invalid_token", error_description="malformed token"' }, 'the bearer token is not a JWT (three dot-separated parts)') };
        const sig = b64u(hmac(JWT_KEY, parts[0] + '.' + parts[1])); if (sig !== parts[2]) return { err: res(401, null, { 'WWW-Authenticate': 'Bearer error="invalid_token", error_description="signature verification failed"' }, 'the JWT signature does not match: the token was altered or not issued by this server') };
        const pl = JSON.parse(unb64u(parts[1]) || '{}'); if (!S.tokens[pl.jti]) return { err: res(401, null, { 'WWW-Authenticate': 'Bearer error="invalid_token"' }, 'unknown or revoked token') };
        return { sub: pl.sub, scopes: String(pl.scope || '').split(' ').filter(Boolean), jwt: true, jti: pl.jti }; }
      if (H['x-api-key']) { if (H['x-api-key'] === ENV.API_KEY) return { sub: 'key:demo', scopes: ['pets:read'], apiKey: true }; return { err: res(401, null, { 'WWW-Authenticate': 'ApiKey' }, 'unknown API key') }; }
      if (/^Basic\s/i.test(authz)) return { err: res(401, null, { 'WWW-Authenticate': 'Bearer realm="shelter"' }, 'this API does not accept Basic auth for /v1/pets: use a Bearer token') };
      return { none: true };
    };
    const need = scope => { const w = who(); if (w.err) return w; if (w.none) return { err: res(401, null, { 'WWW-Authenticate': 'Bearer realm="shelter", scope="' + scope + '"' }, `writes need authentication: send "Authorization: Bearer <token>" with scope ${scope}`) };
      if (!w.scopes.includes(scope)) return { err: P(problem(403, 'Insufficient Scope', `This credential has scope "${w.scopes.join(' ')}" but the operation needs "${scope}".`), `authenticated (401 would mean "who are you?"), but not allowed: 403 "you can't do this"`) }; return w; };
    const sess = () => { const m = (H['cookie'] || '').match(/(?:^|;\s*)sid=([^;]+)/); return m && S.sessions[m[1]] ? { sid: m[1], user: S.users[S.sessions[m[1]]] } : null; };
    const accept = H['accept'];
    const acceptsJson = !accept || /application\/(json|problem\+json|\*)|\*\/\*|application\/\*/.test(accept);
    const readJson = (types) => { const ct = (H['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (q.body == null || q.body === '') return { err: P(problem(400, 'Missing Body', 'This operation needs a JSON request body.'), 'no request body was sent') };
      if (!(types || ['application/json']).includes(ct)) return { err: Object.assign(P(problem(415, 'Unsupported Media Type', `Content-Type "${ct || '(none)'}" is not supported; send ${(types || ['application/json']).join(' or ')}.`), `the body was labelled ${ct || 'with no Content-Type'}, so the server refuses to guess how to read it`), { headers: { 'Accept-Patch': 'application/json, application/merge-patch+json' } }) };
      try { return { v: JSON.parse(q.body) }; } catch (e) { return { err: P(problem(400, 'Malformed JSON', 'The body is not valid JSON: ' + e.message.replace(/^JSON\.parse: /, '')), 'the JSON could not be parsed (check quotes, commas and braces)') }; } };
    const emit = (type, pet) => { S.events.push({ type, id: pet.id }); for (const w of S.webhooks) if (w.events.includes(type)) { const t = 1796047200 + S.n; const payload = JSON.stringify({ id: 'evt_' + (S.events.length), type, created: t, data: pet }); const sig = hex(hmac(w.secret, t + '.' + payload)); S.deliveries.push({ to: w.url, type, payload, header: `t=${t},v1=${sig}`, status: 200 }); } };
    const notAllowed = allow => Object.assign(P(problem(405, 'Method Not Allowed', `${method} is not supported on ${path}.`), `${method} is not defined for this resource; the Allow header lists what is`), { headers: { Allow: allow } });

    if (path === '/' ) return res(200, { name: 'Pet Shelter API', docs: 'https://api.shelter.example/docs', versions: ['/v1', '/v2'] }, {}, 'API root');
    if (path === '/v1/health') return method === 'GET' || method === 'HEAD' ? res(200, { status: 'ok', version: '1.4.0' }, { 'Cache-Control': 'no-store' }, 'health check: the service is up') : notAllowed('GET, HEAD');
    // ---- auth
    if (path === '/v1/auth/token') {
      if (method !== 'POST') return notAllowed('POST');
      const ct = (H['content-type'] || '').split(';')[0].trim();
      if (ct !== 'application/x-www-form-urlencoded') return res(400, { error: 'invalid_request', error_description: 'OAuth 2.0 token requests must be application/x-www-form-urlencoded' }, { 'Cache-Control': 'no-store' }, 'the token endpoint follows RFC 6749: form-encoded, not JSON');
      const f = new URLSearchParams(q.body || ''); let id = f.get('client_id'), secret = f.get('client_secret');
      if (/^Basic\s/i.test(authz)) { try { const d = atob(authz.replace(/^Basic\s+/i, '')); id = d.split(':')[0]; secret = d.split(':').slice(1).join(':'); } catch (e) { } }
      if (f.get('grant_type') !== 'client_credentials') return res(400, { error: 'unsupported_grant_type', error_description: 'use grant_type=client_credentials' }, { 'Cache-Control': 'no-store' }, 'machine-to-machine apps use the client credentials grant');
      if (id !== ENV.CLIENT_ID || secret !== ENV.CLIENT_SECRET) return res(401, { error: 'invalid_client' }, { 'Cache-Control': 'no-store', 'WWW-Authenticate': 'Basic realm="token"' }, 'wrong client_id or client_secret');
      const want = (f.get('scope') || 'pets:read').split(/\s+/).filter(Boolean); const bad = want.filter(s => !SCOPES.includes(s));
      if (bad.length) return res(400, { error: 'invalid_scope', error_description: 'unknown scope ' + bad.join(' ') }, { 'Cache-Control': 'no-store' }, 'scopes must be from: ' + SCOPES.join(', '));
      const iat = 1796047200 + S.n, jti = 'tok_' + (Object.keys(S.tokens).length + 1);
      const h = b64uStr(JSON.stringify({ alg: 'HS256', typ: 'JWT' })), p = b64uStr(JSON.stringify({ iss: 'https://auth.shelter.example', sub: id, aud: 'https://api.shelter.example', scope: want.join(' '), iat, exp: iat + 3600, jti }));
      const tok = h + '.' + p + '.' + b64u(hmac(JWT_KEY, h + '.' + p)); S.tokens[jti] = want;
      return res(200, { access_token: tok, token_type: 'Bearer', expires_in: 3600, scope: want.join(' ') }, { 'Cache-Control': 'no-store', 'Pragma': 'no-cache' }, `issued a JWT for ${id} with scope "${want.join(' ')}" (valid 1 hour); saved as {{access_token}}`);
    }
    if (path === '/v1/login') {
      if (method !== 'POST') return notAllowed('POST');
      if (S.loginFails >= 5) return Object.assign(P(problem(429, 'Too Many Requests', 'Too many failed logins. Try again later.'), 'brute-force protection: 5 failed logins, so this client is locked out for 60 s'), { headers: { 'Retry-After': '60' } });
      const ct = (H['content-type'] || '').split(';')[0].trim(); let u, pw;
      if (ct === 'application/json') { try { const b = JSON.parse(q.body || ''); u = b.username; pw = b.password; } catch (e) { return P(problem(400, 'Malformed JSON', e.message), 'invalid JSON'); } }
      else if (ct === 'application/x-www-form-urlencoded') { const f = new URLSearchParams(q.body || ''); u = f.get('username'); pw = f.get('password'); }
      else return P(problem(415, 'Unsupported Media Type', 'Send JSON or a form.'), 'login needs a JSON or form body');
      if (u !== 'raul' || pw !== ENV.SHELTER_PASSWORD) { S.loginFails++; return P(problem(401, 'Invalid Credentials', 'Wrong username or password.'), `login failed (${S.loginFails}/5 before lockout)`); }
      const sid = hex(sha256(utf8('sid' + S.n))).slice(0, 24); S.sessions[sid] = 1;
      return res(200, { id: 1, username: 'raul' }, { 'Set-Cookie': `sid=${sid}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600` }, 'logged in: the server created a session and sent its id in Set-Cookie (saved as {{sid}})');
    }
    if (path === '/v1/logout') { if (method !== 'POST') return notAllowed('POST'); const s = sess(); if (s) delete S.sessions[s.sid]; return res(204, null, { 'Set-Cookie': 'sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' }, s ? 'session destroyed on the server and the cookie cleared' : 'no session to end'); }
    if (path === '/v1/me') {
      const s = sess(); if (!s) return res(401, null, { 'WWW-Authenticate': 'Cookie realm="shelter"' }, H['cookie'] ? 'the sid cookie is unknown or the session has ended' : 'no session cookie: send Cookie: sid={{sid}}');
      if (method === 'GET') return res(200, s.user, { 'Cache-Control': 'private, no-store' }, 'the session cookie identifies you as raul');
      if (method === 'PATCH') { const j = readJson(['application/json', 'application/merge-patch+json']); if (j.err) return j.err; const bad = Object.keys(j.v || {}).filter(k => k !== 'displayName');
        if (bad.length) return P(problem(400, 'Read Only Field', `${bad.join(', ')} cannot be changed through this endpoint.`, { fields: bad }), `mass-assignment defence: the server only accepts displayName, so "${bad[0]}" is rejected instead of silently applied`);
        Object.assign(s.user, j.v); return res(200, s.user, {}, 'profile updated'); }
      return notAllowed('GET, PATCH');
    }
    let m = path.match(/^\/v1\/adoptions\/(\w+)$/);
    if (m) { if (method !== 'GET') return notAllowed('GET'); const s = sess(); if (!s) return res(401, null, {}, 'adoptions need a logged-in session');
      const a = S.adoptions[m[1]]; if (!a || a.owner !== s.user.id) return P(problem(404, 'Not Found', `Adoption ${m[1]} not found.`), a ? 'BOLA defence: adoption ' + m[1] + ' exists but belongs to another user, so the API answers 404 (not even revealing that it exists)' : 'no such adoption');
      return res(200, a, { 'Cache-Control': 'private' }, 'your own adoption record'); }
    // ---- webhooks
    if (path === '/v1/webhooks') {
      if (method === 'GET') { const w = need('webhooks:write'); if (w.err) return w.err; return res(200, { data: S.webhooks.map(x => ({ id: x.id, url: x.url, events: x.events })) }, {}, S.webhooks.length + ' webhook(s) registered'); }
      if (method !== 'POST') return notAllowed('GET, POST');
      const w = need('webhooks:write'); if (w.err) return w.err; const j = readJson(); if (j.err) return j.err; const b = j.v || {}; const errs = [];
      let u = null; try { u = new URL(b.url); } catch (e) { }
      if (!u) errs.push({ field: 'url', message: 'must be an absolute URL' });
      else { if (u.protocol !== 'https:') errs.push({ field: 'url', message: 'must use https (payloads contain customer data)' });
        if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname) || u.hostname === '[::1]') errs.push({ field: 'url', message: 'private, loopback and link-local addresses are not allowed (SSRF protection)' }); }
      if (!Array.isArray(b.events) || !b.events.length) errs.push({ field: 'events', message: 'must be a non-empty array' }); else b.events.filter(e => !EVENTS.includes(e)).forEach(e => errs.push({ field: 'events', message: `unknown event "${e}" (use ${EVENTS.join(', ')})` }));
      if (errs.length) return P(problem(422, 'Validation Failed', 'The webhook subscription is invalid.', { errors: errs }), errs.map(e => e.field + ' ' + e.message).join('; '));
      const id = 'wh_' + (S.webhooks.length + 1), secret = 'whsec_' + hex(sha256(utf8(id + b.url))).slice(0, 24); S.webhooks.push({ id, url: b.url, events: b.events, secret });
      return res(201, { id, url: b.url, events: b.events, secret }, { Location: '/v1/webhooks/' + id }, `subscribed ${b.url} to ${b.events.join(', ')}; deliveries will be signed with the returned secret`);
    }
    // ---- pets
    if (path === '/v1/pets' || path === '/v2/pets') {
      const v2 = path === '/v2/pets';
      if (method === 'OPTIONS') return res(204, null, { Allow: v2 ? 'GET, HEAD, OPTIONS' : 'GET, POST, HEAD, OPTIONS' }, 'OPTIONS lists the methods this resource supports');
      if (method === 'GET' || method === 'HEAD') {
        const w = who(); if (w.err) return w.err;
        if (!acceptsJson) return P(problem(406, 'Not Acceptable', `This API only produces application/json (you asked for ${accept}).`), 'content negotiation failed: the server cannot produce the format in Accept');
        let list = S.pets.slice(); const sp = q.query.get('species'); if (sp) list = list.filter(p => p.species === sp);
        const ad = q.query.get('adopted'); if (ad != null) list = list.filter(p => String(p.adopted) === ad);
        const sort = q.query.get('sort'); if (sort) { const k = sort.replace(/^-/, ''); if (!['name', 'age', 'id'].includes(k)) return P(problem(400, 'Invalid Parameter', 'sort must be one of name, -name, age, -age, id.'), 'unsupported sort field'); const d = sort[0] === '-' ? -1 : 1; list.sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * d); }
        const lim = q.query.has('limit') ? +q.query.get('limit') : 20; if (!(Number.isInteger(lim) && lim >= 1 && lim <= 50)) return P(problem(400, 'Invalid Parameter', 'limit must be an integer from 1 to 50.'), 'limit out of range');
        let off = 0; const cur = q.query.get('cursor'); if (cur) { const d = unb64u(cur); try { off = JSON.parse(d).o; } catch (e) { return P(problem(400, 'Invalid Cursor', 'The cursor is not valid. Use next_cursor from the previous page.'), 'cursors are opaque: copy them, don\'t build them'); } }
        const page = list.slice(off, off + lim), more = off + lim < list.length, next = more ? b64uStr(JSON.stringify({ o: off + lim })) : null;
        const qs = new URLSearchParams(q.query); qs.set('cursor', next || ''); qs.set('limit', lim);
        const hd = { 'Cache-Control': 'public, max-age=30', 'X-Total-Count': String(list.length) }; if (next) hd.Link = `<https://${HOST}${path}?${qs.toString().replace(/%2C/g, ',')}>; rel="next"`;
        const body = v2 ? { items: page.map(p => ({ id: p.id, name: p.name, type: p.species, age: p.age, status: p.adopted ? 'adopted' : 'available' })), page: { next } } : { data: page, next_cursor: next };
        hd.ETag = 'W/' + etagOf(body);
        return res(200, body, hd, `${page.length} of ${list.length} pet(s)${off ? ' starting at #' + (off + 1) : ''}${next ? '; more pages: follow next_cursor (saved as {{next}})' : '; this is the last page'}`);
      }
      if (method === 'POST' && !v2) {
        const w = need('pets:write'); if (w.err) return w.err; if (!acceptsJson) return P(problem(406, 'Not Acceptable', 'This API only produces application/json.'), 'Accept does not allow JSON');
        const key = H['idempotency-key'];
        if (key && S.idem[key]) { if (S.idem[key].body !== q.body) return P(problem(422, 'Idempotency Key Reused', 'This Idempotency-Key was already used with a different request body.'), 'same key, different body: the server refuses rather than guessing'); const o = S.idem[key].res; return Object.assign({}, o, { headers: Object.assign({}, o.headers, { 'Idempotent-Replayed': 'true' }), why: 'retry detected: the stored response for this Idempotency-Key is replayed and no duplicate pet is created' }); }
        const j = readJson(); if (j.err) return j.err; const errs = validatePet(j.v, false);
        if (errs.length) return P(problem(422, 'Validation Failed', 'The pet has invalid fields.', { errors: errs }), 'well-formed JSON, but the values break the rules: ' + errs.map(e => e.field + ' ' + e.message).join('; '));
        if (S.pets.some(p => p.name.toLowerCase() === j.v.name.toLowerCase() && p.species === j.v.species)) return P(problem(409, 'Conflict', `A ${j.v.species} named ${j.v.name} already exists.`), 'conflict with the current state of the resource');
        const pet = { id: S.nextId++, name: j.v.name, species: j.v.species, age: j.v.age == null ? 0 : j.v.age, adopted: !!j.v.adopted }; S.pets.push(pet); emit('pet.created', pet);
        const r = res(201, pet, { Location: '/v1/pets/' + pet.id, ETag: etagOf(pet) }, `created pet ${pet.id}; Location says where it lives (saved as {{id}})`);
        if (key) S.idem[key] = { body: q.body, res: r }; return r;
      }
      return notAllowed(v2 ? 'GET, HEAD, OPTIONS' : 'GET, POST, HEAD, OPTIONS');
    }
    m = path.match(/^\/v1\/pets\/([^/]+)$/);
    if (m) {
      const allow = 'GET, PUT, PATCH, DELETE, HEAD, OPTIONS';
      if (method === 'OPTIONS') return res(204, null, { Allow: allow }, 'methods supported on a single pet');
      if (!/^\d+$/.test(m[1])) return P(problem(400, 'Invalid Parameter', `Pet id must be an integer (got "${m[1]}").`), 'the path parameter has the wrong type');
      const id = +m[1], pet = S.pets.find(p => p.id === id);
      if (!['GET', 'HEAD', 'PUT', 'PATCH', 'DELETE'].includes(method)) return notAllowed(allow);
      if (method === 'GET' || method === 'HEAD') { const w = who(); if (w.err) return w.err;
        if (!acceptsJson) return P(problem(406, 'Not Acceptable', `This API only produces application/json (you asked for ${accept}).`), 'content negotiation failed');
        if (!pet) return P(problem(404, 'Not Found', `Pet ${id} does not exist.`), `there is no pet ${id}${S.events.some(e => e.type === 'pet.deleted' && e.id === id) ? ' (it was deleted earlier)' : ''}`);
        const et = etagOf(pet); const hd = { ETag: et, 'Cache-Control': 'private, max-age=60', 'Last-Modified': S.modified[id] || 'Fri, 27 Nov 2026 09:00:00 GMT' };
        const inm = H['if-none-match']; if (inm && inm.split(',').map(s => s.trim().replace(/^W\//, '')).includes(et)) return res(304, null, hd, 'If-None-Match matched the current ETag: "your copy is still good", no body sent');
        return res(200, pet, hd, inm ? 'the ETag changed, so the full new representation is sent' : 'pet ' + id + ' (ETag saved as {{etag}})'); }
      const w = need('pets:write'); if (w.err) return w.err;
      if (!pet) return P(problem(404, 'Not Found', `Pet ${id} does not exist.`), `there is no pet ${id} to ${method === 'DELETE' ? 'delete' : 'update'}`);
      const im = H['if-match']; if (im && im !== '*' && !im.split(',').map(s => s.trim()).includes(etagOf(pet))) return Object.assign(P(problem(412, 'Precondition Failed', 'The pet changed since you read it (ETag mismatch). GET it again and retry.'), 'optimistic locking: If-Match does not equal the current ETag, so the update is refused to avoid a lost update'), { headers: { ETag: etagOf(pet) } });
      if (method === 'DELETE') { S.pets = S.pets.filter(p => p.id !== id); emit('pet.deleted', pet); return res(204, null, {}, `pet ${id} deleted (204: success, nothing to return)`); }
      const j = readJson(method === 'PATCH' ? ['application/json', 'application/merge-patch+json'] : ['application/json']); if (j.err) return j.err;
      const errs = validatePet(j.v, method === 'PUT', method === 'PATCH');
      if (errs.length) return P(problem(422, 'Validation Failed', method === 'PUT' ? 'PUT replaces the whole pet: send name, species, age and adopted.' : 'Invalid fields.', { errors: errs }), errs.map(e => e.field + ' ' + e.message).join('; '));
      const was = pet.adopted; Object.assign(pet, j.v); S.modified[id] = 'Mon, 30 Nov 2026 14:00:' + String(10 + S.n).padStart(2, '0') + ' GMT';
      emit(!was && pet.adopted ? 'pet.adopted' : 'pet.updated', pet);
      return res(200, pet, { ETag: etagOf(pet) }, `${method === 'PUT' ? 'replaced' : 'partially updated'} pet ${id}; new ETag saved as {{etag}}`);
    }
    if (/^\/pets/.test(path)) return P(problem(404, 'Not Found', `No route ${path}. Did you mean /v1${path}?`), 'the API is versioned: paths start with /v1');
    return P(problem(404, 'Not Found', `No route ${method} ${path}.`), 'no such endpoint');
  }
  /* ---------- running a .http file ---------- */
  const SECRET_VALUES = [ENV.CLIENT_SECRET, ENV.SHELTER_PASSWORD, ENV.API_KEY];
  function getPath(o, p) { let cur = o; for (const part of p.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean)) { if (cur == null) return undefined; if (part === 'length' && (Array.isArray(cur) || typeof cur === 'string')) cur = cur.length; else cur = cur[part]; } return cur; }
  function runAssert(a, r) {
    const m = a.match(/^(status|duration|body(?:\.[\w.\[\]-]+)?|header\s+[\w-]+)\s*(==|!=|<=|>=|<|>|includes|exists|missing|isNumber|isArray)?\s*(.*)$/);
    if (!m) return { text: a, ok: false, actual: 'cannot read this assertion (use: ?? status == 200, ?? header etag exists, ?? body.name == Milo)' };
    const [, tgt, op0, raw] = m; const op = op0 || 'exists';
    let actual;
    if (tgt === 'status') actual = r.status; else if (tgt === 'duration') actual = r.ms;
    else if (tgt.startsWith('header')) { const hn = tgt.split(/\s+/)[1].toLowerCase(); const h = (r.resHeaders || []).find(x => x[0].toLowerCase() === hn); actual = h ? h[1] : undefined; }
    else actual = tgt === 'body' ? (r.json !== undefined ? r.json : r.resBody) : getPath(r.json, tgt.slice(5));
    let exp = raw.trim(); try { exp = JSON.parse(exp); } catch (e) { exp = exp.replace(/^["']|["']$/g, ''); }
    let ok;
    switch (op) {
      case '==': ok = actual === exp || String(actual) === String(exp); break; case '!=': ok = !(actual === exp || String(actual) === String(exp)); break;
      case '<': ok = +actual < +exp; break; case '>': ok = +actual > +exp; break; case '<=': ok = +actual <= +exp; break; case '>=': ok = +actual >= +exp; break;
      case 'includes': ok = actual != null && (Array.isArray(actual) ? actual.map(String).includes(String(exp)) : String(actual).includes(String(exp))); break;
      case 'exists': ok = actual !== undefined && actual !== null; break; case 'missing': ok = actual === undefined || actual === null; break; case 'isNumber': ok = typeof actual === 'number'; break; case 'isArray': ok = Array.isArray(actual); break;
    }
    return { text: a, ok, actual: actual === undefined ? '(missing)' : typeof actual === 'object' ? JSON.stringify(actual) : String(actual) };
  }
  function http(text, opts) {
    opts = opts || {};
    const R = { mode: 'http', results: [], findings: [], timeline: [], vars: {}, deliveries: [], events: [] };
    const F = (sev, msg, fix) => { if (!R.findings.some(f => f.msg === msg)) R.findings.push({ sev, msg, fix }); };
    const S = seed(); const vars = {}; let clock = 0; const conns = {};
    let reqs; try { reqs = parseFile(text); } catch (e) { R.error = e.message; return R; }
    if (!reqs.some(r => !r.onlyVars)) { R.error = 'no requests found: write e.g. "GET https://api.shelter.example/v1/health"'; return R; }
    const sub = s => s == null ? s : s.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (all, k) => {
      if (/^\$env\s+/.test(k)) { const n = k.replace(/^\$env\s+/, ''); if (!(n in ENV)) throw new Error(`environment variable ${n} is not set (available: ${Object.keys(ENV).join(', ')})`); return ENV[n]; }
      if (k === '$guid' || k === '$uuid' || k === '$randomUUID') { const h = hex(sha256(utf8('u' + clock + Math.random()))); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; }
      if (k in vars) return vars[k]; throw new Error(`unknown variable {{${k}}}`); });
    let n = 0;
    for (const p of reqs) {
      for (const [k, v] of p.vars || []) { try { vars[k] = sub(v); } catch (e) { vars[k] = v; } }
      if (p.onlyVars) continue;
      n++; S.n = n; const r = { i: n, line: p.line, asserts: [] }; R.results.push(r);
      if (p.parseError) { r.error = p.parseError; continue; }
      let q;
      try {
        if (p.curl) { const c = parseCurl(sub(p.src)); q = { method: c.method.toUpperCase(), url: c.url, headers: c.headers, body: c.body, version: c.version, curl: true }; }
        else q = { method: p.method.toUpperCase(), url: sub(p.url), headers: p.headers.map(([a, b]) => [a, sub(b)]), body: sub(p.body), version: p.version };
      } catch (e) { r.error = e.message; continue; }
      // raw secrets typed into the file
      const rawText = (p.src || '') + (p.url || '') + JSON.stringify(p.headers || []) + (p.body || '');
      SECRET_VALUES.forEach(sv => { if (rawText.includes(sv)) F('MEDIUM', `request ${n}: a secret ("${sv.slice(0, 4)}…") is typed directly into the request file`, 'reference it as {{$env NAME}} (CLIENT_SECRET, SHELTER_PASSWORD, API_KEY) so it never lands in Git'); });
      let u; try { u = new URL(q.url); } catch (e) { r.error = `invalid URL "${q.url}"`; continue; }
      r.method = q.method; r.url = q.url; r.version = q.version; r.reqBody = q.body;
      const hasHost = q.headers.some(h => /^host$/i.test(h[0]));
      r.reqHeaders = (hasHost || q.version !== 'HTTP/1.1' ? [] : [['Host', u.host]]).concat(q.version === 'HTTP/1.1' ? [] : [[':authority', u.host]]).concat(q.headers);
      if (q.body != null && !q.headers.some(h => /^content-length$/i.test(h[0]))) r.reqHeaders.push(['Content-Length', String(utf8(q.body).length)]);
      // DNS / connection
      if (u.hostname !== HOST) { r.error = `getaddrinfo ENOTFOUND ${u.hostname}: this lab only knows https://${HOST}`; R.timeline.push({ t: clock, src: '192.168.1.10', dst: '8.8.8.8', proto: 'DNS', info: `Standard query A ${u.hostname}` }, { t: clock + 14, src: '8.8.8.8', dst: '192.168.1.10', proto: 'DNS', info: `No such name A ${u.hostname} (NXDOMAIN)` }); clock += 15; continue; }
      const H = {}; q.headers.forEach(([a, b]) => H[a.toLowerCase()] = b);
      if ([...u.searchParams.keys()].some(k => /^(api_key|apikey|access_token|token|password|secret)$/i.test(k))) F('HIGH', `request ${n}: credentials in the URL query string`, 'send them in a header (X-API-Key / Authorization); URLs are logged everywhere');
      if (u.protocol === 'http:') F(H['authorization'] || H['cookie'] || H['x-api-key'] ? 'HIGH' : 'MEDIUM', `request ${n}: plain http:// ${H['authorization'] || H['cookie'] || H['x-api-key'] ? 'with credentials (sent unencrypted before the redirect)' : '(unencrypted; the server has to redirect you)'}`, 'always use https://');
      if (q.body != null && (q.method === 'GET' || q.method === 'HEAD')) F('LOW', `request ${n}: ${q.method} with a body (servers and proxies may ignore or reject it)`, 'put filters in the query string');
      if (q.body != null && !H['content-type']) F('LOW', `request ${n}: body sent without a Content-Type`, 'add Content-Type: application/json');
      const ck = u.protocol + u.host + '|' + q.version; const rtt = 18; let t0 = clock; const start = clock;
      if (!conns[ck]) {
        conns[ck] = { streams: 0 }; if (!conns.dns) { conns.dns = 1; R.timeline.push({ t: t0, src: '192.168.1.10', dst: '8.8.8.8', proto: 'DNS', info: `Standard query A ${HOST}` }, { t: t0 + 12, src: '8.8.8.8', dst: '192.168.1.10', proto: 'DNS', info: `Standard query response A ${IP}` }); t0 += 12; }
        const port = u.protocol === 'https:' ? 443 : 80;
        if (q.version === 'HTTP/3') { R.timeline.push({ t: t0, src: '192.168.1.10', dst: IP, proto: 'QUIC', info: `Initial, CRYPTO(ClientHello, ALPN h3) → UDP ${port}` }, { t: t0 + rtt, src: IP, dst: '192.168.1.10', proto: 'QUIC', info: 'Initial+Handshake, CRYPTO(ServerHello, Certificate, Finished): transport + TLS 1.3 in 1 RTT' }); t0 += rtt; }
        else { R.timeline.push({ t: t0, src: '192.168.1.10', dst: IP, proto: 'TCP', info: `52344 → ${port} [SYN] Seq=0` }, { t: t0 + rtt, src: IP, dst: '192.168.1.10', proto: 'TCP', info: `${port} → 52344 [SYN, ACK] Seq=0 Ack=1` }, { t: t0 + rtt, src: '192.168.1.10', dst: IP, proto: 'TCP', info: `52344 → ${port} [ACK] Seq=1 Ack=1` }); t0 += rtt;
          if (port === 443) { R.timeline.push({ t: t0, src: '192.168.1.10', dst: IP, proto: 'TLS', info: `ClientHello (TLS 1.3, SNI=${HOST}, ALPN=${q.version === 'HTTP/2' ? 'h2' : 'http/1.1'})` }, { t: t0 + rtt, src: IP, dst: '192.168.1.10', proto: 'TLS', info: 'ServerHello, EncryptedExtensions, Certificate (CN=*.shelter.example), Finished' }); t0 += rtt; } }
      } else R.timeline.push({ t: t0, src: '192.168.1.10', dst: IP, proto: q.version === 'HTTP/1.1' ? 'TCP' : q.version === 'HTTP/2' ? 'H2' : 'QUIC', info: q.version === 'HTTP/1.1' ? 'reusing keep-alive connection #0 (no new handshake)' : `same connection, new stream ${conns[ck].streams * 4 + 1} (multiplexed)` });
      conns[ck].streams++;
      const proto = q.version === 'HTTP/1.1' ? 'HTTP' : q.version === 'HTTP/2' ? 'HTTP2' : 'HTTP3';
      R.timeline.push({ t: t0, src: '192.168.1.10', dst: IP, proto, info: `${q.method} ${u.pathname}${u.search} ${q.version}` });
      let out;
      if (u.protocol === 'http:') out = { status: 301, body: null, headers: { Location: 'https://' + u.host + u.pathname + u.search }, why: 'this API only speaks HTTPS: plain HTTP gets a permanent redirect (and anything you sent was readable on the network)' };
      else { try { out = server(S, { method: q.method, scheme: 'https', host: u.host, path: u.pathname, query: u.searchParams, headers: H, body: q.body }); } catch (e) { out = { status: 500, body: { title: 'Internal Server Error' }, headers: {}, why: 'simulator error: ' + e.message }; } }
      // response headers
      let bodyStr = out.body == null ? '' : json(out.body); const ctype = out.ctype || (out.body != null ? 'application/json; charset=utf-8' : null);
      const hs = [['Date', 'Mon, 30 Nov 2026 14:00:' + String(n).padStart(2, '0') + ' GMT']];
      if (ctype && out.status !== 304) hs.push(['Content-Type', ctype]);
      let enc = null; const ae = H['accept-encoding'] || ''; if (bodyStr.length > 200 && out.status !== 304) { if (/\bbr\b/.test(ae)) enc = 'br'; else if (/gzip/.test(ae)) enc = 'gzip'; }
      const len = utf8(bodyStr).length, wire = enc ? Math.round(len * (enc === 'br' ? 0.28 : 0.34)) : len;
      if (out.status !== 304 && out.status !== 204) hs.push(['Content-Length', String(wire)]); if (enc) hs.push(['Content-Encoding', enc], ['Vary', 'Accept-Encoding']);
      Object.entries(out.headers || {}).forEach(([k, v]) => hs.push([k, v]));
      if (origin_ok(H) && !(out.headers || {})['Access-Control-Allow-Origin'] && u.protocol === 'https:') hs.push(['Access-Control-Allow-Origin', ORIGIN_OK], ['Vary', 'Origin']);
      if (u.protocol === 'https:') hs.push(['Strict-Transport-Security', 'max-age=31536000; includeSubDomains'], ['RateLimit', `limit=100, remaining=${100 - n}, reset=60`], ['X-Request-Id', 'req_' + hex(sha256(utf8('r' + n))).slice(0, 10)]);
      const ms = 6 + Math.round(len / 400); clock = t0 + rtt + ms;
      r.status = out.status; r.statusText = REASON[out.status] || ''; r.resHeaders = hs; r.why = out.why; r.ms = clock - start; r.bytes = wire; r.enc = enc;
      r.resBody = q.method === 'HEAD' ? '' : bodyStr; r.json = q.method === 'HEAD' || out.body == null ? undefined : JSON.parse(bodyStr);
      R.timeline.push({ t: clock, src: IP, dst: '192.168.1.10', proto, info: `${q.version} ${out.status} ${r.statusText}${r.resBody ? ` (${ctype.split(';')[0]}${enc ? ', ' + enc : ''}, ${wire} bytes)` : ''}` });
      // auto variables
      const j = r.json || {};
      if (j.access_token) vars.access_token = j.access_token;
      if (out.status === 201 && j.id != null) vars.id = String(j.id);
      if (j.next_cursor !== undefined) vars.next = j.next_cursor || ''; if (j.page && j.page.next !== undefined) vars.next = j.page.next || '';
      const et = hs.find(h => h[0] === 'ETag'); if (et && !/^W\//.test(et[1])) vars.etag = et[1];
      const loc = hs.find(h => h[0] === 'Location'); if (loc) vars.location = loc[1];
      const sc = hs.find(h => h[0] === 'Set-Cookie'); if (sc) { const mm = sc[1].match(/^sid=([^;]+)/); if (mm) vars.sid = mm[1]; }
      if (j.secret && /^whsec_/.test(j.secret)) vars.webhook_secret = j.secret;
      r.asserts = p.asserts.map(a => runAssert(a, r));
    }
    R.vars = vars; R.state = { pets: S.pets, webhooks: S.webhooks.map(w => ({ id: w.id, url: w.url, events: w.events })) }; R.deliveries = S.deliveries; R.events = S.events;
    R.asserts = R.results.reduce((a, r) => a.concat(r.asserts || []), []);
    R.ok = true; return R;
  }
  const origin_ok = H => H['origin'] === ORIGIN_OK;
  /* ---------- OpenAPI ---------- */
  const PET_FIELDS = { id: 'integer', name: 'string', species: 'string', age: 'integer', adopted: 'boolean' };
  const SERVER_OPS = { // what the real API returns for each operation (used by the contract test)
    'get /pets': [200, 400], 'post /pets': [201, 401, 422], 'get /pets/{id}': [200, 404], 'put /pets/{id}': [200, 401, 404, 412, 422], 'patch /pets/{id}': [200, 401, 404, 412, 422], 'delete /pets/{id}': [204, 401, 404], 'get /health': [200]
  };
  function spec(text) {
    const R = { mode: 'spec', findings: [], ops: [], contract: [] }; const F = (sev, msg, fix) => { if (!R.findings.some(f => f.msg === msg)) R.findings.push({ sev, msg, fix }); };
    let d; const t = text.trim();
    try { d = t[0] === '{' ? JSON.parse(t) : YAML.parse(text); } catch (e) { R.error = e.message; return R; }
    if (!d || typeof d !== 'object') { R.error = 'the document is empty'; return R; }
    if (!/^3\.(0|1)\.\d+$/.test(String(d.openapi || ''))) { R.error = `openapi must be "3.0.x" or "3.1.x" (got ${JSON.stringify(d.openapi)})${d.swagger ? ': this looks like Swagger 2.0' : ''}`; return R; }
    if (!d.info || !d.info.title || d.info.version == null) { R.error = 'info.title and info.version are required'; return R; }
    if (!d.paths || typeof d.paths !== 'object') { R.error = 'paths is required'; return R; }
    R.title = d.info.title; R.version = String(d.info.version); R.description = d.info.description || '';
    const servers = d.servers || []; R.server = servers[0] && servers[0].url;
    if (!servers.length) F('MEDIUM', 'no servers: clients and Swagger UI don\'t know where the API lives', 'servers: [{ url: https://api.shelter.example/v1 }]');
    else if (!/^https:\/\//.test(servers[0].url)) F('HIGH', `server URL ${servers[0].url} is not HTTPS`, 'use https://');
    const resolve = (o, seen) => { if (o && o.$ref) { const p = String(o.$ref); if (!/^#\//.test(p)) throw new Error(`only local $refs are supported (${p})`); let cur = d; for (const k of p.slice(2).split('/')) { cur = cur && cur[k]; } if (cur === undefined) throw new Error(`$ref ${p} does not resolve`); return resolve(cur); } return o; };
    const schemes = (d.components && d.components.securitySchemes) || {};
    Object.entries(schemes).forEach(([k, s]) => { if (!s || !s.type) { R.error = `securitySchemes.${k} needs a type`; } if (s && s.type === 'apiKey' && s.in === 'query') F('HIGH', `security scheme ${k} puts the API key in the query string`, 'use in: header'); if (s && s.type === 'http' && s.scheme === 'basic') F('MEDIUM', `security scheme ${k} uses HTTP Basic`, 'prefer bearer tokens (OAuth 2.0)'); });
    if (R.error) return R;
    const globalSec = d.security; const opIds = {};
    try {
      for (const [p, item] of Object.entries(d.paths)) {
        if (!p.startsWith('/')) { R.error = `path "${p}" must start with /`; return R; }
        const params = (p.match(/\{(\w+)\}/g) || []).map(x => x.slice(1, -1));
        for (const [mth, op0] of Object.entries(item || {})) {
          if (!['get', 'put', 'post', 'delete', 'patch', 'head', 'options'].includes(mth)) continue; const op = op0 || {};
          const allParams = (item.parameters || []).concat(op.parameters || []).map(x => resolve(x));
          for (const pn of params) { const pp = allParams.find(x => x && x.name === pn && x.in === 'path'); if (!pp) { R.error = `${mth.toUpperCase()} ${p}: path parameter {${pn}} is not declared in parameters`; return R; } if (pp.required !== true) { R.error = `${mth.toUpperCase()} ${p}: path parameter ${pn} must have required: true`; return R; } }
          if (!op.responses || !Object.keys(op.responses).length) { R.error = `${mth.toUpperCase()} ${p}: responses is required`; return R; }
          const codes = Object.keys(op.responses).map(String);
          if (!codes.some(c => /^2/.test(c))) F('MEDIUM', `${mth.toUpperCase()} ${p} documents no success (2xx) response`, 'add the 200/201/204 response');
          for (const c of codes) { const rr = resolve(op.responses[c]); if (!rr || !rr.description) F('LOW', `${mth.toUpperCase()} ${p} response ${c} has no description`, 'every response needs a description'); }
          if (!op.operationId) F('LOW', `${mth.toUpperCase()} ${p} has no operationId`, 'add operationId (used by code generators and n8n/Postman imports)'); else { if (opIds[op.operationId]) { R.error = `duplicate operationId ${op.operationId}`; return R; } opIds[op.operationId] = 1; }
          if (!op.summary && !op.description) F('LOW', `${mth.toUpperCase()} ${p} has no summary`, 'add a one-line summary');
          const sec = op.security !== undefined ? op.security : globalSec; const secured = Array.isArray(sec) && sec.some(s => s && Object.keys(s).length);
          if (Array.isArray(sec)) for (const s of sec) for (const k of Object.keys(s || {})) if (!schemes[k]) { R.error = `${mth.toUpperCase()} ${p}: security references undefined scheme "${k}"`; return R; }
          if (['post', 'put', 'patch', 'delete'].includes(mth) && !secured) F('HIGH', `${mth.toUpperCase()} ${p} changes data but requires no authentication`, 'add security: [{ bearerAuth: [] }] (or a global security block)');
          let body = null; if (op.requestBody) { const rb = resolve(op.requestBody); const ct = rb.content && Object.keys(rb.content); if (!ct || !ct.length) { R.error = `${mth.toUpperCase()} ${p}: requestBody needs content`; return R; } body = { types: ct, schema: resolve((rb.content[ct[0]] || {}).schema) || null, required: rb.required }; }
          if (['post', 'put', 'patch'].includes(mth) && !body) F('MEDIUM', `${mth.toUpperCase()} ${p} has no requestBody`, 'document the JSON body (schema + required fields)');
          const respSchema = (() => { const ok = codes.find(c => /^2/.test(c)); if (!ok) return null; const rr = resolve(op.responses[ok]); const c = rr && rr.content && (rr.content['application/json'] || Object.values(rr.content)[0]); return c ? resolve(c.schema) : null; })();
          R.ops.push({ method: mth, path: p, summary: op.summary || '', opId: op.operationId, codes, secured, params: allParams.filter(Boolean).map(x => ({ name: x.name, in: x.in, required: !!x.required })), body, respSchema, tags: op.tags || [] });
        }
      }
    } catch (e) { R.error = e.message; return R; }
    if (!R.ops.length) { R.error = 'no operations under paths'; return R; }
    // contract tests against the simulated API
    const base = R.server ? (R.server.replace(/^https?:\/\/[^/]+/, '') || '') : '';
    if (R.server && !/^https?:\/\/api\.shelter\.example(\/v1)?\/?$/.test(R.server)) F('MEDIUM', `server ${R.server} is not the API this lab can test (https://api.shelter.example/v1)`, 'set servers[0].url to https://api.shelter.example/v1');
    const props = s => { s = resolve(s); if (!s) return null; if (s.allOf) return s.allOf.map(resolve).reduce((a, x) => Object.assign(a, x.properties || {}), {}); return s.properties || null; };
    for (const op of R.ops) {
      const p = op.path.replace(/^\/v1/, '').replace(/\{\w+\}/, '{id}'); const key = op.method + ' ' + p; const actual = SERVER_OPS[key];
      if (!actual) { R.contract.push({ op, ok: false, msg: `the API has no ${op.method.toUpperCase()} ${base}${op.path}: the docs describe an endpoint that doesn't exist` }); continue; }
      const missing = actual.filter(c => !op.codes.includes(String(c)) && !op.codes.includes(String(c)[0] + 'XX'));
      const problems = []; if (missing.length) problems.push('undocumented responses the API really returns: ' + missing.join(', '));
      const extra = op.codes.filter(c => /^\d{3}$/.test(c) && !actual.includes(+c) && !['500', '429', '400', '406', '415'].includes(c)); if (extra.length) problems.push('documented but never returned: ' + extra.join(', '));
      if (/^(post|put|patch)$/.test(op.method) && op.body) { const pr = props(op.body.schema); if (!pr) problems.push('request body schema has no properties');
        else { const unknown = Object.keys(pr).filter(k => !['name', 'species', 'age', 'adopted'].includes(k)); if (unknown.length) problems.push(`request body allows ${unknown.join(', ')}, which the API rejects${unknown.includes('id') ? ' (id is server-assigned)' : ''}`);
          for (const [k, v] of Object.entries(pr)) { const vv = resolve(v) || {}; if (PET_FIELDS[k] && vv.type && vv.type !== PET_FIELDS[k]) problems.push(`${k} is documented as ${vv.type} but the API uses ${PET_FIELDS[k]}`); }
          if (op.method === 'post') { const req = (resolve(op.body.schema) || {}).required || []; ['name', 'species'].forEach(k => { if (!req.includes(k)) problems.push(`the API requires "${k}" on create, but the schema doesn't list it in required`); }); }
          if (pr.species) { const en = (resolve(pr.species) || {}).enum; if (!en) problems.push('species has no enum (the API accepts only ' + SPECIES.join(', ') + ')'); else if (en.slice().sort().join() !== SPECIES.slice().sort().join()) problems.push('species enum should be ' + SPECIES.join(', ')); } } }
      if (op.respSchema && /pets\/\{id\}$|^post/.test(op.method + ' ' + p)) { const pr = props(op.respSchema); if (pr) { const miss = Object.keys(PET_FIELDS).filter(k => !pr[k]); if (miss.length) problems.push('response schema is missing ' + miss.join(', ')); } }
      if (/^(post|put|patch|delete)$/.test(op.method) && !op.secured) problems.push('the API returns 401 without a token: mark it secured');
      R.contract.push({ op, ok: !problems.length, msg: problems.length ? problems.join('; ') : `matches the live API (${actual.join(', ')})` });
    }
    R.ok = true; return R;
  }
  return { http, spec, parseFile, parseCurl, sha256: s => hex(sha256(utf8(s))), hmac: (k, m) => hex(hmac(k, m)), ENV, HOST };
})();
