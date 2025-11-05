import re
from datetime import datetime, timedelta

from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required

from .models import ActivityEvent, Attendance, Bookmark, Review, User, db

auth_bp = Blueprint("auth", __name__)

### UNPROTECTED ROUTES--------------------------------------------


# Sign Up API
@auth_bp.route("/signup", methods=["POST"])
def signup():  # pylint: disable=too-many-return-statements
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    # Validation checks
    if not username:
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

    return (
        jsonify(
            {
                "message": "User created successfully",
                "user": {"id": new_user.id, "username": new_user.username},
            }
        ),
        201,
    )


# API for logging in
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("usernameInput")
    password = data.get("passwordInput")
    remember = data.get("remember", False)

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

        return (
            jsonify(
                {
                    "message": "Login successful",
                    "user": {"id": user.id, "username": user.username},
                    "access_token": access_token,
                }
            ),
            200,
        )
    return jsonify({"error": "Invalid username or password"}), 401


# Change password API (use for forgot password and change password)
@auth_bp.route("/change_password", methods=["PUT"])
def change_password():
    data = request.get_json()
    username = data.get("username")
    new_password = data.get("newPassword")

    # Validation checks
    if not new_password:
        return jsonify({"error": "Password is required"}), 400
    if len(new_password) > 128:
        return jsonify({"error": "Password too long"}), 400
    if len(new_password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    # Update password
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    user.set_password(new_password)
    db.session.commit()

    return (
        jsonify(
            {
                "message": "Password updated successfully",
                "user": {"id": user.id, "username": user.username},
            }
        ),
        200,
    )


### PROTECTED API ROUTES -----------------------------------------------------------


# API call for current user information
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()  # Gets identity from JWT
    user = User.query.get(int(user_id))  # Direct query
    if not user:
        return jsonify({"error": "User not found"}), 404

    return (
        jsonify(
            {
                "id": user.id,
                "username": user.username,
                "created_at": user.created_at.isoformat() if user.created_at else None,
            }
        ),
        200,
    )


# API call for event submissions by current user
@auth_bp.route("/submit_event", methods=["POST"])
@jwt_required()
def submit_event():
    user_id = get_jwt_identity()
    data = request.get_json()

    event_name = data.get("eventName")
    event_date_str = data.get("eventDate")
    event_text = data.get("eventText")
    event_location = data.get("eventOrg")
    event_price = data.get("eventPrice")
    images = data.get("images", [])

    # Validate required fields
    if not event_name or not event_date_str:
        return jsonify({"error": "Event name and date are required"}), 400

    # Convert string to Python date
    try:
        event_date = datetime.strptime(event_date_str, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "Invalid date format. Expected YYYY-MM-DD"}), 400

    # Generate a unique id for the event using userid and event name
    slug = re.sub(r"[^a-z0-9]+", "-", event_name.strip().lower()).strip("-")
    unique_id = f"user{user_id}-{slug}"

    new_event = ActivityEvent(
        name=event_name,
        date=event_date,
        description=event_text,
        location=event_location,
        cost=event_price,
        images=images,
        eventid=unique_id,
    )

    db.session.add(new_event)
    db.session.commit()

    return jsonify({"message": "Event submitted successfully"}), 201


# Reviews API Routes


# API call to submit a review for an event
@auth_bp.route("/submit_review", methods=["POST"])
@jwt_required()
def submit_review():
    user_id = get_jwt_identity()
    data = request.get_json()

    target_type = data.get("targetType")
    target_id = data.get("targetId")
    rating = data.get("rating")
    review_text = data.get("reviewText")

    existing_review = Review.query.filter_by(
        user_id=user_id, target_id=target_id, target_type=target_type
    ).first()

    # Validate required fields
    if not target_type or not target_id or not rating:
        return jsonify({"error": "targetType, targetId, and rating are required"}), 400
    if existing_review:
        return jsonify({"error": "You have already reviewed this event"}), 400

    # Create the review
    new_review = Review(
        user_id=user_id,
        target_id=target_id,
        target_type=target_type,
        rating=rating,
        review_text=review_text,
    )

    db.session.add(new_review)
    db.session.commit()

    return jsonify({"message": "Review submitted successfully"}), 201


