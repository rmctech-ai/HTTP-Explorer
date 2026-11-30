window.AUTH_SCENE = { type: 'graph', nodes: [
  { id: 'app', x: 90, y: 250, icon: 'robot', label: 'Client app', sub: 'shelter-app' },
  { id: 'auth', x: 330, y: 100, icon: 'key', label: 'Token endpoint', sub: '/v1/auth/token' },
  { id: 'jwt', x: 330, y: 400, icon: 'lock', label: 'JWT', sub: 'header.payload.signature' },
  { id: 'api', x: 590, y: 250, icon: 'api', label: 'API', sub: 'verify + check scope' },
  { id: 'data', x: 810, y: 250, icon: 'disk', label: 'Pets', sub: 'pets:write needed' }
], edges: [{ a: 'app', b: 'auth' }, { a: 'auth', b: 'jwt' }, { a: 'jwt', b: 'app' }, { a: 'app', b: 'api' }, { a: 'api', b: 'data' }] };
window.APISEC_SCENE = { type: 'graph', nodes: [
  { id: 'attacker', x: 90, y: 110, icon: 'bug', label: 'Attacker', sub: 'logged-in user' },
  { id: 'browser', x: 90, y: 390, icon: 'screen', label: 'Other website', sub: 'evil.example' },
  { id: 'gate', x: 340, y: 250, icon: 'firewall', label: 'Edge', sub: 'rate limits · CORS' },
  { id: 'authz', x: 580, y: 250, icon: 'shield', label: 'Authorization', sub: 'object ownership' },
  { id: 'data', x: 810, y: 250, icon: 'vault', label: 'Adoptions', sub: 'owner per record' }
], edges: [{ a: 'attacker', b: 'gate' }, { a: 'browser', b: 'gate' }, { a: 'gate', b: 'authz' }, { a: 'authz', b: 'data' }] };

