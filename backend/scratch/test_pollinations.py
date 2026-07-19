import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ml.chatbot import call_pollinations_api

try:
    print("Querying Pollinations AI...")
    response = call_pollinations_api("You are a financial advisor.", "What is equity? Explain in 50 words.")
    print("Success! Response:")
    print(response)
except Exception as e:
    print(f"Error querying Pollinations AI: {e}")
