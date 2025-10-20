import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User

def test_activities_events_list_default(client):
    r = client.get("/api/activities-events")
    assert r.status_code == 200
    j = r.get_json()
    assert j["total_items"] >= 3
    assert len(j["items"]) >= 1
    # normalized images present
    assert isinstance(j["items"][0]["images"], list)

def test_activities_events_sort_date_asc_nulls_last(client):
    # ae2 has NULL date; should appear after non-NULLs when asc
    r = client.get("/api/activities-events?sort=date&order=asc")
    assert r.status_code == 200
    dates = [it["date"] for it in r.get_json()["items"]]
    # last date can be None
    assert dates[-1] is None

def test_activities_events_sort_date_desc_nulls_last(client):
    r = client.get("/api/activities-events?sort=date&order=desc")
    assert r.status_code == 200
    items = r.get_json()["items"]
    # still expect None at the end because ORDER BY (col IS NULL), col DESC
    assert items[-1]["date"] is None

def test_activities_events_sort_name_desc(client):
    r = client.get("/api/activities-events?sort=name&order=desc")
    assert r.status_code == 200
    names = [it["name"] for it in r.get_json()["items"]]
    assert names == sorted(names, reverse=True)

def test_activities_events_cost_filter_free(client):
    r = client.get("/api/activities-events?cost=free")
    assert r.status_code == 200
    for it in r.get_json()["items"]:
        assert (it["cost"] or "").lower().startswith("free")

def test_activities_event_single_include_related(client):
    # id=101 is on parkcode=arch; related GS=Arches, and VC for arch exists
    r = client.get("/api/activities-events?id=101&include_related=1")
    assert r.status_code == 200
    j = r.get_json()
    assert j["id"] == 101
    rel = j["related"]
    assert rel["green_space"]["name"] in ("Arches",)  # GS name
    assert isinstance(rel["visitor_centers"], list)