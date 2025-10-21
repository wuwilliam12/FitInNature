from . import create_app, db
from .models import GreenSpace, VisitorCenter, ActivityEvent
import requests
from datetime import datetime, date
from sqlalchemy import String, Text, select, or_, func
import re

app = create_app()

NPS_API_KEY = 'J6wJAjKJBXacLpp4IBySSXPzyrgndIHdqRWw1ye8'
BASE_URL = 'https://developer.nps.gov/api/v1'


# TODO check code
# ---------- HELPERS ----------
def normalize_parkcode(v):
    return v.strip().lower() if v else None

def get_valid_parkcodes() -> set[str]:
    codes = (
        db.session.query(GreenSpace.parkcode)
        .filter(GreenSpace.parkcode.isnot(None))
        .all()
    )
    # returns list of tuples [(code,), ...]
    return {normalize_parkcode(c[0]) for c in codes if c and c[0]}

def _codes(model):
    rows = db.session.execute(
        select(model.parkcode).where(model.parkcode.isnot(None))
    ).all()
    return {normalize_parkcode(r[0]) for r in rows if r[0]}

def _norm_coords_from_park(park):
    latlong = (park.get('latLong') or '').strip()
    if latlong:
        nums = re.findall(r'[-+]?\d+(?:\.\d+)?', latlong)
        if len(nums) >= 2:
            return f"{nums[0]},{nums[1]}"
    lat = (park.get('latitude') or '').strip()
    lon = (park.get('longitude') or '').strip()
    if lat and lon:
        return f"{lat},{lon}"
    return None

def extract_contacts(data, event_phone = None, event_email = None):
    contactphone = contactemail = "N/A"
    if event_phone or event_email:
        if event_phone:
            contactphone = event_phone
        if event_email:
            contactemail = event_email
    else:
        contacts = data.get('contacts')
        if contacts:
            phones = contacts.get('phoneNumbers')
            emails = contacts.get('emailAddresses')
            if phones and len(phones) > 0:
                contactphone = phones[0].get("phoneNumber", 'Unknown')
            if emails and len(emails) > 0:
                contactemail = emails[0].get("emailAddress", 'Unknown')

    contactphone = re.sub(r"\D", "", contactphone)
    if len(contactphone) != 10:
        contactphone = "N/A"
    else:
        contactphone = "(" + contactphone[:3] + ") " + contactphone[3:6] + "-" + contactphone[6:]
    return contactphone, contactemail

def is_incomplete(data: list, threshold: int = 0) -> bool:
    missing_count = 0

    for d in data:
        if d:
            if isinstance(d, (String, Text)) and (d._isnull or d == "N/A" or d == "Unknown" or len(d) < 1):
                missing_count += 1
            elif hasattr(d, "__iter__") and (len(d) < 1):
                missing_count += 1
        else:
            missing_count += 1
        
        if missing_count > threshold:
            return True
        
    return False

def cleanup_incomplete_visitor_centers():
    """
    Delete VisitorCenter rows that are missing more than 1 of:
      state, address, contactphone, contactemail.
    """
    # values we consider "missing" beyond NULL / empty
    # missing_values = tuple("N/A", "Unknown")

    # def is_missing(col):
    #     # TRIM + LOWER for robust comparison
    #     trimmed = func.trim(col)
    #     lowered = func.lower(trimmed)
    #     return or_(
    #         col.is_(None),
    #         trimmed == "",
    #         lowered.in_(missing_values),
    #     )

    # if [c.value for c in VisitorCenter.__table__.columns]

    # # CASE -> 1 if missing else 0, then sum across target columns
    # miss_state   = case((is_missing(VisitorCenter.state), 1), else_=0)
    # miss_address = case((is_missing(VisitorCenter.address), 1), else_=0)
    # miss_phone   = case((is_missing(VisitorCenter.contactphone), 1), else_=0)
    # miss_email   = case((is_missing(VisitorCenter.contactemail), 1), else_=0)

    # missing_count = miss_state + miss_address + miss_phone + miss_email
    
    incomplete = [or_(v == "N/A", v == "Unknown") for v in VisitorCenter.__table__.columns if isinstance(v.type, (String, Text))]

    q = db.session.query(GreenSpace).filter(or_(*incomplete))
    deleted = q.delete(synchronize_session=False)
    db.session.commit()
    print(f"[cleanup_incomplete] deleted GS={deleted}")

    q = db.session.query(VisitorCenter).filter(or_(*incomplete))
    deleted = q.delete(synchronize_session=False)
    db.session.commit()
    print(f"[cleanup_incomplete] deleted VC={deleted}")

    q = db.session.query(ActivityEvent).filter(or_(*incomplete))
    deleted = q.delete(synchronize_session=False)
    db.session.commit()
    print(f"[cleanup_incomplete] deleted AE={deleted}")


