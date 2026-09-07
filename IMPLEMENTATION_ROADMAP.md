# QuiltBox Implementation Roadmap

## Current Status

**Last Updated:** August 24, 2026

The QuiltBox implementation roadmap has been split into focused layer documents:

- `IMPLEMENTATION_ROADMAP_FRONTEND.md` — frontend editor, UI, and client integration
- `IMPLEMENTATION_ROADMAP_BACKEND.md` — Rails API, persistence, and server-side functionality
- `IMPLEMENTATION_ROADMAP_TESTING.md` — tests, coverage, and quality planning

### 📋 Next Immediate Steps

1. **Design Management** — Improve save validation and error handling
   - Enforce required design name clearly in `BlockDesignForm.jsx`
   - Map backend validation errors to the save form instead of only showing a generic message
   - Preserve form state and keep the save modal open on failure for user correction
   - Defer UI error banner design until the UX layout and style are decided
   - Add backend payload validation for serialized canvas shapes to ensure safe save data
- Surface explicit backend validation messages for duplicate save or design validation failures

2. **Quilt Editor Integration** — Quilt save flow is now wired to backend persistence
   - Connected `src/components/quilt-editor` to the Rails `QuiltDesign` API
   - Implemented and validated the `layout_matrix` payload contract for cells and blocks
   - Keep Tailwind styling and route path changes deferred until editor behavior is stable
   - Refactor `src/components/quilt-editor/QuiltBoard.jsx` into render-only board subcomponents and centralize image caching in `useBoardImageCache`
   - Added explicit recent-color target handling for Cell vs Background fill in the quilt editor
   - Preserved background fabric state when switching between background color and fabric fill modes
   - Completed copy/paste UX refinement: copy selected block, choose target cell, then paste to place
   - Added multi-cell board selection and explicit Apply Fill workflow for selected cell ranges
- Completed rotation + snap-to-grid support for placed blocks: in-place center rotation, hold-to-rotate controls, and a 5° snap toggle for precise placement
3. **Fabric Fill UX** — Review in QA, not an active blocker
   - Fabric image fill now uses natural-size rendering with a shared Konva pattern helper for both block and quilt editors
   - Block editor transform behavior was fixed so live resize/rotate no longer stretches or mis-rotates fabric fills
   - Monitor usability around the fabric pattern controls during user testing
   - Optimize imported fabric preview images in the API serializer using Active Storage variants, while keeping the original file available for download

3. **Export Features** — PNG/SVG export and print templates
   - Implement client-side export using Konva's built-in methods
   - Add export buttons to the editor or design cards
   - Keep server-side export endpoints in sync with UI expectations

For full details, review the split documents above.
