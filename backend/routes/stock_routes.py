from flask import Blueprint, jsonify
from ml.predictor import predict_trend, get_stock_data, resolve_ticker

stock_bp = Blueprint('stocks', __name__)

@stock_bp.route('/<ticker_query>/history', methods=['GET'])
def history(ticker_query):
    ticker = resolve_ticker(ticker_query)
    data = get_stock_data(ticker, period="1y")
    return jsonify({'ticker': ticker, 'history': data, 'original_query': ticker_query}), 200

@stock_bp.route('/<ticker_query>/predict', methods=['GET'])
def predict(ticker_query):
    ticker = resolve_ticker(ticker_query)
    insight = predict_trend(ticker)
    if "error" in insight:
        return jsonify(insight), 400
    return jsonify({'ticker': ticker, 'insight': insight, 'original_query': ticker_query}), 200

from flask_jwt_extended import jwt_required, get_jwt_identity
from models import User

@stock_bp.route('/recommendations', methods=['GET'])
@jwt_required()
def recommendations():
    import json
    from ml.chatbot import get_chatbot_response
    
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    risk_level = user.risk_profile if user else "Unknown"
    
    # 1. Try to fetch dynamic AI recommendations first
    if user:
        try:
            age = user.age or "Not specified"
            savings_goal = user.savings_goal or 0.0
            current_savings = user.current_savings or 0.0
            risk_profile = user.risk_profile or "Medium"
            experience = user.investing_experience or "Beginner"
            goals = user.investment_goals or "Not specified"
            horizon = user.investment_horizon or "Not specified"
            
            prompt = (
                f"Act as a professional financial advisor. Generate a personalized investment recommendation in JSON format for a user with the following profile:\n"
                f"- Age: {age}\n"
                f"- Risk Profile: {risk_profile}\n"
                f"- Investing Experience: {experience}\n"
                f"- Monthly Savings/Current Savings: ${current_savings} (Goal: ${savings_goal})\n"
                f"- Investment Goals: {goals}\n"
                f"- Investment Horizon: {horizon}\n\n"
                f"Recommend exactly 3 specific real-world investment assets (stocks, bonds, or ETFs) that align with their profile.\n"
                f"Your response must be a raw JSON array of objects. Each object must have these exact keys:\n"
                f"  'ticker': the stock/ETF ticker symbol (e.g. 'AAPL', 'VOO', 'BND')\n"
                f"  'name': the full name of the asset\n"
                f"  'reason': a brief explanation of why this asset suits their profile (under 20 words).\n\n"
                f"IMPORTANT: Return ONLY the raw JSON array. Do not include markdown code block formatting (such as ```json) or any conversational text. Simply return the brackets and brackets contents."
            )
            
            print(f"Requesting AI recommendations for user {user.username}...")
            ai_response = get_chatbot_response(prompt)
            
            # Clean markdown wrappers if any
            cleaned_response = ai_response.strip()
            if cleaned_response.startswith("```json"):
                cleaned_response = cleaned_response[7:]
            elif cleaned_response.startswith("```"):
                cleaned_response = cleaned_response[3:]
            if cleaned_response.endswith("```"):
                cleaned_response = cleaned_response[:-3]
            cleaned_response = cleaned_response.strip()
            
            recs = json.loads(cleaned_response)
            if isinstance(recs, list) and len(recs) > 0:
                validated_recs = []
                for item in recs[:3]:
                    if 'ticker' in item and 'name' in item and 'reason' in item:
                        validated_recs.append({
                            'ticker': str(item['ticker']).upper(),
                            'name': str(item['name']),
                            'reason': str(item['reason'])
                        })
                if len(validated_recs) > 0:
                    print("Successfully parsed and returned dynamic AI recommendations.")
                    return jsonify(validated_recs), 200
        except Exception as e:
            print(f"Failed to generate AI recommendations: {e}. Falling back to rule-based engine.")

    # 2. Rule-based static engine fallback
    if risk_level == "High":
        recs = [
            {"ticker": "TSLA", "name": "Tesla Inc.", "reason": "High growth potential, suits your high risk tolerance."},
            {"ticker": "NVDA", "name": "NVIDIA Corp.", "reason": "Volatile but historically high returns in tech."},
            {"ticker": "QQQ", "name": "Invesco QQQ Trust", "reason": "Tech-heavy ETF for aggressive growth."}
        ]
    elif risk_level == "Low":
        recs = [
            {"ticker": "BND", "name": "Vanguard Total Bond ETF", "reason": "Very low risk, stable bond returns."},
            {"ticker": "PG", "name": "Procter & Gamble", "reason": "Stable consumer goods company, low volatility."},
            {"ticker": "JNJ", "name": "Johnson & Johnson", "reason": "Healthcare giant with consistent dividends."}
        ]
    else: # Medium or Unknown
        recs = [
            {"ticker": "AAPL", "name": "Apple Inc.", "reason": "Stable tech giant, consistent growth, low-medium risk."},
            {"ticker": "VOO", "name": "Vanguard S&P 500 ETF", "reason": "Tracks top 500 US companies. Ideal for beginners."},
            {"ticker": "MSFT", "name": "Microsoft Corp.", "reason": "Strong market position, steady dividends."}
        ]
        
    return jsonify(recs), 200
