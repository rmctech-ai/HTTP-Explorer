window.REST_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'Client', sub: 'web · mobile · n8n' },
  { id: 'routes', x: 300, y: 250, icon: 'list', label: 'Routes', sub: '/v1/pets · /v1/pets/{id}' },
  { id: 'ctrl', x: 510, y: 110, icon: 'func', label: 'Controller', sub: 'parse · validate' },
  { id: 'model', x: 510, y: 390, icon: 'blueprint', label: 'Model', sub: 'Pet schema' },
  { id: 'db', x: 760, y: 250, icon: 'disk', label: 'Database', sub: 'pets' }
], edges: [{ a: 'client', b: 'routes' }, { a: 'routes', b: 'ctrl' }, { a: 'ctrl', b: 'model' }, { a: 'model', b: 'db' }, { a: 'ctrl', b: 'db' }] };
window.ERR_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'Client', sub: 'sends JSON' },
  { id: 'parse', x: 300, y: 110, icon: 'json', label: 'Parse', sub: '400 if broken' },
  { id: 'validate', x: 520, y: 110, icon: 'shield', label: 'Validate', sub: '422 if invalid' },
  { id: 'logic', x: 740, y: 110, icon: 'func', label: 'Business rules', sub: '409 on conflict' },
  { id: 'problem', x: 520, y: 390, icon: 'file', label: 'Problem Details', sub: 'application/problem+json' }
], edges: [{ a: 'client', b: 'parse' }, { a: 'parse', b: 'validate' }, { a: 'validate', b: 'logic' }, { a: 'parse', b: 'problem' }, { a: 'validate', b: 'problem' }, { a: 'logic', b: 'problem' }, { a: 'problem', b: 'client' }] };
window.PAGE_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'Client', sub: 'loops pages' },
  { id: 'p1', x: 330, y: 100, icon: 'list', label: 'Page 1', sub: 'limit=2 → next_cursor' },
  { id: 'p2', x: 550, y: 100, icon: 'list', label: 'Page 2', sub: 'cursor=eyJvIjoyfQ' },
  { id: 'p3', x: 770, y: 100, icon: 'list', label: 'Page 3', sub: 'next_cursor: null' },
  { id: 'v1', x: 440, y: 390, icon: 'api', label: '/v1/pets', sub: 'stable contract' },
  { id: 'v2', x: 700, y: 390, icon: 'api', label: '/v2/pets', sub: 'breaking changes' }
], edges: [{ a: 'client', b: 'p1' }, { a: 'p1', b: 'p2' }, { a: 'p2', b: 'p3' }, { a: 'client', b: 'v1' }, { a: 'v1', b: 'v2' }] };
window.RETRY_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'robot', label: 'Automation', sub: 'retries on timeout' },
  { id: 'net', x: 320, y: 250, icon: 'cloud', label: 'Network', sub: 'timeouts happen' },
  { id: 'api', x: 550, y: 250, icon: 'api', label: 'API', sub: 'checks Idempotency-Key' },
  { id: 'store', x: 780, y: 110, icon: 'vault', label: 'Key store', sub: 'key → saved response' },
  { id: 'db', x: 780, y: 390, icon: 'disk', label: 'Orders / pets', sub: 'created once' }
], edges: [{ a: 'client', b: 'net' }, { a: 'net', b: 'api' }, { a: 'api', b: 'store' }, { a: 'api', b: 'db' }] };
window.HOOK_SCENE = { type: 'graph', nodes: [
  { id: 'api', x: 110, y: 250, icon: 'api', label: 'Shelter API', sub: 'event happens' },
  { id: 'queue', x: 340, y: 110, icon: 'pipe', label: 'Event queue', sub: 'pet.created' },
  { id: 'sign', x: 340, y: 390, icon: 'key', label: 'HMAC signature', sub: 'whsec_… secret' },
  { id: 'n8n', x: 600, y: 250, icon: 'robot', label: 'Your webhook', sub: 'n8n / Lambda URL' },
  { id: 'crm', x: 820, y: 250, icon: 'users', label: 'CRM', sub: 'GHL · HubSpot' }
], edges: [{ a: 'api', b: 'queue' }, { a: 'api', b: 'sign' }, { a: 'queue', b: 'n8n' }, { a: 'sign', b: 'n8n' }, { a: 'n8n', b: 'crm' }] };

