import sys
import os

# Add parent directory to path so app modules can be imported inside AWS Lambda environment
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from mangum import Mangum
from app.main import app

# Mangum handler wraps FastAPI for AWS Lambda & API Gateway integration
handler = Mangum(app, api_gateway_base_path=None)
