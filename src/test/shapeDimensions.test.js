import { describe, it, expect, beforeEach } from "vitest";
import {
  createShape,
  getShapeDimensions,
  getShapeOriginalDimensions,
  formatShapeDimensions,
  ensureShapeHasOriginalDimensions,
  ensureAllShapesHaveOriginalDimensions,
  pasteShapes,
} from "../utils/shapeHelpers.js";
import { PIXELS_PER_INCH } from "../utils/constants.js";

describe("Shape Dimension Tracking", () => {
  describe("createShape with originalDimensions", () => {
    it("stores originalDimensions when creating a circle", () => {
      const circle = createShape("circle");
      expect(circle.originalDimensions).toBeDefined();
      expect(circle.originalDimensions.type).toBe("circle");
      expect(circle.originalDimensions.radius).toBeCloseTo(0.5, 1);
    });

    it("stores originalDimensions when creating a square", () => {
      const square = createShape("square");
      expect(square.originalDimensions).toBeDefined();
      expect(square.originalDimensions.type).toBe("square");
      expect(square.originalDimensions.width).toBeCloseTo(1, 1);
      expect(square.originalDimensions.height).toBeCloseTo(1, 1);
    });

    it("stores originalDimensions when creating a rectangle", () => {
      const rectangle = createShape("rectangle");
      expect(rectangle.originalDimensions).toBeDefined();
      expect(rectangle.originalDimensions.type).toBe("rectangle");
      expect(rectangle.originalDimensions.width).toBeCloseTo(1.5, 1);
      expect(rectangle.originalDimensions.height).toBeCloseTo(1, 1);
    });

    it("stores originalDimensions when creating a triangle", () => {
      const triangle = createShape("triangle");
      expect(triangle.originalDimensions).toBeDefined();
      expect(triangle.originalDimensions.type).toBe("triangle");
      expect(triangle.originalDimensions.sideLength).toBeDefined();
      // sideLength = circumradius * √3 ≈ 0.62 * √3 ≈ 1.074 inches
      expect(triangle.originalDimensions.sideLength).toBeCloseTo(1.074, 2);
    });

    it("stores originalDimensions when creating a diamond", () => {
      const diamond = createShape("diamond");
      expect(diamond.originalDimensions).toBeDefined();
      expect(diamond.originalDimensions.type).toBe("diamond");
      expect(diamond.originalDimensions.width).toBeCloseTo(1, 1);
      expect(diamond.originalDimensions.height).toBeCloseTo(1.3, 1);
    });

    it("stores originalDimensions in inches, not pixels", () => {
      const circle = createShape("circle");
      const radiusInPixels = 0.5 * PIXELS_PER_INCH;
      expect(circle.radius).toBe(radiusInPixels);
      expect(circle.originalDimensions.radius).toBeCloseTo(0.5, 1);
    });

    it("creates originalDimensions that remain unchanged across the shape's lifetime", () => {
      const square = createShape("square");
      const originalDims = { ...square.originalDimensions };

      // Simulate resizing
      square.width *= 2;
      square.height *= 2;
      square.scaleX = 1.5;
      square.scaleY = 1.5;

      // Original dimensions should not change
      expect(square.originalDimensions).toEqual(originalDims);
    });
  });

  describe("getShapeDimensions", () => {
    it("calculates current dimensions for a circle without scaling", () => {
      const circle = createShape("circle");
      const dims = getShapeDimensions(circle);

      expect(dims.type).toBe("circle");
      expect(dims.radius).toBeCloseTo(0.5, 1);
    });

    it("calculates current dimensions for a circle with uniform scaling", () => {
      const circle = createShape("circle");
      circle.scaleX = 2;
      circle.scaleY = 2;

      const dims = getShapeDimensions(circle);
      expect(dims.radius).toBeCloseTo(1.0, 1);
    });

    it("calculates current dimensions for a circle with non-uniform scaling", () => {
      const circle = createShape("circle");
      circle.scaleX = 2;
      circle.scaleY = 1;

      const dims = getShapeDimensions(circle);
      expect(dims.radius).toBeCloseTo(1.0, 1);
      expect(dims.radiusY).toBeCloseTo(0.5, 1);
    });

    it("calculates side length for a triangle without scaling", () => {
      const triangle = createShape("triangle");
      const dims = getShapeDimensions(triangle);

      expect(dims.type).toBe("triangle");
      expect(dims.sideLength).toBeDefined();
      expect(dims.radius).toBeUndefined();
      // sideLength = circumradius * √3 ≈ 0.62 * √3 ≈ 1.074 inches
      expect(dims.sideLength).toBeCloseTo(1.074, 2);
    });

    it("calculates side length for a triangle with uniform scaling", () => {
      const triangle = createShape("triangle");
      triangle.scaleX = 2;
      triangle.scaleY = 2;

      const dims = getShapeDimensions(triangle);
      // sideLength with 2x scale: 1.074 * 2 ≈ 2.148 inches
      expect(dims.sideLength).toBeCloseTo(2.148, 2);
    });

    it("calculates side length for a triangle using scaleX when scaleX differs from scaleY", () => {
      const triangle = createShape("triangle");
      triangle.scaleX = 1.5;
      triangle.scaleY = 2;

      const dims = getShapeDimensions(triangle);
      // For triangles, should use scaleX for side length calculation: 1.074 * 1.5 ≈ 1.611
      expect(dims.sideLength).toBeCloseTo(1.611, 2);
    });

    it("calculates current dimensions for a square without scaling", () => {
      const square = createShape("square");
      const dims = getShapeDimensions(square);

      expect(dims.type).toBe("square");
      expect(dims.width).toBeCloseTo(1, 1);
      expect(dims.height).toBeCloseTo(1, 1);
    });

    it("calculates current dimensions for a square with uniform scaling", () => {
      const square = createShape("square");
      square.scaleX = 1.5;
      square.scaleY = 1.5;

      const dims = getShapeDimensions(square);
      expect(dims.width).toBeCloseTo(1.5, 1);
      expect(dims.height).toBeCloseTo(1.5, 1);
    });

    it("calculates current dimensions for a rectangle with non-uniform scaling", () => {
      const rectangle = createShape("rectangle");
      rectangle.scaleX = 2;
      rectangle.scaleY = 0.5;

      const dims = getShapeDimensions(rectangle);
      expect(dims.width).toBeCloseTo(3.0, 1);
      expect(dims.height).toBeCloseTo(0.5, 1);
    });

    it("handles negative scale values by using absolute values", () => {
      const square = createShape("square");
      square.scaleX = -2;
      square.scaleY = -1.5;

      const dims = getShapeDimensions(square);
      expect(dims.width).toBeCloseTo(2, 1);
      expect(dims.height).toBeCloseTo(1.5, 1);
    });

    it("returns dimensions accounting for actual width/height changes", () => {
      const rectangle = createShape("rectangle");
      // Simulate direct dimension changes (from transform baking)
      rectangle.width = rectangle.width * 2; // 3 inches
      rectangle.height = rectangle.height * 1.5; // 1.5 inches

      const dims = getShapeDimensions(rectangle);
      expect(dims.width).toBeCloseTo(3, 1);
      expect(dims.height).toBeCloseTo(1.5, 1);
    });
  });

  describe("getShapeOriginalDimensions", () => {
    it("retrieves stored originalDimensions for a circle", () => {
      const circle = createShape("circle");
      const origDims = getShapeOriginalDimensions(circle);

      expect(origDims.type).toBe("circle");
      expect(origDims.radius).toBeCloseTo(0.5, 1);
    });

    it("retrieves stored originalDimensions for a square", () => {
      const square = createShape("square");
      const origDims = getShapeOriginalDimensions(square);

      expect(origDims.type).toBe("square");
      expect(origDims.width).toBeCloseTo(1, 1);
      expect(origDims.height).toBeCloseTo(1, 1);
    });

    it("returns current dimensions if originalDimensions is missing", () => {
      const circle = createShape("circle");
      delete circle.originalDimensions;

      const origDims = getShapeOriginalDimensions(circle);
      expect(origDims.radius).toBeCloseTo(0.5, 1);
    });

    it("returns originalDimensions unchanged even after shape is resized", () => {
      const square = createShape("square");
      const originalDims = getShapeOriginalDimensions(square);

      // Resize the square
      square.width *= 3;
      square.height *= 0.5;
      square.scaleX = 2;

      const dimAfterResize = getShapeOriginalDimensions(square);
      expect(dimAfterResize).toEqual(originalDims);
    });
  });

  describe("formatShapeDimensions", () => {
    it("formats dimensions for a square with no changes", () => {
      const square = createShape("square");
      const formatted = formatShapeDimensions(square);

      expect(formatted).toContain('1.00"');
      expect(formatted).toContain("orig: 1.00");
    });

    it("formats dimensions for a resized square", () => {
      const square = createShape("square");
      square.width *= 2;
      square.height *= 2;

      const formatted = formatShapeDimensions(square);
      expect(formatted).toContain('2.00"');
      expect(formatted).toContain("orig: 1.00");
    });

    it("formats dimensions for a circle", () => {
      const circle = createShape("circle");
      const formatted = formatShapeDimensions(circle);

      expect(formatted).toContain('R: 0.50"');
      expect(formatted).toContain("orig: 0.50");
    });

    it("formats dimensions for a resized circle", () => {
      const circle = createShape("circle");
      circle.scaleX = 1.5;
      circle.scaleY = 1.5;

      const formatted = formatShapeDimensions(circle);
      expect(formatted).toContain('R: 0.75"');
      expect(formatted).toContain("orig: 0.50");
    });

    it("formats dimensions for a circle with non-uniform scaling", () => {
      const circle = createShape("circle");
      circle.scaleX = 2;
      circle.scaleY = 1;

      const formatted = formatShapeDimensions(circle);
      expect(formatted).toContain('R: 1.00"');
      expect(formatted).toContain("0.50");
    });

    it("formats dimensions with correct precision", () => {
      const rectangle = createShape("rectangle");
      rectangle.width = rectangle.width * 1.333;

      const formatted = formatShapeDimensions(rectangle);
      expect(formatted).toMatch(/\d{1,2}\.\d{2}"/);
    });

    it("handles edge case where shape has no dimension properties", () => {
      const shape = { type: "unknown", scaleX: 1, scaleY: 1 };
      const formatted = formatShapeDimensions(shape);

      expect(formatted).toBe("");
    });
  });

  describe("ensureShapeHasOriginalDimensions", () => {
    it("adds originalDimensions to a shape that lacks them", () => {
      const square = {
        id: 1,
        type: "square",
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
      };

      const result = ensureShapeHasOriginalDimensions(square);
      expect(result.originalDimensions).toBeDefined();
      expect(result.originalDimensions.width).toBeCloseTo(1, 1);
      expect(result.originalDimensions.height).toBeCloseTo(1, 1);
    });

    it("preserves existing originalDimensions", () => {
      const square = createShape("square");
      const originalDims = square.originalDimensions;

      const result = ensureShapeHasOriginalDimensions(square);
      expect(result.originalDimensions).toBe(originalDims);
    });

    it("does not mutate the original shape", () => {
      const square = {
        id: 1,
        type: "square",
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
      };

      ensureShapeHasOriginalDimensions(square);
      expect(square.originalDimensions).toBeUndefined();
    });

    it("returns a new shape object with originalDimensions added", () => {
      const square = {
        id: 1,
        type: "square",
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
      };

      const result = ensureShapeHasOriginalDimensions(square);
      expect(result).not.toBe(square);
      expect(result.originalDimensions).toBeDefined();
    });

    it("calculates originalDimensions based on current shape state", () => {
      const circle = {
        id: 1,
        type: "circle",
        radius: 50,
        scaleX: 2,
        scaleY: 1,
      };

      const result = ensureShapeHasOriginalDimensions(circle);
      // Should get dimensions accounting for current scale
      expect(result.originalDimensions.radius).toBeCloseTo(1.0, 1);
    });
  });

  describe("ensureAllShapesHaveOriginalDimensions", () => {
    it("adds originalDimensions to all shapes that lack them", () => {
      const shapes = [
        {
          id: 1,
          type: "square",
          width: 100,
          height: 100,
          scaleX: 1,
          scaleY: 1,
        },
        {
          id: 2,
          type: "circle",
          radius: 50,
          scaleX: 1,
          scaleY: 1,
        },
      ];

      const result = ensureAllShapesHaveOriginalDimensions(shapes);
      expect(result[0].originalDimensions).toBeDefined();
      expect(result[1].originalDimensions).toBeDefined();
    });

    it("preserves originalDimensions for shapes that already have them", () => {
      const square = createShape("square");
      const originalSquareDims = square.originalDimensions;

      const shapes = [square];
      const result = ensureAllShapesHaveOriginalDimensions(shapes);

      expect(result[0].originalDimensions).toBe(originalSquareDims);
    });

    it("handles mixed array of shapes with and without originalDimensions", () => {
      const square = createShape("square");
      const circleWithoutDims = {
        id: 2,
        type: "circle",
        radius: 50,
        scaleX: 1,
        scaleY: 1,
      };

      const shapes = [square, circleWithoutDims];
      const result = ensureAllShapesHaveOriginalDimensions(shapes);

      expect(result[0].originalDimensions).toBe(square.originalDimensions);
      expect(result[1].originalDimensions).toBeDefined();
    });

    it("does not mutate the original array", () => {
      const shapes = [
        {
          id: 1,
          type: "square",
          width: 100,
          height: 100,
          scaleX: 1,
          scaleY: 1,
        },
      ];

      ensureAllShapesHaveOriginalDimensions(shapes);
      expect(shapes[0].originalDimensions).toBeUndefined();
    });

    it("returns a new array with all shapes validated", () => {
      const shapes = [createShape("circle"), createShape("square")];
      const result = ensureAllShapesHaveOriginalDimensions(shapes);

      expect(result).not.toBe(shapes);
      expect(result.length).toBe(shapes.length);
    });
  });

  describe("pasteShapes with dimension preservation", () => {
    it("resets scale to (1, 1) on paste", () => {
      const originalShapes = [createShape("square")];
      originalShapes[0].scaleX = 2;
      originalShapes[0].scaleY = 1.5;

      const result = pasteShapes(originalShapes, [originalShapes[0]]);
      const pastedShape = result.shapes[1];

      expect(pastedShape.scaleX).toBe(1);
      expect(pastedShape.scaleY).toBe(1);
    });

    it("preserves originalDimensions on paste", () => {
      const originalShapes = [createShape("square")];
      const originalDims = originalShapes[0].originalDimensions;

      const result = pasteShapes(originalShapes, [originalShapes[0]]);
      const pastedShape = result.shapes[1];

      expect(pastedShape.originalDimensions).toEqual(originalDims);
    });

    it("generates originalDimensions for pasted shape if source lacks them", () => {
      const sourceShape = {
        id: 1,
        type: "square",
        width: 100,
        height: 100,
        x: 100,
        y: 100,
        scaleX: 1,
        scaleY: 1,
      };

      const result = pasteShapes([sourceShape], [sourceShape]);
      const pastedShape = result.shapes[1];

      expect(pastedShape.originalDimensions).toBeDefined();
    });

    it("gives pasted shapes new unique IDs", async () => {
      const originalShapes = [createShape("square")];
      const originalId = originalShapes[0].id;

      // Small delay to ensure Date.now() generates different value
      await new Promise((resolve) => setTimeout(resolve, 2));

      const result = pasteShapes(originalShapes, [originalShapes[0]]);
      const pastedShape = result.shapes[1];

      expect(pastedShape.id).not.toBe(originalId);
    });

    it("offsets pasted shapes position", () => {
      const originalShapes = [createShape("square")];
      const originalX = originalShapes[0].x;
      const originalY = originalShapes[0].y;

      const result = pasteShapes(originalShapes, [originalShapes[0]]);
      const pastedShape = result.shapes[1];

      expect(pastedShape.x).toBeGreaterThan(originalX);
      expect(pastedShape.y).toBeGreaterThan(originalY);
    });

    it("allows multiple consecutive pastes with clean dimensions", () => {
      const originalShapes = [createShape("square")];

      let shapes = originalShapes;
      for (let i = 0; i < 3; i++) {
        const lastShape = shapes[shapes.length - 1];
        const result = pasteShapes(shapes, [lastShape.id]);
        shapes = result.shapes;
      }

      // All shapes should have valid dimension info
      shapes.forEach((shape) => {
        expect(shape.originalDimensions).toBeDefined();
        expect(shape.scaleX).toBe(1);
        expect(shape.scaleY).toBe(1);
      });
    });

    it("preserves other shape properties on paste", () => {
      const originalShapes = [
        {
          ...createShape("circle"),
          fill: "#ff0000",
          stroke: "#00ff00",
          strokeWidth: 2,
        },
      ];

      const result = pasteShapes(originalShapes, [originalShapes[0]]);
      const pastedShape = result.shapes[1];

      expect(pastedShape.fill).toBe("#ff0000");
      expect(pastedShape.stroke).toBe("#00ff00");
      expect(pastedShape.strokeWidth).toBe(2);
    });
  });

  describe("Dimension Tracking Integration", () => {
    it("tracks dimensions correctly through resize sequence", () => {
      const square = createShape("square");
      const originalDims = getShapeOriginalDimensions(square);

      // First resize
      square.width *= 1.5;
      square.height *= 1.5;
      const dims1 = getShapeDimensions(square);
      expect(dims1.width).toBeCloseTo(1.5, 1);
      expect(getShapeOriginalDimensions(square)).toEqual(originalDims);

      // Second resize
      square.width *= 2;
      square.height *= 0.5;
      const dims2 = getShapeDimensions(square);
      expect(dims2.width).toBeCloseTo(3, 1);
      expect(dims2.height).toBeCloseTo(0.75, 1);
      expect(getShapeOriginalDimensions(square)).toEqual(originalDims);
    });

    it("maintains dimension tracking across copy-paste operations", () => {
      const original = createShape("rectangle");
      const originalDims = getShapeOriginalDimensions(original);

      // Copy and paste
      const pasteResult = pasteShapes([original], [original]);
      const pasted = pasteResult.shapes[1];

      expect(getShapeOriginalDimensions(pasted)).toEqual(originalDims);
      expect(getShapeDimensions(pasted)).toEqual(getShapeDimensions(original));
    });

    it("handles shapes with mixed dimension types correctly", () => {
      const shapes = [
        createShape("circle"),
        createShape("square"),
        createShape("rectangle"),
        createShape("diamond"),
      ];

      shapes.forEach((shape) => {
        expect(shape.originalDimensions).toBeDefined();
        const dims = getShapeDimensions(shape);
        const origDims = getShapeOriginalDimensions(shape);
        expect(dims).toBeDefined();
        expect(origDims).toBeDefined();
      });
    });

    it("ensures validation works on batch shape loading", () => {
      const loadedShapes = [
        {
          id: 1,
          type: "square",
          width: 100,
          height: 100,
          x: 10,
          y: 20,
          scaleX: 1,
          scaleY: 1,
        },
        {
          id: 2,
          type: "circle",
          radius: 50,
          x: 30,
          y: 40,
          scaleX: 1,
          scaleY: 1,
        },
      ];

      const validated = ensureAllShapesHaveOriginalDimensions(loadedShapes);

      validated.forEach((shape) => {
        expect(shape.originalDimensions).toBeDefined();
      });
    });
  });
});
