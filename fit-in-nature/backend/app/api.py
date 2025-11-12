import ast
import math
import re
from functools import lru_cache

import requests
from flask import Blueprint, g, jsonify, request, session
from sqlalchemy import ClauseElement, Float, case, cast, func, literal, or_
from sqlalchemy.orm import selectinload
from sqlalchemy.orm.attributes import InstrumentedAttribute

from .models import GreenSpace, Review, VisitorCenter, ActivityEvent

api_bp = Blueprint("api", __name__)

DEFAULT_ZIP = "78709"
DEFAULT_LAT_LON = (30.2672, -97.7431)
PROXIMITY_LRU: dict = dict()


# TODO add new API's to README, about page, and tech report
@lru_cache(maxsize=512)
def get_lat_lon_from_zip(zip_code):
    r = requests.get(f"https://api.zippopotam.us/us/{zip_code}", timeout=10)
    if r.status_code != 200:
        return None, None
    j = r.json()
    place = j["places"][0]
    return float(place["latitude"]), float(place["longitude"])


@api_bp.before_app_request
def update_user_location():
    session.pop("prox_cache", None)
    session.pop("prox_zip", None)
    session.pop("lat", None)
    session.pop("lon", None)

    z = request.args.get("zip")
    request_zip = z if (z and z.isdigit() and len(z) == 5) else None
    session_zip = session.get("zip")
    current_zip = request_zip or session_zip or DEFAULT_ZIP

    if current_zip != session_zip:
        session["zip"] = current_zip

    lat, lon = get_lat_lon_from_zip(current_zip)
    if lat is None or lon is None:
        lat, lon = DEFAULT_LAT_LON

    g.user_zip = current_zip
    g.user_lat = lat
    g.user_lon = lon


@api_bp.route("/", methods=["GET"])
def api_root():
    return (
        jsonify(
            {
                "message": "FitInNature Backend API",
                "version": "1.0.1",
                "build_time": "2025-11-12T21:00:00",
                "endpoints": {
                    "visitor-centers": "/api/visitor-centers - Get visitor centers (paginated)",
                    "green-spaces": "/api/green-spaces - Get green spaces (paginated)",
                    "activities-events": "/api/activities-events - Get activities and events (paginated)",
                },
                "status": "running",
            }
        ),
        200,
    )


# ---------- HELPERS ----------
def get_gs(gs):
    if not gs:
        return None
    return (
        None
        if not gs
        else {
            "id": gs.id,
            "name": gs.name,
            "parkcode": gs.parkcode,
            "address": gs.address,
            "frontend_url": f"/models/green_spaces/instances/{gs.id}",
        }
    )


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
    if hours and hours.strip():
        s = hours.strip()
        try:
            data = ast.literal_eval(s)
        except Exception:
            return "N/A"

    if not isinstance(data, dict):
        return "N/A"

    days_names = [
        ("monday", "Mon"),
        ("tuesday", "Tue"),
        ("wednesday", "Wed"),
        ("thursday", "Thu"),
        ("friday", "Fri"),
        ("saturday", "Sat"),
        ("sunday", "Sun"),
    ]

    formatted_hours = []
    for full, abbr in days_names:
        times = data.get(full) if data.get(full) else data.get(abbr)
        if times:
            formatted_hours += [(abbr, times.strip())]
        else:
            formatted_hours += [(abbr, "Closed")]

    return "\n".join(f"{abbr}: {times}" for abbr, times in formatted_hours)


def is_sql(x):
    return isinstance(x, (ClauseElement, InstrumentedAttribute))


def get_miles(lat1, lon1, lat2, lon2):
    if lat1 is None or lon1 is None or lat2 is None or lon2 is None:
        return None

    r = 3958.7613

    # SQL path
    if any(is_sql(v) for v in (lat1, lon1, lat2, lon2)):
        lat1_sql = lat1 if is_sql(lat1) else literal(float(lat1))
        lon1_sql = lon1 if is_sql(lon1) else literal(float(lon1))
        lat2_sql = lat2 if is_sql(lat2) else literal(float(lat2))
        lon2_sql = lon2 if is_sql(lon2) else literal(float(lon2))

        dlat = func.radians(lat2_sql - lat1_sql)
        dlon = func.radians(lon2_sql - lon1_sql)
        a = func.sin(dlat / 2) * func.sin(dlat / 2) + func.cos(
            func.radians(lat1_sql)
        ) * func.cos(func.radians(lat2_sql)) * func.sin(dlon / 2) * func.sin(dlon / 2)
        c = 2 * func.atan2(func.sqrt(a), func.sqrt(1 - a))
        return literal(r) * c

    # Python path
    lat1, lon1, lat2, lon2 = float(lat1), float(lon1), float(lat2), float(lon2)
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return r * c


