from flask import Blueprint, jsonify, request
from .models import GreenSpace, VisitorCenter, ActivityEvent
from datetime import date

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
            "parkcode": gs.parkcode,
            "coordinates": gs.coordinates,
            "address": gs.address,
            "state": gs.state,
            "directions": gs.directions,
            "directionsurl": gs.directionsurl,
            "activities": gs.activities,
            "topics": gs.topics,
            "entrance_fees": gs.entrance_fees,
            "url": gs.url,
            "contactphone": gs.contactphone,
            "contactemail": gs.contactemail,
            "hours": gs.hours,
            "description": gs.description,
            "images_urls": gs.images_urls,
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
            "parkcode": vc.parkcode,
            "directions": vc.directions,
            "directionsurl": vc.directionsurl,
            "coordinates": vc.coordinates,
            "address": vc.address,
            "hours": vc.hours,
            "url": vc.url,
            "contactphone": vc.contactphone,
            "contactemail": vc.contactemail,
            "amenities": vc.amenities,
            "description": vc.description,
            "images_urls": vc.images_urls,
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
def get_activities_events():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)

    pagination = ActivityEvent.query.paginate(page=page, per_page=per_page, error_out=False)
    activities_events = pagination.items

    items = []
    for ae in activities_events:
        items.append({
            "id": ae.id,
            "eventid": ae.eventid,
            "parkcode": ae.parkcode,
            "name": ae.name,
            "location": ae.location,
            "time": ae.time,
            "date": ae.date.isoformat() if ae.date else None,
            "contactphone": ae.contactphone,
            "contactemail": ae.contactemail,
            "type": ae.type,
            "category": ae.category,
            "cost": ae.cost,
            "description": ae.description,
            "images_urls": ae.images_urls,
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