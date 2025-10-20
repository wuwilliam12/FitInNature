from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from .config import Config
from .db import db
from .api import api_bp
from .auth import auth_bp
import logging
from flask_migrate import Migrate

# Enable logging
logging.basicConfig(level=logging.DEBUG)

# Enable JWT tokens for auth
jwt = JWTManager()

def create_app():
    print("Creating Flask app...")
    app = Flask(__name__)
    app.config["JSON_SORT_KEYS"] = False
    app.config.from_object(Config)

    print("Initializing database...")
    db.init_app(app)
    CORS(app)

    print("Registering API blueprint...")
    app.register_blueprint(api_bp, url_prefix='/api')
    print("API blueprint registered successfully")

    jwt.init_app(app)

    print("Registering Auth API blueprint...")
    app.register_blueprint(auth_bp, url_prefix='/auth')
    print("Auth API blueprint registered successfully")

    @app.route("/")
    def home():
        print("Home route called")
        return "Hello I Am Here!"

    @app.route("/whois/<name>")
    def whois(name):
        print(f"WhoIs route called with name: {name}")
        return "Hello, " + name + ", that is your name!"

    with app.app_context():
        print("Database initialized (tables should already exist)")
        #db.create_all()  # Commented out - tables should already exist in production
        print("Database initialization complete")

    # IMPORTANT: import models BEFORE initializing Migrate
    from .models import GreenSpace, VisitorCenter, ActivityEvent, User
    Migrate(app, db)   # enables `flask db ...` CLI

    print("Flask app created successfully!")
    return app