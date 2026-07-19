import traceback

try:
    from duckduckgo_search import DDGS
    print("Testing DDGS Chat...")
    with DDGS() as ddgs:
        # models can be 'gpt-4o-mini', 'claude-3-haiku', 'llama-3-70b', 'mixtral-8x7b'
        response = ddgs.chat("Explain the concept of 'equity' to a Beginner investor in 50 words.", model='llama-3-70b')
        print("Success! DDGS Chat response:")
        print(response)
except Exception as e:
    print("DDGS Chat failed:")
    traceback.print_exc()
