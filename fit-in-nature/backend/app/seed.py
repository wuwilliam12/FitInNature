from . import create_app, db
from .models import GreenSpace, VisitorCenter, ActivityEvent
import requests
from datetime import datetime, date
from sqlalchemy import select, or_, func, case
import json, re, html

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


# TODO check code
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

import re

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

def strip_html(s: str) -> str:
    """
    Decodes \\uXXXX escapes like \\u003C, unescapes HTML entities,
    strips all HTML tags, and normalizes whitespace.
    """
    # If the string literally contains sequences like "\u003C"
    # decode them to real characters first:
    if r"\u00" in s or r"\u003" in s:
        try:
            s = s.encode("utf-8").decode("unicode_escape")
        except UnicodeDecodeError:
            pass  # leave as-is if decoding fails

    # Unescape HTML entities (e.g., &amp; -> &)
    s = html.unescape(s)

    # (Optional) turn paragraph/line break tags into newlines before stripping others
    s = re.sub(r"(?i)</?(br|p|div)\s*/?>", "\n", s)

    # Strip all remaining tags
    s = re.sub(r"<[^>]+>", "", s)

    # Collapse whitespace
    return re.sub(r"[ \t]+\n", "\n", re.sub(r"\s+", " ", s)).strip()

def cleanup_incomplete_visitor_centers(threshold: int = 2) -> int:
    """
    Delete VisitorCenter rows that are missing more than `threshold-1` of:
      state, address, contactphone, contactemail.
    Default: delete rows missing >= 2 of these fields.

    Returns the number of rows deleted.
    """
    # values we consider "missing" beyond NULL / empty
    missing_sentinels = tuple(s.lower() for s in ("N/A", "Unknown"))

    def is_missing(col):
        # TRIM + LOWER for robust comparison
        trimmed = func.trim(col)
        lowered = func.lower(trimmed)
        return or_(
            col.is_(None),
            trimmed == "",
            lowered.in_(missing_sentinels),
        )

    # CASE -> 1 if missing else 0, then sum across target columns
    miss_state   = case((is_missing(VisitorCenter.state), 1), else_=0)
    miss_address = case((is_missing(VisitorCenter.address), 1), else_=0)
    miss_phone   = case((is_missing(VisitorCenter.contactphone), 1), else_=0)
    miss_email   = case((is_missing(VisitorCenter.contactemail), 1), else_=0)

    missing_count = miss_state + miss_address + miss_phone + miss_email

    q = db.session.query(VisitorCenter).filter(missing_count >= threshold)
    deleted = q.delete(synchronize_session=False)
    db.session.commit()

    print(f"[cleanup_incomplete_visitor_centers] deleted VC={deleted} (threshold={threshold})")
    return deleted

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

    # If you actually use the many-to-many junctions, clear any dangling links
    # (skip this if you don’t populate those tables).
    # Delete links whose parent records are gone.
    # Example for VC<->GS:
    #   1) collect valid GS/VC IDs that remain
    #   2) delete rows whose ids aren't in those sets
    # (Optional; uncomment if junctions are used.)
    #
    # remaining_gs_ids = {x[0] for x in db.session.execute(select(GreenSpace.id)).all()}
    # remaining_vc_ids = {x[0] for x in db.session.execute(select(VisitorCenter.id)).all()}
    # remaining_ae_ids = {x[0] for x in db.session.execute(select(ActivityEvent.id)).all()}
    #
    # db.session.execute(
    #     visitor_center_green_spaces.delete().where(
    #         ~visitor_center_green_spaces.c.green_space_id.in_(remaining_gs_ids) |
    #         ~visitor_center_green_spaces.c.visitor_center_id.in_(remaining_vc_ids)
    #     )
    # )
    # db.session.execute(
    #     green_space_activities_events.delete().where(
    #         ~green_space_activities_events.c.green_space_id.in_(remaining_gs_ids) |
    #         ~green_space_activities_events.c.activity_event_id.in_(remaining_ae_ids)
    #     )
    # )
    # db.session.execute(
    #     visitor_center_activities_events.delete().where(
    #         ~visitor_center_activities_events.c.visitor_center_id.in_(remaining_vc_ids) |
    #         ~visitor_center_activities_events.c.activity_event_id.in_(remaining_ae_ids)
    #     )
    # )

    deleted_gs = _delete_not_in_keep(GreenSpace)

    db.session.commit()
    print(
        f"[cleanup_orphans_strict] kept parkcodes={len(keep)} | "
        f"deleted AE={deleted_ae}, VC={deleted_vc}, GS={deleted_gs}"
    )


