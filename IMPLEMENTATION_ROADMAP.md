# QuiltBox Implementation Roadmap

## Current Status

**Last Updated:** October 2, 2026

The QuiltBox implementation roadmap is still split into focused layer documents, but the project has moved beyond the earlier foundational fixes and into a stabilization and polish phase.

- `IMPLEMENTATION_ROADMAP_FRONTEND.md` — frontend editor, UI, library, and board behavior
- `IMPLEMENTATION_ROADMAP_BACKEND.md` — Rails API, persistence, and server-side integration
- `IMPLEMENTATION_ROADMAP_TESTING.md` — tests, coverage, and remaining quality gaps

### ✅ Recent Fixes and Extraction

- **Board editor fixes are complete** — imported block-image drag updates by the actual shape `id`, header controls are wired and functioning, and manual board sizing accepts partial numeric values without unexpected resets.
- **Board viewport pan extraction is complete** — zoomed-board interaction now lives in `src/hooks/useBoardViewportPan.js`, while the canvas component remains render-focused.
- **Board save payload cleanup is complete** — legacy `construction` / `canvas_data` restrictions were removed for image-only board models, leaving preview image + `metadata.board` as the live board contract.
- **Repository browser work is complete** — the nested folder tree and modal-based folder actions were stabilized and the root folder now remains the backend-owned source of truth.
- **Hook extraction and code cleanup is complete** — the repository folder row behavior was moved into a dedicated hook, keeping the row component focused on rendering.
- **Auth startup latency and session stability work is complete** — the app now deduplicates in-flight session refreshes and keeps the backend warm-start path stable.
- **Privacy and terms pages are in place** — the app includes dedicated markdown-backed privacy policy and terms-of-service views.
- **Shape fill UX cleanup is complete** — the fill panel now supports immediate color updates, explicit fabric apply behavior, clear-fill control, and clean override between color and fabric fills with the default stroke restored when clearing.

### 📋 Current Priorities

1. **Polish the existing editor and board flows**
   - Keep board interaction behavior stabilized: drag, zoom, center guides, snap, and manual dimension handling.
   - Continue validating the image-only board save model and UI save semantics.

2. **Complete export and file-interop features**
   - Add client-side PNG/SVG export support.
   - Expand to PDF/TXT import-export workflows as needed.

3. **Add missing persistence and workflow enhancements**
   - Continue work on auto-save or local draft persistence.
   - Add broader validation for Quilt payload contracts and save errors.

4. **Tighten the testing net**
   - Keep board editor regression tests and repository UI tests in place.
   - Extend coverage for advanced Quilt editor flows, export helpers, and backend validation edges.

### ⚙️ Overall Assessment

The app has moved past the foundational editor and board fix stage. The majority of core functionality is in place, including block/quilt editing, gallery flows, save/load, repository management, and the main board editor corrections. The remaining work is now weighted toward export features, quality polish, and deeper workflow validation rather than core architecture.

For full detail, review the split documents above.
