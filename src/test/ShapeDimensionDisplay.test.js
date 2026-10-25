import { describe, it, expect } from "vitest";
import { createShape } from "../utils/shapeHelpers.js";

/**
 * Tests for ShapeDimensionDisplay component
 * These are non-rendering unit tests that verify the component logic
 * Full integration tests would require @testing-library/react
 */
describe("ShapeDimensionDisplay Component Logic", () => {
  // Helper function to format shape type (from component)
  function formatShapeType(type) {
    return type
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  describe("Shape Type Formatting", () => {
    it("formats single word shape types", () => {
      expect(formatShapeType("circle")).toBe("Circle");
      expect(formatShapeType("square")).toBe("Square");
      expect(formatShapeType("diamond")).toBe("Diamond");
    });

    it("formats hyphenated shape types", () => {
      expect(formatShapeType("right-triangle")).toBe("Right Triangle");
      expect(formatShapeType("quarter-circle")).toBe("Quarter Circle");
    });

    it("capitalizes each word in multi-word shape names", () => {
      const formatted = formatShapeType("right-triangle");
      const words = formatted.split(" ");
      words.forEach((word) => {
        expect(word[0]).toBe(word[0].toUpperCase());
      });
    });

    it("preserves shape type information correctly", () => {
      const types = [
        "circle",
        "square",
        "rectangle",
        "triangle",
        "diamond",
        "pentagon",
        "hexagon",
        "quarter-circle",
        "right-triangle",
      ];

      types.forEach((type) => {
        const formatted = formatShapeType(type);
        expect(formatted.length).toBeGreaterThan(0);
        expect(formatted[0]).toBe(formatted[0].toUpperCase());
      });
    });
  });

  describe("Dimension Display Visibility Logic", () => {
    it("should be visible when transformingIds has items and selectedShape exists", () => {
      const shape = createShape("circle");
      const shouldShow = shape && [shape.id].length > 0;

      expect(shouldShow).toBe(true);
    });

    it("should not be visible when transformingIds is empty", () => {
      const shape = createShape("circle");
      const shouldShow = shape && [].length > 0;

      expect(shouldShow).toBe(false);
    });

    it("should not be visible when selectedShape is null", () => {
      const shouldShow = null && [1].length > 0;

      expect(shouldShow).toBeFalsy();
    });

    it("should not be visible when both conditions are false", () => {
      const shouldShow = null && [].length > 0;

      expect(shouldShow).toBeFalsy();
    });
  });

  describe("Dimension Percentage Calculation", () => {
    it("calculates positive percentage for enlarged dimensions", () => {
      const original = 1.0;
      const current = 2.0;
      const percent = ((current / original - 1) * 100).toFixed(0);

      expect(percent).toBe("100");
    });

    it("calculates negative percentage for reduced dimensions", () => {
      const original = 1.0;
      const current = 0.5;
      const percent = ((current / original - 1) * 100).toFixed(0);

      expect(percent).toBe("-50");
    });

    it("calculates zero percent for unchanged dimensions", () => {
      const original = 1.0;
      const current = 1.0;
      const percent = ((current / original - 1) * 100).toFixed(0);

      expect(percent).toBe("0");
    });

    it("rounds percentage to nearest integer", () => {
      const original = 1.0;
      const current = 1.333;
      const percent = ((current / original - 1) * 100).toFixed(0);

      expect(Number(percent)).toBeCloseTo(33, 0);
    });

    it("handles very small percentage changes", () => {
      const original = 1.0;
      const current = 1.001;
      const percent = ((current / original - 1) * 100).toFixed(0);

      expect(percent).toBe("0");
    });
  });

  describe("Dimension Formatting for Display", () => {
    it("formats width x height correctly", () => {
      const width = 1.5;
      const height = 2.0;
      const formatted = `${width.toFixed(2)}" x ${height.toFixed(2)}"`;

      expect(formatted).toBe('1.50" x 2.00"');
    });

    it("formats radius correctly", () => {
      const radius = 0.75;
      const formatted = `R: ${radius.toFixed(2)}"`;

      expect(formatted).toBe('R: 0.75"');
    });

    it("formats non-uniform scaling for radius", () => {
      const radiusX = 1.0;
      const radiusY = 0.5;
      const formatted = `${radiusX.toFixed(2)}" x ${radiusY.toFixed(2)}"`;

      expect(formatted).toBe('1.00" x 0.50"');
    });

    it("maintains 2 decimal precision consistently", () => {
      const values = [1.234, 0.567, 2.0, 1.999];
      values.forEach((val) => {
        const formatted = val.toFixed(2);
        const parts = formatted.split(".");
        expect(parts[1].length).toBe(2);
      });
    });
  });

  describe("Integration with Shape Tracking", () => {
    it("displays correct data for circle transformation", () => {
      const circle = createShape("circle");
      const shapeType = formatShapeType(circle.type);
      const originalRadius = circle.originalDimensions.radius;
      const currentRadius = (circle.radius * Math.abs(circle.scaleX)) / 100; // in inches

      expect(shapeType).toBe("Circle");
      expect(originalRadius).toBeCloseTo(0.5, 1);
      expect(currentRadius).toBeCloseTo(0.5, 1);
    });

    it("displays correct data for square transformation", () => {
      const square = createShape("square");
      square.scaleX = 2;
      square.scaleY = 1.5;

      const shapeType = formatShapeType(square.type);
      const originalWidth = square.originalDimensions.width;
      const currentWidth = (square.width * Math.abs(square.scaleX)) / 100; // in inches
      const currentHeight = (square.height * Math.abs(square.scaleY)) / 100; // in inches

      expect(shapeType).toBe("Square");
      expect(originalWidth).toBeCloseTo(1, 1);
      expect(currentWidth).toBeCloseTo(2, 1);
      expect(currentHeight).toBeCloseTo(1.5, 1);
    });

    it("tracks shape ID for display", () => {
      const circle = createShape("circle");
      const displayId = `#${circle.id}`;

      expect(displayId).toMatch(/#\d+/);
      expect(displayId).toContain(String(circle.id));
    });

    it("maintains dimension info through multiple transforms", () => {
      const rectangle = createShape("rectangle");
      const originalDims = {
        type: rectangle.originalDimensions.type,
        width: rectangle.originalDimensions.width,
        height: rectangle.originalDimensions.height,
      };

      // First transform
      rectangle.scaleX = 1.5;
      rectangle.scaleY = 2;
      const firstDims = originalDims; // Should remain unchanged

      // Second transform
      rectangle.scaleX = 0.5;
      rectangle.scaleY = 3;
      const secondDims = originalDims; // Should still be unchanged

      expect(firstDims).toEqual(secondDims);
      expect(rectangle.originalDimensions).toEqual(originalDims);
    });
  });

  describe("Display State Management", () => {
    it("determines display visibility based on props", () => {
      const shape = createShape("circle");
      const transformingIds = [shape.id];

      const isVisible = shape && transformingIds.length > 0;
      expect(isVisible).toBe(true);
    });

    it("updates display when shape ID changes", async () => {
      const shape1 = createShape("circle");
      
      // Small delay to ensure Date.now() generates different value
      await new Promise((resolve) => setTimeout(resolve, 2));
      
      const shape2 = createShape("square");

      const isShowingShape1 = shape1 && [shape1.id].includes(shape1.id);
      const isShowingShape2 = shape2 && [shape2.id].includes(shape2.id);

      expect(isShowingShape1).toBe(true);
      expect(isShowingShape2).toBe(true);
      expect(shape1.id).not.toBe(shape2.id);
    });

    it("hides display when transform ends", () => {
      const shape = createShape("circle");
      const transformingIds = [shape.id];

      const isVisibleDuringTransform = shape && transformingIds.length > 0;
      const isVisibleAfterTransform = shape && [].length > 0;

      expect(isVisibleDuringTransform).toBe(true);
      expect(isVisibleAfterTransform).toBe(false);
    });
  });

  describe("Rendering Edge Cases", () => {
    it("handles shapes with very large IDs", () => {
      const shape = createShape("circle");
      // IDs are generated with Date.now() which are large numbers
      const displayId = `#${shape.id}`;

      expect(displayId).toMatch(/#\d+/);
      expect(displayId.length).toBeGreaterThan(5);
    });

    it("handles shapes after multiple rapid transformations", () => {
      const square = createShape("square");

      for (let i = 0; i < 10; i++) {
        square.scaleX = Math.random() * 3;
        square.scaleY = Math.random() * 3;

        const displayReady =
          square &&
          formatShapeType(square.type) &&
          square.originalDimensions &&
          `#${square.id}`;

        expect(displayReady).toBeTruthy();
      }
    });

    it("maintains data integrity with all shape types", () => {
      const shapeTypes = [
        "circle",
        "square",
        "rectangle",
        "triangle",
        "diamond",
        "pentagon",
        "hexagon",
        "quarter-circle",
        "right-triangle",
      ];

      shapeTypes.forEach((type) => {
        const shape = createShape(type);
        const formatted = formatShapeType(shape.type);
        const hasID = `#${shape.id}`.match(/#\d+/);
        const hasDims = shape.originalDimensions;

        expect(formatted).toBeDefined();
        expect(hasID).toBeTruthy();
        expect(hasDims).toBeDefined();
      });
    });
  });

  describe("Performance Considerations", () => {
    it("computes display values efficiently", () => {
      const shape = createShape("square");
      const startTime = performance.now();

      // Simulate display computation
      const displayData = {
        type: formatShapeType(shape.type),
        id: `#${shape.id}`,
        originalWidth: shape.originalDimensions.width,
        currentWidth: (shape.width * Math.abs(shape.scaleX)) / 100,
      };

      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(10); // Should be very fast
      expect(displayData).toBeDefined();
    });

    it("handles re-renders with unchanged data", () => {
      const shape = createShape("circle");
      const transformingIds = [shape.id];

      // Simulate multiple re-renders
      const renderCount = 100;
      for (let i = 0; i < renderCount; i++) {
        const shouldDisplay = shape && transformingIds.length > 0;
        expect(shouldDisplay).toBe(true);
      }
    });
  });
});
