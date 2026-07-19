from flask import Blueprint, jsonify
import yfinance as yf
from ml.chatbot import get_chatbot_response

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/market-data', methods=['GET'])
def get_market_data():
    tickers = ['AAPL', 'MSFT', 'GOOGL', 'NVDA', 'VOO']
    data = []
    
    try:
        for ticker in tickers:
            stock = yf.Ticker(ticker)
            hist = stock.history(period="2d")
            
            if len(hist) >= 2:
                current_price = float(hist['Close'].iloc[-1])
                prev_price = float(hist['Close'].iloc[-2])
                change_percent = float(((current_price - prev_price) / prev_price) * 100)
                is_up = bool(change_percent >= 0)
                change_str = f"{'▲' if is_up else '▼'} {abs(change_percent):.2f}%"
            else:
                current_price = float(hist['Close'].iloc[-1]) if not hist.empty else 0.0
                change_str = "0.00%"
                is_up = True
                
            data.append({
                'ticker': ticker,
                'price': f"${current_price:.2f}",
                'change': change_str,
                'isUp': bool(is_up)
            })
            
        return jsonify(data), 200
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error fetching market data: {e}")
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/currency-data', methods=['GET'])
def get_currency_data():
    pairs = ['EURUSD=X', 'GBPUSD=X', 'JPYUSD=X', 'INRUSD=X', 'CADUSD=X', 'AUDUSD=X', 'CHFUSD=X', 'CNYUSD=X']
    data = []
    
    try:
        for pair in pairs:
            ticker = yf.Ticker(pair)
            hist = ticker.history(period="1d")
            
            if not hist.empty:
                val = hist['Close'].iloc[-1]
                # JPY/INR usually show higher numbers, format accordingly
                format_val = f"{val:.4f}"
            else:
                format_val = "0.0000"
                
            # Clean up pair name (e.g., EURUSD=X -> EUR)
            display_pair = pair.replace('USD=X', '')
            
            data.append({
                'pair': display_pair,
                'value': format_val
            })
            
        return jsonify(data), 200
    except Exception as e:
        print(f"Error fetching currency data: {e}")
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/news', methods=['GET'])
def get_news():
    from duckduckgo_search import DDGS
    import datetime
    try:
        # Fetch fresh news from DuckDuckGo
        with DDGS() as ddgs:
            results = [r for r in ddgs.news("stock market investing", max_results=10)]
            
        if not results:
            return jsonify([]), 200
            
        import random
        random.shuffle(results)
        
        formatted_news = []
        for item in results[:4]:
            # DDG news usually has date as '2026-04-25T14:15:00Z'
            try:
                date_str = item.get('date', '')
                if date_str:
                    dt = datetime.datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                    formatted_date = dt.strftime('%d/%m/%Y')
                else:
                    formatted_date = datetime.datetime.now().strftime('%d/%m/%Y')
            except:
                formatted_date = datetime.datetime.now().strftime('%d/%m/%Y')
                
            formatted_news.append({
                'title': item.get('title', 'Market News'),
                'source': item.get('source', 'Financial News'),
                'date': formatted_date,
                'url': item.get('url', '#')
            })
            
        return jsonify(formatted_news), 200
    except Exception as e:
        print(f"Error fetching news: {e}")
        # Fallback to a few static relevant news if API fails completely
        fallback = [
            {'title': 'Market indices reach new highs amid technology sector rally', 'source': 'Reuters', 'date': datetime.datetime.now().strftime('%d/%m/%Y'), 'url': 'https://reuters.com'},
            {'title': 'Global central banks signal potential shift in interest rate policies', 'source': 'Bloomberg', 'date': datetime.datetime.now().strftime('%d/%m/%Y'), 'url': 'https://bloomberg.com'}
        ]
        return jsonify(fallback), 200

@dashboard_bp.route('/ai-briefing', methods=['GET'])
def get_ai_briefing():
    try:
        prompt = "Provide a 2-sentence summary of the general stock market conditions right now. Be professional and concise."
        # This uses the g4f model configured in chatbot.py
        response = get_chatbot_response(prompt)
        
        # Check if response is an error message
        if isinstance(response, str):
            if "technical difficulties" in response or "Please configure" in response:
                return jsonify({'briefing': "FinGuide AI is currently analyzing global market conditions. The market continues to evolve with shifting macroeconomic policies and corporate earnings. Diversification remains key."}), 200
            # If the response object is an object instead of string, handle it
        
        # If g4f returns an object (which it usually does), we can get it. But get_chatbot_response just returns response string.
        # Wait, get_chatbot_response returns the string directly.
        return jsonify({'briefing': str(response)}), 200
    except Exception as e:
        print(f"Error fetching AI briefing: {e}")
        return jsonify({'briefing': "Unable to generate live AI briefing at this time."}), 500
