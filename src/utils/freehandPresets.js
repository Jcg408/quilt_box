export const COLOR_PRESETS = [
  { id: "ink", value: "#111827", className: "swatch-ink" },
  { id: "blue", value: "#1d4ed8", className: "swatch-blue" },
  { id: "teal", value: "#0f766e", className: "swatch-teal" },
  { id: "rust", value: "#b45309", className: "swatch-rust" },
  { id: "red", value: "#b91c1c", className: "swatch-red" },
  { id: "purple", value: "#7c3aed", className: "swatch-purple" },
];

export const WIDTH_PRESETS = [
  { id: "thin", value: 2, label: "2px" },
  { id: "medium", value: 4, label: "4px" },
  { id: "thick", value: 8, label: "8px" },
];

export const STYLE_PRESETS = [
  { id: "solid", label: "Solid", dash: [] },
  { id: "dashed", label: "Dashed", dash: [14, 10] },
  { id: "dotted", label: "Dotted", dash: [2, 8] },
];

export const SAMPLE_MARKS = [
  { id: "stitch-line", label: "Stitch", points: [0, 0, 120, 0] },
  { id: "curve", label: "Curve", points: [0, 30, 40, 0, 80, 30, 120, 0] },
  { id: "petal", label: "Petal", points: [0, 0, 20, -25, 40, 0, 20, 25, 0, 0] },
];

export const SAMPLE_POSITIONS = [
  { x: 110, y: 100 },
  { x: 330, y: 160 },
  { x: 560, y: 110 },
];

export const getSwatchClassName = (color, isSelected) => {
  const preset = COLOR_PRESETS.find((option) => option.value === color);

  return [
    "swatch-button",
    preset?.className ?? "swatch-ink",
    isSelected ? "swatch-button--selected" : "swatch-button--unselected",
  ].join(" ");
};

export const getToolToggleClassName = (isActive) => {
  return `tool-toggle ${isActive ? "tool-toggle--active" : "tool-toggle--inactive"}`;
};

export const getSamplePoints = (points, sampleIndex) => {
  const placement = SAMPLE_POSITIONS[sampleIndex % SAMPLE_POSITIONS.length];

  return points.map((value, index) =>
    index % 2 === 0 ? value + placement.x : value + placement.y,
  );
};

export const createStroke = ({ tool, strokeColor, strokeWidth, strokeStyle, point }) => ({
  tool,
  points: [point.x, point.y],
  strokeColor: tool === "eraser" ? "#000000" : strokeColor,
  strokeWidth: tool === "eraser" ? strokeWidth * 2 : strokeWidth,
  dash: tool === "eraser" ? [] : strokeStyle.dash,
});

export const appendPointToStroke = (stroke, point) => ({
  ...stroke,
  points: [...stroke.points, point.x, point.y],
});
