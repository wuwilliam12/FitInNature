import json
import os
import re
import typing
from collections.abc import Sequence
from datetime import date, datetime

import requests
from sqlalchemy import select

from . import create_app, db
from .models import ActivityEvent, GreenSpace, VisitorCenter
from .relate import backfill_relationships

NPS_API_KEY = "J6wJAjKJBXacLpp4IBySSXPzyrgndIHdqRWw1ye8"
BASE_URL = "https://developer.nps.gov/api/v1"


# ---------- HELPERS ----------
def get_parkcodes(model):
    codes = db.session.execute(
        select(model.parkcode).where(model.parkcode.isnot(None))
    ).all()
    return {c[0] for c in codes if c[0]}


def extract_contacts(contacts, event_phone=None, event_email=None):
    contactphone = contactemail = "N/A"
    if event_phone or event_email:
        if event_phone:
            contactphone = event_phone
        if event_email:
            contactemail = event_email
    elif contacts:
        phones = contacts.get("phoneNumbers")
        emails = contacts.get("emailAddresses")
        if phones and len(phones) > 0:
            contactphone = phones[0].get("phoneNumber", "Unknown")
        if emails and len(emails) > 0:
            contactemail = emails[0].get("emailAddress", "Unknown")

    contactphone = re.sub(r"\D", "", contactphone)
    if len(contactphone) != 10:
        contactphone = "N/A"
    else:
        contactphone = (
            "(" + contactphone[:3] + ") " + contactphone[3:6] + "-" + contactphone[6:]
        )
    return contactphone, contactemail


def extract_lat_lng(data):
    lat = lng = "N/A"
    if data.get("latitude") and data.get("longitude"):
        lat = data.get("latitude")
        lng = data.get("longitude")
    elif data.get("latLong"):
        lat = data.get("latLong")[0][:4]
        lng = data.get("latLong")[1][:4]
    if len(lat) < 1 or len(lng) < 1:
        lat = lng = "N/A"

    mapurl = "N/A"
    if lat != "N/A" and lng != "N/A":
        mapurl = (
            "https://www.google.com/maps?q="
            + str(lat)
            + ","
            + str(lng)
            + "&z=14&output=embed"
        )
    return lat, lng, mapurl


def extract_hours(operatinghours):
    hours = []
    todayshours = ""
    if (
        operatinghours
        and len(operatinghours) > 0
        and operatinghours[0].get("standardHours")
    ):
        hours = operatinghours[0].get("standardHours", "Unknown")
        weekday_names = [
            "monday",
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday",
            "sunday",
        ]
        today = weekday_names[datetime.now().weekday()]
        if hours[today]:
            todayshours = hours[today]
    return hours, todayshours


def extract_image(imagesurls):
    image = "N/A"
    if imagesurls and imagesurls[0] and imagesurls[0].get("url"):
        image = imagesurls[0].get("url")
    if image[0] == "/":
        image = "https://www.nps.gov" + image
    if len(image) < 1:
        image = "N/A"
    return image


def is_incomplete(data: list, threshold: int = 0) -> bool:
    missing_count = 0
    for d in data:
        if d:
            if (
                d is None
                or d == "N/A"
                or d == "Unknown"
                or (hasattr(d, "__len__") and len(d) < 1)
            ):
                missing_count += 1
        else:
            missing_count += 1

        if missing_count > threshold:
            return True
    return False


def cleanup_unrelated_instances():
    gs_codes = get_parkcodes(GreenSpace)
    vc_codes = get_parkcodes(VisitorCenter)
    ae_codes = get_parkcodes(ActivityEvent)
    related = gs_codes.intersection(vc_codes, ae_codes)

    def delete_unrelated(model):
        q = db.session.query(model).filter(
            (model.parkcode.is_(None)) | (~model.parkcode.in_(related))
        )
        count_deleted = q.delete(synchronize_session=False)
        db.session.commit()
        count_kept = db.session.query(model).count()
        return count_deleted, count_kept

    gs_deleted, gs_kept = delete_unrelated(GreenSpace)
    vc_deleted, vc_kept = delete_unrelated(VisitorCenter)
    ae_deleted, ac_kept = delete_unrelated(ActivityEvent)

    print(
        f"cleanup_unrelated_instances complete | "
        f"deleted GS={gs_deleted}, VC={vc_deleted}, AE={ae_deleted} | "
        f"kept GS={gs_kept}, VC={vc_kept}, AE={ac_kept}"
    )


