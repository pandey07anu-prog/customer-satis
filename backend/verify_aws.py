import os
import sys
import json
from dotenv import load_dotenv, find_dotenv

# Set stdout encoding to UTF-8 for Windows console support
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

# Ensure backend directory is in path and dotenv is loaded
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, backend_dir)

# Load .env file explicitly with override=True
env_file = os.path.join(backend_dir, ".env")
if os.path.exists(env_file):
    load_dotenv(env_file, override=True)
load_dotenv(find_dotenv(usecwd=True), override=True)

print("==================================================================")
print(" SatisAI - Real AWS Service Integration Verification Script")
print("==================================================================")

from app.core.config import Settings
settings = Settings()


print(f"\n[Config Check]")
print(f"  AWS Region: {settings.AWS_REGION}")
print(f"  APP_MODE: {settings.APP_MODE}")
print(f"  S3 Bucket: {settings.S3_BUCKET_NAME}")
print(f"  DynamoDB Table: {settings.DYNAMODB_TABLE_NAME}")
print(f"  Bedrock Model: {settings.BEDROCK_MODEL_ID}")
print(f"  AWS Access Key ID Configured: {'Yes (' + settings.AWS_ACCESS_KEY_ID[:4] + '...)' if settings.AWS_ACCESS_KEY_ID else 'No'}")
print(f"  Credentials detected by config: {settings.has_aws_credentials}")

try:
    import boto3
    session = settings.get_boto3_session()
    if not session:
        print("\n[ERROR] Failed to create boto3 Session.")
        sys.exit(1)
except ImportError:
    print("\n[ERROR] boto3 package not installed. Run `pip install boto3`.")
    sys.exit(1)

# 1. Test Credentials with STS
print("\n[1/5] Testing Boto3 Credentials & IAM Identity (AWS STS)...")
try:
    sts = session.client("sts")
    identity = sts.get_caller_identity()
    print(f"  [OK] Authenticated as IAM ARN: {identity['Arn']}")
    print(f"  [OK] Account ID: {identity['Account']}")
    print(f"  [OK] User ID: {identity['UserId']}")
except Exception as e:
    print(f"  [ERROR] AWS Credentials Failed: {e}")

# 2. Test S3 Bucket Access
print("\n[2/5] Testing Amazon S3 Bucket Access...")
try:
    s3 = session.client("s3")
    buckets = [b["Name"] for b in s3.list_buckets().get("Buckets", [])]
    print(f"  [OK] S3 Access Granted. Found {len(buckets)} bucket(s).")
    if settings.S3_BUCKET_NAME in buckets:
        print(f"  [OK] Target bucket '{settings.S3_BUCKET_NAME}' exists!")
    else:
        print(f"  [INFO] Target bucket '{settings.S3_BUCKET_NAME}' not found. Attempting creation...")
        try:
            if settings.AWS_REGION == "us-east-1":
                s3.create_bucket(Bucket=settings.S3_BUCKET_NAME)
            else:
                s3.create_bucket(
                    Bucket=settings.S3_BUCKET_NAME,
                    CreateBucketConfiguration={"LocationConstraint": settings.AWS_REGION}
                )
            print(f"  [OK] Bucket '{settings.S3_BUCKET_NAME}' successfully created!")
        except Exception as create_err:
            print(f"  [WARN] Bucket creation warning: {create_err}")
except Exception as e:
    print(f"  [ERROR] S3 Access Error: {e}")

# 3. Test DynamoDB Access
print("\n[3/5] Testing Amazon DynamoDB Access...")
try:
    dynamodb = session.client("dynamodb")
    tables = dynamodb.list_tables().get("TableNames", [])
    print(f"  [OK] DynamoDB Access Granted. Found {len(tables)} table(s): {tables}")
    if settings.DYNAMODB_TABLE_NAME in tables:
        desc = dynamodb.describe_table(TableName=settings.DYNAMODB_TABLE_NAME)
        table_status = desc["Table"]["TableStatus"]
        item_count = desc["Table"].get("ItemCount", 0)
        print(f"  [OK] Target table '{settings.DYNAMODB_TABLE_NAME}' is active! (Status: {table_status}, Items: {item_count})")
    else:
        print(f"  [INFO] Target table '{settings.DYNAMODB_TABLE_NAME}' does not exist yet. Creating...")
        try:
            dynamodb.create_table(
                TableName=settings.DYNAMODB_TABLE_NAME,
                KeySchema=[{"AttributeName": "review_id", "KeyType": "HASH"}],
                AttributeDefinitions=[
                    {"AttributeName": "review_id", "AttributeType": "S"}
                ],
                BillingMode="PAY_PER_REQUEST"
            )
            print(f"  [OK] DynamoDB Table '{settings.DYNAMODB_TABLE_NAME}' creation requested!")
        except Exception as table_err:
            print(f"  [WARN] Table creation warning: {table_err}")
except Exception as e:
    print(f"  [ERROR] DynamoDB Access Error: {e}")

# 4. Test Amazon Comprehend Access
print("\n[4/5] Testing Amazon Comprehend Sentiment Analysis...")
try:
    comprehend = session.client("comprehend")
    res = comprehend.detect_sentiment(Text="The battery life is excellent!", LanguageCode="en")
    print(f"  [OK] Comprehend Active! Sample sentiment result: {res.get('Sentiment')} (Confidence: {res.get('SentimentScore', {}).get('Positive', 0):.2f})")
except Exception as e:
    print(f"  [ERROR] Amazon Comprehend Error: {e}")

# 5. Test Amazon Bedrock Access
print("\n[5/5] Testing Amazon Bedrock Runtime Model Access...")
try:
    bedrock = session.client("bedrock-runtime")
    body = json.dumps({
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 100,
        "temperature": 0.3,
        "messages": [{"role": "user", "content": "Respond with: Bedrock is fully operational!"}]
    })
    res = bedrock.invoke_model(
        modelId=settings.BEDROCK_MODEL_ID,
        body=body,
        contentType="application/json",
        accept="application/json"
    )
    res_body = json.loads(res.get("body").read().decode("utf-8"))
    answer = res_body["content"][0]["text"].strip()
    print(f"  [OK] Amazon Bedrock Response: \"{answer}\"")
except Exception as e:
    print(f"  [ERROR] Amazon Bedrock Error: {e}")
    print("  [HINT] Ensure model access for 'anthropic.claude-3-haiku-20240307-v1:0' is granted in Bedrock Console.")

print("\n==================================================================")
