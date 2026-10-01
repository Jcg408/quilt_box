import { useState } from "react";
import { normalizeFabricSwatchFile } from "../../utils/imageUploadUtils.js";

function FabricSwatchUploadDialog({ isOpen, onClose, onSubmit, uploading, error }) {
  const [file, setFile] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("");
  const [yardage, setYardage] = useState("");
  const [localError, setLocalError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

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
    setIsProcessing(true);

    try {
      const normalizedFile = await normalizeFabricSwatchFile(file);

      const metadata = { kind: "swatch" };
      const normalizedTag = tag
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean);
      const normalizedYardage = yardage.trim();

      if (normalizedTag.length > 0) {
        metadata.tags = normalizedTag;
      }
      if (normalizedYardage) {
        metadata.quantity = normalizedYardage;
      }

      const formData = new FormData();
      formData.append("item[name]", name.trim());
      formData.append("item[description]", description.trim());
      if (Object.keys(metadata).length > 0) {
        formData.append("item[metadata]", JSON.stringify(metadata));
      }
      formData.append("item[file]", normalizedFile);

      await onSubmit(formData);
    } catch (submitError) {
      setLocalError(submitError.message || "This image could not be processed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-6">
      <div className="w-full max-w-2xl rounded-[28px] bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Upload Fabric Swatch</h2>
          </div>
          <button
            type="button"
            className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            onClick={onClose}
          >
            X
          </button>
        </div>

        <div className="mb-4 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-slate-700">
          <p className="mb-2 font-semibold text-slate-900">Recommended image import</p>
          <ul className="list-disc pl-5">
            <li>Use a large, seamless fabric tile image for best pattern results.</li>
            <li>
              Recommended size: square 1024 x 1024 px; larger images are automatically resized.
            </li>
            <li>PNG with a transparent or white background is preferred.</li>
            <li>Use a clean fabric repeat with no black background baked into the image.</li>
            <li>
              Small or distorted images can appear offset, stretched, or show dark areas behind the
              fabric.
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-5">
          <label className="inline-block gap-2 text-sm font-semibold text-slate-700">
            Image file <span className="text-red-600"> *</span>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3">
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                className="hidden"
                required
                id="fabric-swatch-upload"
              />
              <label
                htmlFor="fabric-swatch-upload"
                className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Choose file
              </label>
              <span className="text-sm text-slate-500">{file ? file.name : "No file chosen"}</span>
            </div>
          </label>

          <label className="inline-block  gap-2 text-sm font-semibold text-slate-700">
            Name <span className="text-red-600"> *</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mx-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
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

          <div className="grid gap-5 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Tag
              <input
                type="text"
                value={tag}
                onChange={(event) => setTag(event.target.value)}
                placeholder="e.g. floral, cotton"
                className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
              />
            </label>

            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Yardage
              <input
                type="text"
                value={yardage}
                onChange={(event) => setYardage(event.target.value)}
                placeholder="e.g. 1 yard"
                className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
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
              disabled={uploading || isProcessing}
            >
              {uploading || isProcessing ? "Processing..." : "Save Swatch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FabricSwatchUploadDialog;
