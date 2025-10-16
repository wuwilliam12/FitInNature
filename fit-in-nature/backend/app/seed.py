from . import create_app, db
from .models import GreenSpace, VisitorCenter, ActivityEvent
import requests
from datetime import datetime, date

app = create_app()

NPS_API_KEY = 'J6wJAjKJBXacLpp4IBySSXPzyrgndIHdqRWw1ye8' 
BASE_URL = 'https://developer.nps.gov/api/v1'

def extract_contacts(contacts):
    """Return (phone, email) tuple from NPS contacts dict."""
    if not contacts:
        return "N/A", "N/A"
    phone = (
        next(
            (
                p.get("phoneNumber")
                for p in contacts.get("phoneNumbers", [])
                if p.get("type", "").lower() == "voice"
            ),
            None,
        )
        or (contacts.get("phoneNumbers", [{}])[0].get("phoneNumber") if contacts.get("phoneNumbers") else "N/A")
    )

    email = (
        contacts.get("emailAddresses", [{}])[0].get("emailAddress")
        if contacts.get("emailAddresses")
        else "N/A"
    )

    return phone or "N/A", email or "N/A"

def format_hours(operating_hours=None):
    """
    Convert NPS API operatingHours data into a readable string.
    Example output: "Mon: 9:00 AM - 5:00 PM | Tue: 9:00 AM - 5:00 PM"
    """
    if not operating_hours:
        return "See park website for details."
    
    oh = operating_hours[0] if operating_hours else {}
    if "description" in oh and oh["description"]:
        return oh["description"]
    
    std = oh.get("standardHours", {})
    days = [
        ("sunday", "Sun"),
        ("monday", "Mon"),
        ("tuesday", "Tue"),
        ("wednesday", "Wed"),
        ("thursday", "Thu"),
        ("friday", "Fri"),
        ("saturday", "Sat"),
    ]

    formatted_days = [
        f"{label}: {std.get(day)}"
        for day, label in days
        if std.get(day)
    ]

    return " | ".join(formatted_days) if formatted_days else "See park website for details."

def seed_green_spaces():
    url = f'{BASE_URL}/parks?limit=500&fields=addresses,entranceFees,operatingHours,contacts,description,activities,topics,latLong&api_key={NPS_API_KEY}'
    response = requests.get(url)
    data = response.json()

    for park in data['data']:
        phone, email = extract_contacts(park.get('contacts', {}))
        hours = format_hours(park.get('operatingHours', []))
        space = GreenSpace(
            name=park.get('fullName', 'Unknown'),
            type='Park',
            address=', '.join([
                park.get('addresses', [{}])[0].get('line1', ''),
                park.get('addresses', [{}])[0].get('city', ''),
                park.get('addresses', [{}])[0].get('stateCode', '')
            ]),
            state=park.get('addresses', [{}])[0].get('stateCode'),
            location=f"{park.get('latitude', '')}, {park.get('longitude', '')}",
            activities=', '.join([a.get('name', '') for a in park.get('activities', [])]),
            topics=', '.join([t.get('name', '') for t in park.get('topics', [])]),
            entrance_fees=park.get('entranceFees', [{}])[0].get('cost', 'Free') if park.get('entranceFees') else 'Free',
            phone=phone,
            email=email,
            hours=hours
        )
        db.session.add(space)
    
    db.session.commit()
    print(f"Seeded {len(data['data'])} green spaces from /parks")

def seed_activities_events():
    ActivityEvent.query.delete()
    db.session.commit()

    total_seeded = 0
    page = 1
    
    # 1. Get events from /events endpoint
    while True:
        events_url = f'{BASE_URL}/events?pageNumber={page}&fields=title,id,location,times,types,catergory,feeinfo&api_key={NPS_API_KEY}'
        events_response = requests.get(events_url)
        events_data = events_response.json()

        if (not events_data.get("data", [])):
            break
        
        for event in events_data['data']:
            event_type = event.get('types', ['Event'])[0] if event.get('types') else 'Event'

            today = datetime.strptime(date.today().strftime('%Y-%m-%d'), '%Y-%m-%d').date()
            date_obj = None
            if event.get('datestart'):
                try:
                    if (event.get('isrecurring')) and (len(event.get('dates')) > 0):
                        date_obj = datetime.strptime(event.get('dates')[0], '%Y-%m-%d').date()
                    else:
                        date_obj = datetime.strptime(event.get('datestart'), '%Y-%m-%d').date()
                except ValueError:
                    date_obj = None
            
            if (event.get('title', 'Unknown') != "Closed") and (event.get('title', 'Unknown') != "Closed ") and (event_type != "Other") and (date_obj == None or date_obj >= today):
                activity_event = ActivityEvent(
                    name=event.get('title', 'Unknown'),
                    eventid=event.get('id', 'Unknown'),
                    location=event.get('location', 'Unknown'),
                    time=event.get('times', [{}])[0].get('timeStart') if event.get('times') else None,
                    date=date_obj,
                    type=event.get('types', ['Event'])[0] if event.get('types') else 'Event',
                    category=event.get('category', 'Unknown'),
                    cost=event.get('feeinfo', 'Free')
                )
                db.session.add(activity_event)
                total_seeded += 1

        page += 1
    
    # # 2. Get activities from /activities endpoint
    # activities_url = f'{BASE_URL}/activities?limit=500&api_key={NPS_API_KEY}'
    # activities_response = requests.get(activities_url)
    # activities_data = activities_response.json()
    
    # for activity in activities_data['data']:
    #     # Create activity entries from the activities endpoint
    #     activity_event = ActivityEvent(
    #         name=activity.get('name', 'Unknown Activity'),
    #         eventid=None,
    #         location='Various locations',
    #         time=None,
    #         date=None,
    #         type='Activity',
    #         category=None,
    #         cost='Varies'
    #     )
    #     db.session.add(activity_event)
    #     total_seeded += 1
    
    # # 3. Get things to do from /thingstodo endpoint
    # things_url = f'{BASE_URL}/thingstodo?limit=500&api_key={NPS_API_KEY}'
    # things_response = requests.get(things_url)
    # things_data = things_response.json()
    
    # for thing in things_data['data']:
    #     activity_event = ActivityEvent(
    #         name=thing.get('title', 'Unknown'),
    #         eventid=None,
    #         location=None,
    #         time=None,
    #         date=None,
    #         type='Things To Do',
    #         category=None,
    #         cost='Varies'
    #     )
    #     db.session.add(activity_event)
    #     total_seeded += 1
    
    db.session.commit()
    print(f"Seeded {total_seeded} activities/events from /events, /activities, and /thingstodo")

def seed_visitor_centers():
    # Use the dedicated visitorcenters endpoint
    url = f'{BASE_URL}/visitorcenters?limit=800&api_key={NPS_API_KEY}'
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