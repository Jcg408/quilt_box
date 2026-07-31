import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createCustomShape,
  deleteCustomShape,
  fetchCustomShapes,
} from "../api/customShapesApi.js";
import { clearCsrfToken } from "../api/apiClient.js";

const mockJsonResponse = ({
  ok = true,
  statusText = "OK",
  data = {},
} = {}) => ({
  ok,
  statusText,
  json: vi.fn().mockResolvedValue(data),
});

describe("customShapesApi", () => {
  beforeEach(() => {
    clearCsrfToken();
    global.fetch = vi.fn();
  });

  it("fetchCustomShapes sends a GET request and returns the response JSON", async () => {
    const shapes = [{ id: 1, name: "Star Block" }];
    global.fetch.mockResolvedValue(mockJsonResponse({ data: shapes }));

    const result = await fetchCustomShapes();

    expect(result).toEqual(shapes);
    expect(global.fetch).toHaveBeenCalledWith("/api/v1/custom_shapes", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });
  });

  it("createCustomShape posts JSON to the API and returns the created shape", async () => {
    const payload = {
      name: "My Shape",
      shape_type: "rectangle",
      shape_data: { width: 100, height: 50 },
    };

    const createdShape = { id: 123, ...payload };
    global.fetch
      .mockResolvedValueOnce(mockJsonResponse({ data: { csrfToken: "token" } }))
      .mockResolvedValueOnce(mockJsonResponse({ data: createdShape }));

    const result = await createCustomShape(payload);

    expect(result).toEqual(createdShape);
    expect(global.fetch).toHaveBeenNthCalledWith(2, "/api/v1/custom_shapes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": "token",
      },
      credentials: "include",
      body: JSON.stringify({ custom_shape: payload }),
    });
  });

  it("deleteCustomShape sends DELETE and resolves when the backend succeeds", async () => {
    global.fetch
      .mockResolvedValueOnce(mockJsonResponse({ data: { csrfToken: "token" } }))
      .mockResolvedValueOnce(mockJsonResponse());

    await expect(deleteCustomShape(7)).resolves.toBeUndefined();
    expect(global.fetch).toHaveBeenNthCalledWith(2, "/api/v1/custom_shapes/7", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": "token",
      },
      credentials: "include",
    });
  });
});
