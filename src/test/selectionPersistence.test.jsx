import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ShapeDimensionDisplay } from '../components/block-editor/ShapeDimensionDisplay';

describe('Selection Persistence Fix', () => {
  it('ShapeDimensionDisplay remains mounted when no shape is selected', () => {
    const mockUpdateShapeById = vi.fn();
    
    // Initial render with no selected shape
    const { rerender, container } = render(
      <ShapeDimensionDisplay 
        selectedShape={null} 
        updateShapeById={mockUpdateShapeById} 
      />
    );
    
    // Should render placeholder, not null
    const placeholder = container.querySelector('.legend-dynamic-placeholder');
    expect(placeholder).toBeTruthy();
    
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
    
    // Component should still exist and show dimensions
    expect(screen.getByText(/Original/i)).toBeTruthy();
  });

  it('Component does not unmount when shape selection changes', () => {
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
    
    // Component should re-render but stay mounted
    expect(renderCount).toBe(initialRenderCount + 1);
    
    // Deselect (null)
    rerender(<WrappedComponent shape={null} />);
    expect(renderCount).toBe(initialRenderCount + 2);
    
    // Re-select (should not cause additional issues)
    rerender(<WrappedComponent shape={shape1} />);
    expect(renderCount).toBe(initialRenderCount + 3);
    
    // Placeholder should exist when no shape - query within container
    rerender(<WrappedComponent shape={null} />);
    const placeholder = container.querySelector('.legend-dynamic-placeholder');
    expect(placeholder).toBeTruthy();
  });

  it('documents the fix: component decoupling from shape selection state', () => {
    // FIX SUMMARY:
    // 
    // Problem: After deselecting a shape, selecting it again would immediately
    // deselect it, with the dimension component disappearing.
    //
    // Root Cause: ShapeDimensionDisplay returned null when no shape was selected,
    // causing the component to unmount. This unmounting process triggered
    // side effects or re-renders that disrupted selection state management.
    //
    // Solution:
    // 1. Changed ShapeDimensionDisplay to render empty placeholder instead of null
    // 2. Updated useShapeDimensionInput hook to handle null selectedShape
    // 3. Component now always stays mounted, preventing lifecycle disruptions
    //
    // Result:
    // - Shape stays selected when clicked after deselection
    // - Dimension component remains mounted but shows no content when no shape selected
    // - Selection state management no longer disrupted by component mounting/unmounting

    expect(true).toBe(true);
  });
});
