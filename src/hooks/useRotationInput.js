import { useEffect, useState } from "react";

const normalizeRotation = (value) => {
  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) return 0;
  return ((numericValue % 360) + 360) % 360;
};

const parseRotationValue = (rawValue) => {
  if (rawValue === "") return null;

  const parsed = Number(rawValue);
  if (Number.isNaN(parsed)) return null;

  return normalizeRotation(parsed);
};

export function useRotationInput({
  selectedBlockPlacement,
  onRotateBlock,
  snapToGrid = false,
  snapStep = 5,
}) {
  const [rotationInput, setRotationInput] = useState(
    selectedBlockPlacement?.rotation == null
      ? ""
      : String(selectedBlockPlacement.rotation),
  );

  useEffect(() => {
    if (!selectedBlockPlacement) {
      setRotationInput("");
      return;
    }

    setRotationInput(String(selectedBlockPlacement.rotation ?? 0));
  }, [selectedBlockPlacement]);

  const applyRotation = (rawValue) => {
    const parsedRotation = parseRotationValue(rawValue);
    if (parsedRotation == null) return;

    const snappedRotation = snapToGrid
      ? Math.round(parsedRotation / snapStep) * snapStep
      : parsedRotation;

    const normalizedRotation = normalizeRotation(snappedRotation);

    if (selectedBlockPlacement) {
      onRotateBlock?.(selectedBlockPlacement.instanceId, normalizedRotation);
    }

    setRotationInput(String(normalizedRotation));
  };

  const handleChange = (event) => {
    const rawValue = event.target.value;

    if (rawValue === "") {
      setRotationInput("");
      return;
    }

    applyRotation(rawValue);
  };

  const handleBlur = () => {
    if (!selectedBlockPlacement) return;

    if (rotationInput === "") {
      setRotationInput("0");
      onRotateBlock?.(selectedBlockPlacement.instanceId, 0);
      return;
    }

    const parsedRotation = parseRotationValue(rotationInput);
    if (parsedRotation == null) {
      setRotationInput(String(selectedBlockPlacement.rotation ?? 0));
      return;
    }

    const normalizedRotation = normalizeRotation(parsedRotation);
    setRotationInput(String(normalizedRotation));
    onRotateBlock?.(selectedBlockPlacement.instanceId, normalizedRotation);
  };

  return {
    value: rotationInput,
    onChange: handleChange,
    onBlur: handleBlur,
  };
}