import { expect, open, test } from "./fixtures";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

// The two sample records, as written in data/projects.json.
const status = (page: import("@playwright/test").Page, text: string) =>
  expect(page.getByRole("status").filter({ hasText: text })).toBeVisible();

test("the index shows both records, and search and the Featured view narrow it, kept after reload", async ({
  page,
}) => {
  await open(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A small index");
  await expect(page.getByRole("article")).toHaveCount(2);
  await status(page, "2 sample records");

  await page
    .getByRole("navigation", { name: "View" })
    .getByRole("link", { name: /^Featured/ })
    .click();
  await expect(page).toHaveURL((url) => url.searchParams.get("view") === "featured");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Portfolio Site" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Portfolio Site" })).toBeVisible();

  await page.getByRole("searchbox", { name: "Search records" }).fill("express");
  await page.getByRole("searchbox", { name: "Search records" }).press("Enter");
  await expect(page.getByRole("heading", { name: "No record matches" })).toBeVisible();
  // the chip counts follow the search: Featured is empty, All has one
  await page.getByRole("navigation", { name: "View" }).getByRole("link", { name: /^All/ }).click();
  await expect(page.getByRole("heading", { name: "API Server" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(
    page
      .getByRole("list", { name: "API Server technologies" })
      .or(page.getByLabel("API Server technologies")),
  ).toContainText("Node.js");

  await page.getByRole("searchbox", { name: "Search records" }).fill("zzz");
  await page.getByRole("searchbox", { name: "Search records" }).press("Enter");
  await page.getByRole("link", { name: "Show all records" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
});

test("Search the index jumps to the search field and the MCP link and endpoint copy work", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("link", { name: "Search the index" }).click();
  await expect(page.getByRole("searchbox", { name: "Search records" })).toBeFocused();
  await page.keyboard.type("api");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article")).toHaveCount(1);

  await page.getByRole("button", { name: "Copy endpoint URL" }).click();
  await status(page, "Endpoint URL copied.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    `${new URL(page.url()).origin}/api/mcp`,
  );
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
});

test("MCP: the catalog lists three tools and each tool answers from the data file, with clear errors", async ({
  request,
}) => {
  const catalog = await (await request.get("/api/mcp")).json();
  expect(catalog.tools.map((tool: { name: string }) => tool.name)).toEqual([
    "get_all",
    "get_by_id",
    "search",
  ]);
  const call = async (name: string, args: unknown) =>
    (
      await request.post("/api/mcp", {
        data: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } },
      })
    ).json();

  expect(
    (await call("get_all", {})).result.projects.map((project: { id: string }) => project.id),
  ).toEqual(["1", "2"]);
  expect((await call("get_by_id", { id: "2" })).result.project.name).toBe("API Server");
  expect(
    (await call("search", { query: "typescript" })).result.projects.map(
      (project: { name: string }) => project.name,
    ),
  ).toEqual(["Portfolio Site"]);
  expect((await call("get_by_id", { id: "99" })).error.code).toBe(-32602);
  expect((await call("nope", {})).error.message).toContain("Unknown tool");
  const list = await (
    await request.post("/api/mcp", { data: { jsonrpc: "2.0", id: 2, method: "tools/list" } })
  ).json();
  expect(list.result.tools).toHaveLength(3);
  const bad = await request.post("/api/mcp", {
    data: Buffer.from("{nope"),
    headers: { "content-type": "application/json" },
  });
  expect(bad.status()).toBe(400);
  expect((await bad.json()).error.code).toBe(-32700);
});

test("security headers, a real 404 page, the old list redirect, sitemap and robots", async ({
  request,
}) => {
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
  const moved = await request.get("/more-projects", { maxRedirects: 0 });
  expect(moved.status()).toBe(308);
  expect(moved.headers().location).toBe("https://bookchaowalit.com/");
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
  expect((await request.get("/robots.txt")).status()).toBe(200);
});
