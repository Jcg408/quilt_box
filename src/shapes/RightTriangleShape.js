import Konva from "konva";

/**
 * Custom Konva RightTriangle Shape
 * Renders a right-angled triangle with proper geometry handling
 * Extends Konva.Shape for better cloning, bounding box calculation, and rendering
 * 
 * Triangle is defined by width and height, with the right angle at bottom-left
 * Point positions: (0, height) = bottom-left, (width, height) = bottom-right, (0, 0) = top
 */
export class RightTriangle extends Konva.Shape {
  /**
   * Scene function - renders the right triangle
   */
  _sceneFunc(context) {
    const width = this.width() || 100;
    const height = this.height() || 100;

    context.beginPath();
    context.moveTo(0, 0);           // Top point
    context.lineTo(width, height);  // Bottom right
    context.lineTo(0, height);      // Bottom left
    context.closePath();

    context.fillStrokeShape(this);
  }

  /**
   * Hit function - defines clickable area
   */
  _hitFunc(context) {
    const width = this.width() || 100;
    const height = this.height() || 100;

    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fillStrokeShape(this);
  }
}

// Set prototype properties for proper Konva integration
RightTriangle.prototype.className = "RightTriangle";
RightTriangle.prototype._usePoints = false;

// Enable collection methods for transformer support
Konva.Collection.mapMethods(RightTriangle);
