import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User

# tests/test_home_and_api_root.py
def test_home_route(client):
    r = client.get("/")
    assert r.status_code == 200
    assert b"Hello I Am Here!" in r.data

def test_api_root_endpoint(client):
    r = client.get("/api/")
    assert r.status_code == 200
    j = r.get_json()
    assert j["message"] == "FitInNature Backend API"
    assert "endpoints" in j and "green-spaces" in j["endpoints"]
