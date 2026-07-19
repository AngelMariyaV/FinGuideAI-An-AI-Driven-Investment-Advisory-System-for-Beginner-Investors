import yfinance as yf
import pandas as pd
from sklearn.linear_model import LinearRegression
import numpy as np

def resolve_ticker(query):
    """
    Tries to resolve a query (like 'google' or 'apple') into a ticker symbol.
    If it's already a ticker, returns it.
    """
    query = query.upper().strip()
    if not query:
        return None
        
    # If it's a short 1-5 letter string, it's likely already a ticker
    if 1 <= len(query) <= 5 and query.isalpha():
        # Quick validation: check if yfinance can find it directly
        try:
            stock = yf.Ticker(query)
            if 'symbol' in stock.info or not stock.history(period="1d").empty:
                return query
        except:
            pass
            
    # Use yfinance search to find the ticker
    try:
        search = yf.Search(query, max_results=5)
        if search.quotes:
            return search.quotes[0]['symbol']
    except Exception as e:
        print(f"Search error for {query}: {e}")
        
    return query # Fallback to original

def predict_trend(ticker):
    """
    Fetches 6 months of historical data for the ticker and uses a simple
    Linear Regression model to predict the general trend direction.
    """
    try:
        stock = yf.Ticker(ticker)
        df = stock.history(period="6mo")
        
        if df.empty:
            return {"error": "No data found"}
            
        # Prepare data for simple linear regression
        # X = days since start, y = Close price
        df['Day'] = np.arange(len(df))
        X = df[['Day']]
        y = df['Close']
        
        model = LinearRegression()
        model.fit(X, y)
        
        slope = model.coef_[0]
        
        # Simple Logic: Positive slope = Upward trend, Negative slope = Downward trend
        trend = "Upward" if slope > 0 else "Downward"
        
        # Calculate a simple risk metric based on volatility (standard deviation of daily returns)
        df['Daily_Return'] = df['Close'].pct_change()
        volatility = df['Daily_Return'].std() * np.sqrt(252) # Annualized volatility
        
        if volatility < 0.2:
            risk = "Low"
        elif volatility < 0.4:
            risk = "Medium"
        else:
            risk = "High"
            
        return {
            "trend": trend,
            "risk_level": risk,
            "slope": round(slope, 4),
            "volatility": round(volatility, 4),
            "current_price": round(df['Close'].iloc[-1], 2)
        }
    except Exception as e:
        return {"error": str(e)}

def get_stock_data(ticker, period="1mo"):
    """
    Fetches historical stock data to display in the frontend chart.
    """
    try:
        stock = yf.Ticker(ticker)
        df = stock.history(period=period)
        
        if df.empty:
            return []
            
        data = []
        for index, row in df.iterrows():
            data.append({
                "date": index.strftime('%Y-%m-%d'),
                "price": round(row['Close'], 2)
            })
            
        return data
    except Exception as e:
        return []
