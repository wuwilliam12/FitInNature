from . import create_app, db
from .models import GreenSpace, VisitorCenter, ActivityEvent
import requests
from datetime import datetime

app = create_app()

NPS_API_KEY = 'J6wJAjKJBXacLpp4IBySSXPzyrgndIHdqRWw1ye8' 
BASE_URL = 'https://developer.nps.gov/api/v1'

def seed_green_spaces():
    # Use the parks endpoint for green spaces
    url = f'{BASE_URL}/parks?limit=500&api_key={NPS_API_KEY}'
    response = requests.get(url)
    data = response.json()
    
    for park in data['data']:
        # Map to GreenSpace (parks, trails, etc.)
        space = GreenSpace(
            name=park.get('fullName', 'Unknown'),
            type='Park',  # Could be expanded to include trails, preserves, etc.
            address=', '.join([park.get('addresses', [{}])[0].get('line1', ''), park.get('addresses', [{}])[0].get('city', ''), park.get('addresses', [{}])[0].get('stateCode', '')]),
            state=park.get('addresses', [{}])[0].get('stateCode'),
            location=f"{park.get('latitude', '')}, {park.get('longitude', '')}",
            activities=', '.join([activity.get('name', '') for activity in park.get('activities', [])]),
            topics=', '.join([topic.get('name', '') for topic in park.get('topics', [])]),
            entrance_fees=park.get('entranceFees', [{}])[0].get('cost', 'Free') if park.get('entranceFees') else 'Free'
        )
        db.session.add(space)
    db.session.commit()
    print(f"Seeded {len(data['data'])} green spaces from /parks")

def seed_activities_events():
    total_seeded = 0
    
    # 1. Get events from /events endpoint
    events_url = f'{BASE_URL}/events?limit=500&api_key={NPS_API_KEY}'
    events_response = requests.get(events_url)
    events_data = events_response.json()
    
    for event in events_data['data']:
        date_obj = None
        if event.get('datestart'):
            try:
                date_obj = datetime.strptime(event.get('datestart'), '%Y-%m-%d').date()
            except ValueError:
                date_obj = None
        
        activity_event = ActivityEvent(
            name=event.get('title', 'Unknown'),
            location=event.get('location', 'Unknown'),
            time=event.get('times', [{}])[0].get('timeStart') if event.get('times') else None,
            date=date_obj,
            type=event.get('types', ['Event'])[0] if event.get('types') else 'Event',
            cost=event.get('feeinfo', 'Free')
        )
        db.session.add(activity_event)
        total_seeded += 1
    
    # 2. Get activities from /activities endpoint
    activities_url = f'{BASE_URL}/activities?limit=500&api_key={NPS_API_KEY}'
    activities_response = requests.get(activities_url)
    activities_data = activities_response.json()
    
    for activity in activities_data['data']:
        # Create activity entries from the activities endpoint
        activity_event = ActivityEvent(
            name=activity.get('name', 'Unknown Activity'),
            location='Various locations',
            time=None,
            date=None,
            type='Activity',
            cost='Varies'
        )
        db.session.add(activity_event)
        total_seeded += 1
    
    # 3. Get things to do from /thingstodo endpoint
    things_url = f'{BASE_URL}/thingstodo?limit=500&api_key={NPS_API_KEY}'
    things_response = requests.get(things_url)
    things_data = things_response.json()
    
    for thing in things_data['data']:
        activity_event = ActivityEvent(
            name=thing.get('title', 'Unknown'),
            location=thing.get('location', 'Unknown'),
            time=None,
            date=None,
            type='Things To Do',
            cost='Varies'
        )
        db.session.add(activity_event)
        total_seeded += 1
    
    db.session.commit()
    print(f"Seeded {total_seeded} activities/events from /events, /activities, and /thingstodo")

def seed_visitor_centers():
    # Use the dedicated visitorcenters endpoint
    url = f'{BASE_URL}/visitorcenters?limit=500&api_key={NPS_API_KEY}'
    response = requests.get(url)
    data = response.json()
    
    for vc in data['data']:
        # Map to VisitorCenter
        # Get the first image URL if available
        image_url = None
        if vc.get('images') and len(vc['images']) > 0:
            image_url = vc['images'][0].get('url')
        
        center = VisitorCenter(
            name=vc.get('name', 'Unknown'),
            state=vc.get('addresses', [{}])[0].get('stateCode') if vc.get('addresses') else None,
            location=vc.get('directionsInfo', 'Unknown'),
            hours='See website for details',  # NPS API doesn't provide structured hours
            amenities='Information, maps, exhibits',  # Default amenities
            image_url=image_url
        )
        db.session.add(center)
    db.session.commit()
    print(f"Seeded {len(data['data'])} visitor centers from /visitorcenters")

if __name__ == '__main__':
    with app.app_context():
        seed_green_spaces()
        seed_visitor_centers()
        seed_activities_events()
        print("All seeding complete!")