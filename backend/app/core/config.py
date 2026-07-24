import os
from dotenv import load_dotenv, find_dotenv

# Load .env from backend directory, root directory, or current working directory
_config_dir = os.path.dirname(os.path.abspath(__file__))
_backend_dir = os.path.abspath(os.path.join(_config_dir, "..", ".."))
_root_dir = os.path.abspath(os.path.join(_config_dir, "..", "..", ".."))

if os.path.exists(os.path.join(_backend_dir, ".env")):
    load_dotenv(os.path.join(_backend_dir, ".env"), override=True)

if os.path.exists(os.path.join(_root_dir, ".env")):
    load_dotenv(os.path.join(_root_dir, ".env"), override=True)

load_dotenv(find_dotenv(usecwd=True), override=True)


class Settings:
    PROJECT_NAME: str = "AI-Driven Predictive Customer Satisfaction"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api/v1"
    
    # AWS Config
    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    AWS_ACCESS_KEY_ID: str = os.getenv("AWS_ACCESS_KEY_ID", "")
    AWS_SECRET_ACCESS_KEY: str = os.getenv("AWS_SECRET_ACCESS_KEY", "")
    
    # AWS Services
    S3_BUCKET_NAME: str = os.getenv("S3_BUCKET_NAME", "customer-satisfaction-reviews-bucket")
    DYNAMODB_TABLE_NAME: str = os.getenv("DYNAMODB_TABLE_NAME", "CustomerReviews")
    BEDROCK_MODEL_ID: str = os.getenv("BEDROCK_MODEL_ID", "anthropic.claude-3-haiku-20240307-v1:0")
    
    # Mode: auto, aws, or mock
    APP_MODE: str = os.getenv("APP_MODE", "auto")

    @property
    def has_aws_credentials(self) -> bool:
        if self.AWS_ACCESS_KEY_ID and self.AWS_SECRET_ACCESS_KEY:
            return True
        if any(os.getenv(var) for var in ["AWS_LAMBDA_FUNCTION_NAME", "AWS_CONTAINER_CREDENTIALS_RELATIVE_URI", "AWS_WEB_IDENTITY_TOKEN_FILE", "AWS_EXECUTION_ENV"]):
            return True
        try:
            import boto3
            session = boto3.Session(region_name=self.AWS_REGION)
            credentials = session.get_credentials()
            return credentials is not None and credentials.access_key is not None
        except Exception:
            return False

    def get_boto3_session(self):
        """Creates a boto3 Session using explicit keys if provided, or default SDK auth chain."""
        try:
            import boto3
            if self.AWS_ACCESS_KEY_ID and self.AWS_SECRET_ACCESS_KEY:
                return boto3.Session(
                    aws_access_key_id=self.AWS_ACCESS_KEY_ID,
                    aws_secret_access_key=self.AWS_SECRET_ACCESS_KEY,
                    region_name=self.AWS_REGION
                )
            else:
                return boto3.Session(region_name=self.AWS_REGION)
        except Exception as e:
            print(f"[Settings] Unable to create boto3 Session: {e}")
            return None

    def get_boto3_config(self):
        """Returns standard boto3 Config with fast connection & read timeouts for AWS calls."""
        try:
            from botocore.config import Config
            return Config(connect_timeout=2, read_timeout=4, retries={'max_attempts': 1})
        except Exception:
            return None

settings = Settings()

