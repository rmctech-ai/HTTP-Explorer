window.SPEC_HINT = "openapi: 3.0.3\ninfo:\n  title: Pet Shelter API\n  version: 1.4.0\n  description: Adoptable pets at the shelter.\nservers:\n  - url: https://api.shelter.example/v1\nsecurity:\n  - bearerAuth: []\npaths:\n  /pets:\n    get:\n      summary: List pets\n      operationId: listPets\n      security: []\n      parameters:\n        - name: species\n          in: query\n          schema:\n            type: string\n            enum: [cat, dog, rabbit, bird]\n        - name: limit\n          in: query\n          schema:\n            type: integer\n            minimum: 1\n            maximum: 50\n      responses:\n        \"200\":\n          description: A page of pets\n          content:\n            application/json:\n              schema:\n                $ref: \"#/components/schemas/PetPage\"\n        \"400\":\n          $ref: \"#/components/responses/Problem\"\n    post:\n      summary: Add a pet\n      operationId: createPet\n      requestBody:\n        required: true\n        content:\n          application/json:\n            schema:\n              $ref: \"#/components/schemas/NewPet\"\n      responses:\n        \"201\":\n          description: Created\n          content:\n            application/json:\n              schema:\n                $ref: \"#/components/schemas/Pet\"\n        \"401\":\n          $ref: \"#/components/responses/Problem\"\n        \"422\":\n          $ref: \"#/components/responses/Problem\"\n  /pets/{id}:\n    parameters:\n      - name: id\n        in: path\n        required: true\n        schema:\n          type: integer\n    get:\n      summary: Get one pet\n      operationId: getPet\n      security: []\n      responses:\n        \"200\":\n          description: The pet\n          content:\n            application/json:\n              schema:\n                $ref: \"#/components/schemas/Pet\"\n        \"404\":\n          $ref: \"#/components/responses/Problem\"\n    delete:\n      summary: Remove a pet\n      operationId: deletePet\n      responses:\n        \"204\":\n          description: Deleted\n        \"401\":\n          $ref: \"#/components/responses/Problem\"\n        \"404\":\n          $ref: \"#/components/responses/Problem\"\ncomponents:\n  securitySchemes:\n    bearerAuth:\n      type: http\n      scheme: bearer\n      bearerFormat: JWT\n  responses:\n    Problem:\n      description: Error (RFC 9457 problem details)\n      content:\n        application/problem+json:\n          schema:\n            type: object\n  schemas:\n    NewPet:\n      type: object\n      required: [name, species]\n      properties:\n        name:\n          type: string\n          maxLength: 40\n        species:\n          type: string\n          enum: [cat, dog, rabbit, bird]\n        age:\n          type: integer\n          minimum: 0\n          maximum: 30\n        adopted:\n          type: boolean\n    Pet:\n      allOf:\n        - $ref: \"#/components/schemas/NewPet\"\n        - type: object\n          properties:\n            id:\n              type: integer\n    PetPage:\n      type: object\n      properties:\n        data:\n          type: array\n          items:\n            $ref: \"#/components/schemas/Pet\"\n        next_cursor:\n          type: string\n          nullable: true\n";
window.SPEC_STARTER = "openapi: 3.0.3\ninfo:\n  title: Pet Shelter API\n  version: 1.4.0\nservers:\n  - url: http://api.shelter.example/v1\npaths:\n  /pets:\n    get:\n      summary: List pets\n      operationId: listPets\n      responses:\n        \"200\":\n          description: A page of pets\n    post:\n      summary: Add a pet\n      operationId: createPet\n      requestBody:\n        content:\n          application/json:\n            schema:\n              type: object\n              properties:\n                id:\n                  type: integer\n                name:\n                  type: string\n                species:\n                  type: string\n                age:\n                  type: string\n      responses:\n        \"200\":\n          description: OK\n  /pets/{id}:\n    get:\n      summary: Get one pet\n      operationId: getPet\n      responses:\n        \"200\":\n          description: The pet\n";
window.DOCS_SCENE = { type: 'graph', nodes: [
  { id: 'spec', x: 100, y: 250, icon: 'book', label: 'openapi.yaml', sub: 'the contract' },
  { id: 'ui', x: 340, y: 100, icon: 'screen', label: 'Swagger UI', sub: 'interactive docs' },
  { id: 'gen', x: 340, y: 400, icon: 'code', label: 'Generators', sub: 'SDKs · Postman · n8n' },
  { id: 'test', x: 590, y: 250, icon: 'shield', label: 'Contract test', sub: 'docs vs reality' },
  { id: 'api', x: 810, y: 250, icon: 'api', label: 'Live API', sub: 'api.shelter.example' }
], edges: [{ a: 'spec', b: 'ui' }, { a: 'spec', b: 'gen' }, { a: 'spec', b: 'test' }, { a: 'test', b: 'api' }, { a: 'ui', b: 'api' }] };
window.TEST_SCENE = { type: 'graph', nodes: [
  { id: 'dev', x: 90, y: 250, icon: 'laptop', label: 'You', sub: 'requests.http' },
  { id: 'ci', x: 320, y: 110, icon: 'gear', label: 'CI pipeline', sub: 'runs on every push' },
  { id: 'tests', x: 320, y: 390, icon: 'list', label: 'Assertions', sub: '?? status == 201' },
  { id: 'api', x: 580, y: 250, icon: 'api', label: 'API', sub: 'staging' },
  { id: 'clients', x: 810, y: 250, icon: 'robot', label: 'Consumers', sub: 'Python · JS · n8n' }
], edges: [{ a: 'dev', b: 'ci' }, { a: 'dev', b: 'tests' }, { a: 'ci', b: 'api' }, { a: 'tests', b: 'api' }, { a: 'api', b: 'clients' }] };
window.AWSAPI_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 70, y: 250, icon: 'users', label: 'Clients', sub: 'apps · n8n · partners' },
  { id: 'waf', x: 240, y: 100, icon: 'firewall', label: 'WAF + domain', sub: 'api.shelter.example' },
  { id: 'cognito', x: 240, y: 400, icon: 'key', label: 'Cognito', sub: 'OAuth tokens' },
  { id: 'apigw', x: 440, y: 250, icon: 'api', label: 'API Gateway', sub: 'routes · JWT authorizer · throttling' },
  { id: 'lambda', x: 640, y: 250, icon: 'lambda', label: 'Lambda', sub: 'pets handler' },
  { id: 'ddb', x: 820, y: 110, icon: 'disk', label: 'DynamoDB', sub: 'pets table' },
  { id: 'cw', x: 820, y: 400, icon: 'log', label: 'CloudWatch', sub: 'logs · metrics · alarms' }
], edges: [{ a: 'client', b: 'waf' }, { a: 'client', b: 'cognito' }, { a: 'waf', b: 'apigw' }, { a: 'cognito', b: 'apigw' }, { a: 'apigw', b: 'lambda' }, { a: 'lambda', b: 'ddb' }, { a: 'lambda', b: 'cw' }, { a: 'apigw', b: 'cw' }] };

