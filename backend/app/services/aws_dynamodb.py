import os
import json
from typing import List, Optional, Dict, Any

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

INITIAL_SEED_REVIEWS = [
    {
        "review_id": "rev-001",
        "customer_name": "Sarah Jenkins",
        "product_category": "Electronics",
        "review_text": "The battery life on this laptop is phenomenal! Lasts all day during university lectures and charging is lightning fast. Highly recommended!",
        "rating": 5,
        "created_at": "2026-07-15",
        "sentiment": "POSITIVE",
        "confidence_score": 0.98,
        "satisfaction_score": 95.0,
        "satisfaction_level": "Excellent",
        "detected_issues": []
    },
    {
        "review_id": "rev-002",
        "customer_name": "Michael Chen",
        "product_category": "Audio Gear",
        "review_text": "Noise cancellation is okay, but after 30 minutes of wear, the ear cushions press uncomfortably hard. Customer support was slow to answer.",
        "rating": 2,
        "created_at": "2026-07-18",
        "sentiment": "NEGATIVE",
        "confidence_score": 0.89,
        "satisfaction_score": 42.0,
        "satisfaction_level": "Poor",
        "detected_issues": ["Comfort Issues", "Slow Customer Support"]
    },
    {
        "review_id": "rev-003",
        "customer_name": "Amanda Ross",
        "product_category": "Smart Home",
        "review_text": "Setup was decent. Took about 15 minutes to sync with Wi-Fi. It works fine for basic routines but app UI is slightly cluttered.",
        "rating": 3,
        "created_at": "2026-07-20",
        "sentiment": "NEUTRAL",
        "confidence_score": 0.82,
        "satisfaction_score": 65.0,
        "satisfaction_level": "Average",
        "detected_issues": ["Cluttered UI"]
    },
    {
        "review_id": "rev-004",
        "customer_name": "David Miller",
        "product_category": "Electronics",
        "review_text": "Screen resolution is vibrant and touch response is super smooth. Shipping arrived two days earlier than scheduled!",
        "rating": 5,
        "created_at": "2026-07-22",
        "sentiment": "POSITIVE",
        "confidence_score": 0.96,
        "satisfaction_score": 92.0,
        "satisfaction_level": "Excellent",
        "detected_issues": []
    },
    {
        "review_id": "rev-005",
        "customer_name": "Elena Rostova",
        "product_category": "Accessories",
        "review_text": "Product stopped functioning after two weeks. Requested a replacement but refund processing is extremely tedious.",
        "rating": 1,
        "created_at": "2026-07-25",
        "sentiment": "NEGATIVE",
        "confidence_score": 0.94,
        "satisfaction_score": 25.0,
        "satisfaction_level": "Poor",
        "detected_issues": ["Defective Product", "Tedious Refund Process"]
    },
    {
        "review_id": "rev-006",
        "customer_name": "James Wilson",
        "product_category": "Audio Gear",
        "review_text": "Incredible sound quality and deep bass! Best wireless earbuds I have purchased this year.",
        "rating": 5,
        "created_at": "2026-07-28",
        "sentiment": "POSITIVE",
        "confidence_score": 0.99,
        "satisfaction_score": 98.0,
        "satisfaction_level": "Excellent",
        "detected_issues": []
    }
]

from decimal import Decimal

def _convert_decimals(obj: Any) -> Any:
    """Recursively converts DynamoDB Decimal values to Python int/float."""
    if isinstance(obj, list):
        return [_convert_decimals(i) for i in obj]
    elif isinstance(obj, dict):
        return {k: _convert_decimals(v) for k, v in obj.items()}
    elif isinstance(obj, Decimal):
        if obj % 1 == 0:
            return int(obj)
        else:
            return float(obj)
    return obj

def _convert_floats_to_decimals(obj: Any) -> Any:
    """Recursively converts Python float values to Decimal for DynamoDB put_item."""
    if isinstance(obj, list):
        return [_convert_floats_to_decimals(i) for i in obj]
    elif isinstance(obj, dict):
        return {k: _convert_floats_to_decimals(v) for k, v in obj.items()}
    elif isinstance(obj, float):
        return Decimal(str(obj))
    return obj

