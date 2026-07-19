from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    
    # Financial Profile
    savings_goal = db.Column(db.Float, default=0.0)
    current_savings = db.Column(db.Float, default=0.0)
    risk_profile = db.Column(db.String(20), default='Unknown') # Low, Medium, High

    # Personal & Investment Details
    name = db.Column(db.String(80), nullable=True)
    age = db.Column(db.Integer, nullable=True)
    investing_experience = db.Column(db.String(20), default='Beginner')
    investment_goals = db.Column(db.String(256), default='') # Comma separated
    investment_horizon = db.Column(db.String(50), default='')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'savings_goal': self.savings_goal,
            'current_savings': self.current_savings,
            'risk_profile': self.risk_profile,
            'name': self.name,
            'age': self.age,
            'investing_experience': self.investing_experience,
            'investment_goals': self.investment_goals,
            'investment_horizon': self.investment_horizon
        }