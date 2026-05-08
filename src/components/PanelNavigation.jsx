function PanelNavigation({ activeTab, onTabChange }) {
  return (
    <div className="panel-navigation">
      <button
        className={`nav-button ${activeTab === "properties" ? "active" : ""}`}
        onClick={() => onTabChange("properties")}
      >
        Shape Properties
      </button>
      <button
        className={`nav-button ${activeTab === "actions" ? "active" : ""}`}
        onClick={() => onTabChange("actions")}
      >
        Shape Actions
      </button>
    </div>
  );
}

export default PanelNavigation;
