from flask import Flask
from flask_cors import CORS
from .config import Config
from .models import db
from .api import api_bp
import logging

# Enable logging
logging.basicConfig(level=logging.DEBUG)

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    app.logger.info("Initializing database...")
    db.init_app(app)
    CORS(app)

    app.logger.info("Registering API blueprint...")
    app.register_blueprint(api_bp, url_prefix='/api')
    app.logger.info("API blueprint registered successfully")

    @app.route("/")
    def home():
        app.logger.info("Home route called")
        return "Hello I Am Here!"

    @app.route("/whois/<name>")
    def whois(name):
        app.logger.info(f"WhoIs route called with name: {name}")
        return "Hello, " + name + ", that is your name!"

    # Debug routes
    @app.route("/debug")
    def debug():
        return {
            "status": "Flask app is running",
            "database_url": app.config.get('SQLALCHEMY_DATABASE_URI', 'Not set'),
            "blueprints": list(app.blueprints.keys()),
            "routes": [str(rule) for rule in app.url_map.iter_rules()]
        }

    @app.route("/test-db")
    def test_db():
        try:
            from .models import GreenSpace
            count = GreenSpace.query.count()
            return f"Database connected! {count} greenspaces found."
        except Exception as e:
            return f"Database error: {str(e)}"

    with app.app_context():
        app.logger.info("Creating database tables...")
        db.create_all()
        app.logger.info("Database tables created")

    app.logger.info("Flask app created successfully!")
    return app