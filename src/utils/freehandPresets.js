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

export const getPenCursor = (size = 12) => {
  const radius = Math.max(1, Math.ceil(size / 2));
  const diameter = Math.max(6, radius * 2 + 2);
  const center = diameter / 2;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${diameter}" height="${diameter}" viewBox="0 0 ${diameter} ${diameter}">
      <circle cx="${center}" cy="${center}" r="${radius}" fill="black" />
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const getPenCursorHotspot = (size = 12) => {
  const radius = Math.max(1, Math.ceil(size / 2));
  const diameter = Math.max(6, radius * 2 + 2);

  return {
    x: diameter / 2,
    y: diameter / 2,
  };
};

export const getEraserCursorSvg = (size = 18) => {
  const minimumSize = Math.max(24, size + 8);
  const radius = Math.max(4, size / 2);
  const center = minimumSize / 2;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${minimumSize}" height="${minimumSize}" viewBox="0 0 ${minimumSize} ${minimumSize}">
      <circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="#ef4444" stroke-width="1.5" />
      <circle cx="${center}" cy="${center}" r="${Math.max(2, radius - 1)}" fill="none" stroke="white" stroke-width="1" />
    </svg>
  `;
};

export const getCanvasCursor = (tool, size) => {
  if (tool === "eraser") {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(getEraserCursorSvg(size))}`;
  }

  return getPenCursor(size);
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
  strokeWidth,
  dash: tool === "eraser" ? [] : strokeStyle.dash,
});

export const appendPointToStroke = (stroke, point) => ({
  ...stroke,
  points: [...stroke.points, point.x, point.y],
});
