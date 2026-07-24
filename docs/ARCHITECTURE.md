# AWS System Architecture & Technical Specifications

## Project Overview
**Title:** AI-Driven Predictive Customer Satisfaction and Personalized Recommendations  
**Target Platform:** Amazon Web Services (AWS) Serverless Architecture  

---

## High-Level Architecture Diagram

```mermaid
graph TD
    User["👤 User (Web Browser / Client)"]
    
    subgraph Frontend_Layer ["Frontend Layer"]
        ReactUI["React.js + Tailwind CSS UI"]
    end
    
    subgraph Serverless_Gateway ["Serverless Entry & API Gateway"]
        APIGateway["AWS API Gateway (REST Endpoints)"]
    end
    
    subgraph Compute_Layer ["Compute Layer"]
        Lambda["AWS Lambda (Mangum Adapter + Python FastAPI)"]
    end
    
    subgraph Intelligence_Services ["AI & Analytics Services"]
        Comprehend["Amazon Comprehend (Sentiment & NLP)"]
        Bedrock["Amazon Bedrock (Claude 3 / LLM Insights & Ask AI)"]
    end
    
    subgraph Data_Storage ["Cloud Persistence Layer"]
        S3["Amazon S3 (Raw Reviews: CSV, Excel, TXT)"]
        DynamoDB["Amazon DynamoDB (Structured Review Records)"]
    end

    User -->|HTTPS| ReactUI
    ReactUI -->|REST API Calls| APIGateway
    APIGateway -->|Event Proxy| Lambda
    Lambda -->|Store Raw Files| S3
    Lambda -->|Save / Query Metadata| DynamoDB
    Lambda -->|Detect Sentiment| Comprehend
    Lambda -->|Generate Insights & Chat| Bedrock
```

---

## AWS Services Integration Matrix

| AWS Service | Component Role | Technical Configuration |
| :--- | :--- | :--- |
| **AWS Lambda** | Serverless Backend Compute | Python 3.11 Runtime, Mangum ASGI handler adapter for FastAPI |
| **Amazon API Gateway** | Managed REST API Gateway | HTTP Proxy Integration `/{proxy+}`, CORS enabled |
| **Amazon Bedrock** | Generative AI & Natural Language QA | Anthropic Claude 3 Haiku model (`anthropic.claude-3-haiku-20240307-v1:0`) |
| **Amazon Comprehend** | Natural Language Processing (NLP) | Multi-class sentiment detection (`detect_sentiment`), confidence scoring |
| **Amazon DynamoDB** | NoSQL Data Store | Partition Key: `review_id` (String), GSI on `sentiment` & `created_at` |
| **Amazon S3** | Object Storage Bucket | Secure storage bucket for raw CSV, XLSX, and TXT upload archives |

---

## Data Processing Pipeline

1. **Ingestion:** User uploads a review dataset file (CSV/Excel/TXT) via the React UI.
2. **Archival:** The file is streamed to Amazon S3 via `boto3`.
3. **Parsing & NLP Analysis:** FastAPI extracts review entries and invokes Amazon Comprehend to calculate sentiment (Positive/Negative/Neutral) and confidence score.
4. **Predictive Satisfaction Scoring:** The system executes the predictive algorithm combining rating contribution (50%) and sentiment contribution (50%) to yield a satisfaction score (0-100) and satisfaction level (Excellent/Good/Average/Poor).
5. **Persistence:** Complete review objects with detected issue tags are written to Amazon DynamoDB.
6. **Generative Recommendations:** Amazon Bedrock evaluates aggregated metrics to produce business insights, common complaints, strengths, and prioritized action plans.
7. **Interactive Querying:** The Ask AI chat assistant passes natural language questions to Amazon Bedrock for contextual answers.
