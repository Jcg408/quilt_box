import { describe, it, expect } from "vitest";
import {
  calculateSeamAllowance,
  getRectangleSeamAllowance,
  getCircleSeamAllowance,
  getPolygonSeamAllowance,
  getSeamAllowanceConstants,
} from "./seamAllowanceUtils.js";

const PIXELS_PER_INCH = 100;
const SEAM_ALLOWANCE_PIXELS = 25; // 0.25" * 100 pixels/inch

describe("Seam Allowance Utilities", () => {
  describe("getSeamAllowanceConstants", () => {
    it("should return correct constants", () => {
      const constants = getSeamAllowanceConstants();
      expect(constants.inches).toBe(0.25);
      expect(constants.pixels).toBe(25);
    });
  });

  describe("getRectangleSeamAllowance", () => {
    it("should expand rectangle uniformly by seam allowance", () => {
      const shape = {
        type: "rectangle",
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        scaleX: 1,
        scaleY: 1,
      };

      const result = getRectangleSeamAllowance(shape);

      // Sewing line should be original bounds
      expect(result.sewingLine.minX).toBe(100);
      expect(result.sewingLine.minY).toBe(100);
      expect(result.sewingLine.maxX).toBe(300);
      expect(result.sewingLine.maxY).toBe(250);

      // Cutting line should expand by SEAM_ALLOWANCE_PIXELS in all directions
      expect(result.cuttingLine.minX).toBe(100 - SEAM_ALLOWANCE_PIXELS);
      expect(result.cuttingLine.minY).toBe(100 - SEAM_ALLOWANCE_PIXELS);
      expect(result.cuttingLine.maxX).toBe(300 + SEAM_ALLOWANCE_PIXELS);
      expect(result.cuttingLine.maxY).toBe(250 + SEAM_ALLOWANCE_PIXELS);
    });

    it("should handle scaled rectangles", () => {
      const shape = {
        type: "rectangle",
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        scaleX: 2,
        scaleY: 1.5,
      };

      const result = getRectangleSeamAllowance(shape);

      // Sewing line dimensions should be scaled
      expect(result.sewingLine.maxX - result.sewingLine.minX).toBe(200 * 2);
      expect(result.sewingLine.maxY - result.sewingLine.minY).toBe(150 * 1.5);

      // Cutting line should still expand by seam allowance
      expect(result.cuttingLine.minX).toBe(100 - SEAM_ALLOWANCE_PIXELS);
      expect(result.cuttingLine.minY).toBe(100 - SEAM_ALLOWANCE_PIXELS);
    });

    it("should handle negative scaling", () => {
      const shape = {
        type: "rectangle",
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        scaleX: -1,
        scaleY: 1,
      };

      const result = getRectangleSeamAllowance(shape);

      // Should use absolute value of scale
      expect(result.sewingLine.maxX - result.sewingLine.minX).toBe(200);
      expect(result.sewingLine.maxY - result.sewingLine.minY).toBe(150);
    });
  });

  describe("getCircleSeamAllowance", () => {
    it("should expand circle radius by seam allowance", () => {
      const shape = {
        type: "circle",
        x: 200,
        y: 200,
        radius: 100,
        scaleX: 1,
        scaleY: 1,
      };

      const result = getCircleSeamAllowance(shape);

      // Sewing circle
      expect(result.sewingLine.cx).toBe(200);
      expect(result.sewingLine.cy).toBe(200);
      expect(result.sewingLine.radius).toBe(100);

      // Cutting circle should have radius expanded by seam allowance
      expect(result.cuttingLine.radius).toBe(100 + SEAM_ALLOWANCE_PIXELS);
    });

    it("should handle scaled circles", () => {
      const shape = {
        type: "circle",
        x: 200,
        y: 200,
        radius: 100,
        scaleX: 2,
        scaleY: 2,
      };

      const result = getCircleSeamAllowance(shape);

      expect(result.sewingLine.radius).toBe(200);
      expect(result.cuttingLine.radius).toBe(200 + SEAM_ALLOWANCE_PIXELS);
    });
  });

  describe("getPolygonSeamAllowance", () => {
    it("should expand triangle vertices radially", () => {
      const shape = {
        type: "triangle",
        x: 200,
        y: 200,
        radius: 100,
        sides: 3,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
      };

      const result = getPolygonSeamAllowance(shape);

      expect(result.sewingLine.vertices.length).toBe(3);
      expect(result.cuttingLine.vertices.length).toBe(3);

      // Sewing vertices should be at original radius
      result.sewingLine.vertices.forEach((vertex) => {
        const dx = vertex.x - 200;
        const dy = vertex.y - 200;
        const distance = Math.sqrt(dx * dx + dy * dy);
        expect(distance).toBeCloseTo(100, 1);
      });

      // Cutting vertices should be at expanded radius
      result.cuttingLine.vertices.forEach((vertex) => {
        const dx = vertex.x - 200;
        const dy = vertex.y - 200;
        const distance = Math.sqrt(dx * dx + dy * dy);
        expect(distance).toBeCloseTo(100 + SEAM_ALLOWANCE_PIXELS, 1);
      });
    });

    it("should generate correct number of vertices for different polygons", () => {
      const shapeConfigs = [
        { type: "triangle", sides: 3 },
        { type: "pentagon", sides: 5 },
        { type: "hexagon", sides: 6 },
      ];

      shapeConfigs.forEach((config) => {
        const shape = {
          ...config,
          x: 200,
          y: 200,
          radius: 100,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
        };

        const result = getPolygonSeamAllowance(shape);
        expect(result.sewingLine.vertices.length).toBe(config.sides);
        expect(result.cuttingLine.vertices.length).toBe(config.sides);
      });
    });
  });

  describe("calculateSeamAllowance", () => {
    it("should dispatch to correct handler by shape type", () => {
      const shapes = [
        { type: "rectangle", x: 0, y: 0, width: 100, height: 100, scaleX: 1, scaleY: 1 },
        { type: "square", x: 0, y: 0, width: 100, height: 100, scaleX: 1, scaleY: 1 },
        { type: "circle", x: 0, y: 0, radius: 50, scaleX: 1, scaleY: 1 },
        { type: "triangle", x: 0, y: 0, radius: 50, sides: 3, scaleX: 1, scaleY: 1, rotation: 0 },
        { type: "hexagon", x: 0, y: 0, radius: 50, sides: 6, scaleX: 1, scaleY: 1, rotation: 0 },
      ];

      shapes.forEach((shape) => {
        const result = calculateSeamAllowance(shape);
        expect(result).toBeDefined();
        expect(result.type).toBe(shape.type);
        expect(result.sewingLine).toBeDefined();
        expect(result.cuttingLine).toBeDefined();
      });
    });

    it("should return null for invalid shapes", () => {
      const result = calculateSeamAllowance(null);
      expect(result).toBeNull();

      const result2 = calculateSeamAllowance({});
      expect(result2).toBeNull();
    });

    it("should handle path types gracefully", () => {
      const shape = {
        type: "right-triangle",
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
      };

      const result = calculateSeamAllowance(shape);
      expect(result).toBeDefined();
      expect(result.sewingLine).toBeDefined();
      expect(result.cuttingLine).toBeDefined();
    });
  });
});
