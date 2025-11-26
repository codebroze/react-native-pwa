import AsyncStorage from '@react-native-async-storage/async-storage';
import { VERSION_CONFIG, needsUpdate, getVersionMetadata } from '../config/version';

const VERSION_STORAGE_KEY = '@app_version';
const LAST_UPDATE_CHECK_KEY = '@last_update_check';

/**
 * Version Manager
 * Handles version checking, updates, and cache invalidation
 */
class VersionManager {
  constructor() {
    this.currentVersion = VERSION_CONFIG.CONTENT_VERSION;
    this.updateCheckInterval = 1000 * 60 * 60; // 1 hour
  }

  /**
   * Initialize version manager
   * Checks stored version and triggers update if needed
   */
  async initialize() {
    try {
      const storedVersion = await this.getStoredVersion();

      if (needsUpdate(storedVersion)) {
        await this.performUpdate(storedVersion);
      }

      await this.saveVersion(this.currentVersion);
      await this.updateLastCheckTimestamp();

      return {
        updated: needsUpdate(storedVersion),
        previousVersion: storedVersion,
        currentVersion: this.currentVersion,
      };
    } catch (error) {
      console.error('Version initialization error:', error);
      return {
        updated: false,
        error: error.message,
      };
    }
  }

  /**
   * Get stored version from local storage
   */
  async getStoredVersion() {
    try {
      const version = await AsyncStorage.getItem(VERSION_STORAGE_KEY);
      return version;
    } catch (error) {
      console.error('Error reading stored version:', error);
      return null;
    }
  }

  /**
   * Save current version to local storage
   */
  async saveVersion(version) {
    try {
      await AsyncStorage.setItem(VERSION_STORAGE_KEY, version);
    } catch (error) {
      console.error('Error saving version:', error);
    }
  }

  /**
   * Update last check timestamp
   */
  async updateLastCheckTimestamp() {
    try {
      await AsyncStorage.setItem(LAST_UPDATE_CHECK_KEY, new Date().toISOString());
    } catch (error) {
      console.error('Error updating last check timestamp:', error);
    }
  }

  /**
   * Check if should perform update check
   */
  async shouldCheckForUpdate() {
    try {
      const lastCheck = await AsyncStorage.getItem(LAST_UPDATE_CHECK_KEY);
      if (!lastCheck) return true;

      const lastCheckTime = new Date(lastCheck).getTime();
      const now = new Date().getTime();

      return (now - lastCheckTime) > this.updateCheckInterval;
    } catch (error) {
      return true;
    }
  }

  /**
   * Perform update when new version detected
   */
  async performUpdate(oldVersion) {
    console.log(`Updating from version ${oldVersion} to ${this.currentVersion}`);

    try {
      // Clear old cache if service worker is available
      if ('serviceWorker' in navigator && 'caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName.includes(oldVersion)) {
              return caches.delete(cacheName);
            }
          })
        );
      }

      // Trigger service worker update
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.update();
        }
      }

      console.log('Update completed successfully');
    } catch (error) {
      console.error('Error during update:', error);
      throw error;
    }
  }

  /**
   * Get version info
   */
  getVersionInfo() {
    return getVersionMetadata();
  }

  /**
   * Force update check
   */
  async forceUpdateCheck() {
    await this.updateLastCheckTimestamp();
    return await this.initialize();
  }

  /**
   * Clear all version data (for debugging)
   */
  async clearVersionData() {
    try {
      await AsyncStorage.removeItem(VERSION_STORAGE_KEY);
      await AsyncStorage.removeItem(LAST_UPDATE_CHECK_KEY);
    } catch (error) {
      console.error('Error clearing version data:', error);
    }
  }
}

export default new VersionManager();
