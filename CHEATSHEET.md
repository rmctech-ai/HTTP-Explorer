# HTTP & API Cheat Sheet

_Auto-generated from the HTTP & API Explorer lessons. One master memory hook + the key commands per lesson._

## 01 · How the Web Talks

> ★ "Resolve, connect, encrypt, ask, answer."

| Command | What it does |
|---|---|
| `scheme://host:port/path?query` | URL parts |
| `dig +short host` | DNS lookup |
| `curl -v https://…` | see TCP/TLS/HTTP |
| `curl --http2 / --http3` | pick a version |
| `GET /path HTTP/1.1 + Host:` | minimal request |
| `HTTP/1.1 200 OK` | status line |

**Memory hooks:**

- **Anatomy of a URL**: Scheme picks the protocol, host picks the server, path picks the thing.
- **DNS**: No DNS answer, no HTTP.
- **TCP and TLS**: SYN · SYN-ACK · ACK, then ClientHello · ServerHello.
- **Request and response**: Start line · headers · blank line · body.
- **HTTP/1.1, HTTP/2, HTTP/3**: Versions change the transport, not the semantics.

## 02 · Requests & Methods

> ★ "The path is the noun, the method is the verb."

| Command | What it does |
|---|---|
| `GET /v1/pets?species=dog` | filter |
| `POST /v1/pets + JSON` | create |
| `PUT /v1/pets/6 (all fields)` | replace |
| `PATCH /v1/pets/6 {"age":3}` | partial update |
| `DELETE /v1/pets/6 → 204` | remove |
| `curl -I / OPTIONS → Allow` | inspect |

**Memory hooks:**

- **The request line**: Unknown query params are usually ignored, silently.
- **Headers and body**: Blank line separates headers from body.
- **CRUD verbs**: POST creates · PUT replaces · PATCH edits.
- **Safe and idempotent**: Safe: no change. Idempotent: twice = once.
- **HEAD and OPTIONS**: HEAD = headers only. OPTIONS → Allow.

## 03 · Status Codes

> ★ "4xx: fix your request. 5xx: try again later."

| Command | What it does |
|---|---|
| `200 · 201 + Location · 204` | success |
| `301/308 · 304` | redirect / cached |
| `400 · 401 · 403 · 404 · 405` | client errors |
| `409 · 412 · 422 · 429` | state / validation / rate |
| `500 · 502 · 503 · 504` | server errors |
| `r.raise_for_status() / res.ok` | check in code |

**Memory hooks:**

- **2xx success**: 201 + Location for creates; 204 for deletes.
- **3xx redirection**: 3xx: read Location (or your cache).
- **4xx client errors**: 401 = who are you? 403 = not you.
- **5xx server errors**: 502/504 = the proxy blames the backend.
- **Codes in automation**: fetch doesn't throw on 404: check res.ok.

## 04 · Headers & Content Negotiation

> ★ "Content-Type: what I send. Accept: what I want back."

| Command | What it does |
|---|---|
| `Content-Type: application/json` | label the body |
| `Accept: application/json` | what you want back |
| `Accept-Encoding: br, gzip` | compression |
| `curl --compressed` | auto-decompress |
| `X-Request-Id` | quote in bug reports |
| `415 / 406` | type mismatches |

**Memory hooks:**

- **Content-Type**: Wrong label → 415.
- **Accept and 406**: Can't satisfy Accept → 406.
- **Compression**: Accept-Encoding asks; Content-Encoding answers.
- **Debugging headers**: Always log X-Request-Id.
- **Security headers**: HSTS · no-store for secrets · nosniff.

## 05 · Caching & Conditional Requests

> ★ "If-None-Match saves bandwidth; If-Match saves data."

| Command | What it does |
|---|---|
| `Cache-Control: public, max-age=30` | shared, 30 s |
| `Cache-Control: no-store` | secrets |
| `ETag / If-None-Match → 304` | revalidate |
| `If-Match → 412` | optimistic locking |
| `Vary: Accept-Encoding, Origin` | cache keys |
| `W/"…"` | weak ETag |

**Memory hooks:**

- **Cache-Control**: no-cache = revalidate; no-store = never keep.
- **ETags**: ETag = version fingerprint.
- **Revalidation and 304**: Same ETag → 304, empty body.
- **Optimistic locking**: Stale If-Match → 412: re-read, retry.
- **What not to cache**: Per-user → private/no-store.

## 06 · Cookies, Sessions & State

> ★ "Set-Cookie once, Cookie every time."

