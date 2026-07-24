import re
from typing import Dict, Any, Tuple, List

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

class ComprehendService:
    def __init__(self):
        self.use_aws = BOTO3_AVAILABLE and settings.has_aws_credentials and settings.APP_MODE in ["aws", "auto"]
        self.comprehend_client = None

        if self.use_aws:
            try:
                session = settings.get_boto3_session()
                b_config = settings.get_boto3_config()
                if session:
                    self.comprehend_client = session.client("comprehend", config=b_config) if b_config else session.client("comprehend")
                else:
                    self.use_aws = False
            except Exception as e:
                print(f"[ComprehendService] Unable to initialize AWS Comprehend client: {e}. Using local NLP engine.")
                self.use_aws = False

        self.negative_keywords = {
            "Battery Life": ["battery", "charge", "power", "drains"],
            "Customer Support": ["support", "service", "helpdesk", "representative", "call center"],
            "Shipping & Delivery": ["shipping", "delivery", "late", "delayed", "package", "arrived late"],
            "Refund & Return": ["refund", "return", "tedious", "exchange", "money back"],
            "Comfort & Ergonomics": ["comfort", "uncomfortable", "cushion", "pain", "fit", "heavy"],
            "Product Quality": ["broken", "defective", "stopped working", "damage", "faulty", "cheap"],
            "UI & Software": ["cluttered", "bug", "crash", "glitch", "app", "ui", "software", "slow"]
        }

    def detect_sentiment_aws(self, text: str) -> Tuple[str, float]:
        """Calls AWS Comprehend detect_sentiment API."""
        if not self.use_aws or not self.comprehend_client:
            return self._detect_sentiment_local(text)
        try:
            response = self.comprehend_client.detect_sentiment(
                Text=text[:5000],  # Comprehend max limit
                LanguageCode="en"
            )
            sentiment = response.get("Sentiment", "NEUTRAL").upper()
            scores = response.get("SentimentScore", {})
            confidence = float(scores.get(sentiment.capitalize(), 0.85))
            return sentiment, round(confidence, 2)
        except Exception as e:
            print(f"[ComprehendService] AWS Comprehend API call failed: {e}. Switching to local analyzer.")
            self.use_aws = False
            return self._detect_sentiment_local(text)

    def batch_detect_sentiment_aws(self, text_list: List[str]) -> List[Tuple[str, float]]:
        """Calls AWS Comprehend batch_detect_sentiment API (up to 25 documents per batch)."""
        if not text_list:
            return []
        if not self.use_aws or not self.comprehend_client:
            return [self._detect_sentiment_local(t) for t in text_list]
        try:
            truncated_texts = [t[:5000] for t in text_list]
            response = self.comprehend_client.batch_detect_sentiment(
                TextList=truncated_texts,
                LanguageCode="en"
            )
            results = [("NEUTRAL", 0.80)] * len(text_list)
            for res in response.get("ResultList", []):
                idx = res.get("Index", 0)
                sentiment = res.get("Sentiment", "NEUTRAL").upper()
                scores = res.get("SentimentScore", {})
                confidence = float(scores.get(sentiment.capitalize(), 0.85))
                results[idx] = (sentiment, round(confidence, 2))
            return results
        except Exception as e:
            print(f"[ComprehendService] Batch Comprehend sentiment failed: {e}. Switching to local analyzer.")
            self.use_aws = False
            return [self._detect_sentiment_local(t) for t in text_list]


    def _detect_sentiment_local(self, text: str) -> Tuple[str, float]:
        """Local lexicon & rule-based sentiment detector fallback."""
        lower_text = text.lower()
        pos_words = ["great", "excellent", "phenomenal", "awesome", "good", "love", "fast", "best", "recommend", "smooth", "vibrant", "wonderful", "happy"]
        neg_words = ["bad", "poor", "uncomfortable", "slow", "broken", "defective", "tedious", "worst", "hate", "issue", "hard", "cluttered", "terrible", "disappointed"]

        pos_count = sum(1 for w in pos_words if w in lower_text)
        neg_count = sum(1 for w in neg_words if w in lower_text)

        if pos_count > neg_count:
            confidence = min(0.99, 0.75 + (pos_count * 0.05))
            return "POSITIVE", round(confidence, 2)
        elif neg_count > pos_count:
            confidence = min(0.99, 0.75 + (neg_count * 0.05))
            return "NEGATIVE", round(confidence, 2)
        else:
            return "NEUTRAL", 0.80

    def analyze_review(self, text: str, rating: int = 5) -> Dict[str, Any]:
        """
        Analyzes review text using AWS Comprehend (or local engine), calculates
        predictive satisfaction score, satisfaction level, and detects issue categories.
        """
        if self.use_aws and self.comprehend_client:
            sentiment, confidence = self.detect_sentiment_aws(text)
        else:
            sentiment, confidence = self._detect_sentiment_local(text)

        # Satisfaction Score Calculation
        # Rating contribution: (rating / 5) * 50
        rating_score = (rating / 5.0) * 50.0

        # Sentiment contribution: POSITIVE=50, NEUTRAL=30, NEGATIVE=10
        if sentiment == "POSITIVE":
            sentiment_score = 50.0
        elif sentiment == "NEUTRAL":
            sentiment_score = 30.0
        else:
            sentiment_score = 10.0

        total_satisfaction = round(rating_score + sentiment_score, 1)

        # Satisfaction Level Classification
        if total_satisfaction >= 85.0:
            level = "Excellent"
        elif total_satisfaction >= 70.0:
            level = "Good"
        elif total_satisfaction >= 50.0:
            level = "Average"
        else:
            level = "Poor"

        # Extract issue categories if review sentiment is Negative/Neutral or rating <= 3
        detected_issues: List[str] = []
        if sentiment in ["NEGATIVE", "NEUTRAL"] or rating <= 3:
            lower_text = text.lower()
            for cat, keywords in self.negative_keywords.items():
                if any(kw in lower_text for kw in keywords):
                    detected_issues.append(cat)

        return {
            "sentiment": sentiment,
            "confidence_score": confidence,
            "satisfaction_score": total_satisfaction,
            "satisfaction_level": level,
            "detected_issues": detected_issues
        }

comprehend_service = ComprehendService()
