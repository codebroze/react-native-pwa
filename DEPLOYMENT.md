# Deployment Guide

Complete guide for deploying React Native PWA to AWS S3 and CloudFront.

## Prerequisites

### 1. AWS Account Setup

- Create an AWS account at https://aws.amazon.com
- Install AWS CLI: https://aws.amazon.com/cli/
- Configure credentials:

```bash
aws configure
```

Enter:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., us-east-1)
- Default output format (json)

### 2. Verify AWS Configuration

```bash
aws sts get-caller-identity
```

Should return your AWS account details.

## Step-by-Step Deployment

### Step 1: Create S3 Bucket

#### Option A: AWS Console

1. Go to AWS S3 Console
2. Click "Create bucket"
3. Enter bucket name (must be globally unique)
4. Select region
5. Uncheck "Block all public access"
6. Click "Create bucket"

#### Option B: AWS CLI

```bash
export S3_BUCKET=my-pwa-app-$(date +%s)
export AWS_REGION=us-east-1

# Create bucket
aws s3 mb s3://$S3_BUCKET --region $AWS_REGION

# Enable website hosting
aws s3 website s3://$S3_BUCKET \
  --index-document index.html \
  --error-document index.html
```

### Step 2: Configure Bucket Policy

Create bucket policy for public read access:

```bash
cat > /tmp/bucket-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::$S3_BUCKET/*"
    }
  ]
}
EOF

aws s3api put-bucket-policy \
  --bucket $S3_BUCKET \
  --policy file:///tmp/bucket-policy.json
```

### Step 3: Set Environment Variables

Create `.env.local` file:

```bash
cat > .env.local <<EOF
S3_BUCKET=$S3_BUCKET
AWS_REGION=$AWS_REGION
EOF
```

Or export directly:

```bash
export S3_BUCKET=your-bucket-name
export AWS_REGION=us-east-1
```

### Step 4: Build the App

```bash
npm run build:web
```

This creates optimized production build in `dist/` directory.

Verify build:

```bash
ls -lh dist/
```

### Step 5: Deploy to S3

```bash
npm run deploy:s3
```

Or manually:

```bash
bash scripts/deploy-s3.sh
```

The script will:
- Upload all files to S3
- Set proper cache headers
- Configure content types
- Enable website hosting

### Step 6: Test S3 Website

```bash
echo "S3 Website URL: http://$S3_BUCKET.s3-website-$AWS_REGION.amazonaws.com"
```

Open the URL in your browser to verify deployment.

### Step 7: Setup CloudFront (Optional but Recommended)

CloudFront provides:
- HTTPS support
- Global CDN
- Better performance
- Custom domains

```bash
npm run setup:cloudfront
```

This will:
- Create CloudFront distribution
- Configure caching rules
- Enable HTTPS
- Setup custom error pages
- Print distribution ID and domain

Save the CloudFront Distribution ID:

```bash
export CLOUDFRONT_ID=E1234567890ABC
echo "CLOUDFRONT_ID=$CLOUDFRONT_ID" >> .env.local
```

### Step 8: Wait for CloudFront Deployment

CloudFront deployment takes 15-20 minutes. Check status:

```bash
aws cloudfront get-distribution \
  --id $CLOUDFRONT_ID \
  --query 'Distribution.Status' \
  --output text
```

Status should change from "InProgress" to "Deployed".

### Step 9: Test CloudFront Distribution

```bash
# Get CloudFront domain
CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution \
  --id $CLOUDFRONT_ID \
  --query 'Distribution.DomainName' \
  --output text)

echo "CloudFront URL: https://$CLOUDFRONT_DOMAIN"
```

Open the HTTPS URL in your browser.

## Custom Domain Setup (Optional)

### Step 1: Request SSL Certificate

In AWS Certificate Manager (ACM):

```bash
# Must be in us-east-1 for CloudFront
aws acm request-certificate \
  --domain-name example.com \
  --domain-name www.example.com \
  --validation-method DNS \
  --region us-east-1
```

Save the certificate ARN:

```bash
export CERTIFICATE_ARN=arn:aws:acm:us-east-1:123456789012:certificate/...
```

### Step 2: Validate Certificate

1. Go to ACM Console
2. Find your certificate
3. Click "Create records in Route 53" (or add CNAME to your DNS)
4. Wait for validation (can take 30 minutes)

### Step 3: Update CloudFront Distribution

```bash
aws cloudfront update-distribution-config \
  --id $CLOUDFRONT_ID \
  --cli-input-json file://cloudfront-config-with-custom-domain.json
```

Or create new distribution with custom domain:

```bash
export DOMAIN_NAME=example.com
export CERTIFICATE_ARN=arn:aws:acm:...

npm run setup:cloudfront
```

### Step 4: Add DNS Record

Add CNAME record in your DNS provider:

```
Type: CNAME
Name: example.com (or www)
Value: d111111abcdef8.cloudfront.net (your CloudFront domain)
TTL: 3600
```

If using Route 53:

```bash
# Create Route 53 hosted zone (if not exists)
aws route53 create-hosted-zone \
  --name example.com \
  --caller-reference $(date +%s)

# Add A record (alias to CloudFront)
# See AWS Route 53 documentation for JSON format
```

## Updating the App

### Update Workflow

