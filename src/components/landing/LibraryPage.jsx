import { useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createImportImage } from "../../api/importImagesApi.js";

const sections = [
  {
    value: "quilt-patterns",
    label: "Quilt Patterns & Designs",
    description:
      "PDFs and images uploaded for reference, with notes for each pattern.",
  },
  {
    value: "fabric-swatches",
    label: "Fabric Samples",
    description:
      "Image files of fabric samples for color and texture reference.",
  },
  {
    value: "reference-materials",
    label: "Reference Materials",
    description: "General quilting supplies and informational reference lists.",
  },
  {
    value: "how-to",
    label: "How To ...",
    description:
      "Instructional articles, videos, and quilting technique guides.",
  },
];

function LibraryPage() {
  const { section } = useParams();
  const navigate = useNavigate();
  const uploadInputRef = useRef(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const selectedSection =
    sections.find((item) => item.value === section) || sections[0];

  const handleUploadClick = () => {
    uploadInputRef.current?.click();
  };

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("import_image[name]", file.name);
      formData.append("import_image[image]", file);

      await createImportImage(formData);
      navigate("/library/fabric-swatches");
    } catch (error) {
      setUploadError(error.message || "Failed to upload fabric image.");
    } finally {
      setUploading(false);
      event.target.value = null;
    }
  };

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-6xl px-6">
        <div className="mb-8 flex flex-wrap gap-4">
          <button
            type="button"
            className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
            onClick={() => navigate("/")}
          >
            Home Page
          </button>

          {selectedSection.value === "fabric-swatches" && (
            <>
              <button
                type="button"
                className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b] disabled:opacity-60"
                onClick={handleUploadClick}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Upload Fabric Image"}
              </button>
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/png,image/svg+xml,image/jpeg"
                className="hidden"
                onChange={handleFileSelected}
              />
            </>
          )}
        </div>

        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-4 text-2xl font-semibold text-theme-blue">
            {selectedSection.label}
          </h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            {selectedSection.description}
          </p>

          {uploadError && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {uploadError}
            </div>
          )}

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="mb-3 text-xl font-semibold text-slate-900">
              Coming soon
            </h3>
            <p className="text-sm leading-6 text-slate-600">
              This section will display content relevant to{" "}
              {selectedSection.label.toLowerCase()}.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LibraryPage;
