from math import ceil
from flask import Blueprint, jsonify, request
from .models import GreenSpace, Community, ProgramEvent
from sqlalchemy import select
from app.models import db, ProgramEvent

api_bp = Blueprint('api', __name__)

@api_bp.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': 'FitInNature Backend API',
        'version': '1.0.0',
        'endpoints': {
            'greenspaces': '/api/greenspaces - Get all parks and visitor centers',
            'events': '/api/events - Get all program events',
            'communities': '/api/communities - Get all community organizations'
        },
        'status': 'running'
    })

@api_bp.route("/", methods=["GET"])
def api_root():
    return jsonify(status="ok", service="backend"), 200

@api_bp.route('/greenspaces', methods=['GET'])
def get_greenspaces():
    greenspaces = GreenSpace.query.all()
    result = []
    for gs in greenspaces:
        result.append({
            'id': gs.id,
            'name': gs.name,
            'type': gs.type,
            'address': gs.address,
            'operator': gs.operator,
            'county': gs.county,
            'lat': gs.lat,
            'lon': gs.lon,
            'city': gs.city,
            'state': gs.state,
            'image_url': gs.image_url,
            'maps_embed_url': gs.maps_embed_url,
            'created_at': gs.created_at.isoformat() if gs.created_at else None,
            'updated_at': gs.updated_at.isoformat() if gs.updated_at else None
        })
    return jsonify(result)

@api_bp.route('/communities', methods=['GET'])
def get_communities():
    communities = Community.query.all()
    result = []
    for comm in communities:
        result.append({
            'id': comm.id,
            'name': comm.name,
            'type': comm.type,
            'membership': comm.membership,
            'upcoming_involvements': comm.upcoming_involvements,
            'contact_info': comm.contact_info,
            'created_at': comm.created_at.isoformat() if comm.created_at else None,
            'updated_at': comm.updated_at.isoformat() if comm.updated_at else None
        })
    return jsonify(result)

@api_bp.route('/events', methods=['GET'])
def get_events():
    try:
        page = int(request.args.get("page", 1))
        per_page = min(max(int(request.args.get("per_page", 50)), 1), 100)  # 1..100
    except ValueError:
        return jsonify({"error": "Invalid page/per_page"}), 400

    q = ProgramEvent.query.order_by(ProgramEvent.id)
    total = db.session.query(db.func.count(ProgramEvent.id)).scalar()
    items = (
        q.offset((page - 1) * per_page)
         .limit(per_page)
         .all()
    )

    def to_dict(e):
        return {
            "id": e.id,
            "name": e.name,
            "date": e.date.isoformat() if e.date else None,
            "location": e.location,
            "type": e.type,
            "cost": e.cost,
            "created_at": e.created_at.isoformat() if e.created_at else None,
            "updated_at": e.updated_at.isoformat() if e.updated_at else None,
        }

    return jsonify({
        "page": page,
        "per_page": per_page,
        "total": total,
        "total_pages": ceil(total / per_page) if per_page else 0,
        "items": [to_dict(e) for e in items],
    })