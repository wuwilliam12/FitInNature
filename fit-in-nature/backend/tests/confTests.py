import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User

@pytest.fixture(scope="session", autouse=True)
def _env_for_tests():
    # Isolate DB in memory for the whole test session
    os.environ["DATABASE_URL"] = "sqlite:///:memory:"
    os.environ["SECRET_KEY"] = "test-secret"
    os.environ["JWT_SECRET_KEY"] = "jwt-test-secret"
    yield