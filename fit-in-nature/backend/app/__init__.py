import logging
from datetime import timedelta

from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate

from .api import api_bp
from .auth import auth_bp
from .config import Config
from .db import db
from .relate import backfill_relationships

migrate = Migrate()

# Enable logging
logging.basicConfig(level=logging.INFO)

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
    migrate.init_app(app, db)

    print("Registering API blueprint...")
    app.register_blueprint(api_bp, url_prefix="/api")
    print("API blueprint registered successfully")

    jwt.init_app(app)

    print("Registering Auth API blueprint...")
    app.register_blueprint(auth_bp, url_prefix="/auth")
    print("Auth API blueprint registered successfully")

    @app.route("/")
    def home():
        print("Home route called")
        return "Hello I Am Here!"

    if (
        app.config.get("ENV", "").lower() != "production"
        and app.config.get("FLASK_ENV", "").lower() != "production"
    ):  # pylint: disable=line-too-long
        with app.app_context():
            print("Database initialized (tables should already exist)")
            db.create_all()  # create tables for non-seeded models
            print("Database initialization complete")

    @app.cli.command("backfill-relationships")
    def backfill_relationships_cli():
        with app.app_context():
            backfill_relationships()

    app.config["SECRET_KEY"] = "change-me"
    app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(days=7)

    print("Flask app created successfully!")
    return app