| Command | What it does |
|---|---|
| `Set-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax` | safe session cookie |
| `Cookie: sid=…` | send it back |
| `curl -c jar.txt / -b jar.txt` | cookie jar |
| `POST /logout → server-side delete` | real logout |
| `{{$env SHELTER_PASSWORD}}` | no secrets in files |
| `cookies for browsers, tokens for APIs` | rule of thumb |

**Memory hooks:**

- **Stateless HTTP**: Stateless = scales horizontally.
- **Set-Cookie and Cookie**: Server: Set-Cookie. Client: Cookie.
- **Cookie attributes**: HttpOnly · Secure · SameSite.
- **Logging out properly**: Logout = server-side delete.
- **Cookies vs tokens**: Browser sessions: cookies. APIs: tokens.

## 07 · REST Resources & CRUD

> ★ "Plural nouns in the URL, verbs in the method."

| Command | What it does |
|---|---|
| `GET /pets · POST /pets` | collection |
| `GET · PUT · PATCH · DELETE /pets/{id}` | item |
| `201 + Location` | created |
| `204 then 404` | deleted |
| `routes → controllers → models` | server layers |
| `POST /pets/{id}/adoptions` | actions as sub-resources |

**Memory hooks:**

- **REST principles**: Resources + standard methods + representations.
- **Designing URLs**: /pets ✓  /getAllPets ✗
- **Create and read**: Server picks the id.
- **Update and delete**: PUT = whole thing. PATCH = the diff.
- **Inside the server**: Route · controller · model · data.

## 08 · JSON, Validation & Errors

> ★ "Can't parse: 400. Parsed but wrong: 422. Clashes: 409."

| Command | What it does |
|---|---|
| `400 Malformed JSON` | can't parse |
| `422 + errors[]` | invalid values |
| `409 Conflict` | clashes with state |
| `application/problem+json` | RFC 9457 |
| `type · title · status · detail` | problem fields |
| `allow-list fields` | mass-assignment defence |

**Memory hooks:**

- **JSON in one minute**: Double quotes, no trailing commas.
- **400 vs 422**: Report all field errors at once.
- **Problem Details**: Branch on type; show detail.
- **Reject unknown fields**: Allow-list fields; never trust the body.
- **409 Conflict**: 409 = the data says no.

## 09 · Pagination, Filtering & Versioning

> ★ "Follow next_cursor until it's null."

| Command | What it does |
|---|---|
| `?limit=2 → next_cursor` | cursor pagination |
| `Link: <…>; rel="next"` | next page header |
| `?species=dog&sort=-age` | filter + sort |
| `limit cap (1–50) → 400` | protect the DB |
| `/v1 → /v2 for breaking changes` | versioning |
| `Deprecation / Sunset headers` | retire old versions |

**Memory hooks:**

- **Offset pagination**: Offsets drift on live data.
- **Cursor pagination**: Cursors are opaque: copy, don't craft.
- **Filtering and sorting**: ?species=dog&sort=-age&limit=20
- **Versioning**: Additive: same version. Breaking: new version.
- **Pagination in automations**: Loop until next is null, with a safety cap.

## 10 · Idempotency, Retries & Rate Limits

> ★ "Same key, same result. Got 429? Wait, then retry."

| Command | What it does |
|---|---|
| `Idempotency-Key: <uuid>` | safe POST retries |
| `same key + same body → replay` | retry |
| `same key + new body → 422` | guard |
| `429 + Retry-After` | rate limited |
| `backoff 1,2,4,8 s + jitter` | polite retries |
| `retry 429/502/503/504 only` | decision table |

**Memory hooks:**

- **The timeout problem**: Timeouts are ambiguous.
- **Idempotency keys**: New operation → new key. Retry → same key.
- **Naturally idempotent designs**: Prefer "set to X" over "add X".
- **Rate limits and 429**: 429 → Retry-After, else backoff + jitter.
- **What to retry**: Retry transient. Never retry 4xx (except 429).

## 11 · Webhooks & Event-Driven APIs

> ★ "Don't call us, we'll call you, and sign it."

| Command | What it does |
|---|---|
| `POST /webhooks {url, events}` | subscribe |
| `Shelter-Signature: t=…,v1=…` | signed delivery |
| `HMAC_SHA256(secret, t + "." + raw)` | verify |
| `hmac.compare_digest` | constant time |
| `reject \|now - t\| > 300 s` | anti-replay |
| `block private/link-local URLs` | SSRF defence |

**Memory hooks:**

