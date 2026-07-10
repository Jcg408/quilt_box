# QuiltBox Implementation Roadmap - Konva.js + react-konva

## Current Status

**Last Updated:** July 10, 2026

### 📋 Next Immediate Steps

1. **Design Management** - Improve save validation and error handling
   - Add stronger design metadata validation for name, description, and notes
   - Improve save failure feedback instead of relying on the form submit button state alone
2. **Fabric Fill UX** - Refine image fill controls and drag positioning
   - Finish fabric swatch drag mode so users can reposition patterns inside shapes
   - Add preview helpers for scale and offset when using fabric fills
3. **Export Features** - PNG/SVG export and print templates
   - Implement client-side export using Konva's built-in methods
   - Add export buttons to editor or design cards
4. **Alignment Tools** - Snap-to-grid and shape alignment helpers
   - Enable snap-to-grid option for precise placement
   - Add alignment helpers (align left, center, right, top, middle, bottom)

### 🎯 Current Capabilities

**What's Working Now:**

- ✅ Full shape editor with 10 shapes (square, rectangle, circle, half-circle, quarter-circle, triangle, hexagon, pentagon, parallelogram)
- ✅ Complete shape manipulation (drag, resize, rotate, flip, layer ordering)
- ✅ Fabric image fill support with scale, offset, and drag repositioning
- ✅ Multi-selection and group operations
- ✅ Copy/paste with keyboard shortcuts
- ✅ SVG path editing with anchor point manipulation
- ✅ Color customization with hex color pickers and color history
- ✅ Grid system with half-inch and 1-inch lines
- ✅ Undo functionality with history management
- ✅ **Save designs to PostgreSQL database via Rails API**
- ✅ **User authentication** - Signup, login, logout, and session management for authenticated users
- ✅ **Password reset (demo mode)** - single-screen reset using email + new password + confirmation
- ✅ **Browse saved designs in gallery view**
- ✅ **Load designs into editor for editing** - Click "Edit Design" to open saved designs
- ✅ **Update existing designs** - Save changes to previously saved designs
- ✅ **Navigation flow** - Back button and seamless navigation between pages
- ✅ **Gallery navigation buttons** - Home Page and Quilt Block Canvas buttons added to design list
- ✅ **Library navigation dropdown** - Landing page now includes a library section picker with consistent nav styling
- ✅ **Library section routing** - Added `/library` and `/library/:section` routes plus a styled home button on the library page
- ✅ **Background click deselection** - Click outside canvas/toolbar/panel to deselect
- ✅ **Tailwind CSS v4 installed for future styling enhancements**
- ✅ **Tailwind Vite plugin configured** in `vite.config.js` for Tailwind processing
- ✅ Responsive design (desktop and mobile layouts)
- ✅ **Delete designs from gallery** - confirmation prompt and local list refresh after deletion
- ✅ **Thumbnail generation complete** - saved thumbnails persisted, `thumbnail_url` available to frontend

**Ready to Build:**

- Export to PNG/SVG
- Auto-save functionality

### ✅ Completed Features

**Core Infrastructure:**
**Code Maintenance:**

**Component refactoring** - Periodically review component sizes to maintain 200-250 line maximum for readability and maintainability

