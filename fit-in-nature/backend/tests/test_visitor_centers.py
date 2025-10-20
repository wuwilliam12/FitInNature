import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User

def test_visitor_centers_list_default(client):
    r = client.get("/api/visitor-centers")
    assert r.status_code == 200
    j = r.get_json()
    assert j["total_items"] >= 2
    assert len(j["items"]) >= 1
    item = j["items"][0]
    assert "name" in item and "state" in item
    assert isinstance(item["images"], list)