def update_proximity(items, model_name):
    curr_zip = g.user_zip
    lat = g.user_lat
    lon = g.user_lon

    for i in items:
        key = (curr_zip, model_name, i.id)
        miles = PROXIMITY_LRU.get(key, None)
        if miles is None:
            curr_lat = float(i.latitude) if i.latitude not in (None, "N/A") else None
            curr_lon = float(i.longitude) if i.longitude not in (None, "N/A") else None
            miles = get_miles(lat, lon, curr_lat, curr_lon)
            PROXIMITY_LRU[key] = miles
        setattr(i, "proximity", miles)


def calculate_proximity(model, user_lat, user_lon):
    lat_col = cast(getattr(model, "latitude"), Float)
    lon_col = cast(getattr(model, "longitude"), Float)
    if user_lat is None or user_lon is None:
        return literal(None, type_=Float)
    return get_miles(
        lat_col, lon_col, literal(float(user_lat)), literal(float(user_lon))
    )


def parse_multiple_args(name):
    raw_args = request.args.getlist(name)
    if len(raw_args) == 1 and "," in raw_args[0]:
        raw_args = re.split(",", raw_args[0])
    return [re.sub(r"\s+", " ", (arg or "").lower()) for arg in raw_args]


def contains_any(col, wanted):
    contains = []
    if wanted is not None:
        for s in wanted:
            contains.append(col == s)
            contains.append(col.like(s + ",%"))
            contains.append(col.like("%," + s))
            contains.append(col.like("%," + s + ",%"))
            contains.append(col.ilike(f"%{s}%"))
    return or_(*contains)


