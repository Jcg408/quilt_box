/**
 * Feature Access Hook
 * Checks if current user has access to a specific feature
 * Supports subscription tier gating for future migrations
 *
 * MVP: Always returns true (no subscription system yet)
 * Future: Will check user.features array when subscription system is added
 */

export function useFeatureAccess(featureName) {
  // TODO: When subscription system is implemented:
  // 1. Get user from auth context/hook
  // 2. Check if user.features.includes(featureName)
  // 3. Return boolean result

  // MVP implementation: All features available
  if (!featureName) {
    return false;
  }

  // Placeholder: Always grant access in MVP
  return true;
}

/**
 * Check if template export feature is enabled for current user
 * @returns {boolean} True if user can export templates
 */
export function useCanExportTemplates() {
  return useFeatureAccess("template_export");
}