def seed_green_spaces():
    GreenSpace.query.delete()
    db.session.commit()

    url = f'{BASE_URL}/parks?limit=500&api_key={NPS_API_KEY}'
    response = requests.get(url)
    park_data = response.json()

    for park in park_data['data']:
        phone, email = extract_contacts(park.get('contacts', {}))
        # hours = format_hours(park.get('operatingHours', []))
        hours = []
        if park.get('operatingHours') and len(park.get('operatingHours')) > 0 and park.get('operatingHours')[0].get('standardHours'):
            hours = park.get('operatingHours')[0].get('standardHours', 'Unknown')

        image_urls = [img.get("url") for img in (park.get("images") or []) if img.get("url")]

        space = GreenSpace(
            name=park.get('fullName', 'Unknown'),
            type='Park',
            parkcode=normalize_parkcode(park.get('parkCode', 'Unknown')),
            coordinates=_norm_coords_from_park(park),
            address=', '.join([
                park.get('addresses', [{}])[0].get('line1', ''),
                park.get('addresses', [{}])[0].get('city', ''),
                park.get('addresses', [{}])[0].get('stateCode', '')
            ]),
            state=park.get('states', []),
            directions=park.get('directionsInfo', 'Unknown'),
            directionsurl=park.get('directionsUrl', 'Unknown'),
            activities=', '.join([a.get('name', '') for a in park.get('activities', [])]),
            topics=', '.join([t.get('name', '') for t in park.get('topics', [])]),
            entrance_fees=park.get('entranceFees', [{}])[0].get('cost', 'Free') if park.get('entranceFees') else 'Free',
            url=park.get('url', 'Unknown'),
            contactphone=phone,
            contactemail=email,
            hours=str(hours),
            description=park.get('description', 'Unknown'),
            images=image_urls
        )
        db.session.add(space)

    db.session.commit()
    print(f"Seeded {len(park_data['data'])} green spaces from /parks")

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

            event_type = event.get('types', ['Event'])[0] if event.get('types') else 'Event'

            date_obj = None
            if event.get('datestart'):
                try:
                    if (event.get('isrecurring')) and (len(event.get('dates')) > 0):
                        date_obj = datetime.strptime(event.get('dates')[0], '%Y-%m-%d').date()
                    else:
                        date_obj = datetime.strptime(event.get('datestart'), '%Y-%m-%d').date()
                except ValueError:
                    date_obj = None

            times = []
            if event.get('times'):
                for t in event.get('times'):
                    if t.get('timestart') and t.get('timeend'):
                        times += [f"{t.get('timestart')} - {t.get('timeend')}"]

            image_urls = [img.get("url") for img in (event.get("images") or []) if img.get("url")]

            if (event.get('title', 'Unknown') != "Closed") and (event.get('title', 'Unknown') != "Closed ") and (event_type != "Other") and (date_obj == None or date_obj >= today):
                activity_event = ActivityEvent(
                    name=event.get('title', 'Unknown'),
                    eventid=event.get('id', 'Unknown'),
                    parkcode=event_code,
                    location=gs_map.get(event_code) or event.get('location', 'Unknown'),
                    time=', '.join(times),
                    date=date_obj,
                    contactphone=event.get('contacttelephonenumber', 'Unknown'),
                    contactemail=event.get('contactemailaddress', 'Unknown'), 
                    type=event_type,
                    category=event.get('category', 'Unknown'),
                    cost='Free' if event.get('isfree') else 'Paid',
                    description=strip_html(event.get('description', 'Unknown')),
                    images=image_urls
                )
                db.session.add(activity_event)
                total_seeded += 1

        page += 1

    db.session.commit()
    print(f"Seeded {total_seeded} activities/events from /events, dropped(no matching parkcode)={dropped}")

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

        # Map to VisitorCenter
        hours = []
        if vc.get('operatingHours') and len(vc.get('operatingHours')) > 0 and vc.get('operatingHours')[0].get('standardHours'):
            hours = vc.get('operatingHours')[0].get('standardHours', 'Unknown')

        # Get the image URLs if available
        image_urls = [img.get("url") for img in (vc.get("images") or []) if img.get("url")]

        phone = ""
        email = ""
        if vc.get('contacts'):
            if vc.get('contacts').get('phoneNumbers'):
                phone = vc.get('contacts').get('phoneNumbers')[0].get("phoneNumber", 'Unknown')
            if vc.get('contacts').get('emailAddresses'):
                email = vc.get('contacts').get('emailAddresses')[0].get("emailAddress", 'Unknown')

        center = VisitorCenter(
            name=vc.get('name', 'Unknown'),
            state=vc.get('addresses', [{}])[0].get('stateCode') if vc.get('addresses') else None,
            parkcode=vc_code,
            directions=vc.get('directionsInfo', 'Unknown'),
            directionsurl=vc.get('directionsUrl', 'Unknown'), #ADD
            coordinates=vc.get('latLong', 'Unknown'),
            address=', '.join([
                vc.get('addresses', [{}])[0].get('line1', ''),
                vc.get('addresses', [{}])[0].get('city', ''),
                vc.get('addresses', [{}])[0].get('stateCode', '')
            ]) if vc.get('addresses') else None,
            hours=str(hours),
            url=vc.get('url', 'Unknown'),
            contactphone=phone,
            contactemail=email,
            amenities=', '.join(vc.get('amenities', [])),
            description=vc.get('description', 'Unknown'),
            images=image_urls
        )
        db.session.add(center)
        total_seeded += 1

    db.session.commit()
    print(f"Seeded {total_seeded} visitor centers from /visitorcenters, dropped(no matching parkcode)={dropped}")

if __name__ == '__main__':
    with app.app_context():
        seed_green_spaces()
        seed_visitor_centers()
        seed_activities_events()
        cleanup_incomplete_visitor_centers()
        cleanup_orphans_strict()
        print("All seeding complete!")