def cleanup_orphans_strict():
    # 1) compute intersection: parkcodes that appear in ALL THREE
    gs_codes = _codes(GreenSpace)
    vc_codes = _codes(VisitorCenter)
    ae_codes = _codes(ActivityEvent)
    keep = gs_codes & vc_codes & ae_codes  # only keep these parkcodes

    # 2) delete order matters (FK from ActivityEvent.parkcode -> GreenSpace.parkcode):
    #    delete AEs first, then VCs, then GSs.

    # Helper to delete by NOT IN keep (or parkcode IS NULL)
    def _delete_not_in_keep(model):
        q = db.session.query(model).filter(
            (model.parkcode.is_(None)) | (~model.parkcode.in_(keep))
        )
        count = q.delete(synchronize_session=False)
        return count

    deleted_ae = _delete_not_in_keep(ActivityEvent)
    deleted_vc = _delete_not_in_keep(VisitorCenter)

    deleted_gs = _delete_not_in_keep(GreenSpace)

    db.session.commit()
    print(
        f"[cleanup_orphans_strict] kept parkcodes={len(keep)} | "
        f"deleted AE={deleted_ae}, VC={deleted_vc}, GS={deleted_gs}"
    )

# ---------- GREEN SPACES ----------
def seed_green_spaces():
    GreenSpace.query.delete()
    db.session.commit()

    url = f'{BASE_URL}/parks?limit=500&api_key={NPS_API_KEY}'
    response = requests.get(url)
    park_data = response.json()

    total_seeded = 0
    for park in park_data['data']:
        park_address=', '.join([
            park.get('addresses', [{}])[0].get('line1', ''),
            park.get('addresses', [{}])[0].get('city', ''),
            park.get('addresses', [{}])[0].get('stateCode', '')
        ])

        park_hours = []
        if park.get('operatingHours') and len(park.get('operatingHours')) > 0 and park.get('operatingHours')[0].get('standardHours'):
            park_hours = park.get('operatingHours')[0].get('standardHours', 'Unknown')
        
        park_name=park.get('fullName', 'Unknown')
        park_parkcode=normalize_parkcode(park.get('parkCode', 'Unknown'))
        park_coordinates=_norm_coords_from_park(park)
        park_state=park.get('states', [])
        park_directions=park.get('directionsInfo', 'Unknown')
        park_directionsurl=park.get('directionsUrl', 'Unknown')
        park_url=park.get('url', 'Unknown')
        park_phone, park_email = extract_contacts(park)
        park_description=park.get('description', 'Unknown')
        park_activities=', '.join([a.get('name', '') for a in park.get('activities', [])])
        park_topics=', '.join([t.get('name', '') for t in park.get('topics', [])])
        park_images=[img.get("url") for img in (park.get("images") or []) if img.get("url")]

        park_attributes = [park_name, park_parkcode, park_address, park_state, park_directions, 
                           park_description, park_activities, park_topics]
        park_media = [park_coordinates, park_url, park_directionsurl, park_phone, park_email, park_images]
        if not is_incomplete(park_attributes) and not is_incomplete(park_media, len(park_media) - 3):
            space = GreenSpace(
                name=park_name,
                type='Park',
                parkcode=park_parkcode,

                coordinates=park_coordinates,
                address=park_address,
                state=park_state,
                directions=park_directions,
                directionsurl=park_directionsurl,

                hours=str(park_hours),

                entrance_fees=("$" + park.get('entranceFees', [{}])[0].get('cost')) if park.get('entranceFees') else 'Free',
                
                url=park_url,
                contactphone=park_phone,
                contactemail=park_email,

                description=park_description,
                activities=park_activities,
                topics=park_topics,

                images=park_images
            )
            db.session.add(space)
            total_seeded += 1

    db.session.commit()
    print(f"Seeded {total_seeded} green spaces from /parks")


# ---------- VISITOR CENTERS ----------
def seed_visitor_centers():
    VisitorCenter.query.delete()
    db.session.commit()

    # Use the dedicated visitorcenters endpoint
    url = f'{BASE_URL}/visitorcenters?limit=800&api_key={NPS_API_KEY}'
    response = requests.get(url)
    vc_data = response.json()
    valid = get_valid_parkcodes()

    total_seeded = dropped = 0
    for vc in vc_data['data']:
        vc_code = normalize_parkcode(vc.get('parkCode'))
        if not vc_code or vc_code not in valid:
            dropped += 1
            continue

        vc_address = ', '.join([
            vc.get('addresses', [{}])[0].get('line1', ''),
            vc.get('addresses', [{}])[0].get('city', ''),
            vc.get('addresses', [{}])[0].get('stateCode', '')
        ]) if vc.get('addresses') else "Unknown"

        vc_hours = []
        if vc.get('operatingHours') and len(vc.get('operatingHours')) > 0 and vc.get('operatingHours')[0].get('standardHours'):
            vc_hours = vc.get('operatingHours')[0].get('standardHours', 'Unknown')

        vc_name = vc.get('name', 'Unknown')
        vc_coordinates = vc.get('latLong', 'Unknown')
        vc_directions=vc.get('directionsInfo', 'Unknown')
        vc_directionsurl=vc.get('directionsUrl', 'Unknown')
        vc_state=vc.get('addresses', [{}])[0].get('stateCode') if vc.get('addresses') else "Unknown"
        vc_url=vc.get('url', 'Unknown')
        vc_phone, vc_email = extract_contacts(vc)
        vc_description=vc.get('description', 'Unknown')
        vc_amenities=', '.join(vc.get('amenities', []))
        vc_images=[img.get("url") for img in (vc.get("images") or []) if img.get("url")]

        vc_attributes = [vc_name, vc_code, vc_address, vc_directions, vc_state, vc_hours, 
                         vc_description, vc_amenities]
        vc_media = [vc_coordinates, vc_directionsurl, vc_phone, vc_email, vc_images]
        if not is_incomplete(vc_attributes) and not is_incomplete(vc_media, len(vc_media) - 3):
            center = VisitorCenter(
                name=vc_name,
                parkcode=vc_code,

                coordinates=vc_coordinates,
                address=vc_address,
                directions=vc_directions,
                directionsurl=vc_directionsurl,
                state=vc_state,

                hours=str(vc_hours),

                url=vc_url,
                contactphone=vc_phone,
                contactemail=vc_email,

                description=vc_description,
                amenities=vc_amenities,

                images=vc_images
            )
            db.session.add(center)
            total_seeded += 1

    db.session.commit()
    print(f"Seeded {total_seeded} visitor centers from /visitorcenters, dropped(no matching parkcode)={dropped}")


