# Triangle Dimension Editing - Quick Start Guide

## What Changed?
Triangles in the quilting app now show and allow editing of **side length** instead of circumradius, making it much more intuitive for quilters.

## Using the Feature

### Creating a Triangle
1. Open http://localhost:5175/block-editor
2. Click the triangle tool in the toolbar
3. Click on the canvas to place a triangle
4. Default size: 1.07" side length

### Viewing Triangle Dimensions
1. Click the triangle to select it
2. The **Dimension Display Panel** (bottom right) shows:
   - **Original**: Read-only display of initial side length (e.g., "S: 1.07"")
   - **Current**: Current side length (e.g., "S: 1.07"")

### Editing Triangle Size
1. With triangle selected, click **Edit Dimensions**
2. Input field appears with current side length
3. Type new side length value (e.g., "2.5")
4. Click **Apply**
5. Triangle scales on canvas to match new side length
6. Dimension Display updates

### Example Conversions
| Circumradius | Side Length |
|---|---|
| 0.62" | 1.07" |
| 1.0" | 1.73" |
| 1.5" | 2.60" |
| 2.0" | 3.46" |

*Formula: sideLength = circumradius × √3 ≈ circumradius × 1.732*

## Technical Details

### What's Stored Internally
- Shape still stores `radius` property (circumradius in pixels)
- `scaleX` and `scaleY` properties control triangle size
- `originalDimensions` stores initial side length for reference

### How Editing Works
When you enter a new side length:
1. System calculates scale factor = newSideLength / currentSideLength
2. Applies scale to both scaleX and scaleY (uniform scaling)
3. Triangle resizes on canvas
4. All properties update automatically

### Automatic Behavior
- Proportional scaling (height and width scale together)
- Works with undo/redo system
- Survives shape rotation/repositioning
- Compatible with copy/paste

## Tested Configurations

✅ Triangle without scaling
✅ Triangle with uniform scaling (2x, 1.5x)
✅ Triangle with different scaleX and scaleY
✅ Triangle with negative scale values
✅ Triangle dimension display and editing
✅ All 79 shape-related unit tests passing

## Troubleshooting

| Issue | Solution |
|---|---|
| Side length not showing | Ensure triangle is selected; check that shape.type='triangle' and shape.sides=3 |
| Edit button disabled | Click triangle first to select it |
| Changes don't apply | Click "Apply" button (not "Cancel") |
| Triangle doesn't move to new size | Verify new side length value is > 0 |

## Differences from Other Shapes

| Shape | What Shows | Formula |
|---|---|---|
| **Triangle** | Side Length | circumradius × √3 |
| Circle | Radius | circumradius (1:1) |
| Pentagon | Radius | circumradius (1:1) |
| Hexagon | Radius | circumradius (1:1) |
| Rectangle/Square | Width & Height | measured directly |

## Code Locations

- **Calculation**: `src/utils/shapeHelpers.js` - `getShapeDimensions()` function
- **UI Display**: `src/components/block-editor/ShapeDimensionDisplay.jsx` - `DimensionContent()` function
- **Edit Logic**: `src/hooks/useShapeDimensionInput.js` - `applyDimensions()` function
- **Tests**: `src/test/shapeDimensions.test.js` - Triangle test cases

## Future Enhancements

Possible additions (not yet implemented):
- Non-equilateral triangles (would need different formulas)
- Right triangles with different leg lengths
- Triangle orientation indicators
- Visual side length guides on canvas

---

**Version**: 1.0
**Last Updated**: 2024-10-25
**Status**: Production Ready ✓
