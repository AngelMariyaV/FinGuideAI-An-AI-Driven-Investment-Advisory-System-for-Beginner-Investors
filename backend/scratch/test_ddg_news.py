from duckduckgo_search import DDGS

try:
    with DDGS() as ddgs:
        results = [r for r in ddgs.news("stock market", max_results=5)]
        print(f"Found {len(results)} news items")
        for r in results:
            print(f"- {r['title']} ({r['source']})")
except Exception as e:
    print(f"Error: {e}")
