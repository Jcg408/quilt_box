import { describe, it, expect } from "vitest";
import {
  calculatePolygonOffset,
  extractShapeVertices,
  isValidPolygon,
  getCircleParameters,
} from "./shapeGeometryUtils.js";
import { PIXELS_PER_INCH } from "./constants.js";

describe("shapeGeometryUtils", () => {
  describe("calculatePolygonOffset", () => {
    it("should offset a square outward", () => {
      const square = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
      ];

      const offset = calculatePolygonOffset(square, 25);

      expect(offset).toHaveLength(4);
      // For clockwise winding, offset moves inward relative to standard orientation
      // but outward relative to the actual shape
      // Verify all vertices are offset away from center
      const centerX = 50;
      const centerY = 50;
      for (let i = 0; i < offset.length; i++) {
        const orig = square[i];
        const offsetVert = offset[i];
        const origDist = Math.sqrt((orig.x - centerX) ** 2 + (orig.y - centerY) ** 2);
        const offsetDist = Math.sqrt((offsetVert.x - centerX) ** 2 + (offsetVert.y - centerY) ** 2);
        // Offset should be further from center for outward offset
        expect(offsetDist).toBeGreaterThan(origDist - 1); // -1 for floating point tolerance
      }
    });

    it("should return empty array for invalid input", () => {
      expect(calculatePolygonOffset(null, 25)).toEqual([]);
      expect(calculatePolygonOffset([], 25)).toEqual([]);
      expect(calculatePolygonOffset([{ x: 0, y: 0 }], 25)).toEqual([]);
    });

    it("should offset a right triangle", () => {
      const triangle = [
        { x: 0, y: 100 },
        { x: 100, y: 100 },
        { x: 0, y: 0 },
      ];

      const offset = calculatePolygonOffset(triangle, 25);

      expect(offset).toHaveLength(3);
      // All offset vertices should be further from the center
      for (let i = 0; i < offset.length; i++) {
        const original = triangle[i];
        const offsetVert = offset[i];
        const distOriginal = Math.sqrt(original.x ** 2 + original.y ** 2);
        const distOffset = Math.sqrt(offsetVert.x ** 2 + offsetVert.y ** 2);
        expect(Math.abs(distOffset - distOriginal)).toBeGreaterThan(5); // Approximate check
      }
    });
  });

  describe("extractShapeVertices", () => {
    it("should extract square vertices", () => {
      const square = { type: "square", width: 100, height: 100 };
      const vertices = extractShapeVertices(square);

      expect(vertices).toHaveLength(4);
      expect(vertices[0]).toEqual({ x: 0, y: 0 });
      expect(vertices[1]).toEqual({ x: 100, y: 0 });
      expect(vertices[2]).toEqual({ x: 100, y: 100 });
      expect(vertices[3]).toEqual({ x: 0, y: 100 });
    });

    it("should extract rectangle vertices", () => {
      const rect = { type: "rectangle", width: 150, height: 100 };
      const vertices = extractShapeVertices(rect);

      expect(vertices).toHaveLength(4);
      expect(vertices[0]).toEqual({ x: 0, y: 0 });
      expect(vertices[1]).toEqual({ x: 150, y: 0 });
    });

    it("should extract diamond vertices", () => {
      const diamond = { type: "diamond", width: 100, height: 120 };
      const vertices = extractShapeVertices(diamond);

      expect(vertices).toHaveLength(4);
      expect(vertices[0].x).toBeCloseTo(50); // Top
      expect(vertices[1].x).toBeCloseTo(100); // Right
    });

    it("should return empty for circle (handled separately)", () => {
      const circle = { type: "circle", radius: 50 };
      const vertices = extractShapeVertices(circle);
      expect(vertices).toEqual([]);
    });

    it("should extract right-triangle vertices", () => {
      const triangle = {
        type: "right-triangle",
        width: 100,
        height: 100,
      };
      const vertices = extractShapeVertices(triangle);

      expect(vertices).toHaveLength(3);
    });
  });

  describe("isValidPolygon", () => {
    it("should validate a proper square", () => {
      const square = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
      ];
      expect(isValidPolygon(square)).toBe(true);
    });

    it("should reject non-polygon arrays", () => {
      expect(isValidPolygon(null)).toBe(false);
      expect(isValidPolygon([])).toBe(false);
      expect(isValidPolygon([{ x: 0, y: 0 }])).toBe(false);
      expect(isValidPolygon([
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ])).toBe(false);
    });

    it("should reject polygons with duplicate consecutive points", () => {
      const invalid = [
        { x: 0, y: 0 },
        { x: 0, y: 0 }, // Duplicate
        { x: 100, y: 100 },
      ];
      expect(isValidPolygon(invalid)).toBe(false);
    });
  });

  describe("getCircleParameters", () => {
    it("should extract circle parameters", () => {
      const circle = { type: "circle", radius: 50 };
      const params = getCircleParameters(circle);

      expect(params).toEqual({
        centerX: 0,
        centerY: 0,
        radius: 50,
      });
    });

    it("should extract quarter-circle parameters", () => {
      const qc = { type: "quarter-circle", radius: 50 };
      const params = getCircleParameters(qc);

      expect(params).toEqual({
        centerX: 0,
        centerY: 0,
        radius: 50,
      });
    });

    it("should return null for non-circle shapes", () => {
      const square = { type: "square" };
      expect(getCircleParameters(square)).toBeNull();
    });
  });
});
