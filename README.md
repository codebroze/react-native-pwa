# React Native PWA with Content Versioning

A Progressive Web App (PWA) built with React Native and Expo, featuring content versioning, offline capabilities, and deployment to AWS S3 + CloudFront.

## Features

- **Progressive Web App (PWA)** - Installable, works offline
- **Content Versioning** - Automatic version management and cache invalidation
- **Service Worker** - Advanced caching strategies for offline support
- **AWS Deployment** - Automated deployment to S3 and CloudFront
- **Cross-Platform** - Works on iOS, Android, and Web
- **ExpoGo Compatible** - Easy development and testing
- **Modern UI** - Clean, responsive design with React Native

## Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- AWS CLI configured with credentials
- AWS Account (for deployment)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
# Web
npm run web

# iOS (requires Mac)
npm run ios

# Android
npm run android

# All platforms
npm start
```

### 3. Build for Production

```bash
npm run build:web
```

This creates an optimized production build in the `dist/` directory.

## Content Versioning

### How It Works

The app includes a sophisticated content versioning system that:

1. **Tracks versions** - Maintains app and content version separately
2. **Detects updates** - Automatically checks for new versions
3. **Invalidates cache** - Clears old cached content when updating
4. **Updates service worker** - Refreshes service worker on version change

### Version Configuration

Version configuration is managed in `src/config/version.js`:

```javascript
export const VERSION_CONFIG = {
  APP_VERSION: '1.0.0',      // Application version
  CONTENT_VERSION: '1.0.0',   // Content/data version
  BUILD_TIMESTAMP: '...',     // Automatic build timestamp
};
```

### Bump Version

Use npm scripts to increment versions:

```bash
# Increment patch version (1.0.0 → 1.0.1)
npm run version:bump:patch

# Increment minor version (1.0.0 → 1.1.0)
npm run version:bump:minor

# Increment major version (1.0.0 → 2.0.0)
npm run version:bump:major
```

### Version Manager API

The `versionManager` utility provides methods for version control:

```javascript
import versionManager from './src/utils/versionManager';

// Initialize version checking
await versionManager.initialize();

// Get version info
const info = versionManager.getVersionInfo();

// Force update check
await versionManager.forceUpdateCheck();

// Clear version data
await versionManager.clearVersionData();
```

## Service Worker

### Caching Strategies

The service worker implements multiple caching strategies:

- **Cache First** - Images and static assets
- **Network First** - API calls and dynamic content
- **Stale While Revalidate** - JS/CSS bundles
- **Cache Only** - Offline-only resources
- **Network Only** - Always-fresh content

### Service Worker Utils

Access service worker utilities via `window.swUtils`:

```javascript
// Clear cache
await window.swUtils.clearCache();

// Check for updates
await window.swUtils.checkForUpdate();

// Unregister service worker
await window.swUtils.unregister();
```

## AWS Deployment

### Setup S3 Bucket

1. Create an S3 bucket in AWS Console
2. Enable static website hosting
3. Configure bucket policy for public read access

```bash
export S3_BUCKET=your-bucket-name
export AWS_REGION=us-east-1
```

### Deploy to S3

```bash
# Deploy (build + upload)
npm run deploy

# Or deploy existing build
npm run deploy:s3
```

The deployment script:
- Uploads files to S3 with optimized cache headers
- Sets proper content types
- Configures bucket for website hosting
- Invalidates CloudFront cache (if configured)

### Setup CloudFront

Create a CloudFront distribution:

```bash
export S3_BUCKET=your-bucket-name
export AWS_REGION=us-east-1

# Optional: Custom domain
export DOMAIN_NAME=example.com
export CERTIFICATE_ARN=arn:aws:acm:...

