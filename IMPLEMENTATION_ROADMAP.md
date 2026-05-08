# QuiltBox Implementation Roadmap - Konva.js + react-konva

## Current Status

**Last Updated:** May 7, 2026

### 📋 Next Immediate Steps

1. **Save/Load** - Implement Rails API integration with PostgreSQL database
   - Rails backend for storing quilt block designs
   - RESTful API endpoints (create, read, update, delete)
   - Optional: localStorage as temporary fallback/cache while offline
2. **Export Features** - PNG/SVG export and print templates
3. **Alignment Tools** - Snap-to-grid and shape alignment helpers

### ✅ Completed Features

**Core Infrastructure:**

- ✅ Dependencies installed (konva, react-konva, react-router-dom, react-colorful)
- ✅ Routing setup (/ for landing page, /editor for canvas)
- ✅ File structure created (QuiltEditor.jsx, Toolbar.jsx)
- ✅ Landing page complete with navigation

**Canvas & Shapes:**

- ✅ Basic Konva Stage and Layer setup
- ✅ **Quilt block canvas** (changed from full quilt to block-level design)
- ✅ **Block size controls** - Default 6" × 6" square (range: 2" - 24", adjustable by 0.5" increments)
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
  - Octagon (0.5" radius default)
  - Parallelogram (1.5" × 1" default, 30° skew)
- ✅ All shapes render with transparent fill and blue stroke outline
- ✅ Drag and drop functionality for all shapes
- ✅ Shape selection (click to select, click canvas to deselect)
- ✅ Transform handles (resize and rotate with Konva Transformer)
- ✅ **Free sizing** - All shapes can be stretched independently in X and Y directions
- ✅ Undo functionality (history array with step tracking)
- ✅ **Grid system** - Three display modes with cycle toggle:
  - Full mode: Half-inch and 1-inch grid lines plus quarter-inch dots
  - Dots mode: Quarter-inch dots only (0.25" intervals)
  - Off mode: No grid
  - Dots are 1px radius (#b0b0b0 color) for precision quilting alignment
- ✅ **Delete shape** - Button and keyboard shortcuts (Delete/Backspace keys)
- ✅ **Properties Panel** - Shape customization controls:
  - **react-colorful** color pickers (popover UI with click-outside to close)
  - Color pickers for fill and stroke with hex input
  - Size/dimension inputs (inches for radius, width, height)
  - Stroke width control (0-10px)
  - **Aspect ratio lock/unlock toggle** - Control proportional vs free transform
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
  - Cmd/Ctrl+A to select all shapes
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
- ✅ **Position Lock Framework** - Infrastructure for locking shapes:
  - `locked` property added to shape data structure
  - Position lock/unlock UI controls (toggle button to lock shapes in place)
  - Ready for UI controls (future feature)

**UI/UX:**

- ✅ Toolbar with horizontal layout (icon on left of label)
- ✅ **SVG shape icons** - All 9 shapes now use custom SVG icons
- ✅ Clean button styling (no visible containers)
- ✅ **Sidebar Navigation** - Properties panel reorganized with tabbed interface:
  - "Shape Editor" heading at top
  - Two navigation tabs: "Shape Properties" and "Shape Actions"
  - Hidden-by-default content (click tab to view)
  - Properties tab: color pickers, dimensions, stroke width, aspect ratio lock/unlock toggle
  - Actions tab: edit actions (undo/copy/paste/delete) and layer ordering buttons
  - Quick Reference section at bottom with keyboard shortcuts
  - Seam allowance reminder in sidebar
- ✅ **Clean Header** - Simplified to essential controls only:
  - Grid toggle button
  - Block width/height controls
  - Removed all action buttons (moved to sidebar)
- ✅ **Transformer Customization** - Enhanced selection handles:
  - Smaller anchor size (6px vs default 10px)
  - Rounded corners on anchors (3px corner radius)
  - Closer rotation handle (35px offset vs 50px default)
  - Rotation snapping to common quilt angles (0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°)
  - Styled anchors (blue stroke with white fill matching theme)
  - Aspect ratio lock support (keepRatio respects shape's aspectRatioLocked property)
- ✅ **Separate Selection and Transform Modes**:
  - Click shape to select (for editing properties, no transformer)
  - Double-click or Enter key to enter transform mode (shows transformer)
  - Escape key to exit transform mode
  - Arrow keys move selected shapes (1px, or 10px with Shift)
  - Transform mode required for dragging/resizing/rotating
- ✅ **Aspect Ratio Lock** - Control proportional vs free transform:
  - Default: locked (shapes resize proportionally)
  - Lock/unlock toggle in Properties Panel
  - Visual feedback with lock 🔒 and unlock 🔓 icons
  - Transformer respects lock state (keepRatio property)
- ✅ Context-aware cursors:
  - Default cursor on canvas
  - Pointer cursor (`pointer`) when hovering over shapes in selection mode
  - Grab cursor (`grab`) when hovering over shapes in transform mode or rotation handle
  - Grabbing cursor (`grabbing`) when dragging shapes or rotating
  - Automatic resize cursors on corner/edge anchors (Konva default)
  - Not-allowed cursor for locked shapes (framework ready)
- ✅ **Keyboard Shortcuts** - Full keyboard control:
  - Click - Select shape
  - Double-click - Enter transform mode
  - Enter - Enter transform mode for selected shapes
  - Escape - Exit transform mode
  - Arrow keys - Move selected shapes (1px)
  - Shift+Arrow - Move selected shapes (10px)
  - Cmd/Ctrl+A - Select all shapes
  - Cmd/Ctrl+C - Copy selected shapes
  - Cmd/Ctrl+V - Paste copied shapes
  - Delete/Backspace - Remove selected shapes
  - Shift/Cmd+Click - Multi-select shapes
- ✅ Responsive design (desktop sidebar, mobile top toolbar)

### ⏳ Pending Features

**Tools:**

- ⏳ Lines tool
- ⏳ Arrows tool
- ⏳ Snap-to-grid option
- ⏳ Alignment tools

**Save/Load:**

- ⏳ **Rails API integration** - Primary storage solution:
  - RESTful API endpoints for quilt block designs
  - PostgreSQL database for persistent storage
  - User authentication and project management
  - API endpoints: GET, POST, PUT, DELETE for designs
- ⏳ localStorage cache (optional fallback for offline work)
- ⏳ Export designs (PNG/SVG)
- ⏳ **Print templates** - Generate printable templates of individual shapes with ¼" seam allowance added

**Advanced Features:**

- ⏳ Fabric library integration (user's fabric stash images)
- ⏳ Templates system (quilting patterns)
- ⏳ Redo functionality

---

## Technical Notes

### Key Implementation Details

**Scale System:**

- Internal: **100 pixels = 1 inch** (provides detail needed for quilt block design)
- Display: All measurements shown to user in inches only

**Shape Data Structure:**

```javascript
{
  id: Date.now(),
  type: "circle" | "rectangle" | "square" | "half-circle" | etc.,
  x: number,  // position in pixels
  y: number,
  fill: "transparent",
  stroke: "#0c4d70",
  strokeWidth: 1,  // 2 when selected
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
  locked: false,  // position lock (true = cannot drag/transform)
  aspectRatioLocked: true,  // aspect ratio lock (true = proportional resize)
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

**Selection System:**

- `selectedIds[]` - Array of selected shape IDs (supports multi-selection)
- `transformingIds[]` - Array of shape IDs currently in transform mode
- `copiedShapes[]` - Array of copied shapes for paste operations
- Click - Select shape (no transformer, for editing properties)
- Double-click or Enter - Enter transform mode (shows transformer)
- Shift+Click or Cmd/Ctrl+Click - Add/remove from selection
- Click empty canvas - Clear selection
- Escape - Exit transform mode
- Transformer - Automatically handles single or multiple transforming nodes

**Layer Ordering:**

- Shapes array index determines z-index (last item = top layer)
- Bring to Front: Move selected shapes to end of array
- Send to Back: Move selected shapes to start of array
- Bring Forward/Send Backward: Swap with adjacent non-selected shapes

**History/Undo System:**

- `history[]` - Array of shape states
- `historyStep` - Current position in history
- `saveToHistory()` - Called after drag, transform, or add shape
- Undo steps backward through history array

**Cursor States:**

- Default: `cursor: default`
- Hover shape (selection mode): `cursor: pointer` (finger)
- Hover shape (transform mode): `cursor: grab` (open hand)
- Hover rotation anchor: `cursor: grabbing` (closed hand)
- Dragging shape: `cursor: grabbing` (closed hand)
- Rotating: `cursor: grabbing` (closed hand)
- Resize anchors: Automatic directional cursors (Konva provides n-resize, ne-resize, etc.)
- Locked shapes: `cursor: not-allowed`

**Transformer Configuration:**

```javascript
<Transformer
  anchorSize={6} // Smaller than default (10px)
  anchorCornerRadius={3} // Rounded corners
  rotateAnchorOffset={35} // Closer to shape (default 50px)
  rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]} // Snap to quilt-friendly angles
  borderStroke="#0c4d70" // Blue border matching theme
  borderStrokeWidth={2}
  anchorStroke="#0c4d70" // Blue anchors
  anchorFill="#ffffff" // White fill
  anchorStrokeWidth={2}
  rotateAnchorCursor="grabbing" // Closed hand for rotation
  keepRatio={shape.aspectRatioLocked} // Respect aspect ratio lock setting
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
    LandingPage.jsx       - Landing page with hero and features
    QuiltEditor.jsx       - Main canvas editor component
    Toolbar.jsx           - Shape selection toolbar (left sidebar)
    PropertiesPanel.jsx   - Right sidebar with tabbed navigation, properties, actions, and shortcuts
  styles/
    QuiltEditor.css       - Editor layout, header, and canvas styles
    Toolbar.css           - Toolbar button styles with SVG icons
    PropertiesPanel.css   - Sidebar navigation, properties, actions, and shortcuts styles
```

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

---

## **What I Need to Proceed**

### **Questions Before Implementation:**

1. **Start simple or full-featured?**
   - Simple: Just rectangles and circles first
   - Full: All shapes, colors, save/load in first iteration

2. **Navigation:**
   - Should "Start Project" button on landing page go to `/editor`?
   - Keep landing page header/footer in editor, or different layout?

3. **Storage priority:**
   - Start with localStorage (no backend needed)
   - Or wait and integrate Rails API right away?

4. **Grid system:**
   - Fixed grid (e.g., 10x10 squares)?
   - Custom size input?
   - Snap-to-grid optional or always on?

### **Implementation Approach:**

To proceed with implementation, choose one:

**Option A: Full Implementation (Recommended)**

- Switch to Edit mode
- Install all dependencies
- Create all files and components
- Implement basic working editor in one session

**Option B: Incremental Implementation**

- Provide detailed code for each component
- You implement manually step-by-step
- Test each feature before moving to next

**Option C: Guided Development**

- Answer the questions above first
- Get code examples for specific features
- Build at your own pace with guidance
