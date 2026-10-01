import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSwatchImport } from "../hooks/useSwatchImport.js";
import * as itemsApi from "../api/itemsApi.js";

vi.mock("../api/itemsApi.js", () => ({
  fetchItems: vi.fn(),
  createItem: vi.fn(),
  deleteItem: vi.fn(),
}));

describe("useSwatchImport", () => {
  it("only includes fabric swatches and ignores reference items", async () => {
    itemsApi.fetchItems.mockResolvedValue([
      {
        id: "ref-1",
        name: "Reference fabric",
        is_image: true,
        metadata: { kind: "reference" },
        url: "https://example.com/reference.png",
      },
      {
        id: "swatch-1",
        name: "Sample swatch",
        is_image: true,
        metadata: { kind: "swatch", tags: ["floral"], quantity: "1 yard" },
        url: "https://example.com/swatch.png",
      },
    ]);

    const { result } = renderHook(() => useSwatchImport(true));

    await waitFor(() => {
      expect(result.current.swatches).toHaveLength(1);
    });

    expect(result.current.swatches[0].id).toBe("swatch-1");
    expect(result.current.swatches[0].metadata.kind).toBe("swatch");
  });
});