- ✅ Refactored `hooks/useShapeOperations.js` to centralize repeated selected-shape actions, simplify history handling, and improve maintainability
- ✅ Refactored `components/ShapeRenderer.jsx` so all 4-sided shapes (`rectangle`, `square`, `parallelogram`) share a consolidated `Rect` rendering path, while maintaining `parallelogram` skew properties and shape-specific size defaults
- ✅ Added a custom `quarter-circle` `Shape` implementation in `ShapeRenderer.jsx` with adjusted origin/bounding behavior so it can drag cleanly to canvas edges and respect transformer bounds
- ✅ Updated `components/ShapeRenderer.jsx` selection highlight logic for passive selections with a brighter blue dashed outline and glow, making selected shapes visible without changing their fill/stroke data
- ✅ Refactored `src/components/QuiltEditor.jsx` to use a new `useQuiltEditor` hook, moving state and interaction logic out of the component so it is primarily a render layer
- ✅ Extracted `hooks/useDesignManager.js` to manage design persistence, form state, metadata, thumbnail generation, loading state, and save/load error handling
- ✅ Extracted `hooks/usePathEditing.js` to isolate path edit/add modes, auto-convert selected shapes to paths, toggle controls, and path edit undo reset
- ✅ Extracted `hooks/useTransformManager.js` to own Konva transformer/group refs and synchronize transformer nodes when selection changes
- ✅ Refactored `useQuiltEditor.js` to return grouped editor state objects (`canvas`, `selection`, `transform`, `pathEditing`, `actions`, `design`) instead of one large flat prop bag
- ✅ Split `src/components/editor/QuiltEditor.jsx` into `EditorHeader.jsx`, `EditorCanvas.jsx`, and `EditorSidebar.jsx` for cleaner render layer separation
- ✅ Fixed `hooks/useKeyboardShortcuts.js` so global keyboard shortcuts ignore focus in input/select/textarea fields, restoring normal backspace/delete behavior in hex color inputs
- ✅ Created `railsAPI` Rails 8 backend scaffold and configured PostgreSQL in `railsAPI/config/database.yml` using `dotenv` for environment variables, with the database renamed to `quilt_box`
- ✅ Updated `utils/constants.js` canvas bounds defaults to 4"–20" and default block size to 4"
- ✅ Dependencies installed (konva, react-konva, react-router-dom, react-colorful)
- ✅ Routing setup (/ for landing page, /editor for canvas)
- ✅ File structure updated to split editor rendering into `EditorHeader.jsx`, `EditorCanvas.jsx`, and `EditorSidebar.jsx`
- ✅ Landing page complete with navigation
- ✅ **Code organization** - Refactored into modular utilities:
  - **Utilities:**
    - `utils/constants.js` - Shared constants (scale, colors, defaults)
    - `utils/shapeHelpers.js` - Shape creation and manipulation functions
    - `utils/pathHelpers.js` - SVG path conversion, parsing, anchor extraction, and manipulation
    - `utils/historyManager.js` - Undo/redo state management
    - `utils/gridHelpers.js` - Grid rendering logic
  - **Custom Hooks:**
    - `hooks/useKeyboardShortcuts.js` - Centralized keyboard event handling (mode-aware)
    - `hooks/useColorManagement.js` - Color picker state and color history management
    - `hooks/useShapeDimensions.js` - Shape dimension state management
    - `hooks/useCanvasState.js` - Canvas dimensions and grid mode state
    - `hooks/useShapeSelection.js` - Selection and transform mode state
    - `hooks/useShapeOperations.js` - All shape CRUD operations, grouping, and history
  - **Presentational Components:**
    - `components/ShapeRenderer.jsx` - Konva shape rendering component
    - `components/PathAnchorEditor.jsx` - SVG path anchor point editor
    - `components/PanelNavigation.jsx` - Tab navigation for properties panel
    - `components/ShapeActions.jsx` - Action buttons UI
    - `components/ShapeProperties.jsx` - Properties form UI
    - `components/CanvasHeader.jsx` - Canvas header with grid toggle and size controls
    - `components/EditorHeader.jsx` - Editor topbar wrapper for header controls
    - `components/EditorCanvas.jsx` - Canvas area and stage rendering component
    - `components/EditorSidebar.jsx` - Right sidebar properties/actions wrapper
    - `components/GridRenderer.jsx` - Grid lines and dots rendering
  - **Results:**
    - QuiltEditor: 737 → 206 lines (72% reduction)
    - PropertiesPanel: 581 → 158 lines (73% reduction)
    - **Architecture:** Clear separation - containers handle state/logic, presentational components handle rendering, hooks encapsulate reusable state management

**Canvas & Shapes:**