- **Polling vs webhooks**: Push for speed, poll as a safety net.
- **The delivery**: Ack fast with 2xx, work later, dedupe by event id.
- **Verifying the signature**: Raw body · HMAC · constant-time · fresh timestamp.
- **SSRF: the provider's side**: Block 127.x, 10.x, 172.16–31.x, 192.168.x, 169.254.x.
- **Receiving in n8n or Lambda**: Verify → enqueue → 200 → process.

## 12 · API Keys, OAuth 2.0 & JWTs

> ★ "401: who are you? 403: I know you, and no."

| Command | What it does |
|---|---|
| `X-API-Key: {{$env API_KEY}}` | key in a header |
| `401 + WWW-Authenticate` | unauthenticated |
| `403 insufficient scope` | not allowed |
| `grant_type=client_credentials` | machine token |
| `Authorization: Bearer <jwt>` | use the token |
| `check sig · exp · iss · aud` | verify a JWT |

**Memory hooks:**

- **API keys**: Keys in headers, never in URLs or Git.
- **401 vs 403**: 401 → re-authenticate. 403 → more rights.
- **OAuth 2.0 client credentials**: Secret → token endpoint only. Token → API.
- **Inside a JWT**: Readable, not secret. Verify sig, exp, iss, aud.
- **Scopes and least privilege**: Smallest scope that works.

## 13 · API Security & CORS

> ★ "Check ownership on every object, every time."

| Command | What it does |
|---|---|
| `owner check on every object → 404` | BOLA defence |
| `allow-list writable fields` | mass assignment |
| `429 + Retry-After on login` | brute force |
| `OPTIONS + Origin + ACRM` | CORS preflight |
| `ACAO: exact origin, Vary: Origin` | safe CORS |
| `security tests in CI` | keep it fixed |

**Memory hooks:**

- **BOLA / IDOR**: Authenticated ≠ authorized for this object.
- **Mass assignment**: Allow-list writable fields per endpoint.
- **Rate limiting and brute force**: Login: few tries, then 429.
- **CORS**: Allow-list origins; CORS ≠ authentication.
- **Test your own API**: Every defence gets a test.

## 14 · Documenting APIs with OpenAPI

> ★ "If it isn't in the spec, it doesn't exist."

| Command | What it does |
|---|---|
| `openapi: 3.0.3 · info · servers · paths` | skeleton |
| `parameters: in: path, required: true` | path params |
| `requestBody.content.application/json.schema` | bodies |
| `$ref: "#/components/schemas/Pet"` | reuse |
| `securitySchemes + security: []` | auth per operation |
| `schemathesis / redocly lint` | test & lint |

**Memory hooks:**

- **The skeleton**: Every operation: summary, operationId, responses.
- **Parameters and bodies**: {id} in the path → declare it, required: true.
- **Components and $ref**: $ref instead of copy-paste.
- **Security in the spec**: Writes are secured, and say so.
- **Docs that stay true**: Test the docs against the API, in CI.

## 15 · Testing & Consuming APIs

> ★ "A request plus assertions is a test."

| Command | What it does |
|---|---|
| `?? status == 201` | status |
| `?? header location exists` | headers |
| `?? body.data.length == 2` | body |
| `requests.post(…, timeout=10)` | Python |
| `if (!res.ok) throw` | fetch |
| `newman run collection.json` | Postman in CI |

**Memory hooks:**

- **What to assert**: Happy path + every error path.
- **Testing tools**: Tests in Git, run in CI.
- **Consuming from Python**: timeout=…, always.
- **Consuming from JavaScript**: if (!res.ok) throw …
- **Consuming from n8n**: Import cURL → Credentials → Pagination → Error branch.

## 16 · Capstone: A Production API on AWS

> ★ "Gateway authenticates, Lambda decides, DynamoDB remembers, tests prove it."

| Command | What it does |
|---|---|
| `aws apigatewayv2 import-api --body fileb://openapi.yaml` | routes from the spec |
| `return {statusCode, headers, body}` | Lambda proxy |
| `ConditionExpression version = :v → 412` | ETags in DynamoDB |
| `Cognito + JWT authorizer` | auth at the edge |
| `5xx + latency alarms` | observability |
| `httpyac send smoke.http --all` | post-deploy test |

**Memory hooks:**

- **API Gateway**: HTTP API: cheap + JWT. REST API: usage plans + WAF + validation.
- **Lambda handler**: Return statusCode, headers, body.
- **DynamoDB conditional writes**: ConditionExpression → 412 / idempotency.
- **Identity, protection, observability**: Authorizer before Lambda; alarms on 5xx.
- **Ship it**: Critical path, asserted, after every deploy.