# pylint: disable=too-many-locals, too-many-branches, too-many-statements
def filter_and_sort(model):
    initial_sort = "date" if model is ActivityEvent else "name"
    sort = (request.args.get("sort") or initial_sort).lower()
    order = (request.args.get("order") or "asc").lower()
    cost = (request.args.get("cost") or "all").lower()
    open_today = (request.args.get("open_today") or "either").lower()
    ulat, ulon = g.user_lat, g.user_lon
    q = model.query

    if cost == "free" and hasattr(model, "cost"):
        q = q.filter(model.cost.ilike("%free%"))
    elif cost == "paid" and hasattr(model, "cost"):
        q = q.filter(~model.cost.ilike("%free%"))

    if open_today == "yes" and hasattr(model, "todayshours"):
        q = q.filter(~model.todayshours.ilike("%closed%"))
    elif open_today == "no" and hasattr(model, "todayshours"):
        q = q.filter(model.todayshours.ilike("%closed%"))

    states = parse_multiple_args("states")
    contacts = parse_multiple_args("contacts")
    amenities = parse_multiple_args("amenities")
    types = parse_multiple_args("types")
    designations = parse_multiple_args("designations")

    if hasattr(model, "state") and states:
        if model is GreenSpace:
            contains = contains_any(GreenSpace.state, states)
            q = q.filter(contains)
        elif model is VisitorCenter:
            q = q.filter(func.lower(VisitorCenter.state).in_(states))
        elif model is ActivityEvent:
            q = q.filter(func.lower(ActivityEvent.state).in_(states))

    if (model is VisitorCenter) and contacts:
        if "Phone" in contacts and "Email" in contacts:
            q = q.filter(
                ~model.contactphone.ilike("%n/a%")
                and ~model.contactemail.ilike("%n/a%")
            )
        elif "Phone" in contacts:
            q = q.filter(~model.contactphone.ilike("%n/a%"))
        elif "Email" in contacts:
            q = q.filter(~model.contactemail.ilike("%n/a%"))

    if (model is VisitorCenter) and amenities:
        contains = contains_any(VisitorCenter.filtered_amenities, amenities)
        q = q.filter(contains)

    if (model is ActivityEvent) and types:
        q = q.filter(func.lower(ActivityEvent.type).in_(types))

    if (model is GreenSpace) and designations:
        q = q.filter(func.lower(GreenSpace.designation).in_(designations))

    search = (request.args.get("search") or "").strip().lower()
    if search:
        if model is GreenSpace:
            q = q.filter(
                or_(
                    func.lower(GreenSpace.name).like(f"%{search}%"),
                    func.lower(GreenSpace.designation).like(f"%{search}%"),
                    func.lower(GreenSpace.todayshours).like(f"%{search}%"),
                    func.lower(GreenSpace.state).like(f"%{search}%"),
                    func.lower(GreenSpace.cost).like(f"%{search}%"),
                    func.lower(GreenSpace.activities).like(f"%{search}%"),
                    func.lower(GreenSpace.activities_events).like(f"%{search}%"),
                    func.lower(GreenSpace.latitude).like(f"%{search}%"),
                    func.lower(GreenSpace.longitude).like(f"%{search}%"),
                    func.lower(GreenSpace.parkcode).like(f"%{search}%"),
                    func.lower(GreenSpace.mapurl).like(f"%{search}%"),
                    func.lower(GreenSpace.directions).like(f"%{search}%"),
                    func.lower(GreenSpace.directionsurl).like(f"%{search}%"),
                    func.lower(GreenSpace.contactemail).like(f"%{search}%"),
                    func.lower(GreenSpace.contactphone).like(f"%{search}%"),
                    func.lower(GreenSpace.hours).like(f"%{search}%"),
                    func.lower(GreenSpace.description).like(f"%{search}%"),
                    func.lower(GreenSpace.proximity).like(f"%{search}%"),
                    func.lower(GreenSpace.address).like(f"%{search}%"),
                    func.lower(GreenSpace.topics).like(f"%{search}%"),
                    func.lower(GreenSpace.url).like(f"%{search}%"),
                    func.lower(GreenSpace.image).like(f"%{search}%"),
                )
            )
        elif model is VisitorCenter:
            q = q.filter(
                or_(
                    func.lower(VisitorCenter.name).like(f"%{search}%"),
                    func.lower(VisitorCenter.contactphone).like(f"%{search}%"),
                    func.lower(VisitorCenter.contactemail).like(f"%{search}%"),
                    func.lower(VisitorCenter.todayshours).like(f"%{search}%"),
                    func.lower(VisitorCenter.state).like(f"%{search}%"),
                    func.lower(VisitorCenter.filtered_amenities).like(f"%{search}%"),
                    func.lower(VisitorCenter.parkcode).like(f"%{search}%"),
                    func.lower(VisitorCenter.directions).like(f"%{search}%"),
                    func.lower(VisitorCenter.directionsurl).like(f"%{search}%"),
                    func.lower(VisitorCenter.latitude).like(f"%{search}%"),
                    func.lower(VisitorCenter.longitude).like(f"%{search}%"),
                    func.lower(VisitorCenter.hours).like(f"%{search}%"),
                    func.lower(VisitorCenter.proximity).like(f"%{search}%"),
                    func.lower(VisitorCenter.description).like(f"%{search}%"),
                    func.lower(VisitorCenter.address).like(f"%{search}%"),
                    func.lower(VisitorCenter.url).like(f"%{search}%"),
                    func.lower(VisitorCenter.amenities).like(f"%{search}%"),
                    func.lower(VisitorCenter.mapurl).like(f"%{search}%"),
                    func.lower(VisitorCenter.image).like(f"%{search}%"),
                )
            )
        elif model is ActivityEvent:
            q = q.filter(
                or_(
                    func.lower(ActivityEvent.name).like(f"%{search}%"),
                    func.lower(ActivityEvent.type).like(f"%{search}%"),
                    func.lower(ActivityEvent.date).like(f"%{search}%"),
                    func.lower(ActivityEvent.state).like(f"%{search}%"),
                    func.lower(ActivityEvent.cost).like(f"%{search}%"),
                    func.lower(ActivityEvent.eventid).like(f"%{search}%"),
                    func.lower(ActivityEvent.parkcode).like(f"%{search}%"),
                    func.lower(ActivityEvent.latitude).like(f"%{search}%"),
                    func.lower(ActivityEvent.longitude).like(f"%{search}%"),
                    func.lower(ActivityEvent.mapurl).like(f"%{search}%"),
                    func.lower(ActivityEvent.time).like(f"%{search}%"),
                    func.lower(ActivityEvent.contactemail).like(f"%{search}%"),
                    func.lower(ActivityEvent.contactphone).like(f"%{search}%"),
                    func.lower(ActivityEvent.category).like(f"%{search}%"),
                    func.lower(ActivityEvent.infourl).like(f"%{search}%"),
                    func.lower(ActivityEvent.regresurl).like(f"%{search}%"),
                    func.lower(ActivityEvent.description).like(f"%{search}%"),
                    func.lower(ActivityEvent.image).like(f"%{search}%"),
                    func.lower(ActivityEvent.proximity).like(f"%{search}%"),
                )
            )

    col = model.name
    nulls_last = None

    if sort == "date" and hasattr(model, "date"):
        col = model.date
    elif sort == "type" and hasattr(model, "type"):
        col = model.type
    elif sort == "designation" and hasattr(model, "designation"):
        col = model.designation
    elif sort == "state" and hasattr(model, "state"):
        col = model.state
    elif (
        sort == "proximity"
        and hasattr(model, "latitude")
        and hasattr(model, "longitude")
    ):
        col = calculate_proximity(model, ulat, ulon)

    if nulls_last is None:
        nulls_last = case((col.is_(None), 1), else_=0)

    if order == "asc":
        q = q.order_by(nulls_last.asc(), col.asc(), model.id.asc())
    else:
        q = q.order_by(nulls_last.asc(), col.desc(), model.id.desc())
    return q


