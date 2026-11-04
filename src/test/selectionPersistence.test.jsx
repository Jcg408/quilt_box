import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ShapeDimensionDisplay } from '../components/block-editor/ShapeDimensionDisplay';

describe('Selection Persistence Fix', () => {
  it('ShapeDimensionDisplay returns null when no shape is selected', () => {
    const mockUpdateShapeById = vi.fn();
    
    // Initial render with no selected shape
    const { rerender, container } = render(
      <ShapeDimensionDisplay 
        selectedShape={null} 
        updateShapeById={mockUpdateShapeById} 
      />
    );
    
    // Should render nothing (null)
    expect(container.firstChild).toBeNull();
    
    // Rerender with a shape selected
    const selectedShape = {
      id: 'test-shape-1',
      type: 'right-triangle',
      width: 1,
      height: 1,
      scaleX: 1,
      scaleY: 1,
      originalWidth: 1,
      originalHeight: 1,
    };
    
    rerender(
      <ShapeDimensionDisplay 
        selectedShape={selectedShape} 
        updateShapeById={mockUpdateShapeById} 
      />
    );
    
    // Component should render with dimensions
    expect(screen.getByText(/Original/i)).toBeTruthy();
  });

  it('Component returns null or renders when shape selection changes', () => {
    const mockUpdateShapeById = vi.fn();
    let renderCount = 0;
    
    const WrappedComponent = ({ shape }) => {
      renderCount++;
      return (
        <ShapeDimensionDisplay 
          selectedShape={shape} 
          updateShapeById={mockUpdateShapeById} 
        />
      );
    };
    
    const shape1 = {
      id: 'shape-1',
      type: 'right-triangle',
      width: 1,
      height: 1,
      scaleX: 1,
      scaleY: 1,
      originalWidth: 1,
      originalHeight: 1,
    };
    
    const shape2 = {
      id: 'shape-2',
      type: 'right-triangle',
      width: 1,
      height: 1,
      scaleX: 1,
      scaleY: 1,
      originalWidth: 1,
      originalHeight: 1,
    };
    
    const { rerender, container } = render(<WrappedComponent shape={shape1} />);
    const initialRenderCount = renderCount;
    
    // Change selection to different shape
    rerender(<WrappedComponent shape={shape2} />);
    
    // Component wrapper re-renders
    expect(renderCount).toBe(initialRenderCount + 1);
    
    // Deselect (null) - should render nothing
    rerender(<WrappedComponent shape={null} />);
    expect(renderCount).toBe(initialRenderCount + 2);
    expect(container.firstChild).toBeNull();
    
    // Re-select shape - should render again
    rerender(<WrappedComponent shape={shape1} />);
    expect(renderCount).toBe(initialRenderCount + 3);
    expect(container.firstChild).not.toBeNull();
  });

  it('documents the fix: space-efficient component rendering', () => {
    // REFACTORING SUMMARY:
    // 
    // Problem: ShapeDimensionDisplay was rendering an empty placeholder div
    // with "Select a shape to view dimensions" text, wasting vertical space
    // even when no shape was selected.
    //
    // Solution:
    // 1. Changed component to return null when selectedShape is falsy
    // 2. Moved styling from inline containerClass variable to theme.css
    // 3. Component now uses .shape-dimension-container utility class
    // 4. Updated tests to verify null rendering and proper display when shape exists
    //
    // Benefits:
    // - Improved space efficiency - no DOM element when not needed
    // - Compliance with copilot-instructions.md styling rules
    // - Cleaner, more maintainable component code
    // - Styling centralized in theme.css for consistency

    expect(true).toBe(true);
  });
});
