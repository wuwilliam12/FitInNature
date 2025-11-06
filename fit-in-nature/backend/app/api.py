import ast
import json
import math
import os
import re
from collections import OrderedDict
from functools import lru_cache

import requests
from flask import Blueprint, g, jsonify, request, session
from sqlalchemy import Float, case, cast, func, literal, or_
from sqlalchemy.orm import selectinload

from .db import db
from .models import GreenSpace, VisitorCenter, ActivityEvent
from sqlalchemy import func

api_bp = Blueprint("api", __name__)


# TODO check code
# TODO add new API's to README, about page, and tech report
DEFAULT_ZIP = "78709"
DEFAULT_COORDS = (30.2672, -97.7431)


# In-process LRU cache: key = (zip, model_name, obj_id) -> miles
_PROX_LRU: OrderedDict = OrderedDict()
_PROX_LRU_MAX = 5000  # tune as you like


def _prox_lru_get(key):
    if key in _PROX_LRU:
        val = _PROX_LRU.pop(key)
        _PROX_LRU[key] = val  # move to MRU
        return val
    return None


def _prox_lru_set(key, val):
    _PROX_LRU[key] = val
    # evict LRU
    if len(_PROX_LRU) > _PROX_LRU_MAX:
        _PROX_LRU.popitem(last=False)


@lru_cache(maxsize=512)
def geocode_zip(zip_code: str) -> tuple[float | None, float | None]:
    # reuse your existing function body, but make it pure & cacheable
    r = requests.get(f"https://api.zippopotam.us/us/{zip_code}", timeout=5)
    if r.status_code != 200:
        return None, None
    j = r.json()
    place = j["places"][0]
    return float(place["latitude"]), float(place["longitude"])


def _normalize_zip(z: str | None) -> str | None:
    if not z:
        return None
    z = z.strip()
    return z if (z.isdigit() and len(z) == 5) else None


def _resolve_user_location():
    """
    Compute the user's effective zip, lat, lon for this request.
    Uses ?zip=... if present (and valid); otherwise session.
    Updates session if zip changed or is missing.
    Exposes values on flask.g for easy access in handlers.
    """
    req_zip = _normalize_zip(request.args.get("zip"))
    ses_zip = session.get("zip")
    eff_zip = req_zip or ses_zip or DEFAULT_ZIP

    if eff_zip != ses_zip:
        session["zip"] = eff_zip  # persist per user

    lat, lon = geocode_zip(eff_zip)
    if lat is None or lon is None:
        lat, lon = DEFAULT_COORDS

    # make available to the rest of this request
    g.user_zip = eff_zip
    g.user_lat = lat
    g.user_lon = lon


@api_bp.before_app_request
def _inject_user_location():
    session.pop("prox_cache", None)
    session.pop("prox_zip", None)
    session.pop("lat", None)
    session.pop("lon", None)
    _resolve_user_location()


