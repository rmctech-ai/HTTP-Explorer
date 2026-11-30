window.COURSE = {
 "short": "HTTP & APIs",
 "key": "http-explorer-v1",
 "prompt": "$",
 "termTitle": "terminal",
 "where": "shell",
 "lab": "api",
 "handsOn": "API Lab challenge",
 "errRe": "^HTTP\\/[\\d.]+ [45]\\d\\d|\\b(400|401|403|404|405|406|409|412|415|422|429|500|503) [A-Z]|error|Error|ENOTFOUND|refused|blocked|CRITICAL|HIGH",
 "cats": [["all", "ALL"], ["http", "HTTP"], ["rest", "REST APIS"], ["sec", "API SECURITY"], ["docs", "DOCS & TESTS"], ["cloud", "APIS ON AWS"]],
 "catTitle": { "http": "HOW HTTP WORKS", "rest": "DESIGNING REST APIS", "sec": "AUTH & API SECURITY", "docs": "DOCUMENTING & TESTING", "cloud": "PRODUCTION APIS ON AWS" },
 "kinds": {
  "http": ["HTTP", "#0d9488"],
  "curl": ["CURL", "#2563eb"],
  "json": ["JSON", "#7c3aed"],
  "yaml": ["OPENAPI", "#9333ea"],
  "code": ["CODE", "#1d63ed"],
  "cli": ["AWS CLI", "#d97706"],
  "err": ["FAILURE", "#e11d48"]
 },
 "layers": ["THE WIRE", "MESSAGES", "RESOURCE DESIGN", "RELIABILITY", "SECURITY", "PRODUCTION"],
 "levels": [[0, "404 NOT FOUND"], [150, "GET REQUESTER"], [400, "HEADER READER"], [800, "REST BUILDER"], [1300, "TOKEN BEARER"], [2000, "API ENGINEER"], [2900, "API ARCHITECT"]]
};
COURSE.errRe = new RegExp(COURSE.errRe);
