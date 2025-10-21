from flask import Blueprint, jsonify, request
from .models import GreenSpace, VisitorCenter, ActivityEvent, Review
from sqlalchemy import or_, and_, case
import json, re, ast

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


# ---------- HELPERS ----------
def _gs_min(gs):
    return None if not gs else {
        "id": gs.id,
        "name": gs.name,
        "parkcode": gs.parkcode,
        "address": gs.address, 
        "frontend_url": f"/models/green_spaces/instances/{gs.id}",
    }

def _vc_min(vc):
    return {
        "id": vc.id,
        "name": vc.name,
        "parkcode": vc.parkcode,
        "address": vc.address, 
        "frontend_url": f"/models/visitor_centers/instances/{vc.id}",
    }

def _ae_min(ae, park_name=None):
    return {
        "id": ae.id,
        "name": ae.name,
        "parkcode": ae.parkcode,
        "relatedPark": park_name,
        "frontend_url": f"/models/activities_events/instances/{ae.id}",
    }

def _images_out(val):
    """Return a list[str] regardless of how images are stored (list/dicts/CSV/JSON)."""
    if not val:
        return []

    if isinstance(val, list):
        out = []
        for v in val:
            if isinstance(v, str) and v.strip():
                out.append(v.strip())
            elif isinstance(v, dict) and v.get("url"):
                out.append(v["url"].strip())
        return out

    if isinstance(val, str):
        try:
            data = json.loads(val)
            return _images_out(data)
        except Exception:
            return [s.strip() for s in val.split(",") if s.strip()]

    return []

_num = r"[+-]?\d+(?:\.\d+)?"

def _parse_latlong(s: str | None):
    """Return (lat, lng) if 'lat:xx, long:yy' else (None, None)."""
    if not s or not isinstance(s, str):
        return (None, None)
    m = re.search(rf"lat:\s*({_num})\s*,\s*lon?g:\s*({_num})", s, re.I)
    if not m:
        return (None, None)
    try:
        return (float(m.group(1)), float(m.group(2)))
    except Exception:
        return (None, None)

def _has_digit(col):
    return or_(*[col.ilike(f"%{d}%") for d in "0123456789"])


def format_hours(hours):
    """
    Reformat operating hours into a vertical list by day.
    """
    # 1) Parse input into a dict safely
    if isinstance(hours, dict):
        data = hours
    elif isinstance(hours, str):
        s = hours.strip()
        # Try JSON first
        try:
            data = json.loads(s)
        except json.JSONDecodeError:
            # Fall back to Python-literal dict (e.g., with single quotes)
            try:
                data = ast.literal_eval(s)
            except Exception:
                # Last resort: return the original string
                data = {}
    else:
        data = {}

    # 2) Normalize keys and define display order
    day_order = [
        ("monday", "Mon"),
        ("tuesday", "Tue"),
        ("wednesday", "Wed"),
        ("thursday", "Thu"),
        ("friday", "Fri"),
        ("saturday", "Sat"),
        ("sunday", "Sun"),
    ]

    def get_val(key):
        # Accept variants like "Mon", "mon", etc.
        # Prefer exact lowercase full day; else look for startswith match.
        val = None
        if isinstance(data, dict):
            # direct
            val = data.get(key)
            if val is None:
                # try any key that starts with the same prefix (e.g., "mon", "monday")
                for k, v in data.items():
                    if isinstance(k, str) and k.lower().startswith(key[:3]):
                        val = v
                        break
        # Clean up
        val = (val or "").strip()
        return val if val else "Closed"

    items = [(abbr, get_val(full)) for full, abbr in day_order]

    # 3) Render
    return "\n".join(f"{abbr}: {val}" for abbr, val in items)

def order_by_nulls_last(q, col, direction: str, id_col):
    """
    Emulate NULLS LAST in MySQL:
    1) order by (col IS NULL) ASC  -> non-NULLs first, NULLs last
    2) then order by col in the requested direction
    3) stable tie-breaker by id
    """
    is_null_key = col.is_(None)   # boolean expression
    if direction == "desc":
        return q.order_by(is_null_key.asc(), col.desc(), id_col.asc())
    else:
        return q.order_by(is_null_key.asc(), col.asc(),  id_col.asc())


