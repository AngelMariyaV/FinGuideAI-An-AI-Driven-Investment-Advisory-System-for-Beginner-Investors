import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from duckduckgo_search import DDGS
    print("duckduckgo_search imported successfully")
except ImportError as e:
    print(f"Failed to import duckduckgo_search: {e}")
    sys.exit(1)

try:
    with DDGS() as ddgs:
        print("Querying DuckDuckGo Chat...")
        # Models can be "gpt-4o-mini", "llama-3-70b", "mixtral-8x7b", "claude-3-haiku"
        # Let's try llama-3-70b
        response = ddgs.chat("What is equity? Explain simply in 50 words.", model="llama-3-70b")
        print("Success! Response:")
        print(response)
except Exception as e:
    print(f"Error querying DuckDuckGo Chat: {e}")