# Get User reviews API
@auth_bp.route("/me/reviews", methods=["GET"])
@jwt_required()
def get_user_reviews():
    user_id = get_jwt_identity()
    reviews = Review.query.filter_by(user_id=user_id).all()
    result = [
        {
            "id": r.id,
            "target_type": r.target_type,
            "target_id": r.target_id,
            "rating": r.rating,
            "review_text": r.review_text,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in reviews
    ]
    return jsonify({"reviews": result}), 200


# Bookmarked Events API Routes
# API call for bookmarked events by current user
@auth_bp.route("/me/bookmarked_events", methods=["GET"])
@jwt_required()
def get_bookmarked_events():
    user_id = get_jwt_identity()
    bookmarks = (
        db.session.query(Bookmark, ActivityEvent)
        .join(ActivityEvent, Bookmark.event_id == ActivityEvent.id)
        .filter(Bookmark.user_id == user_id)
        .all()
    )

    result = [
        {
            "bookmark_id": b.Bookmark.id,
            "event_id": b.ActivityEvent.id,
            "name": b.ActivityEvent.name,
            "type": b.ActivityEvent.type,
            "date": (
                b.ActivityEvent.date.strftime("%Y-%m-%d %H:%M:%S")
                if b.ActivityEvent.date
                else None
            ),
            "location": b.ActivityEvent.location,
            "cost": b.ActivityEvent.cost,
        }
        for b in bookmarks
    ]

    return jsonify({"bookmarked_events": result}), 200


# API call to bookmark an event for the current user
@auth_bp.route("/me/activities_events/<int:event_id>/bookmark", methods=["POST"])
@jwt_required()
def bookmark_event(event_id):
    user_id = get_jwt_identity()
    existing = Bookmark.query.filter_by(user_id=user_id, event_id=event_id).first()
    if existing:
        return jsonify({"message": "Event already bookmarked"}), 400

    bookmark = Bookmark(user_id=user_id, event_id=event_id)
    db.session.add(bookmark)
    db.session.commit()
    return jsonify({"message": "Event bookmarked successfully"}), 200


# API call to unbookmark an event for the current user
@auth_bp.route("/me/activities_events/<int:event_id>/bookmark", methods=["DELETE"])
@jwt_required()
def unbookmark_event(event_id):
    user_id = get_jwt_identity()
    bookmark = Bookmark.query.filter_by(user_id=user_id, event_id=event_id).first()
    if not bookmark:
        return jsonify({"message": "Bookmark not found"}), 404

    db.session.delete(bookmark)
    db.session.commit()
    return jsonify({"message": "Bookmark removed successfully"}), 200


# Attended Events API Routes
# API call for attended events by current user
@auth_bp.route("/me/attended_events", methods=["GET"])
@jwt_required()
def get_attended_events():
    user_id = get_jwt_identity()
    attended = (
        db.session.query(Attendance, ActivityEvent)
        .join(ActivityEvent, Attendance.event_id == ActivityEvent.id)
        .filter(Attendance.user_id == user_id)
        .all()
    )

    result = [
        {
            "attendance_id": a.Attendance.id,
            "event_id": a.ActivityEvent.id,
            "name": a.ActivityEvent.name,
            "type": a.ActivityEvent.type,
            "date": (
                a.ActivityEvent.date.strftime("%Y-%m-%d %H:%M:%S")
                if a.ActivityEvent.date
                else None
            ),
            "location": a.ActivityEvent.location,
            "cost": a.ActivityEvent.cost,
        }
        for a in attended
    ]

    return jsonify({"attended_events": result}), 200


# API call to mark event as attended for the current user
@auth_bp.route("/me/activities_events/<int:event_id>/attend", methods=["POST"])
@jwt_required()
def attend_event(event_id):
    user_id = get_jwt_identity()

    existing = Attendance.query.filter_by(user_id=user_id, event_id=event_id).first()
    if existing:
        return jsonify({"message": "Event already attended"}), 400

    attendance = Attendance(user_id=user_id, event_id=event_id)
    db.session.add(attendance)
    db.session.commit()
    return jsonify({"Event attended successfully": []}), 200


# API call to unmark an event as attended for the current user
@auth_bp.route("/me/activities_events/<int:event_id>/attend", methods=["DELETE"])
@jwt_required()
def unattend_event(event_id):
    user_id = get_jwt_identity()

    attendance = Attendance.query.filter_by(user_id=user_id, event_id=event_id).first()
    if not attendance:
        return jsonify({"message": "Attendance not found"}), 404

    db.session.delete(attendance)
    db.session.commit()
    return jsonify({"message": "Attendance removed successfully"}), 200
