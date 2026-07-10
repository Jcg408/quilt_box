import { useEffect, useState } from "react";

function FabricSwatchUploadDialog({
  isOpen,
  onClose,
  onSubmit,
  uploading,
  error,
}) {
  const [file, setFile] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [quantity, setQuantity] = useState("");
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setName("");
      setDescription("");
      setTags("");
      setQuantity("");
      setLocalError(null);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!file) {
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
    formData.append("import_image[image]", file);
    formData.append("import_image[metadata]", JSON.stringify(metadata));

    await onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-6">
      <div className="w-full max-w-2xl rounded-[28px] bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Upload Fabric Swatch
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Add a name, description, and optional tags before importing your
              fabric sample.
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
            Image file <span className="text-red-600">*</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              required
            />
          </label>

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
              {uploading ? "Uploading..." : "Save Swatch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FabricSwatchUploadDialog;
