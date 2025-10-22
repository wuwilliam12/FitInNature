import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User
from app.models import Review

def test_reviews_requires_params(client):
    r = client.get("/api/reviews")
    assert r.status_code == 400
    assert "error" in r.get_json()

def test_reviews_ok(client):
    r = client.get("/api/reviews?targetType=event&targetId=101")
    assert r.status_code == 200
    j = r.get_json()
    assert "reviews" in j and isinstance(j["reviews"], list)
