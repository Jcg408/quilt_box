import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useBoardViewportPan } from "../hooks/useBoardViewportPan.js";

describe("useBoardViewportPan", () => {
  it("resets stage translation when panning is disabled during editing", () => {
    const { result, rerender } = renderHook(
      ({ zoom, pathEditMode, transformingIds }) =>
        useBoardViewportPan({
          canvasWidth: 1000,
          canvasHeight: 1000,
          zoom,
          pathEditMode,
          transformingIds,
        }),
      {
        initialProps: {
          zoom: 1.5,
          pathEditMode: false,
          transformingIds: [],
        },
      },
    );

    act(() => {
      result.current.handleStageDragEnd({
        target: { x: () => 42, y: () => 18 },
      });
    });

    expect(result.current.stagePosition).toEqual({ x: 42, y: 18 });

    rerender({
      zoom: 1.5,
      pathEditMode: true,
      transformingIds: [],
    });

    expect(result.current.canPan).toBe(false);
    expect(result.current.stagePosition).toEqual({ x: 0, y: 0 });
  });
});
