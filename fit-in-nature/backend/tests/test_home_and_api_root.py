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

