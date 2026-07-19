import traceback
from app import create_app
from models import db, User

try:
    app = create_app()
    with app.app_context():
        # this will just test if db works
        u = User.query.first()
        print('User:', u)
except Exception as e:
    traceback.print_exc()
