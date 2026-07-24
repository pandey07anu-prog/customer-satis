#!/usr/bin/env bash
set -e

echo "=========================================================="
echo " AWS Cloud Application Automated Deployment Script"
echo " Project: AI Customer Satisfaction & Bedrock Recommendations"
echo "=========================================================="

STACK_NAME="satis-ai-university-stack"
REGION="us-east-1"

echo -e "\n[1/3] Building AWS SAM Application..."
sam build --template-file aws/template.yaml

echo -e "\n[2/3] Deploying CloudFormation Stack to AWS..."
sam deploy \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --capabilities CAPABILITY_IAM \
    --resolve-s3 \
    --no-confirm-changeset

echo -e "\n[3/3] Deployment Completed Successfully!"
aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" --query "Stacks[0].Outputs" --output table