# TODO check code
def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip().lower())


def _before_dash(s: str) -> str:
    # "water - bottle-filling station" -> "water"
    return re.split(r"\s*-\s*", s, maxsplit=1)[0]


def _to_items(value):
    """
    Accept JSON/list/tuple/comma-separated string and return a list of clean strings.
    Skips falsy/'Unknown'.
    """
    if value is None:
        return []
    if isinstance(value, (list, tuple)):
        return [
            str(x)
            for x in value
            if str(x).strip() and str(x).strip().lower() != "unknown"
        ]
    v = str(value).strip()
    if not v or v.lower() == "unknown":
        return []
    try:
        parsed = json.loads(v)
        if isinstance(parsed, list):
            return [
                str(x)
                for x in parsed
                if str(x).strip() and str(x).strip().lower() != "unknown"
            ]
    except Exception:
        pass
    return [
        part
        for part in (p.strip() for p in v.split(","))
        if part and part.lower() != "unknown"
    ]


# --- Amenity whitelist (normalized & hyphen-collapsed upstream) ---
_AMENITY_WHITELIST = {
    _norm(s)
    for s in [
        "assistive listening systems",
        "atm/cash machine",
        "baby changing station",
        "benches/seating",
        "bus/shuttle stop",
        "electrical outlet/cell phone charging",
        "first aid/medical care available",
        "food/drink",
        "gifts/souvenirs/books",
        "grill",
        "historical/interpretive information/exhibits",
        "internet/wifi available",
        "locker/storage",
        "parking",
        "pet waste disposal",
        "pets allowed",
        "picnic table",
        "playground",
        "recycling",
        "restroom",
        "water",
        "wheelchair accessible",
    ]
}

# ---- Canonical designation mapping ----
_DESIGNATION_MAP = {
    "national and state parks": "Park",
    "national park": "Park",
    "park": "Park",
    "parkway": "Parkway",
    "national battlefield": "Battlefield",
    "national battlefield park": "Battlefield",
    "national historic site": "Historic Site",
    "national historic trail": "Historic Site",
    "national historical park": "Historical Park",
    "national historical park and preserve": "Historical Park",
    "part of colonial national historical park": "Historical Park",
    "national military park": "Military Park",
    "national monument": "Monument",
    "national monument and historic shrine": "Monument",
    "national preserve": "Preserve",
    "national seashore": "National Seashore",
    "national recreation area": "Recreation Area",
    "national river & recreation area": "Recreation Area",
}


def canonical_designation(raw: str | None) -> str:
    n = _norm(_before_dash(raw or ""))
    if not n:
        return "other"
    return _DESIGNATION_MAP.get(n, n)  # fall back to normalized original


# --- Global collectors (filled during seeding) ---
COLLECT: dict = {
    "activity_event_states": set(),
    "activity_event_types": set(),
    "greenspace_states": set(),
    "greenspace_designations": set(),
    "visitorcenter_states": set(),
    "visitorcenter_amenities": set(),  # filtered + hyphen-collapsed + normalized
}


def compute_filtered_amenities(raw_amenities: typing.Union[str, Sequence[str]]) -> str:
    """
    From raw 'amenities' (CSV/JSON/list) produce a short, readable,
    comma-separated string that includes only *filterable* amenities.
    - collapse text before " - "
    - normalize and match against your canonical amenity set
    - dedupe while preserving first-seen order
    - pretty-case the output (Title Case + keep slashes)
    """
    items = _to_items(raw_amenities)
    seen, kept = set(), []

    for item in items:
        base = _before_dash(item)  # e.g., "Water - Drinking/Potable" -> "Water"
        normed = _norm(base)  # e.g., "water"
        if normed in _AMENITY_WHITELIST and normed not in seen:
            # Pretty label: title-case words, preserve slashes
            pretty = "/".join(
                [
                    " ".join(w.capitalize() for w in seg.split())
                    for seg in base.split("/")
                ]
            )
            kept.append(pretty)
            seen.add(normed)

    return "\n".join(kept)