/* ============ 12 AUTH ============ */
LESSONS.push({
  id: 'auth', num: 12, cat: 'sec', layer: 5, mins: 18, lab: 'http',
  title: 'API Keys, OAuth 2.0 & JWTs', short: '401 vs 403, client credentials, scopes',
  overview: `<p><b>Authentication</b> answers "who is calling?"; <b>authorization</b> answers "may they do this?". APIs identify callers with <b>API keys</b> (simple, long-lived), <b>OAuth 2.0 access tokens</b> (short-lived, scoped) or session cookies. Machine-to-machine integrations use the OAuth <b>client credentials</b> grant: trade a client id and secret for a <b>bearer token</b>, often a <b>JWT</b>, and send it as <code>Authorization: Bearer …</code>. Missing or bad credentials → <b>401</b>; valid but not permitted → <b>403</b>.</p>`,
  hook: `<b>"401: who are you? 403: I know you, and no."</b>`,
  why: `This is the IAM layer of APIs: every integration you build (HubSpot private apps, GHL, Google, the Claude API, AWS Cognito) uses one of these. Handling secrets correctly is what separates a demo from something you can deploy for a client.`,
  scene: AUTH_SCENE,
  steps: [
    { t: 'API keys', sub: 'Simple, long-lived, header only',
      body: `<p>An API key is a random string that identifies a project: <code>X-API-Key: …</code> or <code>Authorization: Bearer sk-…</code>. Easy to use, but it usually never expires and often has broad rights. Rules: send it in a <b>header, never the URL</b> (URLs land in logs and browser history), keep it in a secrets manager or <code>.env</code> that is git-ignored, scope it read-only when possible, and rotate it.</p>`,
      analogy: `A <b>gym membership card</b>: whoever holds it gets in until you cancel it.`,
      hook: `<b>Keys in headers, never in URLs or Git.</b>`,
      words: ['API key', 'X-API-Key', 'rotation', 'secrets manager', '.env', 'least privilege'],
      flow: { from: 'app', to: 'api', label: 'X-API-KEY', detail: ['scope: pets:read'], color: 'amber' }, focus: ['app', 'api'],
      cmds: [{ c: 'curl -s -o /dev/null -w "%{http_code}\\n" "https://api.shelter.example/v1/pets?api_key=demo-key-123"', o: '401', k: 'err' }, { c: 'curl -s -H "X-API-Key: $API_KEY" https://api.shelter.example/v1/pets/1 | jq -c .', o: '{"id":1,"name":"Milo","species":"cat","age":3,"adopted":false}', k: 'curl' }] },
    { t: '401 vs 403', sub: 'Authentication vs authorization',
      body: `<p><b>401 Unauthorized</b> (badly named) means <i>unauthenticated</i>: no credentials, unknown key, expired or forged token. It comes with <code>WWW-Authenticate</code> telling you the scheme. <b>403 Forbidden</b> means the identity is known but lacks permission, e.g. a read-only key trying to POST. Fixing a 401: get valid credentials. Fixing a 403: get more permissions.</p>`,
      analogy: `401: the guard <b>doesn't know you</b>. 403: the guard <b>knows you aren't on this floor's list</b>.`,
      hook: `<b>401 → re-authenticate. 403 → more rights.</b>`,
      words: ['authentication', 'authorization', '401', '403', 'WWW-Authenticate', 'insufficient scope'],
      flow: { from: 'api', to: 'app', label: '403', detail: ['needs pets:write'], color: 'red' }, focus: ['api', 'app'],
      cmds: [{ c: 'curl -si -X POST https://api.shelter.example/v1/pets --json \'{"name":"Ghost","species":"dog"}\' | grep -i "^HTTP\\|www-auth"', o: 'HTTP/2 401\nwww-authenticate: Bearer realm="shelter", scope="pets:write"', k: 'err' }] },
    { t: 'OAuth 2.0 client credentials', sub: 'Trade a secret for a short-lived token',
      body: `<p>The app POSTs to the token endpoint (form-encoded): <code>grant_type=client_credentials</code>, <code>client_id</code>, <code>client_secret</code>, requested <code>scope</code>. It gets back an <code>access_token</code> valid for e.g. 3600 s. Only the token travels with API calls; the secret goes only to the auth server. For apps acting <i>on behalf of a user</i> (log in with Google, HubSpot app install) the <b>authorization code + PKCE</b> grant is used instead.</p>`,
      analogy: `Showing your <b>passport once at the front desk</b> to get a day pass, then using the pass.`,
      hook: `<b>Secret → token endpoint only. Token → API.</b>`,
      words: ['OAuth 2.0', 'client credentials', 'access token', 'scope', 'expires_in', 'authorization code + PKCE'],
      flow: { from: 'app', to: 'auth', label: 'TOKEN', detail: ['grant_type=client_credentials'], color: 'purple' }, focus: ['app', 'auth', 'jwt'],
      cmds: [{ c: 'POST https://api.shelter.example/v1/auth/token\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=client_credentials&client_id={{$env CLIENT_ID}}&client_secret={{$env CLIENT_SECRET}}&scope=pets:read pets:write', o: 'HTTP/1.1 200 OK\nCache-Control: no-store\n\n{\n  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3Mi…",\n  "token_type": "Bearer",\n  "expires_in": 3600,\n  "scope": "pets:read pets:write"\n}', k: 'http', f: 'requests.http' }] },
    { t: 'Inside a JWT', sub: 'header.payload.signature',
      body: `<p>A JWT is three base64url parts. The <b>payload</b> holds claims: <code>iss</code> (issuer), <code>sub</code> (who), <code>aud</code> (for which API), <code>scope</code>, <code>exp</code> (expiry). The <b>signature</b> (HMAC or RSA/ECDSA) lets the API verify it wasn't altered, without a database lookup. Anyone can <i>read</i> a JWT (it's encoded, not encrypted), so never put secrets in it, and the API must check signature, <code>exp</code>, <code>iss</code> and <code>aud</code>, and reject <code>alg: none</code>.</p>`,
      analogy: `A <b>laminated, stamped wristband</b>: anyone can read it, nobody can change it without breaking the stamp.`,
      hook: `<b>Readable, not secret. Verify sig, exp, iss, aud.</b>`,
      words: ['JWT', 'claims', 'iss', 'sub', 'aud', 'exp', 'signature', 'base64url'],
      flow: { from: 'jwt', to: 'api', label: 'BEARER', detail: ['verify signature + exp'], color: 'green' }, focus: ['jwt', 'api'],
      cmds: [{ c: 'echo "$TOKEN" | cut -d. -f2 | base64 -d 2>/dev/null | jq .', o: '{\n  "iss": "https://auth.shelter.example",\n  "sub": "shelter-app",\n  "aud": "https://api.shelter.example",\n  "scope": "pets:read pets:write",\n  "iat": 1796047203,\n  "exp": 1796050803,\n  "jti": "tok_1"\n}', k: 'cli' }] },
    { t: 'Scopes and least privilege', sub: 'Ask only for what you need',
      body: `<p>Scopes like <code>pets:read</code>, <code>pets:write</code>, <code>webhooks:write</code> limit what a token can do. A reporting job asks for <code>pets:read</code> only; if its token leaks, nothing can be changed. On AWS the same ideas appear as Cognito resource-server scopes and API Gateway JWT authorizers that check them per route.</p>`,
      analogy: `A <b>visitor badge</b> that opens the lobby and meeting rooms, not the server room.`,
      hook: `<b>Smallest scope that works.</b>`,
      words: ['scope', 'least privilege', 'Cognito', 'JWT authorizer', 'token leak'],
      flow: { from: 'api', to: 'data', label: 'SCOPE', detail: ['pets:write ✓'], color: 'teal' }, focus: ['api', 'data'],
      cmds: [{ c: 'aws apigatewayv2 create-authorizer --api-id a1b2c3d4 --name cognito-jwt --authorizer-type JWT \\\n  --identity-source \'$request.header.Authorization\' \\\n  --jwt-configuration Audience=shelter-app,Issuer=https://cognito-idp.ap-southeast-1.amazonaws.com/ap-southeast-1_Ab12Cd34E', o: '{\n    "AuthorizerId": "x7y8z9",\n    "AuthorizerType": "JWT",\n    "Name": "cognito-jwt"\n}', k: 'cli' }] }
  ],
  summary: { title: 'You know who\'s calling', sub: 'keys · 401/403 · client credentials · JWT · scopes', text: `<p>API keys are simple but long-lived: headers only, secrets manager, least privilege. OAuth client credentials trade a secret for a short-lived, scoped bearer token, often a JWT whose signature and claims the API verifies. 401 means unauthenticated, 403 means not allowed.</p>` },
  quiz: [
    { q: 'A read-only API key tries POST /pets. Correct response?', a: ['401', '403', '404', '405'], c: 1, why: 'The caller is identified; it just lacks the permission.', w: ['The key is valid.', null, 'The route exists.', 'POST is allowed for others.'] },
    { q: 'Why not put an API key in the query string?', a: ['It\'s slower', 'URLs are logged by servers, proxies and browsers, leaking the key', 'Query strings are limited to 10 characters', 'HTTP/2 forbids it'], c: 1, why: 'Headers aren\'t typically logged or stored in history.', w: ['No.', null, 'No.', 'No.'] },
    { q: 'What can anyone do with a JWT they intercept?', a: ['Nothing, it\'s encrypted', 'Read its claims (and use it until it expires): it\'s encoded, not encrypted', 'Change the scope and keep it valid', 'Decrypt the server key'], c: 1, why: 'JWTs are signed, not encrypted; treat them as bearer secrets and keep them short-lived.', w: ['Standard JWTs (JWS) aren\'t encrypted.', null, 'The signature would break.', 'No.'] },
    { q: 'Which OAuth grant fits a nightly server-to-server sync with no user?', a: ['Authorization code + PKCE', 'Client credentials', 'Implicit', 'Password'], c: 1, why: 'No user involved: the client authenticates as itself.', w: ['For user sign-in.', null, 'Deprecated.', 'Deprecated and unsafe.'] }
  ],
  challenge: {
    task: 'The script leaks a key in the URL. Show the three outcomes properly: a POST with no credentials (401), a POST with the read-only key in X-API-Key from {{$env API_KEY}} (403), then get an OAuth token with the client credentials grant (secrets from {{$env CLIENT_ID}} / {{$env CLIENT_SECRET}}, scope pets:read pets:write) and create the pet with Authorization: Bearer {{access_token}} (201). Zero MEDIUM+ findings.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/pets?api_key=demo-key-123
Content-Type: application/json

{ "name": "Ghost", "species": "dog" }
`,
    hint: `@base = https://api.shelter.example/v1

# 401: no credentials at all
POST {{base}}/pets
Content-Type: application/json

{ "name": "Ghost", "species": "dog" }

?? status == 401
?? header www-authenticate exists

###
# 403: known key, but read-only
POST {{base}}/pets
X-API-Key: {{$env API_KEY}}
Content-Type: application/json

{ "name": "Ghost", "species": "dog" }

?? status == 403

###
# OAuth 2.0 client credentials
POST {{base}}/auth/token
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id={{$env CLIENT_ID}}&client_secret={{$env CLIENT_SECRET}}&scope=pets:read pets:write

?? body.token_type == Bearer
?? body.scope includes pets:write

###
POST {{base}}/pets
Authorization: Bearer {{access_token}}
Content-Type: application/json

{ "name": "Ghost", "species": "dog" }

?? status == 201
`,
    check: r => { if (H.why(r)) return H.why(r); const st = new Set(H.all(r, 'POST', /^\/v1\/pets/).map(x => x.status)); if (!st.has(401)) return 'show a 401: POST without any credentials'; if (!H.ok(r).some(x => x.status === 403 && H.hdr(x, 'X-API-Key', 'req'))) return 'show a 403: POST with the read-only key in an X-API-Key header';
      if (!H.find(r, 'POST', /\/v1\/auth\/token$/, 200)) return 'get a token: POST /v1/auth/token (form-encoded, grant_type=client_credentials)';
      if (!H.ok(r).some(x => x.method === 'POST' && /^\/v1\/pets$/.test(H.pathOf(x)) && x.status === 201 && /^Bearer ey/.test(H.hdr(x, 'Authorization', 'req') || ''))) return 'create the pet with Authorization: Bearer {{access_token}} (the OAuth token, not demo-token)';
      const m = H.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `Authentication is only the start. Next: the attacks that hit APIs most, from the <b>OWASP API Top 10</b>, and <b>CORS</b>.`,
  cheat: [['X-API-Key: {{$env API_KEY}}', 'key in a header'], ['401 + WWW-Authenticate', 'unauthenticated'], ['403 insufficient scope', 'not allowed'], ['grant_type=client_credentials', 'machine token'], ['Authorization: Bearer <jwt>', 'use the token'], ['check sig · exp · iss · aud', 'verify a JWT']]
});

/* ============ 13 API SECURITY & CORS ============ */
LESSONS.push({
  id: 'api-security', num: 13, cat: 'sec', layer: 5, mins: 18, lab: 'http',
  title: 'API Security & CORS', short: 'BOLA, mass assignment, rate limits, CORS',
  overview: `<p>The <b>OWASP API Security Top 10</b> lists what actually breaks APIs. Number one is <b>Broken Object Level Authorization (BOLA)</b>: changing <code>/adoptions/1</code> to <code>/adoptions/2</code> and seeing someone else's data. Others: broken authentication, <b>mass assignment</b> of fields like <code>role</code>, missing <b>rate limits</b>, SSRF, and misconfiguration. Browsers add one more layer, <b>CORS</b>, which decides which other websites' JavaScript may call your API.</p>`,
  hook: `<b>"Check ownership on every object, every time."</b>`,
  why: `This is Cloud Security applied to APIs: these checks show up in pentests, bug bounties and AWS Well-Architected security reviews. Testing your own API this way is a portfolio-worthy skill.`,
  scene: APISEC_SCENE,
  steps: [
    { t: 'BOLA / IDOR', sub: 'The #1 API vulnerability',
      body: `<p>The API checks that you're logged in, but not that <b>this object belongs to you</b>. Attackers just change ids in URLs or bodies. Fix: authorize every object access against the caller (<code>WHERE id = ? AND owner = ?</code>), prefer unguessable ids, and answer <b>404</b> rather than 403 so you don't even confirm the record exists.</p>`,
      analogy: `A hotel key card that opens <b>any room</b> as long as you're a guest.`,
      hook: `<b>Authenticated ≠ authorized for this object.</b>`,
      words: ['BOLA', 'IDOR', 'object-level authorization', 'ownership check', '404 vs 403'],
      flow: { from: 'attacker', to: 'authz', label: 'GET /2', detail: ['not yours → 404'], color: 'red' }, focus: ['attacker', 'gate', 'authz', 'data'],
      cmds: [{ c: 'curl -s -b jar.txt https://api.shelter.example/v1/adoptions/2 | jq -r .title', o: 'Not Found', k: 'curl' }] },
    { t: 'Mass assignment', sub: 'Don\'t bind the whole body',
      body: `<p>A profile update that does <code>user.update(req.body)</code> lets an attacker send <code>{"role": "admin"}</code>. Accept an explicit allow-list of writable fields per endpoint and reject the rest with 400/422. Same for <code>id</code>, <code>owner</code>, <code>price</code>, <code>isVerified</code>.</p>`,
      analogy: `A form where you can <b>write your own salary</b> in the margin and HR types it in.`,
      hook: `<b>Allow-list writable fields per endpoint.</b>`,
      words: ['mass assignment', 'allow-list', 'read-only fields', 'privilege escalation'],
      flow: { from: 'attacker', to: 'gate', label: 'PATCH /me', detail: ['{"role":"admin"} → 400'], color: 'amber' }, focus: ['attacker', 'gate'],
      cmds: [{ c: 'curl -s -b jar.txt -X PATCH https://api.shelter.example/v1/me --json \'{"role":"admin"}\' | jq -r .detail', o: 'role cannot be changed through this endpoint.', k: 'err' }] },
    { t: 'Rate limiting and brute force', sub: 'Unrestricted resource consumption',
      body: `<p>Without limits, attackers guess passwords, scrape everything or run up your Lambda bill. Limit per user, per key and per IP; stricter on login and password reset; return <b>429</b> with <code>Retry-After</code>. On AWS: API Gateway throttling and usage plans, AWS WAF rate-based rules, Cognito's built-in protections.</p>`,
      analogy: `A <b>PIN pad that locks</b> after five wrong tries.`,
      hook: `<b>Login: few tries, then 429.</b>`,
      words: ['rate limiting', 'brute force', 'credential stuffing', '429', 'usage plan', 'WAF rate-based rule'],
      flow: { from: 'gate', to: 'attacker', label: '429', detail: ['Retry-After: 60'], color: 'red' }, focus: ['gate', 'attacker'],
      cmds: [{ c: 'for i in $(seq 1 6); do curl -s -o /dev/null -w "%{http_code} " https://api.shelter.example/v1/login --json \'{"username":"raul","password":"guess\'$i\'"}\'; done; echo', o: '401 401 401 401 401 429', k: 'curl' }] },
    { t: 'CORS', sub: 'Which websites may call you from a browser',
      body: `<p>Browsers block JavaScript on <code>evil.example</code> from reading responses from your API unless you allow that origin. For non-simple requests (JSON bodies, Authorization headers, PUT/PATCH/DELETE) the browser first sends a <b>preflight</b>: <code>OPTIONS</code> with <code>Origin</code> and <code>Access-Control-Request-Method</code>. Your API answers with <code>Access-Control-Allow-Origin</code> for allowed origins only. Never reflect any origin together with <code>Allow-Credentials: true</code>. CORS protects users' browsers; it is <b>not</b> an access control for curl or servers.</p>`,
      analogy: `A <b>guest list for websites</b>, checked by the browser at the door.`,
      hook: `<b>Allow-list origins; CORS ≠ authentication.</b>`,
      words: ['CORS', 'Origin', 'preflight', 'Access-Control-Allow-Origin', 'Access-Control-Allow-Credentials', 'same-origin policy'],
      flow: { from: 'browser', to: 'gate', label: 'PREFLIGHT', detail: ['Origin: evil.example → no ACAO'], color: 'purple' }, focus: ['browser', 'gate'],
      cmds: [{ c: 'OPTIONS https://api.shelter.example/v1/pets\nOrigin: https://app.shelter.example\nAccess-Control-Request-Method: POST\nAccess-Control-Request-Headers: authorization, content-type', o: 'HTTP/1.1 204 No Content\nAccess-Control-Allow-Origin: https://app.shelter.example\nAccess-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE\nAccess-Control-Allow-Headers: Authorization, Content-Type, Idempotency-Key, If-Match, If-None-Match\nAccess-Control-Max-Age: 600\nVary: Origin', k: 'http', f: 'requests.http' }] },
    { t: 'Test your own API', sub: 'Security tests as code',
      body: `<p>Turn each defence into a repeatable test: "user A gets 404 on user B's object", "role can't be set", "6th bad login → 429", "unknown origin gets no CORS headers". Run them in CI on every change (lesson 15). Tools like OWASP ZAP and Burp automate the rest; AWS WAF and GuardDuty add runtime protection.</p>`,
      analogy: `A <b>fire drill</b> on a schedule, not only after a fire.`,
      hook: `<b>Every defence gets a test.</b>`,
      words: ['security testing', 'OWASP ZAP', 'Burp Suite', 'regression test', 'OWASP API Top 10'],
      flow: { from: 'authz', to: 'data', label: 'OWNER?', detail: ['owner == caller'], color: 'green' }, focus: ['authz', 'data'],
      cmds: [{ c: 'httpyac send security.http --all', o: '✓ GET /v1/adoptions/1 own record 200\n✓ GET /v1/adoptions/2 other user 404\n✓ PATCH /v1/me role → 400\n✓ preflight app origin allowed\n✓ preflight evil origin refused\n✓ 6th bad login → 429\n6 passed, 0 failed', k: 'cli' }] }
  ],
  summary: { title: 'You attack your own API, on purpose', sub: 'BOLA · mass assignment · rate limits · CORS', text: `<p>Authorize every object against the caller (404 for others' records), allow-list writable fields, rate-limit logins and expensive endpoints with 429, and allow-list CORS origins without confusing CORS with authentication. Then encode each defence as an automated test.</p>` },
  quiz: [
    { q: 'User 1 requests /v1/adoptions/2, which belongs to user 2, and gets the data. Which vulnerability?', a: ['XSS', 'BOLA / IDOR', 'CSRF', 'SSRF'], c: 1, why: 'Missing object-level authorization.', w: ['Browser script injection.', null, 'Forged browser requests.', 'Server fetches URLs.'] },
    { q: 'Why answer 404 instead of 403 for someone else\'s record?', a: ['It\'s faster', 'It doesn\'t reveal that the record exists', 'Browsers require it', '403 is deprecated'], c: 1, why: 'Avoids leaking existence (enumeration).', w: ['No.', null, 'No.', 'No.'] },
    { q: 'Does CORS stop an attacker\'s curl script from calling your API?', a: ['Yes', 'No: CORS is enforced by browsers only', 'Only for POST', 'Only with HTTP/2'], c: 1, why: 'Use authentication, authorization and rate limits for that.', w: ['Servers ignore CORS.', null, 'No.', 'No.'] },
    { q: 'Which CORS configuration is dangerous?', a: ['Allow-Origin: https://app.shelter.example', 'Reflecting any Origin with Allow-Credentials: true', 'Max-Age: 600', 'Vary: Origin'], c: 1, why: 'Any website could make credentialed requests and read the responses.', w: ['That\'s a proper allow-list.', null, 'Just caching the preflight.', 'Correct for caches.'] }
  ],
  challenge: {
    task: 'Write a security test suite (at least 6 passing ?? assertions) that proves: you can read your own adoption 1 but get 404 on adoption 2 (BOLA), PATCH /v1/me with a role gets 400, a CORS preflight from https://app.shelter.example is allowed while one from https://evil.example gets no Access-Control-Allow-Origin, and repeated bad logins end in 429. Log in first with {{$env SHELTER_PASSWORD}}; zero MEDIUM+ findings.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "{{$env SHELTER_PASSWORD}}" }

###
GET {{base}}/adoptions/2
Cookie: sid={{sid}}

?? status == 200
`,
    hint: `@base = https://api.shelter.example/v1

POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "{{$env SHELTER_PASSWORD}}" }

###
# my own adoption
GET {{base}}/adoptions/1
Cookie: sid={{sid}}

?? status == 200
?? body.owner == 1

###
# BOLA: someone else's adoption
GET {{base}}/adoptions/2
Cookie: sid={{sid}}

?? status == 404

###
# mass assignment
PATCH {{base}}/me
Cookie: sid={{sid}}
Content-Type: application/json

{ "role": "admin" }

?? status == 400

###
OPTIONS {{base}}/pets
Origin: https://app.shelter.example
Access-Control-Request-Method: POST

?? header access-control-allow-origin == https://app.shelter.example

###
OPTIONS {{base}}/pets
Origin: https://evil.example
Access-Control-Request-Method: POST

?? header access-control-allow-origin missing

###
POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "guess-1" }

