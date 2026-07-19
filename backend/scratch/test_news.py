import yfinance as yf
tickers = ["SPY", "QQQ", "AAPL", "MSFT"]
all_news = []
for t in tickers:
    try:
        news = yf.Ticker(t).news
        print(f"Ticker {t}: found {len(news) if news else 0} articles")
        if news:
            all_news.extend(news)
    except Exception as e:
        print(f"Error {t}: {e}")

print(f"Total news: {len(all_news)}")
