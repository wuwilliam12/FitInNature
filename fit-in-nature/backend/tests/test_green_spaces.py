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
    assert j["total_items"] >= 2
    assert len(j["items"]) >= 1
    first = j["items"][0]
    # match your API keys:
    assert "name" in first
    assert "image" in first                 # API returns "image", not "images"
    assert "latitude" in first and "longitude" in first

def test_green_spaces_single_with_related(client):
    r = client.get("/api/green-spaces?id=1&include_related=1")
    assert r.status_code == 200
    j = r.get_json()
    assert j["id"] == 1
    assert "related" in j
    assert "events" in j["related"]
    assert "visitor_centers" in j["related"]

def test_green_spaces_cost_filter_free(client):
    r = client.get("/api/green-spaces?cost=free")
    assert r.status_code == 200
    for it in r.get_json()["items"]:
        val = (it.get("entrance_fees") or "").lower()
        assert "free" in val or val in {"0", "0.0"}

def test_green_spaces_sort_state_desc_nulls_last(client):
    r = client.get("/api/green-spaces?sort=state&order=desc")
    assert r.status_code == 200
    items = r.get_json()["items"]

    states = [it.get("state") for it in items]
    non_null = [s for s in states if s not in (None, "")]
    nulls   = [s for s in states if s in (None, "")]

    # non-null states should be in descending order
    assert non_null == sorted(non_null, reverse=True)

    # if there are any null/empty states, they must be at the end
    if nulls:
        assert states[-len(nulls):] == nulls
        assert all(s in (None, "") for s in states[-len(nulls):])

