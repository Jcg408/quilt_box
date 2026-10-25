import { describe, it, expect } from 'vitest';
import { createShape, getShapeDimensions, getShapeOriginalDimensions } from '../utils/shapeHelpers.js';

describe('Right Triangle Dimensions', () => {
  it('creates a right triangle with width and height', () => {
    const shape = createShape('right-triangle');
    
    expect(shape.width).toBeDefined();
    expect(shape.height).toBeDefined();
    expect(shape.width).toBe(100); // 1 inch * 100 pixels
    expect(shape.height).toBe(100);
  });

  it('calculates right triangle dimensions in inches', () => {
    const shape = createShape('right-triangle');
    const dims = getShapeDimensions(shape);
    
    expect(dims.width).toBe(1);
    expect(dims.height).toBe(1);
    expect(dims.type).toBe('right-triangle');
  });

  it('stores original dimensions when right triangle is created', () => {
    const shape = createShape('right-triangle');
    
    expect(shape.originalDimensions).toBeDefined();
    expect(shape.originalDimensions.width).toBe(1);
    expect(shape.originalDimensions.height).toBe(1);
  });

  it('scales right triangle dimensions when scaleX/scaleY are applied', () => {
    const shape = createShape('right-triangle');
    shape.scaleX = 1.5;
    shape.scaleY = 1.5;
    
    const dims = getShapeDimensions(shape);
    
    expect(dims.width).toBeCloseTo(1.5, 2);
    expect(dims.height).toBeCloseTo(1.5, 2);
  });

  it('handles non-uniform scaling of right triangle', () => {
    const shape = createShape('right-triangle');
    shape.scaleX = 2;
    shape.scaleY = 1.5;
    
    const dims = getShapeDimensions(shape);
    
    expect(dims.width).toBe(2);
    expect(dims.height).toBeCloseTo(1.5, 2);
  });

  it('simulates right triangle dimension editing workflow', () => {
    const shape = createShape('right-triangle');
    const originalDims = getShapeDimensions(shape);
    
    // User wants to change width from 1.00" to 1.50"
    const desiredWidth = 1.5;
    const widthScale = desiredWidth / originalDims.width;
    
    const updatedShape = {
      ...shape,
      scaleX: (shape.scaleX || 1) * widthScale,
    };
    
    const newDims = getShapeDimensions(updatedShape);
    
    expect(newDims.width).toBeCloseTo(1.5, 2);
  });

  it('preserves right triangle when copying dimensions', () => {
    const original = createShape('right-triangle');
    const copy = createShape('right-triangle');
    
    const origDims = getShapeDimensions(original);
    const copyDims = getShapeDimensions(copy);
    
    expect(origDims.width).toBe(copyDims.width);
    expect(origDims.height).toBe(copyDims.height);
  });
});
