# University AWS Course Project Presentation
## Project Title: AI-Driven Predictive Customer Satisfaction & Personalized Recommendations

---

### Slide 1: Executive Project Summary
* **Project Name:** AI-Driven Predictive Customer Satisfaction & Personalized Recommendations
* **Core Objective:** Build an enterprise-grade cloud web application that automates customer feedback analysis, predicts satisfaction scores, extracts actionable complaint categories, and leverages Generative AI (Amazon Bedrock) for strategic business recommendations.
* **Technology Stack:** React.js, Tailwind CSS, Recharts, Python FastAPI, AWS Lambda, API Gateway, Amazon Bedrock, Amazon Comprehend, Amazon DynamoDB, Amazon S3.

---

### Slide 2: Problem Statement
* **Manual Feedback Bottlenecks:** E-commerce and enterprise platforms receive thousands of unstructured customer reviews daily across CSVs, support tickets, and web forms.
* **Delayed Actionable Insights:** Processing feedback manually takes weeks, leading to unaddressed negative customer experiences and churn.
* **Superficial Sentiment Metrics:** Simple star ratings fail to pinpoint root causes (e.g., refund delays, cushion pressure, app UI bugs).
* **Lack of Executive Action Plans:** Management lacks automated toolings that translate raw customer complaints into prioritized strategic action items.

---

### Slide 3: Proposed Cloud AI Solution
* **Automated File Ingestion:** Ingest CSV, Excel, and text datasets directly into Amazon S3 and DynamoDB with zero manual database mapping.
* **Dual NLP Sentiment & Satisfaction Engine:** Combines Amazon Comprehend for sentiment detection with a predictive mathematical model calculating Satisfaction Scores (0–100) and Levels (Excellent, Good, Average, Poor).
* **Generative AI Recommendations (Amazon Bedrock):** Uses Claude 3 LLM on Bedrock to automatically synthesize business insights, product strengths, common complaints, and prioritized action plans.
* **Ask AI Natural Language Assistant:** Conversational chat interface enabling executives to query customer feedback using natural language prompts.
* **Real-time Analytics & Admin Operations Panel:** Visual charts (Pie, Bar, Line) with complete CRUD, filtering, search, and CSV export capabilities.

---

### Slide 4: AWS Cloud Services Architecture

```
User (Browser) ──► React Frontend ──► API Gateway ──► AWS Lambda (FastAPI)
                                                           │
                                  ┌────────────────────────┼────────────────────────┐
                                  ▼                        ▼                        ▼
                             Amazon S3             Amazon DynamoDB          Amazon Comprehend
                          (Upload Files)           (Review Records)       (Sentiment Analysis)
                                                           │
                                                           ▼
                                                    Amazon Bedrock
                                                  (LLM Insights & QA)
```

---

### Slide 5: Key Business Value & Impact
1. **95% Reduction in Insight Turnaround Time:** Synthesizes thousands of customer reviews in seconds instead of weeks.
2. **Predictive Churn Prevention:** Early detection of negative sentiment trends enables proactive customer support interventions.
3. **Data-Driven Executive Action:** Automatically generated priority action matrices (High/Medium/Low) guide engineering and management roadmaps.
4. **Serverless Cost Efficiency:** AWS Lambda, DynamoDB Pay-per-request, and S3 ensure near-zero idle cost footprint.

---

### Slide 6: Future Scope & Enhancements
* **Multi-lingual Comprehend Support:** Auto-translation of international customer reviews into English before sentiment analysis.
* **Real-time Webhook & Social Media Ingestion:** Integrating Twitter/X and Google Reviews APIs for continuous automated feedback streaming.
* **Omnichannel Notification System:** AWS SNS alerts sent directly to product managers when high-priority negative sentiment spikes occur.
