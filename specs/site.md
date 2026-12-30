# Requirements and acceptance criteria: portfolio-projects-showcase-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from `PRODUCT.md`, the code and the behaviour that the
tests already hold; it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom and what it must not claim: `PRODUCT.md`.

Tests in `e2e/` run in a browser; `npm test` starts them through `tests/browser-workflows.test.ts`.

## Acceptance criteria

### AC-01 The index

- **Given / when:** A visitor opens `/`.
- **Then:** Both records from `data/projects.json` show as cards, the page says they are samples and links to bookchaowalit.com for the real projects.
- **Checked by:**
  - `tests/home.test.tsx`: "renders both sample records, says they are samples and links to the hub"
  - `e2e/showcase.e2e.ts`: "the index shows both records, and search and the Featured view narrow it, kept after reload"

### AC-02 Search

- **Given / when:** The visitor searches by name, description or technology.
- **Then:** Only matching records show, whatever the letter case or spaces around the query, and the count says how many. Only the first 80 characters of the query are used.
- **Checked by:**
  - `tests/projects.test.ts`: "searches name, description and technology, case-insensitive and trimmed"
  - `tests/home.test.tsx`: "filters to featured and by search, keeping the view in the form"
  - `e2e/showcase.e2e.ts`: "the index shows both records, and search and the Featured view narrow it, kept after reload"

### AC-03 All and Featured

- **Given / when:** The visitor switches between All and Featured.
- **Then:** Featured shows only the featured record. The view is in the address, so it stays after a reload, and it is kept when the visitor searches.
- **Checked by:**
  - `tests/projects.test.ts`: "shows both records in the all view and only the featured one in the featured view"
  - `tests/home.test.tsx`: "filters to featured and by search, keeping the view in the form"
  - `e2e/showcase.e2e.ts`: "the index shows both records, and search and the Featured view narrow it, kept after reload"

### AC-04 Nothing matches

- **Given / when:** A search or view matches no record.
- **Then:** The page says no record matches and offers "Show all records", which shows both again.
- **Checked by:**
  - `tests/home.test.tsx`: "shows an empty state with a way back"
  - `e2e/showcase.e2e.ts`: "the index shows both records, and search and the Featured view narrow it, kept after reload"

### AC-05 Jump to search by keyboard or pointer

- **Given / when:** The visitor follows "Search the index".
- **Then:** Focus moves to the search field, so they can type and press Enter.
- **Checked by:**
  - `tests/search-jump.test.tsx`: "links to the search field and moves focus into it"
  - `e2e/showcase.e2e.ts`: "Search the index jumps to the search field and the MCP link and endpoint copy work"
- **Not caught by a test:** tabbing through the whole page with the keyboard only. Do it by hand before a release.

### AC-06 Copy the endpoint address

- **Given / when:** The visitor presses "Copy endpoint URL".
- **Then:** The `/api/mcp` address of this site is copied and the page says so. If the browser blocks the clipboard, the address is shown to copy by hand.
- **Checked by:**
  - `tests/copy-endpoint.test.tsx`: "copies the MCP URL and reports a blocked clipboard"
  - `e2e/showcase.e2e.ts`: "Search the index jumps to the search field and the MCP link and endpoint copy work"

### AC-07 MCP answers from the same records

- **Given / when:** A client calls `/api/mcp`.
- **Then:** A GET gives the catalog, and `get_all`, `get_by_id` and `search` answer from the same two records as the page. No tool adds or changes anything.
- **Checked by:**
  - `tests/mcp.test.ts`: "get_all returns the real records"
  - `tests/mcp.test.ts`: "search matches technologies too"
  - `tests/mcp.test.ts`: "GET describes the same tools"
  - `e2e/showcase.e2e.ts`: "MCP: the catalog lists three tools and each tool answers from the data file, with clear errors"

### AC-08 MCP wrong input

- **Given / when:** A client asks for an unknown id, tool or method, or sends broken JSON.
- **Then:** The answer is a JSON-RPC error.
- **Checked by:**
  - `tests/mcp.test.ts`: "get_by_id opens one record and errors on an unknown id"
  - `tests/mcp.test.ts`: "rejects an unknown tool instead of echoing it back"
  - `tests/mcp.test.ts`: "answers an unknown method and malformed JSON with JSON-RPC errors"

### AC-09 Unknown and old addresses

- **Given / when:** A visitor opens an unknown address or the old `/more-projects`.
- **Then:** An unknown address gives status 404 with "Page not found". `/more-projects` redirects for good to bookchaowalit.com.
- **Checked by:**
  - `e2e/showcase.e2e.ts`: "security headers, a real 404 page, the old list redirect, sitemap and robots"
  - `tests/redirects.test.ts`: "sends the retired /more-projects page to the portfolio hub for good"

### AC-10 Framing and referrer

- **Given / when:** A browser loads a page of this site.
- **Then:** The headers stop content type guessing, send only the origin to other sites (nothing from HTTPS to HTTP), and let only the site's own address, bookchaowalit.com and its subdomains show the site in a frame.
- **Checked by:**
  - `e2e/showcase.e2e.ts`: "security headers, a real 404 page, the old list redirect, sitemap and robots"

### AC-11 Request and user fields are removed from error reports

- **Given / when:** The page or the server fails.
- **Then:** With no Sentry address, reporting is switched off. With one: User, request data, breadcrumbs and extra context are removed from each error, and query strings of addresses in its text are cut. Free text is not searched for personal data. The SDK's own session and delivery reports do not pass this filter. Errors raised inside the SDK itself skip it too. Local variables in exception stack frames are also removed.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"
  - `tests/sentry.test.ts`: "scrubEvent removes local variables from stack frames"

### AC-12 Query strings are cut from error reports

- **Given / when:** An error carries an address with a `?` or `#` part.
- **Then:** Addresses in the message and in stack file names lose their query. A word in free text that is only `?word` or `#word`, with no `=`, stays. A server error keeps the request method and route. Of the contexts only those about the platform (system, runtime, browser, device, app) are kept, unchanged.
- **Checked by:**
  - `tests/sentry.test.ts`: "drops the request path that captureRequestError adds and strips query strings"
  - `tests/sentry.test.ts`: "strips query strings from URLs in the exception message, frames and debug images"
  - `tests/sentry.test.ts`: "strips queries from the top-level message, logentry and fingerprint of a thrown string"
  - `tests/sentry.test.ts`: "strips a query glued to a bare word with no scheme or leading slash"

## Done when

1. `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass, and so does CI on the pull request.
2. Every criterion above still holds. A change of behaviour changes its criterion and its test in the same pull request.
3. After the merge the live address in `PRODUCT.md` answers 200 and shows the change.
