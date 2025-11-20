# Deployment Guide

Complete guide for deploying the Voice Shopping List application to AWS.

## Prerequisites Checklist

- [ ] AWS Account with billing enabled
- [ ] AWS CLI installed and configured
- [ ] Node.js 18+ and npm 9+ installed
- [ ] Git repository access
- [ ] Domain name (optional, for custom domain)

## Step-by-Step Deployment

### 1. Prepare Your Environment

```bash
# Clone the repository
git clone <repository-url>
cd slist

# Install dependencies
npm install
cd lambda && npm install && cd ..
```

### 2. Deploy AWS Infrastructure

```bash
cd infrastructure

# Make deploy script executable
chmod +x deploy.sh

# Deploy to production
./deploy.sh prod

# This creates:
# - DynamoDB tables
# - Cognito User Pool
# - API Gateway
# - IAM roles
```

The script will output configuration values. Save these for the next step.

### 3. Configure Environment Variables

The deploy script creates `.env.local` automatically, but verify it:

```env
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_USER_POOL_ID=us-east-1_XXXXXXXXX
NEXT_PUBLIC_USER_POOL_CLIENT_ID=XXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_IDENTITY_POOL_ID=us-east-1:XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
NEXT_PUBLIC_API_ENDPOINT=https://XXXXXXXXXX.execute-api.us-east-1.amazonaws.com/prod
```

### 4. Build and Deploy Lambda Functions

```bash
cd lambda

# Build TypeScript
npm run build

# Package for deployment
zip -r function.zip dist node_modules

# Deploy items API Lambda
aws lambda create-function \
  --function-name shopping-list-items-api \
  --runtime nodejs18.x \
  --role <LAMBDA_EXECUTION_ROLE_ARN> \
  --handler dist/items.handler \
  --zip-file fileb://function.zip \
  --timeout 30 \
  --memory-size 512

# Deploy Alexa skill Lambda
aws lambda create-function \
  --function-name shopping-list-alexa \
  --runtime nodejs18.x \
  --role <LAMBDA_EXECUTION_ROLE_ARN> \
  --handler dist/alexa.handler \
  --zip-file fileb://function.zip \
  --timeout 10 \
  --memory-size 256
```

### 5. Configure API Gateway

```bash
# Link Lambda functions to API Gateway endpoints
# This is done via AWS Console or CloudFormation

# Endpoints to create:
# GET    /items          → shopping-list-items-api (getItems)
# POST   /items          → shopping-list-items-api (createItem)
# PUT    /items/{id}     → shopping-list-items-api (updateItem)
# DELETE /items/{id}     → shopping-list-items-api (deleteItem)
# GET    /history        → shopping-list-items-api (getHistory)
# GET    /frequent       → shopping-list-items-api (getFrequentItems)
```

### 6. Deploy Next.js Application

#### Option A: AWS Amplify (Recommended)

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
amplify init

# Add hosting
amplify add hosting

# Select: Amazon CloudFront and S3
# Choose: Hosting with Amplify Console (Managed hosting)

# Publish
amplify publish
```

#### Option B: Manual S3 + CloudFront

```bash
# Build the app
npm run build

# Create S3 bucket
aws s3 mb s3://shopping-list-app-prod

# Configure bucket for static website hosting
aws s3 website s3://shopping-list-app-prod \
  --index-document index.html \
  --error-document index.html

# Upload build files
aws s3 sync out/ s3://shopping-list-app-prod --delete

# Create CloudFront distribution (via AWS Console)
# Point to S3 bucket
# Enable HTTPS
# Configure custom domain if needed
```

### 7. Deploy Alexa Skill

```bash
cd alexa-skill

# Install ASK CLI
npm install -g ask-cli

# Configure ASK CLI
ask configure

# Deploy skill
ask deploy

# Enable account linking in Alexa Developer Console:
# 1. Go to your skill
# 2. Navigate to Account Linking
# 3. Use these values:
#    - Authorization URI: https://YOUR_COGNITO_DOMAIN/oauth2/authorize
#    - Access Token URI: https://YOUR_COGNITO_DOMAIN/oauth2/token
#    - Client ID: YOUR_COGNITO_CLIENT_ID
#    - Client Secret: (from Cognito)
#    - Redirect URLs: (from Alexa Console)
```

### 8. Configure Cognito for Alexa

```bash
# Add Alexa redirect URL to Cognito
aws cognito-idp update-user-pool-client \
  --user-pool-id <USER_POOL_ID> \
  --client-id <CLIENT_ID> \
  --callback-urls \
    "https://YOUR_APP_DOMAIN/callback" \
    "https://pitangui.amazon.com/api/skill/link/XXXXXXXXXXXX" \
    "https://alexa.amazon.co.jp/api/skill/link/XXXXXXXXXXXX" \
    "https://layla.amazon.com/api/skill/link/XXXXXXXXXXXX"
