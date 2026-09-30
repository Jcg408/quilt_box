import { describe, expect, it, vi } from "vitest";
import { createItem } from "../api/itemsApi.js";
import * as apiClient from "../api/apiClient.js";

vi.mock("../api/apiClient.js", async () => {
  const actual = await vi.importActual("../api/apiClient.js");

  return {
    ...actual,
    fetchFormData: vi.fn(),
  };
});

describe("itemsApi", () => {
  it("serializes fabric metadata for swatch uploads", async () => {
    apiClient.fetchFormData.mockResolvedValue({ id: "item-1" });

    await createItem({
      name: "Teal Stripe",
      description: "Cotton stripe",
      file: new File(["test"], "teal-stripe.png", { type: "image/png" }),
      metadata: {
        tags: ["blue", "cotton"],
        quantity: "1 yard",
      },
    });

    const call = apiClient.fetchFormData.mock.calls[0];
    const formData = call[1].body;

    expect(formData.get("item[metadata]")).toBe(
      JSON.stringify({
        tags: ["blue", "cotton"],
        quantity: "1 yard",
      }),
    );
  });
});