# ---------- GREEN SPACES ----------
@api_bp.route("/green-spaces", methods=["GET"])
def get_green_spaces():
    item_id = request.args.get("id", type=int)
    include_related = request.args.get("include_related", "0") in ("1", "true", "True")

    # ---- SINGLE ITEM (FIXED) ----
    if item_id is not None:
        gs = GreenSpace.query.get_or_404(item_id)

        item = {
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
            "cost": gs.entrance_fees,
            "url": gs.url,
            "contactphone": gs.contactphone,
            "contactemail": gs.contactemail,
            "phone": gs.contactphone,
            "email": gs.contactemail,
            "hours": format_hours(gs.hours),
            "description": gs.description,
            # IMPORTANT: use normalized property
            "images": _images_out(gs.images),
            "created_at": gs.created_at.isoformat() if gs.created_at else None,
            "updated_at": gs.updated_at.isoformat() if gs.updated_at else None,
        }

        if include_related:
            evs = ActivityEvent.query.filter(ActivityEvent.parkcode == gs.parkcode).all()
            vcs = VisitorCenter.query.filter(VisitorCenter.parkcode == gs.parkcode).all()
            item["related"] = {
                "events": [_ae_min(e, park_name=gs.name) for e in evs],
                "visitor_centers": [_vc_min(vc) for vc in vcs],
            }

        return jsonify(item), 200

    # ---- LIST + FILTERS ----
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)
    sort = (request.args.get("sort") or "name").lower()     # name|state|type
    order = (request.args.get("order") or "asc").lower()
    cost = (request.args.get("cost") or "all").lower()      # all|free|paid

    q = GreenSpace.query

    if cost == "free":
        q = q.filter(
            or_(
                GreenSpace.entrance_fees.ilike("%free%"),
                GreenSpace.entrance_fees == "0",
                GreenSpace.entrance_fees == "0.0",
            )
        )
    elif cost == "paid":
        q = q.filter(
            and_(
                ~GreenSpace.entrance_fees.ilike("%free%"),
                _has_digit(GreenSpace.entrance_fees),
            )
        )

    col = (GreenSpace.state if sort == "state" else GreenSpace.type if sort == "type" else GreenSpace.name)
    q  = order_by_nulls_last(q, col, order, GreenSpace.id)

    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    green_spaces = pagination.items

    items = []
    for gs in green_spaces:
        obj = {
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
            "cost": gs.entrance_fees,
            "url": gs.url,
            "contactphone": gs.contactphone,
            "contactemail": gs.contactemail,
            "phone": gs.contactphone,
            "email": gs.contactemail,
            "hours": format_hours(gs.hours),
            "description": gs.description,
            # IMPORTANT: use normalized property here too
            "images": _images_out(gs.images),
            "created_at": gs.created_at.isoformat() if gs.created_at else None,
            "updated_at": gs.updated_at.isoformat() if gs.updated_at else None,
        }
        if include_related:
            evs = ActivityEvent.query.filter(ActivityEvent.parkcode == gs.parkcode).all()
            vcs = VisitorCenter.query.filter(VisitorCenter.parkcode == gs.parkcode).all()
            obj["related"] = {
                "events": [_ae_min(e, park_name=gs.name) for e in evs],
                "visitor_centers": [_vc_min(vc) for vc in vcs],
            }
        items.append(obj)

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    }), 200


# ---------- VISITOR CENTERS ----------
@api_bp.route("/visitor-centers", methods=["GET"])
def get_visitor_centers():
    item_id = request.args.get("id", type=int)
    include_related = request.args.get("include_related", "0") in ("1", "true", "True")

    if item_id is not None:
        vc = VisitorCenter.query.get_or_404(item_id)
        gs = GreenSpace.query.filter(GreenSpace.parkcode == vc.parkcode).first()

        name = vc.name
        if (name == "Visitor Center" and gs):
            name = f"{gs.name} Visitor Center"

        item = {
            "id": vc.id,
            "name": name,
            "location": gs.name if gs else name,
            "state": vc.state,
            "parkcode": vc.parkcode,
            "directions": vc.directions,
            "directionsurl": vc.directionsurl,
            "coordinates": vc.coordinates,
            "address": vc.address,
            "hours": format_hours(vc.hours),
            "url": vc.url,
            "contactphone": vc.contactphone,
            "contactemail": vc.contactemail,
            "amenities": vc.amenities,
            "description": vc.description,
            "images": _images_out(vc.images),
            "created_at": vc.created_at.isoformat() if vc.created_at else None,
            "updated_at": vc.updated_at.isoformat() if vc.updated_at else None,
        }

        if include_related:
            evs = ActivityEvent.query.filter(ActivityEvent.parkcode == vc.parkcode).all()
            item["related"] = {
                "green_space": _gs_min(gs) if gs else None,
                "events": [
                    {
                        "id": e.id,
                        "name": e.name,
                        "date": e.date.isoformat() if e.date else None,
                        "parkcode": e.parkcode,
                        "frontend_url": f"/models/activities_events/instances/{e.id}",
                    } for e in evs
                ],
            }

        return jsonify(item), 200

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)
    sort = (request.args.get("sort") or "name").lower()
    order = (request.args.get("order") or "asc").lower()

    q = VisitorCenter.query
    col = VisitorCenter.state if sort == "state" else VisitorCenter.name
    q  = order_by_nulls_last(q, col, order, VisitorCenter.id)

    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    visitor_centers = pagination.items

    items = []
    for vc in visitor_centers:
        gs = GreenSpace.query.filter(GreenSpace.parkcode == vc.parkcode).first()
        name = vc.name
        if (name == "Visitor Center" and gs):
            name = f"{gs.name} Visitor Center"

        items.append({
            "id": vc.id,
            "name": name,
            "location": gs.name if gs else name,
            "state": vc.state,
            "parkcode": vc.parkcode,
            "directions": vc.directions,
            "directionsurl": vc.directionsurl,
            "coordinates": vc.coordinates,
            "address": vc.address,
            "hours": format_hours(vc.hours),
            "url": vc.url,
            "contactphone": vc.contactphone,
            "contactemail": vc.contactemail,
            "amenities": vc.amenities,
            "description": vc.description,
            "images": _images_out(vc.images),
            "created_at": vc.created_at.isoformat() if vc.created_at else None,
            "updated_at": vc.updated_at.isoformat() if vc.updated_at else None
        })

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total
    }), 200


