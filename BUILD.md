# Build Guide

## Building for Production

### Web Build

```bash
npm run build:web
```

This command:
1. Compiles React Native code to web
2. Optimizes bundles for production
3. Generates static files in `dist/` directory
4. Copies service worker and manifest files
5. Optimizes assets

### Build Output

The `dist/` directory contains:
- `index.html` - Main HTML file
- `_expo/static/js/web/` - JavaScript bundles
- `assets/` - Images and fonts
- `sw.js` - Service worker
- `manifest.json` - PWA manifest
- `register-sw.js` - Service worker registration

### Build Requirements

- Node.js 18+
- Internet connection (for Expo dependencies)
- At least 1GB free disk space

### Troubleshooting Build Issues

#### Network Errors

If you see "TypeError: fetch failed" errors:

```bash
# Option 1: Use offline mode (if previously built)
EXPO_OFFLINE=1 npm run build:web

# Option 2: Clear cache and retry
npx expo export:web --clear

# Option 3: Check network connectivity
curl -I https://api.expo.dev
```

#### Out of Memory

```bash
# Increase Node memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build:web
```

#### Module Resolution Errors

```bash
# Clear metro cache
npx expo start --clear

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm run build:web
```

#### Build Hangs

```bash
# Kill any running processes
pkill -f expo
pkill -f node

# Clear all caches
rm -rf .expo dist node_modules/.cache

# Rebuild
npm run build:web
```

### Testing Build Locally

```bash
# Install static server
npm install -g serve

# Serve build
serve dist -p 3000

# Open browser
open http://localhost:3000
```

Or use Python:

```bash
cd dist
python3 -m http.server 3000
```

### Build Verification Checklist

Before deploying, verify:

- [ ] App loads without errors
- [ ] Service worker registers successfully
- [ ] PWA manifest is valid
- [ ] All assets load correctly
- [ ] Offline mode works
- [ ] Version numbers are correct
- [ ] Install prompt appears
- [ ] Responsive on mobile and desktop

### Build Optimization

#### Bundle Size Analysis

```bash
# Install analyzer
npm install -D webpack-bundle-analyzer

# Analyze build
npx expo export:web --analyze
```

#### Image Optimization

```bash
# Install sharp for image optimization
npm install -D sharp

# Images will be auto-optimized during build
```

#### Code Splitting

Expo automatically code-splits:
- Route-based splitting
- Dynamic imports
- Vendor bundles

### Environment-Specific Builds

#### Development Build

```bash
npm start
```

Features:
- Fast refresh
- Source maps
- Debug logging
- DevTools enabled

#### Production Build

```bash
npm run build:web
```

Features:
- Minified code
- Optimized assets
- No source maps
- Error boundaries
- Performance optimizations

### Build Configuration

#### Metro Config

Edit `metro.config.js`:

```javascript
module.exports = {
  resolver: {
    platforms: ['web', 'ios', 'android'],
    sourceExts: ['jsx', 'js', 'ts', 'tsx'],
  },
  transformer: {
    minifierConfig: {
      compress: true,
      mangle: true,
    },
  },
};
```

#### Webpack Config (Web Only)

Expo uses custom webpack config. To customize:

```bash
npx expo customize webpack.config.js
```

### Performance Budgets

Target metrics:
- First Contentful Paint: < 1.8s
- Time to Interactive: < 3.8s
- Speed Index: < 3.4s
- Total Bundle Size: < 500KB (gzipped)

### CI/CD Build

GitHub Actions example:

```yaml
- name: Build
  run: |
    npm ci
    npm run build:web
  env:
    NODE_ENV: production
    EXPO_NO_TELEMETRY: 1
```

### Build Artifacts

Save these for deployment:
- `dist/` directory
- Build logs
- Source maps (for debugging)
- Version info

### Next Steps

After successful build:
1. Test locally with `serve dist`
2. Review build size and performance
3. Update version in `src/config/version.js`
4. Deploy to AWS S3 (see `DEPLOYMENT.md`)
5. Monitor metrics

## Additional Resources

- Expo build docs: https://docs.expo.dev/distribution/publishing-websites/
- React Native Web: https://necolas.github.io/react-native-web/
- Web Performance: https://web.dev/performance-scoring/
