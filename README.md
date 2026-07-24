# AI-Driven Predictive Customer Satisfaction & Personalized Recommendations

> **University AWS Course Project**  
> An enterprise-grade, cloud-native web application built with **React.js, Tailwind CSS, Recharts, Python FastAPI, AWS Lambda, API Gateway, Amazon Bedrock, Amazon Comprehend, Amazon DynamoDB, and Amazon S3**.

---

## 🌟 Key Features

1. **Executive Dashboard:** Displays total review metrics, positive/negative/neutral sentiment counts, average satisfaction score, monthly customer trend charts, top complaint categories, and recent activity.
2. **File Ingestion & Processing:** Upload CSV, Excel (`.xlsx`), or Text (`.txt`) review files. Raw uploads are stored in Amazon S3 and processed records are ingested into Amazon DynamoDB.
3. **Comprehend Sentiment Analysis:** Detects Positive, Negative, and Neutral sentiments with exact confidence scores.
4. **Predictive Customer Satisfaction Scoring:** Computes a 0–100 Satisfaction Score and classifies satisfaction levels into *Excellent*, *Good*, *Average*, and *Poor*.
5. **Generative AI Recommendations (Amazon Bedrock):** Generates executive business insights, customer improvement suggestions, common complaints, core strengths, priority action plans, and key improvements using Claude 3 on Amazon Bedrock.
6. **Ask AI Chat Interface:** Natural language conversational assistant powered by Bedrock LLM to query customer sentiment and complaints in real-time.
7. **Analytics Dashboard:** Responsive data visualizer featuring Pie Charts (Sentiment Distribution), Bar Charts (Product Category Breakdown), Line Charts (Monthly Trend), and Complaint Heatmaps built with Recharts.
8. **Admin Operations Panel:** Complete data management suite supporting search, multi-filter by category & sentiment, review deletion, custom review entry, and CSV executive report export.

---

## 🏗️ AWS Cloud Architecture

```
User (Browser)
   │
   ▼
React Frontend (Tailwind CSS + Recharts)
   │
   ▼
AWS API Gateway (REST Endpoints)
   │
   ▼
AWS Lambda (Mangum Serverless Adapter + Python FastAPI)
   │
   ├──► Amazon S3 (Raw Review File Uploads)
   ├──► Amazon DynamoDB (Review Metadata & Analysis Records)
   ├──► Amazon Comprehend (NLP Sentiment & Multi-class Confidence Scores)
   └──► Amazon Bedrock (Claude 3 LLM for Business Insights & Ask AI)
```

---

## 📂 Project Structure

```
d:\AWS\
├── frontend/                   # React.js + Vite + Tailwind CSS + Recharts + Lucide Icons
│   ├── src/
│   │   ├── components/         # Navbar, StatsCard, SentimentBadge, ReviewTable, AskAIChat
│   │   ├── pages/              # Dashboard, IngestUpload, Analytics, AIRecommendations, AdminPanel
│   │   ├── services/           # api.js (Axios API integration)
│   │   ├── App.jsx             # Root layout & tab routing
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   └── vite.config.js
├── backend/                    # Python FastAPI Backend
│   ├── app/
│   │   ├── api/                # Endpoints (/upload, /analyse, /dashboard, /reviews, /ask-ai)
│   │   ├── core/               # Settings & Configuration
│   │   ├── services/           # aws_s3.py, aws_dynamodb.py, aws_comprehend.py, aws_bedrock.py
│   │   └── main.py             # FastAPI App instance
│   ├── requirements.txt
│   ├── test_backend.py         # Verification test suite
│   └── .env                    # Environment variables
├── lambda/                     # AWS Lambda Deployment Handler
│   └── handler.py              # Mangum ASGI wrapper
├── aws/                        # Infrastructure as Code (IaC) & Deployment
│   ├── template.yaml           # AWS SAM / CloudFormation Template
│   ├── iam_policy.json         # IAM Execution Policies
│   ├── deploy.ps1              # Windows PowerShell Deployment Script
│   └── deploy.sh               # Linux/macOS Deployment Script
├── docs/                       # Project Documentation & Presentation
│   ├── ARCHITECTURE.md         # Detailed Architecture Specifications & Mermaid Diagram
│   └── PRESENTATION.md        # University Slide Deck Outline
└── README.md                   # Main Project Guide
```

---

## ⚡ Quick Start & Local Setup

### 1. Backend Setup (FastAPI)

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run FastAPI backend locally
uvicorn app.main:app --reload --port 8000
```
> The API server will start at `http://localhost:8000` with Swagger docs available at `http://localhost:8000/docs`.

### 2. Frontend Setup (React.js)

```bash
cd frontend

# Install Node dependencies
npm install

# Start Vite development server
npm run dev
```
> The frontend application will open at `http://localhost:3000`.

---

## 🔑 Environment Variables Configuration

Create a `.env` file in the `backend/` directory:

```env
# AWS Credentials (Optional for local demo mode with intelligent fallback)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key

# AWS Resources
S3_BUCKET_NAME=customer-satisfaction-reviews-bucket
DYNAMODB_TABLE_NAME=CustomerReviews

# Amazon Bedrock Settings
BEDROCK_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0

# Application Mode: auto, aws, or mock
APP_MODE=auto
```

> **Note:** When running locally without AWS credentials, the application automatically operates in **Local Intelligent Mode** with built-in NLP sentiment rules, Bedrock prompt simulation, and in-memory persistence.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/upload` | Stream review file (CSV/XLSX/TXT) to S3, parse reviews, run Comprehend & save to DynamoDB |
| `POST` | `/analyse` | Re-run sentiment analysis and satisfaction scoring on stored review records |
| `GET` | `/dashboard` | Returns summary metrics, overall status, trend lines, top issues, and recent reviews |
| `GET` | `/reviews` | Fetches reviews with support for search, category, and sentiment filters |
| `GET` | `/recommendations` | Invokes Amazon Bedrock to generate structured business recommendations and action plans |
| `POST` | `/ask-ai` | Natural language conversational Q&A endpoint powered by Amazon Bedrock |
| `DELETE` | `/review/{id}` | Removes a specific review from DynamoDB |

---

## 🚀 AWS Deployment Guide

### Deploying via AWS SAM (Serverless Application Model)

```powershell
# Windows PowerShell
.\aws\deploy.ps1
```

```bash
# Linux / macOS
chmod +x aws/deploy.sh
./aws/deploy.sh
```

---

## 📸 Screenshots Placeholder

| Dashboard View | Upload Reviews Module |
| :---: | :---: |
| *(Dashboard KPI cards, Satisfaction trends, Top complaints)* | *(S3 Drag & Drop file uploader with instant analysis)* |

| Amazon Bedrock AI Recommendations | Ask AI Chat Interface |
| :---: | :---: |
| *(Structured business insights & action matrix)* | *(Conversational query widget powered by Bedrock)* |
