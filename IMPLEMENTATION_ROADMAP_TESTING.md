# QuiltBox Implementation Roadmap — Testing

## Current Status

**Last Updated:** October 2, 2026

This document captures the current testing strategy, verified coverage, and remaining quality gaps for QuiltBox.

### 🎯 Current Testing Coverage

- ✅ `src/test/shapeHelpers.test.js` — core shape helper operations: copy, paste, flip, layer ordering, and move
- ✅ `src/test/historyManager.test.js` — undo/redo history management
- ✅ `src/test/LandingPage.test.jsx` — landing page smoke tests, login behavior, and auth/session refresh dedupe regression coverage
- ✅ `src/test/FabricCalculatorSection.test.jsx` — fabric calculator UI and unit toggle coverage
- ✅ `src/test/designsApi.test.js` — API client calls, including FormData and thumbnail upload behavior
- ✅ `src/test/QuiltPropertiesPanel.test.jsx` — quilt editor paste target workflow and UI state messaging
- ✅ `src/test/referenceRepository.test.jsx` — repository root handling, nested folder hydration, and modal-driven folder move/delete behavior
- ✅ `src/test/BlockEditor.test.jsx` — editor regression coverage, including fill-state synchronization and recent color interaction stability
- ✅ `railsAPI/spec/serializers/import_image_serializer_spec.rb` — serialized import image `image_url` validation
- ✅ `railsAPI/spec/requests/api/v1/import_images_spec.rb` — authenticated import image upload and listing
- ✅ Auth bootstrap regression validation — concurrent session refresh dedupe and startup stability checks remain green

### ✅ Recently Completed Coverage

- Added regression coverage for the repository browser root behavior and nested folder tree hydration
- Added coverage for modal-driven folder move and delete flows without relying on brittle DOM assumptions
- Kept the existing `AuthContext` dedupe regression in place to prevent duplicate session refreshes
- Re-verified the frontend build and targeted repository test suite after the folder row extraction and action-hook cleanup
- Added regression coverage for fill-state synchronization and fill override behavior after the shape fill panel UI cleanup

### 📋 Immediate Testing Priorities

1. **Board editor behavior coverage**
   - Keep the imported image drag regression and duplicate-move checks covered
   - Cover board header actions for zoom, center guides, grid mode, and snap toggles
   - Validate partial numeric entry and clamped width/height commit behavior
   - Keep board-only save payload tests for preview image + `metadata.board` coverage in place

2. **Quilt save/load coverage**
   - Extend tests around `layout_matrix` payload success and backend contract validation
   - Verify save/update failure messaging and validation feedback in the UI

3. **Export and file workflow coverage**
   - Add tests for PNG/SVG export helpers once export flows are finalized
   - Add backend request specs when export endpoints are implemented

4. **Freehand and alignment UX coverage**
   - Cover lightweight sketch-pad flows, eraser behavior, and preset selection once those features are stable
   - Test alignment helper behavior and snap-to-grid edge cases as they mature

5. **Fabric fill UX validation**
   - Keep pattern scale/offset and selection coverage current as the fill controls evolve
   - Validate clear-fill and color/fabric override scenarios as part of the shape editor UI regression set

### ✅ Testing Goals

- Maintain a stable safety net around the editor, gallery, and repository flows
- Keep the app covered from the core shape logic through save/load and board behavior
- Preserve a clear distinction between frontend unit tests and Rails request specs
- Focus follow-up testing on the remaining export, draft, and advanced board workflows rather than foundational editor architecture

### 🧪 Notes

- The app now has stronger coverage around repository and board interaction flows than it did earlier in the roadmap cycle.
- The remaining gap is mostly in export, advanced UX, and backend contract coverage rather than core editor behavior.
