from flask import Blueprint, jsonify, request
from .models import GreenSpace, VisitorCenter, ActivityEvent, Review
from sqlalchemy import case, func
import ast
from sqlalchemy.orm import selectinload
from . import db
import re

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

@api_bp.route("/meta", methods=["GET"])
def meta():
    gs = db.session.query(func.count(GreenSpace.id)).scalar() or 0
    vc = db.session.query(func.count(VisitorCenter.id)).scalar() or 0
    ae = db.session.query(func.count(ActivityEvent.id)).scalar() or 0
    ready = True
    return jsonify({
        "counts": {"green-spaces": gs, "visitor-centers": vc, "activities-events": ae},
        "any_data": (gs + vc + ae) > 0,
        "ready": ready
    }), 200

# ---------- HELPERS ----------
def get_gs(gs):
    if not gs:
        return None
    return None if not gs else {
        "id": gs.id,
        "name": gs.name,
        "parkcode": gs.parkcode,
        "address": gs.address, 
        "frontend_url": f"/models/green_spaces/instances/{gs.id}",
    }

def get_vc(vc):
    if not vc:
        return None
    return {
        "id": vc.id,
        "name": vc.name,
        "parkcode": vc.parkcode,
        "address": vc.address, 
        "frontend_url": f"/models/visitor_centers/instances/{vc.id}",
    }

def get_ae(ae):
    if not ae:
        return None
    return {
        "id": ae.id,
        "name": ae.name,
        "parkcode": ae.parkcode,
        "date": ae.date.isoformat() if ae.date else None,
        "frontend_url": f"/models/activities_events/instances/{ae.id}",
    }

def format_hours(hours):
    data = "N/A"
    if (hours and hours.strip()):
        s = hours.strip()
        try:
            data = ast.literal_eval(s)
        except Exception:
            return "N/A"

    if not isinstance(data, dict):
        return "N/A"

    days_names = [("monday", "Mon"), 
                  ("tuesday", "Tue"), 
                  ("wednesday", "Wed"), 
                  ("thursday", "Thu"), 
                  ("friday", "Fri"),
                  ("saturday", "Sat"),
                  ("sunday", "Sun")]

    formatted_hours = []
    for full, abbr in days_names:
        times = data.get(full) if data.get(full) else data.get(abbr)
        if (times):
            formatted_hours += [(abbr, times.strip())]
        else:
            formatted_hours += [(abbr, "Closed")]

    return "\n".join(f"{abbr}: {times}" for abbr, times in formatted_hours)

# TODO check code
# TODO add new API's to README, about page, and tech report
import requests
import math

# def latlon_from_zip(zip_code: str) -> tuple[float|None, float|None]:
#     r = requests.get(f"https://api.zippopotam.us/us/{zip_code}", timeout=5)
#     if r.status_code != 200:
#         return None, None
#     j = r.json()
#     place = j["places"][0]
#     return float(place["latitude"]), float(place["longitude"])

# user_zip = "78705" # TODO fix: should be changable by user and saved during individual sessions
# user_lat, user_long = latlon_from_zip(user_zip)

# def calculate_proximity(lat, lon):
#     """Great-circle distance using the Haversine formula."""
#     lat = float(lat)
#     lon = float(lon)
#     if user_lat and user_long:
#         R_km = 6371.0088
#         φ1, φ2 = math.radians(lat), math.radians(user_lat)
#         Δφ = math.radians(user_lat - lat)
#         Δλ = math.radians(user_long - lon)

#         a = math.sin(Δφ/2)**2 + math.cos(φ1) * math.cos(φ2) * math.sin(Δλ/2)**2
#         c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
#         km = R_km * c
#         return km
#     return "N/A"


def filter_and_sort(modelClass, modelName):
    initialSort = "date" if modelName == "activities-events" else "name"
    sort = (request.args.get("sort") or initialSort).lower()
    order = (request.args.get("order") or "asc").lower()
    cost = (request.args.get("cost") or "all").lower()  
    q = modelClass.query

    if cost == "free" and hasattr(modelClass, "cost"):
        q = q.filter(modelClass.cost.ilike("%free%"))
    elif cost == "paid" and hasattr(modelClass, "cost"):
        q = q.filter(~modelClass.cost.ilike("%free%"))

    col = modelClass.name
    if sort == "date" and hasattr(modelClass, "date"):
        col = modelClass.date
    elif sort == "type" and hasattr(modelClass, "type"):
        col = modelClass.type
    elif sort == "state" and hasattr(modelClass, "state"):
        col = modelClass.state
    elif sort == "proximity" and hasattr(modelClass, "proximity"):
        col = modelClass.proximity
        
    nulls_last = case((col.is_(None), 1), else_=0)
    if order == "asc":
        return q.order_by(nulls_last.asc(), col.asc(), modelClass.id.desc())
    return q.order_by(nulls_last.asc(), col.desc(), modelClass.id.asc())


