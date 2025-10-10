from flask import Flask
from flask_cors import CORS
from .config import Config
from .models import db
from .api import api_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    db.init_app(app)
    CORS(app)
    
    app.register_blueprint(api_bp, url_prefix='/api')
    
    @app.route("/")
    def home():
        return "Hello I Am Here!"
    
    @app.route("/whois/<name>")
    def whois(name):
        return "Hello, " + name + ", that is your name!"
    
    with app.app_context():
        db.create_all()
    
    return app