# QuiltBox Implementation Roadmap — Testing

## Current Status

**Last Updated:** September 16, 2026

This document captures the testing strategy, current coverage, and follow-up quality tasks for QuiltBox.

### 🎯 Current Testing Coverage

- ✅ `src/test/shapeHelpers.test.js` — core shape helper operations: copy, paste, flip, layer ordering, move
- ✅ `src/test/historyManager.test.js` — undo/redo history management
- ✅ `src/test/LandingPage.test.jsx` — landing page smoke tests, login form behavior, and auth/session refresh regression coverage
- ✅ `src/test/LandingPage.test.jsx` — includes the concurrent session refresh dedupe regression test for `AuthContext`, ensuring repeated `refreshCurrentUser` calls share a single in-flight request
- ✅ `src/test/FabricCalculatorSection.test.jsx` — fabric calculator UI and unit toggle coverage
- ✅ `src/test/designsApi.test.js` — API client calls, including FormData and thumbnail upload behavior
- ✅ `src/test/QuiltPropertiesPanel.test.jsx` — quilt editor paste target workflow, paste button enablement, and UI state messaging
- ✅ `railsAPI/spec/serializers/import_image_serializer_spec.rb` — validates serialized import image `image_url`
- ✅ `railsAPI/spec/requests/api/v1/import_images_spec.rb` — authenticated import image upload and listing
- ✅ Auth bootstrap regression validation — frontend auth flow was re-tested after the session dedupe fix and the production build remains green

### 📋 Next Immediate Testing Steps

1. **Board Editor and Freehand Sketch Coverage**
   - Add UI tests for imported block-image drag behavior and duplicate-drag regressions
   - Cover board header actions for zoom, center guides, grid mode, and snap toggles
   - Validate manual board width/height entry accepts numeric input and clamps values only on commit
   - Add contract tests for board-only save payloads that use preview image + `metadata.board` without legacy `construction` or `canvas_data`
   - Validate the lightweight freehand sketch pad interactions: sample placement, undo/redo, eraser behavior, and preset selection

2. **Auth and Session Stability Coverage**
   - Keep the `AuthContext` concurrent refresh dedupe regression in `src/test/LandingPage.test.jsx`
   - Add an explicit login success/failure test for the auth provider if the session contract changes again
   - Validate the auth bootstrap flow after a cold start, especially when `fetchCurrentUser` triggers early in app load

3. **Save / Validation Coverage**
   - Add tests for frontend save form validation and backend error rendering
   - Cover design save/update failure cases and UI error display
   - Add request/serializer tests for backend `DesignPayloadSerializer` and canvas shape schema validation
   - Add coverage for the new Quilt editor load/save flow and `layout_matrix` contract

3. **Export Workflow Tests**
   - Add unit tests for client-side PNG/SVG export helpers when implemented
   - Add request specs for backend export endpoints once implemented

3. **Alignment UX Regression Tests**
   - Add tests for snap-to-grid toggling and aligned move behavior
   - Cover shape alignment helper actions when they are added

4. **Fabric Fill UX Validation**
   - Add UI tests for fabric swatch selection and fill drag mode
   - Verify pattern scale and offset controls persist correctly

### ✅ Testing Goals

- Ensure the frontend editor remains stable as save/load, export, and alignment features expand
- Keep key UX flows covered: design save, edit, load, delete, and canvas interaction
- Maintain a clean boundary between frontend unit tests and Rails request specs
- Validate feature coverage for fabric calculator and landing page behavior in addition to core editor flows

### 🧪 Notes

- Current tests cover core editor state and API client behavior.
- Backend request coverage is currently stronger for import images than for design save/export paths.