/* ============ 07 REST & CRUD ============ */
LESSONS.push({
  id: 'rest-crud', num: 7, cat: 'rest', layer: 3, mins: 16, lab: 'http',
  title: 'REST Resources & CRUD', short: 'Nouns, URLs and the full lifecycle',
  overview: `<p><b>REST</b> is a style for designing APIs around <b>resources</b> (pets, invoices, contacts) identified by URLs, manipulated with the standard HTTP methods, and transferred as <b>representations</b> (usually JSON). A good REST API is predictable: <code>/v1/pets</code> is the collection, <code>/v1/pets/6</code> one item, and the method says what happens. Inside the server a typical layout is routes → controllers → models → database.</p>`,
  hook: `<b>"Plural nouns in the URL, verbs in the method."</b>`,
  why: `Most SaaS APIs you integrate (HubSpot, GoHighLevel, Stripe, AWS service APIs over HTTPS) follow REST conventions. Recognising the pattern means you can use a new API in minutes, and design your own that others enjoy using.`,
  scene: REST_SCENE,
  steps: [
    { t: 'REST principles', sub: 'The constraints in plain words',
      body: `<p><b>Client–server</b> separation; <b>stateless</b> requests; responses say whether they're <b>cacheable</b>; a <b>uniform interface</b> (resources + standard methods + representations); and a <b>layered system</b>, so load balancers, CDNs and gateways can sit in between without the client noticing. REST is a style, not a standard: "RESTful" APIs follow it to different degrees.</p>`,
      analogy: `A <b>library</b>: every book has a shelf number, and the same few actions (borrow, return, renew) work for all of them.`,
      hook: `<b>Resources + standard methods + representations.</b>`,
      words: ['REST', 'resource', 'representation', 'uniform interface', 'stateless', 'layered system'],
      flow: { from: 'client', to: 'routes', label: 'URI', detail: ['/v1/pets/6'], color: 'purple' }, focus: ['client', 'routes'],
      cmds: [{ c: 'curl -s https://api.shelter.example/', o: '{\n  "name": "Pet Shelter API",\n  "docs": "https://api.shelter.example/docs",\n  "versions": ["/v1", "/v2"]\n}', k: 'curl' }] },
    { t: 'Designing URLs', sub: 'Collections, items, nesting',
      body: `<p>Use <b>plural nouns</b>: <code>/pets</code>, <code>/pets/{id}</code>. Nest only for true ownership: <code>/users/1/adoptions</code>. Avoid verbs in paths (<code>/getPets</code>, <code>/createPet</code>); when you need an action that isn't CRUD, model it as a sub-resource (<code>POST /pets/6/adoptions</code>). Use lowercase and hyphens, and filter with query parameters, not new paths.</p>`,
      analogy: `<b>Folders and files</b>, not instructions written on the folder.`,
      hook: `<b>/pets ✓  /getAllPets ✗</b>`,
      words: ['collection', 'item', 'path parameter', 'nested resource', 'kebab-case'],
      flow: { from: 'routes', to: 'ctrl', label: 'MATCH', detail: ['GET /pets/{id}'], color: 'blue' }, focus: ['routes', 'ctrl'],
      cmds: [{ c: '// Express (Node.js) routes for the same API\nrouter.get("/pets", listPets);\nrouter.post("/pets", createPet);\nrouter.get("/pets/:id", getPet);\nrouter.patch("/pets/:id", updatePet);\nrouter.delete("/pets/:id", deletePet);', o: '', k: 'code', f: 'routes/pets.js' }] },
    { t: 'Create and read', sub: 'POST → 201 + Location',
      body: `<p><code>POST /v1/pets</code> with a JSON body creates a pet; the server assigns the <code>id</code>, answers <b>201 Created</b>, puts the new URL in <code>Location</code> and returns the full representation (so the client needn't GET it again). <code>GET /v1/pets/6</code> reads it back.</p>`,
      analogy: `Handing in a form and getting a <b>receipt with a reference number</b>.`,
      hook: `<b>Server picks the id.</b>`,
      words: ['POST', '201 Created', 'Location', 'server-assigned id'],
      flow: { from: 'ctrl', to: 'db', label: 'INSERT', detail: ['id 6'], color: 'green' }, focus: ['ctrl', 'model', 'db'],
      cmds: [{ c: 'POST https://api.shelter.example/v1/pets\nAuthorization: Bearer demo-token\nContent-Type: application/json\n\n{ "name": "Nala", "species": "cat", "age": 2 }', o: 'HTTP/1.1 201 Created\nLocation: /v1/pets/6\nETag: "c3b1e8f02a9d7c44"\n\n{ "id": 6, "name": "Nala", "species": "cat", "age": 2, "adopted": false }', k: 'http', f: 'requests.http' }] },
    { t: 'Update and delete', sub: 'PUT, PATCH, DELETE',
      body: `<p><b>PUT</b> sends the complete new pet (missing fields are an error here, because PUT means replace). <b>PATCH</b> sends only what changes (<code>{"adopted": true}</code>). <b>DELETE</b> returns <b>204</b>; a GET afterwards returns <b>404</b>. Many APIs <b>soft-delete</b> (mark as deleted) to keep history.</p>`,
      analogy: `PUT is <b>reprinting the whole page</b>; PATCH is <b>correcting one word</b>.`,
      hook: `<b>PUT = whole thing. PATCH = the diff.</b>`,
      words: ['PUT', 'PATCH', 'merge patch', 'DELETE', '204', 'soft delete'],
      flow: { from: 'model', to: 'db', label: 'UPDATE', detail: ['adopted=true'], color: 'amber' }, focus: ['model', 'db'],
      cmds: [{ c: 'curl -s -X PUT https://api.shelter.example/v1/pets/6 -H "Authorization: Bearer demo-token" --json \'{"name":"Nala"}\'', o: '{\n  "title": "Validation Failed",\n  "status": 422,\n  "detail": "PUT replaces the whole pet: send name, species, age and adopted.",\n  "errors": [ { "field": "species", "message": "is required" }, … ]\n}', k: 'err' }] },
    { t: 'Inside the server', sub: 'Routes → controllers → models',
      body: `<p>The freeCodeCamp-style layering keeps each part simple: <b>routes</b> map method + path to a function; <b>controllers</b> parse the request and pick the status code; <b>models</b> validate and talk to the database. In AWS the same layers become API Gateway routes → a Lambda handler → DynamoDB. Testing each layer separately is what makes the API safe to change.</p>`,
      analogy: `A <b>restaurant</b>: host seats you (route), waiter takes the order (controller), kitchen cooks (model/db).`,
      hook: `<b>Route · controller · model · data.</b>`,
      words: ['router', 'controller', 'model', 'layered architecture', 'Lambda handler'],
      flow: { from: 'routes', to: 'ctrl', label: 'CALL', detail: ['createPet(req, res)'], color: 'teal' }, focus: ['routes', 'ctrl', 'model', 'db'],
      cmds: [{ c: 'export async function createPet(req, res) {\n  const errors = validatePet(req.body);\n  if (errors.length) return res.status(422).type("application/problem+json").json({ title: "Validation Failed", errors });\n  const pet = await Pets.insert(req.body);\n  res.status(201).location(`/v1/pets/${pet.id}`).json(pet);\n}', o: '', k: 'code', f: 'controllers/pets.js' }] }
  ],
  summary: { title: 'You can design and drive a REST API', sub: 'resources · URLs · CRUD · layers', text: `<p>Model resources as plural nouns, use HTTP methods as verbs, and return proper codes: 201 + Location on create, 200 on read/update, 204 on delete, 404 afterwards. PUT replaces, PATCH edits. Inside, keep routes, controllers and models separate.</p>` },
  quiz: [
    { q: 'Which URL design is RESTful?', a: ['POST /createPet', 'GET /pets/6', 'GET /getPetById?id=6', 'POST /pets/delete/6'], c: 1, why: 'Noun-based path, method as the verb.', w: ['Verb in the path.', null, 'Verb in the path.', 'Use DELETE /pets/6.'] },
    { q: 'What should a successful create return?', a: ['200 and nothing', '201 with Location and the created resource', '204', '302 to the list'], c: 1, why: 'Tells the client the new URL and avoids an extra GET.', w: ['Not informative.', null, 'There is something to return.', 'Not a redirect.'] },
    { q: 'PUT /pets/6 with only {"age": 4}. In a strict API…', a: ['Only age changes', 'Rejected (422): PUT must send the whole resource', 'Pet 6 is deleted', 'A new pet is created'], c: 1, why: 'PUT replaces; use PATCH for partial updates.', w: ['That\'s PATCH behaviour.', null, 'No.', 'Not without upsert semantics.'] },
    { q: 'Who should assign the id of a new pet?', a: ['The client', 'The server', 'The CDN', 'DNS'], c: 1, why: 'Avoids collisions and spoofing; the client learns it from Location/body.', w: ['Clients could collide or overwrite.', null, 'No.', 'No.'] }
  ],
  challenge: {
    task: 'Run the full lifecycle of a new pet: POST → 201 (with Location), GET it, PATCH it (adopted: true), DELETE it (204), and GET it again (404). Use {{id}}, which is filled in after the 201.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/pet
Content-Type: application/json

{ "name": "Biscuit", "species": "dog", "age": 1 }
`,
    hint: `@base = https://api.shelter.example/v1
@auth = Bearer demo-token

POST {{base}}/pets
Authorization: {{auth}}
Content-Type: application/json

{ "name": "Biscuit", "species": "dog", "age": 1 }

?? status == 201
?? header location exists

###
GET {{base}}/pets/{{id}}

?? body.name == Biscuit

###
PATCH {{base}}/pets/{{id}}
Authorization: {{auth}}
Content-Type: application/json

{ "adopted": true }

?? body.adopted == true

###
DELETE {{base}}/pets/{{id}}
Authorization: {{auth}}

?? status == 204

###
GET {{base}}/pets/{{id}}

?? status == 404
`,
    check: r => { if (H.why(r)) return H.why(r); const c = H.find(r, 'POST', /^\/v1\/pets$/, 201); if (!c) return 'create a pet: POST /v1/pets (plural, with Authorization: Bearer demo-token) → 201'; const id = c.json.id, re = new RegExp('^/v1/pets/' + id + '$');
      if (!H.ok(r).some(x => x.method === 'GET' && re.test(H.pathOf(x)) && x.status === 200)) return `GET /v1/pets/${id} → 200`; if (!H.ok(r).some(x => (x.method === 'PATCH' || x.method === 'PUT') && re.test(H.pathOf(x)) && x.status === 200)) return `update it with PATCH /v1/pets/${id} → 200`;
      const d = H.ok(r).find(x => x.method === 'DELETE' && re.test(H.pathOf(x)) && x.status === 204); if (!d) return `DELETE /v1/pets/${id} → 204`; if (!H.ok(r).some(x => x.method === 'GET' && re.test(H.pathOf(x)) && x.status === 404 && x.i > d.i)) return 'GET it once more after deleting → 404'; return true; } },
  next: `Clients send bad data all the time. Next: <b>validation and error responses</b> people can actually act on.`,
  cheat: [['GET /pets · POST /pets', 'collection'], ['GET · PUT · PATCH · DELETE /pets/{id}', 'item'], ['201 + Location', 'created'], ['204 then 404', 'deleted'], ['routes → controllers → models', 'server layers'], ['POST /pets/{id}/adoptions', 'actions as sub-resources']]
});

/* ============ 08 VALIDATION & ERRORS ============ */
LESSONS.push({
  id: 'errors', num: 8, cat: 'rest', layer: 3, mins: 14, lab: 'http',
  title: 'JSON, Validation & Errors', short: '400 vs 422, Problem Details',
  overview: `<p>Every API must decide what to do with bad input. Broken JSON is a <b>400 Bad Request</b>; well-formed JSON with invalid values is a <b>422 Unprocessable Content</b>; a valid request that clashes with current data is a <b>409 Conflict</b>. The body should explain it in a standard shape: <b>Problem Details</b> (RFC 9457, <code>application/problem+json</code>) with <code>type</code>, <code>title</code>, <code>status</code>, <code>detail</code> and per-field <code>errors</code>.</p>`,
  hook: `<b>"Can't parse: 400. Parsed but wrong: 422. Clashes: 409."</b>`,
  why: `Good errors save hours of support and debugging. Your n8n flows and AI agents can branch on a machine-readable error instead of guessing from a string, and validation at the edge is your first security control.`,
  scene: ERR_SCENE,
  steps: [
    { t: 'JSON in one minute', sub: 'Objects, arrays, six types',
      body: `<p>JSON has objects <code>{}</code>, arrays <code>[]</code>, strings (double quotes only), numbers, <code>true</code>/<code>false</code> and <code>null</code>. No comments, no trailing commas, no single quotes. <code>"3"</code> and <code>3</code> are different types: <code>"age": "three"</code> is a string, not a number.</p>`,
      analogy: `A <b>strict form</b>: boxes must be filled in exactly the expected way.`,
      hook: `<b>Double quotes, no trailing commas.</b>`,
      words: ['JSON', 'object', 'array', 'string', 'number', 'boolean', 'null'],
      flow: { from: 'client', to: 'parse', label: 'JSON', detail: ['{ "age": 3 }'], color: 'purple' }, focus: ['client', 'parse'],
      cmds: [{ c: 'echo \'{"name": "Rex", "age": 3,}\' | python3 -m json.tool', o: 'Illegal trailing comma before end of object: line 1 column 26 (char 25)', k: 'err' }] },
    { t: '400 vs 422', sub: 'Syntax vs semantics',
      body: `<p>If the body can't be parsed, answer <b>400</b> ("Malformed JSON"). If it parses but breaks rules (missing <code>species</code>, <code>age</code> must be 0–30, unknown fields), answer <b>422</b> and list <i>every</i> problem at once, so the client can fix them in one go instead of playing whack-a-mole.</p>`,
      analogy: `400: <b>the form is torn</b>. 422: the form is fine but <b>you wrote your birth year in the name box</b>.`,
      hook: `<b>Report all field errors at once.</b>`,
      words: ['400 Bad Request', '422 Unprocessable Content', 'validation', 'field errors'],
      flow: { from: 'validate', to: 'problem', label: '422', detail: ['3 field errors'], color: 'red' }, focus: ['parse', 'validate', 'problem'],
      cmds: [{ c: 'POST https://api.shelter.example/v1/pets\nAuthorization: Bearer demo-token\nContent-Type: application/json\n\n{ "name": "Rex", "species": "dinosaur", "age": "three" }', o: 'HTTP/1.1 422 Unprocessable Content\nContent-Type: application/problem+json\n\n{\n  "title": "Validation Failed",\n  "status": 422,\n  "errors": [\n    { "field": "species", "message": "must be one of cat, dog, rabbit, bird" },\n    { "field": "age", "message": "must be an integer from 0 to 30" }\n  ]\n}', k: 'http', f: 'requests.http' }] },
    { t: 'Problem Details', sub: 'One error format for everything',
      body: `<p>RFC 9457 defines <code>application/problem+json</code>: <code>type</code> (a URL identifying the error kind), <code>title</code> (short, stable), <code>status</code>, <code>detail</code> (this occurrence), <code>instance</code>, plus your own fields like <code>errors</code>. Clients branch on <code>type</code>, humans read <code>detail</code>. Never include stack traces or SQL in error bodies.</p>`,
      analogy: `A <b>standard incident report form</b>: every department fills in the same boxes.`,
      hook: `<b>Branch on type; show detail.</b>`,
      words: ['Problem Details', 'RFC 9457', 'application/problem+json', 'type', 'title', 'detail'],
      flow: { from: 'problem', to: 'client', label: 'PROBLEM', detail: ['type · title · status · detail'], color: 'amber' }, focus: ['problem', 'client'],
      cmds: [{ c: 'curl -s https://api.shelter.example/v1/pets/abc', o: '{\n  "type": "https://api.shelter.example/problems/invalid-parameter",\n  "title": "Invalid Parameter",\n  "status": 400,\n  "detail": "Pet id must be an integer (got \\"abc\\")."\n}', k: 'curl' }] },
    { t: 'Reject unknown fields', sub: 'Mass assignment protection',
      body: `<p>If a client sends <code>"id": 99</code> or <code>"role": "admin"</code> and your code blindly copies the body into the database, attackers can set fields they shouldn't. Validate against an <b>allow-list</b> schema: accept known fields, reject (or at least ignore) everything else. Read-only fields like <code>id</code> come from the server.</p>`,
      analogy: `A form clerk who <b>ignores anything written outside the boxes</b>.`,
      hook: `<b>Allow-list fields; never trust the body.</b>`,
      words: ['mass assignment', 'allow-list', 'read-only field', 'schema validation', 'additionalProperties'],
      flow: { from: 'validate', to: 'logic', label: 'CLEAN', detail: ['only name, species, age, adopted'], color: 'green' }, focus: ['validate', 'logic'],
      cmds: [{ c: 'curl -s -X POST https://api.shelter.example/v1/pets -H "Authorization: Bearer demo-token" --json \'{"id":99,"name":"Rex","species":"dog"}\' | jq -c .errors', o: '[{"field":"id","message":"id is assigned by the server and is read-only"}]', k: 'err' }] },
    { t: '409 Conflict', sub: 'Valid request, clashing state',
      body: `<p>Some requests are fine in isolation but conflict with what's stored: a duplicate unique value, adopting an already adopted pet, deleting a customer with open invoices. That's <b>409 Conflict</b>; explain what conflicts and how to resolve it.</p>`,
      analogy: `Booking a seat that <b>someone else just took</b>.`,
      hook: `<b>409 = the data says no.</b>`,
      words: ['409 Conflict', 'unique constraint', 'business rule', 'state'],
      flow: { from: 'logic', to: 'problem', label: '409', detail: ['cat Milo exists'], color: 'red' }, focus: ['logic', 'problem'],
      cmds: [{ c: 'curl -s -X POST https://api.shelter.example/v1/pets -H "Authorization: Bearer demo-token" --json \'{"name":"Milo","species":"cat"}\' | jq -r .detail', o: 'A cat named Milo already exists.', k: 'err' }] }
  ],
  summary: { title: 'Errors people can act on', sub: '400 · 422 · 409 · Problem Details', text: `<p>Parse errors are 400; rule violations are 422 with every field error listed; state clashes are 409. Return them all as application/problem+json with a stable type and a helpful detail, validate against an allow-list, and never leak internals.</p>` },
  quiz: [
    { q: '{"name": "Rex", "age": 3,} returns…', a: ['422', '400', '201', '409'], c: 1, why: 'Trailing comma = invalid JSON = 400.', w: ['It can\'t even be parsed.', null, 'No.', 'No.'] },
    { q: '{"name": "Rex", "species": "dinosaur"} returns…', a: ['400', '422', '404', '500'], c: 1, why: 'Valid JSON, invalid value.', w: ['It parses fine.', null, 'The endpoint exists.', 'Not a server error.'] },
    { q: 'Why reject unknown fields like "role": "admin"?', a: ['To save bandwidth', 'To prevent mass assignment of fields the client must not control', 'JSON requires it', 'For caching'], c: 1, why: 'Blindly copying input lets attackers set privileged fields.', w: ['Not the reason.', null, 'No.', 'No.'] },
    { q: 'What should clients branch on in a Problem Details response?', a: ['detail', 'type (and status)', 'The English title text', 'Content-Length'], c: 1, why: 'type is stable and machine-readable; detail is for humans and may vary.', w: ['Human text changes.', null, 'Titles may be localised.', 'Irrelevant.'] }
  ],
  challenge: {
    task: 'Write a tiny validation test: keep the invalid request but assert it gets 422 with at least 2 field errors and a problem+json Content-Type, then add a corrected request that returns 201 for a 4-year-old dog named Rex. All assertions must pass.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "id": 99, "name": "Rex", "species": "dinosaur", "age": "three" }
`,
    hint: `@base = https://api.shelter.example/v1

POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "id": 99, "name": "Rex", "species": "dinosaur", "age": "three" }

?? status == 422
?? header content-type includes problem+json
?? body.errors.length >= 2

###
POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Rex", "species": "dog", "age": 4 }

?? status == 201
?? body.species == dog
`,
    check: r => { if (H.why(r)) return H.why(r); const bad = H.find(r, 'POST', /^\/v1\/pets$/, 422); if (!bad) return 'keep one invalid POST that returns 422';
      if (!(bad.asserts || []).some(a => a.ok && /^status/.test(a.text))) return 'add "?? status == 422" under the invalid request'; if (!(bad.asserts || []).some(a => a.ok && /errors/.test(a.text))) return 'assert on the field errors, e.g. ?? body.errors.length >= 2';
      const good = H.ok(r).find(x => x.status === 201 && x.json && x.json.name === 'Rex' && x.json.species === 'dog' && x.json.age === 4); if (!good) return 'add a valid POST for Rex the 4-year-old dog → 201';
      const f = H.failedAsserts(r); if (f.length) return 'failing assertion: ?? ' + f[0].text + ' (actual ' + f[0].actual + ')'; return true; } },
  next: `Real collections have thousands of items. Next: <b>pagination, filtering, sorting and versioning</b>.`,
  cheat: [['400 Malformed JSON', 'can\'t parse'], ['422 + errors[]', 'invalid values'], ['409 Conflict', 'clashes with state'], ['application/problem+json', 'RFC 9457'], ['type · title · status · detail', 'problem fields'], ['allow-list fields', 'mass-assignment defence']]
});

/* ============ 09 PAGINATION & VERSIONING ============ */
LESSONS.push({
  id: 'pagination', num: 9, cat: 'rest', layer: 3, mins: 15, lab: 'http',
  title: 'Pagination, Filtering & Versioning', short: 'Cursors, query params, /v1 vs /v2',
  overview: `<p>Never return 100,000 rows in one response. APIs return a <b>page</b> plus a way to get the next one: <b>offset</b> (<code>?page=3</code>, simple but slow and inconsistent on changing data) or <b>cursor</b> (<code>?cursor=…</code>, opaque and stable). Query parameters <b>filter</b> (<code>?species=dog</code>) and <b>sort</b> (<code>?sort=-age</code>). When you must make breaking changes, you publish a new <b>version</b> (<code>/v2</code>) and keep the old one working for a while.</p>`,
  hook: `<b>"Follow next_cursor until it's null."</b>`,
  why: `"Why did my sync only import 100 contacts?" is the classic pagination bug in CRM automations. Versioning discipline is what lets you change your own APIs without breaking clients.`,
  scene: PAGE_SCENE,
  steps: [
    { t: 'Offset pagination', sub: '?page=3&per_page=50',
      body: `<p>Easy to understand and lets users jump to page 7. But the database still scans skipped rows (slow at large offsets), and if items are inserted or deleted between calls you skip or repeat records.</p>`,
      analogy: `Counting <b>"the 500th person in the queue"</b> while people keep joining and leaving.`,
      hook: `<b>Offsets drift on live data.</b>`,
      words: ['offset', 'page', 'per_page', 'skip/limit', 'drift'],
      flow: { from: 'client', to: 'p1', label: 'PAGE 1', detail: ['offset 0'], color: 'amber' }, focus: ['client', 'p1'],
      cmds: [{ c: 'curl -s "https://api.example.com/contacts?page=2&per_page=100" | jq ".meta"', o: '{\n  "page": 2,\n  "per_page": 100,\n  "total": 1342\n}', k: 'curl' }] },
    { t: 'Cursor pagination', sub: 'next_cursor and Link headers',
      body: `<p>The response includes an opaque <code>next_cursor</code> (often base64 of "where you stopped") and/or a <code>Link: &lt;…&gt;; rel="next"</code> header. Pass it back exactly as given; when it's <code>null</code> you've reached the end. Cursors stay correct while data changes and are fast. Don't decode or build them yourself.</p>`,
      analogy: `A <b>bookmark</b> left in the book, not a page number.`,
      hook: `<b>Cursors are opaque: copy, don't craft.</b>`,
      words: ['cursor', 'next_cursor', 'Link header', 'rel="next"', 'opaque token'],
      flow: { from: 'p1', to: 'p2', label: 'NEXT', detail: ['cursor=eyJvIjoyfQ'], color: 'green' }, focus: ['p1', 'p2', 'p3'],
      cmds: [{ c: 'url="https://api.shelter.example/v1/pets?limit=2"\nwhile [ -n "$url" ]; do\n  page=$(curl -s "$url"); echo "$page" | jq -c "[.data[].name]"\n  next=$(echo "$page" | jq -r ".next_cursor // empty")\n  url=${next:+https://api.shelter.example/v1/pets?limit=2&cursor=$next}\ndone', o: '["Milo","Bella"]\n["Luna","Max"]\n["Coco"]', k: 'code', f: 'paginate.sh' }] },
    { t: 'Filtering and sorting', sub: 'Query parameters as a mini language',
      body: `<p>Common conventions: exact filters (<code>?species=dog&adopted=false</code>), sorting with a minus for descending (<code>?sort=-age</code>), field selection (<code>?fields=id,name</code>), and a capped <code>limit</code> (here 1–50, otherwise 400). Validate every parameter: unknown sort fields are a 400, not a silent default.</p>`,
      analogy: `<b>Filters on a shopping site</b>: brand, price, sort by newest.`,
      hook: `<b>?species=dog&sort=-age&limit=20</b>`,
      words: ['filter', 'sort', 'descending', 'limit', 'fields', 'max page size'],
      flow: { from: 'client', to: 'v1', label: 'FILTER', detail: ['species=dog&sort=-age'], color: 'purple' }, focus: ['client', 'v1'],
      cmds: [{ c: 'curl -s "https://api.shelter.example/v1/pets?species=dog&sort=-age" | jq -c "[.data[] | {name,age}]"', o: '[{"name":"Max","age":8},{"name":"Bella","age":5}]', k: 'curl' }] },
    { t: 'Versioning', sub: 'Breaking changes go to a new version',
      body: `<p><b>Non-breaking</b> changes (new optional field, new endpoint) can ship in place. <b>Breaking</b> ones (renaming <code>species</code> to <code>type</code>, changing response shape) need a new version: in the path (<code>/v2/pets</code>, most common), a header, or a date-based version (Stripe-style). Announce deprecation with the <code>Deprecation</code> and <code>Sunset</code> headers and give clients months to migrate.</p>`,
      analogy: `Publishing a <b>new edition</b> of a book while the old one stays in libraries.`,
      hook: `<b>Additive: same version. Breaking: new version.</b>`,
      words: ['versioning', 'breaking change', '/v2', 'Deprecation', 'Sunset', 'backward compatible'],
      flow: { from: 'v1', to: 'v2', label: 'v2', detail: ['species → type'], color: 'red' }, focus: ['v1', 'v2'],
      cmds: [{ c: 'curl -s "https://api.shelter.example/v2/pets?limit=1"', o: '{\n  "items": [ { "id": 1, "name": "Milo", "type": "cat", "age": 3, "status": "available" } ],\n  "page": { "next": "eyJvIjoxfQ" }\n}', k: 'curl' }] },
    { t: 'Pagination in automations', sub: 'Don\'t stop at page one',
      body: `<p>n8n's HTTP Request node has a <b>Pagination</b> option ("response contains next URL" or a cursor parameter); Python loops with <code>while cursor:</code>. Add a safety cap on pages, respect rate limits between calls, and store the last cursor so a failed sync can resume instead of restarting.</p>`,
      analogy: `Reading a long receipt <b>to the end</b>, not just the first fold.`,
      hook: `<b>Loop until next is null, with a safety cap.</b>`,
      words: ['n8n pagination', 'loop', 'resume', 'checkpoint', 'rate limit'],
      flow: { from: 'p3', to: 'client', label: 'DONE', detail: ['next_cursor: null'], color: 'teal' }, focus: ['p3', 'client'],
      cmds: [{ c: 'import requests\nurl, params, pets = "https://api.shelter.example/v1/pets", {"limit": 2}, []\nfor _ in range(100):            # safety cap\n    page = requests.get(url, params=params, timeout=10).json()\n    pets += page["data"]\n    if not page["next_cursor"]: break\n    params["cursor"] = page["next_cursor"]\nprint(len(pets), "pets")', o: '5 pets', k: 'code', f: 'sync.py' }] }
  ],
  summary: { title: 'You never miss page two', sub: 'cursors · filters · sorting · versions', text: `<p>Use cursors (opaque, stable) over offsets for live data, loop until next is null, cap page sizes, filter and sort through validated query parameters, and put breaking changes in a new version with a deprecation period.</p>` },
  quiz: [
    { q: 'Why are cursors better than offsets for changing data?', a: ['They are shorter', 'They remember a position, so inserts/deletes don\'t cause skips or duplicates', 'They allow random page jumps', 'They are cached'], c: 1, why: 'Offsets shift when the data shifts.', w: ['Not the point.', null, 'That\'s the offset advantage.', 'Unrelated.'] },
    { q: 'How do you know you\'ve fetched the last page?', a: ['The page has fewer than 2 items', 'next_cursor is null (no rel="next" link)', 'After 10 pages', 'HTTP 404'], c: 1, why: 'Trust the API\'s signal, not the page size.', w: ['Pages can be short for other reasons.', null, 'Arbitrary.', 'Not how pagination ends.'] },
    { q: 'Renaming the field species to type is…', a: ['Non-breaking', 'Breaking: needs a new version or a migration period', 'A 409 conflict', 'A cache change'], c: 1, why: 'Existing clients read species and would break.', w: ['Clients depend on the name.', null, 'Unrelated.', 'Unrelated.'] },
    { q: 'GET /v1/pets?limit=500 returns 400. Why is that good design?', a: ['It isn\'t', 'Capping page size protects the database and keeps responses fast; the error tells the client the limit', 'Because 500 is an error code', 'Caching'], c: 1, why: 'Explicit limits beat silent truncation or giant responses.', w: ['It is.', null, 'No.', 'No.'] }
  ],
  challenge: {
    task: 'The starter only ever gets page one (page is not a parameter here). Fetch every pet with limit=2 by following {{next}} until next_cursor is null, then list the dogs oldest first (species + sort), and fetch one page of /v2/pets.',
    starter: `@base = https://api.shelter.example/v1

GET {{base}}/pets?limit=2&page=1

###
GET {{base}}/pets?limit=2&page=2
`,
    hint: `@base = https://api.shelter.example/v1

GET {{base}}/pets?limit=2

###
GET {{base}}/pets?limit=2&cursor={{next}}

###
GET {{base}}/pets?limit=2&cursor={{next}}

?? body.next_cursor == null

###
GET {{base}}/pets?species=dog&sort=-age

?? body.data[0].name == Max

###
GET https://api.shelter.example/v2/pets?limit=2

?? body.items[0].type == cat
`,
    check: r => { if (H.why(r)) return H.why(r); const pages = H.ok(r).filter(x => x.method === 'GET' && /^\/v1\/pets\?/.test(H.pathOf(x)) && /limit=[12]\b/.test(x.url) && x.status === 200 && x.json);
      const ids = new Set(pages.flatMap(x => x.json.data.map(p => p.id))); if (![1, 2, 3, 4, 5].every(i => ids.has(i))) return `follow next_cursor with limit=2 until you have all 5 pets (you have ${[...ids].sort().join(', ') || 'none'})`;
      if (!pages.some(x => x.json.next_cursor === null)) return 'keep going until a page returns next_cursor: null';
      const dogs = H.ok(r).find(x => x.json && x.json.data && x.json.data.length === 2 && x.json.data[0].id === 4 && x.json.data[1].id === 2 && x.json.data.every(p => p.species === 'dog')); if (!dogs) return 'list only dogs, oldest first: ?species=dog&sort=-age';
      if (!H.find(r, 'GET', /^\/v2\/pets/, 200)) return 'fetch one page of https://api.shelter.example/v2/pets'; return true; } },
  next: `Networks fail mid-request. Next: making retries safe with <b>idempotency keys</b>, and handling <b>rate limits</b>.`,
  cheat: [['?limit=2 → next_cursor', 'cursor pagination'], ['Link: <…>; rel="next"', 'next page header'], ['?species=dog&sort=-age', 'filter + sort'], ['limit cap (1–50) → 400', 'protect the DB'], ['/v1 → /v2 for breaking changes', 'versioning'], ['Deprecation / Sunset headers', 'retire old versions']]
});

