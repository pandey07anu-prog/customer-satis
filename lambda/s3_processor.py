import os
import sys
import io
import csv
import uuid
import urllib.parse
import boto3
from datetime import datetime

# Add backend directory to sys.path for Lambda execution environment
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from app.services.aws_comprehend import comprehend_service
from app.services.aws_dynamodb import dynamodb_service

s3_client = boto3.client("s3")

def handler(event, context):
    """
    AWS Lambda Event Handler triggered when a raw review file is uploaded to Amazon S3.
    Parses CSV/TXT records, invokes Amazon Comprehend for sentiment analysis,
    and persists structured entries to Amazon DynamoDB.
    """
    print(f"[S3ProcessorLambda] Received event: {event}")
    processed_count = 0

    for record in event.get("Records", []):
        bucket = record["s3"]["bucket"]["name"]
        key = urllib.parse.unquote_plus(record["s3"]["object"]["key"], encoding="utf-8")
        
        print(f"[S3ProcessorLambda] Processing object s3://{bucket}/{key}")
        
        try:
            response = s3_client.get_object(Bucket=bucket, Key=key)
            contents = response["Body"].read()
            
            parsed_rows = []
            filename_lower = key.lower()
            
            if filename_lower.endswith(".csv") or filename_lower.endswith(".txt"):
                text_content = contents.decode("utf-8", errors="ignore")
                lines = text_content.splitlines()
                if not lines:
                    continue
                    
                reader = csv.reader(lines)
                rows = list(reader)
                
                if len(rows) > 0 and len(rows[0]) > 1:
                    header = [h.strip().lower().replace(" ", "_") for h in rows[0]]
                    c_idx, p_idx, r_idx, s_idx = -1, -1, -1, -1
                    for idx, col in enumerate(header):
                        if "name" in col or "customer" in col or "user" in col:
                            c_idx = idx
                        elif "cat" in col or "product" in col or "department" in col:
                            p_idx = idx
                        elif "text" in col or "review" in col or "comment" in col or "feedback" in col:
                            r_idx = idx
                        elif "rate" in col or "rating" in col or "score" in col or "star" in col:
                            s_idx = idx

                    start_row = 1
                    if r_idx == -1:
                        start_row = 0
                        r_idx = 0

                    for row in rows[start_row:]:
                        if not row:
                            continue
                        review_text = row[r_idx] if (r_idx >= 0 and r_idx < len(row)) else row[0]
                        cust_name = row[c_idx] if (c_idx >= 0 and c_idx < len(row)) else "Anonymous Customer"
                        prod_cat = row[p_idx] if (p_idx >= 0 and p_idx < len(row)) else "General"
                        rating_val = 5
                        if s_idx >= 0 and s_idx < len(row):
                            try:
                                rating_val = int(row[s_idx])
                            except ValueError:
                                rating_val = 5

                        parsed_rows.append({
                            "customer_name": cust_name,
                            "product_category": prod_cat,
                            "review_text": review_text,
                            "rating": rating_val
                        })
                else:
                    for line in lines:
                        line_str = line.strip()
                        if line_str:
                            parsed_rows.append({
                                "customer_name": "Anonymous Customer",
                                "product_category": "General",
                                "review_text": line_str,
                                "rating": 5
                            })
            
            current_date = datetime.now().strftime("%Y-%m-%d")

            for p_row in parsed_rows:
                review_text = str(p_row.get("review_text", "")).strip()
                if not review_text or len(review_text) < 3:
                    continue

                rating_val = max(1, min(5, int(p_row.get("rating", 5))))
                customer_name = str(p_row.get("customer_name", "Anonymous Customer"))
                product_category = str(p_row.get("product_category", "General"))

                analysis = comprehend_service.analyze_review(review_text, rating=rating_val)

                item = {
                    "review_id": f"rev-{uuid.uuid4().hex[:8]}",
                    "customer_name": customer_name,
                    "product_category": product_category,
                    "review_text": review_text,
                    "rating": rating_val,
                    "created_at": current_date,
                    "sentiment": analysis["sentiment"],
                    "confidence_score": analysis["confidence_score"],
                    "satisfaction_score": analysis["satisfaction_score"],
                    "satisfaction_level": analysis["satisfaction_level"],
                    "detected_issues": analysis["detected_issues"]
                }

                dynamodb_service.save_review(item)
                processed_count += 1

            print(f"[S3ProcessorLambda] Successfully processed {processed_count} review items from s3://{bucket}/{key}")

        except Exception as e:
            print(f"[S3ProcessorLambda] Error processing file s3://{bucket}/{key}: {e}")
            raise e

    return {
        "statusCode": 200,
        "body": f"Processed {processed_count} reviews from S3 event."
    }
