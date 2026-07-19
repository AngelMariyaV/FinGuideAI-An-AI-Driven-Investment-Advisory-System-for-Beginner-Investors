import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import g4f
from g4f.Provider import OpenRouterFree

try:
    print("Querying OpenRouterFree with llama-3.3-70b-instruct:free...")
    response = g4f.ChatCompletion.create(
        model="meta-llama/llama-3.3-70b-instruct:free",
        messages=[{"role": "user", "content": "Explain equity in 10 words."}],
        provider=OpenRouterFree,
        timeout=15
    )
    print("Success! Response:")
    print(response)
except Exception as e:
    print("Failed:", e)
