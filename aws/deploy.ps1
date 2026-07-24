# Automated Deployment Script for Windows PowerShell
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " AWS Cloud Application Automated Deployment Script" -ForegroundColor Cyan
Write-Host " Project: AI Customer Satisfaction & Bedrock Recommendations" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$STACK_NAME = "satis-ai-university-stack"
$REGION = "us-east-1"

# 1. Build SAM Application
Write-Host "`n[1/3] Building AWS SAM Application..." -ForegroundColor Yellow
sam build --template-file aws/template.yaml

if ($LASTEXITCODE -ne 0) {
    Write-Host "SAM Build failed. Please check AWS SAM CLI installation." -ForegroundColor Red
    Exit $LASTEXITCODE
}

# 2. Deploy SAM Application
Write-Host "`n[2/3] Deploying CloudFormation Stack to AWS..." -ForegroundColor Yellow
sam deploy `
    --stack-name $STACK_NAME `
    --region $REGION `
    --capabilities CAPABILITY_IAM `
    --resolve-s3 `
    --no-confirm-changeset

# 3. Output API Gateway URL
Write-Host "`n[3/3] Deployment Completed Successfully!" -ForegroundColor Green
Write-Host "Retrieving API Gateway Endpoint..." -ForegroundColor Cyan
aws cloudformation describe-stacks --stack-name $STACK_NAME --region $REGION --query "Stacks[0].Outputs" --output table
