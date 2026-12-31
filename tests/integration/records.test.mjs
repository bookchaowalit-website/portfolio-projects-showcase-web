// data/projects.json, the MCP route, the page with its search and view, and the sitemap of one running build agree.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const BASE = process.env.BASE_URL;
if (!BASE) throw new Error("Run these tests with `npm run test:server`.");
const { projects } = JSON.parse(readFileSync(new URL("../../data/projects.json", import.meta.url), "utf8"));
const tool = async (name, args) => {
  const response = await fetch(`${BASE}/api/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  });
  return (await response.json()).result;
};
/** The page's HTML without the data scripts that repeat every record. */
const shown = async (path) => (await (await fetch(BASE + path)).text()).replace(/<script[\s\S]*?<\/script>/g, "");
const names = (list) => list.map((project) => project.name).sort();
const onPage = (html) => projects.filter((project) => html.includes(project.description)).map((project) => project.name).sort();

test("MCP returns the records of the data file, and the page shows each of them", async () => {
  assert.deepEqual((await tool("get_all")).projects, projects);
  assert.deepEqual(onPage(await shown("/")), names(projects));
  for (const project of projects) assert.deepEqual((await tool("get_by_id", { id: project.id })).project, project);
});

test("a search finds the same records over MCP and on the page", async () => {
  for (const word of ["portfolio", "EXPRESS", "s", "no-such-word-anywhere"]) {
    const answer = names((await tool("search", { query: word })).projects);
    assert.deepEqual(onPage(await shown(`/?${new URLSearchParams({ q: word })}`)), answer, word);
  }
});

test("the Featured view shows the featured records only, alone and with a search", async () => {
  assert.deepEqual(onPage(await shown("/?view=featured")), names(projects.filter((project) => project.featured)));
  assert.deepEqual(onPage(await shown("/?view=featured&q=express")), []);
  assert.deepEqual(onPage(await shown("/?view=unknown")), names(projects));
});

test("the sitemap's only address is the page", async () => {
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname), ["/"]);
});

test("null arguments are the same as none", async () => {
  assert.deepEqual((await tool("search", null))?.projects, projects);
});
