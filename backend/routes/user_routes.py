from flask import Blueprint, request, jsonify
from models import db, User
from flask_jwt_extended import jwt_required, get_jwt_identity

user_bp = Blueprint('user', __name__)

@user_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify(user.to_dict()), 200

@user_bp.route('/update', methods=['POST'])
@jwt_required()
def update_profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User session invalid or user not found. Please log in again.'}), 404
    
    data = request.get_json()
    if 'savings_goal' in data:
        user.savings_goal = data['savings_goal']
    if 'current_savings' in data:
        user.current_savings = data['current_savings']
    if 'risk_profile' in data:
        user.risk_profile = data['risk_profile']
        
    if 'name' in data:
        user.name = data['name']
    if 'age' in data:
        user.age = data['age']
    if 'investing_experience' in data:
        user.investing_experience = data['investing_experience']
    if 'investment_goals' in data:
        user.investment_goals = data['investment_goals']
    if 'investment_horizon' in data:
        user.investment_horizon = data['investment_horizon']
        
    try:
        db.session.commit()
        return jsonify({'message': 'Profile updated successfully', 'user': user.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        print(f"Update error: {str(e)}")
        return jsonify({'error': 'Database update failed', 'details': str(e)}), 500

@user_bp.route('/risk-assessment', methods=['POST'])
@jwt_required()
def risk_assessment():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    data = request.get_json()
    score = data.get('score', 0)
    
    if score < 10:
        risk_profile = 'Low'
    elif score < 20:
        risk_profile = 'Medium'
    else:
        risk_profile = 'High'
        
    user.risk_profile = risk_profile
    db.session.commit()
    
    return jsonify({'message': 'Risk profile assessed', 'risk_profile': risk_profile}), 200