/* ============ 10 IDEMPOTENCY & RETRIES ============ */
LESSONS.push({
  id: 'idempotency', num: 10, cat: 'rest', layer: 4, mins: 15, lab: 'http',
  title: 'Idempotency, Retries & Rate Limits', short: 'Retry safely, back off politely',
  overview: `<p>A request can time out <i>after</i> the server did the work. Retrying a <b>PUT</b> or <b>DELETE</b> is fine (idempotent), but retrying a <b>POST</b> can charge a card twice. The fix is an <b>Idempotency-Key</b> header: the server stores the first response under that key and replays it for retries. And when an API says <b>429 Too Many Requests</b> or <b>503</b>, you wait (<code>Retry-After</code>) and retry with <b>exponential backoff and jitter</b>.</p>`,
  hook: `<b>"Same key, same result. Got 429? Wait, then retry."</b>`,
  why: `Automations retry constantly (n8n "Retry on Fail", SQS redelivery, Lambda retries). Without idempotency you get duplicate contacts, orders and emails. Payment APIs like Stripe made idempotency keys the industry standard.`,
  scene: RETRY_SCENE,
  steps: [
    { t: 'The timeout problem', sub: 'Did it happen or not?',
      body: `<p>Your automation POSTs an order; the network drops the response. Did the server create it? You can't know. Retrying blindly might create a duplicate; not retrying might lose the order. Every distributed system faces this, which is why <b>at-least-once</b> delivery plus <b>idempotent handlers</b> is the standard design.</p>`,
      analogy: `You sent a text and saw no "delivered": <b>do you send it again?</b>`,
      hook: `<b>Timeouts are ambiguous.</b>`,
      words: ['timeout', 'at-least-once', 'duplicate', 'ambiguous failure'],
      flow: { from: 'client', to: 'net', label: 'POST', detail: ['response lost'], color: 'red' }, focus: ['client', 'net'],
      cmds: [{ c: 'curl -s --max-time 2 -X POST https://api.shelter.example/v1/pets -H "Authorization: Bearer demo-token" --json \'{"name":"Pip","species":"bird"}\'', o: 'curl: (28) Operation timed out after 2001 milliseconds with 0 bytes received', k: 'err' }] },
    { t: 'Idempotency keys', sub: 'One key per logical operation',
      body: `<p>Generate a unique key (a UUID) per logical operation and send it as <code>Idempotency-Key</code>. First call: the server does the work and stores the response under the key. Retry with the same key and body: the stored response is replayed (here with <code>Idempotent-Replayed: true</code>), nothing is created twice. Same key with a <i>different</i> body is a client bug: 422. Keys typically expire after 24 hours.</p>`,
      analogy: `A <b>numbered cheque</b>: the bank cashes cheque #1042 only once, however many times it's presented.`,
      hook: `<b>New operation → new key. Retry → same key.</b>`,
      words: ['Idempotency-Key', 'UUID', 'replay', 'Idempotent-Replayed', 'key expiry'],
      flow: { from: 'api', to: 'store', label: 'KEY', detail: ['key → 201 response'], color: 'green' }, focus: ['api', 'store', 'db'],
      cmds: [{ c: 'POST https://api.shelter.example/v1/pets\nAuthorization: Bearer demo-token\nContent-Type: application/json\nIdempotency-Key: 8b0c6c3e-4f6a-4a7e-9d1b-2f3c4d5e6a7b\n\n{ "name": "Pip", "species": "bird" }', o: 'HTTP/1.1 201 Created\nLocation: /v1/pets/6\nIdempotent-Replayed: true\n\n{ "id": 6, "name": "Pip", "species": "bird", "age": 0, "adopted": false }', k: 'http', f: 'requests.http' }] },
    { t: 'Naturally idempotent designs', sub: 'PUT with client ids, upserts',
      body: `<p>Sometimes you can avoid keys: <code>PUT /v1/pets/6</code> with the full state is idempotent by definition; deleting twice ends the same way (204 then 404); "set status to paid" is idempotent, "add 10 credits" is not. Database <b>unique constraints</b> (one invoice per external id) are a second safety net.</p>`,
      analogy: `<b>"Set the thermostat to 21°"</b> vs <b>"turn it up 2°"</b>.`,
      hook: `<b>Prefer "set to X" over "add X".</b>`,
      words: ['PUT', 'upsert', 'set vs increment', 'unique constraint', 'external id'],
      flow: { from: 'api', to: 'db', label: 'PUT×2', detail: ['same row'], color: 'teal' }, focus: ['api', 'db'],
      cmds: [{ c: 'for i in 1 2; do curl -s -o /dev/null -w "%{http_code} " -X PUT https://api.shelter.example/v1/pets/5 -H "Authorization: Bearer demo-token" --json \'{"name":"Coco","species":"rabbit","age":3,"adopted":false}\'; done; echo', o: '200 200', k: 'curl' }] },
    { t: 'Rate limits and 429', sub: 'Retry-After and backoff',
      body: `<p>APIs cap requests per key or IP (e.g. 100 per minute) and say so in <code>RateLimit</code> / <code>X-RateLimit-Remaining</code> headers. Over the limit you get <b>429</b> with <code>Retry-After</code> seconds. Honour it; otherwise use <b>exponential backoff with jitter</b>: wait 1 s, 2 s, 4 s … plus a random bit, so a thousand clients don't retry in lockstep.</p>`,
      analogy: `A <b>bouncer</b> saying "come back in a minute", and you not all returning at 21:01:00 sharp.`,
      hook: `<b>429 → Retry-After, else backoff + jitter.</b>`,
      words: ['429 Too Many Requests', 'Retry-After', 'RateLimit headers', 'exponential backoff', 'jitter', 'thundering herd'],
      flow: { from: 'net', to: 'client', label: '429', detail: ['Retry-After: 60'], color: 'amber' }, focus: ['client', 'net', 'api'],
      cmds: [{ c: 'import random, time, requests\ndef call(send, tries=5):\n    for n in range(tries):\n        r = send()\n        if r.status_code not in (429, 502, 503, 504): return r\n        wait = float(r.headers.get("Retry-After", 2 ** n)) + random.random()\n        time.sleep(wait)\n    return r', o: '', k: 'code', f: 'retry.py' }] },
    { t: 'What to retry', sub: 'A decision table',
      body: `<p>Retry: network errors and timeouts (only if the request is idempotent or keyed), 429, 502, 503, 504. Don't retry: 400, 401 (refresh the token first), 403, 404, 409, 422: they will fail the same way. Cap attempts, log each one with the request id, and send poison messages to a <b>dead-letter queue</b> for a human.</p>`,
      analogy: `Redial if the line was busy; <b>don't redial a wrong number</b>.`,
      hook: `<b>Retry transient. Never retry 4xx (except 429).</b>`,
      words: ['transient error', 'permanent error', 'max attempts', 'dead-letter queue', 'circuit breaker'],
      flow: { from: 'client', to: 'api', label: 'RETRY', detail: ['same Idempotency-Key'], color: 'purple' }, focus: ['client', 'api'],
      cmds: [{ c: 'aws sqs get-queue-attributes --queue-url "$DLQ_URL" --attribute-names ApproximateNumberOfMessages', o: '{\n    "Attributes": { "ApproximateNumberOfMessages": "2" }\n}', k: 'cli' }] }
  ],
  summary: { title: 'Retries without duplicates', sub: 'keys · idempotent design · 429 · backoff', text: `<p>Timeouts are ambiguous, so make writes safe to repeat: an Idempotency-Key per operation (same key on retry), idempotent "set" designs, and unique constraints. Retry only transient failures, honour Retry-After on 429, back off exponentially with jitter, cap attempts and dead-letter the rest.</p>` },
  quiz: [
    { q: 'A POST timed out. Safest retry?', a: ['Retry with a new Idempotency-Key', 'Retry with the same Idempotency-Key', 'Never retry', 'Switch to GET'], c: 1, why: 'Same key → the server replays the original result if it already succeeded.', w: ['A new key could create a duplicate.', null, 'You might lose the operation.', 'Wrong semantics.'] },
    { q: 'Which operation is naturally idempotent?', a: ['"add 10 credits"', '"set plan to Pro"', '"send a welcome email"', '"create an invoice"'], c: 1, why: 'Setting a value twice leaves the same state.', w: ['Adds twice.', null, 'Sends twice.', 'Creates twice.'] },
    { q: 'You get 429 with Retry-After: 30. You should…', a: ['Retry immediately', 'Wait 30 s, then retry', 'Give up forever', 'Switch API keys to dodge the limit'], c: 1, why: 'Honour the server\'s instruction.', w: ['Makes it worse.', null, 'It\'s temporary.', 'Violates terms and gets you banned.'] },
    { q: 'Which response should NOT be retried unchanged?', a: ['503', '504', '422', '429'], c: 2, why: '422 means your data is invalid; it will fail again.', w: ['Transient.', 'Transient.', null, 'Retry after waiting.'] }
  ],
  challenge: {
    task: 'Simulate a retry: send the same create twice with one Idempotency-Key (the second must be replayed, still 201, no duplicate, so there are 6 pets at the end). Then show the guard: reuse that key with a different body (422). Finally prove PUT is idempotent: PUT pet 5 twice, both 200.',
    starter: `@base = https://api.shelter.example/v1

# first attempt (timed out on the client)
POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Pip", "species": "bird" }

###
# retry
POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Pip", "species": "bird" }
`,
    hint: `@base = https://api.shelter.example/v1
@key = 8b0c6c3e-4f6a-4a7e-9d1b-2f3c4d5e6a7b

POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json
Idempotency-Key: {{key}}

{ "name": "Pip", "species": "bird" }

?? status == 201

###
POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json
Idempotency-Key: {{key}}

{ "name": "Pip", "species": "bird" }

?? status == 201
?? header idempotent-replayed == true

###
POST {{base}}/pets
Authorization: Bearer demo-token
Content-Type: application/json
Idempotency-Key: {{key}}

{ "name": "Pip", "species": "bird", "age": 1 }

?? status == 422

###
PUT {{base}}/pets/5
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Coco", "species": "rabbit", "age": 3, "adopted": false }

###
PUT {{base}}/pets/5
Authorization: Bearer demo-token
Content-Type: application/json

{ "name": "Coco", "species": "rabbit", "age": 3, "adopted": false }

?? status == 200
`,
    check: r => { if (H.why(r)) return H.why(r); const posts = H.all(r, 'POST', /^\/v1\/pets$/); if (!posts.some(x => x.status === 201 && H.hdr(x, 'Idempotent-Replayed') === 'true')) return posts.some(x => x.status === 409) ? 'the retry got 409 (duplicate): send the same Idempotency-Key on both attempts so the retry is replayed' : 'send the create twice with the same Idempotency-Key: the second must be replayed (Idempotent-Replayed: true)';
      if (r.state.pets.length !== 6) return `there should be exactly 6 pets at the end (there are ${r.state.pets.length})`; if (!posts.some(x => x.status === 422 && H.hdr(x, 'Idempotency-Key', 'req'))) return 'reuse the key with a different body to see the 422 guard';
      const puts = H.all(r, 'PUT', /^\/v1\/pets\/5$/).filter(x => x.status === 200); if (puts.length < 2) return 'PUT the full pet 5 twice: both should return 200'; return true; } },
  next: `So far you've called the API. Now the API calls <i>you</i>: <b>webhooks</b>, the backbone of event-driven automation.`,
  cheat: [['Idempotency-Key: <uuid>', 'safe POST retries'], ['same key + same body → replay', 'retry'], ['same key + new body → 422', 'guard'], ['429 + Retry-After', 'rate limited'], ['backoff 1,2,4,8 s + jitter', 'polite retries'], ['retry 429/502/503/504 only', 'decision table']]
});

