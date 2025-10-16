from flask import Blueprint, jsonify
from .models import GreenSpace, VisitorCenter, ActivityEvent

api_bp = Blueprint('api', __name__)

@api_bp.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': 'FitInNature Backend API',
        'version': '1.0.0',
        'endpoints': {
            'visitor-centers': '/api/visitor-centers - Get all visitor centers',
            'green-spaces': '/api/green-spaces - Get all green spaces (parks, trails, etc.)',
            'activities-events': '/api/activities-events - Get all activities and events'
        },
        'status': 'running'
    })

@api_bp.route("/", methods=["GET"])
def api_root():
    return jsonify(status="ok", service="backend"), 200

@api_bp.route('/green-spaces', methods=['GET'])
def get_green_spaces():
    green_spaces = GreenSpace.query.all()
    result = []
    for gs in green_spaces:
        result.append({
            'id': gs.id,
            'name': gs.name,
            'type': gs.type,
            'address': gs.address,
            'state': gs.state,
            'location': gs.location,
            'activities': gs.activities,
            'topics': gs.topics,
            'entrance_fees': gs.entrance_fees,
            'phone': gs.phone,
            'email': gs.email,
            'hours': gs.hours,
            'created_at': gs.created_at.isoformat() if gs.created_at else None,
            'updated_at': gs.updated_at.isoformat() if gs.updated_at else None
        })
    return jsonify(f"total: {len(result)}", result)

@api_bp.route('/visitor-centers', methods=['GET'])
def get_visitor_centers():
    visitor_centers = VisitorCenter.query.all()
    result = []
    for vc in visitor_centers:
        result.append({
            'id': vc.id,
            'name': vc.name,
            'state': vc.state,
            'location': vc.location,
            'hours': vc.hours,
            'amenities': vc.amenities,
            'image_url': vc.image_url,
            'created_at': vc.created_at.isoformat() if vc.created_at else None,
            'updated_at': vc.updated_at.isoformat() if vc.updated_at else None
        })
    return jsonify(f"total: {len(result)}", result)

@api_bp.route('/activities-events', methods=['GET'])
def get_activities_events():
    activities_events = ActivityEvent.query.all()
    result = []
    for ae in activities_events:
        if (ae.name != "Closed") and (ae.type != "Other"):
            result.append({
                'id': ae.id,
                'name': ae.name,
                'eventid': ae.eventid,
                'location': ae.location,
                'time': ae.time,
                'date': ae.date.isoformat() if ae.date else None,
                'type': ae.type,
                'category': ae.category,
                'cost': ae.cost,
                'created_at': ae.created_at.isoformat() if ae.created_at else None,
                'updated_at': ae.updated_at.isoformat() if ae.updated_at else None
            })
    return jsonify(f"total: {len(result)}", result)
