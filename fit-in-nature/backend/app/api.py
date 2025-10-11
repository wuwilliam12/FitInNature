from flask import Blueprint, jsonify
from .models import GreenSpace, Community, ProgramEvent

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

@api_bp.route("/debug", methods=["GET"])
def api_debug():
    return "Debug route works!", 200

@api_bp.route("/test-db", methods=["GET"])
def api_test_db():
    from .models import GreenSpace
    try:
        cnt = GreenSpace.query.count()
        return f"Database connected! {cnt} greenspaces found.", 200
    except Exception as e:
        return f"Database error: {e}", 500
    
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
    events = ProgramEvent.query.all()
    result = []
    for event in events:
        result.append({
            'id': event.id,
            'name': event.name,
            'date': event.date.isoformat() if event.date else None,
            'location': event.location,
            'type': event.type,
            'cost': event.cost,
            'created_at': event.created_at.isoformat() if event.created_at else None,
            'updated_at': event.updated_at.isoformat() if event.updated_at else None
        })
    return jsonify(result)