/* ============ 11 WEBHOOKS ============ */
LESSONS.push({
  id: 'webhooks', num: 11, cat: 'rest', layer: 4, mins: 16, lab: 'http',
  title: 'Webhooks & Event-Driven APIs', short: 'Let the API call you, and verify it was really them',
  overview: `<p>Polling ("any new pets yet?") every minute wastes calls and is always a bit late. With <b>webhooks</b> you register a URL and the API <b>POSTs an event</b> to it when something happens (<code>pet.created</code>, <code>pet.adopted</code>). Because anyone can POST to a public URL, real providers <b>sign</b> each delivery with an <b>HMAC</b> of the body and a timestamp using a shared secret; your receiver recomputes it, rejects mismatches and old timestamps, answers 2xx quickly and processes asynchronously.</p>`,
  hook: `<b>"Don't call us, we'll call you, and sign it."</b>`,
  why: `Webhooks drive almost every automation you build: GoHighLevel and HubSpot workflows, Stripe payments, GitHub events, n8n Webhook triggers, Claude-powered agents reacting to new leads. Verifying signatures and preventing SSRF are core security skills.`,
  scene: HOOK_SCENE,
  steps: [
    { t: 'Polling vs webhooks', sub: 'Pull vs push',
      body: `<p><b>Polling</b>: you ask repeatedly; simple, but most calls return nothing and you burn rate limit. <b>Webhooks</b>: the provider pushes events in near real time. Many integrations combine both: webhooks for speed, a periodic poll to catch anything missed.</p>`,
      analogy: `Checking the mailbox every 5 minutes vs <b>the doorbell ringing</b> when the courier arrives.`,
      hook: `<b>Push for speed, poll as a safety net.</b>`,
      words: ['polling', 'webhook', 'push', 'event', 'near real time'],
      flow: { from: 'api', to: 'queue', label: 'EVENT', detail: ['pet.created'], color: 'purple' }, focus: ['api', 'queue'],
      cmds: [{ c: 'POST https://api.shelter.example/v1/webhooks\nAuthorization: Bearer demo-token\nContent-Type: application/json\n\n{ "url": "https://hooks.raul.example/n8n/shelter", "events": ["pet.created", "pet.adopted"] }', o: 'HTTP/1.1 201 Created\nLocation: /v1/webhooks/wh_1\n\n{ "id": "wh_1", "url": "https://hooks.raul.example/n8n/shelter", "events": ["pet.created", "pet.adopted"], "secret": "whsec_5c0e…" }', k: 'http', f: 'requests.http' }] },
    { t: 'The delivery', sub: 'A signed POST to your URL',
      body: `<p>Each delivery is a POST with a JSON event (<code>id</code>, <code>type</code>, <code>created</code>, <code>data</code>) and a signature header such as <code>Shelter-Signature: t=1796047203,v1=5f2b…</code>. Respond with any <b>2xx within a few seconds</b>; slow or failed deliveries are retried with backoff, so your handler must be <b>idempotent</b> (dedupe on the event id).</p>`,
      analogy: `A <b>registered letter</b> with a wax seal and a postmark.`,
      hook: `<b>Ack fast with 2xx, work later, dedupe by event id.</b>`,
      words: ['delivery', 'event id', 'signature header', 'retry', 'deduplication'],
      flow: { from: 'queue', to: 'n8n', label: 'POST', detail: ['Shelter-Signature: t=…,v1=…'], color: 'green' }, focus: ['queue', 'n8n'],
      cmds: [{ c: 'POST https://hooks.raul.example/n8n/shelter\nContent-Type: application/json\nShelter-Signature: t=1796047203,v1=5f2b9c…\n\n{ "id": "evt_1", "type": "pet.created", "created": 1796047203, "data": { "id": 6, "name": "Nala", "species": "cat" } }', o: 'HTTP/1.1 200 OK', k: 'http' }] },
    { t: 'Verifying the signature', sub: 'HMAC-SHA256 over timestamp + body',
      body: `<p>Compute <code>HMAC_SHA256(secret, timestamp + "." + raw_body)</code> and compare it to <code>v1</code> with a <b>constant-time</b> comparison. Use the <b>raw bytes</b> of the body: re-serialising parsed JSON changes whitespace and breaks the signature. Reject timestamps older than ~5 minutes to stop <b>replay attacks</b>. Store the secret in a secrets manager, never in the workflow JSON.</p>`,
      analogy: `Checking the <b>wax seal matches the sender's ring</b>, and that the postmark is from today.`,
      hook: `<b>Raw body · HMAC · constant-time · fresh timestamp.</b>`,
      words: ['HMAC-SHA256', 'shared secret', 'raw body', 'constant-time compare', 'replay attack', 'timestamp tolerance'],
      flow: { from: 'sign', to: 'n8n', label: 'VERIFY', detail: ['HMAC(secret, t.body) == v1'], color: 'teal' }, focus: ['sign', 'n8n'],
      cmds: [{ c: 'import hmac, hashlib, time\ndef verify(raw: bytes, header: str, secret: str, tolerance=300) -> bool:\n    parts = dict(p.split("=", 1) for p in header.split(","))\n    if abs(time.time() - int(parts["t"])) > tolerance:\n        return False                      # too old: replay?\n    expected = hmac.new(secret.encode(), f"{parts[\'t\']}.".encode() + raw, hashlib.sha256).hexdigest()\n    return hmac.compare_digest(expected, parts["v1"])', o: '', k: 'code', f: 'verify_webhook.py' }] },
    { t: 'SSRF: the provider\'s side', sub: 'Never fetch internal URLs',
      body: `<p>If your platform lets users register webhook URLs, an attacker can register <code>http://169.254.169.254/latest/meta-data/</code> (the EC2 metadata service) or <code>http://localhost:8080/admin</code> and make <i>your</i> servers call internal systems: <b>Server-Side Request Forgery</b>. Require HTTPS, block private, loopback and link-local ranges (after DNS resolution), and send from an isolated egress. This API rejects them with 422.</p>`,
      analogy: `Not letting a stranger use <b>your office phone</b> to call your internal extensions.`,
      hook: `<b>Block 127.x, 10.x, 172.16–31.x, 192.168.x, 169.254.x.</b>`,
      words: ['SSRF', '169.254.169.254', 'IMDSv2', 'private IP ranges', 'egress control'],
      flow: { from: 'api', to: 'sign', label: 'SIGN', detail: ['whsec_ secret'], color: 'red' }, focus: ['api', 'sign'],
      cmds: [{ c: 'curl -s -X POST https://api.shelter.example/v1/webhooks -H "Authorization: Bearer demo-token" --json \'{"url":"http://169.254.169.254/latest/meta-data/","events":["pet.created"]}\' | jq -c .errors', o: '[{"field":"url","message":"must use https (payloads contain customer data)"},{"field":"url","message":"private, loopback and link-local addresses are not allowed (SSRF protection)"}]', k: 'err' }] },
    { t: 'Receiving in n8n or Lambda', sub: 'Webhook trigger → verify → act',
      body: `<p>In n8n: a <b>Webhook</b> trigger (POST, respond immediately), a <b>Crypto</b> or Code node to verify the HMAC with the raw body, an IF node to drop invalid ones, then your CRM actions. On AWS: a <b>Lambda function URL</b> or API Gateway route that verifies, puts the event on <b>SQS</b> and returns 200; a second Lambda processes the queue with retries and a DLQ.</p>`,
      analogy: `A <b>mail room</b> that signs for parcels instantly and sorts them later.`,
      hook: `<b>Verify → enqueue → 200 → process.</b>`,
      words: ['n8n Webhook node', 'Lambda function URL', 'SQS', 'async processing', 'DLQ'],
      flow: { from: 'n8n', to: 'crm', label: 'ACT', detail: ['create GHL contact'], color: 'amber' }, focus: ['n8n', 'crm'],
      cmds: [{ c: 'aws lambda create-function-url-config --function-name shelter-webhook --auth-type NONE --query FunctionUrl', o: '"https://7xk2qv3hnrzx4m5tq6l3cbyqni0dkxpy.lambda-url.ap-southeast-1.on.aws/"', k: 'cli' }] }
  ],
  summary: { title: 'You can ship and receive webhooks', sub: 'register · deliver · sign · verify · SSRF', text: `<p>Webhooks push events to a registered HTTPS URL. Each delivery is signed with HMAC over the timestamp and raw body; receivers verify in constant time, reject stale timestamps, ack quickly and process idempotently. Providers must validate URLs to prevent SSRF.</p>` },
  quiz: [
    { q: 'Why sign webhook deliveries?', a: ['To compress them', 'So the receiver can prove the provider sent them and they weren\'t altered', 'To make them faster', 'Browsers require it'], c: 1, why: 'Anyone can POST to a public URL; the HMAC proves origin and integrity.', w: ['No.', null, 'No.', 'Webhooks are server-to-server.'] },
    { q: 'Why include a timestamp in the signed payload?', a: ['For logging', 'To reject replays of old, captured deliveries', 'For time zones', 'It\'s optional decoration'], c: 1, why: 'A valid old signature can\'t be replayed outside the tolerance window.', w: ['Also useful, but not the security reason.', null, 'No.', 'It\'s essential.'] },
    { q: 'Your verification fails although the secret is right. Likely cause?', a: ['Wrong HTTP version', 'You hashed re-serialised JSON instead of the raw body bytes', 'The CRM is down', 'You returned 200'], c: 1, why: 'Whitespace/key order changes alter the HMAC; use the raw body.', w: ['Unrelated.', null, 'Unrelated.', 'Unrelated.'] },
    { q: 'A user registers http://169.254.169.254/ as their webhook URL. This is an attempt at…', a: ['XSS', 'SSRF', 'CSRF', 'SQL injection'], c: 1, why: 'Making the server request an internal endpoint (EC2 metadata).', w: ['Browser-side.', null, 'Browser-side forged requests.', 'Database.'] }
  ],
  challenge: {
    task: 'Register a webhook for your n8n receiver at https://hooks.raul.example/n8n/shelter for pet.created and pet.adopted (the starter is rejected: http, a private address and an unknown event). Then create a pet and adopt it (PATCH adopted: true) so two signed deliveries are sent.',
    starter: `@base = https://api.shelter.example/v1

POST {{base}}/webhooks
Authorization: Bearer demo-token
Content-Type: application/json

{ "url": "http://localhost:5678/webhook/shelter", "events": ["pet.new"] }
`,
    hint: `@base = https://api.shelter.example/v1
@auth = Bearer demo-token

POST {{base}}/webhooks
Authorization: {{auth}}
Content-Type: application/json

{ "url": "https://hooks.raul.example/n8n/shelter", "events": ["pet.created", "pet.adopted"] }

?? status == 201
?? body.secret exists

###
POST {{base}}/pets
Authorization: {{auth}}
Content-Type: application/json

{ "name": "Nala", "species": "cat", "age": 2 }

###
PATCH {{base}}/pets/{{id}}
Authorization: {{auth}}
Content-Type: application/json

{ "adopted": true }

?? body.adopted == true
`,
    check: r => { if (H.why(r)) return H.why(r); const w = r.state.webhooks.find(x => x.url === 'https://hooks.raul.example/n8n/shelter'); if (!w) { const e = H.find(r, 'POST', /\/v1\/webhooks$/); return 'register https://hooks.raul.example/n8n/shelter' + (e && e.status === 422 ? ': ' + e.why : ''); }
      if (!w.events.includes('pet.created') || !w.events.includes('pet.adopted')) return 'subscribe to pet.created and pet.adopted';
      const types = r.deliveries.filter(d => d.to === w.url).map(d => d.type); if (!types.includes('pet.created')) return 'create a pet to trigger a pet.created delivery'; if (!types.includes('pet.adopted')) return 'adopt that pet (PATCH { "adopted": true }) to trigger pet.adopted'; return true; } },
  next: `Your API needs to know who's calling. Next: <b>API keys, OAuth 2.0 and JWTs</b>.`,
  cheat: [['POST /webhooks {url, events}', 'subscribe'], ['Shelter-Signature: t=…,v1=…', 'signed delivery'], ['HMAC_SHA256(secret, t + "." + raw)', 'verify'], ['hmac.compare_digest', 'constant time'], ['reject |now - t| > 300 s', 'anti-replay'], ['block private/link-local URLs', 'SSRF defence']]
});
