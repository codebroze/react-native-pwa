#!/bin/bash

###############################################################################
# Setup CloudFront Distribution Script
# Creates and configures CloudFront distribution for the S3 bucket
###############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
S3_BUCKET="${S3_BUCKET:-}"
AWS_REGION="${AWS_REGION:-us-east-1}"
CERTIFICATE_ARN="${CERTIFICATE_ARN:-}"
DOMAIN_NAME="${DOMAIN_NAME:-}"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}CloudFront Setup Script${NC}"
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
  exit 1
fi

echo -e "${YELLOW}Configuration:${NC}"
echo "  S3 Bucket: $S3_BUCKET"
echo "  AWS Region: $AWS_REGION"
if [ -n "$CERTIFICATE_ARN" ]; then
  echo "  Certificate ARN: $CERTIFICATE_ARN"
fi
if [ -n "$DOMAIN_NAME" ]; then
  echo "  Custom Domain: $DOMAIN_NAME"
fi
echo ""

# Get S3 bucket website endpoint
S3_WEBSITE_ENDPOINT="$S3_BUCKET.s3-website-$AWS_REGION.amazonaws.com"

echo -e "${YELLOW}Creating CloudFront distribution configuration...${NC}"

# Build origin domain name
ORIGIN_DOMAIN="$S3_WEBSITE_ENDPOINT"

# Build aliases array
ALIASES=""
if [ -n "$DOMAIN_NAME" ]; then
  ALIASES="\"Aliases\": { \"Quantity\": 1, \"Items\": [\"$DOMAIN_NAME\"] },"
fi

# Build viewer certificate
VIEWER_CERT='"ViewerCertificate": { "CloudFrontDefaultCertificate": true }'
if [ -n "$CERTIFICATE_ARN" ]; then
  VIEWER_CERT="\"ViewerCertificate\": {
    \"ACMCertificateArn\": \"$CERTIFICATE_ARN\",
    \"SSLSupportMethod\": \"sni-only\",
    \"MinimumProtocolVersion\": \"TLSv1.2_2021\"
  }"
fi

# Create distribution configuration
cat > /tmp/cloudfront-config.json <<EOF
{
  "CallerReference": "rn-pwa-$(date +%s)",
  "Comment": "React Native PWA Distribution for $S3_BUCKET",
  $ALIASES
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 1,
    "Items": [
      {
        "Id": "S3-Website-$S3_BUCKET",
        "DomainName": "$ORIGIN_DOMAIN",
        "CustomOriginConfig": {
          "HTTPPort": 80,
          "HTTPSPort": 443,
          "OriginProtocolPolicy": "http-only",
          "OriginSslProtocols": {
            "Quantity": 1,
            "Items": ["TLSv1.2"]
          }
        }
      }
    ]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-Website-$S3_BUCKET",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": {
      "Quantity": 2,
      "Items": ["GET", "HEAD"],
      "CachedMethods": {
        "Quantity": 2,
        "Items": ["GET", "HEAD"]
      }
    },
    "Compress": true,
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": {
        "Forward": "none"
      },
      "Headers": {
        "Quantity": 0
      }
    },
    "MinTTL": 0,
    "DefaultTTL": 86400,
    "MaxTTL": 31536000,
    "SmoothStreaming": false
  },
  "CacheBehaviors": {
    "Quantity": 2,
    "Items": [
      {
        "PathPattern": "sw.js",
        "TargetOriginId": "S3-Website-$S3_BUCKET",
        "ViewerProtocolPolicy": "redirect-to-https",
        "AllowedMethods": {
          "Quantity": 2,
          "Items": ["GET", "HEAD"],
          "CachedMethods": {
            "Quantity": 2,
            "Items": ["GET", "HEAD"]
          }
        },
        "Compress": true,
        "ForwardedValues": {
          "QueryString": false,
          "Cookies": { "Forward": "none" }
        },
        "MinTTL": 0,
        "DefaultTTL": 0,
        "MaxTTL": 0
      },
      {
        "PathPattern": "*.html",
        "TargetOriginId": "S3-Website-$S3_BUCKET",
        "ViewerProtocolPolicy": "redirect-to-https",
        "AllowedMethods": {
          "Quantity": 2,
          "Items": ["GET", "HEAD"],
          "CachedMethods": {
            "Quantity": 2,
            "Items": ["GET", "HEAD"]
          }
        },
        "Compress": true,
        "ForwardedValues": {
          "QueryString": false,
          "Cookies": { "Forward": "none" }
        },
        "MinTTL": 0,
        "DefaultTTL": 0,
        "MaxTTL": 3600
      }
    ]
  },
  "CustomErrorResponses": {
    "Quantity": 2,
    "Items": [
      {
        "ErrorCode": 404,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 300
      },
      {
        "ErrorCode": 403,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 300
      }
    ]
  },
  $VIEWER_CERT,
  "Enabled": true,
  "HttpVersion": "http2",
  "IsIPV6Enabled": true,
  "PriceClass": "PriceClass_100"
}
EOF

echo -e "${GREEN}✓ Configuration created${NC}"
echo ""

# Create CloudFront distribution
echo -e "${YELLOW}Creating CloudFront distribution...${NC}"
echo "  This may take several minutes..."

DISTRIBUTION_OUTPUT=$(aws cloudfront create-distribution \
  --distribution-config file:///tmp/cloudfront-config.json \
  --output json)

DISTRIBUTION_ID=$(echo "$DISTRIBUTION_OUTPUT" | grep -o '"Id": "[^"]*"' | head -1 | cut -d'"' -f4)
DISTRIBUTION_DOMAIN=$(echo "$DISTRIBUTION_OUTPUT" | grep -o '"DomainName": "[^"]*"' | head -1 | cut -d'"' -f4)

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}CloudFront Distribution Created!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}Distribution ID:${NC} $DISTRIBUTION_ID"
echo -e "${BLUE}Domain Name:${NC} $DISTRIBUTION_DOMAIN"
echo ""
echo -e "${YELLOW}Status:${NC} Deploying (this can take 15-20 minutes)"
echo ""
echo "CloudFront URL: https://$DISTRIBUTION_DOMAIN"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Wait for distribution to deploy:"
echo "   aws cloudfront get-distribution --id $DISTRIBUTION_ID --query 'Distribution.Status'"
echo ""
echo "2. Save the Distribution ID for deployments:"
echo "   export CLOUDFRONT_ID=$DISTRIBUTION_ID"
echo ""
if [ -n "$DOMAIN_NAME" ]; then
  echo "3. Add CNAME record in your DNS:"
  echo "   $DOMAIN_NAME -> $DISTRIBUTION_DOMAIN"
  echo ""
fi
echo "4. Deploy your app:"
echo "   export CLOUDFRONT_ID=$DISTRIBUTION_ID"
echo "   npm run deploy"
echo ""

# Clean up temp file
rm -f /tmp/cloudfront-config.json

# Save distribution ID to .env.local if it doesn't exist
if [ ! -f .env.local ]; then
  echo "CLOUDFRONT_ID=$DISTRIBUTION_ID" > .env.local
  echo -e "${GREEN}✓ Saved CLOUDFRONT_ID to .env.local${NC}"
fi

echo ""
