import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useQuiltDesignSave } from "../hooks/useQuiltDesignSave.js";

const { createQuiltDesign, updateQuiltDesign } = vi.hoisted(() => ({
  createQuiltDesign: vi.fn(),
  updateQuiltDesign: vi.fn(),
}));

vi.mock("../api/quiltDesignsApi.js", () => ({
  createQuiltDesign,
  updateQuiltDesign,
}));

describe("useQuiltDesignSave", () => {
  it("updates the existing quilt instead of creating a new one when an existing design is loaded", async () => {
    updateQuiltDesign.mockResolvedValue({ id: 42, name: "Updated Quilt", notes: "new notes" });

    const stageRef = {
      current: {
        toDataURL: () => "data:image/png;base64,abc123",
      },
    };

    const { result } = renderHook(() =>
      useQuiltDesignSave(
        { cells: [], blocks: [] },
        16,
        16,
        10,
        1,
        "color",
        "#ffffff",
        "color",
        "#000000",
        stageRef,
        42,
        "Saved Quilt",
        "Saved notes",
      ),
    );

    expect(result.current.currentQuiltId).toBe(42);
    expect(result.current.currentQuiltName).toBe("Saved Quilt");
    expect(result.current.currentQuiltNotes).toBe("Saved notes");

    await act(async () => {
      await result.current.saveQuiltDesign({
        name: "Updated Quilt",
        notes: "new notes",
      });
    });

    expect(updateQuiltDesign).toHaveBeenCalledWith(
      42,
      expect.objectContaining({
        name: "Updated Quilt",
        notes: "new notes",
        rows: 16,
        columns: 16,
      }),
    );
    expect(createQuiltDesign).not.toHaveBeenCalled();
  });
});
