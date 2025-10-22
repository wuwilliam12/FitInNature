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
    first = j["items"][0]
    assert "name" in first
    assert "image" in first                 # API uses "image"

def test_activities_events_sort_date_asc_nulls_last(client):
    r = client.get("/api/activities-events?sort=date&order=asc")
    assert r.status_code == 200
    dates = [it["date"] for it in r.get_json()["items"]]
    assert dates[-1] is None                # NULLS LAST

def test_activities_events_sort_date_desc_nulls_last(client):
    r = client.get("/api/activities-events?sort=date&order=desc")
    assert r.status_code == 200
    assert r.get_json()["items"][-1]["date"] is None

def test_activities_events_cost_filter_free(client):
    r = client.get("/api/activities-events?cost=free")
    assert r.status_code == 200
    for it in r.get_json()["items"]:
        assert (it.get("cost") or "").lower().startswith("free")

def test_activities_event_single_include_related(client):
    r = client.get("/api/activities-events?id=101&include_related=1")
    assert r.status_code == 200
    j = r.get_json()
    assert j["id"] == 101
    assert "related" in j
    assert isinstance(j["related"]["visitor_centers"], list)
