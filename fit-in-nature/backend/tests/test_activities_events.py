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
