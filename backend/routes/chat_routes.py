from flask import Blueprint, request, jsonify
from ml.chatbot import get_chatbot_response

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/', methods=['POST'])
def chat():
    data = request.get_json()
    user_message = data.get('message', '')
    
    if not user_message:
        return jsonify({'error': 'Message is required'}), 400
        
    bot_reply = get_chatbot_response(user_message)
    
    return jsonify({'reply': bot_reply}), 200
