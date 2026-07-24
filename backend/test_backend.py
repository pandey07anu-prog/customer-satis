import sys
import os
import json

# Ensure app is in path
sys.path.insert(0, os.path.dirname(__file__))

try:
    from fastapi.testclient import TestClient
    from app.main import app

    client = TestClient(app)

    print("==================================================")
    print(" SatisAI Backend AWS Integration Automated Tests")
    print("==================================================")

    print("\n[1/7] Testing GET / (Health Check & AWS Config Status)...")
    res = client.get("/")
    assert res.status_code == 200, f"Root failed: {res.text}"
    root_data = res.json()
    print("      Root response:", root_data)
    print(f"      AWS Credentials Configured: {root_data.get('aws_credentials_configured')}")

    print("\n[2/7] Testing GET /dashboard (Metrics Aggregation)...")
    res = client.get("/dashboard")
    assert res.status_code == 200, f"Dashboard failed: {res.text}"
    metrics = res.json()
    print(f"      Total reviews: {metrics['total_reviews']}, Avg Satisfaction Score: {metrics['average_satisfaction_score']}")

    print("\n[3/7] Testing GET /reviews (Filtered Reviews Listing)...")
    res = client.get("/reviews")
    assert res.status_code == 200, f"Reviews failed: {res.text}"
    reviews = res.json()
    print(f"      Loaded {len(reviews)} reviews.")

    print("\n[4/7] Testing POST /upload (S3 Upload & Comprehend Processing)...")
    sample_csv_content = b"customer_name,product_category,review_text,rating\nJohn Doe,Electronics,The display screen quality is fantastic and battery lasts long.,5\nJane Smith,Audio Gear,Ear pads press uncomfortably hard during long sessions.,2\n"
    files = {"file": ("test_upload_reviews.csv", sample_csv_content, "text/csv")}
    res = client.post("/upload", files=files)
    assert res.status_code == 200, f"Upload failed: {res.text}"
    upload_res = res.json()
    print(f"      Uploaded file: {upload_res['file_name']}, S3 Path: {upload_res['s3_path']}, Extracted: {upload_res['reviews_extracted']} reviews")

    print("\n[5/7] Testing POST /analyse (Re-analyse Trigger)...")
    res = client.post("/analyse", json={})
    assert res.status_code == 200, f"Analyse failed: {res.text}"
    analyse_res = res.json()
    print(f"      Analyzed {analyse_res['analyzed_count']} reviews.")

    print("\n[6/7] Testing GET /recommendations (Bedrock AI Recommendations)...")
    res = client.get("/recommendations")
    assert res.status_code == 200, f"Recommendations failed: {res.text}"
    recs = res.json()
    print(f"      Business insights count: {len(recs['business_insights'])}")

    print("\n[7/7] Testing POST /ask-ai (Bedrock Ask AI Conversational Search)...")
    res = client.post("/ask-ai", json={"question": "What are the primary customer complaints regarding comfort?"})
    assert res.status_code == 200, f"Ask AI failed: {res.text}"
    answer = res.json()
    print(f"      Ask AI Answer: {answer['answer'][:120]}...")

    print("\n==================================================")
    print(" ALL BACKEND AWS INTEGRATION TESTS PASSED CLEANLY!")
    print("==================================================")

except Exception as e:
    print(f"\nTest Execution Failed: {e}")
    sys.exit(1)