- ✅ Basic Konva Stage and Layer setup
- ✅ **Quilt block canvas** (changed from full quilt to block-level design)
- ✅ **Block size controls** - Default 6" × 6" square (range: 4" - 20", adjustable by 0.5" increments)
- ✅ **Enhanced scale system: 100 pixels = 1 inch** (increased from 10 for better detail on block designs)
- ✅ **Seam allowance reminder** - Displays note to users about adding ¼" seam allowance when cutting fabric
- ✅ 10 shapes implemented (sizes optimized for block design):
  - Square (1" × 1" default)
  - Rectangle (1.5" × 1" default)
  - Circle (1" diameter default)
  - Half Circle (0.5" radius default)
  - Quarter Circle (0.5" radius default)
  - Triangle (0.5" radius default)
  - Hexagon (0.5" radius default)
  - Pentagon (0.5" radius default)
  - Parallelogram (1.5" × 1" default, 30° skew)
- ✅ All shapes render with transparent fill and blue stroke outline
- ✅ **Drag and drop functionality** - Shapes stay within canvas bounds:
  - `dragBoundFunc` prevents shapes from moving outside canvas edges
  - Uses `getClientRect()` for rotated shape bounding boxes
  - Delta-based position adjustment for smooth constrained dragging
- ✅ Shape selection (click to select, click canvas to deselect)
- ✅ Improved line interaction - increased `hitStrokeWidth` for `line` shapes so thin lines are easier to select and transform without needing larger visible strokes
- ✅ **Transform handles** - Resize and rotate with Konva Transformer:
  - `boundBoxFunc` validates minimum size (5px) only
  - Rotation allowed freely (boundary check removed to prevent rotation blocking)
  - Aspect ratio lock toggle for proportional scaling
- ✅ **Free sizing** - All shapes can be stretched independently in X and Y directions
- ✅ Undo functionality (history array with step tracking)
- ✅ **Grid system** - Half-inch and 1-inch grid lines with toggle show/hide
- ✅ **Delete shape** - Button and keyboard shortcuts (Delete/Backspace keys)
- ✅ **Properties Panel** - Shape customization controls:
  - **react-colorful** color pickers (popover UI with click-outside to close)
  - Color pickers for fill and stroke with hex input
  - Size/dimension inputs (inches for radius, width, height)
  - Stroke width control (0-10px)
  - Real-time updates to selected shape
  - Shows shape type information
  - **Color history** - Automatically tracks last 12 used colors with separate rows for fill/stroke application
  - Copy fill-to-stroke and stroke-to-fill buttons
- ✅ **Copy/Paste** - Duplicate shapes easily:
  - Keyboard shortcuts (Cmd/Ctrl+C to copy, Cmd/Ctrl+V to paste)
  - Copy and Paste buttons in header
  - Pasted shapes offset by 70px for visibility
  - Automatically selects newly pasted shape
  - **Works with multiple shapes** - Maintains relative positions
- ✅ **Multiple Selection** - Select and manipulate multiple shapes:
  - Shift+Click or Cmd/Ctrl+Click to add shapes to selection
  - Shift+Double-Click to add to selection and enter transform mode
  - Cmd/Ctrl+A to select all shapes
  - **Group-based architecture:** Multiple transforming shapes wrapped in Konva Group for proper drag/transform handling
  - Entire transformer bounding box is draggable (not just individual shapes)
  - Real-time drag synchronization for selected but non-transforming shapes
  - Clicking on already-selected shape in multi-selection preserves selection (enables group dragging)
  - Transformer supports multiple shapes simultaneously
  - Group operations: move, resize, rotate, copy, paste, delete
  - Maintains relative positions when transforming groups
  - Properties panel shows selection count for multi-select
- ✅ **Layer Ordering** - Complete z-index management:
  - Bring to Front (⬆️⬆️) - Move selected shapes to top layer
  - Send to Back (⬇️⬇️) - Move selected shapes to bottom layer
  - Bring Forward (⬆️) - Move up one layer
  - Send Backward (⬇️) - Move down one layer
  - Works with both single and multiple selections
  - Visual layer control buttons in header
- ✅ **Flip Transform** - Mirror shapes horizontally and vertically:
  - Flip Horizontal (↔️) - Mirrors shape left-right (toggles scaleX)
  - Flip Vertical (↕️) - Mirrors shape top-bottom (toggles scaleY)
  - Each click toggles the mirror effect
  - Works with both single and multiple selections
  - Transform buttons in Shape Actions tab
- ✅ **Position Lock Framework** - Infrastructure for locking shapes:
  - `locked` property added to shape data structure
  - Position lock/unlock UI controls (toggle button to lock shapes in place)
  - Ready for UI controls (future feature)
- ✅ **Convert to Path** - Convert shapes to editable SVG paths:
  - Converts circles, rectangles, polygons, wedges, parallelograms, and lines to path objects
  - Path shapes use SVG path data and can be transformed like other shapes
  - Foundation for path editing features
  - Utilities: `utils/pathHelpers.js` for shape-to-path conversion
- ✅ **Path Editing** - Edit SVG paths by manipulating anchor points:
  - **Seamless UX:** Single "Edit Path" button auto-converts shapes to paths and enters edit mode
  - **Visual anchor points:** Blue circles (#0c4d70) for regular anchors, red (#ff6b6b) for bezier control points
  - **Click-to-select:** Anchors highlight in teal (#63c9b4) when selected
  - **Drag to modify:** Real-time path updates while dragging anchor points
  - **Delete anchors:** Select anchor and press Delete/Backspace to remove it
    - Validation: Cannot delete bezier control points, first M command, or leave fewer than 2 anchors
    - Global keyboard shortcuts disabled during path edit mode (PathAnchorEditor handles Delete/Backspace/Escape)
  - **Keyboard controls:** Escape to deselect anchor points, Delete/Backspace to remove selected anchor
  - **Add Path mode:** click on path segments to insert a new anchor point, with the new point selected automatically
  - **Path undo improved:** anchor drag updates do not save history until drag end, so undo jumps to committed edits instead of every pixel change
  - **Scale normalization:** Converted paths always have scaleX=1, scaleY=1 (scale baked into path coordinates to prevent rendering issues)
  - Path editing mode hides regular transformer for clean editing experience
  - Components: `PathAnchorEditor.jsx` for anchor point rendering and interaction
  - Utilities: Enhanced `pathHelpers.js` with path parsing, anchor extraction, path rebuilding, `deleteAnchorPoint()`, and `addAnchorPointAtPosition()` functions

**UI/UX:**

- ✅ Toolbar with horizontal layout (icon on left of label)
- ✅ **SVG shape icons** - All 9 shapes now use custom SVG icons
- ✅ Clean button styling (no visible containers)
- ✅ **Sidebar Navigation** - Properties panel reorganized with tabbed interface:
  - "Shape Editor" heading at top
  - Two navigation tabs: "Shape Properties" and "Shape Actions"
  - Hidden-by-default content (click tab to view)
  - Properties tab: color pickers, dimensions, stroke width
  - Actions tab: edit actions (undo/copy/paste/delete), transform actions (flip horizontal/vertical), and layer ordering buttons
  - Quick Reference section at bottom with keyboard shortcuts
  - Seam allowance reminder in sidebar
- ✅ **Clean Header** - Simplified to essential controls only:
  - Grid toggle button
  - Block width/height controls
  - Removed all action buttons (moved to sidebar)
- ✅ **Library navigation UI** - Landing page navigation now includes a consistent library dropdown with section selection
- ✅ **Compact library page layout** - Added a lean library page with section picker and home navigation button
- ✅ **Transformer Customization** - Enhanced selection handles:
  - Smaller anchor size (8px vs default 10px)
  - Rounded corners on anchors (4px corner radius)
  - Closer rotation handle (35px offset vs 50px default)
  - Rotation snapping to common quilt angles (0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°)
  - Styled anchors (blue stroke with white fill matching theme)
- ✅ Context-aware cursors:
  - Default cursor on canvas
  - Grab cursor (`grab`) when hovering over shapes or rotation handle
  - Grabbing cursor (`grabbing`) when dragging shapes or rotating
  - Automatic resize cursors on corner/edge anchors (Konva default)
  - Not-allowed cursor for locked shapes (framework ready)
  - Cursor actions adjusted to reduce obstruction when interacting with thin shapes and transformer handles
- ✅ **Enhanced Deselection** - Multiple ways to clear selection:
  - Click on empty canvas area (existing behavior)
  - Click anywhere outside canvas, toolbar, or properties panel (new)
  - Uses `closest()` detection to avoid deselecting when interacting with UI
  - Makes it easier to deselect shapes when canvas is densely filled
  - Escape key to exit transform mode (existing)
- ✅ Responsive design (desktop sidebar, mobile top toolbar)
  **Backend & API Infrastructure:**

- ✅ **Rails 8 API Backend** - Complete RESTful API for quilt block designs:
  - PostgreSQL database (`quilt_box`) configured with `dotenv` for credentials
  - Active Storage installed for thumbnail and reference image attachments
  - `Design` model with JSONB columns for `canvas_data`, `settings`, and `metadata`
  - `Design#thumbnail_url` returns Active Storage variant URLs using configured URL host options
  - `User` model now uses UUID primary keys and `has_secure_password`
  - `Design` access is scoped to the authenticated user via `current_user`
  - Foreign keys reserved for `project_id`, and `template_id` (future expansion)
- ✅ **API Controllers & Routes** - Clean RESTful endpoints:
  - `Api::BaseController` - Lightweight JSON API controller (inherits from `ActionController::API`)
  - `Api::V1::UsersController` and `Api::V1::SessionsController` support signup, login, logout, and session status
  - `Api::V1::PasswordResetsController` supports single-step password reset in demo mode via `POST /api/v1/password_resets`
  - `Api::V1::DesignsController` - full CRUD operations now scoped to current user (index, show, create, update, destroy)
  - `Api::V1::DesignsController` normalizes multipart JSON string payloads (`canvas_data`, `settings`, `metadata`) before persistence
  - ✅ **Import Image support** - new `ImportImage` model with `has_one_attached :image`, `metadata: :json`, and `user` association
  - ✅ `Api::V1::ImportImagesController` added with `index`, `show`, `create`, `update`, and `destroy`
  - ✅ Route added: `resources :import_images, only: %i[index show create update destroy]`
  - ✅ Serializer-based API responses include `image_url` using Active Storage blob URL helpers
  - Clean route helpers: `designs_path`, `design_path(id)` (no `api_v1_` prefix)
  - Export endpoints (placeholders): `/api/v1/designs/:id/export/png`, `/export/svg`, `/export/template`
- ✅ **CORS Configuration** - React frontend integration:
  - `rack-cors` gem installed and configured
  - Allowed origins: `localhost:5173`, `localhost:5174` (Vite dev servers)
  - Credentials enabled for future authentication
  - Exposed headers: `Content-Disposition`, `Content-Type` for file downloads
- ✅ **API Error Handling** - Standardized JSON error responses:
  - `RecordNotFound` → 404 with error message
  - `RecordInvalid` → 422 with validation errors
  - `ParameterMissing` → 400 with error details
- ✅ **Testing Documentation** - API configuration and testing guide in `railsAPI/API_CONFIGURATION.md`

**Frontend API Integration:**

- ✅ **API Client Module** - Complete CRUD operations client in `src/api/designsApi.js`:
  - `fetchDesigns()` - GET all designs from `/api/v1/designs`
  - `fetchDesign(id)` - GET single design by UUID from `/api/v1/designs/:id`
  - `createDesign(design)` - POST new design to `/api/v1/designs`
  - `updateDesign(id, design)` - PUT update design at `/api/v1/designs/:id`
  - `deleteDesign(id)` - DELETE design, returns success message with ID
  - Supports thumbnail upload via multipart `FormData` and converts data URLs to file blobs
  - All functions use const arrow syntax and include proper error handling
  - Environment-based API URL configuration via `.env` (VITE_API_URL)
  - Tested and verified with Postman (all endpoints working correctly)
- ✅ **Import Images API Module** - `src/api/importImagesApi.js` supports multipart `FormData` uploads for fabric sample image imports
- ✅ **Library Fabric Sample UI** - `LibraryPage.jsx` renders fabric swatch cards and uses a modal upload flow on `/library/fabric-swatches`
  - upload modal collects required `name` and `image`, plus optional `description`, `tags`, and `quantity`
  - modal accepts only PNG/JPEG files and sends multipart form data to `/api/v1/import_images`
  - request includes normalized `metadata` JSON for tags/quantity
  - swatch cards display image preview, name, description, and metadata badges
  - cards now include always-visible pencil and trash button actions with transparent backgrounds and hover states
  - edit opens the upload dialog prefilled with current swatch data and allows optional image replacement
  - delete prompts for confirmation and removes the swatch from the current list
  - library header actions now align to the right for a cleaner toolbar layout
  - wider two-column swatch list uses more page width with compact cards and smaller thumbnails
  - empty state invites users to upload their first fabric swatch
- ✅ **Import image list hook** - `src/hooks/useImportImages.js` manages swatch loading, upload, and error state
- ✅ **Authentication Client Module** - `src/api/authApi.js` support for login, signup, logout, and session-based credentials
- ✅ **Frontend Auth Integration** - `src/contexts/AuthContext.jsx` plus landing page auth modal for login/signup
- ✅ **Frontend Password Reset Integration** - `src/components/ResetPasswordPage.jsx` + `requestPasswordReset()` wired to the Rails reset endpoint

**Save/Load Features:**

- ✅ **Save Design UI** - Complete save workflow integrated in QuiltEditor:
  - Save button in CanvasHeader triggers BlockDesignForm modal
  - `BlockDesignForm.jsx` component with name, description, and notes fields
  - `saveDesign()` function in `useQuiltEditor` hook handles create/update logic
  - Serializes canvas data (shapes array, canvas dimensions, settings) to JSON
  - Generates stage thumbnail via `useQuiltEditor` and includes it in save payload
  - Uploads thumbnail as multipart form data when saving designs
  - Automatically determines create vs update based on `currentDesignId`
  - Loading states and error handling with user feedback messages
  - Form validation (name required)
  - Fixed multipart JSON save path so `canvas_data`, `settings`, and `metadata` persist correctly when posted as JSON strings in FormData
- ✅ **Design Gallery Page** - Browse and view saved designs:
  - `DesignsPage.jsx` component with route at `/designs`
  - `BlockDesignList.jsx` component displays all saved designs in card grid
  - Fetches designs from API on mount with loading/error states
  - Design cards show thumbnail, name, description, and notes
  - `Delete` button removes the design via backend DELETE and refreshes the list locally
  - "Edit Design" button navigates to editor with design loaded
  - Uses actual Rails Active Storage `thumbnail_url` values when available, with placeholder thumbnails as fallback
  - Responsive grid layout using `auto-fit` for flexible column count based on available space (minimum 240px per card)
- ✅ **Load Design into Editor** - Open and edit saved designs:
  - Route parameter `/editor/:designId?` enables loading designs via URL
  - `useEffect` in `useQuiltEditor` fetches design data when designId present
  - Restores shapes array to canvas with exact positions and properties
  - Restores canvas dimensions (width, height) from saved settings
  - Restores grid mode setting from saved design
  - Added resilient JSON parsing in `useQuiltEditor` so legacy stringified payloads can still be loaded
  - Sets design metadata (ID, name, description, notes) for save workflow
  - Loading overlay displays while fetching design data
  - Error overlay shows if design fails to load
  - Seamless transition from gallery to editor via "Edit Design" button
- ✅ **Update Existing Design** - Save changes to previously saved designs:
  - `currentDesignId` state tracks whether editing existing design
  - Save form pre-fills with existing name, description, and notes
  - Save button updates existing design instead of creating duplicate
  - Design metadata preserved through load/edit/save cycle
- ✅ **Navigation Flow** - Intuitive navigation between pages:
  - "← Exit Block Canvas" button in CanvasHeader returns to landing page
  - Clean route structure: `/` (landing) → `/designs` (gallery) → `/editor/:id?` (canvas)
  - Users can view designs without making changes and navigate back
  - No forced save when leaving editor

**Styling Infrastructure:**

- ✅ **Tailwind CSS v4** - Modern utility-first CSS framework installed:
  - Tailwind v4.3.0, PostCSS, and Autoprefixer installed as dev dependencies
  - `@import "tailwindcss"` directive added to `src/index.css`
  - Custom theme configuration in `src/theme.css` with brand colors:
    - `--color-theme-blue: #0c4d70` (primary brand color)
    - `--color-theme-light-blue: #1a7aa3` (hover/accent color)
  - Coexists with existing CSS files for gradual migration
  - Available for new features and components going forward

**Testing:**

- ✅ **Unit Tests Added** - Core functionality test coverage:
  - `src/test/shapeHelpers.test.js` - Tests for copy, paste, flip, layer ordering, and move operations
  - `src/test/historyManager.test.js` - Tests for undo/redo and history management
  - `src/test/QuiltEditor.test.jsx` - Grid state and canvas size validation tests
  - `src/test/LandingPage.test.jsx` - Landing page smoke test
  - `src/test/designsApi.test.js - Tests for api calls
  - ✅ `railsAPI/spec/serializers/import_image_serializer_spec.rb` - validates serialized import image `image_url`
  - ✅ `railsAPI/spec/requests/api/v1/import_images_spec.rb` - validates authenticated import image upload and listing
  - All tests passing with Vitest and RSpec

### ⏳ Pending Features

**Drawing & Path Tools:**

- ⏳ **Free drawing** - Pen/pencil tool for custom path creation
  - Click to add points and create custom paths
  - Smooth curve mode vs straight line mode
- ⏳ **Advanced path editing** - Additional path manipulation features
  - Convert between corner and smooth points
  - Context menu for path operations (right-click anchor)
  - "Delete Anchor" button in Path Tools section
  - Document keyboard shortcuts in Quick Reference
- ⏳ **Path operations** - Combine, split, and modify paths
  - Union, subtract, intersect operations
  - Split paths at anchor points
  - Close/open paths

**Tools:**

- ⏳ Lines tool
- ⏳ Arrows tool
- ⏳ Snap-to-grid option
- ⏳ Alignment tools

**Save/Load:**

- ✅ **Thumbnail Generation** - Capture canvas as design preview image:
  - Ref to Konva Stage component is used to generate a PNG thumbnail
  - Thumbnail is included in the design save payload and uploaded via `FormData`
  - Rails backend now returns `thumbnail_url` for frontend rendering
  - BlockDesignList displays actual thumbnails where available
- ✅ **Delete Design** - Remove designs from database:
  - Delete button on design cards in BlockDesignList
  - Confirmation dialog before deletion
  - Refresh list after successful deletion
- ⏳ **Auto-save** - Periodic background saving of work in progress
- ⏳ localStorage cache (optional fallback for offline work)
- ⏳ **Export Implementation** - Build export service and functionality:
  - Implement `DesignExportService` for PNG/SVG/template generation
  - Client-side export with Konva's built-in PNG/SVG methods
  - Server-side template generation with seam allowance overlays
- ⏳ **Print templates** - Generate printable templates of individual shapes with ¼" seam allowance added

**Advanced Features:**

- ⏳ **Edge-based flipping** - Option to flip shapes around specific edges instead of center:
  - Flip around left/right edges for horizontal flip (keeps that edge fixed)
  - Flip around top/bottom edges for vertical flip (keeps that edge fixed)
  - Would require position adjustment after scale flip to compensate
  - Current workaround: Use center-based flip then drag to desired position
- ⏳ Fabric library integration (user's fabric stash images)
- ⏳ Templates system (quilting patterns)
- ⏳ Redo functionality
- ⏳ Keyboard shortcuts

---

## Technical Notes

### Key Implementation Details

**Scale System:**

- Internal: **100 pixels = 1 inch** (provides detail needed for quilt block design)
- Display: All measurements shown to user in inches only
- locked: false, // position lock (true = cannot drag/transform)
  // For circles and polygons:
  radius: number, // in pixels
  // For rectangles/squares/parallelograms:
  width: number, // in pixels
  height: number // in pixels
  // For parallelograms only:
  skewX: number, // skew in radians (default 0.524 = 30°)
  skewY: number // skew in radians (default 0)
  }

```

**Selection System:**

- `selectedIds[]` - Array of selected shape IDs (supports multi-selection)
- `copiedShapes[]` - Array of copied shapes for paste operations
- Shift+Click or Cmd/Ctrl+Click - Add/remove from selection
- Click empty canvas - Clear selection
- Transformer - Automatically handles single or multiple selected nodes

**Layer Ordering:**

- Shapes array index determines z-index (last item = top layer)
- Bring to Front: Move selected shapes to end of array
- Send to Back: Move selected shapes to start of array
- Bring Forward/Send Backward: Swap with adjacent non-selected shapesd: Date.now(),
  type: "circle" | "rectangle" | "square" | "half-circle" | etc.,
  x: number,  // position in pixels
  y: number,
  fill: "transparent",
  stroke: "#0c4d70",
  strokeWidth: 1,  // 2 when selected
  rotation: 0,
  scaleX: 1,  // preserved for free sizing on radius-based shapes
  scaleY: 1,  // preserved for free sizing on radius-based shapes
  // For circles and polygons:
  radius: number,  // in pixels
  // For rectangles/squares/parallelograms:
  width: number,   // in pixels
  height: number   // in pixels
  // For parallelograms only:
  skewX: number,   // skew in radians (default 0.524 = 30°)
  skewY: number    // skew in radians (default 0)
}
```

**History/Undo System:**

- `history[]` - Array of shape states
- `historyStep` - Current position in history
- `saveToHistory()` - Called after drag, transform, or add shape
- Undo steps backward through history array

**Cursor States:**

- Default: `cursor: default`
- Hover shape: `cursor: grab` (open hand)
- Hover rotation anchor: `cursor: grabbing` (closed hand)
- Dragging shape: `cursor: grabbing` (closed hand)
- Rotating: `cursor: grabbing` (closed hand)
- Resize anchors: Automatic directional cursors (Konva provides n-resize, ne-resize, etc.)
- Locked shapes: `cursor: not-allowed`

**Transformer Configuration:**

```javascript
<Transformer
  anchorSize={6} // Smaller than default (10px)
  anchorCornerRadius={4} // Rounded corners
  rotateAnchorOffset={25} // Closer to shape (default 50px)
  rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]} // Snap to quilt-friendly angles
  borderStroke="#0c4d70" // Blue border matching theme
  borderStrokeWidth={1.5}
  anchorStroke="#0c4d70" // Blue anchors
  anchorFill="#ffffff" // White fill
  anchorStrokeWidth={1}
  rotateAnchorCursor="grabbing" // Closed hand for rotation
/>
```

**Toolbar Structure:**

```javascript
// Toolbar.jsx shapes array
const shapes = [
  { type: "square", label: "Square", preview: "square-preview" },
  // ... etc
];
```

**File Structure:**

```
src/
  components/
    landing/
      LandingPage.jsx         - Landing page with hero and features
      DesignsPage.jsx         - Design gallery page showing saved designs
      BlockDesignList.jsx     - Design cards grid with fetch functionality
      ResetPasswordPage.jsx   - Password reset page
      AuthDialog.jsx          - Signup/login modal dialog
      LandingPageAuthActions.jsx - Landing page auth action buttons
    editor/
      QuiltEditor.jsx         - Main canvas editor component
      Toolbar.jsx             - Shape selection toolbar (left sidebar)
      PropertiesPanel.jsx     - Right sidebar with tabbed navigation, properties, actions, and shortcuts
      CanvasHeader.jsx        - Canvas header with grid toggle, size controls, and save button
      GridRenderer.jsx        - Grid lines and dots rendering
      ShapeRenderer.jsx       - Konva shape rendering component
      ShapeProperties.jsx     - Properties form UI
      ShapeActions.jsx        - Action buttons UI
      PanelNavigation.jsx     - Tab navigation for properties panel
      PathAnchorEditor.jsx    - SVG path anchor point editor
      BlockDesignForm.jsx     - Modal form for saving designs (name, description, notes)
  hooks/
    useQuiltEditor.js       - Main editor state and logic hook
    useCanvasState.js       - Canvas dimensions and grid mode state
    useColorManagement.js   - Color picker state and color history
    useShapeDimensions.js   - Shape dimension state management
    useShapeSelection.js    - Selection and transform mode state
    useShapeOperations.js   - All shape CRUD operations, grouping, and history
    useKeyboardShortcuts.js - Centralized keyboard event handling
  utils/
    constants.js            - Shared constants (scale, colors, defaults)
    shapeHelpers.js         - Shape creation and manipulation functions
    pathHelpers.js          - SVG path conversion, parsing, and manipulation
    historyManager.js       - Undo/redo state management
    gridHelpers.js          - Grid rendering logic
  api/
    designsApi.js           - API client for backend CRUD operations
  styles/
    QuiltEditor.css         - Editor layout, header, and canvas styles
    Toolbar.css             - Toolbar button styles with SVG icons
    PropertiesPanel.css     - Sidebar navigation, properties, actions, and shortcuts styles
  theme.css                 - Tailwind v4 theme customization with brand colors
  index.css                 - Global styles with Tailwind imports
  App.css                   - Landing page and shared component styles
```

> Note: `components/` is now split into `landing/` and `editor/` to keep landing/auth components separate from the canvas/quilt editor components.


---

## Implementation Roadmap

### **Phase 1: Setup & Basic Canvas**

**1. Install Dependencies**

```bash
npm install konva react-konva
```

**2. Create File Structure**
You'll need these new files:

- `src/components/QuiltCanvas.jsx` - Main canvas component
- `src/components/Toolbar.jsx` - Shape selection toolbar
- `src/components/PropertiesPanel.jsx` - Color/size controls
- `src/components/QuiltEditor.jsx` - Parent component (combines all)
- `src/utils/shapeHelpers.js` - Helper functions for shapes

**3. Add Routing** (to navigate between landing page and editor)

```bash
npm install react-router-dom
```

### **Phase 2: Core Features Order**

**Step 1: Basic Canvas Setup**

- Create QuiltEditor page
- Add basic Konva Stage and Layer
- Grid background
- Pan and zoom controls

**Step 2: Simple Shapes**

- Toolbar with square and rectangle buttons
- Click to add shape to canvas
- Basic dragging

**Step 3: Shape Properties**

- Color picker
- Size inputs
- Delete selected shape

**Step 4: More Shapes**

- Circles
- Half circles (using Arc or Wedge)
- Triangles
- Other polygons

**Step 5: Lines & Arrows**

- Line tool with stroke width
- Arrow tool
- Stroke color picker

**Step 6: Save/Load**

- Serialize canvas to JSON
- Local storage first
- Later: API integration with Rails

### **Basic Implementation Structure**

**QuiltEditor.jsx:**

```jsx
import { Stage, Layer, Rect } from "react-konva";
import { useState } from "react";
import Toolbar from "./Toolbar";
import PropertiesPanel from "./PropertiesPanel";

function QuiltEditor() {
  const [shapes, setShapes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const addShape = (type) => {
    const newShape = {
      id: Date.now(),
      type,
      x: 100,
      y: 100,
      // ... other properties
    };
    setShapes([...shapes, newShape]);
  };

  return (
    <div className="editor-container">
      <Toolbar onAddShape={addShape} />
      <Stage width={800} height={600}>
        <Layer>
          {shapes.map((shape) => (
            <Rect key={shape.id} {...shape} draggable />
          ))}
        </Layer>
      </Stage>
      <PropertiesPanel selectedId={selectedId} />
    </div>
  );
}
```

**Routing Setup (App.jsx):**

```jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import QuiltEditor from "./components/QuiltEditor";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/editor" element={<QuiltEditor />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### **Data Structure Example**

Each shape stored as:

```javascript
{
  id: '1234567890',
  type: 'rectangle',
  x: 100,
  y: 100,
  width: 100,
  height: 100,
  fill: '#FF0000',
  stroke: '#000000',
  strokeWidth: 2,
  rotation: 0,
  draggable: true
}
```

Project structure:

```javascript
{
  id: 'project-123',
  name: 'My Quilt Design',
  createdAt: '2026-05-04',
  shapes: [...],
  canvasSize: { width: 800, height: 600 }
}
```
