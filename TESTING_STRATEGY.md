# QuiltBox Testing Strategy

## Testing Philosophy

**Goal**: Test behavior and functionality that matters to users, not implementation details.

### What to Test (Meaningful)

- ✅ User interactions produce expected outcomes
- ✅ State changes correctly based on actions
- ✅ Keyboard shortcuts work as expected
- ✅ Complex operations (multi-select, layer ordering) work correctly
- ✅ Edge cases that could cause bugs (empty arrays, boundary values)

### What NOT to Test (Superficial)

- ❌ Component renders without crashing (unless complex)
- ❌ CSS classes are applied
- ❌ Implementation details (internal state variable names)
- ❌ Third-party library behavior (Konva, react-colorful)
- ❌ Simple prop passing

---

## Testing Sections

### 1. Shape Management (Core Functionality)

**File**: `src/test/ShapeManagement.test.jsx`

**What to Test**:

- ✅ Adding a shape creates it with correct default properties
- ✅ Deleting a shape removes it from the canvas
- ✅ Deleting with keyboard shortcuts (Delete/Backspace)
- ✅ Copying a shape stores it correctly
- ✅ Pasting creates a new shape with offset position
- ✅ Copying/pasting multiple shapes maintains relative positions
- ✅ Undo restores previous state after shape operations

**Why These Matter**: Core user workflows - if these break, the app is unusable.

---

### 2. Selection System

**File**: `src/test/Selection.test.jsx`

**What to Test**:

- ✅ Clicking a shape selects it
- ✅ Shift+Click adds to selection
- ✅ Cmd/Ctrl+Click toggles selection
- ✅ Cmd/Ctrl+A selects all shapes
- ✅ Clicking empty canvas deselects all
- ✅ Multi-selection state is tracked correctly

**Why These Matter**: Selection is the foundation for all editing operations.

---

### 3. Layer Ordering

**File**: `src/test/LayerOrdering.test.jsx`

**What to Test**:

- ✅ Bring to Front moves shapes to end of array (top layer)
- ✅ Send to Back moves shapes to start of array (bottom layer)
- ✅ Bring Forward swaps with next shape
- ✅ Send Backward swaps with previous shape
- ✅ Multi-selection layer operations work correctly
- ✅ Already-at-top/bottom shapes don't cause errors

**Why These Matter**: Layer ordering is complex logic that's easy to break.

---

### 4. History/Undo System

**File**: `src/test/History.test.jsx`

**What to Test**:

- ✅ Undo steps back through history correctly
- ✅ History is saved after shape add/delete/transform
- ✅ Undo at step 0 does nothing (no crash)
- ✅ New action after undo clears forward history
- ✅ Selection is cleared after undo

**Why These Matter**: History bugs can cause data loss or corrupt state.

---

### 5. Shape Properties Updates

**File**: `src/test/ShapeProperties.test.jsx`

**What to Test**:

- ✅ Updating fill color changes the shape
- ✅ Updating stroke color and width works
- ✅ Changing dimensions updates shape size
- ✅ Updates are saved to history
- ✅ Multiple shapes can't be edited simultaneously (only single shape)

**Why These Matter**: Property editing is a primary user activity.

---

### 6. Keyboard Shortcuts

**File**: `src/test/KeyboardShortcuts.test.jsx`

**What to Test**:

- ✅ Delete/Backspace deletes selected shape(s)
- ✅ Cmd/Ctrl+C copies selected shape(s)
- ✅ Cmd/Ctrl+V pastes copied shape(s)
- ✅ Cmd/Ctrl+A selects all shapes
- ✅ Shortcuts only work when they should (e.g., paste requires copied shapes)

**Why These Matter**: Power users rely on keyboard shortcuts for efficiency.

---

### 7. Toolbar Shape Creation

**File**: `src/test/Toolbar.test.jsx`

**What to Test**:

- ✅ Clicking a shape button creates that shape type
- ✅ New shapes have correct default properties for their type
- ✅ Shape creation is added to history

**Why These Matter**: Basic functionality - creating shapes.

### 8. Library Image Import

**File**: `railsAPI/spec/requests/api/v1/import_images_spec.rb`, `railsAPI/spec/serializers/import_image_serializer_spec.rb`, and future `src/test/LibraryPage.test.jsx`

**What to Test**:

- ✅ Upload CTA is visible on the Fabric Samples library page (`/library/fabric-swatches`)
- ✅ Upload modal opens and collects required `name` and image, plus optional `description`, `tags`, and `quantity`
- ✅ Modal only accepts PNG/JPEG files
- ✅ Submitting the modal sends multipart `FormData` with `import_image[metadata]` as normalized JSON
- ✅ Response includes `image_url` for attached import images
- ✅ Uploaded import image persists with the correct user association and metadata
- ✅ `GET /api/v1/import_images` returns imported swatches with `image_url`
- ✅ Library page renders swatch cards with image preview, name, description, and metadata badges
- ✅ Empty state displays a user-friendly upload prompt when no swatches exist
- ✅ Upload errors are surfaced cleanly in modal and do not leave stale form state

**Why These Matter**: Fabric swatch import is a primary library workflow, and both API contract and UI flow must be robust and discoverable.

---

## Test Structure Example

```javascript
describe("Layer Ordering", () => {
  it("brings selected shape to front", () => {
    // Setup: Create 3 shapes
    const shapes = [shape1, shape2, shape3];

    // Action: Select shape1, bring to front
    selectShape(shape1.id);
    bringToFront();

    // Assert: shape1 is now last in array
    expect(shapes[2].id).toBe(shape1.id);
  });
});
```

---

## Next Steps

1. Review this plan - are these the right things to test?
2. Implement one section at a time
3. You review each section's tests before moving to next
4. Iterate based on feedback

## Coverage Goal

We're NOT aiming for 100% code coverage. We're aiming for:

- ✅ All critical user paths are tested
- ✅ All complex logic is tested
- ✅ All edge cases that could cause bugs are tested
- ✅ Confidence to refactor without breaking things
