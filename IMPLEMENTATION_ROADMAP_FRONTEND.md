# QuiltBox Implementation Roadmap — Frontend

## Current Status

**Last Updated:** September 11, 2026

This document captures the client-side implementation status for the QuiltBox editor, UI, and frontend integration with the Rails API.

### 🎯 Current Frontend Capabilities

- ✅ Full shape editor with 10 shape types
- ✅ Tailwind-based toolbar rendering, replacing legacy external toolbar CSS
- ✅ Drag, resize, rotate, flip, and layer ordering
- ✅ Fabric image fill support with natural-size image rendering, shared Konva pattern helper, scale, offset, and drag repositioning
- ✅ Fabric calculator for binding, backing, and piece-count estimates
- ✅ Multi-selection and group operations
- ✅ Board cell range selection with explicit Apply Fill workflow for color and fabric
- ✅ Copy/paste with keyboard shortcuts
- ✅ SVG path editing with anchor point and segment control
- ✅ Color customization with hex color pickers and color history
- ✅ Grid system with half-inch and 1-inch display modes
- ✅ Board center guide lines with toggle support
- ✅ Undo functionality with history management
- ✅ Save/load UI wired to Rails API
- ✅ Design gallery browsing, edit, and delete flows
- ✅ Lightweight freehand quilting sketch pad with paper-style board, sample marks, undo/redo, preset colors, line styles, and extracted preset helper logic in `src/utils/freehandPresets.js`
- ✅ Pen and eraser behavior finalized for the sketch pad: independent width controls, custom cursor sizing, and a continuous erase stroke that clears the full brush area instead of disconnected dots
- ✅ Thin component extraction completed for the freehand canvas: `src/components/freehand/FreehandCanvas.jsx` is now render-focused, while `src/hooks/useFreehandCanvas.js` owns state and drawing actions
- ✅ New separate Quilt editor scaffold in `src/components/quilt-editor` with responsive inch-based board rendering, saved-block placement, and active multi-block editing controls
- ✅ Refactored `QuiltBoard.jsx` into modular render-only board components plus `useBoardImageCache` for consistent preload behavior
- ✅ Board viewport pan logic extracted into `src/hooks/useBoardViewportPan.js` so `EditorCanvas.jsx` stays render-focused while keeping zoomed-board drag behavior stable
- ✅ Board drag reset fix implemented for `zoom <= 1`, restoring the stage to its original origin instead of leaving a stale lower-right offset behind
- ✅ Block selection, deselection, and drag-to-move support for existing saved blocks
- ✅ Block rotation support for placed blocks, using in-place center rotation without moving the block location
- ✅ Hold-to-rotate control for selected blocks, separate from drag-to-move behavior, with stop-on-release interaction
- ✅ Rotation input with optional snap-to-grid behavior for 5° increments, exposed in the block actions panel
- ✅ Snap toggle for board block rotation, allowing freeform or snapped rotation without affecting drag behavior
- ✅ Copy/paste and remove controls for block placements, with paste enabled only when a block is selected
- ✅ Gallery and tooltip UI improvements: wider desktop cards capped at 4 columns and top-positioned icon tooltips
- ✅ Responsive UI with desktop and mobile-friendly layouts
- ✅ Copy/paste board workflow now supports explicit target-cell selection before pressing Paste
- ✅ `useQuiltEditor.js` cleanup completed by extracting board state, appearance, cell handling, selection/paste, and save logic into focused hooks

### ✅ Frontend Completed Features