/* ============ 14 OPENAPI ============ */
LESSONS.push({
  id: 'openapi', num: 14, cat: 'docs', layer: 3, mins: 18, lab: 'spec',
  title: 'Documenting APIs with OpenAPI', short: 'One YAML file → docs, SDKs, tests',
  overview: `<p>The <b>OpenAPI Specification</b> (formerly Swagger) describes an HTTP API in YAML or JSON: servers, paths, operations, parameters, request bodies, responses, schemas and security. From that one file you get interactive docs (<b>Swagger UI</b>, Redoc), client SDKs, Postman collections, mock servers, API Gateway imports, and <b>contract tests</b> that check the docs still match reality. Spec-first teams write the file before the code.</p>`,
  hook: `<b>"If it isn't in the spec, it doesn't exist."</b>`,
  why: `Good docs decide whether anyone uses your API. OpenAPI files are also what you import into Postman, n8n, AWS API Gateway and AI agent tool definitions, so being able to read and write them is a daily skill for integration and cloud work.`,
  scene: DOCS_SCENE,
  steps: [
    { t: 'The skeleton', sub: 'openapi · info · servers · paths',
      body: `<p><code>openapi: 3.0.3</code> (or 3.1.x), <code>info</code> (title, version, description), <code>servers</code> (base URLs, HTTPS), and <code>paths</code>: each path has operations keyed by method (<code>get</code>, <code>post</code> …). Each operation has a <code>summary</code>, a unique <code>operationId</code> (becomes the function name in SDKs and the tool name in AI agents) and <code>responses</code>.</p>`,
      analogy: `A <b>restaurant menu</b>: where to find us, what we serve, what each dish contains.`,
      hook: `<b>Every operation: summary, operationId, responses.</b>`,
      words: ['OpenAPI 3', 'info', 'servers', 'paths', 'operation', 'operationId'],
      flow: { from: 'spec', to: 'ui', label: 'RENDER', detail: ['Swagger UI'], color: 'purple' }, focus: ['spec', 'ui'],
      cmds: [{ c: 'openapi: 3.0.3\ninfo:\n  title: Pet Shelter API\n  version: 1.4.0\nservers:\n  - url: https://api.shelter.example/v1\npaths:\n  /pets:\n    get:\n      summary: List pets\n      operationId: listPets\n      responses:\n        "200":\n          description: A page of pets', o: '', k: 'yaml', f: 'openapi.yaml' }] },
    { t: 'Parameters and bodies', sub: 'path, query, header, requestBody',
      body: `<p>Parameters say <code>in: path | query | header | cookie</code>; path parameters like <code>{id}</code> must be declared with <code>required: true</code>. Bodies go in <code>requestBody.content["application/json"].schema</code>. Schemas use JSON Schema: <code>type</code>, <code>required</code>, <code>enum</code>, <code>minimum</code>, <code>maxLength</code>, <code>nullable</code>.</p>`,
      analogy: `The <b>order form</b>: which boxes exist, which are mandatory, what values are allowed.`,
      hook: `<b>{id} in the path → declare it, required: true.</b>`,
      words: ['parameters', 'in: path', 'in: query', 'requestBody', 'JSON Schema', 'enum', 'required'],
      flow: { from: 'spec', to: 'gen', label: 'SCHEMA', detail: ['NewPet: name, species'], color: 'blue' }, focus: ['spec', 'gen'],
      cmds: [{ c: '  /pets/{id}:\n    parameters:\n      - name: id\n        in: path\n        required: true\n        schema:\n          type: integer', o: '', k: 'yaml', f: 'openapi.yaml' }] },
    { t: 'Components and $ref', sub: 'Define once, reuse everywhere',
      body: `<p>Put shared schemas (<code>Pet</code>, <code>NewPet</code>), responses (<code>Problem</code>) and parameters under <code>components</code> and point to them with <code>$ref: "#/components/schemas/Pet"</code>. <code>allOf</code> composes schemas (a Pet is a NewPet plus an <code>id</code>). One change updates every place it's used.</p>`,
      analogy: `A <b>style guide</b> every page links to instead of copying.`,
      hook: `<b>$ref instead of copy-paste.</b>`,
      words: ['components', 'schemas', '$ref', 'allOf', 'reusable responses'],
      flow: { from: 'spec', to: 'gen', label: '$REF', detail: ['#/components/schemas/Pet'], color: 'teal' }, focus: ['spec', 'gen'],
      cmds: [{ c: 'components:\n  schemas:\n    Pet:\n      allOf:\n        - $ref: "#/components/schemas/NewPet"\n        - type: object\n          properties:\n            id:\n              type: integer', o: '', k: 'yaml', f: 'openapi.yaml' }] },
    { t: 'Security in the spec', sub: 'securitySchemes + security',
      body: `<p>Declare how clients authenticate under <code>components.securitySchemes</code> (<code>type: http, scheme: bearer</code>, <code>apiKey</code> in a header, or <code>oauth2</code> flows with scopes). Apply them globally with <code>security:</code> and override per operation (<code>security: []</code> makes a read endpoint public). Every write operation must be secured, and the docs must list its 401.</p>`,
      analogy: `The menu note: <b>"members only"</b> next to certain dishes.`,
      hook: `<b>Writes are secured, and say so.</b>`,
      words: ['securitySchemes', 'bearer', 'apiKey', 'oauth2', 'security requirement', 'security: []'],
      flow: { from: 'spec', to: 'test', label: 'LINT', detail: ['writes need security'], color: 'red' }, focus: ['spec', 'test'],
      cmds: [{ c: 'npx @redocly/cli lint openapi.yaml', o: 'validating openapi.yaml...\n[1] openapi.yaml:31:5 at #/paths/~1pets/post\n\nOperation must have "security" defined.\n\n❌ Validation failed with 1 error.', k: 'err' }] },
    { t: 'Docs that stay true', sub: 'Contract tests',
      body: `<p>Docs rot when code changes. A <b>contract test</b> calls the real API and checks every response against the spec: are the status codes documented? do bodies match the schemas? Tools: Schemathesis, Dredd, Prism. In Express projects <code>swagger-jsdoc</code> builds the spec from code comments and <code>swagger-ui-express</code> serves it at <code>/docs</code>; on AWS you can import the spec into API Gateway.</p>`,
      analogy: `Checking the <b>menu against what the kitchen actually serves</b>.`,
      hook: `<b>Test the docs against the API, in CI.</b>`,
      words: ['contract test', 'Schemathesis', 'Prism', 'swagger-jsdoc', 'swagger-ui-express', 'API Gateway import'],
      flow: { from: 'test', to: 'api', label: 'VERIFY', detail: ['404 undocumented?'], color: 'green' }, focus: ['test', 'api'],
      cmds: [{ c: 'schemathesis run openapi.yaml --url https://api.shelter.example/v1 --checks all', o: 'GET /pets ............ ✓\nPOST /pets ........... ✓\nGET /pets/{id} ....... ✗ Undocumented HTTP status code: 404\n\n1 failure', k: 'err' }] }
  ],
  summary: { title: 'Your API has an honest contract', sub: 'paths · schemas · $ref · security · contract tests', text: `<p>An OpenAPI file lists servers, paths and operations with parameters, bodies, responses and schemas, reuses components with $ref, and declares security for every write. It powers docs, SDKs, imports and AI tool definitions, and contract tests keep it matching the real API.</p>` },
  quiz: [
    { q: 'What happens if GET /pets/{id} doesn\'t declare the id parameter?', a: ['Nothing', 'The document is invalid: path parameters must be declared with required: true', 'id becomes a query parameter', 'Swagger UI guesses'], c: 1, why: 'Validators reject undeclared path templates.', w: ['It\'s an error.', null, 'No.', 'Tools refuse it.'] },
    { q: 'Why give every operation an operationId?', a: ['Required for HTTPS', 'Code generators, Postman/n8n imports and AI tool definitions use it as the function/tool name', 'It sets the URL', 'Caching'], c: 1, why: 'Stable machine-readable names for each operation.', w: ['Unrelated.', null, 'The path does that.', 'Unrelated.'] },
    { q: 'The API returns 404 for unknown pets but the spec lists only 200. A contract test reports…', a: ['Nothing', 'An undocumented response', 'A security issue', 'A syntax error'], c: 1, why: 'Clients deserve to know every status they must handle.', w: ['It should complain.', null, 'Not security.', 'Syntax is fine.'] },
    { q: 'How do you make GET endpoints public while writes need a token?', a: ['Two specs', 'Global security: [bearerAuth], and security: [] on the GET operations', 'Remove securitySchemes', 'Use http:// for GETs'], c: 1, why: 'Operation-level security overrides the global default.', w: ['Unnecessary.', null, 'Then nothing is secured.', 'Never.'] }
  ],
  challenge: {
    lab: 'spec',
    task: 'This spec is invalid and wrong. Fix it so it documents GET /pets, POST /pets, GET /pets/{id} and DELETE /pets/{id}: HTTPS server, declared {id} parameter, a bearer securityScheme protecting writes (GETs public), the real status codes (201/401/422 for create, 200/404 for read, 204/401/404 for delete), and schemas that match the API (name+species required, species enum, integer age, no client-sent id). Every contract test green, zero MEDIUM+ findings.',
    starter: SPEC_STARTER,
    hint: SPEC_HINT,
    check: r => { if (r.error) return 'the spec is invalid: ' + r.error; const has = (m, p) => r.ops.some(o => o.method === m && o.path.replace(/\{\w+\}/, '{id}') === p);
      for (const [m, p] of [['get', '/pets'], ['post', '/pets'], ['get', '/pets/{id}'], ['delete', '/pets/{id}']]) if (!has(m, p)) return `document ${m.toUpperCase()} ${p}`;
      const bad = r.contract.find(c => !c.ok); if (bad) return `${bad.op.method.toUpperCase()} ${bad.op.path}: ${bad.msg}`; const m = H.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `Docs tell people how to call you. Tests prove it keeps working. Next: <b>testing and consuming APIs</b> from code and automation tools.`,
  cheat: [['openapi: 3.0.3 · info · servers · paths', 'skeleton'], ['parameters: in: path, required: true', 'path params'], ['requestBody.content.application/json.schema', 'bodies'], ['$ref: "#/components/schemas/Pet"', 'reuse'], ['securitySchemes + security: []', 'auth per operation'], ['schemathesis / redocly lint', 'test & lint']]
});

/* ============ 15 TESTING & CONSUMING ============ */
LESSONS.push({
  id: 'testing', num: 15, cat: 'docs', layer: 4, mins: 16, lab: 'http',
  title: 'Testing & Consuming APIs', short: 'Assertions, Postman, Python, JS and n8n',
  overview: `<p>An API test sends a request and <b>asserts</b> on the response: status code, headers and body fields. Kept in files (<code>.http</code> files, Postman collections, Jest + Supertest, pytest) they become a <b>regression suite</b> that runs in CI on every change. The same skills apply on the consuming side: calling APIs from Python <code>requests</code>, JavaScript <code>fetch</code>/Axios or an n8n HTTP Request node, with timeouts, error handling and secrets kept out of code.</p>`,
  hook: `<b>"A request plus assertions is a test."</b>`,
  why: `Tests let you change an API (or an automation that depends on one) without fear. For freelance automation work, a saved collection of requests and assertions is also great documentation to hand over to a client.`,
  scene: TEST_SCENE,
  steps: [
    { t: 'What to assert', sub: 'Status, headers, body, time',
      body: `<p>Assert the <b>status</b> (<code>201</code>), important <b>headers</b> (<code>Location</code>, <code>Content-Type</code>, <code>ETag</code>), <b>body fields</b> (<code>body.name == Nala</code>, <code>body.data.length == 2</code>) and sometimes <b>duration</b>. Test the unhappy paths too: missing auth → 401, invalid body → 422, unknown id → 404. Each test should create its own data so tests don't depend on each other.</p>`,
      analogy: `A <b>checklist inspection</b>: not "did a parcel arrive?" but "right parcel, right label, nothing broken".`,
      hook: `<b>Happy path + every error path.</b>`,
      words: ['assertion', 'status', 'header', 'body field', 'negative test', 'test isolation'],
      flow: { from: 'tests', to: 'api', label: 'ASSERT', detail: ['?? status == 201'], color: 'green' }, focus: ['tests', 'api'],
      cmds: [{ c: 'POST {{base}}/pets\nAuthorization: Bearer demo-token\nContent-Type: application/json\n\n{ "name": "Nala", "species": "cat" }\n\n?? status == 201\n?? header location exists\n?? body.adopted == false', o: '✓ status == 201\n✓ header location exists\n✓ body.adopted == false', k: 'http', f: 'tests.http' }] },
    { t: 'Testing tools', sub: '.http files, Postman, Supertest, pytest',
      body: `<p><b>.http files</b> (VS Code REST Client, httpyac, JetBrains) live next to your code in Git. <b>Postman</b> collections with test scripts run headless via <b>Newman</b>. In Node, <b>Jest + Supertest</b> calls your Express app in-process; in Python, <b>pytest</b> with <code>requests</code> or FastAPI's <code>TestClient</code>. All of them can run in GitHub Actions.</p>`,
      analogy: `Different <b>brands of measuring tape</b>: pick one and use it every time.`,
      hook: `<b>Tests in Git, run in CI.</b>`,
      words: ['REST Client', 'httpyac', 'Postman', 'Newman', 'Supertest', 'pytest', 'CI'],
      flow: { from: 'ci', to: 'api', label: 'CI', detail: ['on every push'], color: 'purple' }, focus: ['dev', 'ci', 'api'],
      cmds: [{ c: 'import request from "supertest";\nimport app from "../app.js";\n\ntest("creates a pet", async () => {\n  const res = await request(app).post("/v1/pets").set("Authorization", "Bearer demo-token")\n    .send({ name: "Nala", species: "cat" });\n  expect(res.status).toBe(201);\n  expect(res.headers.location).toMatch(/^\\/v1\\/pets\\/\\d+$/);\n});', o: 'PASS  tests/pets.test.js\n  ✓ creates a pet (38 ms)', k: 'code', f: 'pets.test.js' }] },
    { t: 'Consuming from Python', sub: 'requests with timeouts',
      body: `<p>Always set a <b>timeout</b> (the default is to wait forever), read secrets from the environment, call <code>raise_for_status()</code> or branch on the code, and reuse a <code>Session</code> for connection pooling and default headers.</p>`,
      analogy: `Calling a supplier with a <b>stopwatch running</b>, and hanging up if they don't answer.`,
      hook: `<b>timeout=…, always.</b>`,
      words: ['requests', 'Session', 'timeout', 'raise_for_status', 'os.environ'],
      flow: { from: 'api', to: 'clients', label: 'JSON', detail: ['requests.Session'], color: 'teal' }, focus: ['api', 'clients'],
      cmds: [{ c: 'import os, requests\ns = requests.Session()\ns.headers["Authorization"] = f"Bearer {os.environ[\'SHELTER_TOKEN\']}"\nr = s.post("https://api.shelter.example/v1/pets", json={"name": "Nala", "species": "cat"}, timeout=10)\nr.raise_for_status()\nprint(r.status_code, r.headers["Location"], r.json()["id"])', o: '201 /v1/pets/6 6', k: 'code', f: 'client.py' }] },
    { t: 'Consuming from JavaScript', sub: 'fetch, res.ok and AbortSignal',
      body: `<p><code>fetch</code> needs <code>method</code>, <code>headers</code> and a <code>JSON.stringify</code>'d body; it does <b>not</b> throw on 4xx/5xx, so check <code>res.ok</code>. Use <code>AbortSignal.timeout(10000)</code> for timeouts. In browsers, the API must allow your origin via CORS; Axios adds interceptors and throws on non-2xx by default.</p>`,
      analogy: `fetch hands you the envelope <b>even if it contains a rejection letter</b>: open it and check.`,
      hook: `<b>if (!res.ok) throw …</b>`,
      words: ['fetch', 'res.ok', 'JSON.stringify', 'AbortSignal.timeout', 'Axios'],
      flow: { from: 'clients', to: 'api', label: 'FETCH', detail: ['res.ok?'], color: 'blue' }, focus: ['clients', 'api'],
      cmds: [{ c: 'const res = await fetch("https://api.shelter.example/v1/pets/999", { signal: AbortSignal.timeout(10_000) });\nif (!res.ok) {\n  const problem = await res.json();\n  throw new Error(`${res.status} ${problem.title}: ${problem.detail}`);\n}', o: 'Error: 404 Not Found: Pet 999 does not exist.', k: 'code', f: 'client.mjs' }] },
    { t: 'Consuming from n8n', sub: 'HTTP Request node, credentials, pagination',
      body: `<p>Paste a curl command into the HTTP Request node's <b>Import cURL</b> to start; move tokens into <b>Credentials</b> (Header Auth or OAuth2 with client credentials) instead of node fields; enable <b>Pagination</b> for list endpoints; set <b>Retry On Fail</b> only for safe/idempotent calls; and use the <b>Error</b> output to route 4xx/5xx. You can also import an OpenAPI file as a set of nodes or AI agent tools.</p>`,
      analogy: `A <b>universal remote</b>: one node that can talk to any API once configured.`,
      hook: `<b>Import cURL → Credentials → Pagination → Error branch.</b>`,
      words: ['n8n HTTP Request', 'Import cURL', 'Credentials', 'Header Auth', 'OAuth2 credential', 'Retry On Fail'],
      flow: { from: 'dev', to: 'tests', label: 'SAVE', detail: ['collection in Git'], color: 'amber' }, focus: ['dev', 'tests'],
      cmds: [{ c: 'curl -s -X POST https://api.shelter.example/v1/pets \\\n  -H "Authorization: Bearer $SHELTER_TOKEN" \\\n  --json \'{"name":"Nala","species":"cat"}\'', o: '{\n  "id": 6,\n  "name": "Nala",\n  "species": "cat",\n  "age": 0,\n  "adopted": false\n}', k: 'curl' }] }
  ],
  summary: { title: 'You test and consume with confidence', sub: 'assertions · tools · Python · JS · n8n', text: `<p>Assert status, headers and body for the happy path and every error path, keep the tests in Git and run them in CI. When consuming, set timeouts, check status codes explicitly, keep secrets in the environment or credentials store, paginate, and retry only what is safe.</p>` },
  quiz: [
    { q: 'What\'s missing from requests.get(url) in a production script?', a: ['A User-Agent', 'A timeout', 'HTTP/2', 'A body'], c: 1, why: 'Without a timeout, a hung connection can block forever.', w: ['Nice to have.', null, 'Not needed.', 'GET has no body.'] },
    { q: 'Why include negative tests (401, 404, 422)?', a: ['To slow CI down', 'Error behaviour is part of the contract and a common source of bugs and security holes', 'They are required by HTTP', 'They aren\'t useful'], c: 1, why: 'Clients rely on predictable errors; auth checks must be tested.', w: ['No.', null, 'No.', 'They are.'] },
    { q: 'In n8n, where should an API token live?', a: ['In the URL', 'In a Credentials entry used by the HTTP Request node', 'In a Set node', 'In the workflow name'], c: 1, why: 'Credentials are encrypted and not exported with the workflow JSON.', w: ['Leaks in logs.', null, 'Ends up in exports and executions.', 'No.'] },
    { q: 'Supertest calls an Express app…', a: ['Over the internet', 'In-process, without deploying', 'Only in production', 'Through Postman'], c: 1, why: 'Fast, isolated tests of routes and controllers.', w: ['No network needed.', null, 'Tests run before deploys.', 'Separate tools.'] }
  ],
  challenge: {
    task: 'The starter\'s assertions are wrong. Write a test suite with at least 8 passing assertions for the create → read → error flow: assert on status, at least one header (e.g. location, content-type) and body fields, and include negative tests that assert a 4xx (e.g. 401 without a token, 404 for an unknown pet).',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Nala", "species": "cat", "age": 2 }

?? status == 200
?? body.species == dog

###
GET {{base}}/pets/{{id}}

?? status == 201
`,
    hint: `@base = https://api.shelter.example/v1

POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Nala", "species": "cat", "age": 2 }

?? status == 201
?? header location == /v1/pets/6
?? header content-type includes application/json
?? body.species == cat
?? body.id isNumber

###
GET {{base}}/pets/{{id}}

?? status == 200
?? body.age == 2
?? header etag exists

###
POST {{base}}/pets
Content-Type: application/json

{ "name": "Nala", "species": "cat" }

?? status == 401

###
GET {{base}}/pets/999

?? status == 404
?? header content-type includes problem+json
`,
    check: r => { if (H.why(r)) return H.why(r); const as = r.asserts; const f = H.failedAsserts(r); if (f.length) return 'failing assertion: ?? ' + f[0].text + ' (actual ' + f[0].actual + ')';
      if (as.length < 8) return `write at least 8 assertions (you have ${as.length})`; if (!as.some(a => /^header/.test(a.text))) return 'assert on at least one header'; if (!as.some(a => /^body\./.test(a.text))) return 'assert on at least one body field';
      if (!H.ok(r).some(x => x.status >= 400 && x.status < 500 && x.asserts.some(a => a.ok && /^status/.test(a.text)))) return 'add a negative test: a request that returns 4xx with ?? status == 4xx'; return true; } },
  next: `Final lesson: put it all together on <b>AWS</b>: API Gateway, Lambda, DynamoDB and Cognito, then run a production smoke test.`,
  cheat: [['?? status == 201', 'status'], ['?? header location exists', 'headers'], ['?? body.data.length == 2', 'body'], ['requests.post(…, timeout=10)', 'Python'], ['if (!res.ok) throw', 'fetch'], ['newman run collection.json', 'Postman in CI']]
});

/* ============ 16 CAPSTONE ============ */
LESSONS.push({
  id: 'capstone', num: 16, cat: 'cloud', layer: 6, mins: 25, lab: 'http',
  title: 'Capstone: A Production API on AWS', short: 'API Gateway, Lambda, DynamoDB, Cognito + a smoke test',
  overview: `<p>On AWS the Pet Shelter API becomes: a custom domain and <b>AWS WAF</b> in front, <b>Amazon API Gateway</b> with routes, a <b>JWT authorizer</b> backed by <b>Amazon Cognito</b> (client credentials) and throttling, an <b>AWS Lambda</b> handler that validates and returns Problem Details, <b>DynamoDB</b> with conditional writes for ETags and idempotency, and <b>CloudWatch</b> logs, metrics and alarms. Your job in this lab: the <b>post-deploy smoke test</b> that proves everything works end to end.</p>`,
  hook: `<b>"Gateway authenticates, Lambda decides, DynamoDB remembers, tests prove it."</b>`,
  why: `Portfolio proof: this architecture plus an OpenAPI file and a passing .http smoke test is a complete serverless API project you can deploy with SAM or CDK, put on GitHub and explain in Cloud Engineer and Solutions Architect interviews.`,
  scene: AWSAPI_SCENE,
  steps: [
    { t: 'API Gateway', sub: 'HTTP API vs REST API',
      body: `<p><b>HTTP APIs</b> are cheaper and faster, with native JWT authorizers and CORS settings. <b>REST APIs</b> add usage plans and API keys, request validation, caching and direct AWS WAF integration. Both give you routes (<code>GET /v1/pets/{id}</code>), stages, throttling (account default 10,000 requests/s with a 5,000 burst) and custom domains with ACM certificates. You can import your OpenAPI file to create the routes.</p>`,
      analogy: `The <b>front desk</b>: checks IDs, directs visitors, turns people away when it's too busy.`,
      hook: `<b>HTTP API: cheap + JWT. REST API: usage plans + WAF + validation.</b>`,
      words: ['API Gateway', 'HTTP API', 'REST API', 'stage', 'throttling', 'usage plan', 'custom domain'],
      flow: { from: 'waf', to: 'apigw', label: 'ROUTE', detail: ['POST /v1/pets'], color: 'purple' }, focus: ['client', 'waf', 'apigw'],
      cmds: [{ c: 'aws apigatewayv2 import-api --body fileb://openapi.yaml --query "{id:ApiId,endpoint:ApiEndpoint}"', o: '{\n    "id": "a1b2c3d4",\n    "endpoint": "https://a1b2c3d4.execute-api.ap-southeast-1.amazonaws.com"\n}', k: 'cli' }] },
    { t: 'Lambda handler', sub: 'Event in, response out',
      body: `<p>With proxy integration, API Gateway passes method, path, headers, query and body as an <b>event</b>; your handler returns <code>{statusCode, headers, body}</code>. Validate input, map errors to Problem Details, log one structured line per request with the request id, and keep the handler stateless so Lambda can scale it out. Mind the 29-second default integration timeout.</p>`,
      analogy: `A <b>chef on call</b>: gets the ticket, cooks one dish, hands it back.`,
      hook: `<b>Return statusCode, headers, body.</b>`,
      words: ['proxy integration', 'event', 'handler', 'statusCode', 'cold start', 'structured logging'],
      flow: { from: 'apigw', to: 'lambda', label: 'INVOKE', detail: ['event → handler'], color: 'amber' }, focus: ['apigw', 'lambda'],
      cmds: [{ c: 'import json\ndef handler(event, context):\n    if event["routeKey"] == "GET /v1/pets/{id}":\n        pet = table.get_item(Key={"id": int(event["pathParameters"]["id"])}).get("Item")\n        if not pet:\n            return {"statusCode": 404, "headers": {"Content-Type": "application/problem+json"},\n                    "body": json.dumps({"title": "Not Found", "status": 404})}\n        return {"statusCode": 200, "headers": {"Content-Type": "application/json"}, "body": json.dumps(pet, default=int)}', o: '', k: 'code', f: 'handler.py' }] },
    { t: 'DynamoDB conditional writes', sub: 'ETags and idempotency in the database',
      body: `<p>Store a <code>version</code> on each item and update with <code>ConditionExpression: version = :expected</code>; a <code>ConditionalCheckFailedException</code> becomes <b>412</b>. Idempotency keys go in a table with a TTL, written with <code>attribute_not_exists(pk)</code> so only the first request wins (AWS Lambda Powertools has an idempotency utility that does this for you).</p>`,
      analogy: `<b>"Only change it if it's still version 3"</b>, enforced by the filing cabinet itself.`,
      hook: `<b>ConditionExpression → 412 / idempotency.</b>`,
      words: ['DynamoDB', 'ConditionExpression', 'ConditionalCheckFailedException', 'TTL', 'Powertools idempotency'],
      flow: { from: 'lambda', to: 'ddb', label: 'PUT IF', detail: ['version = :v'], color: 'green' }, focus: ['lambda', 'ddb'],
      cmds: [{ c: 'aws dynamodb update-item --table-name pets --key \'{"id":{"N":"2"}}\' \\\n  --update-expression "SET age = :a, version = version + :one" \\\n  --condition-expression "version = :v" \\\n  --expression-attribute-values \'{":a":{"N":"6"},":one":{"N":"1"},":v":{"N":"3"}}\'', o: 'An error occurred (ConditionalCheckFailedException) when calling the UpdateItem operation: The conditional request failed', k: 'err' }] },
    { t: 'Identity, protection, observability', sub: 'Cognito, WAF, CloudWatch',
      body: `<p><b>Cognito</b> issues client-credentials tokens with resource-server scopes (<code>pets/write</code>); the API Gateway JWT authorizer checks issuer, audience and scopes before Lambda runs. <b>AWS WAF</b> (on a REST API or a CloudFront distribution) adds managed rules and rate-based rules. <b>CloudWatch</b> collects access logs, 4xx/5xx and latency metrics; alarm on the 5xx rate and p99 latency. Secrets live in <b>Secrets Manager</b>.</p>`,
      analogy: `Passport office, security guard and <b>CCTV</b>.`,
      hook: `<b>Authorizer before Lambda; alarms on 5xx.</b>`,
      words: ['Cognito', 'resource server', 'JWT authorizer', 'AWS WAF', 'CloudWatch alarms', 'Secrets Manager'],
      flow: { from: 'cognito', to: 'apigw', label: 'JWT', detail: ['scope pets/write'], color: 'teal' }, focus: ['cognito', 'apigw', 'cw'],
      cmds: [{ c: 'aws cloudwatch put-metric-alarm --alarm-name pets-api-5xx --namespace AWS/ApiGateway --metric-name 5xx \\\n  --dimensions Name=ApiId,Value=a1b2c3d4 --statistic Sum --period 300 --threshold 5 \\\n  --comparison-operator GreaterThanThreshold --evaluation-periods 1 --alarm-actions arn:aws:sns:ap-southeast-1:123456789012:oncall', o: '', k: 'cli' }] },
    { t: 'Ship it', sub: 'Your turn: the smoke test',
      body: `<p>After each deploy, a <b>smoke test</b> runs the critical path against the live API and fails the pipeline if anything is off. Open the <b>API Lab</b> and write it: get an OAuth token from the environment, create a pet with an idempotency key, revalidate it (304), update it safely with If-Match, delete it, and confirm it's gone. Use HTTP/2, at least 10 assertions, zero findings.</p>`,
      analogy: `The <b>final walk-through</b> before opening the doors.`,
      hook: `<b>Critical path, asserted, after every deploy.</b>`,
      words: ['smoke test', 'critical path', 'post-deploy check', 'CI/CD'],
      flow: { from: 'client', to: 'apigw', label: 'LIVE', detail: ['all assertions ✓'], color: 'green' }, focus: ['client', 'apigw', 'lambda', 'ddb'],
      cmds: [{ c: 'httpyac send smoke.http --all --env prod', o: '✓ token issued\n✓ pet created (201) · replayed (201)\n✓ 304 on revalidation\n✓ PATCH with If-Match (200)\n✓ DELETE (204) → 404\n12 passed, 0 failed', k: 'cli' }] }
  ],
  summary: { title: 'You built and verified a production API', sub: 'gateway · Lambda · DynamoDB · Cognito · tests', text: `<p>API Gateway routes and throttles, a JWT authorizer backed by Cognito checks scopes before any code runs, Lambda validates and answers with proper codes and Problem Details, DynamoDB conditional writes implement ETags and idempotency, WAF and CloudWatch protect and observe it, and an OpenAPI file plus a smoke test keep it honest.</p>` },
  quiz: [
    { q: 'Which API Gateway type has native JWT authorizers and is cheapest?', a: ['REST API', 'HTTP API', 'WebSocket API', 'Classic ELB'], c: 1, why: 'HTTP APIs are lower cost with built-in JWT authorizers.', w: ['Uses Lambda/Cognito authorizers; more features, higher cost.', null, 'For two-way messaging.', 'Not API Gateway.'] },
    { q: 'How do you return 412 on a stale ETag with DynamoDB?', a: ['Scan the table', 'Conditional update on a version attribute; map ConditionalCheckFailedException to 412', 'Use a GSI', 'It isn\'t possible'], c: 1, why: 'The database enforces the precondition atomically.', w: ['Slow and racy.', null, 'Unrelated.', 'It is.'] },
    { q: 'Where should the API verify the JWT so invalid calls never reach Lambda?', a: ['In DynamoDB', 'In an API Gateway JWT/Cognito authorizer', 'In CloudWatch', 'In the client'], c: 1, why: 'Reject unauthenticated calls at the edge: cheaper and safer.', w: ['No.', null, 'No.', 'Never trust the client.'] },
    { q: 'What is a post-deploy smoke test?', a: ['A load test with millions of requests', 'A short run of the critical path against the live environment that fails the pipeline if broken', 'A security scan of the code', 'Manual clicking'], c: 1, why: 'Quick confidence that the deploy works end to end.', w: ['That\'s load testing.', null, 'That\'s SAST.', 'Automate it.'] }
  ],
  challenge: {
    task: 'Write the production smoke test, all over HTTP/2: get a client-credentials token (secrets from {{$env …}}, scope pets:read pets:write), create a pet with an Idempotency-Key and send the same request again (replayed), revalidate it with If-None-Match (304), PATCH it with If-Match (200), DELETE it (204) and confirm a 404. At least 10 passing assertions, zero findings.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/auth/token
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id=shelter-app&client_secret=s3cr3t-demo&scope=pets:write

###
POST {{base}}/pets
Authorization: Bearer {{access_token}}
Content-Type: application/json

{ "name": "Smoke", "species": "dog" }

?? status == 201
`,
    hint: `@base = https://api.shelter.example/v1
@key = 2c4f8a6e-1b3d-4e5f-8a7b-9c0d1e2f3a4b

POST {{base}}/auth/token HTTP/2
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id={{$env CLIENT_ID}}&client_secret={{$env CLIENT_SECRET}}&scope=pets:read pets:write

?? status == 200
?? body.scope includes pets:write

###
POST {{base}}/pets HTTP/2
Authorization: Bearer {{access_token}}
Content-Type: application/json
Idempotency-Key: {{key}}

{ "name": "Smoke", "species": "dog", "age": 1 }

?? status == 201
?? header location exists

###
POST {{base}}/pets HTTP/2
Authorization: Bearer {{access_token}}
Content-Type: application/json
Idempotency-Key: {{key}}

{ "name": "Smoke", "species": "dog", "age": 1 }

?? header idempotent-replayed == true

###
GET {{base}}/pets/{{id}} HTTP/2

?? status == 200

###
GET {{base}}/pets/{{id}} HTTP/2
If-None-Match: {{etag}}

?? status == 304

###
PATCH {{base}}/pets/{{id}} HTTP/2
Authorization: Bearer {{access_token}}
Content-Type: application/json
If-Match: {{etag}}

{ "adopted": true }

?? status == 200
?? body.adopted == true

###
DELETE {{base}}/pets/{{id}} HTTP/2
Authorization: Bearer {{access_token}}

?? status == 204

###
GET {{base}}/pets/{{id}} HTTP/2

?? status == 404
`,
    check: r => { if (H.why(r)) return H.why(r); if (!H.find(r, 'POST', /\/v1\/auth\/token$/, 200)) return 'get a token from POST /v1/auth/token (client credentials)';
      const posts = H.all(r, 'POST', /^\/v1\/pets$/); const c = posts.find(x => x.status === 201 && /^Bearer ey/.test(H.hdr(x, 'Authorization', 'req') || '') && H.hdr(x, 'Idempotency-Key', 'req')); if (!c) return 'create the pet with the OAuth token and an Idempotency-Key';
      if (!posts.some(x => H.hdr(x, 'Idempotent-Replayed') === 'true')) return 'send the same create again with the same key: it must be replayed'; const id = c.json.id, re = new RegExp('^/v1/pets/' + id + '$');
      if (!H.ok(r).some(x => re.test(H.pathOf(x)) && x.status === 304)) return 'revalidate the new pet with If-None-Match: {{etag}} → 304'; if (!H.ok(r).some(x => x.method === 'PATCH' && re.test(H.pathOf(x)) && x.status === 200 && H.hdr(x, 'If-Match', 'req'))) return 'PATCH it with If-Match: {{etag}} → 200';
      const d = H.ok(r).find(x => x.method === 'DELETE' && re.test(H.pathOf(x)) && x.status === 204); if (!d) return 'DELETE it → 204'; if (!H.ok(r).some(x => x.i > d.i && re.test(H.pathOf(x)) && x.status === 404)) return 'confirm it is gone: GET → 404';
      if (H.ok(r).some(x => x.version !== 'HTTP/2')) return 'send every request over HTTP/2'; const f = H.failedAsserts(r); if (f.length) return 'failing assertion: ?? ' + f[0].text + ' (actual ' + f[0].actual + ')';
      if (r.asserts.length < 10) return `at least 10 assertions (you have ${r.asserts.length})`; if (r.findings.length) return `${r.findings.length} finding(s) left: ${r.findings[0].msg}`; return true; } },
  next: `🎉 You finished <b>HTTP & API Explorer</b>. Build the capstone for real with AWS SAM or CDK (API Gateway + Lambda + DynamoDB + Cognito), publish the OpenAPI file and the .http smoke test in a GitHub repo, and you have a serverless API portfolio project that covers HTTP, REST design, security and AWS.`,
  cheat: [['aws apigatewayv2 import-api --body fileb://openapi.yaml', 'routes from the spec'], ['return {statusCode, headers, body}', 'Lambda proxy'], ['ConditionExpression version = :v → 412', 'ETags in DynamoDB'], ['Cognito + JWT authorizer', 'auth at the edge'], ['5xx + latency alarms', 'observability'], ['httpyac send smoke.http --all', 'post-deploy test']]
});
