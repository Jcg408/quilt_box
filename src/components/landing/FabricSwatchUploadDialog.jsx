import { useState } from "react";

function FabricSwatchUploadDialog({
  isOpen,
  onClose,
  onSubmit,
  uploading,
  error,
  mode = "create",
  swatch,
}) {
  const isEditMode = mode === "edit";
  const existingImageUrl = swatch?.image_url;

  const [file, setFile] = useState(null);
  const [name, setName] = useState(swatch?.name || "");
  const [description, setDescription] = useState(swatch?.description || "");
  const [tags, setTags] = useState(
    Array.isArray(swatch?.metadata?.tags)
      ? swatch.metadata.tags.join(", ")
      : swatch?.metadata?.tags || "",
  );
  const [quantity, setQuantity] = useState(swatch?.metadata?.quantity || "");
  const [localError, setLocalError] = useState(null);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isEditMode && !file) {
      setLocalError("Please select a PNG or JPEG file.");
      return;
    }

    if (!name.trim()) {
      setLocalError("Name is required.");
      return;
    }

    setLocalError(null);

    const metadata = {};
    if (tags.trim()) {
      metadata.tags = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
    }
    if (quantity.trim()) {
      metadata.quantity = quantity.trim();
    }

    const formData = new FormData();
    formData.append("import_image[name]", name.trim());
    formData.append("import_image[description]", description.trim());
    if (file) {
      formData.append("import_image[image]", file);
    }
    formData.append("import_image[metadata]", JSON.stringify(metadata));

    await onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-6">
      <div className="w-full max-w-2xl rounded-[28px] bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              {isEditMode ? "Edit Fabric Swatch" : "Upload Fabric Swatch"}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {isEditMode
                ? "Update the swatch details or replace the image. Leave the file field empty to keep the current image."
                : "Add a name, description, and optional tags before importing your fabric sample."}
            </p>
          </div>
          <button
            type="button"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-5">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            {isEditMode ? "Replace image file" : "Image file"}
            {isEditMode ? (
              <span className="text-xs text-slate-500">
                Optional — leave blank to keep existing image.
              </span>
            ) : (
              <span className="text-red-600">*</span>
            )}
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              required={!isEditMode}
            />
          </label>

          {isEditMode && existingImageUrl && (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Current image preview
              </p>
              <img
                src={existingImageUrl}
                alt={swatch.name || "Current fabric swatch image"}
                className="max-h-48 w-full rounded-3xl object-contain"
              />
            </div>
          )}

          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Name <span className="text-red-600">*</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              required
            />
          </label>

          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-30 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Tags
              <input
                type="text"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="comma-separated"
                className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Quantity
              <input
                type="text"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="e.g. 2 yards"
                className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              />
            </label>
          </div>

          {(localError || error) && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {localError || error}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-2xl bg-theme-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b] disabled:opacity-60"
              disabled={uploading}
            >
              {uploading
                ? "Uploading..."
                : isEditMode
                  ? "Update Swatch"
                  : "Save Swatch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FabricSwatchUploadDialog;
