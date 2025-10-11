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
    page = 0
    per_page = 50
    total_added = 0

    while True:
        url = (
            f"{BASE_URL}events?"
            f"parkCode=&pageNumber={page}&limit={per_page}&api_key={NPS_API_KEY}"
        )
        r = requests.get(url, timeout=30)
        r.raise_for_status()
        payload = r.json()

        items = payload.get("data", [])
        if not items:
            break

        for ev in items:
            ev_types = ev.get("types") or []
            prog_event = ProgramEvent(
                name=ev.get("title") or "Unknown",
                date=ev.get("datestart"),
                location=ev.get("location") or "Unknown",
                type=(ev_types[0] if ev_types else "Event"),
                cost=ev.get("feeinfo") or "Free",
            )
            db.session.add(prog_event)

        db.session.commit()
        total_added += len(items)
        page += 1

    print(f"Seeded {total_added} events")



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