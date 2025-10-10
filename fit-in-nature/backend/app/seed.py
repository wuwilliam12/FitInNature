from . import create_app, db
from .models import GreenSpace, Community, ProgramEvent
import requests

app = create_app()

NPS_API_KEY = 'J6wJAjKJBXacLpp4IBySSXPzyrgndIHdqRWw1ye8'
BASE_URL = 'https://developer.nps.gov/api/v1'

def seed_parks():
    url = f'{BASE_URL}/parks?limit=500&api_key={NPS_API_KEY}'
    response = requests.get(url)
    data = response.json()
    
    for park in data['data']:
        # Map to GreenSpace
        space = GreenSpace(
            name=park.get('fullName', 'Unknown'),
            address=', '.join([park.get('addresses', [{}])[0].get('line1', ''), park.get('addresses', [{}])[0].get('city', ''), park.get('addresses', [{}])[0].get('stateCode', '')]),
            type='Park',
            lat=park.get('latitude'),
            lon=park.get('longitude'),
            city=park.get('addresses', [{}])[0].get('city'),
            state=park.get('addresses', [{}])[0].get('stateCode'),
            source='nps',
            external_id=park.get('parkCode')
        )
        db.session.add(space)
    db.session.commit()
    print(f"Seeded {len(data['data'])} parks")

def seed_events():
    url = f'{BASE_URL}/events?limit=500&api_key={NPS_API_KEY}'
    response = requests.get(url)
    data = response.json()
    
    for event in data['data']:
        # Map to ProgramEvent
        prog_event = ProgramEvent(
            name=event.get('title', 'Unknown'),
            date=event.get('datestart'), 
            location=event.get('location', 'Unknown'),
            type=event.get('types', [''])[0] if event.get('types') else 'Event',
            cost=event.get('feeinfo', 'Free') 
        )
        db.session.add(prog_event)
    db.session.commit()
    print(f"Seeded {len(data['data'])} events")

def seed_visitor_centers():
    url = f'{BASE_URL}/visitorcenters?limit=500&api_key={NPS_API_KEY}'
    response = requests.get(url)
    data = response.json()
    
    for vc in data['data']:
        # Map to GreenSpace as type Visitor Center
        space = GreenSpace(
            name=vc.get('name', 'Unknown'),
            address=vc.get('directionsInfo', 'Unknown'),
            type='Visitor Center',
            lat=vc.get('latitude'),
            lon=vc.get('longitude'),
            source='nps',
            external_id=vc.get('id')
        )
        db.session.add(space)
    db.session.commit()
    print(f"Seeded {len(data['data'])} visitor centers")

if __name__ == '__main__':
    with app.app_context():
        seed_parks()
        seed_events()
        seed_visitor_centers()
        print("All seeding complete!")