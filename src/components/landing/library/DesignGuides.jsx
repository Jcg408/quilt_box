import DesignGuideCardList from "./DesignGuideCardList.jsx";
import DesignGuidesToolbar from "./DesignGuidesToolbar.jsx";

const tutorialTopics = [
  {
    title: "Customize Shapes",
    description: "Change a basic shape into a custom pattern piece you can resize and refine.",
    path: "/library/design-guides/customize-shapes",
  },
  {
    title: "Dragging Fabric Image",
    description: "Move fabric images into place with precision while building your block.",
    path: "/library/design-guides/dragging-fabric-image",
  },
  {
    title: "Keyboard Shortcuts",
    description:
      "Quick reference for the essential editor shortcuts used while designing a quilt block.",
    path: "/library/keyboard-shortcuts",
  },
  {
    title: "Quilt Sizes & Dimensions",
    description:
      "List of standard quilt sizes and dimensions for designing a quilt.",
    path: "/library/quilt-dimension"

  },
];

function DesignGuides() {
  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <DesignGuidesToolbar />

        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-1 text-2xl font-semibold text-theme-blue">Design Guides</h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            Browse the available guides and tips in this section. Each topic has its own guide page.
          </p>

          <DesignGuideCardList tutorialTopics={tutorialTopics} />
        </section>
      </main>
    </div>
  );
}

export default DesignGuides;