1. Make code changes
2. Bump content version
3. Build and deploy

```bash
# Increment version (choose one)
npm run version:bump:patch   # 1.0.0 → 1.0.1
npm run version:bump:minor   # 1.0.0 → 1.1.0
npm run version:bump:major   # 1.0.0 → 2.0.0

# Build and deploy
npm run deploy
```

### Manual Deployment Steps

```bash
# 1. Build
npm run build:web

# 2. Deploy to S3
npm run deploy:s3

# 3. Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_ID \
  --paths "/*"
```

### Verify Update

1. Open app in browser
2. Check version number in UI
3. Verify service worker updated:
   - Open DevTools
   - Go to Application → Service Workers
   - Check version

## CI/CD Setup

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build:web

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Deploy to S3
        env:
          S3_BUCKET: ${{ secrets.S3_BUCKET }}
          CLOUDFRONT_ID: ${{ secrets.CLOUDFRONT_ID }}
        run: npm run deploy:s3
```

Add secrets in GitHub repository settings:
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `S3_BUCKET`
- `CLOUDFRONT_ID`

## Monitoring

### CloudFront Metrics

View in AWS Console:
1. Go to CloudFront
2. Select your distribution
3. Click "Monitoring" tab

Metrics:
- Requests
- Bytes downloaded
- Error rate
- Cache hit ratio

### CloudWatch Logs

Enable CloudFront logging:

```bash
aws cloudfront update-distribution-config \
  --id $CLOUDFRONT_ID \
  --logging-config file://logging-config.json
```

### Cost Monitoring

- Set up billing alerts in AWS Console
- Monitor costs in Cost Explorer
- Typical costs:
  - S3: $0.023/GB storage + $0.09/GB transfer
  - CloudFront: $0.085/GB transfer (varies by region)

## Troubleshooting

### Build Errors

```bash
# Clear everything and rebuild
rm -rf node_modules dist .expo
npm install
npm run build:web
```

### S3 Upload Fails

```bash
# Check AWS credentials
aws sts get-caller-identity

# Check bucket exists
aws s3 ls s3://$S3_BUCKET

# Check permissions
aws s3api get-bucket-policy --bucket $S3_BUCKET
```

### CloudFront Shows Old Version

```bash
# Create invalidation
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_ID \
  --paths "/*"

# Check invalidation status
aws cloudfront list-invalidations \
  --distribution-id $CLOUDFRONT_ID
```

### Service Worker Not Updating

1. Bump version: `npm run version:bump:patch`
2. Rebuild: `npm run build:web`
3. Deploy: `npm run deploy:s3`
4. Hard refresh browser: Ctrl+Shift+R (Cmd+Shift+R on Mac)
5. Clear service worker:
   - DevTools → Application → Service Workers
   - Click "Unregister"

### HTTPS Mixed Content Errors

Ensure all resources use HTTPS:
- Check API endpoints
- Check external scripts/images
- Use protocol-relative URLs or HTTPS

### Custom Domain Not Working

1. Verify certificate is validated in ACM
2. Check DNS records are correct
3. Wait for DNS propagation (up to 48 hours)
4. Verify CloudFront alternate domain names

## Security Best Practices

### S3 Bucket

- Enable versioning
- Enable logging
- Use bucket policies, not ACLs
- Enable encryption at rest

```bash
# Enable versioning
aws s3api put-bucket-versioning \
  --bucket $S3_BUCKET \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket $S3_BUCKET \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'
```

### CloudFront

- Use HTTPS only
- Enable security headers
- Use origin access identity (OAI)
- Enable AWS WAF for DDoS protection

### IAM Permissions

Use minimal permissions for deployment:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::your-bucket/*",
        "arn:aws:s3:::your-bucket"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudfront:CreateInvalidation",
        "cloudfront:GetInvalidation"
      ],
      "Resource": "arn:aws:cloudfront::*:distribution/*"
    }
  ]
}
```

## Cost Optimization

1. **Use CloudFront** - Reduces S3 data transfer costs
2. **Enable compression** - Reduces bandwidth
3. **Set lifecycle policies** - Archive old versions
4. **Use CloudFront caching** - Reduces origin requests
5. **Choose right price class** - Use only needed regions

## Backup and Recovery

### Backup S3 Bucket

```bash
# Enable versioning (recommended)
aws s3api put-bucket-versioning \
  --bucket $S3_BUCKET \
  --versioning-configuration Status=Enabled

# Backup to another bucket
aws s3 sync s3://$S3_BUCKET s3://$BACKUP_BUCKET
```

### Recovery

```bash
# Restore from backup
aws s3 sync s3://$BACKUP_BUCKET s3://$S3_BUCKET

# Or restore specific version
aws s3api get-object \
  --bucket $S3_BUCKET \
  --key index.html \
  --version-id VERSION_ID \
  index.html
```

## Support

- AWS Support: https://console.aws.amazon.com/support/
- Expo Documentation: https://docs.expo.dev/
- React Native: https://reactnative.dev/

## Next Steps

1. Set up monitoring and alerts
2. Configure custom domain
3. Enable CloudFront access logs
4. Set up CI/CD pipeline
5. Add analytics (Google Analytics, etc.)
6. Implement A/B testing
7. Add error tracking (Sentry, etc.)
