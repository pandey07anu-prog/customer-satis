from typing import List, Optional
from pydantic import BaseModel, Field

class ReviewInput(BaseModel):
    customer_name: Optional[str] = "Anonymous"
    product_category: Optional[str] = "General"
    review_text: str
    rating: Optional[int] = Field(default=5, ge=1, le=5)

class ReviewItem(BaseModel):
    review_id: str
    customer_name: str = "Anonymous"
    product_category: str = "General"
    review_text: str
    rating: int = 5
    created_at: str
    sentiment: Optional[str] = "Neutral"  # POSITIVE, NEGATIVE, NEUTRAL
    confidence_score: Optional[float] = 0.85
    satisfaction_score: Optional[float] = 75.0
    satisfaction_level: Optional[str] = "Good"  # Excellent, Good, Average, Poor
    detected_issues: Optional[List[str]] = []

class UploadResponse(BaseModel):
    message: str
    file_name: str
    s3_path: Optional[str] = None
    reviews_extracted: int
    reviews: List[ReviewItem]

class AnalyseRequest(BaseModel):
    review_ids: Optional[List[str]] = None
    reanalyse_all: bool = False

class AnalyseResponse(BaseModel):
    message: str
    analyzed_count: int
    reviews: List[ReviewItem]

class IssueSummary(BaseModel):
    category: str
    count: int

class TrendDataPoint(BaseModel):
    month: str
    average_score: float
    positive_count: int
    negative_count: int

class DashboardMetrics(BaseModel):
    total_reviews: int
    positive_reviews: int
    negative_reviews: int
    neutral_reviews: int
    average_satisfaction_score: float
    overall_status: str  # Excellent, Good, Average, Poor
    customer_trend: List[TrendDataPoint]
    top_issues: List[IssueSummary]
    recent_reviews: List[ReviewItem]

class ActionItem(BaseModel):
    priority: str  # High, Medium, Low
    title: str
    description: str

class AIRecommendations(BaseModel):
    business_insights: List[str]
    customer_improvement_suggestions: List[str]
    common_complaints: List[str]
    strengths: List[str]
    action_plan: List[ActionItem]
    priority_improvements: List[str]

class AskAIRequest(BaseModel):
    question: str
    category_filter: Optional[str] = None

class AskAIResponse(BaseModel):
    question: str
    answer: str
    key_findings: List[str]
    recommended_action: str
