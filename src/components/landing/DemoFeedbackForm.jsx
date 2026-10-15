import { useMemo, useState } from "react";

const featureOptions = [
  "Block design editor",
  "Quilt layout editor",
  "Fabric library / swatches",
  "Reference materials",
  "Fabric calculator",
  "Freehand drawing",
];

const defaultForm = {
  name: "",
  email: "",
  quiltingExperience: "",
  favoriteFeature: "",
  painPoint: "",
  priceInterest: "",
  mostValuableFeatures: [],
};

function DemoFeedbackForm() {
  const [formData, setFormData] = useState(defaultForm);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const mailtoBody = useMemo(() => {
    const sections = [
      "Hello QuiltBox team,",
      "",
      "I would like to share feedback from my demo experience.",
      "",
      `Name: ${formData.name || "Not provided"}`,
      `Email: ${formData.email || "Not provided"}`,
      `Quilting experience: ${formData.quiltingExperience || "Not provided"}`,
      `What stood out most: ${formData.favoriteFeature || "Not provided"}`,
      `What felt confusing or frustrating: ${formData.painPoint || "Not provided"}`,
      `Most valuable features: ${formData.mostValuableFeatures.length ? formData.mostValuableFeatures.join(", ") : "Not provided"}`,
      `Interest in paying for a plan: ${formData.priceInterest || "Not provided"}`,
      "",
      "Thanks for the opportunity to test QuiltBox.",
    ];

    return encodeURIComponent(sections.join("\n"));
  }, [formData]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    if (name === "mostValuableFeatures") {
      setFormData((current) => {
        const nextSelection = checked
          ? [...current.mostValuableFeatures, value]
          : current.mostValuableFeatures.filter((item) => item !== value);

        return { ...current, mostValuableFeatures: nextSelection };
      });
      return;
    }

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const mailtoLink = `mailto:info@quiltbox.space?subject=${encodeURIComponent(
      "QuiltBox Demo Feedback",
    )}&body=${mailtoBody}`;

    window.open(mailtoLink, "_self");
    setIsSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#f7f3eb] px-4 py-10 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_28px_60px_rgba(15,23,42,0.12)] sm:p-8 lg:p-10">
        <div className="mb-8">
          <span className="inline-flex rounded-full bg-[#e8f4fa] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#155d8a]">
            Demo feedback
          </span>
          <h1 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">Your opinion matters!</h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            We’re testing a demo version of the app and want feedback from real quilt makers. This should take less than 2 minutes.
          </p>
        </div>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Name (optional)
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-800 outline-none transition focus:border-theme-blue focus:bg-white"
                  placeholder="Your name"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Email (optional)
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-800 outline-none transition focus:border-theme-blue focus:bg-white"
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              What best describes your quilting experience?
              <select
                name="quiltingExperience"
                value={formData.quiltingExperience}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-800 outline-none transition focus:border-theme-blue focus:bg-white"
              >
                <option value="">Select one</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Professional quilter">Professional quilter</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              What stood out most during the demo?
              <textarea
                name="favoriteFeature"
                value={formData.favoriteFeature}
                onChange={handleChange}
                rows={3}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-800 outline-none transition focus:border-theme-blue focus:bg-white"
                placeholder="Example: the fabric layout tools felt intuitive and the design workflow was easy to follow."
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              What felt confusing, slow, or frustrating?
              <textarea
                name="painPoint"
                value={formData.painPoint}
                onChange={handleChange}
                rows={3}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-800 outline-none transition focus:border-theme-blue focus:bg-white"
                placeholder="Example: I wasn’t sure how to save a layout or how the editor worked at first."
              />
            </label>

            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-700">Which features matter most to you?</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {featureOptions.map((option) => {
                  const checked = formData.mostValuableFeatures.includes(option);

                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                        checked ? "border-theme-blue bg-[#eaf5fb]" : "border-slate-300 bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="mostValuableFeatures"
                        value={option}
                        checked={checked}
                        onChange={handleChange}
                        className="h-4 w-4 accent-theme-blue"
                      />
                      <span className="text-sm text-slate-700">{option}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              How likely are you to pay for a version of this tool?
              <select
                name="priceInterest"
                value={formData.priceInterest}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-base text-slate-800 outline-none transition focus:border-theme-blue focus:bg-white"
              >
                <option value="">Select one</option>
                <option value="Very likely">Very likely</option>
                <option value="Somewhat likely">Somewhat likely</option>
                <option value="Unsure">Unsure</option>
                <option value="Unlikely">Unlikely</option>
              </select>
            </label>

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <a
                href="mailto:info@quiltbox.space?subject=QuiltBox%20Demo%20Feedback"
                className="text-sm font-medium text-theme-blue underline decoration-theme-blue underline-offset-4"
              >
                Send us an email
              </a>
              <button
                type="submit"
                className="rounded-xl bg-theme-blue px-5 py-3 text-base font-semibold text-white transition hover:bg-[#0f5e8d]"
              >
                Send feedback
              </button>
            </div>
          </form>
        ) : (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
            <h2 className="text-xl font-bold">Thanks for the feedback</h2>
            <p className="mt-2 text-sm leading-6">
              Your feedback has been sent. We appreciate you helping us shape this design space.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default DemoFeedbackForm;
