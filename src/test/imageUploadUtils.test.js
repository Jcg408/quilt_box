import { describe, it, expect, vi } from "vitest";
import {
  MAX_IMAGE_IMPORT_DIMENSION,
  normalizeFabricSwatchFile,
} from "../utils/imageUploadUtils.js";

describe("normalizeFabricSwatchFile", () => {
  it("normalizes a large rectangular image to a square 1024 output", async () => {
    const canvas = {
      width: 0,
      height: 0,
    };
    const context = {
      drawImage: vi.fn(),
    };

    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tagName, options) => {
      if (tagName === "canvas") {
        return Object.assign(canvas, {
          getContext: vi.fn(() => context),
          toBlob: vi.fn((callback, type, quality) => {
            callback(new Blob(["normalized"], { type: type || "image/jpeg" }));
          }),
        });
      }

      return originalCreateElement(tagName, options);
    });

    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:normalized");

    class MockImage {
      constructor() {
        this.width = 1600;
        this.height = 1200;
        this.onload = null;
        this.onerror = null;
      }

      set src(value) {
        this._src = value;
        queueMicrotask(() => {
          if (this.onload) {
            this.onload();
          }
        });
      }

      get src() {
        return this._src;
      }
    }

    const originalImage = global.Image;
    global.Image = MockImage;

    try {
      const file = new File(["img"], "fabric.png", { type: "image/png" });
      const normalized = await normalizeFabricSwatchFile(file, {
        maxDimension: MAX_IMAGE_IMPORT_DIMENSION,
      });

      expect(normalized).toBeInstanceOf(File);
      expect(normalized.type).toBe("image/png");
      expect(canvas.width).toBe(MAX_IMAGE_IMPORT_DIMENSION);
      expect(canvas.height).toBe(MAX_IMAGE_IMPORT_DIMENSION);
      expect(context.drawImage).toHaveBeenCalled();
    } finally {
      global.Image = originalImage;
      URL.createObjectURL = originalCreateObjectURL;
      document.createElement.mockRestore();
    }
  });

  it("accepts large but valid images and normalizes them for processing", async () => {
    const canvas = {
      width: 0,
      height: 0,
    };
    const context = {
      drawImage: vi.fn(),
    };

    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tagName, options) => {
      if (tagName === "canvas") {
        return Object.assign(canvas, {
          getContext: vi.fn(() => context),
          toBlob: vi.fn((callback, type, quality) => {
            callback(new Blob(["normalized"], { type: type || "image/jpeg" }));
          }),
        });
      }

      return originalCreateElement(tagName, options);
    });

    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:normalized");

    class MockImage {
      constructor() {
        this.width = 2200;
        this.height = 1800;
        this.onload = null;
        this.onerror = null;
      }

      set src(value) {
        this._src = value;
        queueMicrotask(() => {
          if (this.onload) {
            this.onload();
          }
        });
      }

      get src() {
        return this._src;
      }
    }

    const originalImage = global.Image;
    global.Image = MockImage;

    try {
      const file = new File([new Uint8Array(12 * 1024 * 1024)], "large-fabric.png", {
        type: "image/png",
      });

      const normalized = await normalizeFabricSwatchFile(file, {
        maxDimension: MAX_IMAGE_IMPORT_DIMENSION,
      });

      expect(normalized).toBeInstanceOf(File);
      expect(normalized.type).toBe("image/png");
      expect(canvas.width).toBe(MAX_IMAGE_IMPORT_DIMENSION);
      expect(canvas.height).toBe(MAX_IMAGE_IMPORT_DIMENSION);
      expect(context.drawImage).toHaveBeenCalled();
    } finally {
      global.Image = originalImage;
      URL.createObjectURL = originalCreateObjectURL;
      document.createElement.mockRestore();
    }
  });

  it("rejects only absurdly large files that the browser cannot safely process", async () => {
    const absurdFile = new File([new Uint8Array(40 * 1024 * 1024)], "too-big.png", {
      type: "image/png",
    });

    await expect(normalizeFabricSwatchFile(absurdFile)).rejects.toThrow(
      "too large to process in the browser",
    );
  });
});
