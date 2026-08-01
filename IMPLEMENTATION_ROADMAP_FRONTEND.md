# QuiltBox Implementation Roadmap — Frontend

## Current Status

**Last Updated:** August 1, 2026

This document captures the client-side implementation status for the QuiltBox editor, UI, and frontend integration with the Rails API.

### 🎯 Current Frontend Capabilities

- ✅ Full shape editor with 10 shape types
- ✅ Backend-persisted custom shape templates for save / select / delete flows
- ✅ Tailwind-based toolbar rendering, replacing legacy external toolbar CSS
- ✅ Drag, resize, rotate, flip, and layer ordering
- ✅ Fabric image fill support with scale, offset, and drag repositioning
- ✅ Multi-selection and group operations
- ✅ Copy/paste with keyboard shortcuts
- ✅ SVG path editing with anchor point and segment control
- ✅ Color customization with hex color pickers and color history
- ✅ Grid system with half-inch and 1-inch display modes
- ✅ Board center guide lines with toggle support
- ✅ Undo functionality with history management
- ✅ Save/load UI wired to Rails API
- ✅ Design gallery browsing, edit, and delete flows
- ✅ Quilt Designs library section with backend-persisted quilt project cards, construction metadata, quilting details, designer/maker fields, and image preview
- ✅ Gallery and tooltip UI improvements: wider desktop cards capped at 4 columns and top-positioned icon tooltips
- ✅ Responsive UI with desktop and mobile-friendly layouts

### ✅ Frontend Completed Features

- Modular editor architecture: `QuiltEditor`, `EditorCanvas`, `EditorHeader`, `EditorSidebar`
- Refactored editor logic into reusable hooks: `useQuiltEditor`, `useShapeOperations`, `useTransformManager`, `usePathEditing`, `useDesignManager`
- Added editor state context for selection, transform refs, path edit mode, fill drag mode, and shared action handlers
- Added `ToolbarCustomShapes` to host custom shape template save/select/delete actions in the toolbar instead of the properties panel
- Persisted custom shapes to backend storage through a new `CustomShape` API, removing localStorage-only template persistence
- Replaced old `window.prompt` save shape input flow with an inline Tailwind-driven modal dialog for frontend custom shape naming
- Cleaned up canvas rendering by moving `ShapeRenderer` fill drag mode out of direct context consumption and into explicit props
- Refactored landing, library, and auth pages to use Tailwind utility classes, while preserving dedicated editor stylesheet files for complex canvas layout needs
- Fixed Konva transformer aspect ratio handling so unlocked shapes resize freely from side anchors across non-rectangular shapes
- Added auth dialog password field show/hide toggles with SVG eye icons and confirm-password visibility toggle
- Implemented live password confirmation feedback with debounced `Match` / `Not a match` messaging
- Added landing page welcome banner state driven by server-side user metadata (`welcome_banner`)
- Added landing page unmount behavior to persist banner dismissal when user leaves the page
- Path editor cleanup with memoized path parsing, anchor extraction, and stable hook ordering in `PathAnchorEditor`
- Canvas header with grid mode toggle, snap toggle, and canvas size controls
- Shape properties panel with fill type, color, stroke, and fabric controls
- Reconfigured the properties panel layout for more compact inline controls and reduced scrolling
- Added recent color history with clear-history button and compact swatches
- Updated color history to save only after picker interaction completes, preventing intermediate palette changes from polluting history
- Improved save error messaging for custom shapes and designs to surface backend validation details
- Shape actions panel with undo, copy, paste, delete, flip, and layer ordering
- Fabric fill controls: swatch selection, scale, offset, and drag reposition mode
- Added fabric swatch page navigation button to open the block design canvas directly
- Thumbnail generation from Konva stage for design save previews
- Route-driven design loading using `/editor/:designId?`
- Save form validation for design name and save UX feedback
- Save button stays disabled until at least one shape exists on canvas
- Disabled save button styling updated for clearer disabled state
- Optimized fabric swatch image delivery by returning an Active Storage variant URL for preview, while preserving the original file URL for download

### 🛠 Ready to Build
- Error banner design for save failures and validation feedback (deferred until UX is decided)

- Export to PNG/SVG
- Auto-save and local working cache
- Explicit shape alignment helpers beyond center guides
- Print templates and seam allowance overlays
