import { beforeEach, describe, expect, it, vi } from "vitest";

import { clearCsrfToken } from "../api/apiClient.js";
import {
  createBlockDesign,
  deleteBlockDesign,
  fetchBlockDesign,
  fetchBlockDesigns,
  updateBlockDesign,
} from "../api/blockDesignsApi.js";

const mockJsonResponse = ({ ok = true, statusText = "OK", data = {} } = {}) => ({
  ok,
  statusText,
  json: vi.fn().mockResolvedValue(data),
});

describe("blockDesignsApi", () => {
  beforeEach(() => {
    global.fetch = vi.fn();
    clearCsrfToken();
  });

  it("fetchBlockDesigns sends a GET request and returns the response JSON", async () => {
    const designs = [{ id: 1, name: "Star Block" }];
    global.fetch.mockResolvedValue(mockJsonResponse({ data: designs }));

    const result = await fetchBlockDesigns();

    expect(result).toEqual(designs);
    expect(global.fetch).toHaveBeenCalledWith("http://localhost:3000/api/v1/block_designs", {
      credentials: "include",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  });

  it("fetchDesigns throws the backend error message for non-ok responses", async () => {
    global.fetch.mockResolvedValue(
      mockJsonResponse({
        ok: false,
        statusText: "Bad Request",
        data: { error: "Request rejected" },
      }),
    );

    await expect(fetchBlockDesigns()).rejects.toThrow("Request rejected");
  });

  it("fetchBlockDesigns treats a not-found list response as an empty collection instead of an error", async () => {
    global.fetch.mockResolvedValue(
      mockJsonResponse({
        ok: false,
        statusText: "Not Found",
        data: {},
      }),
    );

    await expect(fetchBlockDesigns()).resolves.toEqual([]);
  });

  it("fetchBlockDesigns treats a not-found error payload as an empty collection when the response status is missing", async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      statusText: "Bad Request",
      status: undefined,
      json: vi.fn().mockResolvedValue({ error: "Not Found" }),
    });

    await expect(fetchBlockDesigns()).resolves.toEqual([]);
  });

  it("fetchBlockDesign keeps camelCase payload fields for editor consumers", async () => {
    const design = {
      id: 42,
      name: "Log Cabin",
      canvasData: { shapes: [{ id: "shape-1", x: 10, y: 20 }] },
      settings: { width: 200, height: 200 },
    };
    global.fetch.mockResolvedValue(mockJsonResponse({ data: design }));

    const result = await fetchBlockDesign(42);

    expect(result).toEqual(design);
  });

  it("fetchBlockDesign sends a GET request for the requested id and returns JSON", async () => {
    const design = { id: 42, name: "Log Cabin" };
    global.fetch.mockResolvedValue(mockJsonResponse({ data: design }));

    const result = await fetchBlockDesign(42);

    expect(result).toEqual(design);
    expect(global.fetch).toHaveBeenCalledWith("http://localhost:3000/api/v1/block_designs/42", {
      credentials: "include",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  });

  it("fetchDesign falls back to the status text when the backend does not provide an error", async () => {
    global.fetch.mockResolvedValue(
      mockJsonResponse({
        ok: false,
        statusText: "Not Found",
        data: {},
      }),
    );

    await expect(fetchBlockDesign(99)).rejects.toThrow("Failed to fetch block design: Not Found");
  });

  it("createBlockDesign posts FormData with scalar fields, JSON fields, and blob thumbnails", async () => {
    const thumbnail = new File(["binary"], "cover.png", { type: "image/png" });
    global.fetch
      .mockResolvedValueOnce(mockJsonResponse({ data: { csrfToken: "token" } }))
      .mockResolvedValueOnce(mockJsonResponse({ data: { id: 5 } }));

    await createBlockDesign({
      name: "Flying Geese",
      description: "A classic block",
      notes: "Use contrasting fabrics",
      user_id: 7,
      project_id: 8,
      template_id: 9,
      canvas_data: { shapes: [{ id: "shape-1" }] },
      settings: { gridSize: 12 },
      metadata: { tags: ["classic"] },
      thumbnail,
    });

    const [, request] = global.fetch.mock.calls[1];
    const { body, method } = request;

    expect(method).toBe("POST");
    expect(body).toBeInstanceOf(FormData);
    expect(body.get("block_design[name]")).toBe("Flying Geese");
    expect(body.get("block_design[description]")).toBe("A classic block");
    expect(body.get("block_design[notes]")).toBe("Use contrasting fabrics");
    expect(body.get("block_design[user_id]")).toBe("7");
    expect(body.get("block_design[project_id]")).toBe("8");
    expect(body.get("block_design[template_id]")).toBe("9");
    expect(body.get("block_design[canvas_data]")).toBe(
      JSON.stringify({ shapes: [{ id: "shape-1" }] }),
    );
    expect(body.get("block_design[settings]")).toBe(JSON.stringify({ gridSize: 12 }));
    expect(body.get("block_design[metadata]")).toBe(JSON.stringify({ tags: ["classic"] }));

    const appendedThumbnail = body.get("block_design[thumbnail]");
    expect(appendedThumbnail).toBeInstanceOf(File);
    expect(appendedThumbnail.name).toBe("cover.png");
    expect(appendedThumbnail.type).toBe("image/png");
  });

  it("createBlockDesign converts data URL thumbnails before posting the API request", async () => {
    global.fetch
      .mockResolvedValueOnce({
        blob: vi.fn().mockResolvedValue(new Blob(["thumb"], { type: "image/png" })),
      })
      .mockResolvedValueOnce(mockJsonResponse({ data: { csrfToken: "token" } }))
      .mockResolvedValueOnce(mockJsonResponse({ data: { id: 11 } }));

    await createBlockDesign({
      name: "Pinwheel",
      canvas_data: { shapes: [] },
      settings: { snap: true },
      metadata: { source: "generated" },
      thumbnail: "data:image/png;base64,dGVzdA==",
    });

    expect(global.fetch).toHaveBeenCalledTimes(3);
    expect(global.fetch).toHaveBeenNthCalledWith(1, "data:image/png;base64,dGVzdA==");

    const [, request] = global.fetch.mock.calls[2];
    const appendedThumbnail = request.body.get("block_design[thumbnail]");

    expect(request.method).toBe("POST");
    expect(appendedThumbnail).toBeInstanceOf(File);
    expect(appendedThumbnail.name).toBe("thumbnail.png");
    expect(appendedThumbnail.type).toBe("image/png");
  });

  it("createDesign flattens backend validation errors into a readable message", async () => {
    global.fetch
      .mockResolvedValueOnce(mockJsonResponse({ data: { csrfToken: "token" } }))
      .mockResolvedValueOnce(
        mockJsonResponse({
          ok: false,
          statusText: "Unprocessable Entity",
          data: {
            errors: {
              name: ["can't be blank"],
              canvas_data: ["must include shapes"],
            },
          },
        }),
      );

    await expect(createBlockDesign({ name: "" })).rejects.toThrow(
      "name: can't be blank; canvas_data: must include shapes",
    );
  });

  it("updateBlockDesign sends a PUT request with FormData and preserves file thumbnails", async () => {
    const thumbnail = new File(["updated"], "updated-thumb.png", {
      type: "image/png",
    });
    global.fetch.mockResolvedValue(mockJsonResponse({ data: { id: 12, name: "Updated" } }));

    const result = await updateBlockDesign(12, {
      name: "Updated",
      canvas_data: { shapes: [{ id: "shape-2" }] },
      settings: { gridSize: 16 },
      metadata: { revised: true },
      thumbnail,
    });

    expect(result).toEqual({ id: 12, name: "Updated" });

    const [, request] = global.fetch.mock.calls[1];
    expect(request.method).toBe("PUT");
    expect(request.body.get("block_design[canvas_data]")).toBe(
      JSON.stringify({ shapes: [{ id: "shape-2" }] }),
    );
    expect(request.body.get("block_design[settings]")).toBe(JSON.stringify({ gridSize: 16 }));
    expect(request.body.get("block_design[metadata]")).toBe(JSON.stringify({ revised: true }));
    expect(request.body.get("block_design[thumbnail]").name).toBe("updated-thumb.png");
  });

  it("updateDesign flattens backend validation errors into a readable message", async () => {
    global.fetch.mockResolvedValue(
      mockJsonResponse({
        ok: false,
        statusText: "Unprocessable Entity",
        data: {
          errors: {
            settings: ["is invalid"],
            metadata: ["must be an object"],
          },
        },
      }),
    );

    await expect(updateBlockDesign(12, { name: "Updated" })).rejects.toThrow(
      "settings: is invalid; metadata: must be an object",
    );
  });

  it("deleteBlockDesign sends DELETE and resolves when the backend succeeds", async () => {
    global.fetch
      .mockResolvedValueOnce(mockJsonResponse({ data: { csrfToken: "token" } }))
      .mockResolvedValueOnce(mockJsonResponse());

    await expect(deleteBlockDesign(3)).resolves.toBeUndefined();
    expect(global.fetch).toHaveBeenNthCalledWith(2, "http://localhost:3000/api/v1/block_designs/3", {
      credentials: "include",
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": "token",
      },
    });
  });

  it("deleteDesign throws a meaningful error when the backend rejects the request", async () => {
    global.fetch
      .mockResolvedValueOnce(mockJsonResponse({ data: { csrfToken: "token" } }))
      .mockResolvedValueOnce(
        mockJsonResponse({
          ok: false,
          statusText: "Forbidden",
          data: { error: "Cannot delete shared design" },
        }),
      );

    await expect(deleteBlockDesign(3)).rejects.toThrow("Cannot delete shared design");
  });
});
