const sampleBlocks = [
  { id: "square", label: "Square Block" },
  { id: "triangle", label: "Triangle Block" },
  { id: "hexagon", label: "Hexagon Block" },
];

export default function QuiltBlockGallery() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="text-base font-semibold text-theme-blue">Block Gallery</h3>
      <p className="mt-1 text-sm text-slate-600">
        Drag blocks onto the board to build your quilt layout.
      </p>
      <div className="mt-4 grid gap-3">
        {sampleBlocks.map((block) => (
          <div
            key={block.id}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
          >
            {block.label}
          </div>
        ))}
      </div>
    </div>
  );
}
