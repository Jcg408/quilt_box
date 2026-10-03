import { useEffect, useState } from "react";
import { MIN_ZOOM_INCHES, MAX_ZOOM_INCHES, zoomValueByDirection } from "../utils/zoomHelpers.js";

const normalizeAppearanceValue = (value, fallback) => {
  if (value == null) {
    return fallback;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return fallback;
    }

    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        return {
          ...fallback,
          ...parsed,
        };
      }
    } catch {
      // fall through to color-string coercion below
    }

    return { color: trimmed };
  }

  if (typeof value === "object") {
    return {
      ...fallback,
      ...value,
    };
  }

  return fallback;
};

const normalizeFillType = (value, fallback = "color") => {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalizedValue = value.trim().toLowerCase();
  return normalizedValue === "fabric" || normalizedValue === "color" ? normalizedValue : fallback;
};

export function useQuiltBoardAppearance(initialAppearance = {}) {
  const getAppearanceValue = (camelKey, fallback) => {
    const value = initialAppearance[camelKey];
    return normalizeAppearanceValue(value, fallback);
  };

  const [cellSizeInches, setCellSizeInches] = useState(initialAppearance.cellSizeInches ?? 4.0);
  const [bindingFillType, setBindingFillType] = useState(
    normalizeFillType(initialAppearance.bindingFillType, "color"),
  );
  const [bindingFillValue, setBindingFillValue] = useState(
    getAppearanceValue("bindingFillValue", { color: "#000000" }),
  );
  const [backgroundFillType, setBackgroundFillType] = useState(
    normalizeFillType(initialAppearance.backgroundFillType, "color"),
  );
  const [backgroundFillValue, setBackgroundFillValue] = useState(
    getAppearanceValue("backgroundFillValue", { color: "#ffffff" }),
  );

  useEffect(() => {
    if (!initialAppearance || Object.keys(initialAppearance).length === 0) {
      return;
    }

    setCellSizeInches(initialAppearance.cellSizeInches ?? 4.0);
    setBindingFillType(normalizeFillType(initialAppearance.bindingFillType, "color"));
    setBindingFillValue(getAppearanceValue("bindingFillValue", { color: "#000000" }));
    setBackgroundFillType(normalizeFillType(initialAppearance.backgroundFillType, "color"));
    setBackgroundFillValue(getAppearanceValue("backgroundFillValue", { color: "#ffffff" }));
  }, [initialAppearance]);
  const [cellFillType, setCellFillType] = useState("color");
  const [cellFillValue, setCellFillValue] = useState({
    color: "#a6b9ca",
  });
  const [gridMode, setGridMode] = useState("full");
  const [showCenterGuides, setShowCenterGuides] = useState(false);

  const onUpdateBoardAppearance = (field, value) => {
    if (field === "bindingFillType") {
      const nextType = normalizeFillType(value, "color");
      setBindingFillType(nextType);
      if (nextType === "color") {
        setBindingFillValue((current) => ({
          color: current.color || "#000000",
        }));
      }
    }

    if (field === "bindingFillValue") {
      setBindingFillValue(value);
    }

    if (field === "backgroundFillType") {
      const nextType = normalizeFillType(value, "color");
      setBackgroundFillType(nextType);
      setBackgroundFillValue((current) => ({
        color: current.color || "#ffffff",
      }));
    }

    if (field === "backgroundFillValue") {
      setBackgroundFillValue(value);
    }

    if (field === "cellFillType") {
      const nextType = normalizeFillType(value, "color");
      setCellFillType(nextType);
      if (nextType === "color") {
        setCellFillValue((current) => ({
          color: current.color || "#a6b9ca",
        }));
      }
    }

    if (field === "cellFillValue") {
      setCellFillValue(value);
    }
  };

  const onZoomIn = () => {
    setCellSizeInches((current) =>
      zoomValueByDirection(current, 1, MIN_ZOOM_INCHES, MAX_ZOOM_INCHES),
    );
  };

  const onZoomOut = () => {
    setCellSizeInches((current) =>
      zoomValueByDirection(current, -1, MIN_ZOOM_INCHES, MAX_ZOOM_INCHES),
    );
  };

  const onToggleGridMode = () => {
    setGridMode((current) => {
      if (current === "full") return "dots";
      if (current === "dots") return "off";
      return "full";
    });
  };

  const onToggleShowCenterGuides = () => {
    setShowCenterGuides((current) => !current);
  };

  return {
    cellSizeInches,
    bindingFillType,
    bindingFillValue,
    backgroundFillType,
    backgroundFillValue,
    cellFillType,
    cellFillValue,
    gridMode,
    showCenterGuides,
    onUpdateBoardAppearance,
    onZoomIn,
    onZoomOut,
    onToggleGridMode,
    onToggleShowCenterGuides,
  };
}
