function PanelNavigation({ activeTab, onTabChange, disabled = false }) {
  const getButtonClasses = (isActive) => {
    if (disabled) {
      return "flex-1 min-w-[120px] rounded border sm:px-2 sm:py-1 text-center text-sm font-semibold transition bg-slate-100 text-slate-500 border-slate-200 opacity-70 cursor-not-allowed";
    }

    return `flex-1 min-w-[120px] rounded border sm:px-2 py-1 text-center text-sm font-semibold transition ${
      isActive
        ? "bg-theme-blue text-white border-theme-blue"
        : "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200"
    }`;
  };

  return (
    <div className="flex gap-3 mb-4 relative z-10">
      <button
        className={getButtonClasses(activeTab === "properties")}
        onClick={() => !disabled && onTabChange("properties")}
        disabled={disabled}
        aria-disabled={disabled}
      >
        Shape Properties
      </button>
      <button
        className={getButtonClasses(activeTab === "actions")}
        onClick={() => !disabled && onTabChange("actions")}
        disabled={disabled}
        aria-disabled={disabled}
      >
        Shape Actions
      </button>
    </div>
  );
}

export default PanelNavigation;
