import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ml.mock_responses import generate_fallback_financial_response

queries = [
    "what is equity",
    "equity",
    "what is repo rate",
    "reverse repo rate",
    "what is a stock?",
    "Should I invest more this month?",
    "Why is my portfolio down?",
    "What stocks fit low risk?",
]

for query in queries:
    res = generate_fallback_financial_response(query, "Beginner")
    print(f"Query: {query}")
    print(f"Response: {res}")
    print("----------------------------------------")
