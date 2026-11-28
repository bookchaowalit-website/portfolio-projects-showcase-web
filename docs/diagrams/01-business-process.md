# 01 — Business process (As-Is / To-Be)

portfolio-projects-showcase-web คือเว็บ Next.js ที่โชว์ตัวอย่างโปรเจกต์ 2 รายการ (placeholder จาก `data/projects.json`) ให้ผู้เยี่ยมชมค้นหาและสลับมุมมอง All / Featured เป็นรายการการ์ด (ไม่มีหน้ารายละเอียด) พร้อม endpoint `/api/mcp` แบบอ่านอย่างเดียวที่ให้ข้อมูลชุดเดียวกัน ไม่มีการแก้ไขหรือเก็บข้อมูลผู้ใช้

Last reviewed: 2026-11-28 · commit `354e5ef`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart LR
  V["Visitor opens / (optional ?q and ?view)"] --> PAGE["app/page.tsx server component"]
  PAGE --> PARSE["query trimmed to 80 chars; parseView: unknown value means all"]
  PARSE --> DATA["PROJECTS from data/projects.json (2 sample records)"]
  DATA --> FILTER["filterProjects: name, description, tech within view"]
  FILTER --> PICK{"any match?"}
  PICK -->|yes| CARDS["card list: every match with description and tech tags"]
  PICK -->|no| EMPTY["empty state: link back to /"]
  PAGE --> TOOLBAR["search form and All / Featured links, always shown; plain GET navigation, state lives in URL"]
  PAGE --> COPY["MCP section, always shown: Copy endpoint via navigator.clipboard.writeText"]
  COPY -->|"clipboard blocked"| SHOW["show URL to copy by hand"]
  AGENT["MCP client"] --> GET["GET /api/mcp: JSON catalog of 3 tools"]
  AGENT --> POST["POST /api/mcp JSON-RPC: initialize, tools/list, tools/call"]
  POST --> TOOLS["get_all, get_by_id, search over same PROJECTS"]
  POST -->|"bad JSON, unknown method or tool, unknown id"| ERR["400 with JSON-RPC error"]
```

Sources: `app/page.tsx`, `components/showcase-view.tsx`, `components/copy-endpoint.tsx`, `lib/projects.ts`, `data/projects.json`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `PRODUCT.md`

ข้อเท็จจริงจากโค้ด:

- สองระเบียนเป็นข้อมูลตัวอย่าง ไม่ใช่รายการโปรเจกต์จริง (ของจริงอยู่ที่ portfolio-site-web); ไม่มี storage ไม่มีการแก้ไข
- `POST /api/mcp` ตอบ status 400 กับทุก error รวมถึง method หรือ tool ที่ไม่รู้จัก และไม่มีการจัดการ notification แยก
- ไม่มีข้อมูลผู้ใช้ถูกเก็บ ยกเว้นรายงาน error ไป Sentry เมื่อมี `NEXT_PUBLIC_SENTRY_DSN` (`beforeSend` ลบ request, user, breadcrumbs, extra, ตัด query/hash ใน URL และข้อความ error, ไม่ส่ง performance transaction); ค่านี้ตั้งบน Vercel จริงหรือไม่ [ต้องยืนยัน]
- CI (push/PR ไป main) กับ deploy เป็นคนละเส้นทาง CI ไม่ได้ trigger deploy; การ deploy: Vercel Git link ของโปรเจกต์ `bookchaowalit-projects-showcase-frontend` ชี้ repo นี้ branch production `main` (ตรวจผ่าน Vercel API 2026-11-28) push ไป main จึง deploy; production = `354e5ef` ส่วน main HEAD `6ebd455` ล้ำหน้าเฉพาะ commit ใน `docs/`

## To-Be (ไม่มี)

ไม่มี To-Be ที่เขียนไว้ (เรื่อง deploy ที่ `PRODUCT.md` ให้ owner เชื่อม Vercel Git กับ repo นี้ (owner action D9) เสร็จแล้ว ตรวจ 2026-11-28)

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | push ไป main ไม่ deploy (Vercel Git link ชี้ repo เก่า ตาม PRODUCT.md 2026-10-23) → push = deploy | done | owner | `PRODUCT.md` §Live URL and deploy state, owner action D9; Vercel API 2026-11-28: project `bookchaowalit-projects-showcase-frontend` Git link → `bookchaowalit-website/portfolio-projects-showcase-web`, production branch `main` |
| G2 | ไม่มี To-Be ของกระบวนการ (เช่น ใช้ข้อมูลโปรเจกต์จริงแทน placeholder) → owner กำหนด | decide | owner | ไม่มีใน `PRODUCT.md` / `specs/` |

## Open questions

- ไม่มีคำถามค้างเรื่อง deploy (production ตรงกับ commit ที่ review)
