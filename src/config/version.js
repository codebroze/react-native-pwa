/**
 * Content Versioning Configuration
 * This file manages app content versioning for cache invalidation and updates
 */

export const VERSION_CONFIG = {
  // Semantic versioning: MAJOR.MINOR.PATCH
  APP_VERSION: '1.0.0',

  // Content version - increment this when content changes
  CONTENT_VERSION: '1.0.0',

  // Build timestamp
  BUILD_TIMESTAMP: new Date().toISOString(),

  // Combined version string for cache busting
  get FULL_VERSION() {
    return `${this.APP_VERSION}-${this.CONTENT_VERSION}`;
  },

  // Cache version key
  get CACHE_VERSION() {
    return `v${this.CONTENT_VERSION.replace(/\./g, '-')}`;
  }
};

/**
 * Check if app needs update
 * @param {string} currentVersion - Current version stored locally
 * @returns {boolean} - True if update needed
 */
export const needsUpdate = (currentVersion) => {
  if (!currentVersion) return true;

  const [currentMajor, currentMinor, currentPatch] = currentVersion.split('.').map(Number);
  const [newMajor, newMinor, newPatch] = VERSION_CONFIG.CONTENT_VERSION.split('.').map(Number);

  if (newMajor > currentMajor) return true;
  if (newMajor === currentMajor && newMinor > currentMinor) return true;
  if (newMajor === currentMajor && newMinor === currentMinor && newPatch > currentPatch) return true;

  return false;
};

/**
 * Get version metadata
 * @returns {Object} - Version metadata object
 */
export const getVersionMetadata = () => ({
  appVersion: VERSION_CONFIG.APP_VERSION,
  contentVersion: VERSION_CONFIG.CONTENT_VERSION,
  buildTimestamp: VERSION_CONFIG.BUILD_TIMESTAMP,
  fullVersion: VERSION_CONFIG.FULL_VERSION,
  cacheVersion: VERSION_CONFIG.CACHE_VERSION,
});

export default VERSION_CONFIG;
