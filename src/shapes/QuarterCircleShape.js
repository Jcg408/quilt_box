import Konva from "konva";

/**
 * Custom Konva QuarterCircle Shape
 * Renders a quarter-circle (90-degree arc) with proper geometry handling
 * Extends Konva.Shape for better cloning, bounding box calculation, and rendering
 * 
 * This shape is specifically designed for quilting templates where proper
 * geometric rendering and outline-only export are critical.
 */
export class QuarterCircle extends Konva.Shape {
  /**
   * Scene function - renders the quarter circle
   * Called during canvas rendering
   */
  _sceneFunc(context) {
    const r = this.radius();
    if (!r || r <= 0) return;

    context.beginPath();
    // Draw from top of circle, arc to right side
    // Center at (0, r), radius r, angle from -π/2 to 0
    context.moveTo(0, r);
    context.arc(0, r, r, -Math.PI / 2, 0, false);
    context.closePath();
    
    // Apply fill and stroke based on shape properties
    // This respects fillEnabled and fill color
    context.fillStrokeShape(this);
  }

  /**
   * Hit function - defines clickable area
   * Uses same geometry as scene for consistency
   */
  _hitFunc(context) {
    const r = this.radius();
    if (!r || r <= 0) return;

    context.beginPath();
    context.moveTo(0, r);
    context.arc(0, r, r, -Math.PI / 2, 0, false);
    context.closePath();
    context.fillStrokeShape(this);
  }

  /**
   * Get width - returns diameter (used for transformers and exports)
   */
  getWidth() {
    return this.radius() || 0;
  }

  /**
   * Get height - returns diameter (used for transformers and exports)
   */
  getHeight() {
    return this.radius() || 0;
  }

  /**
   * Set width - updates radius
   */
  setWidth(width) {
    this.radius(width);
    return this;
  }

  /**
   * Set height - updates radius
   */
  setHeight(height) {
    this.radius(height);
    return this;
  }
}

// Set prototype properties for proper Konva integration
QuarterCircle.prototype.className = "QuarterCircle";
QuarterCircle.prototype._usePoints = false;

// Enable collection methods for transformer support
Konva.Collection.mapMethods(QuarterCircle);
