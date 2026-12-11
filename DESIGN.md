# Projects Showcase design

**Identity (2026-12-11):** a museum archive — black on white, hard catalogue rules, one archival red for numbers;
each record is filed as an archive card with a numbered specimen label.

The page uses the shared **Reader shell** structure (`app/reader-shell.css`, `components/reader-shell.tsx`, rules in
`READER.md`; shell files byte for byte). The identity is a layer in `app/globals.css` that re-points the `--rs-*`
tokens and dresses the shell's pieces.

## Type

- **Space Grotesk** for names, headings and reading (`--font-display`).
- **Space Mono** 400/700 for catalogue labels: eyebrow, nav, meta, tags, chips, counts, buttons (`--font-mono`).

## Palette and contrast (WCAG, light / dark)

| Role | Light | Dark | Ratio |
|---|---|---|---|
| Page / text | `#ffffff` / `#0a0a0a` | `#0b0b0b` / `#f4f4f4` | 19.8 / 17.9 |
| Muted text | `#4a4a4a` | `#b5b5b5` | 8.9 / 9.6 (7.9 / 8.5 on `--rs-surface`) |
| Archive red (numbers, focus) | `#b3261e` | `#ff8a80` | 6.5 / 8.6 |
| Button | white on black | black on `#f4f4f4` | 19.8 / 17.9 |
| Field edges | `#6b6b6b` (inputs and chips use the black rule) | `#7a7a7a` | 5.3 / 4.6 |

## Signature

- **Specimen labels**: each record card opens with a ruled label strip, "Sample" and a large red number
  (`No. 001`, the record id padded). The strip is `aria-hidden`; the meta line still says "sample record 1" in words.
- Double rules under the top bar, above the MCP note and the footer, like catalogue drawers; square corners throughout.

## Page

- Head: says what the page is (an index rendered from `data/projects.json`), that the two records are samples,
  and links to the real project list on bookchaowalit.com.
- Toolbar: GET search and All / Featured chips with counts that follow the search; a count line; an empty state
  with a way back. On 1024px and wider the toolbar is a boxed index card on the left.
- Records: one archive card each (specimen label, featured or supporting, description, technologies).
- MCP: the three read-only tools of `/api/mcp` and a 44px Copy endpoint URL button with a status message.
- Floor: text ≥ 12px, targets ≥ 44px, 4.5:1 text in light and dark, forced colors, no horizontal scroll at 320px.
