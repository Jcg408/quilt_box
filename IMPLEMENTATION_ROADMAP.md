# QuiltBox Implementation Roadmap

## Current Status

**Last Updated:** September 11, 2026

The QuiltBox implementation roadmap has been split into focused layer documents:

- `IMPLEMENTATION_ROADMAP_FRONTEND.md` — frontend editor, UI, and client integration
- `IMPLEMENTATION_ROADMAP_BACKEND.md` — Rails API, persistence, and server-side functionality
- `IMPLEMENTATION_ROADMAP_TESTING.md` — tests, coverage, and quality planning

### ✅ Recent Fixes and Extraction

- **Board editor fixes are in place** — imported image drag updates by actual shape `id`, header controls are wired, and manual board sizing accepts partial values without resetting to defaults unexpectedly
- **Board viewport pan extraction is complete** — zoomed-board drag logic now lives in `src/hooks/useBoardViewportPan.js`, while `EditorCanvas.jsx` remains focused on rendering; the board also resets to its original origin when zoom returns to 1
- **Board save payload cleanup is complete** — legacy `construction` / `canvas_data` restrictions were removed for image-only board models, leaving preview image + `metadata.board` as the persisted board contract
- **Auth startup latency investigation is complete** — the slow session delay was traced to the Rails session bootstrap path and redundant frontend session refreshes; the app now deduplicates in-flight session fetches and the Render service was configured for a warm production service
- **Privacy and terms pages have been added** — the app now includes dedicated privacy policy and terms of service views with markdown-based content routed from the landing page footer

### 📋 Next Immediate Steps

1. **Board Editor Stability** — editor usability and save-path fixes
   - Maintain the board editor fix set: imported block-image drag, header control wiring, manual width/height entry behavior, and zoomed-board panning when the board exceeds the viewport
   - Keep the save payload contract aligned for preview-image-only boards without reintroducing legacy payload requirements
   - Confirm the zoomed-board drag state resets cleanly when zoom returns to 1 so the board stays anchored at its original origin

2. **Design Management** — Improve save validation and error handling
   - Enforce required design name clearly in `BlockDesignForm.jsx`
   - Map backend validation errors to the save form instead of only showing a generic message
   - Preserve form state and keep the save modal open on failure for user correction
   - Defer UI error banner design until the UX layout and style are decided
   - Add backend payload validation for serialized canvas shapes to ensure safe save data
- Surface explicit backend validation messages for duplicate save or design validation failures

3. **Quilt Editor Integration** — Quilt save flow is now wired to backend persistence
   - Connected `src/components/quilt-editor` to the Rails `QuiltDesign` API
   - Implemented and validated the `layout_matrix` payload contract for cells and blocks
   - Keep Tailwind styling and route path changes deferred until editor behavior is stable
   - Refactor `src/components/quilt-editor/QuiltBoard.jsx` into render-only board subcomponents and centralize image caching in `useBoardImageCache`
   - Added explicit recent-color target handling for Cell vs Background fill in the quilt editor
   - Preserved background fabric state when switching between background color and fabric fill modes
   - Completed copy/paste UX refinement: copy selected block, choose target cell, then paste to place
   - Added multi-cell board selection and explicit Apply Fill workflow for selected cell ranges
- Completed rotation + snap-to-grid support for placed blocks: in-place center rotation, hold-to-rotate controls, and a 5° snap toggle for precise placement

4. **Fabric Fill UX** — Review in QA, not an active blocker
   - Fabric image fill now uses natural-size rendering with a shared Konva pattern helper for both block and quilt editors
   - Block editor transform behavior was fixed so live resize/rotate no longer stretches or mis-rotates fabric fills
   - Monitor usability around the fabric pattern controls during user testing
   - Optimize imported fabric preview images in the API serializer using Active Storage variants, while keeping the original file available for download

5. **Export Features** — PNG/SVG export and print templates
   - Implement client-side export using Konva's built-in methods
   - Add export buttons to the editor or design cards
   - Keep server-side export endpoints in sync with UI expectations

For full details, review the split documents above.
