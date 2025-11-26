#!/bin/bash

###############################################################################
# Deploy to AWS S3 Script
# Uploads built PWA files to S3 bucket with proper content types and cache headers
###############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration (can be overridden with environment variables)
S3_BUCKET="${S3_BUCKET:-}"
DIST_DIR="${DIST_DIR:-dist}"
AWS_REGION="${AWS_REGION:-us-east-1}"
CLOUDFRONT_ID="${CLOUDFRONT_ID:-}"

# Content version for cache busting
CONTENT_VERSION=$(node -p "require('./src/config/version.js').VERSION_CONFIG.CONTENT_VERSION")

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}AWS S3 Deployment Script${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Validate required environment variables
if [ -z "$S3_BUCKET" ]; then
  echo -e "${RED}Error: S3_BUCKET environment variable is required${NC}"
  echo "Example: export S3_BUCKET=my-pwa-bucket"
  exit 1
fi

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
  echo -e "${RED}Error: AWS CLI is not installed${NC}"
  echo "Install it from: https://aws.amazon.com/cli/"
  exit 1
fi

# Check if dist directory exists
if [ ! -d "$DIST_DIR" ]; then
  echo -e "${RED}Error: Distribution directory '$DIST_DIR' not found${NC}"
  echo "Run 'npm run build:web' first"
  exit 1
fi

echo -e "${YELLOW}Configuration:${NC}"
echo "  S3 Bucket: $S3_BUCKET"
echo "  Distribution Directory: $DIST_DIR"
echo "  AWS Region: $AWS_REGION"
echo "  Content Version: $CONTENT_VERSION"
echo ""

# Confirm deployment
read -p "Deploy to S3? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo -e "${YELLOW}Deployment cancelled${NC}"
  exit 0
fi

echo -e "${GREEN}Starting deployment...${NC}"
echo ""

# Sync files with proper cache headers
echo -e "${YELLOW}Uploading files to S3...${NC}"

# Upload HTML files with no-cache (always revalidate)
aws s3 sync "$DIST_DIR" "s3://$S3_BUCKET" \
  --region "$AWS_REGION" \
  --exclude "*" \
  --include "*.html" \
  --cache-control "no-cache, no-store, must-revalidate" \
  --metadata-directive REPLACE \
  --delete

# Upload service worker and manifest with no-cache
aws s3 sync "$DIST_DIR" "s3://$S3_BUCKET" \
  --region "$AWS_REGION" \
  --exclude "*" \
  --include "sw.js" \
  --include "manifest.json" \
  --include "register-sw.js" \
  --cache-control "no-cache, max-age=0, must-revalidate" \
  --metadata-directive REPLACE

# Upload JS and CSS files with long cache (versioned via filenames)
aws s3 sync "$DIST_DIR" "s3://$S3_BUCKET" \
  --region "$AWS_REGION" \
  --exclude "*" \
  --include "*.js" \
  --include "*.css" \
  --exclude "sw.js" \
  --exclude "register-sw.js" \
  --cache-control "public, max-age=31536000, immutable" \
  --metadata-directive REPLACE

# Upload images with long cache
aws s3 sync "$DIST_DIR" "s3://$S3_BUCKET" \
  --region "$AWS_REGION" \
  --exclude "*" \
  --include "*.png" \
  --include "*.jpg" \
  --include "*.jpeg" \
  --include "*.svg" \
  --include "*.gif" \
  --include "*.webp" \
  --include "*.ico" \
  --cache-control "public, max-age=31536000, immutable" \
  --metadata-directive REPLACE

# Upload remaining files
aws s3 sync "$DIST_DIR" "s3://$S3_BUCKET" \
  --region "$AWS_REGION" \
  --cache-control "public, max-age=3600" \
  --metadata-directive REPLACE \
  --delete

echo ""
echo -e "${GREEN}✓ Files uploaded successfully${NC}"

# Set bucket website configuration
echo -e "${YELLOW}Configuring S3 bucket for website hosting...${NC}"
aws s3 website "s3://$S3_BUCKET" \
  --index-document index.html \
  --error-document index.html \
  --region "$AWS_REGION"

echo -e "${GREEN}✓ Bucket configured for website hosting${NC}"

# Invalidate CloudFront cache if distribution ID is provided
if [ -n "$CLOUDFRONT_ID" ]; then
  echo ""
  echo -e "${YELLOW}Invalidating CloudFront cache...${NC}"

  INVALIDATION_ID=$(aws cloudfront create-invalidation \
    --distribution-id "$CLOUDFRONT_ID" \
    --paths "/*" \
    --query 'Invalidation.Id' \
    --output text)

  echo -e "${GREEN}✓ CloudFront invalidation created: $INVALIDATION_ID${NC}"
  echo "  Monitor status: aws cloudfront get-invalidation --distribution-id $CLOUDFRONT_ID --id $INVALIDATION_ID"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "S3 Website URL: http://$S3_BUCKET.s3-website-$AWS_REGION.amazonaws.com"
if [ -n "$CLOUDFRONT_ID" ]; then
  echo "CloudFront invalidation in progress..."
fi
echo ""
echo "Content Version: $CONTENT_VERSION"
echo ""