###
POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "guess-2" }

###
POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "guess-3" }

###
POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "guess-4" }

###
POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "guess-5" }

###
POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "guess-6" }

?? status == 429
?? header retry-after exists
`,
    check: r => { if (H.why(r)) return H.why(r); if (!H.find(r, 'POST', /\/v1\/login$/, 200)) return 'log in first (POST /v1/login → 200)';
      if (!H.find(r, 'GET', /\/v1\/adoptions\/1$/, 200)) return 'read your own adoption: GET /v1/adoptions/1 with Cookie → 200'; if (!H.find(r, 'GET', /\/v1\/adoptions\/2$/, 404)) return 'show the BOLA defence: GET /v1/adoptions/2 → 404';
      if (!H.find(r, 'PATCH', /\/v1\/me$/, 400)) return 'show the mass-assignment defence: PATCH /v1/me with {"role":"admin"} → 400';
      const pf = H.all(r, 'OPTIONS'); if (!pf.some(x => H.hdr(x, 'Origin', 'req') === 'https://app.shelter.example' && H.hdr(x, 'Access-Control-Allow-Origin') === 'https://app.shelter.example')) return 'send a preflight (OPTIONS + Origin + Access-Control-Request-Method) from https://app.shelter.example';
      if (!pf.some(x => /evil/.test(H.hdr(x, 'Origin', 'req') || '') && H.hdr(x, 'Access-Control-Request-Method', 'req') && !H.hdr(x, 'Access-Control-Allow-Origin'))) return 'send the same preflight from https://evil.example and show it gets no Access-Control-Allow-Origin';
      if (!H.find(r, 'POST', /\/v1\/login$/, 429)) return 'keep sending wrong passwords until the login returns 429'; const as = r.asserts; if (as.filter(a => a.ok).length < 6) return `write at least 6 passing ?? assertions (you have ${as.filter(a => a.ok).length})`;
      const f = H.failedAsserts(r); if (f.length) return 'failing assertion: ?? ' + f[0].text + ' (actual ' + f[0].actual + ')'; const m = H.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `Your API is secure. Now make it easy to use: <b>document it with OpenAPI</b> and keep the docs honest.`,
  cheat: [['owner check on every object → 404', 'BOLA defence'], ['allow-list writable fields', 'mass assignment'], ['429 + Retry-After on login', 'brute force'], ['OPTIONS + Origin + ACRM', 'CORS preflight'], ['ACAO: exact origin, Vary: Origin', 'safe CORS'], ['security tests in CI', 'keep it fixed']]
});