class DynamoDBService:
    def __init__(self):
        self.table_name = settings.DYNAMODB_TABLE_NAME
        self.use_aws = BOTO3_AVAILABLE and settings.has_aws_credentials and settings.APP_MODE in ["aws", "auto"]
        self.table = None
        
        if self.use_aws:
            try:
                session = settings.get_boto3_session()
                b_config = settings.get_boto3_config()
                if session:
                    dynamodb = session.resource("dynamodb", config=b_config) if b_config else session.resource("dynamodb")
                    self.table = dynamodb.Table(self.table_name)
                    self.table.load()
                else:
                    self.use_aws = False
            except Exception as e:
                print(f"[DynamoDBService] Unable to access AWS DynamoDB table '{self.table_name}': {e}. Switching to Local Storage.")
                self.use_aws = False

        self.local_db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "reviews_db.json")
        os.makedirs(os.path.dirname(self.local_db_path), exist_ok=True)
        self._init_local_db()

    def _init_local_db(self):
        if not os.path.exists(self.local_db_path):
            with open(self.local_db_path, "w", encoding="utf-8") as f:
                json.dump(INITIAL_SEED_REVIEWS, f, indent=2)

    def _load_local_db(self) -> List[Dict[str, Any]]:
        if os.path.exists(self.local_db_path):
            try:
                with open(self.local_db_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                return INITIAL_SEED_REVIEWS
        return INITIAL_SEED_REVIEWS

    def _save_local_db(self, data: List[Dict[str, Any]]):
        with open(self.local_db_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

    def save_review(self, review: Dict[str, Any]) -> Dict[str, Any]:
        """Saves or updates a single review in DynamoDB or local storage."""
        if self.use_aws and self.table:
            try:
                item_to_save = _convert_floats_to_decimals(review)
                self.table.put_item(Item=item_to_save)
                return review
            except Exception as e:
                print(f"[DynamoDBService] Error saving to DynamoDB: {e}. Switching to Local Storage.")
                self.use_aws = False
        
        # Local fallback
        reviews = self._load_local_db()
        existing_index = next((i for i, r in enumerate(reviews) if r["review_id"] == review["review_id"]), None)
        if existing_index is not None:
            reviews[existing_index] = review
        else:
            reviews.append(review)
        self._save_local_db(reviews)
        return review

    def save_reviews_batch(self, reviews: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Batch saves multiple reviews efficiently in DynamoDB or single local file write."""
        if not reviews:
            return []

        if self.use_aws and self.table:
            try:
                with self.table.batch_writer() as batch:
                    for r in reviews:
                        batch.put_item(Item=_convert_floats_to_decimals(r))
                return reviews
            except Exception as e:
                print(f"[DynamoDBService] Error batch saving to DynamoDB: {e}. Switching to Local Storage.")
                self.use_aws = False

        # Optimized local fallback: single read & single write
        all_reviews = self._load_local_db()
        existing_map = {r["review_id"]: i for i, r in enumerate(all_reviews)}
        for r in reviews:
            r_id = r.get("review_id")
            if r_id in existing_map:
                all_reviews[existing_map[r_id]] = r
            else:
                all_reviews.append(r)
        self._save_local_db(all_reviews)
        return reviews

    def get_all_reviews(self) -> List[Dict[str, Any]]:
        """Returns all reviews stored."""
        if self.use_aws and self.table:
            try:
                response = self.table.scan()
                items = response.get("Items", [])
                while "LastEvaluatedKey" in response:
                    response = self.table.scan(ExclusiveStartKey=response["LastEvaluatedKey"])
                    items.extend(response.get("Items", []))
                return _convert_decimals(items)
            except (BotoCoreError, ClientError) as e:
                print(f"[DynamoDBService] Error scanning DynamoDB: {e}")

        return self._load_local_db()

    def get_review_by_id(self, review_id: str) -> Optional[Dict[str, Any]]:
        if self.use_aws and self.table:
            try:
                res = self.table.get_item(Key={"review_id": review_id})
                item = res.get("Item")
                return _convert_decimals(item) if item else None
            except (BotoCoreError, ClientError) as e:
                print(f"[DynamoDBService] Error fetching review {review_id}: {e}")

        reviews = self._load_local_db()
        return next((r for r in reviews if r["review_id"] == review_id), None)

    def delete_review(self, review_id: str) -> bool:
        if self.use_aws and self.table:
            try:
                self.table.delete_item(Key={"review_id": review_id})
                return True
            except (BotoCoreError, ClientError) as e:
                print(f"[DynamoDBService] Error deleting from DynamoDB: {e}")

        reviews = self._load_local_db()
        filtered = [r for r in reviews if r["review_id"] != review_id]
        if len(filtered) < len(reviews):
            self._save_local_db(filtered)
            return True
        return False

dynamodb_service = DynamoDBService()

