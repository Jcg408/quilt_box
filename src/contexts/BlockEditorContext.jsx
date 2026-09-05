import { createContext, useContext } from "react";

const BlockEditorContext = createContext(null);

export function BlockEditorProvider({ children, value }) {
  return (
    <BlockEditorContext.Provider value={value}>{children}</BlockEditorContext.Provider>
  );
}

export function useBlockEditorContext() {
  const context = useContext(BlockEditorContext);
  if (!context) {
    throw new Error("useBlockEditorContext must be used within a BlockEditorProvider");
  }
  return context;
}