def build_park_index():
    rows = db.session.execute(
        select(
            GreenSpace.parkcode,
            GreenSpace.name,
            GreenSpace.latitude,
            GreenSpace.longitude,
            GreenSpace.mapurl,
            GreenSpace.id,
        )
    ).all()
    # { "yose": {"name": "...", "lat": "...", "lon": "...", "mapurl": "...", "id": 123} }
    return {
        parkcode: {
            "name": name,
            "lat": lat,
            "lon": lon,
            "mapurl": mapurl,
            "id": gid,
        }
        for (parkcode, name, lat, lon, mapurl, gid) in rows
        if parkcode
    }


# TODO add new API's to README, about page, and tech report
def state_abbr_from_latlon(lat: float, lon: float) -> str | None:
    url = "https://geo.fcc.gov/api/census/area"
    params = typing.cast(
        "dict[str, str | int | float | typing.Iterable[str | int | float] | None]",
        {"lat": lat, "lon": lon, "format": "json"},
    )
    r = requests.get(url, params, timeout=5)
    j = r.json()
    if j.get("results"):
        return j["results"][0].get("state_code")  # e.g., "TX"
    return None


# ---------- GREEN SPACES ----------
# pylint: disable=too-many-locals
def seed_green_spaces():
    GreenSpace.query.delete()
    db.session.commit()

    url = f"{BASE_URL}/parks?limit=500&api_key={NPS_API_KEY}"
    response = requests.get(url, timeout=10)
    park_data = response.json()
    total_seeded = 0

    for park in park_data["data"]:
        park_address = ", ".join(
            [
                park.get("addresses", [{}])[0].get("line1", ""),
                park.get("addresses", [{}])[0].get("city", ""),
                park.get("addresses", [{}])[0].get("stateCode", ""),
            ]
        )

        park_name = park.get("fullName", "Unknown")
        park_parkcode = park.get("parkCode", "Unknown")
        park_latitude, park_longitude, park_mapurl = extract_lat_lng(park)
        park_state = park.get("states", "Unknown")
        park_directions = park.get("directionsInfo", "Unknown")
        park_directionsurl = park.get("directionsUrl", "Unknown")
        park_hours, park_todayshours = extract_hours(park.get("operatingHours"))
        park_url = park.get("url", "Unknown")
        park_phone, park_email = extract_contacts(park.get("contacts"))
        park_description = park.get("description", "Unknown")
        park_activities = ", ".join(
            [a.get("name", "") for a in park.get("activities", [])]
        )
        park_topics = ", ".join([t.get("name", "") for t in park.get("topics", [])])
        park_image = extract_image(park.get("images"))
        park_designation = canonical_designation(park.get("designation", "Unknown"))

        park_attributes = [
            park_name,
            park_parkcode,
            park_latitude,
            park_longitude,
            park_todayshours,
            park_state,
            park_designation,
        ]
        park_media = [
            park_url,
            park_directionsurl,
            park_phone,
            park_email,
            park_image,
            park_mapurl,
        ]
        if not is_incomplete(park_attributes) and not is_incomplete(
            park_media, len(park_media) - 2
        ):
            # TODO check code
            # collect states (parks may have "CA, NV" etc.)
            for st in _to_items(park_state):  # handles "A, B, C" as well
                COLLECT["greenspace_states"].add(_norm(st))
            COLLECT["greenspace_designations"].add(
                _norm(_before_dash(park_designation))
            )

            space = GreenSpace(
                name=park_name,
                parkcode=park_parkcode,
                latitude=park_latitude,
                longitude=park_longitude,
                mapurl=park_mapurl,
                address=park_address,
                state=park_state,
                directions=park_directions,
                directionsurl=park_directionsurl,
                hours=str(park_hours),
                todayshours=park_todayshours,
                cost=(
                    ("$" + park.get("cost", [{}])[0].get("cost"))
                    if park.get("cost")
                    else "Free"
                ),
                url=park_url,
                contactphone=park_phone,
                contactemail=park_email,
                description=park_description,
                activities=park_activities,
                topics=park_topics,
                image=park_image,
                designation=park_designation,
            )
            db.session.add(space)
            total_seeded += 1

    db.session.commit()
    print(f"Seeded {total_seeded} green spaces from /parks")


