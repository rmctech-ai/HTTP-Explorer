/* API Lab UI: two simulators behind one tab.
   http → APILAB.http (a .http request file or curl commands against https://api.shelter.example)
   spec → APILAB.spec (OpenAPI 3 document: lint + Swagger-style docs + contract test) */
window.LAB = (function () {
  const DEFAULTS = {
    http: `# Requests are separated by ###. Lines starting with ?? are assertions.
@base = https://api.shelter.example/v1

GET {{base}}/health
Accept: application/json

?? status == 200

###
GET {{base}}/pets?species=cat
Accept: application/json

?? body.data.length == 2
`,
    spec: `openapi: 3.0.3
info:
  title: Pet Shelter API
  version: 1.4.0
servers:
  - url: https://api.shelter.example/v1
paths:
  /pets:
    get:
      summary: List pets
      operationId: listPets
      responses:
        "200":
          description: A page of pets
        "400":
          description: Bad query parameter
`
  };
  const SEVORD = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  const SEVCLS = { CRITICAL: 'bad', HIGH: 'bad', MEDIUM: 'skip', LOW: 'skip' };
  const MCOL = { GET: '#0d9488', POST: '#2563eb', PUT: '#b45309', PATCH: '#7c3aed', DELETE: '#e11d48', HEAD: '#475569', OPTIONS: '#475569' };
  const modeOf = l => (l.challenge && l.challenge.lab) || l.lab || 'http';
  function run(mode, text, ch) { return mode === 'spec' ? APILAB.spec(text, ch || {}) : APILAB.http(text, ch || {}); }
  function findingsHTML(esc, fs) {
    if (!fs || !fs.length) return `<div class="lh" style="margin:10px 0 2px">SECURITY & BEST-PRACTICE FINDINGS</div><div class="tr ok">✓ none: clean</div>`;
    const s = fs.slice().sort((a, b) => SEVORD[a.sev] - SEVORD[b.sev]); const cnt = {}; s.forEach(f => cnt[f.sev] = (cnt[f.sev] || 0) + 1);
    return `<div class="lh" style="margin:10px 0 2px">FINDINGS <span>${Object.entries(cnt).map(([k, v]) => v + ' ' + k).join(' · ')}</span></div>` + s.map(f => `<div class="tr ${SEVCLS[f.sev]}"><b>${f.sev}</b> ${esc(f.msg)}<br><i>Fix: ${esc(f.fix)}</i></div>`).join('');
  }
  const badge = m => `<b style="display:inline-block;min-width:54px;text-align:center;color:#fff;background:${MCOL[m.toUpperCase()] || '#475569'};border-radius:4px;padding:0 4px;font-size:10px;margin-right:6px">${m.toUpperCase()}</b>`;
  const pre = (esc, lines, title, open) => `<details class="stp" ${open ? 'open' : ''}><summary class="tr">${title}</summary><pre class="slog">${esc(lines.join('\n'))}</pre></details>`;
  function renderResult(esc, r) {
    let h = '';
    if (r.mode === 'http') {
      if (r.error) return `<div class="dec err">✕ COULD NOT RUN</div><pre class="slog">${esc(r.error)}</pre>`;
      const as = r.asserts, ap = as.filter(a => a.ok).length, errs = r.results.filter(x => x.error).length, bad = r.results.filter(x => x.status >= 400).length;
      h += `<div class="dec ${errs || ap < as.length ? 'deny' : 'allow'}">${errs ? '✕ SOME REQUESTS FAILED TO SEND' : as.length ? (ap === as.length ? `✓ ${as.length}/${as.length} ASSERTIONS PASSED` : `✕ ${as.length - ap} OF ${as.length} ASSERTIONS FAILED`) : '✓ ALL REQUESTS SENT'}</div>`;
      h += `<div class="why">${r.results.length} request${r.results.length === 1 ? '' : 's'} · ${r.results.filter(x => x.status && x.status < 400).length} succeeded · ${bad} client/server error${bad === 1 ? '' : 's'} · ${r.timeline.length} packets · variables: ${Object.keys(r.vars).filter(k => !/^base|host$/.test(k)).map(k => '{{' + k + '}}').join(' ') || 'none yet'}</div>`;
      h += `<div class="lh" style="margin:10px 0 2px">EXCHANGES <span>click to open request + response</span></div>`;
      r.results.forEach(x => {
        if (x.error) { h += `<div class="tr bad"><b>#${x.i}</b> ${esc(x.line || '')}<br><i>${esc(x.error)}</i></div>`; return; }
        const u = new URL(x.url); const cls = x.status >= 400 ? 'bad' : x.status >= 300 ? 'skip' : 'ok';
        const reqLines = [`${x.method} ${u.pathname}${u.search} ${x.version}`].concat(x.reqHeaders.map(([a, b]) => `${a}: ${a.toLowerCase() === 'authorization' && b.length > 60 ? b.slice(0, 48) + '…' : b}`)).concat(x.reqBody != null ? ['', x.reqBody] : []);
        const body = (x.resBody || '').split('\n'); const resLines = [`${x.version} ${x.status} ${x.statusText}`].concat(x.resHeaders.map(([a, b]) => `${a}: ${b}`)).concat(x.resBody ? [''].concat(body.length > 40 ? body.slice(0, 40).concat(['… (' + (body.length - 40) + ' more lines)']) : body) : []);
        const asr = (x.asserts || []).map(a => `<div class="tr ${a.ok ? 'ok' : 'bad'}" style="margin:2px 0 2px 8px">${a.ok ? '✓' : '✕'} <code>?? ${esc(a.text)}</code>${a.ok ? '' : ` <i>actual: ${esc(a.actual)}</i>`}</div>`).join('');
        h += `<details class="stp"><summary class="tr ${cls}"><b>#${x.i}</b> ${badge(x.method)}${esc(u.pathname + u.search)} → <b>${x.status} ${esc(x.statusText)}</b> · ${x.ms} ms${x.enc ? ' · ' + x.enc : ''}<br><i>${esc(x.why || '')}</i></summary><pre class="slog">${esc(reqLines.join('\n'))}\n\n${esc(resLines.join('\n'))}</pre></details>${asr}`;
      });
      h += pre(esc, ['NO.  TIME     SOURCE          DESTINATION     PROTOCOL  INFO'].concat(r.timeline.map((t, i) => `${String(i + 1).padEnd(4)} ${(t.t / 1000).toFixed(3)}s  ${t.src.padEnd(15)} ${t.dst.padEnd(15)} ${t.proto.padEnd(9)} ${t.info}`)), `PACKET FLOW (${r.timeline.length} packets)`, false);
      if (r.deliveries.length) h += pre(esc, r.deliveries.map(d => `POST ${d.to}\nContent-Type: application/json\nShelter-Signature: ${d.header}\n\n${d.payload}\n→ 200 OK (your receiver verified HMAC-SHA256(secret, "t.payload") = v1)`), `WEBHOOK DELIVERIES (${r.deliveries.length})`, true);
    } else {
      if (r.error) return `<div class="dec err">✕ INVALID OPENAPI DOCUMENT</div><pre class="slog">${esc(r.error)}</pre><div class="why">Swagger UI and code generators would refuse this document too.</div>`;
      const ok = r.contract.filter(c => c.ok).length;
      h += `<div class="dec ${ok === r.contract.length ? 'allow' : 'deny'}">${ok === r.contract.length ? '✓ DOCS MATCH THE LIVE API' : `✕ ${r.contract.length - ok} OPERATION${r.contract.length - ok === 1 ? '' : 'S'} DON'T MATCH THE API`}</div>`;
      h += `<div class="why"><b>${esc(r.title)}</b> v${esc(r.version)} · ${esc(r.server || 'no server')} · ${r.ops.length} operation${r.ops.length === 1 ? '' : 's'}</div>`;
      h += `<div class="lh" style="margin:10px 0 2px">RENDERED DOCS <span>like Swagger UI</span></div>` + r.ops.map(o => `<details class="stp"><summary class="tr">${badge(o.method)}<b>${esc(o.path)}</b> ${esc(o.summary)} ${o.secured ? '🔒' : ''}</summary><pre class="slog">${esc([o.opId ? 'operationId: ' + o.opId : '(no operationId)'].concat(o.params.length ? ['PARAMETERS'].concat(o.params.map(p => `  ${p.name} (${p.in}${p.required ? ', required' : ''})`)) : [], o.body ? ['REQUEST BODY ' + o.body.types.join(', ')] : [], ['RESPONSES ' + o.codes.join(' · ')]).join('\n'))}</pre></details>`).join('');
      h += `<div class="lh" style="margin:10px 0 2px">CONTRACT TEST <span>docs vs the real API</span></div>` + r.contract.map(c => `<div class="tr ${c.ok ? 'ok' : 'bad'}">${badge(c.op.method)}${esc(c.op.path)}<br><i>${esc(c.msg)}</i></div>`).join('');
    }
    return h + findingsHTML(esc, r.findings);
  }
  function render(body, l, api) {
    const ch = l.challenge || {}; const esc = api.esc; const mode = modeOf(l);
    const saved = api.drafts[l.id]; const text = saved != null ? saved : (ch.starter != null ? ch.starter : DEFAULTS[mode]);
    const file = mode === 'spec' ? 'openapi.yaml' : 'requests.http';
    const btn = mode === 'spec' ? '▶ lint + contract test' : '▶ send requests';
    const blurb = mode === 'spec' ? 'Validates your OpenAPI 3 document, renders it like Swagger UI, then contract-tests every operation against the simulated Pet Shelter API: are the real status codes documented, do the schemas match, is every write secured?'
      : 'Sends every request (separated by ###) to the simulated Pet Shelter API at https://api.shelter.example, with a DNS/TCP/TLS packet flow. Use @name = value and {{name}} for variables; {{$env CLIENT_SECRET}} for secrets; curl commands work too. After each response {{id}}, {{etag}}, {{access_token}}, {{sid}}, {{next}} are filled in for you. Sandbox token for writes: Authorization: Bearer demo-token.';
    body.innerHTML = `<div class="lab dk"><div class="col"><div class="lh">${file} <span>edit me · Ctrl+Enter runs</span></div><textarea id="labText" spellcheck="false">${esc(text)}</textarea></div>
      <div class="col"><div class="lh">API LAB <span>${mode === 'spec' ? 'OpenAPI 3 · contract test' : 'api.shelter.example · 203.0.113.10'}</span></div>
        <div class="btnrow"><button class="btn" id="runBtn">${btn}</button><button class="btn ghost" id="resetBtn">RESET</button></div>
        <div id="labOut" class="labout"><span class="cm">${blurb}</span></div></div></div>` + api.taskBar(l);
    const ta = body.querySelector('#labText');
    ta.oninput = () => api.drafts[l.id] = ta.value;
    ta.onkeydown = e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); body.querySelector('#runBtn').click(); }
      else if (e.key === 'Tab') { e.preventDefault(); const p = ta.selectionStart; ta.value = ta.value.slice(0, p) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = p + 2; api.drafts[l.id] = ta.value; }
      else if (e.key === 'Enter' && mode === 'spec') { const p = ta.selectionStart; const line = ta.value.slice(0, p).split('\n').pop(); let ind = (line.match(/^\s*/) || [''])[0]; if (/:\s*$/.test(line)) ind += '  '; else if (/^\s*- [\w"'.-]+:/.test(line)) ind += '  '; e.preventDefault(); ta.value = ta.value.slice(0, p) + '\n' + ind + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = p + 1 + ind.length; api.drafts[l.id] = ta.value; }
      e.stopPropagation();
    };
    const out = body.querySelector('#labOut');
    body.querySelector('#runBtn').onclick = () => {
      const r = run(mode, ta.value, ch);
      let h = renderResult(esc, r);
      if (ch.check) { let res; try { res = ch.check(r, o => run(mode, ta.value, Object.assign({}, ch, o))); } catch (e) { res = 'check error: ' + e.message; }
        if (res === true) { api.solve(l.id); h = `<div class="dec allow" style="margin-bottom:8px">✓ Challenge requirements met</div>` + h; }
        else h = `<div class="dec imp" style="margin-bottom:8px;font-size:12px">Challenge: ${esc(typeof res === 'string' ? res : 'not met yet')}</div>` + h; }
      out.innerHTML = h; out.scrollTop = 0;
    };
    body.querySelector('#resetBtn').onclick = () => { api.drafts[l.id] = null; render(body, l, api); };
  }
  return { render, run, DEFAULTS, modeOf };
})();
