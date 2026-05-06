# QuiltBox Implementation Roadmap - Konva.js + react-konva

## Current Status

**Last Updated:** May 6, 2026

### 📋 Next Immediate Steps

1. **Layer Ordering** - Add bring to front/send to back controls
2. **Save/Load** - Implement localStorage persistence
3. **Multiple Selection** - Select and manipulate multiple shapes at once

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

**UI/UX:**

- ✅ Toolbar with horizontal layout (icon on left of label)
- ✅ **SVG shape icons** - All 9 shapes now use custom SVG icons
- ✅ Clean button styling (no visible containers)
- ✅ Context-aware cursors:
  - Default cursor on canvas
  - Move cursor when hovering over shapes
  - Grabbing cursor when dragging
  - Automatic rotate/resize cursors on transform handles
- ✅ Responsive design (desktop sidebar, mobile top toolbar)

### ⏳ Pending Features

**Shape Management:**

- ⏳ Multiple shape selection
- ⏳ Layer ordering (bring to front, send to back)

**Tools:**

- ⏳ Lines tool
- ⏳ Arrows tool
- ⏳ Snap-to-grid option
- ⏳ Alignment tools

**Save/Load:**

- ⏳ Save projects to localStorage
- ⏳ Load projects from localStorage
- ⏳ Export designs (PNG/SVG)
- ⏳ **Print templates** - Generate printable templates of individual shapes with ¼" seam allowance added
- ⏳ Rails API integration (future)

**Advanced Features:**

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
- Conversion handled automatically in QuiltEditor.jsx
- **Default block size:** 6" × 6" (displayed as 600px × 600px)
- **Block size range:** 2" - 24" (adjustable in 0.5" increments)
- **Seam allowance:** Users reminded to add ¼" seam allowance when cutting fabric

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
- Hover shape: `cursor: move`
- Dragging: `cursor: grabbing`
- Transform handles: Automatic (Konva provides rotate/resize cursors)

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
    LandingPage.jsx    - Landing page with hero and features
    QuiltEditor.jsx    - Main canvas editor component
    Toolbar.jsx        - Shape selection toolbar
  styles/
    QuiltEditor.css    - Editor layout and canvas styles
    Toolbar.css        - Toolbar button styles (ready for SVG icons)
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