# ---------- VISITOR CENTERS ----------
# pylint: disable=too-many-locals
def seed_visitor_centers():
    VisitorCenter.query.delete()
    db.session.commit()

    valid = get_parkcodes(GreenSpace)
    parks = build_park_index()

    total_seeded = dropped = 0
    url = f"{BASE_URL}/visitorcenters?limit=800&api_key={NPS_API_KEY}"
    response = requests.get(url, timeout=10)
    vc_data = response.json()

    for vc in vc_data["data"]:
        vc_code = vc.get("parkCode")
        if not vc_code or vc_code not in valid:
            dropped += 1
            continue

        # TODO check code
        park_info = parks.get(vc_code)  # <— NEW
        park_name = park_info["name"] if park_info else None
        vc_name = vc.get("name", "Unknown")
        vc_name = (
            f"{park_name} Visitor Center"
            if (vc_name == "Visitor Center" and park_name)
            else vc_name
        )

        vc_address = (
            ", ".join(
                [
                    vc.get("addresses", [{}])[0].get("line1", ""),
                    vc.get("addresses", [{}])[0].get("city", ""),
                    vc.get("addresses", [{}])[0].get("stateCode", ""),
                ]
            )
            if vc.get("addresses")
            else "Unknown"
        )

        vc_latitude, vc_longitude, vc_mapurl = extract_lat_lng(vc)
        vc_directions = vc.get("directionsInfo", "Unknown")
        vc_directionsurl = vc.get("directionsUrl", "Unknown")
        vc_hours, vc_todayshours = extract_hours(vc.get("operatingHours"))
        vc_state = (
            vc.get("addresses", [{}])[0].get("stateCode")
            if vc.get("addresses")
            else "Unknown"
        )
        vc_url = vc.get("url", "Unknown")
        vc_phone, vc_email = extract_contacts(vc.get("contacts"))
        vc_description = vc.get("description", "Unknown")
        vc_amenities = ", ".join(vc.get("amenities", []))
        filtered_label = compute_filtered_amenities(vc_amenities)
        vc_image = extract_image(vc.get("images"))

        vc_attributes = [
            vc_name,
            vc_code,
            vc_latitude,
            vc_longitude,
            vc_state,
            vc_todayshours,
            vc_amenities,
        ]
        vc_media = [vc_directionsurl, vc_phone, vc_email, vc_image, vc_mapurl]
        if not is_incomplete(vc_attributes) and not is_incomplete(
            vc_media, len(vc_media) - 2
        ):
            # TODO check code
            # amenities: collapse before hyphen, normalize, filter to whitelist
            for item in _to_items(vc_amenities):
                collapsed = _norm(_before_dash(item))
                if collapsed in _AMENITY_WHITELIST:
                    COLLECT["visitorcenter_amenities"].add(collapsed)

            # states: typically single, but _to_items handles lists/CSV just in case
            for st in _to_items(vc_state):
                COLLECT["visitorcenter_states"].add(_norm(st))

            center = VisitorCenter(
                name=vc_name,
                parkcode=vc_code,
                latitude=vc_latitude,
                longitude=vc_longitude,
                mapurl=vc_mapurl,
                address=vc_address,
                directions=vc_directions,
                directionsurl=vc_directionsurl,
                state=vc_state,
                hours=str(vc_hours),
                todayshours=vc_todayshours,
                url=vc_url,
                contactphone=vc_phone,
                contactemail=vc_email,
                description=vc_description,
                amenities=vc_amenities,
                filtered_amenities=filtered_label,
                image=vc_image,
            )
            db.session.add(center)
            total_seeded += 1

    db.session.commit()
    print(
        f"Seeded {total_seeded} visitor centers from /visitorcenters, dropped(no matching parkcode)={dropped}"
    )


