export const MAX_IMAGE_IMPORT_DIMENSION = 1024;
export const MAX_IMAGE_IMPORT_FILE_SIZE_BYTES = 25 * 1024 * 1024;

export const normalizeFabricSwatchFile = async (file, options = {}) => {
  const {
    maxDimension = MAX_IMAGE_IMPORT_DIMENSION,
    maxFileSizeBytes = MAX_IMAGE_IMPORT_FILE_SIZE_BYTES,
    timeoutMs = 5000,
  } = options;

  if (!file) {
    throw new Error("Please select a PNG or JPEG file.");
  }

  if (!file.type || !file.type.startsWith("image/")) {
    throw new Error("Please select a PNG or JPEG file.");
  }

  if (file.size > maxFileSizeBytes) {
    throw new Error(
      "This file is too large to process in the browser. Please choose a smaller image.",
    );
  }

  const imageUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      const timeoutId = setTimeout(() => {
        reject(new Error("Image took too long to process. Please try a different file."));
      }, timeoutMs);

      img.onload = () => {
        clearTimeout(timeoutId);
        resolve(img);
      };

      img.onerror = () => {
        clearTimeout(timeoutId);
        reject(new Error("This image could not be processed. Please try a different file."));
      };

      img.src = imageUrl;
    });

    const largestDimension = Math.max(image.width, image.height);
    const normalizedSize = Math.min(largestDimension, maxDimension);

    const canvas = document.createElement("canvas");
    canvas.width = normalizedSize;
    canvas.height = normalizedSize;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("This image could not be processed. Please try a different file.");
    }

    const cropX = Math.max(0, (image.width - normalizedSize) / 2);
    const cropY = Math.max(0, (image.height - normalizedSize) / 2);
    const cropWidth = Math.min(image.width, normalizedSize);
    const cropHeight = Math.min(image.height, normalizedSize);

    context.drawImage(
      image,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      normalizedSize,
      normalizedSize,
    );

    const mimeType = file.type === "image/png" ? "image/png" : "image/jpeg";

    const processedBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("This image could not be processed. Please try a different file."));
            return;
          }

          resolve(blob);
        },
        mimeType,
        mimeType === "image/jpeg" ? 0.85 : undefined,
      );
    });

    const fileName =
      file.name.replace(/\.[^/.]+$/, "") + (mimeType === "image/png" ? ".png" : ".jpg");

    return new File([processedBlob], fileName, { type: mimeType });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
};
