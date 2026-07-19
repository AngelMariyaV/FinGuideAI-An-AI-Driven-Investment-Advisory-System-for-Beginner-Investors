import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ml.chatbot import get_chatbot_response

prompt = 'Act as an expert financial educator. Explain the financial concept of "what is equity" to a Beginner investor. Your response must be exactly around 50 words in total. Provide a clear plain-English definition and a completely unique, creative real-world example. Make this explanation fresh and different from standard textbook answers.'
print("Querying chatbot with prompt:")
print(prompt)
print("----------------------------------------")
res = get_chatbot_response(prompt)
print("Response:")
print(res)
