import sys
sys.path.append('.')
from ml.mock_responses import generate_fallback_financial_response

print("--- Testing Reverse Repo Rate matching ---")
res1 = generate_fallback_financial_response("What is reverse repo rate?")
print("reverse repo rate response:\n", res1)

print("\n--- Testing Repo Rate matching ---")
res2 = generate_fallback_financial_response("What is repo rate?")
print("repo rate response:\n", res2)

print("\n--- Testing Equity matching ---")
res3 = generate_fallback_financial_response("what is equity")
print("equity response:\n", res3)