# ---------- ACTIVITIES / EVENTS ----------
# pylint: disable=too-many-locals, too-many-branches, too-many-statements
def seed_activities_events():
    ActivityEvent.query.delete()
    db.session.commit()

    valid = get_parkcodes(GreenSpace)
    parks = build_park_index()

    total_seeded = dropped = 0
    page = 1
    today = datetime.strptime(date.today().strftime("%Y-%m-%d"), "%Y-%m-%d").date()

    print("Seeding activities/events from /events...")
    while True:
        events_url = f"{BASE_URL}/events?pageNumber={page}&api_key={NPS_API_KEY}"
        events_response = requests.get(events_url, timeout=10)
        events_data = events_response.json()

        if (not events_data.get("data", [])) or (total_seeded > 1000):
            break

        for event in events_data["data"]:
            event_code = event.get("sitecode")
            if not event_code or event_code not in valid:
                dropped += 1
                continue

            park_info = parks.get(event_code)  # <— NEW
            event_latitude, event_longitude, event_mapurl = extract_lat_lng(event)
            if (
                not event_latitude
                or event_latitude == "N/A"
                or not event_longitude
                or event_longitude == "N/A"
            ) and park_info:
                event_latitude = park_info["lat"]
                event_longitude = park_info["lon"]
                event_mapurl = park_info["mapurl"]

            event_date = "Unknown"
            if event.get("datestart"):
                try:
                    if (event.get("isrecurring")) and (len(event.get("dates")) > 0):
                        event_date = datetime.strptime(
                            event.get("dates")[0], "%Y-%m-%d"
                        ).date()
                    else:
                        event_date = datetime.strptime(
                            event.get("datestart"), "%Y-%m-%d"
                        ).date()
                except ValueError:
                    event_date = "Unknown"

            event_times = []
            if event.get("times"):
                for t in event.get("times"):
                    if t.get("timestart") and t.get("timeend"):
                        event_times += [f"{t.get('timestart')} - {t.get('timeend')}"]

            event_name = event.get("title", "Unknown")
            event_eventid = event.get("id", "Unknown")
            event_state = state_abbr_from_latlon(event_latitude, event_longitude)
            event_contactphone, event_contactemail = extract_contacts(
                event,
                event.get("contacttelephonenumber"),
                event.get("contactemailaddress"),
            )
            event_category = event.get("category", "Unknown")
            event_type = (
                event.get("types", ["Event"])[0] if event.get("types") else "Other"
            )
            event_infourl = event.get("infourl", "Unknown")
            event_regresurl = event.get("regresurl", "Unknown")
            event_description = event.get("description", "Unknown")
            event_image = extract_image(event.get("images"))

            event_attributes = [
                event_name,
                event_code,
                event_state,
                event_latitude,
                event_longitude,
                event_category,
                event_date,
                event_times,
            ]
            event_media = [
                event_contactphone,
                event_contactemail,
                event_infourl,
                event_regresurl,
                event_image,
                event_mapurl,
            ]
            # pylint: disable=too-many-boolean-expressions
            if (
                (not is_incomplete(event_attributes))
                and not is_incomplete(event_media, len(event_media) - 2)
                and (event_name != "Closed")
                and (event_name != "Closed ")
                and (event_type != "Other")
                and (event_date >= today)
            ):
                # TODO check code
                COLLECT["activity_event_types"].add(_norm(_before_dash(event_type)))
                COLLECT["activity_event_states"].add(_norm(_before_dash(event_state)))

                activity_event = ActivityEvent(
                    name=event_name,
                    eventid=event_eventid,
                    parkcode=event_code,
                    state=event_state,
                    latitude=event_latitude,
                    longitude=event_longitude,
                    mapurl=event_mapurl,
                    date=event_date,
                    time=", ".join(event_times),
                    cost="Free" if event.get("isfree") else "Paid",
                    contactphone=event_contactphone,
                    contactemail=event_contactemail,
                    type=event_type,
                    category=event_category,
                    infourl=event_infourl,
                    regresurl=event_regresurl,
                    description=event_description,
                    image=event_image,
                )
                db.session.add(activity_event)
                total_seeded += 1

        print(
            f"    Seeded page {page} of activities/events from /events, total_seeded={total_seeded}"
        )
        page += 1

    db.session.commit()
    print(
        f"Seeded {total_seeded} activities/events from /events, dropped(no matching parkcode)={dropped}"
    )


# ---------- MAIN ----------
def main():
    app = create_app()
    with app.app_context():
        seed_green_spaces()
        seed_visitor_centers()
        seed_activities_events()
        cleanup_unrelated_instances()
        backfill_relationships()

        # TODO check code
        # persist lookups to a JSON file next to seed.py (adjust path as you like)
        lookups = {k: sorted(v) for k, v in COLLECT.items()}
        out_path = os.path.join(os.path.dirname(__file__), "generated_lookups.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(
                {
                    "_generated_at": datetime.now().isoformat(timespec="seconds"),
                    **lookups,
                },
                f,
                ensure_ascii=False,
                indent=2,
            )
        print(f"Saved lookup lists to {out_path}")

        print("All seeding complete!")


if __name__ == "__main__":
    main()
