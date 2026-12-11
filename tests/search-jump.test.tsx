// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { SearchJump } from "@/components/search-jump";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("SearchJump", () => {
  it("links to the search field and moves focus into it", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = '<input id="rs-search-q" type="search" />';
    const root = createRoot(host.appendChild(document.createElement("div")));
    act(() => root.render(<SearchJump targetId="rs-search-q">Search the index</SearchJump>));
    const link = host.querySelector("a")!;
    expect(link.getAttribute("href")).toBe("#rs-search-q");
    expect(link.className).toBe("rs-button");
    await act(async () => { link.click(); });
    expect(document.activeElement?.id).toBe("rs-search-q");
    act(() => root.unmount());
    host.remove();
  });

  it("does nothing harmful when the field is missing", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    act(() => root.render(<SearchJump targetId="missing-field">Search the index</SearchJump>));
    await act(async () => { host.querySelector("a")!.click(); });
    expect(document.activeElement?.id).not.toBe("missing-field");
    act(() => root.unmount());
    host.remove();
  });
});
