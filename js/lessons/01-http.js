window.LESSONS = window.LESSONS || [];
/* challenge helpers (shared by every lesson file) */
window.H = {
  why: r => { if (r.error) return 'the file could not run: ' + r.error; const e = r.results.find(x => x.error); return e ? `request #${e.i} was not sent: ${e.error}` : null; },
  ok: r => r.results.filter(x => !x.error),
  pathOf: x => { const u = new URL(x.url); return u.pathname + u.search; },
  find: (r, method, re, status) => H.ok(r).find(x => (!method || x.method === method) && (!re || re.test(H.pathOf(x))) && (status == null || x.status === status)),
  all: (r, method, re) => H.ok(r).filter(x => (!method || x.method === method) && (!re || re.test(H.pathOf(x)))),
  hdr: (x, name, side) => { const h = (side === 'req' ? x.reqHeaders : x.resHeaders || []).find(a => a[0].toLowerCase() === name.toLowerCase()); return h ? h[1] : undefined; },
  sev: (r, lv) => (r.findings || []).filter(f => lv.includes(f.sev)),
  failedAsserts: r => (r.asserts || []).filter(a => !a.ok),
  base: () => 'https://api.shelter.example/v1'
};
window.WEB_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 330, icon: 'laptop', label: 'Client', sub: '192.168.1.10' },
  { id: 'router', x: 330, y: 250, icon: 'hardware', label: 'Router', sub: '192.168.1.1' },
  { id: 'dns', x: 560, y: 90, icon: 'server', label: 'DNS Resolver', sub: '8.8.8.8' },
  { id: 'net', x: 560, y: 380, icon: 'cloud', label: 'Internet', sub: 'many hops' },
  { id: 'server', x: 790, y: 230, icon: 'api', label: 'API server', sub: '203.0.113.10:443' }
], edges: [{ a: 'client', b: 'router' }, { a: 'router', b: 'dns' }, { a: 'router', b: 'net' }, { a: 'net', b: 'server' }, { a: 'dns', b: 'net' }] };
window.MSG_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'Client', sub: 'browser · curl · n8n' },
  { id: 'req', x: 330, y: 110, icon: 'file', label: 'Request', sub: 'line · headers · body' },
  { id: 'res', x: 330, y: 390, icon: 'json', label: 'Response', sub: 'status · headers · body' },
  { id: 'router', x: 570, y: 250, icon: 'list', label: 'Router', sub: 'method + path' },
  { id: 'handler', x: 790, y: 110, icon: 'func', label: 'Handler', sub: 'business logic' },
  { id: 'db', x: 790, y: 390, icon: 'disk', label: 'Data', sub: 'pets table' }
], edges: [{ a: 'client', b: 'req' }, { a: 'req', b: 'router' }, { a: 'router', b: 'handler' }, { a: 'handler', b: 'db' }, { a: 'router', b: 'res' }, { a: 'res', b: 'client' }] };
window.CACHE_SCENE = { type: 'graph', nodes: [
  { id: 'app', x: 90, y: 250, icon: 'screen', label: 'Client', sub: 'has a cached copy' },
  { id: 'cache', x: 330, y: 110, icon: 'disk', label: 'Local cache', sub: 'body + ETag' },
  { id: 'cdn', x: 330, y: 390, icon: 'cloud', label: 'Shared cache / CDN', sub: 'public responses' },
  { id: 'api', x: 600, y: 250, icon: 'api', label: 'API', sub: 'compares ETags' },
  { id: 'db', x: 810, y: 250, icon: 'disk', label: 'Pet 2', sub: 'version "a1b2…"' }
], edges: [{ a: 'app', b: 'cache' }, { a: 'app', b: 'cdn' }, { a: 'cdn', b: 'api' }, { a: 'app', b: 'api' }, { a: 'api', b: 'db' }] };
window.COOKIE_SCENE = { type: 'graph', nodes: [
  { id: 'browser', x: 90, y: 250, icon: 'screen', label: 'Browser', sub: 'cookie jar' },
  { id: 'login', x: 340, y: 100, icon: 'lock', label: 'POST /login', sub: 'checks password' },
  { id: 'cookie', x: 340, y: 400, icon: 'key', label: 'Cookie sid=…', sub: 'HttpOnly · Secure · SameSite' },
  { id: 'api', x: 600, y: 250, icon: 'api', label: 'API', sub: 'GET /me' },
  { id: 'store', x: 820, y: 250, icon: 'vault', label: 'Session store', sub: 'sid → user' }
], edges: [{ a: 'browser', b: 'login' }, { a: 'login', b: 'cookie' }, { a: 'cookie', b: 'browser' }, { a: 'browser', b: 'api' }, { a: 'api', b: 'store' }, { a: 'login', b: 'store' }] };
window.HTTP_INTRO = `@base = https://api.shelter.example/v1\n\n`;

