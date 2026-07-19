from flask import Blueprint, render_template

view_bp = Blueprint('views', __name__)

@view_bp.route('/')
def landing():
    return render_template('landing.html')

@view_bp.route('/login')
def login():
    return render_template('login.html')

@view_bp.route('/register')
def register():
    return render_template('register.html')

@view_bp.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')
