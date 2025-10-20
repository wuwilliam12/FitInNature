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