- Modular editor architecture: `EditorCanvas`, `EditorHeader`, `EditorSidebar`
- Refactored editor logic into reusable hooks:`useShapeOperations`, `useTransformManager`, `usePathEditing`, `useDesignManager`
- Added editor state context for selection, transform refs, path edit mode, fill drag mode, and shared action handlers
- Cleaned up canvas rendering by moving `ShapeRenderer` fill drag mode out of direct context consumption and into explicit props
- Refactored landing, library, and auth pages to use Tailwind utility classes, while preserving dedicated editor stylesheet files for complex canvas layout needs
- Fixed Konva transformer aspect ratio handling so unlocked shapes resize freely from side anchors across non-rectangular shapes
- Added shared fabric pattern rendering helper and updated block/quilt editors to use native image fill scaling
- Added fallback fill rendering while fabric images load so shapes stay visible before texture load completes
- Fixed fabric image transform handling so fabric fills no longer stretch incorrectly during live shape resize/rotation
- Added auth dialog password field show/hide toggles with SVG eye icons and confirm-password visibility toggle
- Implemented live password confirmation feedback with debounced `Match` / `Not a match` messaging
- Added landing page welcome banner state driven by server-side user metadata (`welcome_banner`)
- Added landing page unmount behavior to persist banner dismissal when user leaves the page
- Path editor cleanup with memoized path parsing, anchor extraction, and stable hook ordering in `PathAnchorEditor`
- Canvas header with grid mode toggle, snap toggle, and canvas size controls
- Shape properties panel with fill type, color, stroke, and fabric controls
- Reconfigured the properties panel layout for more compact inline controls and reduced scrolling
- Added recent color history with clear-history button and compact swatches
- Added explicit recent-color target selection for Cell vs Background fill in the quilt editor
- Updated recent colors so they apply directly to the selected board cell or the board background as chosen
- Removed the board background fabric option; background fills are now color-only, while cell and binding fabric fill controls remain available
- Added the Quilt Design List and Quilt Design Gallery feature with dedicated hooks and improved API sync
- Refactored board fill management so `BoardFillProperties` is UI-only and uses extracted state/utility logic
- Added multi-cell board selection and always-visible Apply Fill action for selected cell ranges
- Added block rotation controls for placed pieces with center-based rotation, while keeping drag-to-move as a separate action
- Added rotation input and hold-to-rotate controls for selected board blocks, including optional snap-to-grid at 5° increments
- Updated color history to save only after picker interaction completes, preventing intermediate palette changes from polluting history
- Added dedicated Quilt design save flow with a separate Quilt save form, Quilt API client, and Rails-compatible `layout_matrix` payload
- Improved save error messaging for designs to surface backend validation details
- Fixed imported block-image drag duplication so the dragged block image updates by its actual `id` instead of stale selection state
- Extracted zoomed-board pan state into a dedicated hook and preserved drag functionality while zoom is > 1 without leaving stale offsets at normal zoom
- Wired board header actions for zoom, center guides, grid mode, and snap toggles without stale callback behavior
- Added manual board width/height inputs that accept partial entry and validate/clamp values on commit without forcing defaults during typing
- Removed legacy board save validation that required `construction`/`canvas_data` for image-only board models and kept the payload to preview image + `metadata.board`
- Refactored the freehand canvas into a slim render component and extracted drag, draw, undo/redo, and cursor state to `src/hooks/useFreehandCanvas.js`
- Fixed the freehand eraser to use a continuous destination-out stroke and preserved independent pen/eraser sizing for consistent brush behavior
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
- Verify Quilt editor save/load roundtrip and backend `layout_matrix` persistence contract
- Merge quilt board behavior with backend persistence and save/load flow
- Validate zoomed-board pan behavior in browser after the `useBoardViewportPan` extraction, including reset-to-origin when zoom returns to 1
- Validate freehand sketch pad behavior in browser: sample mark placement, undo/redo, eraser, and color preset selection
- Confirm image-only board save semantics with preview image and `metadata.board` persisted without legacy payload dependencies

- Export to PNG/SVG
- Import / Export .pdf and .txt files
- Auto-save and local working cache
- Explicit shape alignment helpers beyond center guides
- Print templates and seam allowance overlays
- Completed refactor of `src/hooks/useQuiltEditor.js` into smaller hooks for board state, placement actions, and save payload handling