# ---------- GREEN SPACES ----------
def gs_to_dict(gs, include_related=False):
    data = {
        "id": gs.id,
        "name": gs.name,
        "type": gs.type,
        "parkcode": gs.parkcode,
        "latitude": gs.latitude,
        "longitude": gs.longitude,
        "mapurl": gs.mapurl,
        "address": gs.address,
        "proximity": "0",
        # "proximity": calculate_proximity(gs.latitude, gs.longitude),
        "state": re.sub(r",\s*", ",", gs.state or "") or None,
        "directions": gs.directions,
        "directionsurl": gs.directionsurl,
        "activities": gs.activities,
        "topics": gs.topics,
        "cost": gs.cost,
        "url": gs.url,
        "contactphone": gs.contactphone,
        "contactemail": gs.contactemail,
        "phone": gs.contactphone,
        "email": gs.contactemail,
        "hours": format_hours(gs.hours),
        "description": gs.description,
        "image": gs.image,
        "created_at": gs.created_at.isoformat() if gs.created_at else None,
        "updated_at": gs.updated_at.isoformat() if gs.updated_at else None,
    }

    if include_related:
        evs = getattr(gs, "activities_events", []) or []
        vcs = getattr(gs, "visitor_centers", []) or []
        data["related"] = {
            "visitor_centers": [get_vc(vc) for vc in vcs if vc],
            "events": [get_ae(e) for e in evs if e],
        }
    return data


@api_bp.route("/green-spaces", methods=["GET"])
def get_green_spaces():
    item_id = request.args.get("id", type=int)
    include_related = (request.args.get("include_related", "0").lower()
                       in ("1", "true", "yes"))

    if item_id is not None:
        q = GreenSpace.query
        if include_related:
            q = q.options(
                selectinload(GreenSpace.activities_events),
                selectinload(GreenSpace.visitor_centers),
            )
        gs = q.get_or_404(item_id)
        return jsonify(gs_to_dict(gs, include_related=include_related)), 200

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)
    q = filter_and_sort(GreenSpace, "green-spaces")
    if include_related:
        q = q.options(
            selectinload(GreenSpace.activities_events),
            selectinload(GreenSpace.visitor_centers),
        )
    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    items = [gs_to_dict(gs, include_related=include_related) for gs in pagination.items]

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    }), 200


# ---------- VISITOR CENTERS ----------
def vc_to_dict(vc, park=None, include_related=False):
    if park is None and hasattr(vc, "green_spaces"):
        park = (vc.green_spaces or [None])[0]
        if park is None and vc.parkcode:
            park = GreenSpace.query.filter_by(parkcode=vc.parkcode).first()

    name = vc.name
    if name == "Visitor Center" and park:
        name = f"{park.name} Visitor Center"
    location = park.name if park else (vc.location or name)

    data = {
        "id": vc.id,
        "name": name,
        "location": location,
        "state": vc.state,
        "parkcode": vc.parkcode,
        "directions": vc.directions,
        "directionsurl": vc.directionsurl,
        "latitude": vc.latitude,
        "longitude": vc.longitude,
        "mapurl": vc.mapurl,
        "address": vc.address,
        "proximity": "0",
        # "proximity": calculate_proximity(vc.latitude, vc.longitude),
        "hours": format_hours(vc.hours),
        "url": vc.url,
        "contactphone": vc.contactphone,
        "contactemail": vc.contactemail,
        "amenities": vc.amenities,
        "description": vc.description,
        "image": vc.image,
        "created_at": vc.created_at.isoformat() if vc.created_at else None,
        "updated_at": vc.updated_at.isoformat() if vc.updated_at else None,
    }

    if include_related:
        evs = getattr(vc, "activities_events", []) or []
        if not evs and vc.parkcode:
            evs = ActivityEvent.query.filter_by(parkcode=vc.parkcode).all()
            
        data["related"] = {
            "green_space": get_gs(park) if park else None,
            "events": [get_ae(e) for e in evs if e],
        }
    return data


