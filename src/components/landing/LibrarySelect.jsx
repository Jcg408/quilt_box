import React from "react";
import Select from "react-select";

export default function LibrarySelect({ navigate, setIsMenuOpen }) {
  const options = [
    { value: "/block-designs", label: "Block Design Gallery" },
    { value: "/quilt-designs", label: "Quilt Design Gallery" },
    { value: "/library/fabric-calculator", label: "Fabric Calculator" },
    { value: "/library/fabric-swatches", label: "Fabric Samples" },
    { value: "/library/reference-materials", label: "Reference Materials" },
    { value: "/library/design-guides", label: "Design Guides" },
  ];

  return (
    <div className="min-w-38">
      <Select
        options={options}
        placeholder="Library"
        isSearchable={false}
        onChange={(selectedOption) => {
          if (selectedOption) {
            navigate(selectedOption.value);
            setIsMenuOpen(false);
          }
        }}
        classNames={{
          control: () =>
            "bg-white border rounded-md px-1 py-1 text-sm font-medium shadow-sm min-h-0",
          placeholder: () => "text-theme-blue font-medium text-sm",
          singleValue: () => "text-theme-blue font-medium text-sm",
          menu: () =>
            "bg-white border border-gray-200 rounded-md shadow-xl mt-1 w-56 left-auto right-0",
          option: ({ isFocused, isSelected }) =>
            `px-3 py-2 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
              isSelected ? "bg-theme-blue text-white" : ""
            } ${isFocused && !isSelected ? "bg-gray-100 text-gray-900" : "text-gray-700"}`,
        }}
        styles={{
          control: (base) => ({
            ...base,
            minHeight: "auto",
            border: "none",
            boxShadow: "1px",
            outline: "none",
            backgroundColor: "fff",
          }),
          placeholder: (base) => ({
            ...base,
            color: "var(--color-theme-blue)",
          }),
          singleValue: (base) => ({
            ...base,
            color: "var(--color-theme-blue)",
          }),
          valueContainer: (base) => ({
            ...base,
            padding: "0px",
          }),
          indicatorsContainer: (base) => ({
            ...base,
            padding: "0px 8px 0px 2px",
          }),
          indicatorSeparator: () => ({ display: "none" }),
          dropdownIndicator: (base) => ({
            ...base,
            padding: "0px 4px 0px 6px",
            color: "var(--color-theme-blue)",
          }),
        }}
      />
    </div>
  );
}