/* ============ 01 HOW THE WEB TALKS ============ */
LESSONS.push({
  id: 'web-talks', num: 1, cat: 'http', layer: 1, mins: 13, lab: 'http',
  title: 'How the Web Talks', short: 'URL → DNS → TCP → TLS → HTTP',
  overview: `<p>Every API call, web page and n8n "HTTP Request" node does the same dance. The client splits the <b>URL</b> into scheme, host, path and query; asks <b>DNS</b> for the host's IP address; opens a <b>TCP</b> connection (three-way handshake); sets up encryption with <b>TLS</b>; and only then sends the <b>HTTP request</b>. The server answers with an <b>HTTP response</b>. HTTP/2 and HTTP/3 change how bytes travel, not what the messages mean.</p>`,
  hook: `<b>"Resolve, connect, encrypt, ask, answer."</b>`,
  why: `HTTP is the language of the cloud: AWS APIs, Lambda function URLs, API Gateway, webhooks, the Claude API, n8n and GoHighLevel integrations all speak it. Knowing what happens before the first byte helps you debug timeouts, TLS errors and slow APIs.`,
  scene: WEB_SCENE,
  steps: [
    { t: 'Anatomy of a URL', sub: 'scheme://host:port/path?query#fragment',
      body: `<p><code>https://api.shelter.example/v1/pets?species=cat</code>: the <b>scheme</b> (<code>https</code>) picks the protocol and default port (443), the <b>host</b> is looked up in DNS, the <b>path</b> (<code>/v1/pets</code>) names the resource on that server, and the <b>query string</b> (<code>?species=cat</code>) adds parameters. A <code>#fragment</code> never leaves the browser. Special characters are <b>percent-encoded</b> (a space becomes <code>%20</code>).</p>`,
      analogy: `A URL is a <b>postal address</b>: country (scheme), building (host), room (path), and a note on the envelope (query).`,
      hook: `<b>Scheme picks the protocol, host picks the server, path picks the thing.</b>`,
      words: ['URL', 'scheme', 'host', 'port', 'path', 'query string', 'percent-encoding'],
      flow: { from: 'client', to: 'router', label: 'URL', detail: ['https · api.shelter.example · /v1/pets'], color: 'purple' }, focus: ['client'],
      cmds: [{ c: 'python3 -c "from urllib.parse import urlsplit; print(urlsplit(\'https://api.shelter.example/v1/pets?species=cat#top\'))"', o: "SplitResult(scheme='https', netloc='api.shelter.example', path='/v1/pets', query='species=cat', fragment='top')", k: 'code' }] },
    { t: 'DNS', sub: 'Name → IP address',
      body: `<p>Computers route by IP address, so the client asks a <b>DNS resolver</b> (your router's, or 8.8.8.8) for the host's <b>A</b> (IPv4) or <b>AAAA</b> (IPv6) record. The answer is cached for its <b>TTL</b>. A typo in the host gives <code>ENOTFOUND</code> / <code>Could not resolve host</code> before any HTTP happens.</p>`,
      analogy: `Looking up a <b>phone number in the contacts app</b> before you can call.`,
      hook: `<b>No DNS answer, no HTTP.</b>`,
      words: ['DNS', 'resolver', 'A record', 'AAAA record', 'TTL', 'ENOTFOUND'],
      flow: { from: 'router', to: 'dns', label: 'DNS', detail: ['A api.shelter.example?'], color: 'blue' }, focus: ['client', 'router', 'dns'],
      cmds: [{ c: 'dig +short api.shelter.example', o: '203.0.113.10', k: 'cli' }, { c: 'curl https://api.shelter.exmaple/v1/health', o: 'curl: (6) Could not resolve host: api.shelter.exmaple', k: 'err' }] },
    { t: 'TCP and TLS', sub: 'Connect, then encrypt',
      body: `<p><b>TCP</b> opens a reliable connection with a three-way handshake: <code>SYN</code>, <code>SYN-ACK</code>, <code>ACK</code>. Then <b>TLS 1.3</b> takes one more round trip: the client says hello (with <b>SNI</b>, the hostname it wants), the server proves its identity with a <b>certificate</b> and both derive session keys. From here on, everything (path, headers, tokens, body) is encrypted. That's what the padlock means.</p>`,
      analogy: `Dial and say "hello?" (TCP), then <b>agree on a secret language</b> nobody listening can understand (TLS).`,
      hook: `<b>SYN · SYN-ACK · ACK, then ClientHello · ServerHello.</b>`,
      words: ['TCP', 'three-way handshake', 'TLS 1.3', 'SNI', 'certificate', 'round trip'],
      flow: { from: 'client', to: 'server', label: 'TLS', detail: ['ClientHello → ServerHello'], color: 'green' }, focus: ['client', 'net', 'server'],
      cmds: [{ c: 'curl -sv https://api.shelter.example/v1/health -o /dev/null 2>&1 | grep -E "Connected|SSL connection|subject|ALPN"', o: '* Connected to api.shelter.example (203.0.113.10) port 443\n* ALPN: server accepted h2\n* SSL connection using TLSv1.3 / TLS_AES_128_GCM_SHA256\n*  subject: CN=*.shelter.example', k: 'curl' }] },
    { t: 'Request and response', sub: 'The actual conversation',
      body: `<p>The client sends a <b>request</b>: a request line (<code>GET /v1/health HTTP/1.1</code>), headers (<code>Host</code>, <code>Accept</code> …), a blank line, and an optional body. The server replies with a <b>response</b>: a status line (<code>HTTP/1.1 200 OK</code>), headers (<code>Content-Type</code>, <code>Content-Length</code> …), a blank line, and the body. HTTP is <b>text-shaped and stateless</b>: each request carries everything the server needs.</p>`,
      analogy: `A <b>letter and its reply</b>: envelope details on top, the message below.`,
      hook: `<b>Start line · headers · blank line · body.</b>`,
      words: ['request line', 'status line', 'headers', 'body', 'stateless', 'HTTP/1.1'],
      flow: { from: 'client', to: 'server', label: 'GET', detail: ['/v1/health → 200 OK'], color: 'amber' }, focus: ['client', 'server'],
      cmds: [{ c: 'GET /v1/health HTTP/1.1\nHost: api.shelter.example\nAccept: application/json', o: 'HTTP/1.1 200 OK\nContent-Type: application/json; charset=utf-8\nContent-Length: 42\nCache-Control: no-store\n\n{ "status": "ok", "version": "1.4.0" }', k: 'http', f: 'requests.http' }] },
    { t: 'HTTP/1.1, HTTP/2, HTTP/3', sub: 'Same meaning, faster wire',
      body: `<p><b>HTTP/1.1</b> sends one request at a time per connection (keep-alive reuses it). <b>HTTP/2</b> is binary and <b>multiplexes</b> many requests as streams over one TLS connection, with compressed headers. <b>HTTP/3</b> runs over <b>QUIC</b> (UDP), combining the transport and TLS handshakes into one round trip and avoiding head-of-line blocking on lossy mobile networks. Methods, status codes and headers are identical in all three.</p>`,
      analogy: `1.1 is a <b>single-lane road</b>; 2 is a <b>multi-lane highway</b>; 3 is a highway that <b>doesn't stop</b> when one lane has an accident.`,
      hook: `<b>Versions change the transport, not the semantics.</b>`,
      words: ['keep-alive', 'HTTP/2', 'multiplexing', 'streams', 'HTTP/3', 'QUIC', 'ALPN'],
      flow: { from: 'net', to: 'server', label: 'H2', detail: ['streams 1, 3, 5'], color: 'teal' }, focus: ['net', 'server'],
      cmds: [{ c: 'curl -s --http2 -o /dev/null -w "%{http_version} %{time_connect}s %{time_appconnect}s %{time_total}s\\n" https://api.shelter.example/v1/health', o: '2 0.030s 0.048s 0.072s', k: 'curl' }] }
  ],
  summary: { title: 'You can follow a request end to end', sub: 'URL · DNS · TCP · TLS · HTTP', text: `<p>A URL tells the client which protocol, server and resource to use. DNS turns the host into an IP, TCP connects, TLS encrypts and authenticates the server, then a request and response travel as start line, headers and body. HTTP/2 and /3 make it faster without changing what the messages mean.</p>` },
  quiz: [
    { q: 'Which part of https://api.shelter.example/v1/pets?species=cat is sent to DNS?', a: ['/v1/pets', 'api.shelter.example', 'species=cat', 'https'], c: 1, why: 'Only the hostname is resolved; path and query travel inside the (encrypted) HTTP request.', w: ['The path goes in the request line.', null, 'The query goes in the request line.', 'The scheme picks the protocol and port.'] },
    { q: 'curl prints "Could not resolve host". Which step failed?', a: ['TLS', 'DNS', 'HTTP 404', 'TCP handshake'], c: 1, why: 'Name resolution happens first; nothing was sent to the server.', w: ['TLS comes after connecting.', null, 'A 404 needs a working connection.', 'TCP needs an IP first.'] },
    { q: 'With HTTPS, what can someone on the café Wi-Fi see?', a: ['Your bearer token', 'The URL path and query', 'The server IP and (usually) the hostname via SNI, but not the path, headers or body', 'Everything'], c: 2, why: 'TLS encrypts the whole HTTP message; IPs and SNI are visible metadata.', w: ['Headers are encrypted.', 'Encrypted too.', null, 'Only without TLS.'] },
    { q: 'What does HTTP/2 multiplexing give you?', a: ['New status codes', 'Many requests in parallel over one connection', 'Encryption', 'Shorter URLs'], c: 1, why: 'Streams share one connection without waiting for each other.', w: ['Status codes are the same.', null, 'TLS provides encryption.', 'Unrelated.'] }
  ],
  challenge: {
    task: 'Both requests fail. Fix them so GET /v1/health and GET /v1/pets return 200 over https (the API is versioned under /v1), then add a third request that uses HTTP/2 (put HTTP/2 at the end of the request line). No MEDIUM+ findings.',
    starter: `# Fix these two requests, then add a third over HTTP/2
GET http://api.shelter.example/health

###
GET https://api.shelter.example/pets
Accept: application/json
`,
    hint: `@base = https://api.shelter.example/v1

GET {{base}}/health
Accept: application/json

?? status == 200

###
GET {{base}}/pets
Accept: application/json

?? status == 200

###
GET {{base}}/pets?species=cat HTTP/2
Accept: application/json

?? body.data.length == 2
`,
    check: r => { if (H.why(r)) return H.why(r); if (!H.find(r, 'GET', /^\/v1\/health/, 200) || !/^https/.test(H.find(r, 'GET', /^\/v1\/health/, 200).url)) return 'GET https://api.shelter.example/v1/health should return 200';
      if (!H.find(r, 'GET', /^\/v1\/pets/, 200)) return 'GET https://api.shelter.example/v1/pets should return 200'; if (!H.ok(r).some(x => x.version === 'HTTP/2' && x.status < 400)) return 'send one request with HTTP/2 at the end of the request line';
      const m = H.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `You've seen the conversation. Next: what exactly is inside a request, and which <b>method</b> to use.`,
  cheat: [['scheme://host:port/path?query', 'URL parts'], ['dig +short host', 'DNS lookup'], ['curl -v https://…', 'see TCP/TLS/HTTP'], ['curl --http2 / --http3', 'pick a version'], ['GET /path HTTP/1.1 + Host:', 'minimal request'], ['HTTP/1.1 200 OK', 'status line']]
});

/* ============ 02 METHODS ============ */
LESSONS.push({
  id: 'methods', num: 2, cat: 'http', layer: 2, mins: 14, lab: 'http',
  title: 'Requests & Methods', short: 'GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS',
  overview: `<p>The <b>method</b> says what you want to do with the resource at the path. <code>GET</code> reads, <code>POST</code> creates or triggers, <code>PUT</code> replaces, <code>PATCH</code> partially updates, <code>DELETE</code> removes; <code>HEAD</code> is GET without the body and <code>OPTIONS</code> asks what's allowed. Two properties matter for real systems: <b>safe</b> (no side effects) and <b>idempotent</b> (doing it twice has the same effect as once).</p>`,
  hook: `<b>"The path is the noun, the method is the verb."</b>`,
  why: `Choosing the right method decides whether caches, proxies, retries and browsers treat your call correctly. It's also how every n8n HTTP node, Postman request and AWS API Gateway route is configured.`,
  scene: MSG_SCENE,
  steps: [
    { t: 'The request line', sub: 'METHOD path version',
      body: `<p><code>GET /v1/pets?species=dog HTTP/1.1</code>: method, <b>request target</b> (path + query) and protocol version. The <code>Host</code> header says which site on that IP you want (HTTP/2 calls it <code>:authority</code>). Query parameters filter or shape the result; the server ignores ones it doesn't know, so a typo like <code>?type=dog</code> quietly returns everything.</p>`,
      analogy: `<b>Verb + noun</b>: "GET the dogs."`,
      hook: `<b>Unknown query params are usually ignored, silently.</b>`,
      words: ['request line', 'request target', 'Host', ':authority', 'query parameter'],
      flow: { from: 'client', to: 'req', label: 'LINE', detail: ['GET /v1/pets?species=dog'], color: 'purple' }, focus: ['client', 'req'],
      cmds: [{ c: 'curl -s "https://api.shelter.example/v1/pets?species=dog" | jq -c ".data[] | {id,name}"', o: '{"id":2,"name":"Bella"}\n{"id":4,"name":"Max"}', k: 'curl' }] },
    { t: 'Headers and body', sub: 'Metadata, then data',
      body: `<p>Headers are <code>Name: value</code> lines, case-insensitive: <code>Accept</code> (what I can read), <code>Content-Type</code> (what I'm sending), <code>Authorization</code>, <code>User-Agent</code>. A blank line ends them. A body is normal for POST, PUT and PATCH; GET bodies are undefined and often dropped by proxies, so filters go in the query string.</p>`,
      analogy: `The <b>label on a parcel</b> (headers) and the <b>contents</b> (body).`,
      hook: `<b>Blank line separates headers from body.</b>`,
      words: ['header', 'Accept', 'Content-Type', 'Authorization', 'User-Agent', 'request body'],
      flow: { from: 'req', to: 'router', label: 'POST', detail: ['Content-Type: application/json'], color: 'blue' }, focus: ['req', 'router'],
      cmds: [{ c: 'POST https://api.shelter.example/v1/pets\nAuthorization: Bearer demo-token\nContent-Type: application/json\n\n{ "name": "Nala", "species": "cat", "age": 2 }', o: 'HTTP/1.1 201 Created\nLocation: /v1/pets/6\nContent-Type: application/json; charset=utf-8\n\n{ "id": 6, "name": "Nala", "species": "cat", "age": 2, "adopted": false }', k: 'http', f: 'requests.http' }] },
    { t: 'CRUD verbs', sub: 'Create, read, update, delete',
      body: `<p><b>POST</b> <code>/pets</code> creates (server picks the id). <b>GET</b> <code>/pets</code> lists, <code>/pets/6</code> reads one. <b>PUT</b> <code>/pets/6</code> replaces the whole pet; <b>PATCH</b> changes only the fields you send. <b>DELETE</b> <code>/pets/6</code> removes it. Using GET to change data (<code>/deletePet?id=6</code>) breaks caches and lets link prefetchers delete things.</p>`,
      analogy: `A <b>filing clerk</b>: file a new folder, fetch one, replace one, correct a page, shred one.`,
      hook: `<b>POST creates · PUT replaces · PATCH edits.</b>`,
      words: ['CRUD', 'POST', 'GET', 'PUT', 'PATCH', 'DELETE'],
      flow: { from: 'router', to: 'handler', label: 'ROUTE', detail: ['PATCH /pets/{id}'], color: 'amber' }, focus: ['router', 'handler', 'db'],
      cmds: [{ c: 'curl -s -X PATCH https://api.shelter.example/v1/pets/6 -H "Authorization: Bearer demo-token" --json \'{"age":3}\'', o: '{\n  "id": 6,\n  "name": "Nala",\n  "species": "cat",\n  "age": 3,\n  "adopted": false\n}', k: 'curl' }] },
    { t: 'Safe and idempotent', sub: 'What may be retried',
      body: `<p><b>Safe</b> methods (GET, HEAD, OPTIONS) must not change state, so crawlers and caches may call them freely. <b>Idempotent</b> methods (all safe ones plus PUT and DELETE) can be repeated with the same result, so clients and proxies can retry them after a timeout. <b>POST and PATCH are not idempotent</b>: retrying a POST can create two orders, which is why lesson 10 adds idempotency keys.</p>`,
      analogy: `Pressing the <b>lift button</b> twice is idempotent; ordering a pizza twice is not.`,
      hook: `<b>Safe: no change. Idempotent: twice = once.</b>`,
      words: ['safe method', 'idempotent', 'retry', 'side effect'],
      flow: { from: 'handler', to: 'db', label: 'PUT×2', detail: ['same final state'], color: 'green' }, focus: ['handler', 'db'],
      cmds: [{ c: 'for i in 1 2; do curl -s -o /dev/null -w "%{http_code} " -X DELETE https://api.shelter.example/v1/pets/6 -H "Authorization: Bearer demo-token"; done; echo', o: '204 404', k: 'curl' }] },
    { t: 'HEAD and OPTIONS', sub: 'Ask without downloading',
      body: `<p><b>HEAD</b> returns exactly the headers a GET would (size, type, ETag) with no body: handy for "does this exist / has it changed?" checks. <b>OPTIONS</b> asks which methods a resource supports; the answer is in the <code>Allow</code> header. Browsers also send OPTIONS as a <b>CORS preflight</b> (lesson 13). Calling an unsupported method gets <code>405 Method Not Allowed</code> plus <code>Allow</code>.</p>`,
      analogy: `HEAD is reading the <b>label on the box</b>; OPTIONS is reading the <b>sign on the door</b>.`,
      hook: `<b>HEAD = headers only. OPTIONS → Allow.</b>`,
      words: ['HEAD', 'OPTIONS', 'Allow', '405 Method Not Allowed', 'preflight'],
      flow: { from: 'res', to: 'client', label: 'ALLOW', detail: ['GET, POST, HEAD, OPTIONS'], color: 'teal' }, focus: ['res', 'client'],
      cmds: [{ c: 'curl -sI https://api.shelter.example/v1/pets/1', o: 'HTTP/2 200\ncontent-type: application/json; charset=utf-8\ncontent-length: 83\netag: "4f0c2a91e7b3d5c8"\ncache-control: private, max-age=60', k: 'curl' }, { c: 'curl -si -X DELETE https://api.shelter.example/v1/pets | head -3', o: 'HTTP/2 405\nallow: GET, POST, HEAD, OPTIONS\ncontent-type: application/problem+json', k: 'err' }] }
  ],
  summary: { title: 'You pick the right verb', sub: 'line · headers · body · CRUD · safety', text: `<p>A request is a method, a target and headers, plus a body for writes. POST creates, GET reads, PUT replaces, PATCH edits, DELETE removes; HEAD and OPTIONS inspect. Safe methods change nothing; idempotent ones can be retried. Filters go in the query string, and unknown parameters are usually ignored.</p>` },
  quiz: [
    { q: 'Which method replaces a whole pet with the representation you send?', a: ['POST', 'PATCH', 'PUT', 'GET'], c: 2, why: 'PUT replaces; PATCH changes only some fields.', w: ['POST creates.', 'PATCH is partial.', null, 'GET reads.'] },
    { q: 'Which methods are idempotent?', a: ['POST and PATCH', 'GET, HEAD, OPTIONS, PUT, DELETE', 'Only GET', 'All of them'], c: 1, why: 'Repeating them leaves the same state; POST/PATCH may not.', w: ['These are the non-idempotent ones.', null, 'PUT and DELETE are too.', 'POST isn\'t.'] },
    { q: 'GET /v1/pets?type=dog returns all five pets. Why?', a: ['A server bug', 'The parameter is species; unknown params are ignored', 'GET can\'t filter', 'Caching'], c: 1, why: 'Read the API docs for parameter names; servers commonly ignore unknown ones.', w: ['Normal behaviour.', null, 'Filtering is what query strings are for.', 'Not the cause.'] },
    { q: 'You call DELETE /v1/pets (the collection). The API answers 405 with "Allow: GET, POST, HEAD, OPTIONS". Meaning?', a: ['You lack permission', 'That method isn\'t supported on this resource', 'The collection is empty', 'Retry later'], c: 1, why: '405 is about the method; permissions would be 401/403.', w: ['That\'s 401/403.', null, 'Unrelated.', 'That\'s 429/503.'] }
  ],
  challenge: {
    task: 'Fix the dog filter so it returns only the 2 dogs, add a HEAD request for pet 1 (headers only) and an OPTIONS request that shows which methods /v1/pets allows.',
    starter: `@base = https://api.shelter.example/v1

# should return only dogs
GET {{base}}/pets?type=dog
Accept: application/json

###
GET {{base}}/pets/1
Accept: application/json
`,
    hint: `@base = https://api.shelter.example/v1

GET {{base}}/pets?species=dog
Accept: application/json

?? body.data.length == 2

###
HEAD {{base}}/pets/1

?? status == 200
?? header etag exists

###
OPTIONS {{base}}/pets

?? header allow includes POST
`,
    check: r => { if (H.why(r)) return H.why(r); const g = H.ok(r).find(x => x.method === 'GET' && x.status === 200 && x.json && Array.isArray(x.json.data) && x.json.data.length === 2 && x.json.data.every(p => p.species === 'dog'));
      if (!g) return 'one GET /v1/pets request should return exactly the 2 dogs (the parameter is species)'; if (!H.find(r, 'HEAD', /^\/v1\/pets\/\d+$/, 200)) return 'add HEAD {{base}}/pets/1';
      const o = H.ok(r).find(x => x.method === 'OPTIONS' && /^\/v1\/pets$/.test(H.pathOf(x))); if (!o || !H.hdr(o, 'Allow')) return 'add OPTIONS {{base}}/pets and look at the Allow header'; return true; } },
  next: `Every response starts with a three-digit number. Next: <b>status codes</b>, and what each family tells you.`,
  cheat: [['GET /v1/pets?species=dog', 'filter'], ['POST /v1/pets + JSON', 'create'], ['PUT /v1/pets/6 (all fields)', 'replace'], ['PATCH /v1/pets/6 {"age":3}', 'partial update'], ['DELETE /v1/pets/6 → 204', 'remove'], ['curl -I / OPTIONS → Allow', 'inspect']]
});

/* ============ 03 STATUS CODES ============ */
LESSONS.push({
  id: 'status-codes', num: 3, cat: 'http', layer: 2, mins: 13, lab: 'http',
  title: 'Status Codes', short: '2xx success · 3xx go elsewhere · 4xx your fault · 5xx ours',
  overview: `<p>The status code is the first thing to read in any response. <b>2xx</b> means it worked (200 OK, 201 Created, 204 No Content). <b>3xx</b> means look elsewhere or use your cache (301, 304). <b>4xx</b> means the <i>client</i> must change something (400, 401, 403, 404, 405, 409, 422, 429). <b>5xx</b> means the <i>server</i> failed (500, 502, 503, 504) and retrying later may help.</p>`,
  hook: `<b>"4xx: fix your request. 5xx: try again later."</b>`,
  why: `Automations branch on status codes: n8n's "continue on fail", retry policies, alerting. Returning the right code from your own APIs is what makes them easy for others to integrate with.`,
  scene: MSG_SCENE,
  steps: [
    { t: '2xx success', sub: '200, 201, 204',
      body: `<p><b>200 OK</b>: here's what you asked for. <b>201 Created</b>: a new resource exists; the <code>Location</code> header says where. <b>202 Accepted</b>: queued for later (long jobs). <b>204 No Content</b>: done, nothing to send back (typical for DELETE).</p>`,
      analogy: `200 "here you go", 201 "it's filed, here's the reference number", 204 "done".`,
      hook: `<b>201 + Location for creates; 204 for deletes.</b>`,
      words: ['200 OK', '201 Created', 'Location', '202 Accepted', '204 No Content'],
      flow: { from: 'handler', to: 'res', label: '201', detail: ['Location: /v1/pets/6'], color: 'green' }, focus: ['handler', 'res'],
      cmds: [{ c: 'curl -si -X POST https://api.shelter.example/v1/pets -H "Authorization: Bearer demo-token" --json \'{"name":"Nala","species":"cat"}\' | head -3', o: 'HTTP/2 201\nlocation: /v1/pets/6\ncontent-type: application/json; charset=utf-8', k: 'curl' }] },
    { t: '3xx redirection', sub: '301, 302, 304',
      body: `<p><b>301 Moved Permanently</b> / <b>308</b>: use the URL in <code>Location</code> from now on (e.g. http → https). <b>302/307</b>: temporarily elsewhere. <b>304 Not Modified</b>: your cached copy is still valid (lesson 5). curl doesn't follow redirects unless you pass <code>-L</code>; a POST redirected with 301/302 may become a GET, which is why APIs prefer 307/308.</p>`,
      analogy: `A <b>forwarding notice</b> on the old office door.`,
      hook: `<b>3xx: read Location (or your cache).</b>`,
      words: ['301', '302', '307', '308', '304 Not Modified', 'Location', 'curl -L'],
      flow: { from: 'res', to: 'client', label: '301', detail: ['→ https://…'], color: 'amber' }, focus: ['res', 'client'],
      cmds: [{ c: 'curl -si http://api.shelter.example/v1/health | head -2', o: 'HTTP/1.1 301 Moved Permanently\nLocation: https://api.shelter.example/v1/health', k: 'curl' }] },
    { t: '4xx client errors', sub: 'Change the request',
      body: `<p><b>400</b> malformed or invalid parameters · <b>401</b> not authenticated (who are you?) · <b>403</b> authenticated but not allowed · <b>404</b> no such resource · <b>405</b> method not supported · <b>406/415</b> wrong formats · <b>409</b> conflicts with current state · <b>412</b> precondition failed · <b>422</b> valid JSON, invalid values · <b>429</b> too many requests. Retrying a 4xx unchanged gives the same answer (except 429, after waiting).</p>`,
      analogy: `The receptionist saying <b>"wrong form", "who are you?", "not your room", "no such room"</b>.`,
      hook: `<b>401 = who are you? 403 = not you.</b>`,
      words: ['400', '401', '403', '404', '405', '409', '422', '429'],
      flow: { from: 'router', to: 'res', label: '404', detail: ['no pet 999'], color: 'red' }, focus: ['router', 'res'],
      cmds: [{ c: 'curl -s https://api.shelter.example/v1/pets/999', o: '{\n  "type": "https://api.shelter.example/problems/not-found",\n  "title": "Not Found",\n  "status": 404,\n  "detail": "Pet 999 does not exist."\n}', k: 'err' }] },
    { t: '5xx server errors', sub: 'Not your fault, maybe temporary',
      body: `<p><b>500</b> an unhandled bug · <b>502 Bad Gateway</b> a proxy (ALB, API Gateway) got a bad answer from the backend · <b>503 Service Unavailable</b> overloaded or in maintenance, often with <code>Retry-After</code> · <b>504 Gateway Timeout</b> the backend was too slow (API Gateway's default integration timeout is 29 s). Safe and idempotent requests can be retried with backoff.</p>`,
      analogy: `The <b>kitchen is on fire</b>: your order was fine.`,
      hook: `<b>502/504 = the proxy blames the backend.</b>`,
      words: ['500', '502 Bad Gateway', '503', 'Retry-After', '504 Gateway Timeout', 'backoff'],
      flow: { from: 'handler', to: 'db', label: '500', detail: ['unhandled exception'], color: 'red' }, focus: ['handler', 'db'],
      cmds: [{ c: 'aws logs tail /aws/lambda/pets-api --since 10m --filter-pattern ERROR', o: '2026-11-30T14:02:11 ERROR KeyError: \'species\'\n2026-11-30T14:02:11 END RequestId: 7c1e… Duration: 41 ms  (API Gateway returned 502)', k: 'cli' }] },
    { t: 'Codes in automation', sub: 'Branch on them',
      body: `<p>Client libraries differ: Python <code>requests</code> never raises on 4xx/5xx unless you call <code>raise_for_status()</code>; JavaScript <code>fetch</code> only rejects on network errors, so check <code>res.ok</code>; n8n's HTTP Request node fails the item on non-2xx unless you enable "Never error". Decide per code: 401 → refresh token, 404 → skip, 429/503 → wait and retry, other 4xx → alert a human.</p>`,
      analogy: `A <b>sorting machine</b> that sends parcels to different chutes by their stamp.`,
      hook: `<b>fetch doesn't throw on 404: check res.ok.</b>`,
      words: ['raise_for_status', 'res.ok', 'n8n HTTP Request', 'error handling', 'retry policy'],
      flow: { from: 'res', to: 'client', label: 'BRANCH', detail: ['2xx · 4xx · 5xx'], color: 'purple' }, focus: ['res', 'client'],
      cmds: [{ c: 'import requests\nr = requests.get("https://api.shelter.example/v1/pets/999", timeout=10)\nprint(r.status_code, r.ok)\nr.raise_for_status()', o: '404 False\nrequests.exceptions.HTTPError: 404 Client Error: Not Found for url: https://api.shelter.example/v1/pets/999', k: 'code', f: 'status.py' }] }
  ],
  summary: { title: 'You read status codes at a glance', sub: '2xx · 3xx · 4xx · 5xx', text: `<p>2xx worked (201 adds Location, 204 has no body). 3xx points elsewhere or to your cache. 4xx means change the request: 400 bad input, 401 unauthenticated, 403 forbidden, 404 missing, 405 wrong method, 422 invalid values, 429 slow down. 5xx is the server's problem and may be retried. Clients must check the code themselves.</p>` },
  quiz: [
    { q: 'A valid token, but the role may only read. The API should return…', a: ['401', '403', '404', '500'], c: 1, why: '403: known identity, not permitted. 401 is for missing/invalid credentials.', w: ['The caller is authenticated.', null, '404 is sometimes used to hide existence, but 403 is the plain answer.', 'Not a server failure.'] },
    { q: 'Which code fits a successful DELETE with nothing to return?', a: ['200', '201', '204', '304'], c: 2, why: '204 No Content.', w: ['Fine if you return a body.', 'Nothing was created.', null, 'That\'s for caching.'] },
    { q: 'API Gateway returns 504. Where do you look?', a: ['Your request JSON', 'The backend (Lambda/ALB): it was too slow', 'DNS', 'Your token'], c: 1, why: 'Gateway timeout: the proxy waited too long for the integration.', w: ['Bad input would be 4xx.', null, 'DNS failures happen before HTTP.', 'That would be 401/403.'] },
    { q: 'JavaScript fetch() to a URL returning 404 will…', a: ['Throw an exception', 'Resolve normally with res.ok === false', 'Retry automatically', 'Return null'], c: 1, why: 'fetch only rejects on network errors; check res.ok or res.status.', w: ['Only on network failure.', null, 'No automatic retries.', 'It returns a Response.'] }
  ],
  challenge: {
    task: 'Build a "status code tour": make the API return each of 200, 201, 204, 400, 401, 404 and 405 at least once (writes need Authorization: Bearer demo-token). Tip: limit must be 1–50.',
    starter: `@base = https://api.shelter.example/v1

GET {{base}}/pets/1
`,
    hint: `@base = https://api.shelter.example/v1

# 200 OK
GET {{base}}/pets/1

###
# 201 Created (+ Location)
POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Nala", "species": "cat", "age": 2 }

###
# 204 No Content
DELETE {{base}}/pets/{{id}}
Authorization: Bearer demo-token

###
# 400 Bad Request (limit out of range)
GET {{base}}/pets?limit=500

###
# 401 Unauthorized (no token)
POST {{base}}/pets
Content-Type: application/json

{ "name": "Ghost", "species": "dog" }

###
# 404 Not Found
GET {{base}}/pets/999

###
# 405 Method Not Allowed
DELETE {{base}}/pets
Authorization: Bearer demo-token
`,
    check: r => { if (H.why(r)) return H.why(r); const got = new Set(H.ok(r).map(x => x.status)); const need = [200, 201, 204, 400, 401, 404, 405].filter(c => !got.has(c)); if (need.length) return 'still missing: ' + need.join(', ') + ' (got ' + [...got].sort().join(', ') + ')'; return true; } },
  next: `Status codes say <i>what</i> happened. Headers say <i>how</i>: formats, sizes, compression. Next: <b>headers and content negotiation</b>.`,
  cheat: [['200 · 201 + Location · 204', 'success'], ['301/308 · 304', 'redirect / cached'], ['400 · 401 · 403 · 404 · 405', 'client errors'], ['409 · 412 · 422 · 429', 'state / validation / rate'], ['500 · 502 · 503 · 504', 'server errors'], ['r.raise_for_status() / res.ok', 'check in code']]
});

/* ============ 04 HEADERS ============ */
LESSONS.push({
  id: 'headers', num: 4, cat: 'http', layer: 2, mins: 14, lab: 'http',
  title: 'Headers & Content Negotiation', short: 'Content-Type, Accept, encoding, request IDs',
  overview: `<p>Headers carry everything about a message except its content. <code>Content-Type</code> tells the receiver how to read the body; <code>Accept</code> tells the server which formats you can read (<b>content negotiation</b>); <code>Accept-Encoding</code> asks for compression; <code>User-Agent</code>, <code>X-Request-Id</code>, rate-limit and security headers help with debugging and safety. Mismatched types are behind many "it works in Postman but not in my code" bugs.</p>`,
  hook: `<b>"Content-Type: what I send. Accept: what I want back."</b>`,
  why: `When an n8n node or a Python script gets 415 or 406, or a webhook body arrives as a string instead of JSON, headers are the reason. Reading them fluently is a core integration skill.`,
  scene: MSG_SCENE,
  steps: [
    { t: 'Content-Type', sub: 'Label the body',
      body: `<p>Common types: <code>application/json</code>, <code>application/x-www-form-urlencoded</code> (HTML forms, OAuth token requests), <code>multipart/form-data</code> (file uploads), <code>text/plain</code>, <code>application/problem+json</code> (errors). If the label is wrong, the server refuses with <b>415 Unsupported Media Type</b> or misreads the body.</p>`,
      analogy: `Writing <b>"FRAGILE: glass"</b> on the box so the receiver opens it correctly.`,
      hook: `<b>Wrong label → 415.</b>`,
      words: ['Content-Type', 'application/json', 'form-urlencoded', 'multipart/form-data', '415'],
      flow: { from: 'req', to: 'router', label: 'TYPE', detail: ['application/json'], color: 'purple' }, focus: ['req', 'router'],
      cmds: [{ c: 'curl -s -X POST https://api.shelter.example/v1/pets -H "Authorization: Bearer demo-token" -H "Content-Type: text/plain" -d \'{"name":"Nala","species":"cat"}\'', o: '{\n  "title": "Unsupported Media Type",\n  "status": 415,\n  "detail": "Content-Type \\"text/plain\\" is not supported; send application/json."\n}', k: 'err' }] },
    { t: 'Accept and 406', sub: 'Content negotiation',
      body: `<p><code>Accept: application/json</code> says what you can read; <code>*/*</code> means anything. Some APIs offer JSON, XML or CSV from the same URL and pick by Accept (the response then includes <code>Vary: Accept</code> for caches). If the server can't produce any acceptable type, it returns <b>406 Not Acceptable</b>.</p>`,
      analogy: `Ordering at a restaurant: <b>"English menu, please"</b>.`,
      hook: `<b>Can't satisfy Accept → 406.</b>`,
      words: ['Accept', 'content negotiation', 'q-values', 'Vary', '406'],
      flow: { from: 'router', to: 'res', label: '406', detail: ['no XML here'], color: 'red' }, focus: ['router', 'res'],
      cmds: [{ c: 'curl -s -o /dev/null -w "%{http_code}\\n" -H "Accept: application/xml" https://api.shelter.example/v1/pets', o: '406', k: 'err' }] },
    { t: 'Compression', sub: 'Accept-Encoding: br, gzip',
      body: `<p>Send <code>Accept-Encoding: br, gzip</code> and the server may compress the body (<code>Content-Encoding: br</code>), often shrinking JSON by 70% or more. Most HTTP clients do this automatically (<code>curl --compressed</code>, browsers, requests). Responses then carry <code>Vary: Accept-Encoding</code> so caches keep both versions.</p>`,
      analogy: `<b>Vacuum-packing</b> the parcel for the trip.`,
      hook: `<b>Accept-Encoding asks; Content-Encoding answers.</b>`,
      words: ['Accept-Encoding', 'Content-Encoding', 'gzip', 'Brotli', 'Vary'],
      flow: { from: 'res', to: 'client', label: 'BR', detail: ['1.1 KB → 0.3 KB'], color: 'green' }, focus: ['res', 'client'],
      cmds: [{ c: 'curl -s --compressed -o /dev/null -w "%{size_download} bytes\\n" https://api.shelter.example/v1/pets', o: '311 bytes', k: 'curl' }] },
    { t: 'Debugging headers', sub: 'Request IDs, rate limits, dates',
      body: `<p>Production APIs return an <code>X-Request-Id</code> (quote it in bug reports so the provider finds your call in their logs), <code>RateLimit</code> / <code>X-RateLimit-Remaining</code> headers, <code>Date</code>, and <code>Server-Timing</code>. Send a descriptive <code>User-Agent</code> (e.g. <code>raul-n8n-sync/1.0</code>) so providers can contact you instead of blocking you.</p>`,
      analogy: `The <b>tracking number</b> on a courier receipt.`,
      hook: `<b>Always log X-Request-Id.</b>`,
      words: ['X-Request-Id', 'RateLimit', 'User-Agent', 'Date', 'Server-Timing'],
      flow: { from: 'res', to: 'client', label: 'ID', detail: ['X-Request-Id: req_3f…'], color: 'amber' }, focus: ['res', 'client'],
      cmds: [{ c: 'curl -sD - -o /dev/null https://api.shelter.example/v1/pets | grep -i "request-id\\|ratelimit"', o: 'ratelimit: limit=100, remaining=99, reset=60\nx-request-id: req_6b86b273ff', k: 'curl' }] },
    { t: 'Security headers', sub: 'What a hardened API sends',
      body: `<p><code>Strict-Transport-Security</code> forces HTTPS in browsers. <code>Cache-Control: no-store</code> on tokens and personal data stops caches keeping them. <code>X-Content-Type-Options: nosniff</code> stops browsers guessing types. <code>WWW-Authenticate</code> on 401 tells the client which auth scheme to use. Never return internal details (stack traces, <code>X-Powered-By</code> versions) in headers.</p>`,
      analogy: `<b>Handling instructions</b> stamped on every parcel.`,
      hook: `<b>HSTS · no-store for secrets · nosniff.</b>`,
      words: ['Strict-Transport-Security', 'Cache-Control: no-store', 'nosniff', 'WWW-Authenticate', 'X-Powered-By'],
      flow: { from: 'handler', to: 'res', label: 'HSTS', detail: ['max-age=31536000'], color: 'teal' }, focus: ['handler', 'res'],
      cmds: [{ c: 'curl -sI https://api.shelter.example/v1/health | grep -i "strict\\|cache-control"', o: 'cache-control: no-store\nstrict-transport-security: max-age=31536000; includeSubDomains', k: 'curl' }] }
  ],
  summary: { title: 'You speak headers', sub: 'type · accept · encoding · debugging · security', text: `<p>Content-Type labels what you send (415 if wrong); Accept says what you can read (406 if impossible); Accept-Encoding gets compressed bodies. Log X-Request-Id, watch rate-limit headers, send a real User-Agent, and expect HSTS and no-store on sensitive responses.</p>` },
  quiz: [
    { q: 'You POST JSON but forgot Content-Type. A strict API returns…', a: ['200', '406', '415', '304'], c: 2, why: 'The server won\'t guess the body format: 415 Unsupported Media Type.', w: ['It can\'t read the body.', 'That\'s about Accept.', null, 'Caching.'] },
    { q: 'Which header asks for a compressed response?', a: ['Content-Encoding', 'Accept-Encoding', 'Transfer-Encoding', 'Accept'], c: 1, why: 'Accept-Encoding is the request; Content-Encoding is the response.', w: ['That\'s the response side.', null, 'That\'s chunking.', 'That\'s for media types.'] },
    { q: 'What should you include in a bug report to an API provider?', a: ['Your API key', 'The X-Request-Id from the response', 'Your IP address only', 'A screenshot'], c: 1, why: 'It lets them find the exact call in their logs.', w: ['Never share keys.', null, 'Not enough.', 'Not searchable.'] },
    { q: 'An OAuth token endpoint expects which Content-Type?', a: ['application/json', 'application/x-www-form-urlencoded', 'text/plain', 'multipart/form-data'], c: 1, why: 'RFC 6749 token requests are form-encoded.', w: ['Many APIs refuse JSON here.', null, 'No.', 'That\'s for files.'] }
  ],
  challenge: {
    task: 'The script gets 415 and 406. Fix the Content-Type of the POST and the Accept of the GET so every request succeeds, and ask for a compressed (br) response on the list.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: text/plain

{ "name": "Pepper", "species": "dog", "age": 4 }

###
GET {{base}}/pets
Accept: application/xml
`,
    hint: `@base = https://api.shelter.example/v1

POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json
Accept: application/json

{ "name": "Pepper", "species": "dog", "age": 4 }

?? status == 201

###
GET {{base}}/pets
Accept: application/json
Accept-Encoding: br, gzip

?? header content-encoding == br
`,
    check: r => { if (H.why(r)) return H.why(r); const bad = H.ok(r).find(x => x.status >= 400); if (bad) return `#${bad.i} ${bad.method} ${H.pathOf(bad)} returned ${bad.status}: ${bad.why}`;
      if (!H.find(r, 'POST', /^\/v1\/pets$/, 201)) return 'create the pet (POST /v1/pets → 201)'; const g = H.find(r, 'GET', /^\/v1\/pets/, 200); if (!g) return 'GET /v1/pets should return 200';
      if (!H.ok(r).some(x => x.enc === 'br')) return 'add Accept-Encoding: br, gzip to the GET so the list comes back compressed'; return true; } },
  next: `Some headers let clients skip downloading entirely. Next: <b>caching and conditional requests</b> with ETags.`,
  cheat: [['Content-Type: application/json', 'label the body'], ['Accept: application/json', 'what you want back'], ['Accept-Encoding: br, gzip', 'compression'], ['curl --compressed', 'auto-decompress'], ['X-Request-Id', 'quote in bug reports'], ['415 / 406', 'type mismatches']]
});

/* ============ 05 CACHING ============ */
LESSONS.push({
  id: 'caching', num: 5, cat: 'http', layer: 4, mins: 15, lab: 'http',
  title: 'Caching & Conditional Requests', short: 'Cache-Control, ETag, 304, If-Match',
  overview: `<p><code>Cache-Control</code> says who may store a response and for how long. An <b>ETag</b> is a fingerprint of the current version. A client that already has a copy sends <code>If-None-Match: "etag"</code>; if nothing changed the server answers <b>304 Not Modified</b> with no body. The same fingerprint protects writes: <code>If-Match: "etag"</code> makes an update succeed only if nobody changed the resource since you read it, otherwise <b>412 Precondition Failed</b> (no lost updates).</p>`,
  hook: `<b>"If-None-Match saves bandwidth; If-Match saves data."</b>`,
  why: `Caching makes APIs fast and cheap (CloudFront, API Gateway caches, browsers). Optimistic locking with ETags prevents two automations from overwriting each other's changes, a real problem in CRM syncs.`,
  scene: CACHE_SCENE,
  steps: [
    { t: 'Cache-Control', sub: 'Who may keep it, and for how long',
      body: `<p><code>max-age=60</code>: fresh for 60 s. <code>public</code>: shared caches (CDNs) may store it. <code>private</code>: only the end user's cache. <code>no-cache</code>: store it, but revalidate before every use. <code>no-store</code>: never store (tokens, personal data). <code>s-maxage</code> overrides max-age for shared caches.</p>`,
      analogy: `A <b>best-before date</b> plus "for home use only".`,
      hook: `<b>no-cache = revalidate; no-store = never keep.</b>`,
      words: ['Cache-Control', 'max-age', 'public', 'private', 'no-cache', 'no-store', 's-maxage'],
      flow: { from: 'api', to: 'cdn', label: 'PUBLIC', detail: ['max-age=30'], color: 'teal' }, focus: ['api', 'cdn'],
      cmds: [{ c: 'curl -sI https://api.shelter.example/v1/pets | grep -i cache-control', o: 'cache-control: public, max-age=30', k: 'curl' }] },
    { t: 'ETags', sub: 'A fingerprint per version',
      body: `<p>The server returns <code>ETag: "4f0c2a91e7b3d5c8"</code>, typically a hash of the representation. A <b>weak</b> ETag (<code>W/"…"</code>) means "semantically the same" and is fine for caching but not for locking. <code>Last-Modified</code> is the older, time-based alternative.</p>`,
      analogy: `A <b>version number</b> printed on a document.`,
      hook: `<b>ETag = version fingerprint.</b>`,
      words: ['ETag', 'strong ETag', 'weak ETag', 'Last-Modified', 'representation'],
      flow: { from: 'db', to: 'api', label: 'HASH', detail: ['ETag "4f0c…"'], color: 'purple' }, focus: ['api', 'db'],
      cmds: [{ c: 'curl -sI https://api.shelter.example/v1/pets/2 | grep -i "etag\\|last-modified"', o: 'etag: "9a3d6c1f0b2e4a57"\nlast-modified: Fri, 27 Nov 2026 09:00:00 GMT', k: 'curl' }] },
    { t: 'Revalidation and 304', sub: '"Is my copy still good?"',
      body: `<p>Send <code>If-None-Match: "9a3d6c1f0b2e4a57"</code>. Unchanged → <b>304 Not Modified</b>, no body: you saved the download and the server saved the serialization. Changed → a normal 200 with the new body and new ETag. CDNs do this with origins all the time.</p>`,
      analogy: `"Has the menu changed since Tuesday?" <b>"No"</b> is much shorter than reading the whole menu again.`,
      hook: `<b>Same ETag → 304, empty body.</b>`,
      words: ['If-None-Match', '304 Not Modified', 'revalidation', 'If-Modified-Since'],
      flow: { from: 'app', to: 'api', label: 'IF-NONE-MATCH', detail: ['→ 304'], color: 'green' }, focus: ['app', 'cache', 'api'],
      cmds: [{ c: 'GET https://api.shelter.example/v1/pets/2\nIf-None-Match: "9a3d6c1f0b2e4a57"', o: 'HTTP/1.1 304 Not Modified\nETag: "9a3d6c1f0b2e4a57"\nCache-Control: private, max-age=60', k: 'http', f: 'requests.http' }] },
    { t: 'Optimistic locking', sub: 'If-Match prevents lost updates',
      body: `<p>Two automations read pet 2 (ETag A). One sets age 6 (now ETag B). The other, still holding A, sends <code>PATCH</code> with <code>If-Match: A</code> → <b>412 Precondition Failed</b> instead of silently overwriting. It must GET again, merge, and retry with the new ETag. Some APIs <i>require</i> If-Match (428 Precondition Required).</p>`,
      analogy: `<b>"Only change the booking if it's still version 3"</b>: otherwise someone else edited it first.`,
      hook: `<b>Stale If-Match → 412: re-read, retry.</b>`,
      words: ['If-Match', '412 Precondition Failed', 'optimistic locking', 'lost update', '428'],
      flow: { from: 'app', to: 'api', label: '412', detail: ['ETag mismatch'], color: 'red' }, focus: ['app', 'api', 'db'],
      cmds: [{ c: 'curl -s -o /dev/null -w "%{http_code}\\n" -X PATCH https://api.shelter.example/v1/pets/2 -H "Authorization: Bearer demo-token" -H \'If-Match: "stale"\' --json \'{"age":6}\'', o: '412', k: 'err' }] },
    { t: 'What not to cache', sub: 'Private and per-user data',
      body: `<p>Never let shared caches store responses that depend on <code>Authorization</code> or cookies unless you mean to: mark them <code>private</code> or <code>no-store</code>, and use <code>Vary</code> for headers that change the response. A misconfigured CDN serving one user's <code>/me</code> to another is a real-world data leak.</p>`,
      analogy: `Don't put <b>someone's medical file</b> on the shared shelf.`,
      hook: `<b>Per-user → private/no-store.</b>`,
      words: ['Vary', 'private', 'shared cache', 'cache poisoning', 'data leak'],
      flow: { from: 'cdn', to: 'app', label: 'NO-STORE', detail: ['/me, tokens'], color: 'amber' }, focus: ['cdn', 'app'],
      cmds: [{ c: 'curl -sI https://api.shelter.example/v1/auth/token -X POST | grep -i "cache-control\\|pragma"', o: 'cache-control: no-store\npragma: no-cache', k: 'curl' }] }
  ],
  summary: { title: 'Fast reads, safe writes', sub: 'Cache-Control · ETag · 304 · If-Match · 412', text: `<p>Cache-Control sets freshness and who may store a response. ETags fingerprint versions: If-None-Match turns unchanged downloads into tiny 304s, and If-Match turns concurrent overwrites into 412s you can handle. Keep per-user and secret responses out of shared caches.</p>` },
  quiz: [
    { q: 'You send If-None-Match with the current ETag. Response?', a: ['200 with the body', '304 with no body', '412', '204'], c: 1, why: 'Unchanged → 304 Not Modified.', w: ['Only if it changed.', null, 'That\'s for If-Match.', 'Not for conditional GETs.'] },
    { q: 'What does 412 on a PATCH with If-Match mean?', a: ['Bad JSON', 'Someone changed the resource since you read it', 'You are not logged in', 'Server bug'], c: 1, why: 'The ETag no longer matches: re-read and retry.', w: ['That\'s 400/422.', null, 'That\'s 401.', 'That\'s 5xx.'] },
    { q: 'Which Cache-Control fits an OAuth token response?', a: ['public, max-age=3600', 'no-store', 'max-age=60', 's-maxage=30'], c: 1, why: 'Secrets must never be stored by caches.', w: ['Dangerous.', null, 'Still storable.', 'Shared caches could keep it.'] },
    { q: 'no-cache means…', a: ['Never store', 'Store, but revalidate before each use', 'Cache for one day', 'Only CDNs may cache'], c: 1, why: 'Counter-intuitive name: it allows storing with revalidation.', w: ['That\'s no-store.', null, 'No.', 'That\'s public/s-maxage.'] }
  ],
  challenge: {
    task: 'Read pet 2, then revalidate it with If-None-Match: {{etag}} (expect 304). Then update its age to 6 safely with If-Match: {{etag}} (the stale ETag in the starter fails with 412).',
    starter: `@base = https://api.shelter.example/v1

GET {{base}}/pets/2

###
GET {{base}}/pets/2

###
PATCH {{base}}/pets/2
Authorization: Bearer demo-token
Content-Type: application/json
If-Match: "stale-etag"

{ "age": 6 }
`,
    hint: `@base = https://api.shelter.example/v1

GET {{base}}/pets/2

?? header etag exists

###
GET {{base}}/pets/2
If-None-Match: {{etag}}

?? status == 304

###
PATCH {{base}}/pets/2
Authorization: Bearer demo-token
Content-Type: application/json
If-Match: {{etag}}

{ "age": 6 }

?? status == 200
?? body.age == 6
`,
    check: r => { if (H.why(r)) return H.why(r); if (!H.find(r, 'GET', /^\/v1\/pets\/2$/, 304)) return 'revalidate pet 2 with If-None-Match: {{etag}} and get 304';
      const p = H.ok(r).find(x => x.method === 'PATCH' && /\/pets\/2$/.test(x.url) && x.status === 200 && H.hdr(x, 'If-Match', 'req')); if (!p) return 'PATCH pet 2 with If-Match: {{etag}} should return 200';
      if (!p.json || p.json.age !== 6) return 'set age to 6'; return true; } },
  next: `HTTP is stateless, yet you stay logged in to websites. Next: <b>cookies and sessions</b>.`,
  cheat: [['Cache-Control: public, max-age=30', 'shared, 30 s'], ['Cache-Control: no-store', 'secrets'], ['ETag / If-None-Match → 304', 'revalidate'], ['If-Match → 412', 'optimistic locking'], ['Vary: Accept-Encoding, Origin', 'cache keys'], ['W/"…"', 'weak ETag']]
});

/* ============ 06 COOKIES ============ */
LESSONS.push({
  id: 'cookies', num: 6, cat: 'http', layer: 5, mins: 15, lab: 'http',
  title: 'Cookies, Sessions & State', short: 'Set-Cookie, HttpOnly, Secure, SameSite',
  overview: `<p>HTTP itself remembers nothing between requests. Websites add memory with <b>cookies</b>: after login the server sends <code>Set-Cookie: sid=…</code>, and the browser sends <code>Cookie: sid=…</code> back on every request to that site. The server looks the session id up in its <b>session store</b>. Cookie <b>attributes</b> (HttpOnly, Secure, SameSite, Max-Age) decide how safe that is. APIs for machines usually use <b>tokens</b> instead (lesson 12).</p>`,
  hook: `<b>"Set-Cookie once, Cookie every time."</b>`,
  why: `Session handling is where many web vulnerabilities live (session theft, CSRF). It also explains why browser-based automations and scrapers need a cookie jar, and why APIs prefer bearer tokens.`,
  scene: COOKIE_SCENE,
  steps: [
    { t: 'Stateless HTTP', sub: 'Every request stands alone',
      body: `<p>The server doesn't remember the previous request. Anything it needs (who you are, which page of results) must come with each request: in a cookie, a header, the URL or the body. Statelessness is what lets you run ten identical API servers behind a load balancer.</p>`,
      analogy: `A <b>call centre</b> where every call reaches a different agent: you give your customer number each time.`,
      hook: `<b>Stateless = scales horizontally.</b>`,
      words: ['stateless', 'session', 'load balancer', 'horizontal scaling'],
      flow: { from: 'browser', to: 'api', label: 'GET /me', detail: ['who is this?'], color: 'purple' }, focus: ['browser', 'api'],
      cmds: [{ c: 'curl -si https://api.shelter.example/v1/me | head -1', o: 'HTTP/2 401', k: 'err' }] },
    { t: 'Set-Cookie and Cookie', sub: 'How the server gives you an id',
      body: `<p>After a correct login the server creates a session (<code>sid → user 1</code>) and replies <code>Set-Cookie: sid=1f9c…; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600</code>. The browser stores it in its cookie jar and adds <code>Cookie: sid=1f9c…</code> to later requests for the same site. curl needs <code>-c jar.txt</code> / <code>-b jar.txt</code> to do the same.</p>`,
      analogy: `A <b>cloakroom ticket</b>: hand it back to get your coat.`,
      hook: `<b>Server: Set-Cookie. Client: Cookie.</b>`,
      words: ['Set-Cookie', 'Cookie', 'session id', 'cookie jar', 'curl -c / -b'],
      flow: { from: 'login', to: 'cookie', label: 'SET-COOKIE', detail: ['sid=1f9c…'], color: 'green' }, focus: ['login', 'cookie', 'store'],
      cmds: [{ c: 'curl -s -c jar.txt https://api.shelter.example/v1/login --json "{\\"username\\":\\"raul\\",\\"password\\":\\"$SHELTER_PASSWORD\\"}" > /dev/null\ncurl -s -b jar.txt https://api.shelter.example/v1/me', o: '{\n  "id": 1,\n  "username": "raul",\n  "displayName": "Raul",\n  "role": "member"\n}', k: 'curl' }] },
    { t: 'Cookie attributes', sub: 'HttpOnly, Secure, SameSite',
      body: `<p><b>HttpOnly</b>: JavaScript can't read it, so an XSS bug can't steal the session. <b>Secure</b>: only sent over HTTPS. <b>SameSite=Lax/Strict</b>: not sent on cross-site POSTs, blocking most <b>CSRF</b>. <b>Max-Age/Expires</b>: lifetime. <b>Domain/Path</b>: scope. A session cookie without these flags is a finding in every security review.</p>`,
      analogy: `A ticket that <b>only the cloakroom can read</b>, only works <b>inside the building</b>, and isn't valid if someone else <b>hands it in for you</b>.`,
      hook: `<b>HttpOnly · Secure · SameSite.</b>`,
      words: ['HttpOnly', 'Secure', 'SameSite', 'CSRF', 'XSS', 'Max-Age'],
      flow: { from: 'cookie', to: 'browser', label: 'FLAGS', detail: ['HttpOnly; Secure; SameSite=Lax'], color: 'teal' }, focus: ['cookie', 'browser'],
      cmds: [{ c: 'grep sid jar.txt', o: '#HttpOnly_api.shelter.example\tFALSE\t/\tTRUE\t1796050800\tsid\t1f9c0b6e2a7d4c83e5f1a9b0', k: 'cli' }] },
    { t: 'Logging out properly', sub: 'Kill it on the server',
      body: `<p>Logout must <b>delete the session on the server</b>, not just clear the browser cookie (<code>Max-Age=0</code>). Otherwise anyone who copied the cookie can keep using it. Rotate the session id at login (prevents session fixation) and expire idle sessions.</p>`,
      analogy: `<b>Cancel the ticket in the system</b>, don't just throw your copy away.`,
      hook: `<b>Logout = server-side delete.</b>`,
      words: ['logout', 'session invalidation', 'session fixation', 'idle timeout', 'Max-Age=0'],
      flow: { from: 'api', to: 'store', label: 'DELETE', detail: ['sid gone'], color: 'red' }, focus: ['api', 'store'],
      cmds: [{ c: 'curl -s -b jar.txt -X POST https://api.shelter.example/v1/logout -o /dev/null -w "%{http_code}\\n"\ncurl -s -b jar.txt -o /dev/null -w "%{http_code}\\n" https://api.shelter.example/v1/me', o: '204\n401', k: 'curl' }] },
    { t: 'Cookies vs tokens', sub: 'Browsers vs machines',
      body: `<p>Cookies are sent automatically by browsers: convenient, but that automatic sending is what CSRF abuses. <b>Bearer tokens</b> in an <code>Authorization</code> header are sent only when code adds them, work across domains and suit server-to-server calls, mobile apps and automations. Web apps often combine them: an HttpOnly cookie for the browser session, tokens for APIs.</p>`,
      analogy: `A cookie is a <b>wristband</b> you wear everywhere; a token is a <b>ticket you show on purpose</b>.`,
      hook: `<b>Browser sessions: cookies. APIs: tokens.</b>`,
      words: ['bearer token', 'Authorization header', 'CSRF', 'BFF pattern'],
      flow: { from: 'browser', to: 'login', label: 'LOGIN', detail: ['POST /v1/login'], color: 'amber' }, focus: ['browser', 'login'],
      cmds: [{ c: 'POST https://api.shelter.example/v1/login\nContent-Type: application/json\n\n{ "username": "raul", "password": "{{$env SHELTER_PASSWORD}}" }', o: 'HTTP/1.1 200 OK\nSet-Cookie: sid=1f9c0b6e2a7d4c83e5f1a9b0; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600\n\n{ "id": 1, "username": "raul" }', k: 'http', f: 'requests.http' }] }
  ],
  summary: { title: 'You understand sessions', sub: 'Set-Cookie · Cookie · flags · logout', text: `<p>HTTP is stateless; a session cookie gives the browser an id the server maps to a user. HttpOnly, Secure and SameSite protect it from XSS theft, sniffing and CSRF. Logout must destroy the server-side session. Machine clients usually use bearer tokens instead.</p>` },
  quiz: [
    { q: 'Which attribute stops JavaScript from reading the session cookie?', a: ['Secure', 'HttpOnly', 'SameSite', 'Path'], c: 1, why: 'HttpOnly hides it from document.cookie.', w: ['Secure means HTTPS-only.', null, 'SameSite is about cross-site sending.', 'Path scopes URLs.'] },
    { q: 'Which attribute mainly defends against CSRF?', a: ['HttpOnly', 'SameSite', 'Max-Age', 'Domain'], c: 1, why: 'SameSite=Lax/Strict stops the browser attaching the cookie to cross-site requests.', w: ['That\'s XSS theft.', null, 'Lifetime only.', 'Scope only.'] },
    { q: 'After logout, an attacker replays the old cookie and still gets in. What\'s wrong?', a: ['Cookie lacked Secure', 'The server didn\'t invalidate the session', 'SameSite was Lax', 'HTTP/2'], c: 1, why: 'Clearing the cookie client-side isn\'t enough; delete the session server-side.', w: ['Unrelated to replay after logout.', null, 'Unrelated.', 'Unrelated.'] },
    { q: 'Why do server-to-server integrations usually use bearer tokens instead of cookies?', a: ['Cookies are illegal', 'Tokens are sent explicitly, work across domains and avoid browser cookie quirks', 'Tokens never expire', 'Cookies are slower'], c: 1, why: 'Explicit headers suit machines; cookies are a browser mechanism.', w: ['No.', null, 'They should expire.', 'Not the reason.'] }
  ],
  challenge: {
    task: 'Log in as raul with the password from {{$env SHELTER_PASSWORD}} (JSON body), call GET /v1/me with Cookie: sid={{sid}}, log out, then prove the old cookie no longer works (GET /v1/me → 401). No secrets typed into the file.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/login
Content-Type: text/plain

{ "username": "raul", "password": "correct-horse-battery" }

###
GET {{base}}/me
`,
    hint: `@base = https://api.shelter.example/v1

POST {{base}}/login
Content-Type: application/json

{ "username": "raul", "password": "{{$env SHELTER_PASSWORD}}" }

?? status == 200
?? header set-cookie includes HttpOnly

###
GET {{base}}/me
Cookie: sid={{sid}}

?? body.username == raul

###
POST {{base}}/logout
Cookie: sid={{sid}}

?? status == 204

###
GET {{base}}/me
Cookie: sid={{sid}}

?? status == 401
`,
    check: r => { if (H.why(r)) return H.why(r); if (!H.find(r, 'POST', /\/v1\/login$/, 200)) return 'log in (POST /v1/login → 200)';
      const me = H.all(r, 'GET', /\/v1\/me$/); const ok = me.find(x => x.status === 200 && H.hdr(x, 'Cookie', 'req')); if (!ok) return 'GET /v1/me with Cookie: sid={{sid}} should return 200';
      const lo = H.ok(r).find(x => x.method === 'POST' && /\/v1\/logout$/.test(x.url) && x.status === 204 && x.i > ok.i); if (!lo) return 'then POST /v1/logout with the cookie (204)';
      if (!me.find(x => x.i > lo.i && x.status === 401 && H.hdr(x, 'Cookie', 'req'))) return 'after logout, GET /v1/me with the same cookie should return 401';
      const m = H.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `You've mastered the protocol. Now let's design APIs on top of it: <b>REST resources and CRUD</b>.`,
  cheat: [['Set-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax', 'safe session cookie'], ['Cookie: sid=…', 'send it back'], ['curl -c jar.txt / -b jar.txt', 'cookie jar'], ['POST /logout → server-side delete', 'real logout'], ['{{$env SHELTER_PASSWORD}}', 'no secrets in files'], ['cookies for browsers, tokens for APIs', 'rule of thumb']]
});
