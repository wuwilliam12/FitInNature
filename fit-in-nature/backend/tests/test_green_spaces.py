import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User

def test_green_spaces_list_defaults(client):
    r = client.get("/api/green-spaces")
    assert r.status_code == 200
    j = r.get_json()
    assert j["page"] == 1
    assert j["per_page"] >= 1
    assert j["total_items"] >= 2
    assert len(j["items"]) >= 1
    # normalized images & coordinates parsing
    first = j["items"][0]
    assert "images" in first
    assert isinstance(first["images"], list)
    assert "lat" in first and "lng" in first

def test_green_spaces_pagination(client):
    r = client.get("/api/green-spaces?per_page=1&page=2")
    assert r.status_code == 200
    j = r.get_json()
    assert j["page"] == 2
    assert j["per_page"] == 1
    assert j["total_pages"] >= 2
    assert len(j["items"]) == 1

def test_green_spaces_sort_by_state_desc_nulls_last(client):
    r = client.get("/api/green-spaces?sort=state&order=desc")
    assert r.status_code == 200
    j = r.get_json()
    items = j["items"]
    # all seeded states are "UT" or None; None should be last
    assert items[-1]["state"] in (None, "") or items[-1]["state"] == "Closed"

def test_green_spaces_cost_filter_free(client):
    r = client.get("/api/green-spaces?cost=free")
    assert r.status_code == 200
    j = r.get_json()
    # all items should have entrance_fees containing "free" or "0"
    for it in j["items"]:
        val = (it.get("entrance_fees") or "").lower()
        assert "free" in val or val in {"0", "0.0"}

def test_green_spaces_cost_filter_paid(client):
    r = client.get("/api/green-spaces?cost=paid")
    assert r.status_code == 200
    j = r.get_json()
    for it in j["items"]:
        val = (it.get("entrance_fees") or "").lower()
        assert "free" not in val

def test_green_space_single_with_related(client):
    # id=1 is Zion, related to AE with parkcode=zion and VC with parkcode=zion
    r = client.get("/api/green-spaces?id=1&include_related=1")
    assert r.status_code == 200
    j = r.get_json()
    assert j["id"] == 1
    assert isinstance(j["images"], list)
    rel = j["related"]
    assert "events" in rel and len(rel["events"]) >= 1
    assert "visitor_centers" in rel and len(rel["visitor_centers"]) >= 1
    # coordinates_pair present when parsable
    cp = j.get("coordinates_pair")
    if cp:
        lat, lng = cp.split(",")
        float(lat); float(lng)