# ---------- GREEN SPACES ----------
def gs_to_dict(gs, include_related=False):
    data = {
        "id": gs.id,
        "name": gs.name,
        "parkcode": gs.parkcode,
        "latitude": gs.latitude,
        "longitude": gs.longitude,
        "mapurl": gs.mapurl,
        "address": gs.address,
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
        "todayshours": gs.todayshours,
        "description": gs.description,
        "image": gs.image,
        "designation": gs.designation,
        "proximity": (
            round(float((getattr(gs, "proximity", None))), 1)
            if getattr(gs, "proximity", None) is not None
            else "N/A"
        ),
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
    include_related = request.args.get("include_related", "0").lower() in (
        "1",
        "true",
        "yes",
    )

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
    q = filter_and_sort(GreenSpace)
    if include_related:
        q = q.options(
            selectinload(GreenSpace.activities_events),
            selectinload(GreenSpace.visitor_centers),
        )
    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    items = list(pagination.items)
    update_proximity(items, "green_spaces")
    items = [gs_to_dict(gs, include_related=include_related) for gs in pagination.items]

    return (
        jsonify(
            {
                "items": items,
                "page": pagination.page,
                "per_page": pagination.per_page,
                "total_pages": pagination.pages,
                "total_items": pagination.total,
            }
        ),
        200,
    )


# ---------- VISITOR CENTERS ----------
def vc_to_dict(vc, park=None, include_related=False):
    if park is None and hasattr(vc, "green_spaces"):
        park = (vc.green_spaces or [None])[0]
        if park is None and vc.parkcode:
            park = GreenSpace.query.filter_by(parkcode=vc.parkcode).first()

    data = {
        "id": vc.id,
        "name": vc.name,
        "state": vc.state,
        "parkcode": vc.parkcode,
        "directions": vc.directions,
        "directionsurl": vc.directionsurl,
        "latitude": vc.latitude,
        "longitude": vc.longitude,
        "mapurl": vc.mapurl,
        "address": vc.address,
        "hours": format_hours(vc.hours),
        "todayshours": vc.todayshours,
        "url": vc.url,
        "contactphone": vc.contactphone,
        "contactemail": vc.contactemail,
        "amenities": vc.amenities,
        "filtered_amenities": vc.filtered_amenities,
        "description": vc.description,
        "image": vc.image,
        "proximity": (
            round(float((getattr(vc, "proximity", None))), 1)
            if getattr(vc, "proximity", None) is not None
            else "N/A"
        ),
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
    include_related = request.args.get("include_related", "0").lower() in (
        "1",
        "true",
        "yes",
    )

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
    q = filter_and_sort(VisitorCenter)
    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    items = list(pagination.items)
    update_proximity(items, "visitor_centers")
    items = [
        vc_to_dict(vc, park=(vc.green_spaces or [None])[0]) for vc in pagination.items
    ]

    return (
        jsonify(
            {
                "items": items,
                "page": pagination.page,
                "per_page": pagination.per_page,
                "total_pages": pagination.pages,
                "total_items": pagination.total,
            }
        ),
        200,
    )


# ---------- ACTIVITIES / EVENTS ----------
def ae_to_dict(ae, park=None, include_related=False):
    if park is None and hasattr(ae, "green_spaces"):
        park = (ae.green_spaces or [None])[0]

    data = {
        "id": ae.id,
        "eventid": ae.eventid,
        "parkcode": ae.parkcode,
        "name": ae.name,
        "state": ae.state,
        "latitude": ae.latitude,
        "longitude": ae.longitude,
        "mapurl": ae.mapurl,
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
        "proximity": (
            round(float((getattr(ae, "proximity", None))), 1)
            if getattr(ae, "proximity", None) is not None
            else "N/A"
        ),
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
    include_related = request.args.get("include_related", "0").lower() in (
        "1",
        "true",
        "yes",
    )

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
    q = filter_and_sort(ActivityEvent)
    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    items = list(pagination.items)
    update_proximity(items, "activities_events")
    items = [
        ae_to_dict(ae, park=(ae.green_spaces or [None])[0]) for ae in pagination.items
    ]

    return (
        jsonify(
            {
                "items": items,
                "page": pagination.page,
                "per_page": pagination.per_page,
                "total_pages": pagination.pages,
                "total_items": pagination.total,
            }
        ),
        200,
    )


# ---------- REVIEWS ----------
# API call to get all reviews for an target (event or green space)
@api_bp.route("/reviews", methods=["GET"])
def get_reviews():
    target_type = request.args.get("targetType")
    target_id = request.args.get("targetId", type=int)

    if not target_type or not target_id:
        return jsonify({"error": "targetType and targetId are required"}), 400

    try:
        reviews = Review.query.filter_by(
            target_type=target_type, target_id=target_id
        ).all()
        return jsonify({"reviews": [r.to_dict() for r in reviews]}), 200
    except Exception as e:
        print("Error fetching reviews:", e)
        return jsonify({"error": "Internal Server Error"}), 500


# ---------- ZIP ----------
@api_bp.route("/user/zip", methods=["POST"])
def set_user_zip():
    data = request.get_json(silent=True) or {}
    zip_code = (data.get("zip") or "").strip()
    if not zip_code.isdigit() or len(zip_code) != 5:
        return jsonify({"error": "Invalid ZIP"}), 400
    session.permanent = True
    session["zip"] = zip_code
    return jsonify({"ok": True, "zip": zip_code}), 200


@api_bp.route("/user/zip", methods=["GET"])
def get_user_zip():
    return jsonify({"zip": session.get("zip")}), 200


@api_bp.route("/search", methods=["GET"])
def global_search():
    search = (request.args.get("q") or "").strip().lower()
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 15, type=int)

    if not search:
        return jsonify({"error": "Missing query"}), 400

    words = search.split()
    phrase = search

    def score_item(item):
        name = item.name.lower()
        desc = getattr(item, 'description', '').lower()
        score = 0
        if phrase in name:
            score += 10000
        if phrase in desc:
            score += 1000
        if all(w in name for w in words):
            score += 1000
        if all(w in desc for w in words):
            score += 100
        for w in words:
            if w in name:
                score += 10
            if w in desc:
                score += 1
        return score

    scored_data = {}
    model_map = {
        "green-spaces": (GreenSpace, gs_to_dict),
        "visitor-centers": (VisitorCenter, vc_to_dict),
        "activities-events": (ActivityEvent, ae_to_dict),
    }

    for key, (model, serializer) in model_map.items():
        items = model.query.all()
        scored = [(item, score_item(item)) for item in items if score_item(item) > 0]
        scored.sort(key=lambda x: x[1], reverse=True)
        scored_data[key] = scored

    combined = []
    for key in ["green-spaces", "visitor-centers", "activities-events"]:
        combined.extend([(key, item, score) for item, score in scored_data[key]])

    total_items = len(combined)
    total_pages = math.ceil(total_items / per_page)
    start = (page - 1) * per_page
    end = start + per_page
    page_slice = combined[start:end]

    for key, item, _ in page_slice:
        update_proximity([item], key)

    results_by_model = {k: [] for k in model_map.keys()}
    for key, item, score in page_slice:
        serializer = model_map[key][1]
        data = serializer(item)
        data["score"] = score
        results_by_model[key].append(data)

    results = {
        "green-spaces": {
            "items": results_by_model["green-spaces"],
            "total_items": len(scored_data["green-spaces"]),
        },
        "visitor-centers": {
            "items": results_by_model["visitor-centers"],
            "total_items": len(scored_data["visitor-centers"]),
        },
        "activities-events": {
            "items": results_by_model["activities-events"],
            "total_items": len(scored_data["activities-events"]),
        },
        "meta": {
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages,
            "total_items": total_items,
        },
    }

    return jsonify(results), 200

