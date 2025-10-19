from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta
from .models import db, User

auth_bp = Blueprint("auth", __name__)

# UNPROTECTED ROUTES--------------------------------------------

# Sign In API
@auth_bp.route("/signup", methods=["POST"])
def signup():
    user = request.get_json()
    username = user.get("username")
    password = user.get("password")

    # Validation checks
    if not username :
        return jsonify({"error": "Username is required"}), 400
    if len(username) > 64:
        return jsonify({"error": "Username too long"}), 400
    if User.query.filter_by(username=username).first():
        return jsonify({"error": "Username already exists"}), 409

    if not password:
        return jsonify({"error": "Password is required"}), 400
    if len(password) > 128:
        return jsonify({"error": "Password too long"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    # Create user
    new_user = User(username=username)
    new_user.set_password(password)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({
        "message": "User created successfully",
        "user": {"id": new_user.id, "username": new_user.username},
    }), 201

# API for logging in
@auth_bp.route("/login", methods=["POST"])
def login():
    user = request.get_json()
    username = user.get("usernameInput")
    password = user.get("passwordInput")
    remember = user.get("remember", False)

    # Validation checks
    if not username or not password:
        return jsonify({"error": "Username and or password required"}), 400

    user = db.session.query(User).filter_by(username=username).first()

    # Password matches
    if user and user.check_password(password):
        # JWT tokens
        normal_login = {"hours": 1}
        remember_login = {"days": 30}
        expires = timedelta(**remember_login) if remember else timedelta(**normal_login)
        print("Creating JWT for user id:", user.id, type(user.id))
        access_token = create_access_token(identity=str(user.id), expires_delta=expires)

        return jsonify({
            "message": "Login successful",
            "user": {"id": user.id, "username": user.username},
            "access_token": access_token
        }), 200
    else:
        return jsonify({"error": "Invalid username or password"}), 401

# PROTECTED API ROUTES -----------------------------------------------------------

# API call for current user information
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()  # Gets identity from JWT
    user = User.query.get(int(user_id)) # Direct query
    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "id": user.id,
        "username": user.username,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }), 200