# ---------- ACTIVITIES / EVENTS ----------
def seed_activities_events():
    ActivityEvent.query.delete()
    db.session.commit()

    valid = get_valid_parkcodes()
    total_seeded = dropped = 0
    page = 1
    today = datetime.strptime(date.today().strftime('%Y-%m-%d'), '%Y-%m-%d').date()

    gs_map = {
        normalize_parkcode(pc): name
        for (pc, name) in db.session.query(GreenSpace.parkcode, GreenSpace.name)
        .filter(GreenSpace.parkcode.isnot(None))
        .all()
    }

    # 1. Get events from /events endpoint
    while True:
        events_url = f'{BASE_URL}/events?pageNumber={page}&api_key={NPS_API_KEY}'
        events_response = requests.get(events_url)
        events_data = events_response.json()

        if (not events_data.get("data", [])) or (total_seeded > 1000):
            break

        for event in events_data['data']:
            event_code = normalize_parkcode(event.get('sitecode'))
            if not event_code or event_code not in valid:
                dropped += 1
                continue

            event_date = "Unknown"
            if event.get('datestart'):
                try:
                    if (event.get('isrecurring')) and (len(event.get('dates')) > 0):
                        event_date = datetime.strptime(event.get('dates')[0], '%Y-%m-%d').date()
                    else:
                        event_date = datetime.strptime(event.get('datestart'), '%Y-%m-%d').date()
                except ValueError:
                    event_date = "Unknown"

            event_times = []
            if event.get('times'):
                for t in event.get('times'):
                    if t.get('timestart') and t.get('timeend'):
                        event_times += [f"{t.get('timestart')} - {t.get('timeend')}"]

            event_name = event.get('title', 'Unknown')
            event_eventid = event.get('id', 'Unknown')
            event_coordinates = event.get('latitude') + "," + event.get('longitude') if event.get('latitude') and event.get('longitude') else None
            event_contactphone, event_contactemail = extract_contacts(event, event.get('contacttelephonenumber'), event.get('contactemailaddress'))
            event_category=event.get('category', 'Unknown')
            event_type = event.get('types', ['Event'])[0] if event.get('types') else 'Event'
            event_infourl = event.get('infourl', 'Unknown')
            event_regresurl = event.get('regresurl', 'Unknown')
            event_description=event.get('description', 'Unknown')
            event_images=[img.get("url") for img in (event.get("images") or []) if img.get("url")]

            event_attributes = [event_name, event_code, event_date, event_times, event_category]
            event_media = [event_coordinates, event_contactphone, event_contactemail, event_infourl, 
                           event_regresurl, event_images]
            if (not is_incomplete(event_attributes)) and not is_incomplete(event_media, len(event_media) - 3) \
                    and (event_name != "Closed") and (event_name != "Closed ") \
                    and (event_type != "Other") and (event_date >= today):
                activity_event = ActivityEvent(
                    name=event_name,
                    eventid=event_eventid,
                    parkcode=event_code,
                    coordinates=event_coordinates,

                    date=event_date,
                    time=', '.join(event_times),
                    
                    cost='Free' if event.get('isfree') else 'Paid',

                    contactphone=event_contactphone,
                    contactemail=event_contactemail, 

                    type=event_type,
                    category=event_category,
                    infourl = event_infourl,
                    regresurl = event_regresurl,
                    description=event_description,

                    images=event_images
                )
                db.session.add(activity_event)
                total_seeded += 1

        page += 1

    db.session.commit()
    print(f"Seeded {total_seeded} activities/events from /events, dropped(no matching parkcode)={dropped}")


# ---------- MAIN ----------
if __name__ == '__main__':
    with app.app_context():
        seed_green_spaces()
        seed_visitor_centers()
        seed_activities_events()
        # cleanup_incomplete_visitor_centers()
        cleanup_orphans_strict()
        print("All seeding complete!")
