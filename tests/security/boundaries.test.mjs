// What the running site must refuse: script from the address bar, framing by other sites, a redirect a caller
// can steer, and MCP input that reaches for anything but the two records.
import assert from "node:assert/strict";
import { test } from "node:test";

const BASE = process.env.BASE_URL;
if (!BASE) throw new Error("Run these tests with `npm run test:server`.");
// The path is appended as written, so that "//host" stays a path of this server.
const send = (path, init) => fetch(new Request(BASE + path, { redirect: "manual", ...init }));
const post = (body) => send("/api/mcp", { method: "POST", headers: { "content-type": "application/json" }, body });
const call = async (name, args) => (await post(JSON.stringify({ id: 1, method: "tools/call", params: { name, arguments: args } }))).json();

test("script in the search words or the view is never markup", async () => {
  for (const attack of ['"><img src=x onerror=alert(1)>', "</script><script>alert(2)</script>"]) {
    for (const path of ["/?q=", "/?view=", "/?view=featured&q="]) {
      const response = await send(path + encodeURIComponent(attack));
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.ok(!html.includes("<img src=x"), `${path} ${attack}`);
      assert.ok(!html.includes("<script>alert(2)"), `${path} ${attack}`);
    }
  }
});

test("search words are cut at 80 characters", async () => {
  const html = await (await send(`/?q=${"a".repeat(80)}TAIL`)).text();
  assert.ok(html.includes(`value="${"a".repeat(80)}"`));
  assert.ok(!html.includes(`value="${"a".repeat(80)}TAIL`));
});

test("an id that names no record gets an error and nothing else", async () => {
  for (const id of ["__proto__", "constructor", "1' OR '1'='1", 1, null]) {
    const answer = await call("get_by_id", { id });
    assert.equal(answer.result, undefined, String(id));
    assert.equal(answer.error.code, -32602, String(id));
  }
  for (const name of ["__proto__", "toString", "delete_project"]) assert.equal((await call(name, {})).error.code, -32602, name);
});

test("a broken request gets a plain error without a stack trace or server path", async () => {
  for (const body of ["", "{broken", "null"]) {
    const response = await post(body);
    assert.equal(response.status, 400, body);
    assert.deepEqual(await response.json(), { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  }
});

test("every answer carries the promised headers and is closed to other sites' scripts", async () => {
  for (const path of ["/", "/api/mcp", "/no-such-page", "/sitemap.xml"]) {
    const { headers } = await send(path, { headers: { origin: "https://evil.example" } });
    assert.equal(headers.get("x-content-type-options"), "nosniff", path);
    assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin", path);
    assert.equal(headers.get("content-security-policy"), "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com", path);
    assert.equal(headers.get("access-control-allow-origin"), null, path);
  }
});

test("redirects never leave our own site", async () => {
  for (const path of ["/more-projects?url=https://evil.example", "//evil.example/", "/more-projects//evil.example"]) {
    let at = path;
    for (let hop = 0; hop < 4; hop++) {
      const location = (await send(at)).headers.get("location");
      if (!location) break;
      at = location;
      if (!location.startsWith("/") || location.startsWith("//")) break;
    }
    const origin = new URL(at, "https://projects-showcase.bookchaowalit.com").origin;
    assert.ok(["https://bookchaowalit.com", "https://projects-showcase.bookchaowalit.com"].includes(origin), `${path} → ${at}`);
  }
});
