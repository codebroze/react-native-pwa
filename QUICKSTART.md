# Quick Start Guide

Get your React Native PWA running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- npm or yarn installed

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start
```

Press `w` to open in web browser.

## Development

### Run on Different Platforms

```bash
# Web
npm run web

# iOS (Mac only)
npm run ios

# Android
npm run android
```

### Test the App

The app displays:
- **Platform information** - Shows current platform (web/ios/android)
- **Online/Offline status** - Network connectivity indicator
- **Version information** - App and content versions
- **PWA features list** - Overview of capabilities
- **Check for updates** - Manual update trigger

## Build for Production

```bash
npm run build:web
```

Output in `dist/` directory.

### Test Production Build Locally

```bash
# Install a static server
npm install -g serve

# Serve the build
serve dist

# Open http://localhost:3000
```

Test PWA features:
1. Install app (look for install prompt)
2. Go offline (disable network in DevTools)
3. Reload page (should still work)
4. Check service worker in DevTools

## Deploy to AWS

### Quick Deploy (Minimal Setup)

```bash
# 1. Set S3 bucket name
export S3_BUCKET=my-unique-bucket-name-$(date +%s)

# 2. Deploy (creates bucket and uploads)
npm run deploy
```

### Full Setup with CloudFront

```bash
# 1. Set bucket name
export S3_BUCKET=my-pwa-bucket

# 2. Build
npm run build:web

# 3. Deploy to S3
npm run deploy:s3

# 4. Setup CloudFront (optional but recommended)
npm run setup:cloudfront

# Save the CloudFront ID from output
export CLOUDFRONT_ID=E1234567890ABC
```

## Update Content

```bash
# 1. Make your changes

# 2. Bump version
npm run version:bump:patch

# 3. Deploy
npm run deploy
```

## Common Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run web` | Run on web browser |
| `npm run build:web` | Build for production |
| `npm run deploy` | Build and deploy to AWS |
| `npm run version:bump:patch` | Increment patch version |
| `npm run version:bump:minor` | Increment minor version |
| `npm run version:bump:major` | Increment major version |

## Environment Variables

Create `.env.local`:

```bash
S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1
CLOUDFRONT_ID=your-distribution-id
```

## Troubleshooting

### Build Fails

```bash
rm -rf node_modules dist .expo
npm install
npm run build:web
```

### Can't Deploy to AWS

1. Install AWS CLI: https://aws.amazon.com/cli/
2. Configure credentials: `aws configure`
3. Verify: `aws sts get-caller-identity`

### Service Worker Not Working

1. Use HTTPS (required for service workers)
2. Check DevTools → Application → Service Workers
3. Serve from localhost or HTTPS domain

## Next Steps

1. Customize app in `App.js`
2. Update app name in `app.json`
3. Replace icons in `assets/`
4. Configure PWA in `public/manifest.json`
5. Adjust caching in `public/sw.js`
6. Read full documentation in `README.md`
7. Read deployment guide in `DEPLOYMENT.md`

## Project Structure

```
├── App.js                    # Main app component
├── app.json                  # Expo configuration
├── src/
│   ├── config/version.js     # Version config
│   └── utils/versionManager.js # Version utilities
├── public/
│   ├── sw.js                 # Service worker
│   ├── register-sw.js        # SW registration
│   └── manifest.json         # PWA manifest
└── scripts/
    ├── deploy-s3.sh          # S3 deploy script
    └── setup-cloudfront.sh   # CloudFront setup
```

## Support

- Full docs: `README.md`
- Deployment guide: `DEPLOYMENT.md`
- Expo docs: https://docs.expo.dev/
- React Native: https://reactnative.dev/

## Features Included

✅ Progressive Web App (PWA)
✅ Offline support with service worker
✅ Content versioning system
✅ AWS S3 + CloudFront deployment
✅ Install to home screen
✅ Cross-platform (iOS, Android, Web)
✅ Automated cache invalidation
✅ Modern, responsive UI

Happy coding! 🚀
