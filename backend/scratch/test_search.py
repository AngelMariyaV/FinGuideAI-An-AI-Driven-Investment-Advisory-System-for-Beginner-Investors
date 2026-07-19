import yfinance as yf

queries = ["google", "apple", "tata", "tesla", "microsoft"]
for q in queries:
    try:
        search = yf.Search(q, max_results=5)
        if search.quotes:
            print(f"Query: {q} -> Resolved: {search.quotes[0]['symbol']}")
        else:
            print(f"Query: {q} -> No results")
    except Exception as e:
        print(f"Error searching {q}: {e}")
