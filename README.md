# 🌐 HTTP & API Explorer — HTTP, REST APIs, Auth & OpenAPI

An interactive, step-by-step course on **the language of the cloud**: how a request travels (URL → DNS → TCP → TLS → HTTP, HTTP/1.1 vs 2 vs 3), methods, status codes, headers and content negotiation, caching with ETags, cookies and sessions; then **REST API design** (resources and CRUD, validation and Problem Details, pagination and versioning, idempotency keys, retries and rate limits, webhooks with HMAC signatures), **API security** (API keys, OAuth 2.0 client credentials, JWTs and scopes, the OWASP API Top 10, CORS), **documenting and testing** (OpenAPI, contract tests, assertions, consuming APIs from Python, JavaScript and n8n) and a **production API on AWS** (API Gateway, Lambda, DynamoDB, Cognito). Every lesson animates what is happening, with analogies, memory hooks, trigger words, quizzes and an **API Lab** where you send real-looking HTTP requests to a simulated API.

> Created by **Raul** ([@rmctech-ai](https://github.com/rmctech-ai)) · Freelance AI Automation Specialist on the path to Cloud Security.
> 🏠 Part of **[Raul's Cloud Learning Hub](https://rmctech-ai.github.io/)** · Live course: https://rmctech-ai.github.io/HTTP-Explorer/
> The Explorer course format is inspired by [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) by Dilum Sanjaya, and the REST track covers the topics of freeCodeCamp's [How to Build, Consume, and Document a REST API](https://www.freecodecamp.org/news/build-consume-and-document-a-rest-api/). All lessons, labs and study tools are my own work.

![HTTP & API Explorer](docs/screenshots/hero.png)

---

## 📘 HOW IT WORKS

**Where it fits:** Cloud Engineer + AI lane, step 13 of the [post-CCP study roadmap](https://rmctech-ai.github.io/roadmap.html).

| | |
|---|---|
| **The lab** | Two modes. **HTTP** sends requests to a simulated Pet Shelter API (`https://api.shelter.example/v1`). **Spec** lints an OpenAPI file and runs contract tests. |
| **What you type** | A `.http` file: `###` between requests, `@name = value` variables used as `{{name}}`, assertions like `?? status == 201`. curl works too. Sandbox token: `Bearer demo-token`. |
| **Course tip** | The lab fills `{{id}}`, `{{etag}}` and `{{access_token}}` from earlier responses, so read a chain of requests as one story. |
| **Then do it for real** | Use the same `.http` files in VS Code REST Client or Postman against a real API. |

Everything runs in your browser. Nothing touches a real AWS account, so break things freely.

**The study loop (60–90 min per lesson)**

1. Read the overview and the "why" (5 min). Say where you'd use it at work.
2. Walk the 5 steps with the **Diagram** tab open (20 min). Write down each Memory Hook.
3. Retype the commands or code in the lab. Don't copy-paste (15 min).
4. Take the quiz (5 min). Reread the step behind every wrong answer.
5. Do the ⚑ challenge **without the hint** (15–30 min). Hint only after 15 minutes stuck.
6. Log it (5 min): one line in your learning log with what you built and what surprised you.

Progress and XP live in this browser's local storage, so study on one browser profile. Sunday: reread the Cheat Sheet and redo one old challenge with no hints.

---

## ▶ Run it

No build step. Plain HTML/CSS/JS.

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

### Publish on GitHub Pages
GitHub → **Settings → Pages → Deploy from a branch → `main` / root → Save** → `https://rmctech-ai.github.io/HTTP-Explorer/`

---

## 🧭 How to use it

| Area | What it does |
|---|---|
| **Lessons** (left) | 16 lessons in five tracks. Click to expand steps. Dots show progress. |
| **◈ DIAGRAM** tab | Animated scene for every step: client/router/DNS/server, request pipelines, caches, sessions, OAuth, webhooks, AWS. |
| **$_ COMMANDS** tab | Types out real `curl`, `.http` requests, Python, JavaScript, OpenAPI YAML and `aws` CLI with realistic output. |
| **▶ API LAB** tab | Two simulators in one tab (see below). Every lesson has a challenge that tells you exactly what is still missing. |
| **Step Details** (right) | Explanation, **Analogy**, **Memory Hook**, **Trigger Words**. |
| **Command Flow** (bottom) | Log of every command so far with type, output and status. |
| **XP, review & flashcards** | Earn XP for steps, quizzes and challenges; spaced-repetition review of quiz questions. Saved in your browser. |
| **Cheat Sheet** | Key syntax for every lesson (also [`CHEATSHEET.md`](CHEATSHEET.md)). |

**Keyboard:** `→` / `←` steps · `Space` play · `Ctrl+K` search · `Ctrl+Enter` run the lab · `Esc` close. Dark theme by default, light theme one click away.

### The API Lab

Nothing leaves your browser: a simulated **Pet Shelter API** at `https://api.shelter.example` answers like a real one.

| Mode | What happens when you press ▶ |
|---|---|
| **HTTP** (`requests.http`) | Runs a `.http` file (VS Code REST Client / httpyac style: requests separated by `###`, `@var = value`, `{{var}}`, `{{$env NAME}}`, `{{$guid}}`) or `curl` commands. Shows a Wireshark-style **packet flow** (DNS, TCP handshake, TLS 1.3, HTTP/2 streams, QUIC for HTTP/3, keep-alive reuse) and every raw request and response. The server implements routing, 405 + `Allow`, content negotiation (406/415), validation with RFC 9457 Problem Details (400/422/409), ETags with 304 and If-Match/412, cookies and sessions, OAuth 2.0 client credentials issuing real HMAC-signed JWTs, scopes (401 vs 403), API keys, cursor pagination with `Link` headers, `/v1` vs `/v2`, idempotency keys, brute-force lockout (429), BOLA and mass-assignment defences, CORS preflights, compression, and webhooks with HMAC-SHA256 signed deliveries and SSRF checks. `?? status == 201`-style **assertions** turn any file into a test suite, and findings flag secrets in URLs or files and plain HTTP. |
| **OpenAPI** (`openapi.yaml`) | Validates an OpenAPI 3 document (YAML or JSON), renders it like Swagger UI, lints it (HTTPS servers, declared path parameters, operationIds, secured writes) and **contract-tests** every operation against the live simulated API: undocumented status codes, schemas that don't match, unsecured writes. |

![HTTP lab](docs/screenshots/lab-http.png)
![OpenAPI lab](docs/screenshots/lab-openapi.png)

---

## 📚 Curriculum (16 lessons · 80 steps · 64 quiz questions · 16 hands-on challenges)

| # | Lesson | Track | Lab challenge |
|---|---|---|---|
| 01 | How the Web Talks | HTTP | Fix scheme and versioned paths, then use HTTP/2 |
| 02 | Requests & Methods | HTTP | Filter correctly, HEAD for headers, OPTIONS for Allow |
| 03 | Status Codes | HTTP | Make the API return 200, 201, 204, 400, 401, 404 and 405 |
| 04 | Headers & Content Negotiation | HTTP | Fix 415 and 406, get a Brotli-compressed response |
| 05 | Caching & Conditional Requests | HTTP | 304 with If-None-Match, safe update with If-Match |
| 06 | Cookies, Sessions & State | HTTP | Login, use the session, log out, prove the cookie is dead |
| 07 | REST Resources & CRUD | REST APIS | Full lifecycle: 201 → 200 → 200 → 204 → 404 |
| 08 | JSON, Validation & Errors | REST APIS | Assert a 422 Problem Details, then a valid 201 |
| 09 | Pagination, Filtering & Versioning | REST APIS | Follow cursors to the end, sort and filter, try /v2 |
| 10 | Idempotency, Retries & Rate Limits | REST APIS | Replayed retries, key-reuse guard, idempotent PUT |
| 11 | Webhooks & Event-Driven APIs | REST APIS | Register an n8n receiver, trigger signed deliveries |
| 12 | API Keys, OAuth 2.0 & JWTs | API SECURITY | 401, 403, client credentials token, then 201 |
| 13 | API Security & CORS | API SECURITY | Security test suite: BOLA, mass assignment, CORS, 429 |
| 14 | Documenting APIs with OpenAPI | DOCS & TESTS | Repair a spec until every contract test is green |
| 15 | Testing & Consuming APIs | DOCS & TESTS | 8+ assertions including negative tests |
| 16 | Capstone: A Production API on AWS | APIS ON AWS | HTTP/2 smoke test: token, idempotency, 304, If-Match, delete |

## 🎯 Study plan (about 25 hours/week)

- **Week 1:** Lessons 1–8. The protocol end to end, then REST design and errors.
- **Week 2:** Lessons 9–16. Pagination, retries, webhooks, auth and API security, OpenAPI and tests, then the AWS capstone. Rebuild the capstone for real with AWS SAM or CDK and keep the `.http` smoke test in the repo.

---

## 🗂 Project structure

```
index.html              app shell
css/style.css           theme (dark default + light)
js/course.js            course constants (tracks, levels, command types)
js/lessons/*.js         16 lessons: steps, diagrams, commands, quizzes, challenges
js/api.js               API Lab engines: Pet Shelter API + .http/curl runner + OpenAPI linter/contract tests
js/yaml.js              small YAML parser for OpenAPI files
js/lab.js               API Lab UI
js/app.js, diagram.js, explain.js, study.js, icons.js   Explorer framework
tools/check-challenges.js   every hint must pass (with all its assertions) and every starter must fail
tools/validate.js           lesson data checks
tools/build-cheatsheet.js   regenerates CHEATSHEET.md
```

```bash
node tools/validate.js js/lessons   # 16 lessons 80 steps 64 quiz Qs 16 challenges; errors 0
node tools/check-challenges.js      # 16 challenges, problems 0
```

## ⚠️ Accuracy notes

The lab is a teaching simulator, not a network stack. Timings, packet details and the API's behaviour are modelled to match how real servers and clients behave (status codes, headers and error formats follow the HTTP, OAuth 2.0 and Problem Details RFCs), but it is one fixed API with fixed data. JWTs and webhook signatures are real HMAC-SHA256 computations with demo secrets; never reuse those values anywhere real.

## License

MIT © Raul (rmctech-ai)
