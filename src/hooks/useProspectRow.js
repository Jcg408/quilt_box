import { useState } from 'react';

export function useProspectRow() {
  const [expandedProspectId, setExpandedProspectId] = useState(null);

  const toggleExpanded = (prospectId) => {
    setExpandedProspectId(expandedProspectId === prospectId ? null : prospectId);
  };

  const isExpanded = (prospectId) => expandedProspectId === prospectId;

  return {
    expandedProspectId,
    toggleExpanded,
    isExpanded
  };
}
