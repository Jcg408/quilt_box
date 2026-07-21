function PanelNavigation({ activeTab, onTabChange, disabled = false }) {
  return (
    <div className="panel-navigation">
      <button
        className={`nav-button ${activeTab === "properties" ? "active" : ""}`}
        onClick={() => !disabled && onTabChange("properties")}
        disabled={disabled}
        aria-disabled={disabled}
      >
        Shape Properties
      </button>
      <button
        className={`nav-button ${activeTab === "actions" ? "active" : ""}`}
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
