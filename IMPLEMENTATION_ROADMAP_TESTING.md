# QuiltBox Implementation Roadmap — Testing

## Current Status

**Last Updated:** August 24, 2026

This document captures the testing strategy, current coverage, and follow-up quality tasks for QuiltBox.

### 🎯 Current Testing Coverage

- ✅ `src/test/shapeHelpers.test.js` — core shape helper operations: copy, paste, flip, layer ordering, move
- ✅ `src/test/historyManager.test.js` — undo/redo history management
- ✅ `src/test/LandingPage.test.jsx` — landing page smoke tests
- ✅ `src/test/FabricCalculatorSection.test.jsx` — fabric calculator UI and unit toggle coverage
- ✅ `src/test/designsApi.test.js` — API client calls, including FormData and thumbnail upload behavior
- ✅ `src/test/QuiltPropertiesPanel.test.jsx` — quilt editor paste target workflow, paste button enablement, and UI state messaging
- ✅ `railsAPI/spec/serializers/import_image_serializer_spec.rb` — validates serialized import image `image_url`
- ✅ `railsAPI/spec/requests/api/v1/import_images_spec.rb` — authenticated import image upload and listing

### 📋 Next Immediate Testing Steps

1. **Save / Validation Coverage**
   - Add tests for frontend save form validation and backend error rendering
   - Cover design save/update failure cases and UI error display
   - Add request/serializer tests for backend `DesignPayloadSerializer` and canvas shape schema validation
   - Add coverage for the new Quilt editor load/save flow and `layout_matrix` contract


2. **Export Workflow Tests**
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