npm run setup:cloudfront
```

This creates a CloudFront distribution with:
- HTTPS enabled
- HTTP/2 support
- Gzip compression
- Optimized caching rules
- Custom error pages (SPA routing)

### Environment Variables

Create a `.env.local` file:

```bash
S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1
CLOUDFRONT_ID=your-distribution-id
CERTIFICATE_ARN=arn:aws:acm:...
DOMAIN_NAME=example.com
```

### Cache Headers

The deployment script applies optimized cache headers:

| File Type | Cache-Control | Description |
|-----------|---------------|-------------|
| HTML | `no-cache, must-revalidate` | Always revalidate |
| Service Worker | `no-cache, max-age=0` | Never cache |
| JS/CSS | `max-age=31536000, immutable` | Cache for 1 year |
| Images | `max-age=31536000, immutable` | Cache for 1 year |
| Other | `max-age=3600` | Cache for 1 hour |

## Project Structure

```
react-native-pwa/
├── App.js                      # Main application component
├── app.json                    # Expo configuration
├── index.js                    # Entry point
├── package.json                # Dependencies and scripts
│
├── src/
│   ├── config/
│   │   └── version.js          # Version configuration
│   └── utils/
│       └── versionManager.js   # Version management utilities
│
├── public/
│   ├── sw.js                   # Service worker
│   ├── register-sw.js          # Service worker registration
│   └── manifest.json           # PWA manifest
│
├── scripts/
│   ├── deploy-s3.sh           # S3 deployment script
│   ├── setup-cloudfront.sh    # CloudFront setup script
│   └── bump-version.js        # Version bumping utility
│
└── dist/                       # Production build output
```

## PWA Features

### Installable

Users can install the app to their home screen:

- **Desktop**: Chrome/Edge will show an install prompt
- **Mobile**: "Add to Home Screen" option in browser menu

### Offline Support

The service worker caches assets for offline use:

- All static assets (JS, CSS, images)
- Application shell
- Previously visited pages
- API responses (configurable)

### App Manifest

The PWA manifest (`public/manifest.json`) configures:

- App name and description
- Icons (192x192, 512x512)
- Display mode (standalone)
- Theme colors
- Orientation

### Performance

Optimizations include:

- Code splitting
- Asset compression
- Lazy loading
- Service worker caching
- CDN delivery (CloudFront)

## Development

### Run Locally

```bash
npm start
```

Press:
- `w` - Open in web browser
- `a` - Open on Android
- `i` - Open on iOS simulator
- `r` - Reload app

### Debug Service Worker

1. Open Chrome DevTools
2. Go to Application → Service Workers
3. View registered workers and cache storage

### Test PWA Features

1. Build production version: `npm run build:web`
2. Serve locally: `npx serve dist`
3. Open in browser and test offline mode

## Deployment Workflow

### Complete Deployment Process

```bash
# 1. Bump content version
npm run version:bump:patch

# 2. Build and deploy
npm run deploy

# 3. Verify deployment
# Visit your CloudFront URL or custom domain
```

### Continuous Deployment

For CI/CD pipelines, set environment variables:

```bash
export S3_BUCKET=your-bucket
export AWS_REGION=us-east-1
export CLOUDFRONT_ID=your-distribution-id
export AWS_ACCESS_KEY_ID=...
export AWS_SECRET_ACCESS_KEY=...

npm run deploy
```

### Rollback

To rollback to a previous version:

1. Restore previous version in `src/config/version.js`
2. Rebuild and redeploy: `npm run deploy`

## Configuration

### Expo Configuration

Edit `app.json` to customize:

- App name and slug
- Icons and splash screen
- Platform-specific settings
- Web configuration

### PWA Manifest

Edit `public/manifest.json` to customize:

- App name and description
- Icons
- Theme colors
- Display mode

### Service Worker

Edit `public/sw.js` to customize:

- Cache version
- Cache strategies
- Precached assets
- Custom routing

## Monitoring

### CloudFront Metrics

View metrics in AWS Console:

- Requests
- Data transfer
- Error rates
- Cache hit ratio

### Service Worker Status

Check service worker status:

```javascript
navigator.serviceWorker.getRegistration().then((reg) => {
  console.log('SW State:', reg.active?.state);
});
```

## Troubleshooting

### Build Fails

```bash
# Clear cache and rebuild
rm -rf node_modules dist .expo
npm install
npm run build:web
```

### Service Worker Not Updating

```bash
# Bump version and clear cache
npm run version:bump:patch
# In browser DevTools: Application → Clear Storage
```

### Deployment Fails

```bash
# Check AWS credentials
aws sts get-caller-identity

# Verify bucket exists
aws s3 ls s3://$S3_BUCKET

# Check bucket policy allows public read
```

### CloudFront Not Updating

```bash
# Create invalidation
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_ID \
  --paths "/*"
```

## Performance Tips

1. **Optimize images** - Use WebP format, compress images
2. **Lazy load** - Code split and lazy load components
3. **CDN caching** - Use long cache headers for static assets
4. **Gzip compression** - Enable on CloudFront and S3
5. **Monitor metrics** - Use CloudFront and service worker analytics

## Security

- HTTPS enforced via CloudFront
- CORS configured properly
- No sensitive data in service worker cache
- Environment variables for secrets
- IAM permissions follow least privilege

## License

MIT

## Support

For issues and questions:
- Check the documentation above
- Review AWS CloudFormation/CLI documentation
- Check Expo documentation

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request