# ---------- ACTIVITIES / EVENTS ----------
@api_bp.route("/activities-events", methods=["GET"])
def get_activities_events():
    item_id = request.args.get("id", type=int)
    include_related = request.args.get("include_related", "0") in ("1", "true", "True")

    # single item
    if item_id is not None:
        ae = ActivityEvent.query.get_or_404(item_id)
        gs = GreenSpace.query.filter(GreenSpace.parkcode == ae.parkcode).first()
        vcs = VisitorCenter.query.filter(VisitorCenter.parkcode == ae.parkcode).all()
        location_value = gs.name if gs else ae.location

        item = {
            "id": ae.id,
            "eventid": ae.eventid,
            "parkcode": ae.parkcode,
            "name": ae.name,
            "coordinates": ae.coordinates,
            "location": location_value,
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
            # IMPORTANT: normalized images
            "images": _images_out(ae.images),
            "created_at": ae.created_at.isoformat() if ae.created_at else None,
            "updated_at": ae.updated_at.isoformat() if ae.updated_at else None,
        }
        if include_related:
            item["related"] = {
                "green_space": _gs_min(gs) if gs else None,
                "visitor_centers": [_vc_min(vc) for vc in vcs],
            }
            item["relatedPark"] = gs.name if gs else None
        return jsonify(item), 200

    # list + filters
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 50, type=int)
    sort = (request.args.get("sort") or "date").lower()   # date|name|category
    order = (request.args.get("order") or "asc").lower()
    cost = (request.args.get("cost") or "all").lower()    # all|free|paid

    q = ActivityEvent.query

    if cost == "free":
        q = q.filter(
            or_(
                ActivityEvent.cost.ilike("%free%"),
                ActivityEvent.cost.ilike("%$0%"),
                ActivityEvent.cost == "0",
                ActivityEvent.cost == "0.0",
            )
        )
    elif cost == "paid":
        q = q.filter(
            and_(
                ActivityEvent.cost.isnot(None),
                ~ActivityEvent.cost.ilike("%free%"),
                _has_digit(ActivityEvent.cost),
            )
        )

    # --- Sort column mapping ---
    if sort == "name":
        col = ActivityEvent.name
    elif sort == "category":
        col = ActivityEvent.type
    else:
        col = ActivityEvent.date

    # Clear any previous ORDER BY to avoid duplicates
    q = q.order_by(None)

    # Portable "NULLS LAST" style ordering for MySQL:
    # Put NULLs last by ordering first on col IS NULL, then on the column.
    if order == "desc":
        q = q.order_by(col.is_(None), col.desc(), ActivityEvent.id.asc())
    else:
        q = q.order_by(col.is_(None), col.asc(), ActivityEvent.id.asc())

    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    activities_events = pagination.items

    items = []
    for ae in activities_events:
        gs = GreenSpace.query.filter(GreenSpace.parkcode == ae.parkcode).first()
        location_name = gs.name if gs else ae.location
        obj = {
            "id": ae.id,
            "eventid": ae.eventid,
            "parkcode": ae.parkcode,
            "name": ae.name,
            "coordinates": ae.coordinates,
            "location": location_name,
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
            # IMPORTANT: normalized images
            "images": _images_out(ae.images),
            "created_at": ae.created_at.isoformat() if ae.created_at else None,
            "updated_at": ae.updated_at.isoformat() if ae.updated_at else None,
        }
        if include_related:
            vcs = VisitorCenter.query.filter(VisitorCenter.parkcode == ae.parkcode).all()
            obj["related"] = {
                "green_space": _gs_min(gs) if gs else None,
                "visitor_centers": [_vc_min(vc) for vc in vcs],
            }
            obj["relatedPark"] = gs.name if gs else None
        items.append(obj)

    return jsonify({
        "items": items,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "total_items": pagination.total,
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