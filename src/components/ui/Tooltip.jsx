function Tooltip({ label, position = "top", children }) {
  const positionClasses =
    position === "top"
      ? "bottom-full left-1/2 mb-1 -translate-x-1/2"
      : "top-full left-1/2 mt-1 -translate-x-1/2";

  return (
    <div className="group relative inline-flex">
      {children}
      <div
        className={`pointer-events-none absolute z-10 hidden rounded-xl bg-slate-700 px-2 py-1 text-[8px] sm:text-xs font-semibold text-white shadow-md transition duration-150 ${positionClasses} group-hover:block group-focus-within:block`}
      >
        {label}
      </div>
    </div>
  );
}

export default Tooltip;