```

### 9. Test the Deployment

```bash
# Test API endpoints
curl -X GET https://YOUR_API_ENDPOINT/items \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Test web app
# Visit your CloudFront URL or custom domain

# Test Alexa skill
# Use Alexa Developer Console test tool
# Or use a physical Alexa device
```

### 10. Set Up Monitoring

```bash
# Enable CloudWatch alarms
aws cloudwatch put-metric-alarm \
  --alarm-name shopping-list-api-errors \
  --alarm-description "Alert on API errors" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold

# Set up CloudWatch dashboard
# Monitor:
# - Lambda invocations and errors
# - DynamoDB read/write capacity
# - API Gateway requests
# - Cognito authentication
```

## Post-Deployment Configuration

### 1. Custom Domain (Optional)

```bash
# Request ACM certificate
aws acm request-certificate \
  --domain-name shopping.yourdomain.com \
  --validation-method DNS

# Add CloudFront custom domain
# Update Route 53 DNS records
```

### 2. Enable Enhanced Features

```bash
# Enable DynamoDB auto-scaling
aws application-autoscaling register-scalable-target \
  --service-namespace dynamodb \
  --resource-id "table/shopping-items" \
  --scalable-dimension "dynamodb:table:ReadCapacityUnits" \
  --min-capacity 1 \
  --max-capacity 10

# Enable API Gateway caching
aws apigateway update-stage \
  --rest-api-id <API_ID> \
  --stage-name prod \
  --patch-operations \
    op=replace,path=/cacheClusterEnabled,value=true \
    op=replace,path=/cacheClusterSize,value=0.5
```

### 3. Security Hardening

```bash
# Enable AWS WAF
# Add rate limiting
# Configure IP whitelist if needed

# Enable CloudTrail logging
aws cloudtrail create-trail \
  --name shopping-list-audit \
  --s3-bucket-name shopping-list-cloudtrail

# Enable GuardDuty
aws guardduty create-detector --enable
```

## Continuous Deployment

### GitHub Actions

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
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Deploy to AWS
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        run: |
          aws s3 sync out/ s3://shopping-list-app-prod
          aws cloudfront create-invalidation --distribution-id ${{ secrets.CF_DISTRIBUTION_ID }} --paths "/*"
```

## Troubleshooting

### Lambda Deployment Issues

```bash
# Check Lambda logs
aws logs tail /aws/lambda/shopping-list-items-api --follow

# Update Lambda code
npm run build
zip -r function.zip dist node_modules
aws lambda update-function-code \
  --function-name shopping-list-items-api \
  --zip-file fileb://function.zip
```

### CORS Issues

```bash
# Ensure API Gateway has CORS enabled
# Add these headers to Lambda responses:
# - Access-Control-Allow-Origin: *
# - Access-Control-Allow-Headers: Content-Type,Authorization
# - Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS
```

### Authentication Issues

```bash
# Verify Cognito configuration
aws cognito-idp describe-user-pool --user-pool-id <USER_POOL_ID>

# Check Cognito User Pool Client settings
aws cognito-idp describe-user-pool-client \
  --user-pool-id <USER_POOL_ID> \
  --client-id <CLIENT_ID>
```

## Cost Optimization

```bash
# Enable DynamoDB on-demand pricing
aws dynamodb update-table \
  --table-name shopping-items \
  --billing-mode PAY_PER_REQUEST

# Set up cost alerts
aws budgets create-budget \
  --account-id <ACCOUNT_ID> \
  --budget file://budget.json \
  --notifications-with-subscribers file://notifications.json
```

## Rollback Procedure

```bash
# Rollback CloudFormation stack
aws cloudformation update-stack \
  --stack-name shopping-list-prod \
  --use-previous-template

# Rollback Lambda function
aws lambda update-function-code \
  --function-name shopping-list-items-api \
  --s3-bucket my-deployment-bucket \
  --s3-key lambda/previous-version.zip

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id <DISTRIBUTION_ID> \
  --paths "/*"
```

## Support

For deployment issues:
1. Check AWS CloudFormation events
2. Review CloudWatch logs
3. Verify IAM permissions
4. Consult AWS documentation
5. Open a GitHub issue

---

**Deployment time**: Approximately 30-60 minutes for first-time setup