@api_bp.route("/visitor-centers", methods=["GET"])
def get_visitor_centers():
    item_id = request.args.get("id", type=int)
    include_related = (request.args.get("include_related", "0").lower()
                       in ("1", "true", "yes"))

    if item_id is not None:
        q = VisitorCenter.query
        if include_related:
            q = q.options(
                selectinload(VisitorCenter.green_spaces),
                selectinload(VisitorCenter.activities_events),
            )
        vc = q.get_or_404(item_id)
        park = (vc.green_spaces or [None])[0] if include_related else None
        if include_related and park is None and vc.parkcode:
            park = GreenSpace.query.filter_by(parkcode=vc.parkcode).first()
        return jsonify(vc_to_dict(vc, park=park, include_related=include_related)), 200

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)
    q = filter_and_sort(VisitorCenter, "visitor-centers")
    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    items = [vc_to_dict(vc, park=(vc.green_spaces or [None])[0]) for vc in pagination.items]

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    }), 200


# ---------- ACTIVITIES / EVENTS ----------
def ae_to_dict(ae, park=None, include_related=False):
    if park is None and hasattr(ae, "green_spaces"):
        park = (ae.green_spaces or [None])[0]
    
    latitude = ae.latitude
    longitude = ae.longitude
    mapurl = ae.mapurl
    if (latitude == "N/A" or longitude == "N/A") and park:
        latitude, longitude, mapurl = park.latitude, park.longitude, park.mapurl

    data = {
        "id": ae.id,
        "eventid": ae.eventid,
        "parkcode": ae.parkcode,
        "name": ae.name,
        "latitude": latitude, 
        "longitude": longitude, 
        "mapurl": mapurl,
        "location": park.name if park else ae.location,
        "proximity": "0",
        # "proximity": calculate_proximity(latitude, longitude),
        "time": ae.time,
        "date": ae.date.isoformat() if ae.date else None,
        "contactphone": ae.contactphone,
        "contactemail": ae.contactemail,
        "type": ae.type,
        "category": ae.category,
        "cost": ae.cost,
        "infourl": ae.infourl,
        "regresurl": ae.regresurl,
        "description": ae.description,
        "image": ae.image,
        "created_at": ae.created_at.isoformat() if ae.created_at else None,
        "updated_at": ae.updated_at.isoformat() if ae.updated_at else None,
    }
    if include_related:
        vcs = getattr(ae, "visitor_centers", []) or []
        data["related"] = {
            "green_space": get_gs(park) if park else None,
            "visitor_centers": [get_vc(vc) for vc in vcs if vc],
        }
    return data


@api_bp.route("/activities-events", methods=["GET"])
def get_activities_events():
    item_id = request.args.get("id", type=int)
    include_related = (request.args.get("include_related", "0").lower()
                       in ("1", "true", "yes"))

    if item_id is not None:
        q = ActivityEvent.query
        if include_related:
            q = q.options(
                selectinload(ActivityEvent.green_spaces),
                selectinload(ActivityEvent.visitor_centers),
            )
        ae = q.get_or_404(item_id)

        park = (ae.green_spaces or [None])[0] if include_related else None
        return jsonify(ae_to_dict(ae, park=park, include_related=include_related)), 200

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)
    q = filter_and_sort(ActivityEvent, "activities-events")
    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    items = [ae_to_dict(ae, park=(ae.green_spaces or [None])[0]) for ae in pagination.items]

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    }), 200


# ---------- REVIEWS ----------
# API call to get all reviews for an target (event or green space)
@api_bp.route("/reviews", methods=["GET"])
def get_reviews():
    target_type = request.args.get("targetType")
    target_id = request.args.get("targetId", type=int)

    if not target_type or not target_id:
        return jsonify({"error": "targetType and targetId are required"}), 400

    try:
        reviews = Review.query.filter_by(target_type=target_type, target_id=target_id).all()
        return jsonify({"reviews": [r.to_dict() for r in reviews]}), 200
    except Exception as e:
        print("Error fetching reviews:", e)
        return jsonify({"error": "Internal Server Error"}), 500