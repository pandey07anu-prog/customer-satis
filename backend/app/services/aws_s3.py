import os
try:
    import boto3
    from botocore.exceptions import BotoCoreError, ClientError
    BOTO3_AVAILABLE = True
except ImportError:
    boto3 = None
    BotoCoreError = Exception
    ClientError = Exception
    BOTO3_AVAILABLE = False

from app.core.config import settings

class S3Service:
    def __init__(self):
        self.bucket_name = settings.S3_BUCKET_NAME
        self.region = settings.AWS_REGION
        self.use_aws = BOTO3_AVAILABLE and settings.has_aws_credentials and settings.APP_MODE in ["aws", "auto"]
        self.s3_client = None
        
        if self.use_aws:
            try:
                session = settings.get_boto3_session()
                b_config = settings.get_boto3_config()
                if session:
                    self.s3_client = session.client("s3", config=b_config) if b_config else session.client("s3")
                    self._ensure_bucket_exists()
                else:
                    self.use_aws = False
            except Exception as e:
                print(f"[S3Service] Unable to initialize AWS S3 client: {e}. Falling back to Local Mode.")
                self.use_aws = False

        # Ensure local uploads directory exists for mock/fallback mode
        self.local_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "uploads")
        os.makedirs(self.local_dir, exist_ok=True)

    def _ensure_bucket_exists(self):
        """Checks if configured S3 bucket exists, and creates it if missing."""
        if not self.s3_client:
            return
        try:
            self.s3_client.head_bucket(Bucket=self.bucket_name)
        except ClientError as e:
            error_code = e.response.get("Error", {}).get("Code", "")
            if error_code in ["404", "NoSuchBucket", "403"]:
                try:
                    if self.region == "us-east-1":
                        self.s3_client.create_bucket(Bucket=self.bucket_name)
                    else:
                        self.s3_client.create_bucket(
                            Bucket=self.bucket_name,
                            CreateBucketConfiguration={"LocationConstraint": self.region}
                        )
                    print(f"[S3Service] Created S3 bucket '{self.bucket_name}'.")
                except Exception as create_err:
                    print(f"[S3Service] Unable to create S3 bucket '{self.bucket_name}': {create_err}")

    def upload_file(self, file_bytes: bytes, filename: str, content_type: str = "text/csv") -> str:
        """
        Uploads file to Amazon S3 bucket if configured, or saves locally.
        Returns the S3 URI or local filepath.
        """
        if self.use_aws and self.s3_client:
            try:
                s3_key = f"uploads/{filename}"
                self.s3_client.put_object(
                    Bucket=self.bucket_name,
                    Key=s3_key,
                    Body=file_bytes,
                    ContentType=content_type
                )
                return f"s3://{self.bucket_name}/{s3_key}"
            except (BotoCoreError, ClientError) as e:
                print(f"[S3Service] AWS S3 Upload failed: {e}. Saving to local storage.")
        
        # Local storage fallback
        local_path = os.path.join(self.local_dir, filename)
        with open(local_path, "wb") as f:
            f.write(file_bytes)
        return f"file://{local_path}"

    def generate_presigned_url(self, s3_key: str, expiration: int = 3600) -> Optional[str]:
        """Generates a presigned URL to download/view an S3 object."""
        if self.use_aws and self.s3_client:
            try:
                url = self.s3_client.generate_presigned_url(
                    "get_object",
                    Params={"Bucket": self.bucket_name, "Key": s3_key},
                    ExpiresIn=expiration
                )
                return url
            except Exception as e:
                print(f"[S3Service] Error generating presigned URL for {s3_key}: {e}")
        return None

s3_service = S3Service()

