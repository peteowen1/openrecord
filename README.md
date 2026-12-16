# Public Figures (`publicfigures.com.au`)

Independent Australian public data, Freedom of Information records, and statistical almanac.

## Architecture

- **Zero-framework static build** (`node scripts/build.mjs`, zero external runtime dependencies, builds in `< 200ms`).
- **Design system:** Antipodean Almanac — archival rag paper (`#F5F2EA`), unified charcoal ink (`#181C26`), letterpress ultramarine (`#163066`), antique brass (`#A65E14`), self-hosted `Source Serif 4`, `Libre Franklin`, and `IBM Plex Mono`, plus high-contrast dark mode.
- **Live data feeds:** All 6 civic data desks hydrate directly from open Cloudflare R2 pipelines (`https://data.inthegame.blog/`):
  - `/foi/` — Commonwealth FOI Commons (`5,723+` verified FOI tables across `40` agencies), OAIC Secrecy Scorecard (`228` agencies, `43`-year series + YTD), and ANAO Performance Audits.
  - `/housing/` — ABS `BA_GCCSA` National Building Approvals vs 1.2M Housing Accord target + NSW 128-council DA speed & backlog.
  - `/spend/` — AusTender OCDS contract cost overruns + AEC Political Donors × AusTender cross-link.
  - `/health/` — AIHW MyHospitals (`351` public hospitals ED 4-hour performance & elective surgery wait times).
  - `/cost/` — Ad-free CDR Open Banking mortgages & savings loyalty cliffs, CDR Energy plans, AEMO 5-minute NEM wholesale prices, and WA FuelWatch.
  - `/environment/` — National Pollutant Inventory (`2,514` industrial facilities across `923` postcodes).
- **Editorial discipline:** Draft working notes in `content/drafts/` are **only** rendered when `INCLUDE_DRAFTS=1` (`npm run build:drafts`, previewed on `dev`). Production `main` builds never include drafts.

## Commands

```bash
npm run build         # Production static build -> dist/ (no drafts)
npm run build:drafts  # Preview build with /drafts/ -> dist/
npm run dev           # Build with drafts and serve at http://127.0.0.1:4321
npm test              # Verify production + draft builds, links, JS syntax, and zero draft leaks
```
