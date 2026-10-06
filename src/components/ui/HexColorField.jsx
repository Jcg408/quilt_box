import { useEffect, useState } from "react";
import { HexAlphaColorPicker } from "react-colorful";

const isValidHexColor = (value) =>
  /^#(?:[0-9A-F]{3}|[0-9A-F]{6}|[0-9A-F]{8})$/i.test(String(value ?? "").trim());

export default function HexColorField({
  value,
  onChange,
  placeholder = "Enter hex code",
  swatchTitle = "Click to open color picker",
  showPicker,
  setShowPicker,
  pickerRef,
  inputClassName = "color-text",
  swatchClassName = "color-swatch",
  popoverClassName = "color-picker-popover color-picker-popover--side z-50",
}) {
  const [draftValue, setDraftValue] = useState(value ?? "");
  const [lastValidValue, setLastValidValue] = useState(
    isValidHexColor(value) ? value : "#a6b9ca",
  );

  useEffect(() => {
    const normalizedValue = value ?? "";
    setDraftValue(normalizedValue);

    if (isValidHexColor(normalizedValue)) {
      setLastValidValue(normalizedValue);
    }
  }, [value]);

  const resolvedColor = isValidHexColor(value) ? value : lastValidValue;

  const handleColorChange = (nextColor) => {
    setDraftValue(nextColor);
    setLastValidValue(nextColor);
    onChange?.(nextColor);
  };

  const handleTextChange = (event) => {
    const nextValue = event.target.value;
    setDraftValue(nextValue);

    if (isValidHexColor(nextValue)) {
      handleColorChange(nextValue);
    }
  };

  const handleBlur = () => {
    if (!isValidHexColor(draftValue)) {
      setDraftValue(lastValidValue);
    }
  };

  return (
    <div ref={pickerRef} className="relative flex flex-wrap items-center gap-3">
      <button
        type="button"
        className={swatchClassName}
        style={{ backgroundColor: resolvedColor }}
        onClick={() => setShowPicker?.((current) => !current)}
        title={swatchTitle}
      />
      {showPicker && (
        <div className={popoverClassName}>
          <HexAlphaColorPicker
            color={resolvedColor}
            onChange={(color) => {
              handleColorChange(color);
              setShowPicker?.(false);
            }}
          />
        </div>
      )}
      <input
        type="text"
        value={draftValue}
        onChange={handleTextChange}
        onBlur={handleBlur}
        className={inputClassName}
        placeholder={placeholder}
      />
    </div>
  );
}
