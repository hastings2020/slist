# Infrastructure Deployment Guide

This directory contains AWS infrastructure configuration and deployment scripts for the Voice Shopping List application.

## Prerequisites

1. **AWS CLI** - Install from [aws.amazon.com/cli](https://aws.amazon.com/cli/)
2. **AWS Account** - With appropriate permissions
3. **AWS Credentials** - Configured via `aws configure`

## Quick Start

```bash
# Make the deploy script executable
chmod +x deploy.sh

# Deploy to production
./deploy.sh prod

# Deploy to development
./deploy.sh dev
```

## Infrastructure Components

The CloudFormation template (`cloudformation-template.yml`) creates:

### Database (DynamoDB)
- **shopping-items** - Stores shopping list items
- **shopping-lists** - Stores shopping lists metadata
- **shopping-history** - Stores purchase history (with TTL)

### Authentication (Cognito)
- **User Pool** - User authentication and management
- **User Pool Client** - Web app authentication
- **Identity Pool** - AWS resource access via IAM roles

### API (API Gateway + Lambda)
- **REST API** - Backend API endpoints
- **Lambda Functions** - Business logic handlers
- **Cognito Authorizer** - Secure API access

### IAM Roles
- **Cognito Authorized Role** - DynamoDB access for authenticated users
- **Lambda Execution Role** - Lambda function permissions

## Manual Deployment Steps

### 1. Deploy CloudFormation Stack

```bash
aws cloudformation deploy \
  --template-file cloudformation-template.yml \
  --stack-name shopping-list-prod \
  --parameter-overrides Environment=prod \
  --capabilities CAPABILITY_IAM \
  --region us-east-1
```

### 2. Get Stack Outputs

```bash
aws cloudformation describe-stacks \
  --stack-name shopping-list-prod \
  --query "Stacks[0].Outputs"
```

### 3. Configure Environment Variables

Create `.env.local` in the project root with stack outputs:

```env
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_USER_POOL_ID=us-east-1_XXXXXXXXX
NEXT_PUBLIC_USER_POOL_CLIENT_ID=XXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_IDENTITY_POOL_ID=us-east-1:XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
NEXT_PUBLIC_API_ENDPOINT=https://XXXXXXXXXX.execute-api.us-east-1.amazonaws.com/prod
```

### 4. Deploy Lambda Functions

```bash
cd ../lambda
npm install
npm run build
npm run deploy
```

### 5. Deploy Next.js Application

**Option A: AWS Amplify Hosting**
```bash
# Connect your Git repository to AWS Amplify Console
# Or use Amplify CLI:
amplify init
amplify add hosting
amplify publish
```

**Option B: S3 + CloudFront**
```bash
cd ..
npm install
npm run build
aws s3 sync out/ s3://your-bucket-name
```

## Alexa Skill Deployment

### 1. Create Alexa Skill

```bash
cd ../alexa-skill
ask deploy
```

### 2. Configure Skill Endpoint

Update the Lambda function ARN in `skill.json`:
```json
{
  "endpoint": {
    "uri": "arn:aws:lambda:us-east-1:XXXXXXXXXXXX:function:shopping-list-alexa"
  }
}
```

### 3. Enable Account Linking

In the Alexa Developer Console:
1. Go to your skill > Account Linking
2. Use Cognito User Pool as OAuth provider
3. Configure redirect URLs

## Cost Estimation

### Free Tier (First 12 months)
- DynamoDB: 25GB storage, 25 RCU/WCU
- Lambda: 1M requests/month, 400,000 GB-seconds
- API Gateway: 1M API calls/month
- Cognito: 50,000 MAU

### Beyond Free Tier (Estimated monthly)
- DynamoDB: ~$1-5 for typical usage
- Lambda: ~$0-2 for typical usage
- API Gateway: ~$3.50 per million requests
- Cognito: $0.0055 per MAU after 50,000
- S3 + CloudFront: ~$1-10 depending on traffic

**Estimated Total**: $5-20/month for moderate usage

## Cleanup

To delete all resources:

```bash
aws cloudformation delete-stack --stack-name shopping-list-prod
```

## Troubleshooting

### Permission Errors
Ensure your AWS user has these permissions:
- CloudFormation full access
- DynamoDB full access
- Cognito full access
- API Gateway full access
- Lambda full access
- IAM limited access (for role creation)

### Stack Update Failures
1. Check CloudFormation events in AWS Console
2. Review error messages
3. Roll back if needed: `aws cloudformation cancel-update-stack`

### Lambda Deployment Issues
1. Ensure IAM role has correct permissions
2. Check Lambda logs in CloudWatch
3. Verify environment variables are set

## Support

For issues and questions:
- Check AWS CloudFormation console for detailed error messages
- Review CloudWatch logs for Lambda functions
- Consult AWS documentation: [docs.aws.amazon.com](https://docs.aws.amazon.com)
