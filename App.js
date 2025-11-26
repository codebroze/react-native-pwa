import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import versionManager from './src/utils/versionManager';
import { VERSION_CONFIG } from './src/config/version';

export default function App() {
  const [versionInfo, setVersionInfo] = useState(null);
  const [updateStatus, setUpdateStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    initializeApp();
    setupNetworkListener();
  }, []);

  const initializeApp = async () => {
    try {
      setIsLoading(true);
      const result = await versionManager.initialize();
      const info = versionManager.getVersionInfo();

      setVersionInfo(info);
      setUpdateStatus(result);
    } catch (error) {
      console.error('App initialization error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupNetworkListener = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const updateOnlineStatus = () => {
        setIsOnline(navigator.onLine);
      };

      window.addEventListener('online', updateOnlineStatus);
      window.addEventListener('offline', updateOnlineStatus);
      updateOnlineStatus();
    }
  };

  const handleCheckUpdate = async () => {
    setIsLoading(true);
    const result = await versionManager.forceUpdateCheck();
    setUpdateStatus(result);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4630EB" />
        <Text style={styles.loadingText}>Loading...</Text>
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>React Native PWA</Text>
          <Text style={styles.subtitle}>
            Powered by Expo • Progressive Web App
          </Text>
        </View>

        {/* Status Cards */}
        <View style={styles.cardContainer}>
          {/* Online Status */}
          <View style={[styles.card, isOnline ? styles.onlineCard : styles.offlineCard]}>
            <Text style={styles.cardTitle}>
              {isOnline ? '🟢 Online' : '🔴 Offline'}
            </Text>
            <Text style={styles.cardText}>
              {isOnline
                ? 'Connected to the internet'
                : 'Working in offline mode'}
            </Text>
          </View>

          {/* Platform Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Platform</Text>
            <Text style={styles.cardText}>{Platform.OS}</Text>
            <Text style={styles.cardSmallText}>
              {Platform.OS === 'web' ? 'Progressive Web App' : 'Native App'}
            </Text>
          </View>
        </View>

        {/* Version Information */}
        {versionInfo && (
          <View style={styles.versionContainer}>
            <Text style={styles.sectionTitle}>Version Information</Text>

            <View style={styles.versionCard}>
              <View style={styles.versionRow}>
                <Text style={styles.versionLabel}>App Version:</Text>
                <Text style={styles.versionValue}>{versionInfo.appVersion}</Text>
              </View>

              <View style={styles.versionRow}>
                <Text style={styles.versionLabel}>Content Version:</Text>
                <Text style={styles.versionValue}>
                  {versionInfo.contentVersion}
                </Text>
              </View>

              <View style={styles.versionRow}>
                <Text style={styles.versionLabel}>Cache Version:</Text>
                <Text style={styles.versionValue}>{versionInfo.cacheVersion}</Text>
              </View>

              <View style={styles.versionRow}>
                <Text style={styles.versionLabel}>Build Time:</Text>
                <Text style={styles.versionValueSmall}>
                  {new Date(versionInfo.buildTimestamp).toLocaleString()}
                </Text>
              </View>
            </View>

            {updateStatus && updateStatus.updated && (
              <View style={styles.updateBanner}>
                <Text style={styles.updateText}>
                  ✅ Updated from {updateStatus.previousVersion} to{' '}
                  {updateStatus.currentVersion}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Features */}
        <View style={styles.featuresContainer}>
          <Text style={styles.sectionTitle}>PWA Features</Text>

          <View style={styles.featuresList}>
            <FeatureItem icon="📱" title="Installable" description="Add to home screen" />
            <FeatureItem icon="⚡" title="Fast Loading" description="Optimized performance" />
            <FeatureItem icon="🔄" title="Auto-Updates" description="Content versioning" />
            <FeatureItem icon="💾" title="Offline Ready" description="Service worker caching" />
            <FeatureItem icon="☁️" title="Cloud Hosted" description="AWS S3 + CloudFront" />
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleCheckUpdate}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Checking...' : 'Check for Updates'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Deployed on AWS S3 + CloudFront
          </Text>
          <Text style={styles.footerTextSmall}>
            Content Version: {VERSION_CONFIG.CACHE_VERSION}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const FeatureItem = ({ icon, title, description }) => (
  <View style={styles.featureItem}>
    <Text style={styles.featureIcon}>{icon}</Text>
    <View style={styles.featureContent}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  cardContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  onlineCard: {
    backgroundColor: '#e8f5e9',
  },
  offlineCard: {
    backgroundColor: '#ffebee',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#1a1a1a',
  },
  cardText: {
    fontSize: 14,
    color: '#666',
  },
  cardSmallText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  versionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1a1a1a',
  },
  versionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  versionLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  versionValue: {
    fontSize: 14,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  versionValueSmall: {
    fontSize: 11,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  updateBanner: {
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  updateText: {
    fontSize: 13,
    color: '#2e7d32',
    textAlign: 'center',
  },
  featuresContainer: {
    marginBottom: 20,
  },
  featuresList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  featureDescription: {
    fontSize: 13,
    color: '#666',
  },
  actionsContainer: {
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#4630EB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#4630EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  footerTextSmall: {
    fontSize: 12,
    color: '#999',
  },
});
