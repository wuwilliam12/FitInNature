from flask import Blueprint, jsonify, request
from .models import GreenSpace, VisitorCenter, ActivityEvent

api_bp = Blueprint("api", __name__)

@api_bp.route("/", methods=["GET"])
def api_root():
    return jsonify({
        "message": "FitInNature Backend API",
        "version": "1.0.0",
        "endpoints": {
            "visitor-centers": "/api/visitor-centers - Get visitor centers (paginated)",
            "green-spaces": "/api/green-spaces - Get green spaces (paginated)",
            "activities-events": "/api/activities-events - Get activities and events (paginated)"
        },
        "status": "running"
    }), 200


# ---------- GREEN SPACES ----------
@api_bp.route("/green-spaces", methods=["GET"])
def get_green_spaces():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)

    pagination = GreenSpace.query.paginate(page=page, per_page=per_page, error_out=False)
    green_spaces = pagination.items

    items = []
    for gs in green_spaces:
        items.append({
            "id": gs.id,
            "name": gs.name,
            "type": gs.type,
            "address": gs.address,
            "state": gs.state,
            "location": gs.location,
            "activities": gs.activities,
            "topics": gs.topics,
            "entrance_fees": gs.entrance_fees,
            "phone": gs.phone,
            "email": gs.email,
            "hours": gs.hours,
            "created_at": gs.created_at.isoformat() if gs.created_at else None,
            "updated_at": gs.updated_at.isoformat() if gs.updated_at else None
        })

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    })


# ---------- VISITOR CENTERS ----------
@api_bp.route("/visitor-centers", methods=["GET"])

@api_bp.route('/visitor-centers', methods=['GET'])
def get_visitor_centers():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)

    pagination = VisitorCenter.query.paginate(page=page, per_page=per_page, error_out=False)
    visitor_centers = pagination.items

    items = []
    for vc in visitor_centers:
        items.append({
            "id": vc.id,
            "name": vc.name,
            "state": vc.state,
            "location": vc.location,
            "hours": vc.hours,
            "amenities": vc.amenities,
            "image_url": vc.image_url,
            "created_at": vc.created_at.isoformat() if vc.created_at else None,
            "updated_at": vc.updated_at.isoformat() if vc.updated_at else None
        })

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    })


# ---------- ACTIVITIES & EVENTS ----------
@api_bp.route("/activities-events", methods=["GET"])

@api_bp.route('/activities-events', methods=['GET'])
def get_activities_events():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)

    pagination = ActivityEvent.query.paginate(page=page, per_page=per_page, error_out=False)
    activities_events = pagination.items

    items = []
    for ae in activities_events:
        if (ae.name != "Closed") and (ae.type != "Other"):
            items.append({
                "id": ae.id,
                "eventid": ae.eventid,
                "name": ae.name,
                "location": ae.location,
                "time": ae.time,
                "date": ae.date.isoformat() if ae.date else None,
                "type": ae.type,
                "category": ae.category,
                "cost": ae.cost,
                "created_at": ae.created_at.isoformat() if ae.created_at else None,
                "updated_at": ae.updated_at.isoformat() if ae.updated_at else None
            })

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    })