@api_bp.route("/", methods=["GET"])
def api_root():
    return (
        jsonify(
            {
                "message": "FitInNature Backend API",
                "version": "1.0.0",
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


@api_bp.route("/meta", methods=["GET"])
def meta():
    gs = (
        db.session.query(
            func.count(GreenSpace.id)  # pylint: disable=not-callable
        ).scalar()
        or 0.0
    )
    vc = (
        db.session.query(
            func.count(VisitorCenter.id)  # pylint: disable=not-callable
        ).scalar()
        or 0
    )
    ae = (
        db.session.query(
            func.count(ActivityEvent.id)  # pylint: disable=not-callable
        ).scalar()
        or 0
    )
    ready = True
    return (
        jsonify(
            {
                "counts": {
                    "green-spaces": gs,
                    "visitor-centers": vc,
                    "activities-events": ae,
                },
                "any_data": (gs + vc + ae) > 0,
                "ready": ready,
            }
        ),
        200,
    )


# TODO check code
# ---------- FILTER LOOKUPS (loaded from seeding output) ----------
LOOKUPS_PATH = os.path.join(os.path.dirname(__file__), "generated_lookups.json")
if os.path.exists(LOOKUPS_PATH):
    with open(LOOKUPS_PATH, "r", encoding="utf-8") as _f:
        _LOOKUPS_RAW = json.load(_f)
else:
    _LOOKUPS_RAW = {}


# Normalized sets for quick membership tests; keep original lists for UI if you like
def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip().lower())


LOOKUPS = {
    "greenspace_states": set(map(_norm, _LOOKUPS_RAW.get("greenspace_states", []))),
    "visitorcenter_states": set(
        map(_norm, _LOOKUPS_RAW.get("visitorcenter_states", []))
    ),
    "activity_event_states": set(
        map(_norm, _LOOKUPS_RAW.get("activity_event_states", []))
    ),
    "greenspace_designations": set(
        map(_norm, _LOOKUPS_RAW.get("greenspace_designations", []))
    ),
    "visitorcenter_amenities": set(
        map(_norm, _LOOKUPS_RAW.get("visitorcenter_amenities", []))
    ),
    "activity_event_types": set(
        map(_norm, _LOOKUPS_RAW.get("activity_event_types", []))
    ),
}

# For sending to FE, keep the sorted originals (lowercased)
LOOKUPS_FOR_UI = {k: sorted(list(v)) for k, v in LOOKUPS.items()}


@api_bp.route("/filters", methods=["GET"])
def get_filters_catalog():
    """
    Returns the filter options the UI can render (checkbox lists, etc.).
    Example shape:
      {
        "green_spaces": {"states": [...], "topics": [...], "activities": [...]},
        "visitor_centers": {"states": [...], "amenities": [...]},
        "activities_events": {"types": [...]}
      }
    """
    return (
        jsonify(
            {
                "green_spaces": {
                    "states": LOOKUPS_FOR_UI.get("greenspace_states", []),
                    "designations": LOOKUPS_FOR_UI.get("greenspace_designations", []),
                },
                "visitor_centers": {
                    "states": LOOKUPS_FOR_UI.get("visitorcenter_states", []),
                    "amenities": LOOKUPS_FOR_UI.get("visitorcenter_amenities", []),
                },
                "activities_events": {
                    "types": LOOKUPS_FOR_UI.get("activity_event_types", []),
                    "states": LOOKUPS_FOR_UI.get("activity_event_states", []),
                },
            }
        ),
        200,
    )


def _parse_multi_arg(name: str) -> list[str]:
    """
    Accepts either multiple query params (?states=tx&states=ca)
    or a single comma-separated param (?states=tx,ca).
    Returns normalized lowercase tokens; empty list means 'no filter'.
    """
    raw = request.args.getlist(name)
    if len(raw) == 1 and "," in raw[0]:
        raw = [p for p in (x.strip() for x in raw[0].split(",")) if p]
    return [_norm(x) for x in raw if x.strip()]


def _greenspace_state_clause(col, wanted: list[str]):
    """
    GreenSpace.state is a CSV string (e.g., 'CA, NV').
    To match reliably, we compare against a space-stripped, lowercased column,
    then look for exact token matches at boundaries.
    """
    if not wanted:
        return None
    col_norm = func.replace(func.lower(col), " ", "")  # e.g., 'ca,nv'
    clauses = []
    for st in wanted:
        st = st.replace(" ", "").lower()
        clauses.append(col_norm == st)
        clauses.append(col_norm.like(st + ",%"))
        clauses.append(col_norm.like("%," + st))
        clauses.append(col_norm.like("%," + st + ",%"))
    return or_(*clauses)


def _csv_contains_any(col, tokens: list[str]):
    """
    Generic CSV 'contains any' using ILIKE. Good for amenities and similar comma-joined fields.
    OR semantics (if any checked box matches, include row).
    """
    if not tokens:
        return None
    exprs = []
    col_lc = func.lower(col)
    for t in tokens:
        # match anywhere; we already hyphen-collapsed when creating the whitelist;
        # but source data may contain 'water - bottle...' so '%water%' works
        exprs.append(col_lc.ilike(f"%{t}%"))
    return or_(*exprs)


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


# TODO check code
# TODO add new API's to README, about page, and tech report
def _haversine_miles(lat1, lon1, lat2, lon2):
    # all floats, degrees
    if lat1 is None or lon1 is None or lat2 is None or lon2 is None:
        return None
    try:
        r = 3958.7613  # miles
        d2r = math.pi / 180.0
        dlat = (lat2 - lat1) * d2r
        dlon = (lon2 - lon1) * d2r
        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(lat1 * d2r) * math.cos(lat2 * d2r) * math.sin(dlon / 2) ** 2
        )
        c = 2 * math.asin(min(1.0, math.sqrt(a)))
        return r * c
    except Exception:
        return None


def _maybe_compute_page_proximity(items, model_name: str):
    curr_zip = g.user_zip
    lat, lon = g.user_lat, g.user_lon

    for obj in items:
        key = (curr_zip, model_name, obj.id)
        miles = _prox_lru_get(key)
        if miles is None:
            try:
                obj_lat = (
                    float(obj.latitude) if obj.latitude not in (None, "N/A") else None
                )
                obj_lon = (
                    float(obj.longitude) if obj.longitude not in (None, "N/A") else None
                )
            except Exception:
                obj_lat = obj_lon = None
            miles = _haversine_miles(lat, lon, obj_lat, obj_lon)
            _prox_lru_set(key, miles)
        setattr(obj, "proximity", miles)


# pylint: disable=too-many-locals
def calculate_proximity(model, user_lat, user_long):
    # Columns (cast in case they're stored as strings)
    lat = cast(getattr(model, "latitude"), Float)
    lon = cast(getattr(model, "longitude"), Float)

    # NULL guard: distance is NULL if lat/lon are NULL (for nulls-last sorting)
    any_null = or_(lat.is_(None), lon.is_(None))

    # Constants
    R_MI = literal(3958.7613)  # pylint: disable=invalid-name  # Earth radius (miles)
    DTR = literal(  # pylint: disable=invalid-name
        0.017453292519943295
    )  # degrees -> radians
    ONE = literal(1.0)  # pylint: disable=invalid-name
    ZERO = literal(0.0)  # pylint: disable=invalid-name

    # Convert to radians
    lat1 = lat * DTR
    lon1 = lon * DTR
    lat2 = literal(float(user_lat)) * DTR
    lon2 = literal(float(user_long)) * DTR

    dlat = lat1 - lat2
    dlon = lon1 - lon2

    # Haversine
    sin_dlat2 = func.sin(dlat / 2.0)
    sin_dlon2 = func.sin(dlon / 2.0)
    a = (sin_dlat2 * sin_dlat2) + func.cos(lat1) * func.cos(lat2) * (
        sin_dlon2 * sin_dlon2
    )

    # Clamp a into [0, 1] without using LEAST/GREATEST (works in SQLite/MySQL/Postgres)
    a_clamped = case((a > ONE, ONE), (a < ZERO, ZERO), else_=a)

    c = 2.0 * func.asin(func.sqrt(a_clamped))
    dist_miles = R_MI * c

    # Return the SQL expression and the nulls-last flag
    return dist_miles, any_null


# pylint: disable=too-many-locals, too-many-branches, too-many-statements
def filter_and_sort(model):
    initial_sort = "date" if model is ActivityEvent else "name"
    sort = (request.args.get("sort") or initial_sort).lower()
    order = (request.args.get("order") or "asc").lower()
    cost = (request.args.get("cost") or "all").lower()
    open_today = (request.args.get("open_today") or "either").lower()
    contacts = (request.args.get("contacts") or "all").lower()
    ulat, ulon = g.user_lat, g.user_lon
    q = model.query

    if cost == "free" and hasattr(model, "cost"):
        q = q.filter(model.cost.ilike("%free%"))
    elif cost == "paid" and hasattr(model, "cost"):
        q = q.filter(~model.cost.ilike("%free%"))

    # TODO check code
    if open_today == "yes" and hasattr(model, "todayshours"):
        q = q.filter(~model.todayshours.ilike("%closed%"))
    elif open_today == "no" and hasattr(model, "todayshours"):
        q = q.filter(model.todayshours.ilike("%closed%"))

    elif contacts == "phone" and hasattr(model, "contactphone"):
        q = q.filter(~model.contactphone.ilike("%n/a%"))
    elif contacts == "email" and hasattr(model, "contactemail"):
        q = q.filter(~model.contactemail.ilike("%n/a%"))

    # NEW: read multi-select filters (checkbox groups)
    states = _parse_multi_arg("states")  # ?states=tx,ca
    amenities = _parse_multi_arg("amenities")  # VC only
    types = _parse_multi_arg("types")  # AE only
    designations = _parse_multi_arg("designations")  # GS only

    # ---------- model-specific filters ----------
    # STATES
    if hasattr(model, "state") and states:
        if model is GreenSpace:
            clause = _greenspace_state_clause(GreenSpace.state, states)
            if clause is not None:
                q = q.filter(clause)
        elif model is VisitorCenter:
            # VC.state is single token; normalize to lower() and IN
            q = q.filter(func.lower(VisitorCenter.state).in_(states))
        elif model is ActivityEvent:
            q = q.filter(func.lower(ActivityEvent.state).in_(states))

    # AMENITIES (VisitorCenter only; OR semantics across checked amenities)
    if (model is VisitorCenter) and amenities:
        # safety: intersect with whitelist so we never accidentally accept unknowns
        safe_amenities = [
            a for a in amenities if a in LOOKUPS["visitorcenter_amenities"]
        ]
        if safe_amenities:
            clause = _csv_contains_any(VisitorCenter.amenities, safe_amenities)
            if clause is not None:
                q = q.filter(clause)

    # TYPES (ActivityEvent only; OR semantics)
    if (model is ActivityEvent) and types:
        q = q.filter(func.lower(ActivityEvent.type).in_(types))

    # DESIGNATIONS (GreenSpace only; OR semantics)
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
        dist, any_null = calculate_proximity(model, ulat, ulon)
        col = dist
        nulls_last = case((any_null, 1), else_=0)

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
    _maybe_compute_page_proximity(items, "green_spaces")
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
    _maybe_compute_page_proximity(items, "visitor_centers")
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
    _maybe_compute_page_proximity(items, "activities_events")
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


# TODO check code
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
    per_page = request.args.get("per_page", 50, type=int)

    if not search:
        return jsonify({"error": "Missing query"}), 400

    results = {}
    models = {
        "green-spaces": (GreenSpace, gs_to_dict),
        "visitor-centers": (VisitorCenter, vc_to_dict),
        "activities-events": (ActivityEvent, ae_to_dict),
    }

    for key, (model, serializer) in models.items():
        q = filter_and_sort(model).filter(
            or_(
                func.lower(model.name).like(f"%{search}%"),
                func.lower(model.description).like(f"%{search}%"),
            )
        )

        pagination = q.paginate(page=page, per_page=per_page, error_out=False)
        items = list(pagination.items)
        _maybe_compute_page_proximity(items, key)

        results[key] = {
            "items": [serializer(item) for item in items],
            "page": pagination.page,
            "per_page": pagination.per_page,
            "total_pages": pagination.pages,
            "total_items": pagination.total,
        }

    return jsonify(results), 200
